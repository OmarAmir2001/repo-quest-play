/* Click the line. bad: [line numbers, from 1], others: {line: why not}, no: why not for the rest */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { all } = Q.stepTools;

  K.line = function (s, ui) {
    ui.box.className = "one";
    ui.box.innerHTML = `<div class="panel">${s.log ? `<pre class="code vs plain" id="log">${Q.code(s.log, "term")}</pre>` : ""}<p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs hunt" id="src">${Q.code(s.code, s.file || "a.py")}</pre></div>`;
    const rows = all(".ln", $("#src")),
      text = s.code.split("\n");
    const pick = (i) => {
      if (s.bad.includes(i)) {
        rows[i - 1].classList.add("found");
        return ui.done(rows[i - 1], s.why, { by: "#src" });
      }
      ui.bad(rows[i - 1], (s.others || {})[i] || s.no, { by: "#src" });
    };
    rows.forEach((r, i) => {
      if (!text[i].trim()) return;
      r.setAttribute("role", "button");
      r.tabIndex = 0;
      r.onclick = () => pick(i + 1);
      r.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick(i + 1);
        }
      };
    });
    return {
      how: s.how || "Click the line.",
      hint: (n) => (n ? [rows[s.bad[0] - 1], "It is this line."] : [s.log ? "#log" : "#src", s.hint]),
      wrong: () => pick(text.findIndex((t, i) => t.trim() && !s.bad.includes(i + 1)) + 1),
      right: () => pick(s.bad[0])
    };
  };
})();
