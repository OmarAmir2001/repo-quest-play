/* Choose one. opts: [[text, why], ...], the first one is right. mono: the options are code */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $ } = Q;
  const { mix, all, two, out, seen } = Q.stepTools;

  K.pick = function (s, ui) {
    const o = mix(s.opts.length, s.question);
    two(
      s,
      ui,
      `<div class="answers">${o.map((i) => `<button class="answer" data-i="${i}">${s.mono ? `<span class="codeopt">${Q.code(s.opts[i][0], s.file && s.mono !== 1 ? s.mono : "a.py")}</span>` : s.opts[i][0]}</button>`).join("")}</div>`
    );
    const at = (i) => $(`.answer[data-i="${i}"]`);
    const pick = (i) => {
      if (i) return ui.bad(at(i), s.opts[i][1], { off: at(i) });
      out(s);
      at(0).classList.add("won");
      ui.done(at(0), s.opts[0][1]);
    };
    all(".answer", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    return {
      how: s.how || "Choose one answer.",
      hint: (n) => (n ? [at(0), "It is this one. Click it to read why."] : [seen(s, $(".answers")), s.hint]),
      wrong: () => {
        const b = all(".answer:not(:disabled)", ui.box).find((x) => x.dataset.i !== "0");
        if (!b) return false;
        b.click();
      },
      right: () => at(0).click()
    };
  };
})();
