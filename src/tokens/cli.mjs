import { readFile } from 'node:fs/promises';
import { resolveTheme } from './resolve.mjs';

const domains = ['fintech', 'healthtech', 'devtools'];
const domain = process.argv[2];
async function readTokenFile(path) {
  return JSON.parse(await readFile(new URL('../../tokens/' + path, import.meta.url), 'utf8'));
}
try {
  if (!domains.includes(domain)) throw new Error('Usage: npm run theme -- <' + domains.join('|') + '>');
  const [primitives, semantics, context] = await Promise.all([
    readTokenFile('primitive.json'), readTokenFile('semantic.json'), readTokenFile('contexts/' + domain + '.json')
  ]);
  console.log(JSON.stringify(resolveTheme(primitives, semantics, context), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
