import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const tokensPackage = JSON.parse(readFileSync(join(repoRoot, 'packages/tokens/package.json'), 'utf8'));
const corePackage = JSON.parse(readFileSync(join(repoRoot, 'packages/core/package.json'), 'utf8'));
const tokensTarball = join(repoRoot, `bangmim-design-tokens-${tokensPackage.version}.tgz`);
const coreTarball = join(repoRoot, `bangmim-design-core-${corePackage.version}.tgz`);

if (!existsSync(tokensTarball) || !existsSync(coreTarball)) {
  throw new Error('Run npm run pack:packages before npm run verify:consumer.');
}

const consumerDir = mkdtempSync(join(tmpdir(), 'bangmim-design-system-consumer-'));

try {
  execFileSync('npm', ['init', '-y'], { cwd: consumerDir, stdio: 'ignore' });
  execFileSync(
    'npm',
    ['install', '--legacy-peer-deps', '--ignore-scripts', '--no-audit', '--no-fund', tokensTarball, coreTarball],
    { cwd: consumerDir, stdio: 'inherit' },
  );

  const installedTokensRoot = join(consumerDir, 'node_modules/@bangmim/design-tokens');
  const installedCoreRoot = join(consumerDir, 'node_modules/@bangmim/design-core');
  const installedTokens = join(installedTokensRoot, 'dist/index.js');
  const installedCore = join(installedCoreRoot, 'dist/index.js');
  const installedDependency = join(installedTokensRoot, 'package.json');
  const installedTypes = join(installedCoreRoot, 'dist/index.d.ts');

  for (const path of [installedTokens, installedCore, installedDependency, installedTypes]) {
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

  execFileSync(process.execPath, ['--input-type=module', '-e', "const m = await import('@bangmim/design-tokens'); if (!m.colors || !m.spacing) throw new Error('tokens ESM export mismatch');"], { cwd: consumerDir });
  execFileSync(process.execPath, ['-e', "const m = require('@bangmim/design-tokens'); if (!m.colors || !m.spacing) throw new Error('tokens CJS export mismatch');"], { cwd: consumerDir });
  execFileSync(process.execPath, ['-e', "if (!require.resolve('@bangmim/design-core')) throw new Error('core CJS export resolution failed');"], { cwd: consumerDir });

  console.log('Package consumer smoke test passed: install, manifests, exports, and declarations are valid.');
} finally {
  rmSync(consumerDir, { recursive: true, force: true });
}
