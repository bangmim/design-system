import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const tokensPackage = JSON.parse(readFileSync(join(repoRoot, 'packages/tokens/package.json'), 'utf8'));
const corePackage = JSON.parse(readFileSync(join(repoRoot, 'packages/core/package.json'), 'utf8'));
const webPackage = JSON.parse(readFileSync(join(repoRoot, 'packages/web/package.json'), 'utf8'));
const tokensTarball = join(repoRoot, `bangmim-design-tokens-${tokensPackage.version}.tgz`);
const coreTarball = join(repoRoot, `bangmim-design-core-${corePackage.version}.tgz`);
const webTarball = join(repoRoot, `bangmim-design-web-${webPackage.version}.tgz`);

if (!existsSync(tokensTarball) || !existsSync(coreTarball) || !existsSync(webTarball)) {
  throw new Error('Run npm run pack:packages before npm run verify:consumer.');
}

const consumerDir = mkdtempSync(join(tmpdir(), 'bangmim-design-system-consumer-'));

try {
  execFileSync('npm', ['init', '-y'], { cwd: consumerDir, stdio: 'ignore' });
  execFileSync(
    'npm',
    ['install', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', tokensTarball, coreTarball, webTarball],
    { cwd: consumerDir, stdio: 'inherit' },
  );

  const installedTokensRoot = join(consumerDir, 'node_modules/@bangmim/design-tokens');
  const installedCoreRoot = join(consumerDir, 'node_modules/@bangmim/design-core');
  const installedTokens = join(installedTokensRoot, 'dist/index.js');
  const installedCore = join(installedCoreRoot, 'dist/index.js');
  const installedDependency = join(installedTokensRoot, 'package.json');
  const installedTypes = join(installedCoreRoot, 'dist/index.d.ts');
  const installedWebRoot = join(consumerDir, 'node_modules/@bangmim/design-web');
  const installedWebStyles = join(installedWebRoot, 'dist/styles.css');
  const installedWebTokensCss = join(installedWebRoot, 'dist/tokens.css');
  const installedWebTypes = join(installedWebRoot, 'dist/index.d.ts');

  for (const path of [installedTokens, installedCore, installedDependency, installedTypes, installedWebStyles, installedWebTokensCss, installedWebTypes]) {
    if (!existsSync(path)) throw new Error(`Missing consumer artifact: ${path}`);
  }

  const installedTokensPackage = JSON.parse(readFileSync(installedDependency, 'utf8'));
  const installedCorePackage = JSON.parse(readFileSync(join(installedCoreRoot, 'package.json'), 'utf8'));
  if (installedTokensPackage.name !== tokensPackage.name || installedTokensPackage.version !== tokensPackage.version) {
    throw new Error('Installed tokens manifest does not match the packed package.');
  }
  if (installedCorePackage.name !== corePackage.name || installedCorePackage.version !== corePackage.version) {
    throw new Error('Installed core manifest does not match the packed package.');
  }
  const installedWebPackage = JSON.parse(readFileSync(join(installedWebRoot, 'package.json'), 'utf8'));
  if (installedWebPackage.name !== webPackage.name || installedWebPackage.version !== webPackage.version) {
    throw new Error('Installed web manifest does not match the packed package.');
  }
  if (installedWebPackage.dependencies?.['@bangmim/design-tokens'] !== tokensPackage.version) {
    throw new Error('Installed web package must depend on the exact tokens version.');
  }

  // The generated CSS must carry the token values of the tokens package it was packed with.
  const { colors } = await import(pathToFileURL(installedTokens).href);
  const styles = readFileSync(installedWebStyles, 'utf8');
  if (!styles.includes(`--ds-color-primary: ${colors.primary};`) || !styles.includes('.ds-button')) {
    throw new Error('web styles.css does not carry token variables and component classes.');
  }

  execFileSync(process.execPath, ['--input-type=module', '-e', "const m = await import('@bangmim/design-tokens'); if (!m.colors || !m.spacing) throw new Error('tokens ESM export mismatch');"], { cwd: consumerDir });
  execFileSync(process.execPath, ['-e', "const m = require('@bangmim/design-tokens'); if (!m.colors || !m.spacing) throw new Error('tokens CJS export mismatch');"], { cwd: consumerDir });
  execFileSync(process.execPath, ['-e', "if (!require.resolve('@bangmim/design-core')) throw new Error('core CJS export resolution failed');"], { cwd: consumerDir });
  // React is a peer the site installs, so only resolve the web entry points here; rendering is covered by tests.
  execFileSync(process.execPath, ['-e', "for (const id of ['@bangmim/design-web', '@bangmim/design-web/styles.css', '@bangmim/design-web/tokens.css']) require.resolve(id);"], { cwd: consumerDir });

  console.log('Package consumer smoke test passed: install, manifests, exports, and declarations are valid.');
} finally {
  rmSync(consumerDir, { recursive: true, force: true });
}
