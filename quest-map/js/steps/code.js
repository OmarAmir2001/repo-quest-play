/* Write code. It really runs, in Python in the browser. check: Python that raises AssertionError("what is wrong") */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;

  K.code = function (s, ui) {
    ui.box.className = "two";
    ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><textarea id="ed" rows="${Math.max(7, s.start.split("\n").length + 2)}" spellcheck="false" autocapitalize="off" aria-label="Your code"></textarea><div class="row" style="margin-top:10px"><button class="btn go" id="run">Run the code</button><button class="btn" id="reset">Start over</button></div></div>
      <div class="panel" id="act"><p class="fname">What must work</p><ul class="must">${s.must.map((m) => `<li>${m}</li>`).join("")}</ul><p class="fname">Result</p><pre class="code vs plain wrap" id="res">Nothing yet. Running is free, so try as often as you like.</pre></div>`;
    const ed = $("#ed"),
      res = $("#res");
    ed.value = s.start;
    Q.editor(ed, "a.py");
    const pk = { packages: s.packages || [] };
    ed.onkeydown = (e) => {
      if (e.key === "Tab" && !e.shiftKey) {
        e.preventDefault();
        ed.setRangeText("    ", ed.selectionStart, ed.selectionEnd, "end");
        ed.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };
    $("#reset").onclick = () => {
      ed.value = s.start;
      ed.paint();
    };
    const run = async () => {
      const b = $("#run");
      b.disabled = true;
      Q.hush();
      res.textContent =
        "Starting Python in your browser. The first start downloads about " + (s.packages ? "9" : "6") + " MB…";
      const still = () => document.body.contains(ed);
      try {
        const a = await Q.python.cell(ed.value, { reset: true, ...pk, say: (t) => still() && (res.textContent = t) });
        if (!still()) return;
        const c = a.ok ? await Q.python.cell(s.check, pk) : null;
        if (!still()) return;
        const err = a.ok ? (c.ok ? null : c.err) : a.err;
        b.disabled = false;
        res.innerHTML = Q.code(
          (c && c.out ? c.out : a.out || "") +
            (err
              ? (a.out || (c && c.out) ? "\n" : "") +
                err
                  .split("\n")
                  .filter((l) => (a.ok ? !/^line \d+:/.test(l) : true))
                  .join("\n")
                  .replace(/^AssertionError: /, "Not yet: ")
              : ""),
          "term"
        );
        if (!err) {
          $("#act .must").classList.add("all");
          return ui.done("#res", s.why, { up: true });
        }
        const m = err.match(/line (\d+): /),
          row = !a.ok && m ? ed.value.split("\n")[+m[1] - 1] : null;
        Q.verdict(
          false,
          row && row.trim() ? Q.lineIn(ed, row) : res,
          a.ok
            ? esc(
                err
                  .split("\n")
                  .pop()
                  .replace(/^\w*Error: /, "")
              )
            : `Python stopped on this line: <code>${esc(err.split("\n").pop())}</code>`,
          { title: "It ran, but it is not there yet", label: "Keep going" }
        );
      } catch (e) {
        if (!still()) return;
        b.disabled = false;
        res.textContent = "Python could not start: " + e.message;
        Q.verdict(
          false,
          "#run",
          "Python did not load. Check your internet connection and try again, or skip this step. It costs nothing.",
          { title: "Python is not here", label: "OK" }
        );
        if (!$("#skip")) {
          $("#reset").insertAdjacentHTML("afterend", '<button class="btn" id="skip">Skip this step</button>');
          $("#skip").onclick = () => {
            ed.value = s.solution;
            ed.paint();
            ui.done("#skip", "Skipped. This is one way to write it. Come back when Python loads: " + s.why);
          };
        }
      }
    };
    $("#run").onclick = run;
    return {
      how: s.how || "Write the code, then press Run. Running is free.",
      hint: (n) =>
        n
          ? [".ed", `One way to write it:<pre class="sol">${esc(s.solution)}</pre>`, { side: true }]
          : [".ed", s.hint, { side: true }],
      wrong: () => {
        ed.value = "x = (";
        ed.paint();
        run();
      },
      right: () => {
        ed.value = s.solution;
        ed.paint();
        run();
      },
      free: true
    };
  };
})();
