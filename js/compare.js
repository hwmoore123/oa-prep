const key = v => JSON.stringify(v);
const sortOuter = v => Array.isArray(v) ? [...v].sort((a, b) => key(a) < key(b) ? -1 : 1) : v;
const sortDeep = v => Array.isArray(v) ? sortOuter(v.map(sortDeep)) : v;
const lines = s => String(s).replace(/\r/g, '').split('\n').map(l => l.trimEnd()).join('\n').trimEnd();

export function equal(a, b, tol = 0) {
  if (typeof a === 'number' && typeof b === 'number')
    return a === b || Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => equal(x, b[i], tol));
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const k = Object.keys(a);
    return k.length === Object.keys(b).length && k.every(x => x in b && equal(a[x], b[x], tol));
  }
  return a === b;
}

// Any valid answer counts for these two.
function topo(adj, expected, got) {
  if (expected === null || !Array.isArray(got)) return got === expected;
  const at = new Map(got.map((u, i) => [u, i]));
  return got.length === adj.length && adj.every((vs, u) => at.has(u) && vs.every(v => at.get(u) < at.get(v)));
}
function path([adj, s, t], expected, got) {
  if (expected === null || !Array.isArray(got)) return got === expected;
  return got.length === expected.length && got[0] === s && got.at(-1) === t
    && got.slice(1).every((v, i) => adj[got[i]]?.includes(v));
}

export function check(problem, test, result) {
  if (result.error) return false;
  if (problem.mode === 'stdin') return lines(result.stdout) === lines(test.expected);
  if (problem.compare === 'topo') return topo(test.args[0], test.expected, result.value);
  if (problem.compare === 'path') return path(test.args, test.expected, result.value);
  const how = problem.compare || 'exact';
  const prep = how === 'unordered' ? sortOuter : how === 'unordered-deep' ? sortDeep : v => v;
  return equal(prep(result.value ?? null), prep(test.expected), how === 'float' ? 1e-6 : 0);
}
