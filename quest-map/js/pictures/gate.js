/* A door that lets numbers in (tune). */
(function () {
  const Q = window.Quest,
    S = Q.stages,
    esc = Q.esc,
    svg = Q.stageSvg;

  S.gate = function (el, o) {
    const X = (v) => 30 + ((v - o.from) / (o.to - o.from)) * 460,
      n = svg(
        el,
        520,
        170,
        `<rect id="ok" y="34" height="88" rx="8" fill="#33cec0" opacity=".28"/><path d="M30 122H490" stroke="var(--b3)" stroke-width="3"/>${o.ticks.map((t) => `<path d="M${X(t)} 122v8" stroke="var(--b3)" stroke-width="2"/><text x="${X(t)}" y="150" class="t s" text-anchor="middle">${t}</text>`).join("")}<g id="d"></g>`,
        "Requests on a number line. The coloured part is let in."
      );
    return {
      draw(v) {
        const inn = (k) => k > v[0] && k <= v[1],
          a = X(v[0]),
          b = X(Math.max(...v));
        n.querySelector("#ok").setAttribute("x", a);
        n.querySelector("#ok").setAttribute("width", Math.max(0, b - a));
        let bad = 0;
        n.querySelector("#d").innerHTML = o.dots
          .map(([k, real], i) => {
            const r = inn(k) === real;
            bad += !r;
            return `<g transform="translate(${X(k)},${62 + (i % 3) * 20})"><circle r="8" fill="${real ? "#33cec0" : "#ff6b7a"}" stroke="${r ? "#08142e" : "#f5a623"}" stroke-width="${r ? 1.5 : 4}"/>${real ? "" : '<path d="M-3-3l6 6M3-3l-6 6" stroke="#08142e" stroke-width="2"/>'}</g>`;
          })
          .join("");
        const missed = o.dots.filter(([k, r]) => r && !inn(k)).length,
          slipped = o.dots.filter(([k, r]) => !r && inn(k)).length;
        return {
          ok: !bad,
          score: `Real rides refused: <b>${missed}</b>. Nonsense let in: <b>${slipped}</b>`,
          missed,
          slipped
        };
      }
    };
  };
  void esc;
})();
