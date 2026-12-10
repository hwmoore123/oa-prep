import { run, warm, busy, cancel } from './runner.js';

/* ---------- state ---------- */
const KEY = 'oa-prep.v1';
const store = Object.assign({ lang: 'python', drafts: {}, status: {}, session: null, history: [] }, read());
function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage unavailable */ } }

const LANGS = { python: 'Python', javascript: 'JavaScript' };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app'), bar = $('#bar');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clip = (s, n = 4000) => s.length > n ? s.slice(0, n) + '\n… (truncated)' : s;
const md = s => window.marked ? marked.parse(s) : `<pre>${esc(s)}</pre>`;
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

let problems = [], sets = [], byId = {};
let grading = false;

/* ---------- helpers ---------- */
function clock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), p = n => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return (h ? h + ':' + p(m) : p(m)) + ':' + p(s % 60);
}
function ask(text, yes) {
  const d = $('#dlg');
  d.innerHTML = `<form method="dialog"><p>${esc(text)}</p><div class="row end"><button value="">Cancel</button><button class="primary" value="yes">${esc(yes)}</button></div></form>`;
  d.returnValue = '';
  d.showModal();
  return new Promise(ok => d.addEventListener('close', () => ok(d.returnValue === 'yes'), { once: true }));
}
const starter = (p, lang) => p.starter?.[lang] ?? '';
const langsFor = p => Object.keys(LANGS).filter(l => !p.languages || p.languages.includes(l));
const go = h => { if (location.hash === h) route(); else location.hash = h; };

/* ---------- routing ---------- */
function route() {
  if (grading) return;
  cancel();
  const [, page, id] = location.hash.split('/');
  const s = store.session;
  if (s && (s.ending || Date.now() >= s.deadline)) return grade();
  if (page === 's' && s) return workspace(byId[s.problems[+id] ?? s.problems[0]], s, +id || 0);
  if (page === 'p' && s) return go('#/s/0');
  if (page === 'p' && byId[id]) return workspace(byId[id], null);
  if (page === 'r') { const h = store.history.find(x => x.id === id); if (h) return report(h); }
  home();
}

function header(inner = '') {
  bar.innerHTML = `<a class="brand" href="#/">OA Prep</a>${inner}`;
}

/* ---------- home ---------- */
const filter = { q: '', level: '', status: '', topic: '' };

