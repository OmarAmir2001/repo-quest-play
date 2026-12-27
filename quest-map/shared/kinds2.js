/* More ways to play. The first ones run the player's answer and show what it does, also when it is wrong. */
(function () {
  const Q = window.Quest, esc = Q.esc, $ = Q.$, K = Q.kinds, all = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, Q.fast ? 0 : matchMedia("(prefers-reduced-motion:reduce)").matches ? ms / 3 : ms));
  const mix = (a, seed) => { let s = 11; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 9973; const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { s = (s * 73 + 41) % 9973; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ---- live: a program and a picture. Fill the slots (▢), or stack: build the whole program from tokens.
  // slots: [[right, {wrong: why}], ...], tokens: [...], stage: {type, ...}
  K.live = function (s, ui) {
    const stack = !!s.stack, rows = stack ? [] : s.code.split("\n"), slots = s.slots || [], put = slots.map((x) => (x.length > 2 ? x[2] : null)); let busy = false, marks = {}, run = 0;
    ui.box.className = "two live"; ui.box.innerHTML = `<div class="panel"><div id="stage"></div></div><div class="panel"><p class="fname">${esc(s.name || "Your program")}</p><ol class="prog" id="prog"></ol><div class="toks" id="toks"></div><div class="row"><button class="btn go" id="run">Run it</button>${stack ? '<button class="btn" id="clear">Empty the program</button>' : ""}</div></div>`;
    const st = Q.stages[s.stage.type]($("#stage"), s.stage), mine = () => $("#prog") && document.body.contains(ui.box);
    const toks = mix(s.tokens, s.q);
    const colour = (t) => `<code>${esc(t).replace(/\b(for|in|while|not|if|else|def|return)\b/g, "<b>$1</b>").replace(/\b(\d+)\b/g, "<i>$1</i>")}</code>`;
    const resolved = () => { let k = 0; return (stack ? stackRows() : rows).map((r) => r.replace(/▢/g, () => put[k++] || "")); };
    const list = [], stackRows = () => { let ind = 0; return list.map((t) => { const r = "    ".repeat(ind) + t; if (/:$/.test(t)) ind++; return r; }); };
    const draw = () => {
      let k = 0; const r = stack ? stackRows() : rows;
      $("#prog").innerHTML = r.map((t, i) => { const ind = (t.length - t.trimStart().length) / 4, body = t.trim().split("▢").map((p, n, a) => colour(p) + (n < a.length - 1 ? ((j) => `<button class="slot ${put[j] === null ? "" : "full"}" data-s="${j}" aria-label="Slot ${j + 1}">${put[j] === null ? "" : esc(put[j])}</button>`)(k++) : "")).join("");
        return `<li data-i="${i}" class="${marks[i] || ""}" style="--ind:${ind}"><span class="cmd">${body}</span>${stack ? `<button class="x" data-x="${i}" aria-label="Take line ${i + 1} out">×</button>` : ""}</li>`; }).join("") + (stack && list.length < s.stack ? '<li class="drop">Drop a block here</li>' : "");
      $("#toks").innerHTML = toks.map((t) => `<button class="tok" data-t="${esc(t)}" ${!stack && !s.again && put.includes(t) ? "disabled" : ""}>${colour(t)}</button>`).join("");
      $("#run").disabled = busy || (stack ? !list.length : put.includes(null));
    };
    const fill = (t, j) => { if (busy) return; Q.hush(); marks = {}; if (stack) { if (list.length < s.stack) list.push(t); else return Q.spot("#prog", `The program may have ${s.stack} blocks. Take one out first.`, { title: "It is full" }); } else { if (j === undefined) { j = put.indexOf(null); if (j < 0) j = Math.max(0, slots.findIndex((x, n) => x[0] !== put[n])); } const from = put.indexOf(t); if (!s.again && from >= 0) put[from] = null; put[j] = t; } if (st.reset) st.reset(); draw(); };
    ui.box.onclick = (e) => { const t = e.target.closest(".tok"), sl = e.target.closest(".slot.full"), x = e.target.closest(".x"); if (busy) return; if (t && !t.disabled) fill(t.dataset.t); else if (sl) { put[+sl.dataset.s] = null; marks = {}; Q.hush(); if (st.reset) st.reset(); draw(); } else if (x) { list.splice(+x.dataset.x, 1); marks = {}; Q.hush(); if (st.reset) st.reset(); draw(); } };
    Q.drag(ui.box, ".tok", stack ? "#prog" : ".slot", (el, to) => fill(el.dataset.t, stack ? undefined : +to.dataset.s));
    if (stack) $("#clear").onclick = () => { if (busy) return; list.length = 0; marks = {}; Q.hush(); st.reset(); draw(); };
    const start = async () => {
      if (busy) return; busy = true; const me = ++run; marks = {}; draw(); $("#run").textContent = "Running…"; Q.hush();
      const ctx = { values: put.slice(), lines: resolved(), line: async (i, ms) => { if (!mine() || me !== run) throw { gone: true }; all("#prog li").forEach((l) => l.classList.toggle("at", +l.dataset.i === i)); await sleep(ms); } };
      let r; try { r = await st.run(ctx); } catch (e) { if (e && e.gone) return; throw e; } if (!mine()) return;
      busy = false; $("#run").textContent = "Run it"; const off = slots.findIndex((x, j) => x[0] !== put[j]), lineOf = (j) => { let k = 0; return rows.findIndex((t) => { k += t.split("▢").length - 1; return k > j; }); };
      if (r.ok) { rows.concat(list).forEach((_, i) => (marks[i] = "good")); draw(); $("#run").disabled = true; return ui.done("#stage", s.why, { by: "#stage" }); }
      const own = off >= 0 && slots[off][1] && slots[off][1][put[off]], line = own ? lineOf(off) : r.line === undefined ? lineOf(Math.max(0, off)) : r.line; if (!stack) slots.forEach((x, j) => { const l = lineOf(j); if (marks[l] !== "bad") marks[l] = x[0] === put[j] ? "good" : "bad"; }); marks[line] = "bad"; draw();
      ui.bad(`#prog li[data-i="${line}"]`, own || r.why || s.no, { by: "#prog" });
    };
    $("#run").onclick = start; draw(); const sol = stack ? s.solution : slots.map((x) => x[0]);
    return { how: s.how || (stack ? "Drag the blocks into the program, or click them. Then run it and watch." : "Drag a value into each gap, or click it. Then run it and watch."), hint: (n) => (n ? [stack ? "#toks" : all("#prog .slot")[Math.max(0, slots.findIndex((x, j) => put[j] !== x[0]))], stack ? `One way:<pre class="sol">${sol.map(esc).join("\n")}</pre>` : `<code>${esc(sol[Math.max(0, slots.findIndex((x, j) => put[j] !== x[0]))])}</code> belongs here.`] : ["#stage", s.hint]),
      wrong: () => { if (stack) { list.splice(0, 99, s.solution[s.solution.length - 1]); } else { const w = s.tokens.find((t) => t !== slots[0][0]); put[0] = w; for (let j = 1; j < put.length; j++) put[j] = put[j] || (s.again || w !== slots[j][0] ? slots[j][0] : slots[0][0]); } draw(); start(); }, right: () => { if (stack) list.splice(0, 99, ...s.solution); else slots.forEach((x, j) => (put[j] = x[0])); draw(); start(); } };
  };

  // ---- tune: move sliders, the picture follows at once. knobs: [[label, min, max, step, start], ...], good: values that work
  K.tune = function (s, ui) {
    const v = s.knobs.map((k) => k[4]);
    ui.box.className = "two live"; ui.box.innerHTML = `<div class="panel"><div id="stage"></div></div><div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><pre class="code vs" id="src"></pre><div class="knobs">${s.knobs.map((k, i) => `<label for="k${i}"><span>${k[0]}</span><output id="o${i}"></output><input type="range" id="k${i}" min="${k[1]}" max="${k[2]}" step="${k[3]}" value="${k[4]}"></label>`).join("")}</div><p class="tally" id="score" aria-live="polite"></p><button class="btn go" id="check">That is it</button></div>`;
    const st = Q.stages[s.stage.type]($("#stage"), s.stage); let r;
    const draw = () => { r = st.draw(v); $("#src").innerHTML = Q.code(s.code.replace(/▢/g, ((i) => () => String(v[i++]))(0)), "a.py"); s.knobs.forEach((k, i) => { $("#o" + i).textContent = v[i]; $("#k" + i).value = v[i]; }); $("#score").innerHTML = r.score || ""; };
    s.knobs.forEach((k, i) => ($("#k" + i).oninput = (e) => { v[i] = +e.target.value; draw(); }));
    $("#check").onclick = () => (r.ok ? ui.done("#stage", s.why, { by: "#stage" }) : ui.bad("#score", typeof s.no === "function" ? s.no(v, r) : s.no, { up: true })); draw();
    return { how: s.how || "Move the slider. The picture and the code follow at once.", hint: (n) => (n ? [`#k0`, `Try ${s.good.map((g, i) => `<b>${s.knobs[i][0]}</b> at ${g}`).join(" and ")}.`] : ["#stage", s.hint]), wrong: () => { s.knobs.forEach((k, i) => (v[i] = k[4])); draw(); $("#check").click(); }, right: () => { s.good.forEach((g, i) => (v[i] = g)); draw(); $("#check").click(); } };
  };

  // ---- trace: go through the code line by line. frames: [line, {name: value}, question?], question: [text, [[right, why], [wrong, why], ...]]
  K.trace = function (s, ui) {
    let at = -1; ui.box.className = "two"; ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "Python")}</p><pre class="code vs steps" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><p class="fname">What Python remembers now</p><div class="vars" id="vars"></div><div id="ask"></div></div>`;
    const ln = all("#src .ln"), vars = (o, q) => { const old = at > 0 ? s.frames[at - 1][1] : {}; $("#vars").innerHTML = Object.entries(o).map(([k, v]) => `<div class="var ${old[k] !== v ? "new" : ""}"><b>${esc(k)}</b><span>${q === k ? "?" : esc(v)}</span></div>`).join("") || '<p class="small muted">Nothing yet.</p>'; };
    const show = () => { const [l, o, q] = s.frames[at]; ln.forEach((e, i) => e.classList.toggle("at", i === l - 1)); vars(o, q && q[2]);
      if (!q) { $("#ask").innerHTML = '<button class="btn go" id="next">Next line</button>'; $("#next").onclick = next; return; }
      const opts = mix(q[1].map((x, i) => i), s.q + at); $("#ask").innerHTML = `<p class="askq">${q[0]}</p><div class="snips">${opts.map((i) => `<button class="codebit" data-i="${i}">${esc(q[1][i][0])}</button>`).join("")}</div>`;
      all("#ask .codebit").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; if (i) return ui.bad(b, q[1][i][1], { off: b }); vars(o); all("#ask .codebit").forEach((x) => (x.disabled = true)); if (at === s.frames.length - 1) return ui.done("#vars", q[1][0][1], { by: "#ask" }); $("#ask").innerHTML = '<button class="btn go" id="next">Next line</button>'; $("#next").onclick = next; ui.good("#vars", q[1][0][1], { by: "#ask" }); })); };
    const next = () => { Q.hush(); at++; show(); }; next();
    return { how: s.how || "You are Python. Go line by line, and say what changes.", hint: (n) => { const b = $('#ask .codebit[data-i="0"]'); return n && b ? [b, "It is this one."] : ["#src .at", s.hint]; },
      wrong: () => { while (!s.frames[at][2]) next(); const b = $('#ask .codebit:not([data-i="0"]):not(:disabled)'); if (!b) return false; b.click(); }, right: () => { if ($("#next")) next(); while (!s.frames[at][2]) next(); $('#ask .codebit[data-i="0"]').click(); } };
  };

  // ---- hunt: find one place with few looks. The place is not fixed: it hides in the larger part, so luck does not help.
  // The player always gets all looks and sees every number. The first round that fails is free.
  K.hunt = function (s, ui) {
    let lo, hi, looks, seen, a, b, over, says, rounds = 0; const git = s.mode === "bisect";
    ui.box.className = "one"; ui.box.innerHTML = '<div class="panel"><div class="hunt2 ' + (git ? "git" : "") + '" id="row"></div><p class="tally" id="score" aria-live="polite"></p><div class="row mid"><button class="btn go" id="again" hidden>Try again from the start</button></div></div>';
    const reset = () => { lo = 0; hi = s.n - 1; looks = 0; seen = {}; a = 0; b = s.target * 2 + 41; over = false; says = ""; $("#again").hidden = true; draw(); };
    const draw = (end) => {
      $("#row").innerHTML = (git ? '<span class="end good">good</span>' : "") + Array.from({ length: s.n }, (_, i) => `<button data-i="${i}" class="${seen[i] ? seen[i][0] : ""} ${!seen[i] && (i < lo || i > hi) ? "gone" : ""} ${end === i ? "hit" : ""}" aria-label="${s.what} ${i + 1}" ${over || seen[i] || i < lo || i > hi ? "disabled" : ""}>${seen[i] ? seen[i][1] : git ? "" : "?"}</button>`).join("") + (git ? '<span class="end bad">bad</span>' : "");
      $("#score").innerHTML = `${says ? says + "<br>" : ""}Looks: <b>${looks}</b> of ${s.limit}. Still possible: <b>${Math.max(0, hi - lo + 1)}</b>`; all("#row button").forEach((x) => (x.onclick = () => look(+x.dataset.i))); };
    const look = (i) => {
      if (over || i < lo || i > hi || seen[i]) return; Q.hush(); looks++; const left = i - lo, right = hi - i;
      if (git) { const bad = left >= right; seen[i] = bad ? ["bad", "✕"] : ["good", "✓"]; if (bad) hi = i - 1; else lo = i + 1; says = bad ? `${s.what} ${i + 1} is bad. The mistake was made there or earlier.` : `${s.what} ${i + 1} is good. The mistake came later.`;
        if (lo > hi) { const f = bad ? i : i + 1; over = true; draw(f < s.n ? f : -1); return ui.done("#row", s.why, { by: "#score" }); } }
      else if (!left && !right) { seen[i] = ["hit", s.target]; over = true; says = "Found it."; draw(i); return ui.done("#row", s.why, { by: "#score" }); }
      else if (right >= left) { a += Math.max(1, Math.floor((s.target - a) / 2)); seen[i] = ["good", a]; lo = i + 1; says = `${a} is smaller than ${s.target}. So zone ${s.target} is further right.`; }
      else { b -= Math.max(1, Math.floor((b - s.target) / 2)); seen[i] = ["bad", b]; hi = i - 1; says = `${b} is larger than ${s.target}. So zone ${s.target} is further left.`; }
      if (looks >= s.limit) { over = true; draw(); $("#again").hidden = false; const n = hi - lo + 1;
        return ui.bad("#row", `All ${s.limit} looks are used, and ${n === 1 ? "one is" : n + " are"} still possible. ${s.no}`, { by: "#score", label: "OK", ...(rounds++ ? {} : { cost: 0, title: "Not found yet. The first round is free" }) }); }
      draw();
    };
    reset(); $("#again").onclick = () => { Q.hush(); reset(); }; const mid = () => Math.floor((lo + hi) / 2);
    return { free: true, how: s.how, hint: (n) => (over ? ["#again", "Start again. This time look in the middle first."] : n ? [`#row [data-i="${mid()}"]`, "Look here, in the middle of what is left."] : ["#row", s.hint]), wrong: () => { reset(); for (let k = 0; k < s.limit; k++) look(lo); }, right: () => { reset(); let g = 0; while (g++ < 9 && !over) look(mid()); } };
  };

  // ---- swap: sort by hand, pair by pair
  K.swap = function (s, ui) {
    let v = s.values.slice(), i = 0, end = v.length - 1, count = 0; const top = Math.max(...v);
    ui.box.className = "one"; ui.box.innerHTML = '<div class="panel"><div class="poles" id="bars"></div><div class="row mid"><button class="btn go" data-a="1">Swap them</button><button class="btn go" data-a="0">Keep them</button></div><p class="tally" id="score"></p></div>';
    const draw = (over) => { $("#bars").innerHTML = v.map((x, k) => `<div class="pole ${!over && (k === i || k === i + 1) ? "on" : ""} ${over || k > end ? "fixed" : ""}" style="--h:${(x / top) * 100}%"><span>${x}</span></div>`).join(""); $("#score").innerHTML = `Pairs you looked at: <b>${count}</b>`; }; draw();
    const act = (sw) => { const need = v[i] > v[i + 1]; if (sw !== need) return ui.bad("#bars", need ? `${v[i]} is larger than ${v[i + 1]}, but it stands on the left. Small ones go left.` : `${v[i]} is not larger than ${v[i + 1]}. They already stand right.`, { by: "#score" });
      count++; const t = need ? `${v[i]} is larger, so it moves to the right.` : `Already in order, so nothing moves. Looking at them still took time.`; if (need) [v[i], v[i + 1]] = [v[i + 1], v[i]]; i++; let round = ""; if (i >= end) { round = ` The end of a round: ${v[end]} has found its place.`; end--; i = 0; }
      if (end < 1) { draw(true); return ui.done("#bars", s.why, { by: "#score" }); } draw(); ui.good("#bars", t + round, { by: "#score" }); };
    all("[data-a]", ui.box).forEach((b) => (b.onclick = () => act(b.dataset.a === "1")));
    return { how: s.how || "Compare the two marked bars. Swap them, or keep them?", hint: (n) => (n ? [`[data-a="${v[i] > v[i + 1] ? 1 : 0}"]`, "This one."] : ["#bars .on", s.hint]), wrong: () => act(!(v[i] > v[i + 1])), right: () => act(v[i] > v[i + 1]) };
  };

  // ---- graph: git commands grow a tree. Make it look like the goal. solution: [command, ...]
  const repo = () => ({ c: [{ id: 0, p: [], lane: 0 }], b: { main: 0 }, h: "main" });
  const git = (r, cmd) => {
    const w = cmd.replace(/^git /, "").split(" "), tip = r.b[r.h], add = (p, x) => { const lane = Math.max(0, Object.keys(r.b).indexOf(r.h)); r.c.push({ id: r.c.length, p, lane, ...x }); r.b[r.h] = r.c.length - 1; };
    const old = (a, b) => { const st = [b]; while (st.length) { const k = st.pop(); if (k === a) return true; st.push(...r.c[k].p); } return false; };
    if (w[0] === "commit") add([tip]); else if (w[0] === "revert") add([tip], { undo: true });
    else if (w[0] === "switch") { if (w[1] === "-c") { if (w[2] in r.b) return `fatal: a branch named '${w[2]}' already exists`; r.b[w[2]] = tip; r.h = w[2]; } else if (!(w[1] in r.b)) return `fatal: invalid reference: ${w[1]}`; else r.h = w[1]; }
    else if (w[0] === "merge") { const o = r.b[w[1]]; if (o === undefined) return `merge: ${w[1]} - not something we can merge`; if (old(o, tip)) return "Already up to date."; if (old(tip, o)) r.b[r.h] = o; else add([tip, o]); }
    return "";
  };
  const shape = (r) => { const m = {}, f = (k) => m[k] || (m[k] = "(" + (r.c[k].undo ? "u" : "") + r.c[k].p.map(f).join("") + ")"); return JSON.stringify([r.h, Object.keys(r.b).sort().map((n) => [n, f(r.b[n])])]); };
  const tree = (r, label) => { const X = (k) => 34 + k * 62, Y = (l) => 40 + l * 62, W = Math.max(340, X(r.c.length - 1) + 110), H = 62 * Math.max(1, ...r.c.map((c) => c.lane)) + 78, col = ["#33cec0", "#f5a623", "#a78bfa"], tags = {}; Object.entries(r.b).forEach(([n, k]) => (tags[k] = tags[k] || []).push(n));
    return `<svg class="stage gr" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.15}px" role="img" aria-label="${label}">${r.c.map((c, k) => c.p.map((p) => `<path d="M${X(p)} ${Y(r.c[p].lane)}C${X(p) + 34} ${Y(r.c[p].lane)} ${X(k) - 34} ${Y(c.lane)} ${X(k)} ${Y(c.lane)}" fill="none" stroke="${col[Math.max(c.lane, r.c[p].lane) % 3]}" stroke-width="5"/>`).join("")).join("")}${r.c.map((c, k) => `<circle cx="${X(k)}" cy="${Y(c.lane)}" r="15" fill="${c.undo ? "#ff6b7a" : col[c.lane % 3]}" stroke="var(--b2)" stroke-width="4"/><text x="${X(k)}" y="${Y(c.lane) + 5}" class="t d" text-anchor="middle">${c.undo ? "↶" : c.p.length > 1 ? "M" : k + 1}</text>${(tags[k] || []).map((n, j) => `<g transform="translate(${X(k) - 22},${Y(c.lane) + 19 + j * 19})"><rect width="${n.length * 7.6 + (n === r.h ? 26 : 12)}" height="17" rx="5" fill="${n === r.h ? "#fff" : "var(--b3)"}"/><text x="6" y="13" class="t s" style="fill:${n === r.h ? "#08142e" : "var(--ink2)"}">${n === r.h ? "▸ " : ""}${n}</text></g>`).join("")}`).join("")}</svg>`; };
  Q.gitGraph = { repo, git, shape };
  K.graph = function (s, ui) {
    let r, log; const want = repo(); (s.before || []).concat(s.solution).forEach((c) => git(want, c));
    ui.box.className = "two live"; ui.box.innerHTML = `<div class="panel"><p class="fname">Your repo</p><div class="gbox" id="mine"></div><p class="fname" style="margin-top:12px">The goal</p><div class="gbox goal" id="goal">${tree(want, "The goal")}</div></div><div class="panel"><p class="fname">Commands</p><div class="toks" id="toks">${s.tokens.map((t) => `<button class="tok" data-t="${esc(t)}"><code>${esc(t)}</code></button>`).join("")}</div><pre class="code vs plain wrap" id="term"></pre><div class="row"><button class="btn go" id="check">It looks like the goal</button><button class="btn" id="undo">Start again</button></div></div>`;
    const draw = () => { $("#mine").innerHTML = tree(r, "Your repo"); $("#term").innerHTML = Q.code(log.length ? log.join("\n") : "Click a command. The tree grows at once.", "term"); $("#term").scrollTop = 1e4; };
    const reset = () => { r = repo(); (s.before || []).forEach((c) => git(r, c)); log = []; draw(); };
    const go = (c) => { Q.hush(); if (r.c.length > 9) return Q.spot("#mine", "This tree is full. Start again. It is free.", { title: "Too many commits" }); const e = git(r, c); log.push("$ " + c + (e ? "\n" + e : "")); draw(); };
    all("#toks .tok").forEach((b) => (b.onclick = () => go(b.dataset.t))); $("#undo").onclick = () => { Q.hush(); reset(); };
    const check = () => { if (shape(r) === shape(want)) { const n = log.length, k = s.solution.length; return ui.done("#mine", s.why + (n > k ? ` You used ${n} commands. It also works with ${k}.` : ""), { by: "#mine" }); }
      const a = r.b, b = want.b, gone = Object.keys(b).find((n) => !(n in a)), extra = Object.keys(a).find((n) => !(n in b));
      ui.bad("#mine", gone ? `The goal has a branch called <code>${gone}</code>. Yours has none.` : extra ? `You have a branch <code>${extra}</code> that is not in the goal.` : r.c.length < want.c.length ? "The goal has more commits than yours. On which branch are they missing?" : r.c.length > want.c.length ? "You have more commits than the goal. Start again, it is free." : r.h !== want.h ? `The commits are right, but the little arrow should stand at <code>${want.h}</code>. That is the branch you are on.` : "The number of commits is right, but they hang in another place. Look at where the goal splits.", { by: "#mine" }); };
    $("#check").onclick = check; reset();
    return { how: s.how || "Click commands until your tree looks like the goal. Trying is free, only a wrong check costs.", hint: (n) => (n ? ["#toks", `One way:<pre class="sol">${s.solution.map(esc).join("\n")}</pre>`, { side: true }] : ["#goal", s.hint]), wrong: () => { reset(); check(); }, right: () => { reset(); s.solution.forEach(go); check(); } };
  };

  // ---- probe: ask an API until it gives the wanted answer. ask(method, path, body) -> [status, text, why]. goals: [[status, text], ...]
  K.probe = function (s, ui) {
    const v = s.rows.map((r) => r[1][0]); let g = 0, busy = false;
    ui.box.className = "two live"; ui.box.innerHTML = `<div class="panel"><p class="fname">main.py</p><pre class="code vs" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><ol class="ph" id="ph">${s.goals.map((x) => `<li>${x[0]}</li>`).join("")}</ol><p class="askq" id="want"></p>${s.rows.map((r, i) => `<div class="pickr"><span>${r[0]}</span>${r[1].map((o) => `<button class="tok" data-r="${i}" data-o="${esc(o)}"><code>${esc(o)}</code></button>`).join("")}</div>`).join("")}<button class="btn go" id="send">Send it</button><div class="wire" id="wire"><i></i></div><pre class="code vs plain wrap" id="term">The answer appears here.</pre></div>`;
    const draw = () => { all("[data-r]", ui.box).forEach((b) => b.setAttribute("aria-pressed", v[+b.dataset.r] === b.dataset.o)); all("#ph li").forEach((l, i) => (l.className = i < g ? "on" : i === g ? "now" : "")); $("#want").innerHTML = s.goals[g][1]; };
    all("[data-r]", ui.box).forEach((b) => (b.onclick = () => { if (busy) return; Q.hush(); v[+b.dataset.r] = b.dataset.o; draw(); }));
    const send = async () => { if (busy) return; busy = true; Q.hush(); const [st, body, why] = s.ask(...v), w = $("#wire"); w.className = "wire go"; await sleep(620); if (!document.body.contains(w)) return; $("#term").innerHTML = Q.code(`$ ${v.filter((x) => x !== "nothing").join(" ")}\n${st === 200 || st === 201 ? st + " OK" : "HTTP " + st + (st >= 400 ? " error" : "")}\n${body}`, "term"); w.className = "wire back " + (st < 400 ? "ok" : "no"); await sleep(520); if (!document.body.contains(w)) return; w.className = "wire"; busy = false;
      if (st !== s.goals[g][0]) return ui.bad("#term", `${why} You want ${s.goals[g][0]}.`, { cost: 0, title: `This gives ${st}`, up: true, label: "Ask again" });
      g++; if (g === s.goals.length) { all("#ph li").forEach((l) => (l.className = "on")); return ui.done("#term", why + " " + s.why, { up: true }); } draw(); ui.good("#term", why, { up: true }); };
    $("#send").onclick = send; draw(); const find = (ok) => { const f = (i, a) => (i === s.rows.length ? ((s.ask(...a)[0] === s.goals[g][0]) === ok ? a : null) : s.rows[i][1].reduce((h, o) => h || f(i + 1, [...a, o]), null)); return f(0, []); };
    return { free: true, how: s.how || "Choose what you send, and look at what comes back. Asking is free.", hint: (n) => (n ? ["#send", `Send <code>${esc(find(true).filter((x) => x !== "nothing").join(" "))}</code>`] : ["#src", s.hint]), wrong: () => { find(false).forEach((o, i) => (v[i] = o)); draw(); send(); }, right: () => { find(true).forEach((o, i) => (v[i] = o)); draw(); send(); } };
  };

  // ---- breakit: find an input where the code does not do what the rule says. args: [[name, kind, example]], kind: number, list, text
  K.breakit = function (s, ui) {
    ui.box.className = "two"; ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><pre class="code vs" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><p class="fname">The rule</p><ul class="must">${s.rule.map((r) => `<li>${r}</li>`).join("")}</ul><div class="call"><code>${s.fname}(</code>${s.args.map((a, i) => `<input type="text" id="a${i}" aria-label="${a[0]}" placeholder="${esc(a[2])}" autocomplete="off" spellcheck="false">`).join("<code>,</code>")}<code>)</code></div><button class="btn go" id="try">Try to break it</button><ol class="tries" id="tries"></ol></div>`;
    const read = (t, k) => { t = t.trim(); if (k === "number") return /^-?\d+(\.\d+)?$/.test(t) ? +t : undefined; if (k === "list") { const m = t.match(/^\[(.*)\]$/); if (!m) return undefined; const a = m[1].trim() ? m[1].split(",").map((x) => x.trim()) : []; return a.every((x) => /^-?\d+(\.\d+)?$/.test(x)) ? a.map(Number) : undefined; } return t.replace(/^["']|["']$/g, ""); };
    const go = () => { const raw = s.args.map((a, i) => $("#a" + i).value), v = raw.map((t, i) => read(t, s.args[i][1])), no = v.findIndex((x) => x === undefined || (typeof x === "string" && !raw[v.indexOf(x)].trim()));
      if (no >= 0) return Q.spot("#a" + no, `Write ${s.args[no][1] === "list" ? "a list, for example <code>[3, 5]</code>. An empty list is <code>[]</code>" : "a number, for example <code>" + esc(s.args[no][2]) + "</code>"}. This cost nothing.`, { title: "I cannot read that" });
      const got = s.fn(...v), want = s.want(...v), same = String(got) === String(want), call = `${s.fname}(${raw.map((x) => x.trim()).join(", ")})`; $("#tries").insertAdjacentHTML("afterbegin", `<li class="${same ? "" : "hit"}"><code>${esc(call)}</code><span>gives ${esc(String(got))}</span></li>`);
      same ? ui.bad("#tries li", `${esc(call)} gives <b>${esc(String(got))}</b>, and that is what the rule says. ${s.no}`, { by: "#tries" }) : ui.done("#tries li", `The rule says <b>${esc(String(want))}</b>, the code gives <b>${esc(String(got))}</b>. ${s.why}`, { by: "#tries" }); };
    $("#try").onclick = go; all("input", ui.box).forEach((f) => (f.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } }));
    const fill = (a) => a.forEach((x, i) => ($("#a" + i).value = x));
    return { how: s.how || "The code looks fine, but it breaks the rule for some input. Find one.", hint: (n) => (n ? ["#a0", `Try <code>${esc(s.fname + "(" + s.solution.join(", ") + ")")}</code>`] : ["#src", s.hint]), wrong: () => { fill(s.fine); go(); }, right: () => { fill(s.solution); go(); } };
  };
})();
