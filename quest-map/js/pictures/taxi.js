/* The taxi. map: rows of text, . road, # building. */
(function () {
  const Q = window.Quest,
    S = Q.stages,
    svg = Q.stageSvg;

  const DIR = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1]
  ];
  S.taxi = function (el, o) {
    const M = o.map,
      W = M[0].length,
      H = M.length,
      T = 60,
      c = (x, y) => `translate(${x * T + T / 2}px,${y * T + T / 2}px)`;
    let car, node, rider, x, y, d, turn, has, done;
    const reset = () => {
      const cells = M.flatMap((r, j) =>
        [...r].map((k, i) =>
          k === "#"
            ? `<g transform="translate(${i * T + 7},${j * T + 7})"><rect width="46" height="46" rx="8" fill="var(--b1)"/><rect x="6" y="6" width="34" height="34" rx="5" fill="var(--b2)"/>${[0, 1, 2, 3].map((n) => `<rect x="${12 + (n % 2) * 13}" y="${12 + (n >> 1) * 13}" width="8" height="8" rx="1.500" fill="var(--b3)"/>`).join("")}</g>`
            : `<rect x="${i * T}" y="${j * T}" width="${T}" height="${T}" fill="var(--road)"/><circle cx="${i * T + 30}" cy="${j * T + 30}" r="2.500" fill="var(--dash)"/>`
        )
      ).join("");
      node = svg(
        el,
        W * T,
        H * T,
        `${cells}<g transform="translate(${o.home[0] * T + 30},${o.home[1] * T + 30})"><rect x="-21" y="-21" width="42" height="42" rx="10" fill="none" stroke="#33cec0" stroke-width="4" stroke-dasharray="7 5"/><path d="M-9 12V-13l19 7-19 7" fill="#33cec0" stroke="#08142e" stroke-width="1.500" stroke-linejoin="round"/></g>
        <g class="mv" id="rider" style="transform:${c(...o.rider)}"><circle cy="-7" r="7" fill="#f3c9a5" stroke="#08142e" stroke-width="1.500"/><path d="M-11 15c0-9 4-14 11-14s11 5 11 14z" fill="#a78bfa" stroke="#08142e" stroke-width="1.500"/></g>
        <g class="mv" id="car"><g><rect x="-23" y="-14" width="46" height="28" rx="9" fill="#f5a623" stroke="#08142e" stroke-width="2"/><rect x="2" y="-10" width="11" height="20" rx="3" fill="#bfe9f5" stroke="#08142e" stroke-width="1.500"/><rect x="-15" y="-10" width="7" height="20" rx="2" fill="#bfe9f5" stroke="#08142e" stroke-width="1.500"/><circle cx="18" cy="-8" r="2.500" fill="#fff"/><circle cx="18" cy="8" r="2.500" fill="#fff"/></g></g>`,
        "A small town map with a taxi, a rider and a flag."
      );
      car = node.querySelector("#car");
      rider = node.querySelector("#rider");
      [x, y, d] = o.start;
      turn = d * 90;
      has = done = false;
      put();
    };
    const put = () => {
      car.style.transform = `${c(x, y)} rotate(${turn}deg)`;
      if (has) rider.style.opacity = 0;
    };
    const road = (i, j) => M[j] && M[j][i] === ".",
      at = (p) => x === p[0] && y === p[1];
    const cond = (t) => {
      const no = /^not /.test(t),
        k = t.replace(/^not /, ""),
        v =
          k === "at_rider()"
            ? at(o.rider)
            : k === "at_flag()"
              ? at(o.home)
              : k === "road_ahead()"
                ? road(x + DIR[d][0], y + DIR[d][1])
                : false;
      return no ? !v : v;
    };
    const tree = (rows) => {
      const root = [],
        st = [[-1, root]];
      rows.forEach((r, i) => {
        const t = r.trim();
        if (!t) return;
        const ind = r.length - r.trimStart().length;
        while (st[st.length - 1][0] >= ind) st.pop();
        const n = { t, i, kids: [] };
        st[st.length - 1][1].push(n);
        st.push([ind, n.kids]);
      });
      return root;
    };
    reset();
    return {
      reset,
      async run(ctx) {
        reset();
        await ctx.line(-1, 350);
        let steps = 0;
        const act = async (n) => {
          if (++steps > 90)
            throw {
              line: n.i,
              why: "The taxi drives round and round and never comes to an end. When should this loop stop?"
            };
          const t = n.t;
          if (t === "drive()") {
            const i = x + DIR[d][0],
              j = y + DIR[d][1];
            if (!road(i, j)) {
              car.style.transform = `${c(x + DIR[d][0] * 0.28, y + DIR[d][1] * 0.28)} rotate(${turn}deg)`;
              await ctx.line(n.i, 260);
              put();
              await ctx.line(n.i, 200);
              throw {
                line: n.i,
                why: "Bump. There is no road ahead, so the taxi hits something here. Follow the taxi with your finger up to this point."
              };
            }
            x = i;
            y = j;
          } else if (t === "left()") {
            d = (d + 3) % 4;
            turn -= 90;
          } else if (t === "right()") {
            d = (d + 1) % 4;
            turn += 90;
          } else if (t === "pick_up()") {
            if (!at(o.rider) || has)
              throw {
                line: n.i,
                why: has
                  ? "The rider already sits in the car."
                  : "Nobody stands here. The taxi has to be on the same square as the rider."
              };
            has = true;
          } else if (t === "drop_off()") {
            if (!has) throw { line: n.i, why: "The taxi is empty. Who should get out?" };
            if (!at(o.home))
              throw { line: n.i, why: "This is not where the flag is. The rider does not want to get out here." };
            has = false;
            done = true;
            rider.style.transition = "none";
            rider.style.transform = c(o.home[0], o.home[1]);
            rider.style.opacity = 1;
          }
          put();
          await ctx.line(n.i, 330);
        };
        const run = async (list) => {
          for (let k = 0; k < list.length; k++) {
            const n = list[k],
              f = n.t.match(/^for \w+ in range\((\d+)\):$/),
              w = n.t.match(/^while (.+):$/),
              c2 = n.t.match(/^if (.+):$/);
            if (f) {
              for (let r = 0; r < +f[1]; r++) {
                await ctx.line(n.i, 160);
                await run(n.kids);
              }
            } else if (w) {
              while (cond(w[1])) {
                if (++steps > 90) throw { line: n.i, why: "This loop never ends: what it waits for never comes true." };
                await ctx.line(n.i, 160);
                await run(n.kids);
              }
              await ctx.line(n.i, 160);
            } else if (c2) {
              await ctx.line(n.i, 160);
              const e = list[k + 1] && list[k + 1].t === "else:" ? list[++k] : null;
              if (cond(c2[1])) await run(n.kids);
              else if (e) await run(e.kids);
            } else await act(n);
          }
        };
        try {
          await run(tree(ctx.lines));
        } catch (e) {
          if (!e.why) throw e;
          return { ok: false, ...e };
        }
        const last = ctx.lines.length - 1;
        return done
          ? { ok: true }
          : {
              ok: false,
              line: last,
              why: has
                ? "The rider still sits in the car. Bring the taxi to the flag, then let the rider get out."
                : "The program is over, and the rider still waits."
            };
      }
    };
  };
})();
