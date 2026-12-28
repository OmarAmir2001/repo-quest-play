/* A small notebook that runs in the browser: cells, Shift+Enter, outputs, and a real .ipynb at the end.
   new Quest.Notebook(element, [code, ...], {packages, files, onRun}) */
(function () {
  const Q = window.Quest,
    esc = Q.esc;
  Q.ipynb = (cells) =>
    JSON.stringify(
      {
        cells: cells.map((c, i) =>
          Object.assign(
            { cell_type: c.md ? "markdown" : "code", id: "cell-" + i, metadata: {} },
            c.md ? {} : { execution_count: null, outputs: [] },
            { source: (c.md || c.code).split("\n").map((l, n, a) => (n < a.length - 1 ? l + "\n" : l)) }
          )
        ),
        metadata: {
          kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
          language_info: { name: "python" }
        },
        nbformat: 4,
        nbformat_minor: 5
      },
      null,
      1
    ) + "\n";

  Q.Notebook = class {
    constructor(el, codes, o) {
      this.el = el;
      this.o = o;
      this.count = 0;
      this.fresh = true;
      this.set(codes);
    }
    set(codes) {
      this.cells = codes.map((code) => ({ code, n: null, res: null, stale: false }));
      this.fresh = true;
      this.count = 0;
      this.draw();
    }
    get codes() {
      return this.cells.map((c) => c.code);
    }
    draw() {
      this.el.innerHTML = this.cells
        .map(
          (c, i) =>
            `<div class="cell"><div class="in"><button class="run" data-r="${i}" aria-label="Run cell ${i + 1}" data-tip="Run this cell (Shift + Enter)"><svg width="13" height="14" viewBox="0 0 13 14" aria-hidden="true"><path d="M1.500 1.200 L12 7 L1.500 12.800 Z" fill="currentColor"/></svg></button><span>[${c.n || " "}]</span></div><textarea data-c="${i}" spellcheck="false" aria-label="Cell ${i + 1}">${esc(c.code)}</textarea><span class="lang">${c.res && !c.stale ? (c.res.ok ? '<b class="ok">✓</b> ' : '<b class="no">✕</b> ') : ""}Python</span>${c.res ? `<pre class="res ${c.res.ok ? "" : "err"}">${esc([c.res.out, c.res.err].filter(Boolean).join("\n")) || "Ran without output."}${c.stale ? '\n<span style="opacity:.65">(the code changed after this result)</span>' : ""}</pre>` : ""}</div>`
        )
        .join("");
      const fit = (t) => {
        t.style.height = "auto";
        t.style.height = t.scrollHeight + 2 + "px";
      };
      this.el.querySelectorAll("textarea").forEach((t) => {
        Q.editor(t, "cell.py");
        fit(t);
        document.fonts.ready.then(() => {
          fit(t);
          t.paint();
        });
        let wide = t.clientWidth;
        new ResizeObserver(() => {
          if (t.clientWidth !== wide) {
            wide = t.clientWidth;
            fit(t);
          }
        }).observe(t);
        const i = +t.dataset.c;
        t.oninput = () => {
          this.cells[i].code = t.value;
          this.cells[i].stale = true;
          fit(t);
          if (this.o.onEdit) this.o.onEdit();
        };
        t.onkeydown = (e) => {
          if (e.key === "Enter" && (e.shiftKey || e.ctrlKey)) {
            e.preventDefault();
            this.run(i);
          }
          if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end");
            t.oninput();
            t.paint();
          }
        };
      });
      this.el.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => this.run(+b.dataset.r)));
    }
    async run(i) {
      if (this.busy) return false;
      this.busy = true;
      this.el.querySelectorAll("[data-r]").forEach((b) => (b.disabled = true));
      const c = this.cells[i];
      const res = await Q.python
        .cell(c.code, {
          reset: this.fresh,
          packages: this.o.packages,
          files: this.fresh ? this.o.files : undefined,
          say: this.o.say
        })
        .catch((e) => ({
          ok: false,
          out: "",
          err: "Python could not start: " + e.message + "\nCheck your connection and run the cell again."
        }));
      this.fresh = !!res.timeout;
      c.res = res;
      c.stale = false;
      c.n = ++this.count;
      this.busy = false;
      if (this.o.say) this.o.say("");
      this.draw();
      if (this.o.onRun) this.o.onRun(i, res);
      return res.ok;
    }
    async runAll() {
      this.fresh = true;
      this.count = 0;
      for (let i = 0; i < this.cells.length; i++) if (!(await this.run(i))) return false;
      return true;
    }
  };
})();
