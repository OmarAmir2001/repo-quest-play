/* LEVEL 1 - BASICS.  Bloom: know and recognise.  Core dynamics: matching and alignment.
   Three kinds of round: connect the two, put the snippet in the cell, put the lines in order.
   Snippets really run, so a wrong one is explained by Python itself. Add rounds to ROUNDS. */
(function () {
  const Q = Quest, $ = Q.$, esc = Q.esc;
  const ROUNDS = [
    { kind: "match", title: "Connect each word to its meaning", pairs: [
      ["repo", "a project folder that remembers its whole history", "Short for repository, a place where things are kept. Look for a place, not an action.", "A normal folder with a hidden .git folder inside. That hidden part is the memory."], ["commit", "one saved change, with a message", "You make many of these. Each one is a single step.", "You can always go back to any commit. That is why small ones are better."], ["GitHub", "a website that keeps repos online", "It ends in Hub: a meeting point on the internet.", "Git works on your laptop without GitHub. GitHub is where you share it."], ["clone", "a full copy of a repo on another laptop", "Think of the everyday word: a clone is an exact copy.", "git clone gets the files and the whole history, not only the newest version."]] },
    { kind: "cell", title: "Print the distance of this trip", topic: "Dictionaries", code: 'trip = {"km": 2.5, "minutes": 11}\nprint(___)', want: "2.5",
      snips: ['trip["km"]', "trip.km", "trip[km]"], clue: "<code>trip</code> is a dictionary: names in quotes, each with a value. You open it with square brackets.",
      parts: [["{", "Curly brackets make a dictionary: pairs of key and value."], ['"km"', "This is a key. It is text, so it has quotes."], ["print", "Shows a value on the screen."], ['trip["km"]', "Go into trip and take the value that belongs to the key km."]], ok: "A dictionary gives you a value when you ask with its key, in square brackets and quotes.",
      no: { "trip.km": "A dictionary has no dots. Ask for a key with square brackets.", "trip[km]": "Without quotes, Python looks for a variable called km. The key is the text \"km\"." } },
    { kind: "cell", title: "Keep only the trips with a real distance", topic: "Filtering with a condition", code: 'trips = [{"km": 2.5}, {"km": 0}, {"km": 7.1}]\ngood = [t for t in trips if ___]\nprint(len(good))', want: "2",
      snips: ['t["km"] > 0', 't["km"] = 0', 't["km"] < 0'], clue: "The gap needs a question with the answer yes or no. Yes means: keep this trip. Which trips are real?",
      parts: [["for t in trips", "Go through the list. t is one trip at a time."], ["if", "Keep t only when the question after if is true."], ['t["km"] > 0', "Is the distance bigger than zero? True for 2.5 and 7.1, false for 0."], ["len(good)", "How many trips are left."]], ok: "Two of three trips are real. Filtering bad rows is the first step of almost every ML project.",
      no: { 't["km"] = 0': "One = stores a value. A question needs ==, > or <.", 't["km"] < 0': "It ran without an error and gave 0 trips. No error does not mean the answer is right." } },
    { kind: "match", title: "Connect each file to its job", pairs: [
      ["README.md", "the front page: what this is, how to run it", "Read the name aloud. It is asking a visitor to do something.", "GitHub shows it under the file list. .md means Markdown, simple text with headings."], ["requirements.txt", "the packages this project needs", "What does a project require before it can run?", "pip install -r requirements.txt installs everything in the list."], [".gitignore", "the list of files git must skip", "Two words in one: git, ignore.", "Typical lines: .env, data/, __pycache__/"], ["test_price.py", "code that checks other code", "Look at how the name starts.", "pytest finds test files by this name: they start with test_"]] },
    { kind: "cell", title: "Make the function give its answer back", topic: "return in a function", code: "def minutes(km):\n    ___(km * 4)\n\nprint(minutes(2) + 1)", want: "9",
      snips: ["return", "print", "save"], clue: "Look at the last line: it does <code>+ 1</code> with the result. So the function must hand a number back.",
      parts: [["def minutes(km)", "Makes a function called minutes. km is what you give it."], ["return", "Hands the value back and ends the function."], ["minutes(2)", "Calls the function with km = 2. This whole part becomes 8."], ["+ 1", "This works because a number came back."]], ok: "return hands the value to whoever called the function, so you can keep working with it.",
      no: { print: "print shows a value on the screen, but the caller gets nothing back, so + 1 has nothing to add to.", save: "Python does not know any function called save. A function gives its value back with return." } },
    { kind: "cell", title: "Turn it into a test", topic: "Tests with assert", code: "def minutes(km):\n    return km * 4\n\n___(minutes(2) == 8)\nprint(\"test passed\")", want: "test passed",
      snips: ["assert", "print", "if"], clue: "A test must complain when something is wrong. Which word stops the program when the answer is no?",
      parts: [["return km * 4", "The code we want to check."], ["assert", "If the part in brackets is false, stop here with an AssertionError."], ["==", "Two equal signs compare. One equal sign stores a value."], ['"test passed"', "You only get here when the assert was true."]], ok: "assert stays silent when it is true and stops the program when it is false. Every pytest test is built on it.",
      no: { print: "It runs and prints True, but nothing would stop you if it were False. A test has to fail loudly.", "if": "An if needs a colon and something to do. A test only needs one word in front." } },
    { kind: "match", title: "Connect each git command to what it does", pairs: [
      ["git add", "picks the files for the next commit", "You add things to a basket before you pay. Nothing is saved yet.", "git add price.py picks one file. git add . picks everything that is not ignored."], ["git commit", "saves the picked files in the history", "This is the moment of saving.", "It is saved on your laptop only. Nobody else sees it yet."], ["git push", "sends your commits to GitHub", "Pushing moves something away from you.", "After this, your team can get your commits."], ["git status", "shows what changed and what is picked", "It changes nothing. It only tells you how things are.", "Use it as often as you like. It never breaks anything."]] },
    { kind: "order", title: "You fixed a file. Get the fix onto GitHub", lines: ["git status", "git add price.py", 'git commit -m "Round prices to two digits"', "git push"],
      why: ["Look first: what did you change?", "Pick the file. A commit only takes what you picked.", "Save it with a message. Before this, there is nothing to send.", "Now GitHub gets it."] }
  ];
  const COST = 3, repo = new Q.Repo(), cells = [{ md: "# Basics\n\nMy first cells, from Repo Quest level 1. Run them from top to bottom." }], missed = [];
  let at = 0, trust;
  const mix = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const miss = (where, html, lesson, o) => { trust.lose(COST, lesson); Q.verdict(false, where, html, { cost: COST, ...o }); if (!missed.some((x) => x[0] === lesson[0])) missed.push(lesson); };
  const save = (files, msg) => { for (const [p, t] of Object.entries(files)) { repo.write(p, t); repo.add(p); } repo.commit(msg, Q.me()); };

  // the round goes into the notebook, and the notebook into the repo
  function keep() {
    const r = ROUNDS[at]; $("#hint").hidden = true;
    cells.push(r.kind === "cell" ? { code: r.code.replace("___", r.snips[0]) } : { md: `**${r.title}**\n\n` + (r.pairs ? r.pairs.map(([a, b]) => `- \`${a}\`: ${b}`).join("\n") : "```\n" + r.lines.join("\n") + "\n```") });
    save({ "notebooks/basics.ipynb": Q.ipynb(cells) }, `Add round ${at + 1}: ${r.title.toLowerCase()}`);
  }
  const go = () => { if (at === ROUNDS.length - 1) return end(); at++; round(); };
  function done(where, html, how) {
    keep(); const last = at === ROUNDS.length - 1;
    Q.mission({ count: `Round ${at + 1} of ${ROUNDS.length}`, title: last ? "All eight rounds done" : "Right. Here is why", how, at: at + 1, of: ROUNDS.length });
    Q.verdict(true, where, html, { free: true, then: go, label: last ? "See your repo" : "Next round" });
  }
  // one Hint button for every kind of round; hintNow is set by the round that is running
  let hintNow = null;
  const hintBtn = '<button class="btn" id="hint">Hint (free)</button>';
  const HOW = { match: "Click a word, then its meaning. You can also draw a line from one to the other.", cell: "Pick the snippet that belongs in the gap, then press <b>Run</b>.", order: "Click the commands in the order you would type them, then press <b>Check</b>. Click a line to take it back." };
  function round() {
    const r = ROUNDS[at]; Q.unspot();
    Q.mission({ count: `Round ${at + 1} of ${ROUNDS.length}`, title: r.title, how: `${HOW[r.kind]} A mistake costs ${COST} trust.`, at, of: ROUNDS.length });
    ({ match, cell, order })[r.kind](r);
    $("#hint").onclick = () => hintNow();
  }

  /* ---- connect the two: works with a click on each side, with a drawn line, and with the keyboard */
  function match(r) {
    const left = mix(r.pairs.map((p) => p[0])), right = mix(r.pairs.map((p) => p[1])), found = {};
    $("#task").innerHTML = `<div class="match" id="m"><svg aria-hidden="true"></svg>${left.map((l, i) => `<button class="l" data-side="l" data-v="${esc(l)}">${esc(l)}</button><button class="r" data-side="r" data-v="${esc(right[i])}">${esc(right[i])}</button>`).join("")}</div><div class="row" style="margin-top:14px">${hintBtn}</div>`;
    const box = $("#m"), svg = $("svg", box); let sel = null, drag = null;
    const pt = (b) => { const o = box.getBoundingClientRect(), q = b.getBoundingClientRect(); return [b.dataset.side === "l" ? q.right - o.left : q.left - o.left, q.top - o.top + q.height / 2]; };
    const curve = ([x1, y1], [x2, y2], c, d) => { const k = (x2 - x1) / 2; return `<path d="M${x1} ${y1} C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" ${d ? 'stroke-dasharray="7 6"' : ""}/>`; };
    const clear = () => box.querySelectorAll(".dim").forEach((x) => x.classList.remove("dim"));
    // the hint marks one open word and leaves only two possible meanings
    hintNow = () => {
      const open = r.pairs.filter((p) => !(p[0] in found)), p = (sel && sel.dataset.side === "l" && open.find((q) => q[0] === sel.dataset.v)) || open[0];
      clear(); const other = open.find((q) => q !== p), keep = [p[1], other && other[1]];
      box.querySelectorAll(".r:not(.ok)").forEach((x) => x.classList.toggle("dim", !keep.includes(x.dataset.v)));
      pick(null); Q.spot(btn("l", p[0]), `${p[2]} ${other ? "It is one of the two meanings that are still bright." : ""}`, { by: "#task" });
    };
    const btn = (side, v) => [...box.querySelectorAll(`[data-side=${side}]`)].find((b) => b.dataset.v === v);
    const lines = (extra = "") => { svg.innerHTML = Object.entries(found).map(([a, b]) => curve(pt(btn("l", a)), pt(btn("r", b)), "var(--hot)")).join("") + extra; };
    const pick = (b) => { box.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel")); sel = b; if (b) b.classList.add("sel"); };
    const join = (a, b) => {
      const [l, m] = a.dataset.side === "l" ? [a, b] : [b, a], want = r.pairs.find((p) => p[0] === l.dataset.v)[1];
      pick(null); clear(); Q.unspot();
      if (m.dataset.v !== want) {
        lines(curve(pt(l), pt(m), "#d62d3e", true)); [l, m].forEach((x) => { x.classList.remove("shake"); void x.offsetWidth; x.classList.add("shake"); }); setTimeout(lines, 700);
        const owner = r.pairs.find((p) => p[1] === m.dataset.v)[0];
        return miss(m, `“${esc(m.dataset.v)}” does not describe <code>${esc(l.dataset.v)}</code>. It describes <code>${esc(owner)}</code>.`, [`<code>${esc(l.dataset.v)}</code>`, want[0].toUpperCase() + esc(want).slice(1) + "."]);
      }
      found[l.dataset.v] = want; const more = r.pairs.find((p) => p[0] === l.dataset.v)[3]; [l, m].forEach((x) => { x.classList.add("ok"); x.setAttribute("aria-disabled", "true"); x.dataset.tip = more; }); lines();
      const all = Object.keys(found).length === r.pairs.length; if (all) keep();
      Q.verdict(true, m, `<code>${esc(l.dataset.v)}</code>: ${esc(want)}. ${esc(more)}`, { then: () => { if (all) go(); } });
    };
    const use = (b) => { if (sel && sel.dataset.side !== b.dataset.side) join(sel, b); else pick(sel === b ? null : b); };
    box.onpointerdown = (e) => { const b = e.target.closest("button"); if (b && !b.classList.contains("ok")) drag = { b, moved: false, had: sel }; };
    box.onpointermove = (e) => {
      if (!drag) return; const o = box.getBoundingClientRect(), p = [e.clientX - o.left, e.clientY - o.top], from = pt(drag.b);
      if (!drag.moved && Math.hypot(p[0] - from[0], p[1] - from[1]) < 24 && document.elementFromPoint(e.clientX, e.clientY)?.closest("button") === drag.b) return;
      if (document.elementFromPoint(e.clientX, e.clientY)?.closest("button") !== drag.b) drag.moved = true;
      if (drag.moved) lines(curve(from, p, "var(--hot)", true));
    };
    box.onpointerup = box.onpointercancel = (e) => {
      const d = drag; drag = null; if (!d || !d.moved) return;
      const b = document.elementFromPoint(e.clientX, e.clientY)?.closest(".match button"); d.b.dataset.skip = "1"; lines();
      if (b && !b.classList.contains("ok") && b.dataset.side !== d.b.dataset.side) join(d.b, b);
    };
    box.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.classList.contains("ok")) return; if (b.dataset.skip) { delete b.dataset.skip; return; } use(b); };
    addEventListener("resize", () => svg.isConnected && lines());
  }

  /* ---- put the snippet in the cell, and run it for real */
  function cell(r) {
    const snips = mix(r.snips); let pick = null, n = 0;
        $("#task").innerHTML = `<div class="cell"><div class="in"><span>[<span id="n"> </span>]</span></div><pre class="src vs">${Q.code(r.code).replace(/(<span class="t\w">)?___(<\/span>)?/, '<span class="hole" id="hole" role="button" tabindex="0">pick a snippet</span>')}</pre><span class="lang">Python</span><pre class="res" id="res" hidden></pre></div>
      <div class="snips">${snips.map((s) => `<button class="codebit" data-s="${esc(s)}">${Q.bit(s)}</button>`).join("")}</div><div class="row" style="margin-top:14px"><button class="btn go" id="run" disabled>▶ Run</button>${hintBtn}<span class="small muted" id="st" role="status"></span></div>`;
    let asked = 0;
    hintNow = () => { // first the idea, then one wrong snippet less
      if (asked++) { const x = [...document.querySelectorAll("[data-s]:not(:disabled)")].find((b) => b.dataset.s !== r.snips[0]); if (x) { x.disabled = true; if (pick === x.dataset.s) put(null); } }
      Q.spot("#hole", r.clue + (asked > 1 ? " I took away one snippet that does not fit." : ""), { up: true });
    };
    const put = (s) => { Q.unspot(); pick = s; const h = $("#hole"); h.innerHTML = s ? Q.bit(s) : "pick a snippet"; h.classList.toggle("full", !!s); $("#run").disabled = !s; $("#run").classList.toggle("pulse", !!s); };
    document.querySelectorAll("[data-s]").forEach((x) => (x.onclick = () => put(x.dataset.s)));
    $("#hole").onclick = () => put(null); $("#hole").onkeydown = (e) => { if (e.key === "Enter") put(null); };
    $("#run").onclick = async () => {
      const s = pick; $("#run").disabled = true; $("#run").classList.remove("pulse");
      const res = await Q.python.cell(r.code.replace("___", s), { reset: true, say: (t) => ($("#st").textContent = t) }).catch((e) => ({ down: true, err: "Python could not start: " + e.message + "\nCheck your connection and try again. This cost you nothing." }));
      $("#st").textContent = ""; $("#n").textContent = ++n;
      const out = $("#res"); out.hidden = false; out.className = "res" + (res.err ? " err" : ""); out.textContent = [res.out, res.err].filter(Boolean).join("\n") || "(no output)";
      if (res.down) { $("#run").disabled = false; return; }
      if (s === r.snips[0] && !res.err && res.out === r.want) { document.querySelectorAll("[data-s]").forEach((x) => (x.disabled = true)); $("#run").hidden = true; $(".src").innerHTML = Q.explain(r.code.replace("___", s), r.parts); return done(".cell", esc(r.ok), "Point at the marked parts of the code to see what each one does."); }
      document.querySelector(`[data-s="${CSS.escape(s)}"]`).disabled = true; put(null);
      $("#hole").innerHTML = Q.bit(s); miss("#hole", esc(r.no[s] || "Read the output and try another one."), [r.topic, esc(r.ok)], { up: true });
    };
  }

  /* ---- put the lines in order */
  function order(r) {
    // mark the first line that is wrong or still empty
    hintNow = () => { const i = r.lines.findIndex((l, n) => put[n] !== l); Q.spot(`[data-i="${i < 0 ? 0 : i}"]`, i < 0 ? "All four are in place. Press Check." : (put[i] ? "This one is too early. " : "") + "This line should do this: " + esc(r.why[i]), { title: `Line ${i + 1}`, by: "#task" }); };
    const pool = mix(r.lines), put = [];
    const show = (marks = []) => {
      $("#task").innerHTML = `<ol class="slots">${r.lines.map((_, i) => `<li class="${marks[i] || ""}"><button data-i="${i}">${put[i] ? "$ " + esc(put[i]) : ""}</button></li>`).join("")}</ol><div class="snips">${pool.map((l) => `<button data-l="${esc(l)}" ${put.includes(l) ? "disabled" : ""}>${esc(l)}</button>`).join("")}</div><div class="row" style="margin-top:14px"><button class="btn go ${put.length === r.lines.length ? "pulse" : ""}" id="chk" ${put.length === r.lines.length ? "" : "disabled"}>Check</button>${hintBtn}</div>`;
      $("#hint").onclick = () => hintNow();
      document.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => { put.push(b.dataset.l); Q.unspot(); show(); }));
      document.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { if (put[b.dataset.i]) { put.splice(+b.dataset.i, 1); show(); } }));
      $("#chk").onclick = () => {
        const bad = r.lines.findIndex((l, i) => put[i] !== l);
        if (bad < 0) { show(r.lines.map(() => "ok")); document.querySelectorAll("#task .snips button").forEach((b) => (b.disabled = true)); document.querySelectorAll("[data-i]").forEach((b, i) => { b.onclick = null; b.dataset.tip = r.why[i]; }); $("#chk").hidden = true; return done(".slots", "Look, pick, save, send. Each step needs the one before it: git can only send what is saved, and only save what you picked.", "Point at a line to read what that command did."); }
        const keep = put.slice(0, bad), marks = r.lines.map((_, i) => (i < bad ? "ok" : i === bad ? "no" : "")), was = put[bad]; show(marks);
        miss(`[data-i="${bad}"]`, `<code>${esc(was)}</code> is too early here. Something has to happen before it. ${esc(r.why[bad])}`, ["The four git steps", "Look, pick, save, send: <code>git status</code>, <code>git add</code>, <code>git commit</code>, <code>git push</code>."], { by: "#task", then: () => { put.length = 0; put.push(...keep); show(keep.map(() => "ok")); } });
      };
    };
    show();
  }

  function end() {
    Q.finish({ level: 1, repo, trust: trust.v, repoName: "repo-quest-basics", description: "My first notebook and my first commits",
      lessons: ["A repo is a folder with a memory. A commit is one saved step in it.", "Python tells you what went wrong. The last line of an error is the one to read first.", "Look, pick, save, send: status, add, commit, push.", ...missed.map(([a, b]) => `${a}: ${b}`)],
      question: "Which word was new for you today? Explain it to a friend in one sentence.", next: { href: "../level-2-unpack/index.html", label: "Level 2: unpack a messy folder" } });
  }

  Q.packages = [];
  Q.header(1, Q.slides); trust = new Q.Trust($("#trust"), 1); round();
  Q.cover(1, Q.slides, () => save({ "README.md": "# My first repo\n\nMade while playing Repo Quest, level 1. Open `notebooks/basics.ipynb`: GitHub shows it in the browser.\n", ".gitignore": "__pycache__/\n.ipynb_checkpoints/\n.env\n" }, "Start my first repo"));
  window.__game = { ROUNDS, repo };
})();
