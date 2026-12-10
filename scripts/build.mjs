// Checks every problem, runs its solution.py against its tests, and writes data/problems.json.
// Usage: node scripts/build.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { check } = await import('data:text/javascript,' + encodeURIComponent(readFileSync(join(root, 'js/compare.js'), 'utf8')));
const errors = [];
const text = (...p) => existsSync(join(root, ...p)) ? readFileSync(join(root, ...p), 'utf8') : null;

// Same harness the browser uses, one process per problem.
const PY = `import sys, json, runpy
run = runpy.run_path(sys.argv[1])["run_case"]
d = json.load(sys.stdin)
for t in d["tests"]: print(run(d["mode"], d["entry"], d["code"], json.dumps(t)))`;

const problems = [];
for (const dir of readdirSync(join(root, 'problems'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()) {
  const bad = m => errors.push(`${dir}: ${m}`);
  let p;
  try { p = JSON.parse(text('problems', dir, 'problem.json')); if (!p) throw new Error('problem.json is missing'); }
  catch (e) { bad(e.message); continue; }
  p = { id: dir, mode: 'function', ...p, id: dir, statement: text('problems', dir, 'statement.md'), solution: text('problems', dir, 'solution.py') };
  if (!/^[a-z0-9-]+$/.test(dir)) bad('folder name must be lowercase letters, digits and dashes');
  if (!p.title) bad('title is missing');
  if (!['Easy', 'Medium', 'Hard'].includes(p.level)) bad('level must be Easy, Medium or Hard');
  if (!['function', 'stdin', 'class'].includes(p.mode)) bad(`unknown mode "${p.mode}"`);
  if (p.mode !== 'stdin' && !/^[A-Za-z_$][\w$]*$/.test(p.entry || '')) bad('entry must name the function or class to call');
  if (!['exact', 'unordered', 'unordered-deep', 'float'].includes(p.compare || 'exact')) bad(`unknown compare "${p.compare}"`);
  if (!p.statement) bad('statement.md is missing');
  const need = { function: ['args'], stdin: ['stdin'], class: ['ops', 'args'] }[p.mode] || [];
  if (!p.tests?.length) { bad('no tests'); continue; }
  if (p.tests.every(t => t.hidden)) bad('at least one test must be visible');
  p.tests.forEach((t, i) => [...need, 'expected'].forEach(k => { if (!(k in t)) bad(`test ${i + 1} has no "${k}"`); }));
  if (p.solution) {
    const r = spawnSync('python3', ['-c', PY, join(root, 'js/harness.py')], { input: JSON.stringify({ mode: p.mode, entry: p.entry ?? '', code: p.solution, tests: p.tests }), encoding: 'utf8', timeout: 60000 });
    if (r.status !== 0) bad(`solution.py did not finish: ${r.stderr || r.error}`);
    else r.stdout.trim().split('\n').forEach((l, i) => { const res = JSON.parse(l); if (!check(p, p.tests[i], res)) bad(`solution.py fails test ${i + 1}: ${res.error || JSON.stringify(res.value ?? res.stdout)}`); });
  } else console.warn(`warning: ${dir} has no solution.py, so its tests are unchecked`);
  problems.push(p);
}

const assessments = JSON.parse(text('problems', 'assessments.json') || '[]');
for (const a of assessments) {
  if (!a.title || !(a.minutes > 0) || !a.problems?.length) errors.push(`assessments.json: "${a.title}" needs title, minutes and problems`);
  for (const id of a.problems || []) if (!problems.some(p => p.id === id)) errors.push(`assessments.json: "${a.title}" uses unknown problem "${id}"`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
const rank = { Easy: 0, Medium: 1, Hard: 2 };
problems.sort((a, b) => rank[a.level] - rank[b.level] || a.title.localeCompare(b.title));
writeFileSync(join(root, 'data/problems.json'), JSON.stringify({ problems, assessments }, null, 1) + '\n');
console.log(`OK: ${problems.length} problems, ${assessments.length} assessments`);