function home() {
  header();
  const s = store.session;
  const solved = problems.filter(p => store.status[p.id] === 'solved').length;
  const topics = [...new Set(problems.flatMap(p => p.topics || []))].sort();
  const opt = (v, label, cur) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(label)}</option>`;
  app.className = 'page';
  app.innerHTML = `
    ${s ? `<div class="banner"><span><b>${esc(s.title)}</b> is in progress. <span class="num" data-clock></span> left.</span><a class="btn primary" href="#/s/0">Resume</a></div>` : ''}
    <section>
      <div class="row"><h1>Algorithms</h1><span class="muted num">${solved} of ${problems.length} solved</span></div>
      <div class="filters">
        <input id="q" type="search" placeholder="Search algorithms" aria-label="Search algorithms" value="${esc(filter.q)}">
        <select data-f="level" aria-label="Level">${opt('', 'Any level', filter.level)}${['Easy', 'Medium', 'Hard'].map(v => opt(v, v, filter.level)).join('')}</select>
        <select data-f="topic" aria-label="Topic">${opt('', 'Any topic', filter.topic)}${topics.map(v => opt(v, v, filter.topic)).join('')}</select>
        <select data-f="status" aria-label="Status">${opt('', 'Show all', filter.status)}${opt('starred', '★ Starred', filter.status)}${opt('new', 'Not started', filter.status)}${opt('attempted', 'Attempted', filter.status)}${opt('solved', 'Solved', filter.status)}</select>
      </div>
      <ul class="list" id="list"></ul>
    </section>
    <section>
      <h2>Timed practice</h2>
      <div class="sets">
        ${sets.map((a, i) => `<article class="set"><h3>${esc(a.title)}</h3><p>${esc(a.description || '')}</p>
          <div class="row"><span class="num muted">${a.minutes} min · ${count(a.problems.length, 'problem')}</span>
          <button class="primary" data-set="${i}" ${s ? 'disabled' : ''}>Start</button></div></article>`).join('')}
        <article class="set"><h3>Random mock</h3>
          <form id="mock" class="mock">
            <label>Problems <input name="n" type="number" min="1" max="${problems.length}" value="${Math.min(4, problems.length)}" required></label>
            <label>Minutes <input name="m" type="number" min="1" max="300" value="70" required></label>
            <label>Level <select name="level"><option value="">Any</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
            <div class="row"><span class="muted" id="mockmsg"></span><button class="primary" ${s ? 'disabled' : ''}>Start</button></div>
          </form></article>
      </div>
    </section>
    ${store.history.length ? `<section><h2>Past results</h2><ul class="list">${store.history.map(h => `<li><a href="#/r/${h.id}"><span class="grow">${esc(h.title)}</span><span class="muted num">${new Date(h.startedAt).toLocaleDateString()}</span><b class="num">${score(h)}%</b></a></li>`).join('')}</ul></section>` : ''}`;
  listing();
  tick();
  $('#q').oninput = e => { filter.q = e.target.value; listing(); };
  $$('[data-f]').forEach(el => el.onchange = () => { filter[el.dataset.f] = el.value; listing(); });
  $$('[data-set]').forEach(b => b.onclick = async () => {
    const a = sets[b.dataset.set];
    if (await ask(`The ${a.minutes}-minute timer starts now and keeps running if you close the page.`, 'Start')) begin(a);
  });
  $('#mock').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), n = +f.get('n'), level = f.get('level');
    const from = problems.filter(p => !level || p.level === level);
    if (from.length < n) { $('#mockmsg').textContent = `Only ${from.length} available at that level.`; return; }
    for (let i = from.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [from[i], from[j]] = [from[j], from[i]]; }
    begin({ title: 'Random mock', minutes: +f.get('m'), problems: from.slice(0, n).map(p => p.id) });
  };
}

function listing() {
  const q = filter.q.trim().toLowerCase();
  const rows = problems.filter(p => (!q || p.title.toLowerCase().includes(q)) && (!filter.level || p.level === filter.level)
    && (!filter.topic || p.topics?.includes(filter.topic)) && (!filter.status || (filter.status === 'starred' ? p.starred : (store.status[p.id] || 'new') === filter.status)));
  const label = { solved: 'Solved', attempted: 'Attempted' };
  $('#list').innerHTML = rows.map(p => `<li><a href="#/p/${p.id}"><span class="dot ${store.status[p.id] || ''}"></span><span class="num muted idx">${problems.indexOf(p) + 1}</span><span class="grow">${esc(p.title)}${p.starred ? ' <span class="star" role="img" aria-label="Most important">★</span>' : ''}</span>
    <span class="muted hide-s">${esc((p.topics || []).join(', '))}</span><span class="muted">${label[store.status[p.id]] || ''}</span><span class="lvl">${p.level}</span></a></li>`).join('')
    || '<li class="empty">No problems match these filters.</li>';
}

/* ---------- sessions ---------- */
function begin(a) {
  const now = Date.now();
  store.session = { id: now.toString(36), title: a.title, problems: a.problems, startedAt: now, deadline: now + a.minutes * 60000, drafts: {}, langs: {}, best: {} };
  save();
  go('#/s/0');
}
const score = h => Math.round(100 * h.problems.reduce((t, id) => { const b = h.best[id]; return t + (b ? b.passed / b.total : 0); }, 0) / h.problems.length);

async function grade() {
  const s = store.session;
  if (grading || !s) return;
  grading = true;
  if (!s.ending) { s.ending = true; s.finishedAt = Math.min(Date.now(), s.deadline); save(); }
  cancel();
  header();
  app.className = 'page';
  app.innerHTML = '<h1>Grading your work</h1><p id="gmsg" class="muted" aria-live="polite">Starting…</p>';
  try {
    for (const id of s.problems) {
      const p = byId[id];
      if (!p) continue;
      $('#gmsg').textContent = p.title;
      const lang = s.langs[id] || store.lang;
      const code = s.drafts[id]?.[lang];
      if (code && code.trim() !== starter(p, lang).trim()) {
        // A cancelled run releases the runner a moment later.
        while (busy()) await new Promise(r => setTimeout(r, 20));
        keepBest(s, p, await run({ lang, problem: p, code, tests: p.tests }));
      }
      s.best[id] ??= { passed: 0, total: p.tests.length };
      save();
    }
    store.session = null;
    store.history = [s, ...store.history].slice(0, 50);
    save();
    grading = false;
    go('#/r/' + s.id);
  } catch (e) {
    grading = false;
    $('#gmsg').textContent = `Grading stopped: ${e.message} Your code is saved.`;
    const b = document.createElement('button');
    b.className = 'primary'; b.textContent = 'Try again'; b.onclick = grade;
    app.append(b);
  }
}
function keepBest(s, p, results) {
  const passed = results.filter(r => r.pass).length;
  if (!s.best[p.id] || passed > s.best[p.id].passed) s.best[p.id] = { passed, total: p.tests.length };
  mark(p, passed === p.tests.length);
}
function mark(p, ok) {
  if (ok) store.status[p.id] = 'solved'; else store.status[p.id] ??= 'attempted';
  save();
}

function report(h) {
  header();
  app.className = 'page';
  app.innerHTML = `<p><a href="#/">All assessments</a></p><h1>${esc(h.title)}</h1>
    <p class="score num">${score(h)}%</p>
    <p class="muted">Finished in <span class="num">${clock(h.finishedAt - h.startedAt)}</span> of <span class="num">${clock(h.deadline - h.startedAt)}</span></p>
    <ul class="list">${h.problems.map(id => { const b = h.best[id] || { passed: 0, total: 0 }; return `<li><a href="#/p/${id}"><span class="dot ${b.total && b.passed === b.total ? 'solved' : b.passed ? 'attempted' : ''}"></span><span class="grow">${esc(byId[id]?.title || id)}</span><span class="num">${b.passed} / ${b.total} tests</span></a></li>`; }).join('')}</ul>
    <p class="muted">Open a problem to practice it again or read its solution.</p>`;
}

/* ---------- workspace ---------- */
function workspace(p, s, idx) {
  if (!p) return home();
  const drafts = (s ? s.drafts : store.drafts)[p.id] ??= {};
  const langs = langsFor(p);
  let lang = s?.langs[p.id] || store.lang;
  if (!langs.includes(lang)) lang = langs[0];

  header(s ? `<nav class="tabs" aria-label="Problems">${s.problems.map((id, i) => `<a href="#/s/${i}" ${i === idx ? 'aria-current="page"' : ''} title="${esc(byId[id]?.title || id)}">${i + 1}${s.best[id] ? `<small class="num"> ${s.best[id].passed}/${s.best[id].total}</small>` : ''}</a>`).join('')}</nav>
    <span class="timer num" data-clock role="timer"></span><button id="finish">Finish</button>`
    : `<span class="crumb">${esc(p.title)}</span>`);

  app.className = 'work';
  app.innerHTML = `
    <section class="statement"><h1>${esc(p.title)}</h1>
      <p class="muted">${p.level}${s ? '' : ' · ' + esc((p.topics || []).join(', '))}</p>
      <div class="md">${md(p.statement)}</div>
      ${!s && p.solution ? `<details><summary>Show solution</summary><pre>${esc(p.solution)}</pre></details>` : ''}
    </section>
    <section class="side">
      <div class="tools"><select id="lang" aria-label="Language" ${langs.length < 2 ? 'hidden' : ''}>${langs.map(l => `<option value="${l}" ${l === lang ? 'selected' : ''}>${LANGS[l]}</option>`).join('')}</select>
        <button id="reset">Reset</button><span class="grow"></span>
        <button id="run" title="Ctrl/Cmd + Enter">Run samples</button><button id="submit" class="primary" title="Ctrl/Cmd + Shift + Enter">Submit</button></div>
      <div class="editor" id="editor"></div>
      <div class="out" id="out" aria-live="polite"></div>
    </section>`;

  const load = () => drafts[lang] ?? starter(p, lang);
  const keep = v => { drafts[lang] = v; save(); };
  let ed;
  if (window.CodeMirror) {
    const cm = CodeMirror($('#editor'), {
      value: load(), mode: lang, lineNumbers: true, indentUnit: 4, matchBrackets: true, autoCloseBrackets: true,
      extraKeys: { Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(4)), 'Shift-Tab': 'indentLess',
        'Cmd-Enter': () => exec(false), 'Ctrl-Enter': () => exec(false), 'Shift-Cmd-Enter': () => exec(true), 'Shift-Ctrl-Enter': () => exec(true) },
    });
    cm.getInputField().setAttribute('aria-label', 'Code editor');
    cm.on('change', () => keep(cm.getValue()));
    ed = { get: () => cm.getValue(), set: v => { cm.setOption('mode', lang); cm.setValue(v); } };
  } else {
    $('#editor').innerHTML = '<textarea aria-label="Code editor" spellcheck="false"></textarea>';
    const t = $('#editor textarea');
    t.value = load(); t.oninput = () => keep(t.value);
    ed = { get: () => t.value, set: v => { t.value = v; } };
  }
  warm(lang);

  const samples = p.tests.filter(t => !t.hidden);
  $('#out').innerHTML = samples.map((t, i) => caseBox(p, t, null, i)).join('');

  $('#lang').onchange = e => {
    const next = e.target.value;
    lang = next;
    if (s) s.langs[p.id] = lang; else store.lang = lang;
    save(); ed.set(load()); warm(lang);
  };
  $('#reset').onclick = async () => {
    if (await ask('Replace your code with the starting code?', 'Reset')) { ed.set(starter(p, lang)); keep(starter(p, lang)); }
  };
  $('#run').onclick = () => exec(false);
  $('#submit').onclick = () => exec(true);
  if (s) $('#finish').onclick = async () => { if (await ask('Finish now and grade every problem? You can\'t come back to this attempt.', 'Finish')) grade(); };

  async function exec(all) {
    if (busy()) return;
    const tests = all ? p.tests : samples;
    const out = $('#out'), side = $('.side');
    const btns = ['#run', '#submit'].map(x => $(x, side));
    btns.forEach(b => b.disabled = true);
    out.innerHTML = '<p class="muted">Running…</p>';
    const slow = setTimeout(() => { if (out.isConnected) out.innerHTML = '<p class="muted">Loading the language runtime. The first run takes a few seconds…</p>'; }, 1200);
    try {
      const res = await run({ lang, problem: p, code: ed.get(), tests });
      clearTimeout(slow);
      if (s && s !== store.session) return;
      if (all) {
        if (s) {
          keepBest(s, p, res); s.langs[p.id] = lang; save();
          const tab = $('.tabs [aria-current]');
          if (out.isConnected && tab) tab.innerHTML = `${idx + 1}<small class="num"> ${s.best[p.id].passed}/${s.best[p.id].total}</small>`;
        } else mark(p, res.every(r => r.pass));
      }
      if (out.isConnected) show(out, tests, res, all);
    } catch (e) {
      clearTimeout(slow);
      if (out.isConnected && e.message !== 'cancelled') out.innerHTML = `<p class="bad">${esc(e.message)}</p>`;
    } finally { btns.forEach(b => b.disabled = false); }
  }

  function show(out, tests, res, all) {
    const ok = res.filter(r => r.pass).length;
    const miss = s ? -1 : tests.findIndex((t, i) => t.hidden && !res[i].pass && res[i].status !== 'skipped');
    const shown = tests.map((t, i) => [t, res[i], i]).filter(([t, , i]) => !t.hidden || i === miss);
    shown.sort((a, b) => a[1].pass - b[1].pass || a[2] - b[2]);
    const hid = tests.map((t, i) => [t, res[i]]).filter(([t]) => t.hidden);
    const hidOk = hid.filter(([, r]) => r.pass).length;
    const bad = hid.find(([, r]) => !r.pass)?.[1];
    const why = bad && ({ timeout: bad.error, error: (bad.error || '').split('\n').pop(), skipped: 'Not run after an earlier time limit', fail: 'Wrong answer' })[bad.status];
    out.innerHTML = `<p class="${ok === res.length ? 'good' : 'bad'}"><b>${ok === res.length ? (all ? 'Accepted' : 'Samples pass') : `${ok} of ${res.length} tests pass`}</b></p>
      ${all && hid.length ? `<p class="muted">Hidden tests: ${hidOk} of ${hid.length} pass.${why ? ' First failure: ' + esc(why) : ''}</p>` : ''}
      ${shown.map(([t, r, i]) => caseBox(p, t, r, i)).join('')}`;
    out.scrollTop = 0;
  }
  tick();
}

function caseBox(p, t, r, i) {
  const names = p.params || [];
  const input = p.mode === 'stdin' ? t.stdin
    : p.mode === 'class' ? t.ops.map((op, k) => `${op}(${t.args[k].map(a => JSON.stringify(a)).join(', ')})${t.expected[k] === null && r?.value?.[k] == null ? '' : `  →  ${JSON.stringify(t.expected[k])}`}${r?.value && JSON.stringify(r.value[k] ?? null) !== JSON.stringify(t.expected[k]) ? `   ✗ yours: ${JSON.stringify(r.value[k] ?? null)}` : ''}`).join('\n')
    : t.args.map((a, k) => `${names[k] || 'arg' + (k + 1)} = ${JSON.stringify(a)}`).join('\n');
  const f = v => p.mode === 'stdin' ? v : JSON.stringify(v);
  const part = (label, v) => `<dt>${label}</dt><dd><pre>${esc(clip(String(v)))}</pre></dd>`;
  const word = r && ({ pass: 'Pass', fail: 'Wrong answer', error: 'Error', timeout: 'Time limit', skipped: 'Not run' })[r.status];
  return `<div class="case"><h4>${t.hidden ? 'Hidden test' : 'Sample'} ${i + 1}${r ? ` <span class="${r.pass ? 'good' : 'bad'}">${word}</span>` : ''}</h4><dl>
    ${part(p.mode === 'class' ? 'Calls' : 'Input', input)}${p.mode === 'class' ? '' : part('Expected', f(t.expected))}
    ${r && !r.error && r.status !== 'skipped' && p.mode !== 'class' ? part('Yours', p.mode === 'stdin' ? r.stdout : f(r.value ?? null)) : ''}
    ${r?.error ? part('Error', r.error) : ''}${r?.stdout && p.mode !== 'stdin' ? part('Printed', r.stdout) : ''}</dl></div>`;
}

/* ---------- timer ---------- */
function tick() {
  const s = store.session;
  if (!s || grading || s.ending) return;
  const left = s.deadline - Date.now();
  if (left <= 0) { if ($('#dlg').open) $('#dlg').close(); grade(); return; }
  $$('[data-clock]').forEach(el => { el.textContent = clock(left); el.classList.toggle('low', left < 5 * 60000); });
}

/* ---------- boot ---------- */
(async () => {
  try {
    const r = await fetch('data/problems.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    ({ problems, assessments: sets } = await r.json());
  } catch (e) {
    header();
    app.innerHTML = `<p class="pad">Couldn't load the problems (${esc(e.message)}). If you opened index.html directly, run <code>python3 -m http.server</code> in this folder and open localhost:8000.</p>`;
    return;
  }
  byId = Object.fromEntries(problems.map(p => [p.id, p]));
  window.addEventListener('hashchange', route);
  setInterval(tick, 500);
  route();
})();
