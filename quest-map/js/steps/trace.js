/* Trace: go through the code line by line. frames: [line, {name: value}, question?], question: [text, [[right, why], [wrong, why], ...]] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { shuffled, all } = Q.stepTools;

  K.trace = function (s, ui) {
    let at = -1;
    ui.box.className = "two";
    ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "Python")}</p><pre class="code vs steps" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><p class="fname">What Python remembers now</p><div class="vars" id="vars"></div><div id="ask"></div></div>`;
    const ln = all("#src .ln"),
      vars = (o, q) => {
        const old = at > 0 ? s.frames[at - 1][1] : {};
        $("#vars").innerHTML =
          Object.entries(o)
            .map(
              ([k, v]) =>
                `<div class="var ${old[k] !== v ? "new" : ""}"><b>${esc(k)}</b><span>${q === k ? "?" : esc(v)}</span></div>`
            )
            .join("") || '<p class="small muted">Nothing yet.</p>';
      };
    const show = () => {
      const [l, o, q] = s.frames[at];
      ln.forEach((e, i) => e.classList.toggle("at", i === l - 1));
      vars(o, q && q[2]);
      if (!q) {
        $("#ask").innerHTML = '<button class="btn go" id="next">Next line</button>';
        $("#next").onclick = next;
        return;
      }
      const opts = shuffled(
        q[1].map((x, i) => i),
        s.question + at
      );
      $("#ask").innerHTML =
        `<p class="askq">${q[0]}</p><div class="snips">${opts.map((i) => `<button class="codebit" data-i="${i}">${esc(q[1][i][0])}</button>`).join("")}</div>`;
      all("#ask .codebit").forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.i;
            if (i) return ui.bad(b, q[1][i][1], { off: b });
            vars(o);
            all("#ask .codebit").forEach((x) => (x.disabled = true));
            if (at === s.frames.length - 1) return ui.done("#vars", q[1][0][1], { by: "#ask" });
            $("#ask").innerHTML = '<button class="btn go" id="next">Next line</button>';
            $("#next").onclick = next;
            ui.good("#vars", q[1][0][1], { by: "#ask" });
          })
      );
    };
    const next = () => {
      Q.hush();
      at++;
      show();
    };
    next();
    return {
      how: s.how || "You are Python. Go line by line, and say what changes.",
      hint: (n) => {
        const b = $('#ask .codebit[data-i="0"]');
        return n && b ? [b, "It is this one."] : ["#src .at", s.hint];
      },
      wrong: () => {
        while (!s.frames[at][2]) next();
        const b = $('#ask .codebit:not([data-i="0"]):not(:disabled)');
        if (!b) return false;
        b.click();
      },
      right: () => {
        if ($("#next")) next();
        while (!s.frames[at][2]) next();
        $('#ask .codebit[data-i="0"]').click();
      }
    };
  };
})();
