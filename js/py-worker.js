const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
let runCase;
const ready = (async () => {
  importScripts(BASE + 'pyodide.js');
  const py = await loadPyodide({ indexURL: BASE });
  const src = await (await fetch('harness.py')).text();
  py.runPython(src);
  runCase = py.globals.get('run_case');
  postMessage({ type: 'ready' });
})().catch(e => postMessage({ type: 'loaderror', message: String(e.message || e) }));

onmessage = async ({ data }) => {
  await ready;
  if (!runCase) return;
  data.cases.forEach((c, i) => {
    let result;
    try { result = JSON.parse(runCase(data.mode, data.entry, data.code, JSON.stringify(c))); }
    catch (e) { result = { error: String(e.message || e), stdout: '' }; }
    postMessage({ type: 'result', i, result });
  });
};
