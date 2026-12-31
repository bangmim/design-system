// Writes dist/tokens.css (CSS variables only) and dist/styles.css (variables + component classes).
// Values come from @bangmim/design-tokens through src/theme.ts, so they never drift from the app packages.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const { cssRule, defaultCssVariables } = await import(new URL('dist/index.js', root).href);

const header = '/* @bangmim/design-web — generated from @bangmim/design-tokens. Do not edit. */\n';
// Variables live in the "base" layer so any site rule (layered later or unlayered) can change them.
const tokens = `@layer base {\n${cssRule(':root', defaultCssVariables()).replace(/^/gm, '  ').trimEnd()}\n}\n`;
const components = await readFile(new URL('src/components.css', root), 'utf8');

await writeFile(fileURLToPath(new URL('dist/tokens.css', root)), header + tokens);
await writeFile(fileURLToPath(new URL('dist/styles.css', root)), `${header}${tokens}\n${components}`);
console.log('Wrote dist/tokens.css and dist/styles.css');
