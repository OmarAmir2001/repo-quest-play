/* Connect the two. pairs: [[left, right, clue when it is wrong, why it is right], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { mix, all } = Q.stepTools;

  K.match = function (s, ui) {
    const n = s.pairs.length,
      r = mix(n, s.question),
      ok = new Set();
    let sel = null;
    ui.box.className = "one";
    ui.box.innerHTML = `<div class="match" id="match"><svg aria-hidden="true"></svg>${s.pairs.map((p, i) => `<button class="l" data-l="${i}" style="grid-column:1;grid-row:${i + 1}">${esc(p[0])}</button><button class="r" data-r="${r[i]}" style="grid-column:2;grid-row:${i + 1}">${s.mono ? `<code>${esc(s.pairs[r[i]][1])}</code>` : s.pairs[r[i]][1]}</button>`).join("")}</div>`;
    const m = $("#match"),
      L = (i) => $(`[data-l="${i}"]`, m),
      R = (i) => $(`[data-r="${i}"]`, m);
    const lines = () => {
      const b = m.getBoundingClientRect();
      $("svg", m).innerHTML = [...ok]
        .map((i) => {
          const x = L(i).getBoundingClientRect(),
            y = R(i).getBoundingClientRect(),
            x1 = x.right - b.left + 2,
            x2 = y.left - b.left - 2,
            y1 = x.top + x.height / 2 - b.top,
            y2 = y.top + y.height / 2 - b.top,
            c = (x1 + x2) / 2;
          return `<path d="M${x1} ${y1} C${c} ${y1} ${c} ${y2} ${x2} ${y2}" fill="none" stroke="var(--hot)" stroke-width="5" stroke-linecap="round"/>`;
        })
        .join("");
    };
    new ResizeObserver(lines).observe(m);
    const pickL = (i) => {
      if (ok.has(i)) return;
      Q.hush();
      sel = i;
      all(".l", m).forEach((b) => b.classList.toggle("sel", +b.dataset.l === i));
    };
    const pickR = (j) => {
      if (ok.has(j)) return;
      if (sel === null)
        return Q.spot(
          L(s.pairs.findIndex((p, i) => !ok.has(i))),
          "Start on the left: click one of these, then its partner on the right.",
          { title: "Left side first" }
        );
      if (sel !== j) return ui.bad(R(j), s.pairs[sel][2]);
      ok.add(j);
      L(j).classList.remove("sel");
      L(j).classList.add("ok");
      R(j).classList.add("ok");
      lines();
      sel = null;
      ok.size === n ? ui.done(R(j), s.pairs[j][3], { by: "#match" }) : ui.good(R(j), s.pairs[j][3], { by: "#match" });
    };
    all(".l", m).forEach((b) => (b.onclick = () => pickL(+b.dataset.l)));
    all(".r", m).forEach((b) => (b.onclick = () => pickR(+b.dataset.r)));
    const next = () => (sel !== null ? sel : s.pairs.findIndex((p, i) => !ok.has(i)));
    return {
      how: s.how || "Click one on the left, then its partner on the right.",
      hint: (k) => {
        const i = next();
        return k ? [R(i), `This belongs to <code>${esc(s.pairs[i][0])}</code>.`] : [L(i), s.pairs[i][2]];
      },
      wrong: () => {
        const left = [...Array(n).keys()].filter((i) => !ok.has(i));
        if (left.length < 2) return false;
        pickL(left[0]);
        pickR(left[1]);
      },
      right: () => {
        const i = next();
        pickL(i);
        pickR(i);
      }
    };
  };
})();
