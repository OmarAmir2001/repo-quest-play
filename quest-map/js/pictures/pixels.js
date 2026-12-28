/* A picture made of numbers. */
(function () {
  const Q = window.Quest,
    S = Q.stages;

  const PW = 144,
    PH = 88;
  // drawn from numbers: a light sky, the sun, three pyramids with a dark and a half-dark side, sand, and a palm tree
  const photo = (() => {
    const p = [],
      pyr = [
        [34, 10, 70, 1],
        [80, 26, 68, 1],
        [116, 41, 67, 1]
      ];
    for (let y = 0; y < PH; y++)
      for (let x = 0; x < PW; x++) {
        let v = 196 - y * 0.55;
        const s = Math.hypot(x - 118, y - 17);
        if (s < 9.5) v = 254;
        else if (s < 16) v += (16 - s) * 3;
        if (y > 66 + 1.6 * Math.sin(x / 15)) v = 146 + 9 * Math.sin(x / 9 + y / 3);
        for (const [cx, top, base] of pyr.slice().reverse()) {
          const h = (y - top) / (base - top);
          if (h >= 0 && h <= 1 && Math.abs(x - cx) <= h * (base - top) * 0.95)
            v = (x < cx + h * 5 ? 34 : 92) + ((y >> 1) % 3) * 4;
        }
        if (y > 50 && y < 82 && Math.abs(x - 131 - (82 - y) * 0.05) < 1.3) v = 22;
        for (let k = 0; k < 6; k++) {
          const a = -2.9 + k * 0.52,
            d = Math.hypot(x - 132.5, y - 50);
          if (d < 11 && Math.abs(Math.atan2(y - 50 - d * d * 0.045, x - 132.5) - a) < 1.5 / Math.max(d, 1)) v = 28;
        }
        p.push(Math.round(v));
      }
    return p;
  })();
  Q.photo = photo;
  const paint = (cv, f, to = PH) => {
    const c = cv.getContext("2d"),
      im = c.createImageData(PW, PH);
    photo.forEach((v, i) => {
      const y = Math.floor(i / PW),
        g = y < to ? f(v) : v;
      im.data.set([g, g, g, 255], i * 4);
    });
    c.putImageData(im, 0, 0);
  };
  S.pixels = function (el, o) {
    el.innerHTML = `<div class="pics"><figure><canvas id="mine" width="${PW}" height="${PH}"></canvas><figcaption>Your picture</figcaption></figure><figure><canvas id="goal" width="${PW}" height="${PH}"></canvas><figcaption>Wanted</figcaption></figure></div>`;
    const mine = el.querySelector("#mine"),
      id = (v) => v;
    paint(mine, id);
    paint(el.querySelector("#goal"), (p) => o.f(o.goal, p));
    const same = (v) => photo.every((p) => o.f(v, p) === o.f(o.goal, p));
    return {
      draw(v) {
        paint(mine, (p) => o.f(v, p));
        return { ok: same(v) };
      },
      same,
      async run(ctx) {
        const v = ctx.values.map((t) => (isNaN(+t) ? t : +t));
        for (let y = 0; y <= PH; y += 4) {
          paint(mine, (p) => o.f(v, p), y);
          await ctx.line(o.path[(y / 4) % o.path.length], 110);
        }
        paint(mine, (p) => o.f(v, p));
        return { ok: same(v) };
      },
      reset() {
        paint(mine, id);
      }
    };
  };
})();
