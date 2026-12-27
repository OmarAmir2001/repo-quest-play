/* How each step is played. One function per kind: Quest.kinds.pick(step, ui) draws the step and returns
   {how, hint(second), wrong(), right()}. wrong() and right() are used by the tests only.
   ui: {box, done(where, why, opts), good(where, why, opts), bad(where, why, opts), over()} */
(function () {
  const Q = window.Quest, esc = Q.esc, $ = Q.$, K = (Q.kinds = {});
  const mix = (n, seed) => { const a = [...Array(n).keys()]; let s = 7; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 9973; for (let i = n - 1; i > 0; i--) { s = (s * 73 + 41) % 9973; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } if (n > 1 && a.every((x, i) => x === i)) a.push(a.shift()); return a; };
  const all = (s, r) => [...r.querySelectorAll(s)];
  const codeBox = (s) => `<div class="panel"><p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs" id="src">${Q.code(s.code, s.file || "a.py")}</pre><div id="out"></div></div>`;
  const two = (s, ui, right) => { ui.box.className = s.code ? "two" : "one"; ui.box.innerHTML = (s.code ? codeBox(s) : "") + `<div class="panel" id="act">${right}</div>`; };
  const out = (s) => { const o = $("#out"); if (o && s.out !== undefined) o.innerHTML = `<p class="fname">${s.outName || "When it runs"}</p><pre class="code vs plain new">${Q.code(s.out, s.outFile || "term")}</pre>`; };
  const seen = (s, fallback) => { if (s.mark && $("#src") && $("#src").textContent.includes(s.mark)) { Q.reveal("#src", s.mark); return Q.textIn("#src", s.mark); } return fallback; };
  const clean = (t) => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

  // ---- choose one. opts: [[text, why], ...], the first one is right. mono: the options are code
  K.pick = function (s, ui) {
    const o = mix(s.opts.length, s.q);
    two(s, ui, `<div class="answers">${o.map((i) => `<button class="answer" data-i="${i}">${s.mono ? `<span class="codeopt">${Q.code(s.opts[i][0], s.file && s.mono !== 1 ? s.mono : "a.py")}</span>` : s.opts[i][0]}</button>`).join("")}</div>`);
    const at = (i) => $(`.answer[data-i="${i}"]`);
    const pick = (i) => { if (i) return ui.bad(at(i), s.opts[i][1], { off: at(i) }); out(s); at(0).classList.add("won"); ui.done(at(0), s.opts[0][1]); };
    all(".answer", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    return { how: s.how || "Choose one answer.", hint: (n) => (n ? [at(0), "It is this one. Click it to read why."] : [seen(s, $(".answers")), s.hint]), wrong: () => { const b = all(".answer:not(:disabled)", ui.box).find((x) => x.dataset.i !== "0"); if (!b) return false; b.click(); }, right: () => at(0).click() };
  };

  // ---- choose all that fit. opts: [[text, true or false, why], ...]
  K.multi = function (s, ui) {
    const o = mix(s.opts.length, s.q), need = s.opts.filter((x) => x[1]).length;
    two(s, ui, `<div class="answers">${o.map((i) => `<button class="answer tick" aria-pressed="false" data-i="${i}">${s.mono ? `<code>${esc(s.opts[i][0])}</code>` : s.opts[i][0]}</button>`).join("")}</div><button class="btn go" id="check" style="margin-top:12px">Check</button>`);
    const at = (i) => $(`.answer[data-i="${i}"]`), on = (i) => at(i).getAttribute("aria-pressed") === "true";
    all(".answer", ui.box).forEach((b) => (b.onclick = () => { Q.hush(); b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); }));
    $("#check").onclick = () => {
      const chosen = o.filter(on), wrong = chosen.find((i) => !s.opts[i][1]), left = need - chosen.filter((i) => s.opts[i][1]).length;
      if (!chosen.length) return Q.spot("#check", "Choose at least one first. This cost nothing.", { title: "Nothing chosen yet" });
      if (wrong !== undefined) return ui.bad(at(wrong), s.opts[wrong][2]);
      if (left) return ui.bad("#check", `What you chose is right, but ${left === 1 ? "one more belongs" : left + " more belong"} to it. Look at the others again.`);
      o.forEach((i) => { at(i).classList.toggle("won", !!s.opts[i][1]); at(i).disabled = true; at(i).insertAdjacentHTML("beforeend", `<small>${s.opts[i][2]}</small>`); });
      out(s); ui.done("#check", s.why);
    };
    return { how: s.how || "Choose all that fit, then press Check.", hint: (n) => { const i = o.find((x) => s.opts[x][1] && !on(x)); return n && i !== undefined ? [at(i), "This one belongs to it."] : [seen(s, $(".answers")), s.hint]; },
      wrong: () => { o.forEach((i) => at(i).setAttribute("aria-pressed", "false")); at(o.find((i) => !s.opts[i][1])).click(); $("#check").click(); }, right: () => { o.forEach((i) => at(i).setAttribute("aria-pressed", !!s.opts[i][1])); $("#check").click(); } };
  };

  // ---- type the answer. answer: [accepted, ...], near: [[regular expression, why], ...]
  K.type = function (s, ui) {
    two(s, ui, `<label for="ans">${s.label || "Your answer"}</label><div class="typed"><input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(s.ph || "Type it here")}"><button class="btn go" id="check">Check</button></div>`);
    const f = $("#ans"), norm = (t) => { t = clean(t); return s.tight ? t.replace(/\s/g, "") : t; };
    const check = () => {
      const v = norm(f.value);
      if (!v) return Q.spot(f, "Type something first. An empty field costs nothing.", { title: "Nothing here yet" });
      if (s.answer.some((a) => norm(a) === v)) { out(s); f.disabled = true; return ui.done(f, s.why); }
      const n = (s.near || []).find(([re]) => new RegExp(re).test(v));
      ui.bad(f, n ? n[1] : s.no);
    };
    $("#check").onclick = check; f.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } };
    if (matchMedia("(min-width:900px)").matches) f.focus({ preventScroll: true });
    return { how: s.how || "Type the answer and press Enter.", hint: (n) => (n ? [f, `Type <code>${esc(s.answer[0])}</code>`] : [seen(s, f), s.hint]), wrong: () => { f.value = "asdf"; check(); }, right: () => { f.value = s.answer[0]; check(); } };
  };

  // ---- connect the two. pairs: [[left, right, clue when it is wrong, why it is right], ...]
  K.match = function (s, ui) {
    const n = s.pairs.length, r = mix(n, s.q), ok = new Set(); let sel = null;
    ui.box.className = "one"; ui.box.innerHTML = `<div class="match" id="match"><svg aria-hidden="true"></svg>${s.pairs.map((p, i) => `<button class="l" data-l="${i}" style="grid-column:1;grid-row:${i + 1}">${esc(p[0])}</button><button class="r" data-r="${r[i]}" style="grid-column:2;grid-row:${i + 1}">${s.mono ? `<code>${esc(s.pairs[r[i]][1])}</code>` : s.pairs[r[i]][1]}</button>`).join("")}</div>`;
    const m = $("#match"), L = (i) => $(`[data-l="${i}"]`, m), R = (i) => $(`[data-r="${i}"]`, m);
    const lines = () => { const b = m.getBoundingClientRect(); $("svg", m).innerHTML = [...ok].map((i) => { const x = L(i).getBoundingClientRect(), y = R(i).getBoundingClientRect(), x1 = x.right - b.left + 2, x2 = y.left - b.left - 2, y1 = x.top + x.height / 2 - b.top, y2 = y.top + y.height / 2 - b.top, c = (x1 + x2) / 2; return `<path d="M${x1} ${y1} C${c} ${y1} ${c} ${y2} ${x2} ${y2}" fill="none" stroke="var(--hot)" stroke-width="5" stroke-linecap="round"/>`; }).join(""); };
    new ResizeObserver(lines).observe(m);
    const pickL = (i) => { if (ok.has(i)) return; Q.hush(); sel = i; all(".l", m).forEach((b) => b.classList.toggle("sel", +b.dataset.l === i)); };
    const pickR = (j) => {
      if (ok.has(j)) return;
      if (sel === null) return Q.spot(L(s.pairs.findIndex((p, i) => !ok.has(i))), "Start on the left: click one of these, then its partner on the right.", { title: "Left side first" });
      if (sel !== j) return ui.bad(R(j), s.pairs[sel][2]);
      ok.add(j); L(j).classList.remove("sel"); L(j).classList.add("ok"); R(j).classList.add("ok"); lines(); sel = null;
      ok.size === n ? ui.done(R(j), s.pairs[j][3], { by: "#match" }) : ui.good(R(j), s.pairs[j][3], { by: "#match" });
    };
    all(".l", m).forEach((b) => (b.onclick = () => pickL(+b.dataset.l))); all(".r", m).forEach((b) => (b.onclick = () => pickR(+b.dataset.r)));
    const next = () => (sel !== null ? sel : s.pairs.findIndex((p, i) => !ok.has(i)));
    return { how: s.how || "Click one on the left, then its partner on the right.", hint: (k) => { const i = next(); return k ? [R(i), `This belongs to <code>${esc(s.pairs[i][0])}</code>.`] : [L(i), s.pairs[i][2]]; },
      wrong: () => { const left = [...Array(n).keys()].filter((i) => !ok.has(i)); if (left.length < 2) return false; pickL(left[0]); pickR(left[1]); }, right: () => { const i = next(); pickL(i); pickR(i); } };
  };

  // ---- sort into 2 or 3 groups, one thing at a time. items: [[text, group number, why], ...]
  K.sort = function (s, ui) {
    const o = mix(s.items.length, s.q); let at = 0;
    ui.box.className = "one"; ui.box.innerHTML = `<div id="item" class="item"></div><div class="bins" id="bins" style="--n:${s.bins.length}">${s.bins.map((b, i) => `<button class="bin" data-b="${i}"><b>${b}</b><span class="in"></span></button>`).join("")}</div>`;
    const show = (t) => (s.plain ? t : `<code>${esc(t)}</code>`), draw = () => { $("#item").innerHTML = at < o.length ? `<span class="small">${at + 1} of ${o.length}</span><div class="big">${show(s.items[o[at]][0])}</div>` : `<span class="small">All sorted</span><div class="big">${o.length} of ${o.length}</div>`; };
    const B = (i) => $(`[data-b="${i}"]`);
    const put = (b) => {
      if (at >= o.length) return;
      const it = s.items[o[at]]; if (it[1] !== b) return ui.bad(B(b), it[2]);
      $(".in", B(b)).insertAdjacentHTML("beforeend", `<span class="got">${show(it[0])}</span>`); at++; draw();
      at === o.length ? ui.done(B(b), it[2], { by: "#bins" }) : ui.good(B(b), it[2], { by: "#bins" });
    };
    all(".bin", ui.box).forEach((b) => (b.onclick = () => put(+b.dataset.b))); draw(); Q.drag(ui.box, ".item", ".bin", (el, to) => put(+to.dataset.b));
    return { how: s.how || "Drag it into the right group, or click the group.", hint: (n) => (n ? [B(s.items[o[at]][1]), "It belongs here."] : ["#item", s.hint]), wrong: () => put((s.items[o[at]][1] + 1) % s.bins.length), right: () => put(s.items[o[at]][1]) };
  };

  // ---- put in order. parts: [[text, why it comes now, why it is too early], ...] in the right order.
  //      extra: [[text, why it does not belong], ...]. file: draw it as code of that kind
  K.order = function (s, ui) {
    const everything = [...s.parts.map((p, i) => ({ t: p[0], i, p })), ...(s.extra || []).map((x) => ({ t: x[0], i: -1, x }))], o = mix(everything.length, s.q); let at = 0;
    const tray = (t) => (s.file ? `<span class="codeopt">${Q.code(t.trim(), s.file)}</span>` : t);
    ui.box.className = "two"; ui.box.innerHTML = `<div class="panel"><p class="fname">${s.name || (s.file ? Q.langName(s.file) : "In order")}</p>${s.file ? '<pre class="code vs grow" id="src"></pre>' : '<ol class="ord" id="src"></ol>'}<div id="out"></div></div>
      <div class="panel" id="act"><p class="fname">${s.file ? "Blocks" : "Steps"}</p><div class="answers tight">${o.map((k, n) => `<button class="answer" data-k="${k}">${tray(everything[k].t)}</button>`).join("")}</div></div>`;
    const el = (k) => $(`[data-k="${k}"]`), ghost = () => (at < s.parts.length ? "▢▢▢" : "");
    const draw = () => { const done = s.parts.slice(0, at).map((p) => p[0]);
      $("#src").innerHTML = s.file ? Q.code((s.before || "") + done.join("\n") + (done.length && ghost() ? "\n" : "") + ghost() + (s.after && at === s.parts.length ? s.after : ""), s.file).replace("▢▢▢", '<span class="hole">next block</span>') : done.map((t) => `<li>${t}</li>`).join("") + (ghost() ? '<li class="next">What comes next?</li>' : ""); };
    const pick = (k) => {
      const e = everything[k]; if (e.i < 0) return ui.bad(el(k), e.x[1], { off: el(k) });
      const same = e.i !== at && s.parts[at] && e.t === s.parts[at][0]; if (e.i !== at && !same) return ui.bad(el(k), e.p[2]);
      const why = s.parts[at][1]; el(k).disabled = true; el(k).classList.add("used"); at++; draw();
      if (at < s.parts.length) return ui.good(el(k), why, { by: innerWidth > 760 ? "#src" : "#act" });
      out(s); ui.done("#src", s.why || why);
    };
    all(".answer", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.k))); draw(); Q.drag(ui.box, ".answer", "#src", (el) => pick(+el.dataset.k));
    const now = () => everything.findIndex((e) => e.i === at);
    return { how: s.how || (s.file ? "Drag the block that comes next into the file, or click it." : "Drag the step that comes next into the list, or click it."), hint: (n) => (n ? [el(now()), "This one comes next."] : ["#src .hole, #src .next", s.hint]),
      wrong: () => { const b = all(".answer:not(:disabled)", ui.box).find((x) => +x.dataset.k !== now() && everything[x.dataset.k].t !== s.parts[at][0]); if (!b) return false; pick(+b.dataset.k); }, right: () => pick(now()) };
  };

  // ---- fill the gaps. code holds one ▢ per gap. holes: [[[right, why], [wrong, why], ...], ...]
  K.fill = function (s, ui) {
    let at = 0; const parts = s.code.split("▢");
    ui.box.className = "two"; ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs" id="src"></pre><div id="out"></div></div><div class="panel" id="act"></div>`;
    const draw = () => {
      $("#src").innerHTML = Q.code(parts.map((p, i) => p + (i < at ? s.holes[i][0][0] : i < s.holes.length ? "▢▢▢" : "")).join(""), s.file || "a.py").replace("▢▢▢", '<span class="hole now">?</span>').replace(/▢▢▢/g, '<span class="hole">…</span>');
      if (at >= s.holes.length) { $("#act").innerHTML = ""; return; }
      const h = s.holes[at], o = mix(h.length, s.q + at);
      $("#act").innerHTML = `<p class="fname">Gap ${at + 1} of ${s.holes.length}</p><div class="snips">${o.map((i) => `<button class="codebit" data-i="${i}">${esc(h[i][0])}</button>`).join("")}</div>`;
      all(".codebit", ui.box).forEach((b) => (b.onclick = () => pick(+b.dataset.i)));
    };
    const el = (i) => $(`.codebit[data-i="${i}"]`);
    const pick = (i) => { const h = s.holes[at]; if (i) return ui.bad(el(i), h[i][1], { off: el(i) }); at++; draw(); if (at < s.holes.length) return ui.good(".hole.now", h[0][1], { by: "#src" }); out(s); ui.done("#src", h[0][1]); };
    draw(); Q.drag(ui.box, ".codebit", "#src", (el) => pick(+el.dataset.i));
    return { how: s.how || "Drag the word that fits into the marked gap, or click it.", hint: (n) => (n ? [el(0), "This one fits."] : [".hole.now", s.hint]), wrong: () => { const b = all(".codebit:not(:disabled)", ui.box).find((x) => x.dataset.i !== "0"); if (!b) return false; b.click(); }, right: () => el(0).click() };
  };

  // ---- click the line. bad: [line numbers, from 1], others: {line: why not}, no: why not for the rest
  K.line = function (s, ui) {
    ui.box.className = "one"; ui.box.innerHTML = `<div class="panel">${s.log ? `<pre class="code vs plain" id="log">${Q.code(s.log, "term")}</pre>` : ""}<p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs hunt" id="src">${Q.code(s.code, s.file || "a.py")}</pre></div>`;
    const rows = all(".ln", $("#src")), text = s.code.split("\n");
    const pick = (i) => { if (s.bad.includes(i)) { rows[i - 1].classList.add("found"); return ui.done(rows[i - 1], s.why, { by: "#src" }); } ui.bad(rows[i - 1], (s.others || {})[i] || s.no, { by: "#src" }); };
    rows.forEach((r, i) => { if (!text[i].trim()) return; r.setAttribute("role", "button"); r.tabIndex = 0; r.onclick = () => pick(i + 1); r.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i + 1); } }; });
    return { how: s.how || "Click the line.", hint: (n) => (n ? [rows[s.bad[0] - 1], "It is this line."] : [s.log ? "#log" : "#src", s.hint]), wrong: () => pick(text.findIndex((t, i) => t.trim() && !s.bad.includes(i + 1)) + 1), right: () => pick(s.bad[0]) };
  };

  // ---- write code. It really runs, in Python in the browser. check: Python that raises AssertionError("what is wrong")
  K.code = function (s, ui) {
    ui.box.className = "two"; ui.box.innerHTML = `<div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><textarea id="ed" rows="${Math.max(7, s.start.split("\n").length + 2)}" spellcheck="false" autocapitalize="off" aria-label="Your code"></textarea><div class="row" style="margin-top:10px"><button class="btn go" id="run">Run the code</button><button class="btn" id="reset">Start over</button></div></div>
      <div class="panel" id="act"><p class="fname">What must work</p><ul class="must">${s.must.map((m) => `<li>${m}</li>`).join("")}</ul><p class="fname">Result</p><pre class="code vs plain wrap" id="res">Nothing yet. Running is free, so try as often as you like.</pre></div>`;
    const ed = $("#ed"), res = $("#res"); ed.value = s.start; Q.editor(ed, "a.py"); const pk = { packages: s.packages || [] };
    ed.onkeydown = (e) => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); ed.setRangeText("    ", ed.selectionStart, ed.selectionEnd, "end"); ed.dispatchEvent(new Event("input", { bubbles: true })); } };
    $("#reset").onclick = () => { ed.value = s.start; ed.paint(); };
    const run = async () => {
      const b = $("#run"); b.disabled = true; Q.hush(); res.textContent = "Starting Python in your browser. The first start downloads about " + (s.packages ? "9" : "6") + " MB…";
      const still = () => document.body.contains(ed);
      try {
        const a = await Q.python.cell(ed.value, { reset: true, ...pk, say: (t) => still() && (res.textContent = t) }); if (!still()) return;
        const c = a.ok ? await Q.python.cell(s.check, pk) : null; if (!still()) return;
        const err = a.ok ? (c.ok ? null : c.err) : a.err; b.disabled = false;
        res.innerHTML = Q.code((c && c.out ? c.out : a.out || "") + (err ? (a.out || (c && c.out) ? "\n" : "") + err.split("\n").filter((l) => a.ok ? !/^line \d+:/.test(l) : true).join("\n").replace(/^AssertionError: /, "Not yet: ") : ""), "term");
        if (!err) { $("#act .must").classList.add("all"); return ui.done("#res", s.why, { up: true }); }
        const m = err.match(/line (\d+): /), row = !a.ok && m ? ed.value.split("\n")[+m[1] - 1] : null;
        Q.verdict(false, row && row.trim() ? Q.lineIn(ed, row) : res, a.ok ? esc(err.split("\n").pop().replace(/^\w*Error: /, "")) : `Python stopped on this line: <code>${esc(err.split("\n").pop())}</code>`, { title: "It ran, but it is not there yet", label: "Keep going" });
      } catch (e) {
        if (!still()) return; b.disabled = false; res.textContent = "Python could not start: " + e.message;
        Q.verdict(false, "#run", "Python did not load. Check your internet connection and try again, or skip this step. It costs nothing.", { title: "Python is not here", label: "OK" });
        if (!$("#skip")) { $("#reset").insertAdjacentHTML("afterend", '<button class="btn" id="skip">Skip this step</button>'); $("#skip").onclick = () => { ed.value = s.solution; ed.paint(); ui.done("#skip", "Skipped. This is one way to write it. Come back when Python loads: " + s.why); }; }
      }
    };
    $("#run").onclick = run;
    return { how: s.how || "Write the code, then press Run. Running is free.", hint: (n) => (n ? [".ed", `One way to write it:<pre class="sol">${esc(s.solution)}</pre>`, { side: true }] : [".ed", s.hint, { side: true }]), wrong: () => { ed.value = "x = ("; ed.paint(); run(); }, right: () => { ed.value = s.solution; ed.paint(); run(); }, free: true };
  };

  // ---- build a Dockerfile from blocks, build it, run it, build it again
  K.docker = function (s, ui) {
    const o = mix(s.blocks.length, s.q); let lines = [], busy = false, slow = 0, phase = 0; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches || Q.fast;
    ui.box.className = "three"; ui.box.innerHTML = `<div class="panel"><p class="fname">Blocks</p><div class="answers tight" id="tray"></div></div><div class="panel"><p class="fname">Dockerfile</p><ol class="df" id="df"></ol><button class="btn go" id="build" style="margin-top:12px">Build and run</button></div>
      <div class="panel"><p class="fname">Terminal <span class="clock" id="clock"></span></p><ol class="ph" id="ph"><li>Build</li><li>Run</li><li>Build again</li></ol><pre class="code vs plain wrap" id="term">Put the blocks in the file, then build.</pre></div>`;
    const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms)), alive = () => document.body.contains(ui.box) && $("#df");
    const lineEl = (i) => $(`#df li[data-n="${Math.max(0, Math.min(i, lines.length - 1))}"]`) || $("#df");
    const steps = (n, no) => { phase = n; all("#ph li", ui.box).forEach((l, i) => { l.className = i < n ? "on" : i === n ? (no ? "no" : "now") : ""; }); };
    const term = (t, add) => { const e = $("#term"); e.dataset.t = add ? e.dataset.t + "\n" + t : t; e.innerHTML = Q.code(e.dataset.t, "term"); e.scrollTop = e.scrollHeight; };
    const draw = () => {
      $("#tray").innerHTML = o.map((k) => `<button class="answer" data-k="${k}" ${lines.includes(k) ? "disabled" : ""}><span class="codeopt">${Q.code(s.blocks[k], "Dockerfile")}</span></button>`).join("");
      $("#df").innerHTML = lines.map((k, n) => `<li data-n="${n}"><span class="codeopt">${Q.code(s.blocks[k], "Dockerfile")}</span><span class="mv2"><button data-up="${n}" aria-label="Move up" ${n ? "" : "disabled"}>↑</button><button data-out="${n}" aria-label="Take out">×</button></span></li>`).join("") + (lines.length < s.blocks.length ? `<li class="next">${lines.length ? "Next block" : "Click a block on the left"}</li>` : "");
      all("#tray .answer", ui.box).forEach((b) => (b.onclick = () => { if (busy) return; Q.hush(); lines.push(+b.dataset.k); draw(); }));
      all("[data-up]", ui.box).forEach((b) => (b.onclick = () => { if (busy) return; Q.hush(); const n = +b.dataset.up; [lines[n - 1], lines[n]] = [lines[n], lines[n - 1]]; draw(); }));
      all("[data-out]", ui.box).forEach((b) => (b.onclick = () => { if (busy) return; Q.hush(); lines.splice(+b.dataset.out, 1); draw(); }));
    };
    const clock = async (rows, from) => { let t = from || 0; for (const r of rows) { if (!alive()) return t; term(` ${r.cached ? "CACHED" : "=>"} [${r.i + 1}/${rows.length}] ${r.text}`, true); const to = t + r.secs, n = Math.max(1, Math.min(18, Math.round(r.secs))); for (let k = 1; k <= n; k++) { await wait(r.secs > 3 ? 95 : 110); if (!alive()) return t; $("#clock").textContent = (t + ((to - t) * k) / n).toFixed(1) + " s"; } t = to; } return t; };
    const stop = (i, why, o2) => { busy = false; $("#build").disabled = false; steps(phase, true); ui.bad(lineEl(i), why, { by: "#df", ...o2 }); };
    async function go() {
      if (busy) return; Q.hush();
      if (!lines.length) return Q.spot("#tray", "Put at least one block in the file first. This cost nothing.", { title: "The file is empty" });
      busy = true; $("#build").disabled = true; const r = Q.dockerSim(lines.map((k) => s.blocks[k]));
      steps(0); term("$ docker build -t rides ."); let t = await clock(r.rows); if (!alive()) return;
      if (r.err) { term(r.err.out, true); return stop(r.err.i, r.err.why); }
      term(`Built in ${t.toFixed(0)} s. Size: about ${r.size >= 1000 ? (r.size / 1000).toFixed(1) + " GB" : r.size + " MB"}`, true); await wait(500);
      steps(1); term("\n$ docker run -d -p 8000:8000 rides", true); await wait(600); if (!alive()) return;
      if (!r.run.ok) { term(r.run.out, true); return stop(r.run.i, r.run.why); }
      term('$ curl localhost:8000/health\n200 OK {"status":"ok"}', true); await wait(700); if (!alive()) return;
      const w = s.want || {}, find = (re) => lines.findIndex((k) => re.test(s.blocks[k]));
      if (w.noSecret && r.secret >= 0) return stop(r.secret, "It runs, but now everybody who gets the image can read your keys. Give secrets to the container when it starts, with <code>--env-file</code>.");
      if (w.maxMB && r.size > w.maxMB) return stop(find(/^FROM/), `It runs, but the image is about ${(r.size / 1000).toFixed(1)} GB. The limit is ${w.maxMB} MB. Look at the base image.`);
      if (w.nonRoot && r.root) return stop(find(/^CMD/), "It runs, but as <b>root</b>. If somebody breaks into the app, he owns the whole container. Two blocks on the left change the user.");
      steps(2); term("\n# Karim changed one line in main.py\n$ docker build -t rides .", true); await wait(500);
      const again = r.again("main.py"); t = await clock(again); if (!alive()) return;
      term(`Built in ${t.toFixed(1)} s. The limit is ${s.limit} s.`, true);
      if (t > s.limit) return stop(r.copyAll, `One changed line cost ${t.toFixed(0)} seconds. <code>COPY . .</code> brings your code in <b>before</b> pip, so every change makes Docker install everything again. Copy only <code>requirements.txt</code> first, install, and copy the rest afterwards.`, slow++ ? {} : { cost: 0, title: "It runs, but it is slow" });
      busy = false; steps(3); ui.done("#build", s.why, { by: "#build" });
    }
    $("#build").onclick = go; draw(); steps(0);
    const good = s.solution.map((t) => s.blocks.indexOf(t));
    return { how: s.how || "Click blocks to fill the file. The arrow moves a block up, × takes it out. Then build.", hint: (n) => {
      const i = good.findIndex((k, x) => lines[x] !== k); if (i < 0) return ["#build", "The file looks good. Build it."];
      if (!n) return ["#df", s.hint];
      return lines.includes(good[i]) ? [lineEl(lines.indexOf(good[i])), `This belongs on line ${i + 1}.`] : [$(`#tray [data-k="${good[i]}"]`), `Line ${i + 1} is this block.`];
    }, wrong: () => { if (busy) return false; lines = [good[1]]; draw(); go(); }, right: () => { lines = good.slice(); draw(); go(); }, free: false };
  };
})();
