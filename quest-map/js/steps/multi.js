/* Choose all that fit. opts: [[text, true or false, why], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { mix, all, two, out, seen } = Q.stepTools;

  K.multi = function (s, ui) {
    const o = mix(s.opts.length, s.question),
      need = s.opts.filter((x) => x[1]).length;
    two(
      s,
      ui,
      `<div class="answers">${o.map((i) => `<button class="answer tick" aria-pressed="false" data-i="${i}">${s.mono ? `<code>${esc(s.opts[i][0])}</code>` : s.opts[i][0]}</button>`).join("")}</div><button class="btn go" id="check" style="margin-top:12px">Check</button>`
    );
    const at = (i) => $(`.answer[data-i="${i}"]`),
      on = (i) => at(i).getAttribute("aria-pressed") === "true";
    all(".answer", ui.box).forEach(
      (b) =>
        (b.onclick = () => {
          Q.hush();
          b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
        })
    );
    $("#check").onclick = () => {
      const chosen = o.filter(on),
        wrong = chosen.find((i) => !s.opts[i][1]),
        left = need - chosen.filter((i) => s.opts[i][1]).length;
      if (!chosen.length)
        return Q.spot("#check", "Choose at least one first. This cost nothing.", { title: "Nothing chosen yet" });
      if (wrong !== undefined) return ui.bad(at(wrong), s.opts[wrong][2]);
      if (left)
        return ui.bad(
          "#check",
          `What you chose is right, but ${left === 1 ? "one more belongs" : left + " more belong"} to it. Look at the others again.`
        );
      o.forEach((i) => {
        at(i).classList.toggle("won", !!s.opts[i][1]);
        at(i).disabled = true;
        at(i).insertAdjacentHTML("beforeend", `<small>${s.opts[i][2]}</small>`);
      });
      out(s);
      ui.done("#check", s.why);
    };
    return {
      how: s.how || "Choose all that fit, then press Check.",
      hint: (n) => {
        const i = o.find((x) => s.opts[x][1] && !on(x));
        return n && i !== undefined ? [at(i), "This one belongs to it."] : [seen(s, $(".answers")), s.hint];
      },
      wrong: () => {
        o.forEach((i) => at(i).setAttribute("aria-pressed", "false"));
        at(o.find((i) => !s.opts[i][1])).click();
        $("#check").click();
      },
      right: () => {
        o.forEach((i) => at(i).setAttribute("aria-pressed", !!s.opts[i][1]));
        $("#check").click();
      }
    };
  };
})();
