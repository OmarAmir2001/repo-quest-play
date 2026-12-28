/* Put in order. parts: [[text, why it comes now, why it is too early], ...] in the right order.
   extra: [[text, why it does not belong], ...]. file: draw it as code of that kind */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $ } = Q;
  const { mix, all, out } = Q.stepTools;

  K.order = function (s, ui) {
    const everything = [
        ...s.parts.map((p, i) => ({ t: p[0], i, p })),
        ...(s.extra || []).map((x) => ({ t: x[0], i: -1, x }))
      ],
      o = mix(everything.length, s.question);
    let at = 0;
    const tray = (t) => (s.file ? `<span class="codeopt">${Q.code(t.trim(), s.file)}</span>` : t);
    ui.box.className = "two";
    ui.box.innerHTML = `<div class="panel"><p class="fname">${s.name || (s.file ? Q.langName(s.file) : "In order")}</p>${s.file ? '<pre class="code vs grow" id="src"></pre>' : '<ol class="ord" id="src"></ol>'}<div id="out"></div></div>
      <div class="panel" id="act"><p class="fname">${s.file ? "Blocks" : "Steps"}</p><div class="answers tight">${o.map((k, n) => `<button class="answer" data-k="${k}">${tray(everything[k].t)}</button>`).join("")}</div></div>`;
    const el = (k) => $(`[data-k="${k}"]`),
      ghost = () => (at < s.parts.length ? "▢▢▢" : "");
    const draw = () => {
      const done = s.parts.slice(0, at).map((p) => p[0]);
      $("#src").innerHTML = s.file
        ? Q.code(
            (s.before || "") +
              done.join("\n") +
              (done.length && ghost() ? "\n" : "") +
              ghost() +
              (s.after && at === s.parts.length ? s.after : ""),
            s.file
          ).replace("▢▢▢", '<span class="hole">next block</span>')
        : done.map((t) => `<li>${t}</li>`).join("") + (ghost() ? '<li class="next">What comes next?</li>' : "");
    };
    const pick = (k) => {
      const e = everything[k];
      if (e.i < 0) return ui.bad(el(k), e.x[1], { off: el(k) });
      const same = e.i !== at && s.parts[at] && e.t === s.parts[at][0];
      if (e.i !== at && !same) return ui.bad(el(k), e.p[2]);
      const why = s.parts[at][1];
      el(k).disabled = true;
      el(k).classList.add("used");
      at++;
      draw();
      if (at < s.parts.length) return ui.good(el(k), why, { by: innerWidth > 760 ? "#src" : "#act" });
      out(s);
      ui.done("#src", s.why || why);
    };
    all(".answer", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.k)));
    draw();
    Q.drag(ui.box, ".answer", "#src", (el) => pick(+el.dataset.k));
    const now = () => everything.findIndex((e) => e.i === at);
    return {
      how:
        s.how ||
        (s.file
          ? "Drag the block that comes next into the file, or click it."
          : "Drag the step that comes next into the list, or click it."),
      hint: (n) => (n ? [el(now()), "This one comes next."] : ["#src .hole, #src .next", s.hint]),
      wrong: () => {
        const b = all(".answer:not(:disabled)", ui.box).find(
          (x) => +x.dataset.k !== now() && everything[x.dataset.k].t !== s.parts[at][0]
        );
        if (!b) return false;
        pick(+b.dataset.k);
      },
      right: () => pick(now())
    };
  };
})();
