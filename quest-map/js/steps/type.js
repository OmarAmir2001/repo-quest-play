/* Type the answer. answer: [accepted, ...], near: [[regular expression, why], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { two, out, seen, clean } = Q.stepTools;

  K.type = function (s, ui) {
    two(
      s,
      ui,
      `<label for="ans">${s.label || "Your answer"}</label><div class="typed"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(s.ph || "Type it here")}"><button class="btn go" id="check">Check</button></div>`
    );
    const f = $("#ans"),
      norm = (t) => {
        t = clean(t);
        return s.tight ? t.replace(/\s/g, "") : t;
      };
    const check = () => {
      const v = norm(f.value);
      if (!v) return Q.spot(f, "Type something first. An empty field costs nothing.", { title: "Nothing here yet" });
      if (s.answer.some((a) => norm(a) === v)) {
        out(s);
        f.disabled = true;
        return ui.done(f, s.why);
      }
      const n = (s.near || []).find(([re]) => new RegExp(re).test(v));
      ui.bad(f, n ? n[1] : s.no);
    };
    $("#check").onclick = check;
    f.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        check();
      }
    };
    if (matchMedia("(min-width:900px)").matches) f.focus({ preventScroll: true });
    return {
      how: s.how || "Type the answer and press Enter.",
      hint: (n) => (n ? [f, `Type <code>${esc(s.answer[0])}</code>`] : [seen(s, f), s.hint]),
      wrong: () => {
        f.value = "asdf";
        check();
      },
      right: () => {
        f.value = s.answer[0];
        check();
      }
    };
  };
})();
