function runCase({ mode, entry, code }, test) {
  let stdout = '';
  const c = structuredClone(test);
  const show = v => typeof v === 'string' ? v : v === undefined ? 'undefined' : JSON.stringify(v) ?? String(v);
  const log = (...a) => { stdout += a.map(show).join(' ') + '\n'; };
  const con = { log, info: log, warn: log, error: log, debug: log };
  const input = c.stdin ?? '';
  const lines = input.split('\n');
  let at = 0;
  const readline = () => at < lines.length ? lines[at++] : null;
  const process = { stdout: { write: s => { stdout += s; } }, argv: [], env: {} };
  const require = name => {
    if (name === 'fs') return { readFileSync: () => input };
    throw new Error(`require('${name}') isn't available here. Use require('fs').readFileSync(0, 'utf8') or readline() for input.`);
  };
  try {
    const tail = mode === 'stdin' ? '' : `\n;return typeof ${entry} === 'undefined' ? undefined : ${entry};`;
    const target = new Function('console', 'require', 'readline', 'process', code + tail)(con, require, readline, process);
    if (mode === 'stdin') return { stdout };
    if (!target) throw new Error(`Define \`${entry}\` - the tests call it by that name.`);
    let value;
    if (mode === 'class') {
      let obj;
      value = c.ops.map((op, i) => {
        if (op === entry) { obj = new target(...c.args[i]); return null; }
        return obj[op](...c.args[i]) ?? null;
      });
    } else value = target(...c.args);
    return { value: JSON.parse(JSON.stringify(value ?? null)), stdout };
  } catch (e) {
    return { error: e instanceof Error ? `${e.name}: ${e.message}` : String(e), stdout };
  }
}
postMessage({ type: 'ready' });
onmessage = ({ data }) => data.cases.forEach((c, i) =>
  postMessage({ type: 'result', i, result: runCase(data, c) }));
