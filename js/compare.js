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

export function check(problem, test, result) {
  if (result.error) return false;
  if (problem.mode === 'stdin') return lines(result.stdout) === lines(test.expected);
  const how = problem.compare || 'exact';
  const prep = how === 'unordered' ? sortOuter : how === 'unordered-deep' ? sortDeep : v => v;
  return equal(prep(result.value ?? null), prep(test.expected), how === 'float' ? 1e-6 : 0);
}
