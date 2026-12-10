"""Runs one test case. Shared by the browser (Pyodide) and scripts/build.mjs."""
import contextlib, io, json, sys, traceback

FILE = "solution.py"


def _error():
    kind, exc, tb = sys.exc_info()
    last = "".join(traceback.format_exception_only(kind, exc)).strip()
    if isinstance(exc, SyntaxError):
        return last
    frames = [f for f in traceback.extract_tb(tb) if f.filename == FILE]
    return "\n".join([f"line {f.lineno}, in {f.name}" for f in frames[-6:]] + [last])


def _load(code, name="solution"):
    ns = {"__name__": name}
    exec(compile(code, FILE, "exec"), ns)
    return ns


def _find(ns, entry):
    if entry in ns:
        return ns[entry]
    if "Solution" in ns and hasattr(ns["Solution"], entry):
        return getattr(ns["Solution"](), entry)
    raise NameError(f"Define `{entry}` - the tests call it by that name.")


def run_case(mode, entry, code, case_json):
    case = json.loads(case_json)
    raw = io.BytesIO()
    out = io.TextIOWrapper(raw, encoding="utf-8", write_through=True)
    res = {}
    old_stdin = sys.stdin
    try:
        with contextlib.redirect_stdout(out):
            if mode == "stdin":
                sys.stdin = io.TextIOWrapper(io.BytesIO(case["stdin"].encode()), encoding="utf-8")
                try:
                    _load(code, "__main__")
                except SystemExit:
                    pass
            elif mode == "class":
                cls = _find(_load(code), entry)
                obj, values = None, []
                for op, args in zip(case["ops"], case["args"]):
                    if op == entry:
                        obj = cls(*args)
                        values.append(None)
                    else:
                        values.append(getattr(obj, op)(*args))
                res["value"] = values
            else:
                res["value"] = _find(_load(code), entry)(*case["args"])
        if "value" in res:
            json.dumps(res["value"], default=list, allow_nan=False)
    except BaseException:
        res = {"error": _error()}
    finally:
        sys.stdin = old_stdin
    out.flush()
    res["stdout"] = raw.getvalue().decode("utf-8", "replace")
    return json.dumps(res, default=list)
