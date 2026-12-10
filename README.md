# OA Prep

Practice writing 32 core algorithms from scratch in Python, with an in-browser editor and automatic grading. Code runs in your browser, and progress is saved there too.

## Run it locally

    python3 -m http.server

Then open http://localhost:8000.

## Add a problem

1. Create `problems/<problem-id>/` with:
   - `problem.json`: title, level, topics, mode, starter code and tests
   - `statement.md`: the problem text
   - `solution.py`: a correct solution, used to check the tests
2. Run `node scripts/build.mjs`. It checks everything and updates `data/problems.json`.
3. Commit and push.

| `mode` | What the code does | Each test has |
|---|---|---|
| `function` | Defines the function named in `entry` | `args`, `expected` |
| `class` | Defines the class named in `entry` | `ops`, `args`, `expected` |
| `stdin` | Reads input, prints output | `stdin`, `expected` |

Optional fields: `starred: true` to mark a problem as most important, `hidden: true` on a test, `compare` (`exact`, `unordered`, `unordered-deep`, `float`, `topo`, `path`), `banned` (Python names the code may not use), `timeLimitMs`, `languages`.

Timed sets are listed in `problems/assessments.json`. "Hidden" tests are hidden in the app only: anyone who can see this repository can read them.
