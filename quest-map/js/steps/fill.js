/* Fill the gaps. code holds one ▢ per gap. holes: [[[right, why], [wrong, why], ...], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { mix, all, out } = Q.stepTools;

  K.fill = function (s, ui) {
    let at = 0;
    const parts = s.code.split("▢");
    ui.box.className = "two";
    ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs" id="src"></pre><div id="out"></div></div><div class="panel" id="act"></div>`;
    const draw = () => {
      $("#src").innerHTML = Q.code(
        parts.map((p, i) => p + (i < at ? s.holes[i][0][0] : i < s.holes.length ? "▢▢▢" : "")).join(""),
        s.file || "a.py"
      )
        .replace("▢▢▢", '<span class="hole now">?</span>')
        .replace(/▢▢▢/g, '<span class="hole">…</span>');
      if (at >= s.holes.length) {
        $("#act").innerHTML = "";
        return;
      }
      const h = s.holes[at],
        o = mix(h.length, s.question + at);
      $("#act").innerHTML =
        `<p class="fname">Gap ${at + 1} of ${s.holes.length}</p><div class="snips">${o.map((i) => `<button class="codebit" data-i="${i}">${esc(h[i][0])}</button>`).join("")}</div>`;
      all(".codebit", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    };
    const el = (i) => $(`.codebit[data-i="${i}"]`);
    const pick = (i) => {
      const h = s.holes[at];
      if (i) return ui.bad(el(i), h[i][1], { off: el(i) });
      at++;
      draw();
      if (at < s.holes.length) return ui.good(".hole.now", h[0][1], { by: "#src" });
      out(s);
      ui.done("#src", h[0][1]);
    };
    draw();
    Q.drag(ui.box, ".codebit", "#src", (el) => pick(+el.dataset.i));
    return {
      how: s.how || "Drag the word that fits into the marked gap, or click it.",
      hint: (n) => (n ? [el(0), "This one fits."] : [".hole.now", s.hint]),
      wrong: () => {
        const b = all(".codebit:not(:disabled)", ui.box).find((x) => x.dataset.i !== "0");
        if (!b) return false;
        b.click();
      },
      right: () => el(0).click()
    };
  };
})();
