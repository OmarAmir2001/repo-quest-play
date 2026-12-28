/* The free runtime. Python runs in a background worker in the player's own browser.
   python.run(files)  - pytest on a fresh folder, the way a fresh clone does
   python.cell(code)  - one notebook cell; variables stay alive between cells */
(function () {
  const Q = window.Quest;
  const HARNESS = `
import sys, os, shutil, io, json, contextlib, importlib, tomllib, ast, traceback, warnings
sys.dont_write_bytecode = True
ROOT = "/clone"

class Recorder:
    def __init__(self): self.tests = []
    def pytest_runtest_logreport(self, report):
        if report.when == "call" or report.failed:
            self.tests.append({"name": report.nodeid.split("::", 1)[-1], "ok": report.passed})

def quest_run(files_json):
    import pytest
    files = json.loads(files_json)
    os.chdir("/")
    shutil.rmtree(ROOT, ignore_errors=True)
    for path, text in files.items():
        full = os.path.join(ROOT, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w") as f: f.write(text)
    os.makedirs(ROOT, exist_ok=True)
    sys.path[:] = [p for p in sys.path if not p.startswith(ROOT)]
    for name, mod in list(sys.modules.items()):
        if name.split(".")[0] == "prodml" or str(getattr(mod, "__file__", None) or "").startswith(ROOT):
            del sys.modules[name]
    importlib.invalidate_caches()
    # pip install -e .
    err = None
    toml = os.path.join(ROOT, "pyproject.toml")
    if not os.path.exists(toml):
        err = "ERROR: file:///clone does not appear to be a Python project: neither 'setup.py' nor 'pyproject.toml' found."
    else:
        try:
            if "name" not in tomllib.load(open(toml, "rb")).get("project", {}): err = "ERROR: pyproject.toml has no [project] name."
        except tomllib.TOMLDecodeError as e: err = f"ERROR: pyproject.toml: {e}"
    if err: return json.dumps({"install": False, "code": 1, "tests": [], "out": err})
    sys.path.insert(0, os.path.join(ROOT, "src"))
    os.chdir(ROOT)
    rec, buf = Recorder(), io.StringIO()
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
        code = pytest.main(["-q", "--tb=short", "--no-header", "--color=no", "-p", "no:cacheprovider", "--rootdir", ROOT, ROOT], plugins=[rec])
    os.chdir("/")
    return json.dumps({"install": True, "code": int(code), "tests": rec.tests, "out": buf.getvalue().strip()})

NS = {"__name__": "__main__"}

def quest_files(files_json):
    os.makedirs("/quest", exist_ok=True)
    if "/quest" not in sys.path: sys.path.insert(0, "/quest")
    for name, text in json.loads(files_json).items():
        with open(os.path.join("/quest", name), "w") as f: f.write(text)
        sys.modules.pop(name.removesuffix(".py"), None)
    importlib.invalidate_caches()

def quest_cell(code, reset):
    if reset:
        NS.clear(); NS["__name__"] = "__main__"
    os.chdir("/quest") if os.path.isdir("/quest") else None
    buf, err = io.StringIO(), None
    with contextlib.redirect_stdout(buf), warnings.catch_warnings():
        warnings.simplefilter("ignore")
        try:
            tree = ast.parse(code, "<cell>")
            last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
            exec(compile(tree, "<cell>", "exec"), NS)
            if last is not None:
                value = eval(compile(ast.Expression(last.value), "<cell>", "eval"), NS)
                if value is not None: print(value if hasattr(value, "to_string") else repr(value))
        except BaseException as e:
            t = traceback.TracebackException.from_exception(e)
            rows = code.split("\\n")
            where = [f.lineno for f in t.stack if f.filename == "<cell>"]
            line = where[-1] if where else getattr(e, "lineno", None)
            err = (f"line {line}: {rows[line - 1].strip()}\\n" if line and line <= len(rows) else "") + "".join(t.format_exception_only()).strip().split("\\n")[-1]
    return json.dumps({"ok": err is None, "out": buf.getvalue().rstrip(), "err": err})
`;
  const WORKER = `
let ready, blocked = "", current = 0;
// Python's loader swallows some errors and then waits for ever. Tell the page instead.
self.addEventListener("unhandledrejection", (e) => { e.preventDefault(); postMessage({ id: current, ok: false, dead: true, error: String(e.reason && e.reason.message || e.reason) + blocked }); });
self.addEventListener("securitypolicyviolation", (e) => { blocked = " (blocked by this page: " + e.effectiveDirective + " " + e.blockedURI + ")"; });
const loaded = new Set();
onmessage = async (e) => {
  const { id, kind, base, local, harness, files, code, reset, packages } = e.data;
  current = id;
  const say = (status) => postMessage({ id, status });
  try {
    if (!ready) ready = (async () => {
      say("Starting Python…");
      // every download goes through here: from the page's own folder if it has one, and a failure is reported at once
      const far = self.fetch.bind(self);
      self.fetch = async (u, o) => {
        const s = String(u && u.url || u), mine = local && s.startsWith(base);
        try {
          const r = await far(mine ? local + s.slice(base.length) + ".bin" : u, mine ? undefined : o);
          if (!r.ok) throw new Error("the server answered " + r.status);
          return s.endsWith(".wasm") && mine ? new Response(await r.arrayBuffer(), { headers: { "Content-Type": "application/wasm" } }) : r;
        } catch (err) { postMessage({ id: current, ok: false, dead: true, error: "could not download " + s.split("/").pop() + ": " + err.message + blocked }); throw err; }
      };
      importScripts(base + "pyodide.js");
      const py = await loadPyodide({ indexURL: base });
      py.runPython(harness);
      return py;
    })();
    const py = await ready;
    const need = (packages || []).filter((p) => !loaded.has(p));
    if (need.length) {
      say("Downloading " + need.join(" and ") + "…");
      await py.loadPackage(need, { messageCallback() {} });
      need.forEach((p) => loaded.add(p));
    }
    if (kind === "cell" && files) py.globals.get("quest_files")(files);
    if (kind === "boot") return postMessage({ id, ok: true });
    postMessage({ id, started: true });
    const out = kind === "cell" ? py.globals.get("quest_cell")(code, !!reset) : py.globals.get("quest_run")(files);
    postMessage({ id, ok: true, result: JSON.parse(out) });
  } catch (err) { if (!loaded.size) ready = null; postMessage({ id, ok: false, error: String(err && err.message || err) + blocked }); }
};`;
  let worker = null,
    seq = 0,
    booted = null;
  const waiting = new Map();

  function start() {
    worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })));
    worker.onmessage = (e) => {
      const w = waiting.get(e.data.id);
      if (!w) return;
      if (e.data.status) {
        if (w.say) w.say(e.data.status);
        return;
      }
      if (e.data.started) {
        w.timer = setTimeout(() => {
          stop();
          w.resolve({
            install: true,
            ok: false,
            code: 2,
            tests: [],
            timeout: true,
            err: "Stopped. Is there a loop that never ends? All variables are gone, so run the cells from the top again.",
            out: "Stopped after " + Q.config.pythonTimeoutMs / 1000 + " seconds. Is there a loop that never ends?"
          });
        }, Q.config.pythonTimeoutMs);
        return;
      }
      clearTimeout(w.timer);
      waiting.delete(e.data.id);
      e.data.ok ? w.resolve(e.data.result) : w.reject(new Error(e.data.error));
      if (e.data.dead) {
        for (const x of waiting.values()) {
          clearTimeout(x.timer);
          x.reject(new Error(e.data.error));
        }
        stop();
      }
    };
    worker.onerror = (e) => {
      for (const w of waiting.values()) w.reject(new Error(e.message || "The Python worker stopped."));
      waiting.clear();
      stop();
    };
  }
  function stop() {
    if (worker) worker.terminate();
    worker = null;
    booted = null;
    waiting.clear();
  }
  function send(msg, say) {
    if (!worker) start();
    return new Promise((resolve, reject) => {
      const id = ++seq;
      waiting.set(id, { resolve, reject, say });
      worker.postMessage(
        Object.assign(
          {
            id,
            base: Q.config.pyodide,
            local: Q.config.pyodideLocal && new URL(Q.config.pyodideLocal, location.href.split("#")[0]).href,
            harness: HARNESS
          },
          msg
        )
      );
    });
  }
  Q.python = {
    // start the download early, while the player still reads. A failure is reported later, when the code runs.
    // loads Python and the packages, and tells how it goes: say(text). Rejects with the reason.
    prepare(packages, say) {
      return send({ kind: "boot", packages }, say);
    },
    warm() {
      send({ kind: "boot", packages: [] }).catch(() => {});
    },
    boot() {
      return (booted =
        booted ||
        send({ kind: "boot", packages: Q.packages || ["pytest"] }).catch((e) => {
          stop();
          throw e;
        }));
    },
    // files: {path: text}. Resolves to {install, code, tests:[{name, ok}], out}
    async run(files) {
      await this.boot();
      return send({ kind: "run", packages: ["pytest"], files: JSON.stringify(files) });
    },
    // one cell. Resolves to {ok, out, err}
    cell(code, o = {}) {
      return send(
        { kind: "cell", code, reset: o.reset, packages: o.packages, files: o.files && JSON.stringify(o.files) },
        o.say
      );
    }
  };
})();
