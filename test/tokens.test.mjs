import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolveTheme } from '../src/tokens/resolve.mjs';

const read = async path => JSON.parse(await readFile(new URL('../tokens/' + path, import.meta.url), 'utf8'));
const p = await read('primitive.json');
const s = await read('semantic.json');
const alias = (type, path) => ({ $type: type, $value: '{' + path + '}' });
for (const domain of ['fintech', 'healthtech', 'devtools', 'ecommerce']) {
  test('resolves ' + domain + ' without exposing primitive names', async () => {
    const context = await read('contexts/' + domain + '.json');
    const theme = resolveTheme(p, s, context);
    assert.equal(Object.keys(theme).length, 10);
    assert.ok(Object.keys(theme).every(k => !k.startsWith('primitive.')));
    assert.equal(theme['text.primary'].$value.colorSpace, 'oklch');
    assert.deepEqual(theme, resolveTheme(p, s, context));
  });
}
test('industry overrides do not mutate the base theme', async () => {
  const context = await read('contexts/fintech.json');
  assert.equal(resolveTheme(p,s,context)['radius.card'].$value.value, 4);
  assert.equal(resolveTheme(p,s)['radius.card'].$value.value, 8);
});
test('output cannot mutate source values', () => {
  const theme = resolveTheme(p,s);
  theme['radius.card'].$value.value = 99;
  assert.equal(resolveTheme(p,s)['radius.card'].$value.value, 8);
});
test('rejects missing references', () => assert.throws(() => resolveTheme({}, {x: alias('color','missing')}), /Unknown token reference/));
test('rejects cycles', () => assert.throws(() => resolveTheme({}, {x: alias('color','y'),y:alias('color','x')}), /Circular token reference/));
test('rejects unknown overrides', () => assert.throws(() => resolveTheme(p,s,{unknown:alias('color','primitive.color.white')}), /Unknown semantic override/));
test('rejects mismatched override types', () => assert.throws(() => resolveTheme(p,s,{radius:{card:alias('color','primitive.color.white')}}), /Override type mismatch/));
test('rejects mismatched alias types', () => assert.throws(() => resolveTheme({p:{$type:'number',$value:1}},{x:alias('color','p')}), /Reference type mismatch/));
