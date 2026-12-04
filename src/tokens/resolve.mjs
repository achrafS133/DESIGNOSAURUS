// Initial DTCG subset: nested groups, inherited types and whole-token aliases.
function collectTokens(document) {
  const result = new Map();
  function visit(node, path = [], inheritedType) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) throw new Error(`Invalid token group: ${path.join('.')}`);
    const type = node.$type ?? inheritedType;
    if (Object.hasOwn(node, '$value')) {
      if (!path.length || typeof type !== 'string' || !type) throw new Error(`Missing token type: ${path.join('.')}`);
      result.set(path.join('.'), { type, value: node.$value });
      return;
    }
    for (const [name, child] of Object.entries(node)) {
      if (name.startsWith('$')) continue;
      if (!name || /[.{}]/.test(name)) throw new Error(`Invalid token name: ${name}`);
      visit(child, [...path, name], type);
    }
  }
  visit(document);
  return result;
}

export function resolveTheme(primitives, semantics, context = {}) {
  const raw = collectTokens(primitives);
  const base = collectTokens(semantics);
  for (const [key, token] of base) {
    if (raw.has(key)) throw new Error(`Duplicate token: ${key}`);
    raw.set(key, token);
  }
  for (const [key, token] of collectTokens(context)) {
    if (!base.has(key)) throw new Error(`Unknown semantic override: ${key}`);
    if (base.get(key).type !== token.type) throw new Error(`Override type mismatch: ${key}`);
    raw.set(key, token);
  }
  const resolved = new Map();
  function resolve(key, stack = []) {
    if (stack.includes(key)) throw new Error(`Circular token reference: ${[...stack, key].join(' -> ')}`);
    if (resolved.has(key)) return resolved.get(key);
    const token = raw.get(key);
    if (!token) throw new Error(`Unknown token reference: ${key}`);
    const alias = typeof token.value === 'string' ? /^\{([^{}]+)\}$/.exec(token.value) : null;
    let value = token.value;
    if (alias) {
      const target = resolve(alias[1], [...stack, key]);
      if (target.$type !== token.type) throw new Error(`Reference type mismatch: ${key} -> ${alias[1]}`);
      value = target.$value;
    }
    const result = { $type: token.type, $value: value };
    resolved.set(key, result);
    return result;
  }
  for (const key of raw.keys()) resolve(key);
  return structuredClone(Object.fromEntries([...base.keys()].sort().map(key => [key, resolve(key)])));
}
