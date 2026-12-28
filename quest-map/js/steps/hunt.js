/* Hunt: find one place with few looks. The place is not fixed: it hides in the larger part, so luck does not help.
   The player always gets all looks and sees every number. The first round that fails is free. */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $ } = Q;
  const { all } = Q.stepTools;

  K.hunt = function (s, ui) {
    let lo,
      hi,
      looks,
      seen,
      a,
      b,
      over,
      says,
      rounds = 0;
    const git = s.mode === "bisect";
    ui.box.className = "one";
    ui.box.innerHTML =
      '<div class="panel"><div class="hunt2 ' +
      (git ? "git" : "") +
      '" id="row"></div><p class="tally" id="score" aria-live="polite"></p><div class="row mid"><button class="btn go" id="again" hidden>Try again from the start</button></div></div>';
    const reset = () => {
      lo = 0;
      hi = s.n - 1;
      looks = 0;
      seen = {};
      a = 0;
      b = s.target * 2 + 41;
      over = false;
      says = "";
      $("#again").hidden = true;
      draw();
    };
    const draw = (end) => {
      $("#row").innerHTML =
        (git ? '<span class="end good">good</span>' : "") +
        Array.from(
          { length: s.n },
          (_, i) =>
            `<button data-i="${i}" class="${seen[i] ? seen[i][0] : ""} ${!seen[i] && (i < lo || i > hi) ? "gone" : ""} ${end === i ? "hit" : ""}" aria-label="${s.what} ${i + 1}" ${over || seen[i] || i < lo || i > hi ? "disabled" : ""}>${seen[i] ? seen[i][1] : git ? "" : "?"}</button>`
        ).join("") +
        (git ? '<span class="end bad">bad</span>' : "");
      $("#score").innerHTML =
        `${says ? says + "<br>" : ""}Looks: <b>${looks}</b> of ${s.limit}. Still possible: <b>${Math.max(0, hi - lo + 1)}</b>`;
      all("#row button").forEach((x) => (x.onclick = () => look(+x.dataset.i)));
    };
    const look = (i) => {
      if (over || i < lo || i > hi || seen[i]) return;
      Q.hush();
      looks++;
      const left = i - lo,
        right = hi - i;
      if (git) {
        const bad = left >= right;
        seen[i] = bad ? ["bad", "✕"] : ["good", "✓"];
        if (bad) hi = i - 1;
        else lo = i + 1;
        says = bad
          ? `${s.what} ${i + 1} is bad. The mistake was made there or earlier.`
          : `${s.what} ${i + 1} is good. The mistake came later.`;
        if (lo > hi) {
          const f = bad ? i : i + 1;
          over = true;
          draw(f < s.n ? f : -1);
          return ui.done("#row", s.why, { by: "#score" });
        }
      } else if (!left && !right) {
        seen[i] = ["hit", s.target];
        over = true;
        says = "Found it.";
        draw(i);
        return ui.done("#row", s.why, { by: "#score" });
      } else if (right >= left) {
        a += Math.max(1, Math.floor((s.target - a) / 2));
        seen[i] = ["good", a];
        lo = i + 1;
        says = `${a} is smaller than ${s.target}. So zone ${s.target} is further right.`;
      } else {
        b -= Math.max(1, Math.floor((b - s.target) / 2));
        seen[i] = ["bad", b];
        hi = i - 1;
        says = `${b} is larger than ${s.target}. So zone ${s.target} is further left.`;
      }
      if (looks >= s.limit) {
        over = true;
        draw();
        $("#again").hidden = false;
        const n = hi - lo + 1;
        return ui.bad(
          "#row",
          `All ${s.limit} looks are used, and ${n === 1 ? "one is" : n + " are"} still possible. ${s.no}`,
          {
            by: "#score",
            label: "OK",
            ...(rounds++ ? {} : { cost: 0, title: "Not found yet. The first round is free" })
          }
        );
      }
      draw();
    };
    reset();
    $("#again").onclick = () => {
      Q.hush();
      reset();
    };
    const mid = () => Math.floor((lo + hi) / 2);
    return {
      free: true,
      how: s.how,
      hint: (n) =>
        over
          ? ["#again", "Start again. This time look in the middle first."]
          : n
            ? [`#row [data-i="${mid()}"]`, "Look here, in the middle of what is left."]
            : ["#row", s.hint],
      wrong: () => {
        reset();
        for (let k = 0; k < s.limit; k++) look(lo);
      },
      right: () => {
        reset();
        let g = 0;
        while (g++ < 9 && !over) look(mid());
      }
    };
  };
})();
