/* Breakit: find an input where the code does not do what the rule says. args: [[name, kind, example]], kind: number, list, text */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { all } = Q.stepTools;

  K.breakit = function (s, ui) {
    ui.box.className = "two";
    ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><pre class="code vs" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><p class="fname">The rule</p><ul class="must">${s.rule.map((r) => `<li>${r}</li>`).join("")}</ul><div class="call"><code>${s.fname}(</code>${s.args.map((a, i) => `<input type="text" id="a${i}" aria-label="${a[0]}" placeholder="${esc(a[2])}" autocomplete="off" spellcheck="false">`).join("<code>,</code>")}<code>)</code></div><button class="btn go" id="try">Try to break it</button><ol class="tries" id="tries"></ol></div>`;
    const read = (t, k) => {
      t = t.trim();
      if (k === "number") return /^-?\d+(\.\d+)?$/.test(t) ? +t : undefined;
      if (k === "list") {
        const m = t.match(/^\[(.*)\]$/);
        if (!m) return undefined;
        const a = m[1].trim() ? m[1].split(",").map((x) => x.trim()) : [];
        return a.every((x) => /^-?\d+(\.\d+)?$/.test(x)) ? a.map(Number) : undefined;
      }
      return t.replace(/^["']|["']$/g, "");
    };
    const go = () => {
      const raw = s.args.map((a, i) => $("#a" + i).value),
        v = raw.map((t, i) => read(t, s.args[i][1])),
        no = v.findIndex((x) => x === undefined || (typeof x === "string" && !raw[v.indexOf(x)].trim()));
      if (no >= 0)
        return Q.spot(
          "#a" + no,
          `Write ${s.args[no][1] === "list" ? "a list, for example <code>[3, 5]</code>. An empty list is <code>[]</code>" : "a number, for example <code>" + esc(s.args[no][2]) + "</code>"}. This cost nothing.`,
          { title: "I cannot read that" }
        );
      const got = s.fn(...v),
        want = s.want(...v),
        same = String(got) === String(want),
        call = `${s.fname}(${raw.map((x) => x.trim()).join(", ")})`;
      $("#tries").insertAdjacentHTML(
        "afterbegin",
        `<li class="${same ? "" : "hit"}"><code>${esc(call)}</code><span>gives ${esc(String(got))}</span></li>`
      );
      same
        ? ui.bad(
            "#tries li",
            `${esc(call)} gives <b>${esc(String(got))}</b>, and that is what the rule says. ${s.no}`,
            { by: "#tries" }
          )
        : ui.done(
            "#tries li",
            `The rule says <b>${esc(String(want))}</b>, the code gives <b>${esc(String(got))}</b>. ${s.why}`,
            { by: "#tries" }
          );
    };
    $("#try").onclick = go;
    all("input", ui.box).forEach(
      (f) =>
        (f.onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            go();
          }
        })
    );
    const fill = (a) => a.forEach((x, i) => ($("#a" + i).value = x));
    return {
      how: s.how || "Read the rule. Then type a value where the code does something else, and press the button.",
      hint: (n) =>
        n ? ["#a0", `Try <code>${esc(s.fname + "(" + s.solution.join(", ") + ")")}</code>`] : ["#src", s.hint],
      wrong: () => {
        fill(s.fine);
        go();
      },
      right: () => {
        fill(s.solution);
        go();
      }
    };
  };
})();
