/* Live: a program and a picture. Fill the slots (▢), or stack: build the whole program from tokens.
   slots: [[right, {wrong: why}], ...], tokens: [...], stage: {type, ...} */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { shuffled, all, sleep } = Q.stepTools;

  K.live = function (s, ui) {
    const stack = !!s.stack,
      rows = stack ? [] : s.code.split("\n"),
      slots = s.slots || [],
      put = slots.map((x) => (x.length > 2 ? x[2] : null));
    let busy = false,
      marks = {},
      run = 0;
    ui.box.className = "two live";
    ui.box.innerHTML = `<div class="panel"><div id="stage"></div></div><div class="panel"><p class="fname">${esc(s.name || "Your program")}</p><ol class="prog" id="prog"></ol><div class="toks" id="toks"></div><div class="row"><button class="btn go" id="run">Run it</button>${stack ? '<button class="btn" id="clear">Empty the program</button>' : ""}</div></div>`;
    const st = Q.stages[s.stage.type]($("#stage"), s.stage),
      mine = () => $("#prog") && document.body.contains(ui.box);
    const toks = shuffled(s.tokens, s.question);
    const colour = (t) =>
      `<code>${esc(t)
        .replace(/\b(for|in|while|not|if|else|def|return)\b/g, "<b>$1</b>")
        .replace(/\b(\d+)\b/g, "<i>$1</i>")}</code>`;
    const resolved = () => {
      let k = 0;
      return (stack ? stackRows() : rows).map((r) => r.replace(/▢/g, () => put[k++] || ""));
    };
    const list = [],
      stackRows = () => {
        let ind = 0;
        return list.map((t) => {
          const r = "    ".repeat(ind) + t;
          if (/:$/.test(t)) ind++;
          return r;
        });
      };
    const draw = () => {
      let k = 0;
      const r = stack ? stackRows() : rows;
      $("#prog").innerHTML =
        r
          .map((t, i) => {
            const ind = (t.length - t.trimStart().length) / 4,
              body = t
                .trim()
                .split("▢")
                .map(
                  (p, n, a) =>
                    colour(p) +
                    (n < a.length - 1
                      ? ((j) =>
                          `<button class="slot ${put[j] === null ? "" : "full"}" data-s="${j}" aria-label="Slot ${j + 1}">${put[j] === null ? "" : esc(put[j])}</button>`)(
                          k++
                        )
                      : "")
                )
                .join("");
            return `<li data-i="${i}" class="${marks[i] || ""}" style="--ind:${ind}"><span class="cmd">${body}</span>${stack ? `<button class="x" data-x="${i}" aria-label="Take line ${i + 1} out">×</button>` : ""}</li>`;
          })
          .join("") + (stack && list.length < s.stack ? '<li class="drop">Drop a block here</li>' : "");
      $("#toks").innerHTML = toks
        .map(
          (t) =>
            `<button class="tok" data-t="${esc(t)}" ${!stack && !s.again && put.includes(t) ? "disabled" : ""}>${colour(t)}</button>`
        )
        .join("");
      $("#run").disabled = busy || (stack ? !list.length : put.includes(null));
    };
    const fill = (t, j) => {
      if (busy) return;
      Q.hush();
      marks = {};
      if (stack) {
        if (list.length < s.stack) list.push(t);
        else
          return Q.spot("#prog", `The program may have ${s.stack} blocks. Take one out first.`, {
            title: "It is full"
          });
      } else {
        if (j === undefined) {
          j = put.indexOf(null);
          if (j < 0)
            j = Math.max(
              0,
              slots.findIndex((x, n) => x[0] !== put[n])
            );
        }
        const from = put.indexOf(t);
        if (!s.again && from >= 0) put[from] = null;
        put[j] = t;
      }
      if (st.reset) st.reset();
      draw();
    };
    ui.box.onclick = (e) => {
      const t = e.target.closest(".tok"),
        sl = e.target.closest(".slot.full"),
        x = e.target.closest(".x");
      if (busy) return;
      if (t && !t.disabled) fill(t.dataset.t);
      else if (sl) {
        put[+sl.dataset.s] = null;
        marks = {};
        Q.hush();
        if (st.reset) st.reset();
        draw();
      } else if (x) {
        list.splice(+x.dataset.x, 1);
        marks = {};
        Q.hush();
        if (st.reset) st.reset();
        draw();
      }
    };
    Q.drag(ui.box, ".tok", stack ? "#prog" : ".slot", (el, to) =>
      fill(el.dataset.t, stack ? undefined : +to.dataset.s)
    );
    if (stack)
      $("#clear").onclick = () => {
        if (busy) return;
        list.length = 0;
        marks = {};
        Q.hush();
        st.reset();
        draw();
      };
    const start = async () => {
      if (busy) return;
      busy = true;
      const me = ++run;
      marks = {};
      draw();
      $("#run").textContent = "Running…";
      Q.hush();
      const ctx = {
        values: put.slice(),
        lines: resolved(),
        line: async (i, ms) => {
          if (!mine() || me !== run) throw { gone: true };
          all("#prog li").forEach((l) => l.classList.toggle("at", +l.dataset.i === i));
          await sleep(ms);
        }
      };
      let r;
      try {
        r = await st.run(ctx);
      } catch (e) {
        if (e && e.gone) return;
        throw e;
      }
      if (!mine()) return;
      busy = false;
      $("#run").textContent = "Run it";
      const off = slots.findIndex((x, j) => x[0] !== put[j]),
        lineOf = (j) => {
          let k = 0;
          return rows.findIndex((t) => {
            k += t.split("▢").length - 1;
            return k > j;
          });
        };
      if (r.ok) {
        rows.concat(list).forEach((_, i) => (marks[i] = "good"));
        draw();
        $("#run").disabled = true;
        return ui.done("#stage", s.why, { by: "#stage" });
      }
      const own = off >= 0 && slots[off][1] && slots[off][1][put[off]],
        line = own ? lineOf(off) : r.line === undefined ? lineOf(Math.max(0, off)) : r.line;
      if (!stack)
        slots.forEach((x, j) => {
          const l = lineOf(j);
          if (marks[l] !== "bad") marks[l] = x[0] === put[j] ? "good" : "bad";
        });
      marks[line] = "bad";
      draw();
      ui.bad(`#prog li[data-i="${line}"]`, own || r.why || s.no, { by: "#prog" });
    };
    $("#run").onclick = start;
    draw();
    const sol = stack ? s.solution : slots.map((x) => x[0]);
    return {
      how:
        s.how ||
        (stack
          ? "Drag the blocks into the program, or click them. Then run it and watch."
          : "Drag a value into each gap, or click it. Then run it and watch."),
      hint: (n) =>
        n
          ? [
              stack
                ? "#toks"
                : all("#prog .slot")[
                    Math.max(
                      0,
                      slots.findIndex((x, j) => put[j] !== x[0])
                    )
                  ],
              stack
                ? `One way:<pre class="sol">${sol.map(esc).join("\n")}</pre>`
                : `<code>${esc(
                    sol[
                      Math.max(
                        0,
                        slots.findIndex((x, j) => put[j] !== x[0])
                      )
                    ]
                  )}</code> belongs here.`
            ]
          : ["#stage", s.hint],
      wrong: () => {
        if (stack) {
          list.splice(0, 99, s.solution[s.solution.length - 1]);
        } else {
          const w = s.tokens.find((t) => t !== slots[0][0]);
          put[0] = w;
          for (let j = 1; j < put.length; j++)
            put[j] = put[j] || (s.again || w !== slots[j][0] ? slots[j][0] : slots[0][0]);
        }
        draw();
        start();
      },
      right: () => {
        if (stack) list.splice(0, 99, ...s.solution);
        else slots.forEach((x, j) => (put[j] = x[0]));
        draw();
        start();
      }
    };
  };
})();
