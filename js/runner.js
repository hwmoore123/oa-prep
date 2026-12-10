import { check } from './compare.js';

const FILES = { python: 'js/py-worker.js', javascript: 'js/js-worker.js' };
const pool = {};
let job = null;

function start(lang) {
  const w = { worker: new Worker(FILES[lang]), lang };
  w.ready = new Promise((ok, bad) => {
    const fail = m => { kill(lang, w); bad(new Error(m)); };
    const timer = setTimeout(() => fail('The language runtime took too long to load. Check your connection and try again.'), 90000);
    w.worker.addEventListener('message', ({ data }) => {
      if (data.type === 'ready') { clearTimeout(timer); ok(); }
      if (data.type === 'loaderror') { clearTimeout(timer); fail(`Couldn't load the language runtime: ${data.message}`); }
    });
    w.worker.addEventListener('error', e => { clearTimeout(timer); fail(e.message || 'The code runner crashed.'); });
    w.abort = () => { clearTimeout(timer); bad(new Error('cancelled')); };
  });
  w.ready.catch(() => {});
  return pool[lang] = w;
}
function kill(lang, w) {
  w.worker.terminate();
  if (pool[lang] === w) delete pool[lang];
}

export const warm = lang => { if (!pool[lang]) start(lang); };
export const busy = () => !!job;
export function cancel() { job?.cancel(); }

/** Runs code against tests. Resolves to one {status, pass, ...} per test. */
export async function run({ lang, problem, code, tests, onResult }) {
  if (job) throw new Error('busy');
  const w = pool[lang] || start(lang);
  const mine = job = { cancel: () => { kill(lang, w); w.abort(); mine.stop?.(); } };
  try {
    await w.ready;
    return await new Promise((ok, bad) => {
      const results = [];
      const limit = problem.timeLimitMs || 5000;
      let timer;
      const finish = () => { clearTimeout(timer); w.worker.removeEventListener('message', got); w.worker.removeEventListener('error', crash); ok(results); };
      const push = r => { results.push(r); onResult?.(r, results.length - 1); };
      const giveUp = first => {
        kill(lang, w);
        push(first);
        while (results.length < tests.length) push({ status: 'skipped', pass: false });
        finish();
      };
      const arm = () => { clearTimeout(timer); timer = setTimeout(() => giveUp({ status: 'timeout', pass: false, error: `Time limit exceeded (${limit / 1000}s)` }), limit); };
      const crash = () => giveUp({ status: 'error', pass: false, error: 'The code runner crashed.' });
      const got = ({ data }) => {
        if (data.type !== 'result') return;
        const pass = check(problem, tests[data.i], data.result);
        push({ ...data.result, pass, status: data.result.error ? 'error' : pass ? 'pass' : 'fail' });
        results.length === tests.length ? finish() : arm();
      };
      mine.stop = () => { clearTimeout(timer); bad(new Error('cancelled')); };
      w.worker.addEventListener('message', got);
      w.worker.addEventListener('error', crash);
      arm();
      w.worker.postMessage({ mode: problem.mode, entry: problem.entry, code, cases: tests.map(({ expected, hidden, ...c }) => ({ ...c, banned: problem.banned })) });
    });
  } finally { if (job === mine) job = null; }
}
