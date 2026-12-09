// Minimal path-glob matcher (pure). Supports `*`, `**` and `?`; `/` is the only separator.
//   `*`   matches any run of characters except `/`
//   `**`  matches any run of characters including `/`; `**/` also matches nothing
//   `?`   matches one character except `/`

const cache = new Map();

export function globToRegExp(glob, { caseInsensitive = false } = {}) {
  const key = `${caseInsensitive ? 'i' : 's'}:${glob}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let re = '^';
  let i = 0;
  while (i < glob.length) {
    const c = glob[i];
    if (c === '*') {
      if (glob[i + 1] === '*') {
        if (glob[i + 2] === '/') {
          re += '(?:.*/)?';
          i += 3;
        } else {
          re += '.*';
          i += 2;
        }
      } else {
        re += '[^/]*';
        i += 1;
      }
    } else if (c === '?') {
      re += '[^/]';
      i += 1;
    } else {
      re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
      i += 1;
    }
  }
  re += '$';
  const compiled = new RegExp(re, caseInsensitive ? 'i' : '');
  cache.set(key, compiled);
  return compiled;
}

export function matchesAny(value, globs, options) {
  return globs.some((g) => globToRegExp(g, options).test(value));
}
