/* The pictures that move when the player's answer runs. Quest.stages.name(element, settings) returns
   {run(ctx)} for "live" steps and {draw(values)} for "tune" steps. Quest.drag lets things be dragged as well as clicked. */
(function () {
  const Q = window.Quest, S = (Q.stages = {}), esc = Q.esc;
  const svg = (el, w, h, inner, label) => { el.innerHTML = `<svg class="stage" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`; return el.firstChild; };

  // drag el onto a target; a click still works. sel: what can be dragged, to: where it can land
  Q.drag = function (root, sel, to, land) {
    root.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(sel); if (!el || el.disabled || e.button || (e.pointerType === "touch" && !el.matches(".tok,.codebit,.item *,.item"))) return;
      const x0 = e.clientX, y0 = e.clientY, box = el.getBoundingClientRect(); let ghost = null;
      const over = (ev) => { const t = document.elementFromPoint(ev.clientX, ev.clientY); return t && t.closest(to); };
      const move = (ev) => {
        if (!ghost) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return; Q.hush(); ghost = el.cloneNode(true); ghost.className += " ghost"; ghost.style.width = box.width + "px"; document.body.append(ghost); el.classList.add("lifted"); }
        ghost.style.transform = `translate(${box.left + ev.clientX - x0}px,${box.top + ev.clientY - y0}px) rotate(-2deg)`;
        root.querySelectorAll(".over").forEach((n) => n.classList.remove("over")); const t = over(ev); if (t) t.classList.add("over");
      };
      const up = (ev) => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (!ghost) return;
        ghost.remove(); el.classList.remove("lifted"); root.querySelectorAll(".over").forEach((n) => n.classList.remove("over"));
        const stop = (c) => { c.stopPropagation(); c.preventDefault(); }; addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => removeEventListener("click", stop, true), 30);
        const t = ev.type === "pointerup" && over(ev); if (t) land(el, t);
      };
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
  };

  // ---------------------------------------------------------------- a picture made of numbers
  const PW = 144, PH = 88;
  // drawn from numbers: a light sky, the sun, three pyramids with a dark and a half-dark side, sand, and a palm tree
  const photo = (() => { const p = [], pyr = [[34, 10, 70, 1], [80, 26, 68, 1], [116, 41, 67, 1]]; for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    let v = 196 - y * 0.55; const s = Math.hypot(x - 118, y - 17); if (s < 9.5) v = 254; else if (s < 16) v += (16 - s) * 3; if (y > 66 + 1.6 * Math.sin(x / 15)) v = 146 + 9 * Math.sin(x / 9 + y / 3);
    for (const [cx, top, base] of pyr.slice().reverse()) { const h = (y - top) / (base - top); if (h >= 0 && h <= 1 && Math.abs(x - cx) <= h * (base - top) * 0.95) v = (x < cx + h * 5 ? 34 : 92) + ((y >> 1) % 3) * 4; }
    if (y > 50 && y < 82 && Math.abs(x - 131 - (82 - y) * 0.05) < 1.3) v = 22; for (let k = 0; k < 6; k++) { const a = -2.9 + k * 0.52, d = Math.hypot(x - 132.500, y - 50); if (d < 11 && Math.abs(Math.atan2(y - 50 - d * d * 0.045, x - 132.500) - a) < 1.5 / Math.max(d, 1)) v = 28; }
    p.push(Math.round(v)); } return p; })();
  Q.photo = photo;
  const paint = (cv, f, to = PH) => { const c = cv.getContext("2d"), im = c.createImageData(PW, PH); photo.forEach((v, i) => { const y = Math.floor(i / PW), g = y < to ? f(v) : v; im.data.set([g, g, g, 255], i * 4); }); c.putImageData(im, 0, 0); };
  S.pixels = function (el, o) {
    el.innerHTML = `<div class="pics"><figure><canvas id="mine" width="${PW}" height="${PH}"></canvas><figcaption>Your picture</figcaption></figure><figure><canvas id="goal" width="${PW}" height="${PH}"></canvas><figcaption>Wanted</figcaption></figure></div>`;
    const mine = el.querySelector("#mine"), id = (v) => v; paint(mine, id); paint(el.querySelector("#goal"), (p) => o.f(o.goal, p));
    const same = (v) => photo.every((p) => o.f(v, p) === o.f(o.goal, p));
    return { draw(v) { paint(mine, (p) => o.f(v, p)); return { ok: same(v) }; }, same,
      async run(ctx) { const v = ctx.values.map((t) => (isNaN(+t) ? t : +t)); for (let y = 0; y <= PH; y += 4) { paint(mine, (p) => o.f(v, p), y); await ctx.line(o.path[(y / 4) % o.path.length], 110); } paint(mine, (p) => o.f(v, p)); return { ok: same(v) }; }, reset() { paint(mine, id); } };
  };

  // ---------------------------------------------------------------- the taxi. map: rows of text, . road, # building
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  S.taxi = function (el, o) {
    const M = o.map, W = M[0].length, H = M.length, T = 60, c = (x, y) => `translate(${x * T + T / 2}px,${y * T + T / 2}px)`; let car, node, rider, x, y, d, turn, has, done;
    const reset = () => {
      const cells = M.flatMap((r, j) => [...r].map((k, i) => (k === "#" ? `<g transform="translate(${i * T + 7},${j * T + 7})"><rect width="46" height="46" rx="8" fill="var(--b1)"/><rect x="6" y="6" width="34" height="34" rx="5" fill="var(--b2)"/>${[0, 1, 2, 3].map((n) => `<rect x="${12 + (n % 2) * 13}" y="${12 + (n >> 1) * 13}" width="8" height="8" rx="1.500" fill="var(--b3)"/>`).join("")}</g>` : `<rect x="${i * T}" y="${j * T}" width="${T}" height="${T}" fill="var(--road)"/><circle cx="${i * T + 30}" cy="${j * T + 30}" r="2.500" fill="var(--dash)"/>`))).join("");
      node = svg(el, W * T, H * T, `${cells}<g transform="translate(${o.home[0] * T + 30},${o.home[1] * T + 30})"><rect x="-21" y="-21" width="42" height="42" rx="10" fill="none" stroke="#33cec0" stroke-width="4" stroke-dasharray="7 5"/><path d="M-9 12V-13l19 7-19 7" fill="#33cec0" stroke="#08142e" stroke-width="1.500" stroke-linejoin="round"/></g>
        <g class="mv" id="rider" style="transform:${c(...o.rider)}"><circle cy="-7" r="7" fill="#f3c9a5" stroke="#08142e" stroke-width="1.500"/><path d="M-11 15c0-9 4-14 11-14s11 5 11 14z" fill="#a78bfa" stroke="#08142e" stroke-width="1.500"/></g>
        <g class="mv" id="car"><g><rect x="-23" y="-14" width="46" height="28" rx="9" fill="#f5a623" stroke="#08142e" stroke-width="2"/><rect x="2" y="-10" width="11" height="20" rx="3" fill="#bfe9f5" stroke="#08142e" stroke-width="1.500"/><rect x="-15" y="-10" width="7" height="20" rx="2" fill="#bfe9f5" stroke="#08142e" stroke-width="1.500"/><circle cx="18" cy="-8" r="2.500" fill="#fff"/><circle cx="18" cy="8" r="2.500" fill="#fff"/></g></g>`, "A small town map with a taxi, a rider and a flag.");
      car = node.querySelector("#car"); rider = node.querySelector("#rider"); [x, y, d] = o.start; turn = d * 90; has = done = false; put();
    };
    const put = () => { car.style.transform = `${c(x, y)} rotate(${turn}deg)`; if (has) rider.style.opacity = 0; };
    const road = (i, j) => M[j] && M[j][i] === ".", at = (p) => x === p[0] && y === p[1];
    const cond = (t) => { const no = /^not /.test(t), k = t.replace(/^not /, ""), v = k === "at_rider()" ? at(o.rider) : k === "at_flag()" ? at(o.home) : k === "road_ahead()" ? road(x + DIR[d][0], y + DIR[d][1]) : false; return no ? !v : v; };
    const tree = (rows) => { const root = [], st = [[-1, root]]; rows.forEach((r, i) => { const t = r.trim(); if (!t) return; const ind = r.length - r.trimStart().length; while (st[st.length - 1][0] >= ind) st.pop(); const n = { t, i, kids: [] }; st[st.length - 1][1].push(n); st.push([ind, n.kids]); }); return root; };
    reset();
    return { reset, async run(ctx) {
      reset(); await ctx.line(-1, 350); let steps = 0;
      const act = async (n) => {
        if (++steps > 90) throw { line: n.i, why: "The taxi drives round and round and never comes to an end. When should this loop stop?" };
        const t = n.t;
        if (t === "drive()") { const i = x + DIR[d][0], j = y + DIR[d][1]; if (!road(i, j)) { car.style.transform = `${c(x + DIR[d][0] * 0.28, y + DIR[d][1] * 0.28)} rotate(${turn}deg)`; await ctx.line(n.i, 260); put(); await ctx.line(n.i, 200); throw { line: n.i, why: "Bump. There is no road ahead, so the taxi hits something here. Follow the taxi with your finger up to this point." }; } x = i; y = j; }
        else if (t === "left()") { d = (d + 3) % 4; turn -= 90; } else if (t === "right()") { d = (d + 1) % 4; turn += 90; }
        else if (t === "pick_up()") { if (!at(o.rider) || has) throw { line: n.i, why: has ? "The rider already sits in the car." : "Nobody stands here. The taxi has to be on the same square as the rider." }; has = true; }
        else if (t === "drop_off()") { if (!has) throw { line: n.i, why: "The taxi is empty. Who should get out?" }; if (!at(o.home)) throw { line: n.i, why: "This is not where the flag is. The rider does not want to get out here." }; has = false; done = true; rider.style.transition = "none"; rider.style.transform = c(o.home[0], o.home[1]); rider.style.opacity = 1; }
        put(); await ctx.line(n.i, 330);
      };
      const run = async (list) => { for (let k = 0; k < list.length; k++) { const n = list[k], f = n.t.match(/^for \w+ in range\((\d+)\):$/), w = n.t.match(/^while (.+):$/), c2 = n.t.match(/^if (.+):$/);
        if (f) { for (let r = 0; r < +f[1]; r++) { await ctx.line(n.i, 160); await run(n.kids); } }
        else if (w) { while (cond(w[1])) { if (++steps > 90) throw { line: n.i, why: "This loop never ends: what it waits for never comes true." }; await ctx.line(n.i, 160); await run(n.kids); } await ctx.line(n.i, 160); }
        else if (c2) { await ctx.line(n.i, 160); const e = list[k + 1] && list[k + 1].t === "else:" ? list[++k] : null; if (cond(c2[1])) await run(n.kids); else if (e) await run(e.kids); }
        else await act(n); } };
      try { await run(tree(ctx.lines)); } catch (e) { if (!e.why) throw e; return { ok: false, ...e }; }
      const last = ctx.lines.length - 1;
      return done ? { ok: true } : { ok: false, line: last, why: has ? "The rider still sits in the car. Bring the taxi to the flag, then let the rider get out." : "The program is over, and the rider still waits." };
    } };
  };

  // ---------------------------------------------------------------- a visitor, a door outside, a door inside
  S.ports = function (el, o) {
    const n = svg(el, 520, 190, `<text x="52" y="34" class="t" text-anchor="middle">Browser</text><rect x="14" y="52" width="76" height="62" rx="9" fill="var(--b2)" stroke="var(--b3)" stroke-width="3"/><path d="M14 68h76" stroke="var(--b3)" stroke-width="3"/><text x="52" y="136" class="t s" text-anchor="middle">knocks at</text><text x="52" y="154" class="t" text-anchor="middle">${o.asks}</text>
      <rect x="170" y="14" width="338" height="162" rx="16" fill="none" stroke="var(--b3)" stroke-width="3" stroke-dasharray="8 6"/><text x="186" y="38" class="t">Server</text><rect x="152" y="60" width="38" height="46" rx="8" fill="#f5a623"/><text x="171" y="88" class="t d" text-anchor="middle" id="pa">?</text>
      <rect x="306" y="34" width="186" height="124" rx="14" fill="var(--b2)" stroke="#33cec0" stroke-width="3"/><text x="336" y="58" class="t">Container</text><rect x="288" y="60" width="42" height="46" rx="8" fill="#33cec0"/><text x="309" y="88" class="t d" text-anchor="middle" id="pb">?</text>
      <circle cx="436" cy="92" r="27" fill="#a78bfa"/><text x="436" y="90" class="t d" text-anchor="middle">app</text><text x="436" y="105" class="t d s" text-anchor="middle">${o.app}</text><text x="436" y="140" class="t s" text-anchor="middle" id="host"></text>
      <g class="mv" id="dot" style="transform:translate(70px,83px);opacity:0"><rect x="-13" y="-9" width="26" height="18" rx="3" fill="#fff" stroke="#08142e" stroke-width="2"/><path d="M-13-8 0 2 13-8" fill="none" stroke="#08142e" stroke-width="2"/></g>`, "A message travels from the browser through two doors to the app.");
    const q = (s) => n.querySelector(s), go = (x) => (q("#dot").style.transform = `translate(${x}px,83px)`);
    const set = (v) => { const [a, b, h] = o.read(v); q("#pa").textContent = a; q("#pb").textContent = b; q("#host").textContent = h; return [a, b, h]; };
    return { reset() { q("#dot").style.opacity = 0; go(70); }, async run(ctx) {
      const [a, b, h] = set(ctx.values), dot = q("#dot"); dot.style.opacity = 0; go(70); await ctx.line(o.lineP, 500); dot.style.opacity = 1; go(132); await ctx.line(o.lineP, 600);
      if (a !== o.asks) { go(80); await ctx.line(o.lineP, 500); return { ok: false, line: o.lineP, why: `The browser knocks at door ${o.asks}, but outside only door ${a} is open. Nobody opens.` }; }
      go(270); await ctx.line(o.lineP, 600); if (b !== o.app) { go(230); await ctx.line(o.lineP, 500); return { ok: false, line: o.lineP, why: `The message gets to the container and knocks at ${b}. But the app listens at ${o.app}, so nobody hears it.` }; }
      go(360); await ctx.line(o.lineH === undefined ? o.lineP : o.lineH, 600); if (h && h !== "0.0.0.0") { go(290); await ctx.line(o.lineH, 500); return { ok: false, line: o.lineH, why: `It is inside the container, but the app listens only to <code>${h}</code>, and that means: only to itself.` }; }
      go(436); await ctx.line(o.lineP, 600); go(70); await ctx.line(-1, 700); return { ok: true };
    } };
  };

  // ---------------------------------------------------------------- a line through points (tune)
  S.fit = function (el, o) {
    const X = (v) => 46 + v * 44, Y = (v) => 226 - v * 4.1, n = svg(el, 520, 262, `<path d="M46 16V226H508" fill="none" stroke="var(--b3)" stroke-width="2"/><text x="277" y="260" class="t s" text-anchor="middle">km</text><text x="54" y="16" class="t s">minutes</text>${[0, 2, 4, 6, 8, 10].map((v) => `<text x="${X(v)}" y="244" class="t s" text-anchor="middle">${v}</text>`).join("")}${[10, 20, 30, 40, 50].map((v) => `<text x="40" y="${Y(v) + 4}" class="t s" text-anchor="end">${v}</text>`).join("")}<g id="gap"></g><path id="ln" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/>${o.points.map(([a, b]) => `<circle cx="${X(a)}" cy="${Y(b)}" r="6" fill="#33cec0" stroke="#08142e" stroke-width="1.500"/>`).join("")}`, "Rides as points, distance to the right, minutes up, and a line you can move.");
    const cut = (v) => Math.max(-2, Math.min(54, v));
    return { draw(v) { const f = (k) => v[0] * k + (v[1] || 0), err = o.points.reduce((s, [a, b]) => s + Math.abs(f(a) - b), 0) / o.points.length;
      n.querySelector("#ln").setAttribute("d", `M${X(0)} ${Y(cut(f(0)))}L${X(v[0] && f(10.4) > 54 ? (54 - (v[1] || 0)) / v[0] : 10.4)} ${Y(cut(f(10.4)))}`); n.querySelector("#gap").innerHTML = o.points.map(([a, b]) => `<path d="M${X(a)} ${Y(b)}V${Y(cut(f(a)))}" stroke="#ff6b7a" stroke-width="2.500"/>`).join("");
      return { ok: err <= o.limit, score: `Wrong by <b>${err.toFixed(1)}</b> minutes on average. Goal: ${o.limit} or less` }; } };
  };
  // ---------------------------------------------------------------- a door that lets numbers in (tune)
  S.gate = function (el, o) {
    const X = (v) => 30 + ((v - o.from) / (o.to - o.from)) * 460, n = svg(el, 520, 170, `<rect id="ok" y="34" height="88" rx="8" fill="#33cec0" opacity=".28"/><path d="M30 122H490" stroke="var(--b3)" stroke-width="3"/>${o.ticks.map((t) => `<path d="M${X(t)} 122v8" stroke="var(--b3)" stroke-width="2"/><text x="${X(t)}" y="150" class="t s" text-anchor="middle">${t}</text>`).join("")}<g id="d"></g>`, "Requests on a number line. The coloured part is let in.");
    return { draw(v) { const inn = (k) => k > v[0] && k <= v[1], a = X(v[0]), b = X(Math.max(...v)); n.querySelector("#ok").setAttribute("x", a); n.querySelector("#ok").setAttribute("width", Math.max(0, b - a));
      let bad = 0; n.querySelector("#d").innerHTML = o.dots.map(([k, real], i) => { const r = inn(k) === real; bad += !r; return `<g transform="translate(${X(k)},${62 + (i % 3) * 20})"><circle r="8" fill="${real ? "#33cec0" : "#ff6b7a"}" stroke="${r ? "#08142e" : "#f5a623"}" stroke-width="${r ? 1.5 : 4}"/>${real ? "" : '<path d="M-3-3l6 6M3-3l-6 6" stroke="#08142e" stroke-width="2"/>'}</g>`; }).join("");
      const missed = o.dots.filter(([k, r]) => r && !inn(k)).length, slipped = o.dots.filter(([k, r]) => !r && inn(k)).length;
      return { ok: !bad, score: `Real rides refused: <b>${missed}</b>. Nonsense let in: <b>${slipped}</b>`, missed, slipped }; } };
  };
  void esc;
})();
