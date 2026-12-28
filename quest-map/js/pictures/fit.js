/* A line through points (tune). */
(function () {
  const Q = window.Quest,
    S = Q.stages,
    svg = Q.stageSvg;

  S.fit = function (el, o) {
    const X = (v) => 46 + v * 44,
      Y = (v) => 226 - v * 4.1,
      n = svg(
        el,
        520,
        262,
        `<path d="M46 16V226H508" fill="none" stroke="var(--b3)" stroke-width="2"/><text x="277" y="260" class="t s" text-anchor="middle">km</text><text x="54" y="16" class="t s">minutes</text>${[0, 2, 4, 6, 8, 10].map((v) => `<text x="${X(v)}" y="244" class="t s" text-anchor="middle">${v}</text>`).join("")}${[10, 20, 30, 40, 50].map((v) => `<text x="40" y="${Y(v) + 4}" class="t s" text-anchor="end">${v}</text>`).join("")}<g id="gap"></g><path id="ln" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/>${o.points.map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="6" fill="#33cec0" stroke="#08142e" stroke-width="1.500"/>`).join("")}`,
        "Rides as points, distance to the right, minutes up, and a line you can move."
      );
    const cut = (v) => Math.max(-2, Math.min(54, v));
    return {
      draw(v) {
        const f = (k) => v[0] * k + (v[1] || 0),
          err = o.points.reduce((s, [a, b]) => s + Math.abs(f(a) - b), 0) / o.points.length;
        n.querySelector("#ln").setAttribute(
          "d",
          `M${X(0)} ${Y(cut(f(0)))}L${X(v[0] && f(10.4) > 54 ? (54 - (v[1] || 0)) / v[0] : 10.4)} ${Y(cut(f(10.4)))}`
        );
        n.querySelector("#gap").innerHTML = o.points
          .map(([a, b]) => `<path d="M${X(a)} ${Y(b)}V${Y(cut(f(a)))}" stroke="#ff6b7a" stroke-width="2.500"/>`)
          .join("");
        return {
          ok: err <= o.limit,
          score: `Wrong by <b>${err.toFixed(1)}</b> minutes on average. Goal: ${o.limit} or less`
        };
      }
    };
  };
})();
