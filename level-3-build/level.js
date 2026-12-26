/* LEVEL 3 - BUILD.  Bloom: apply and create.  Core dynamic: construct / build.
   One small task at a time. Every answer is checked at once, and a wrong one never gets in:
   the player sees what is wrong with it and tries again (Play to Learn, chapter 5). */
(function () {
  const Q = Quest, $ = Q.$, F = Q.files, esc = Q.esc, COST = 3;
  const PARQUET = "data/raw/green_tripdata_2023-01.parquet";
  const PLACES = [
    { key: "", label: "top folder", col: 1, row: 1 }, { key: "src/prodml/", label: "src/prodml/", col: 0, row: 1 }, { key: "tests/", label: "tests/", col: 1, row: 0 },
    { key: ".github/workflows/", label: "workflows/", col: 0, row: 0 }, { key: "data/", label: "data/", col: 0, row: 2 }
  ];
  const STUB = `"""Turn one raw trip into the features the model was trained on."""


def make_features(trip: dict) -> dict:
    # trip looks like {"PULocationID": 74, "DOLocationID": 41, "trip_distance": 2.5}
    #
    # 1. "PU_DO" joins pickup and dropoff, like "74_41"
    # 2. "trip_distance" is passed on as a number
    # 3. a distance of 0 or less is not a trip: raise ValueError
    return {}
`;
  const FEAT = "src/prodml/features.py", TEST = "tests/test_features.py", CI = ".github/workflows/ci.yml";
  // one more trip, so that nobody passes by writing 74_41 into the function
  const EXTRA = `from prodml.features import make_features


def test_another_trip():
    trip = {"PULocationID": 10, "DOLocationID": 200, "trip_distance": 7.1}
    assert make_features(trip) == {"PU_DO": "10_200", "trip_distance": 7.1}
`;
  const repo = new Q.Repo(), log = [["git init -b main"]], learned = new Set();
  repo.write(".env", "MAPS_KEY=felucca-demo-key-2\n");
  repo.write(PARQUET, "PAR1 (48 MB of trips)\n");
  let open = null, landed = null, town, trust, green = null, won = false, lastRun = null, at = -1, asked = 0, busy = false, hold = false;
  const cmd = (...l) => { log.push(l); Q.gitlog($("#log"), log); };
  const has = (p) => repo.work.has(p), stateOf = (p) => (repo.status().find((s) => s.path === p) || {}).state;
  const plot = (p) => (PLACES.find((q) => q.key && p.startsWith(q.key)) || PLACES[0]).key;
  const told = { ".gitignore": "Git reads .gitignore, with exactly that name. One wrong letter, and it hides nothing.", "pyproject.toml": "pip reads pyproject.toml from the top folder and nowhere else.", [FEAT]: "Import paths come from folders: src/prodml/features.py becomes prodml.features.", [TEST]: "pytest only collects files that start with test_.", [CI]: "A workflow in the wrong folder fails silently. That is worse than failing loudly.", "README.md": "The README is the front door, so it lives in the top folder.", message: "A commit message names what changed. “Update” helps nobody." };
  const wrong = (at, html, id) => { trust.lose(COST, [id === "message" ? "Commit messages" : `<code>${id}</code>`, told[id]]); learned.add(id); Q.verdict(false, at, html, { cost: COST, then: () => $(at).select() }); };
  // the board shows the result first. The next task starts when the player has read why it was right.
  const right = (at, html, o) => { hold = true; draw(); Q.verdict(true, at, html, { ...o, then: () => { hold = false; draw(); } }); };

  /* ---- the tasks. The bar shows the first one that is not done.
     name:   the player types the path. text: what is in the file. clue: first hint. why: what goes wrong elsewhere.
     commit: the player ticks these files and writes a message. about: words of which one must be in the message. */
  const TASKS = [
    { kind: "name", title: "Make the file that hides things from git", text: "", path: ".gitignore",
      how: "Your folder holds a secret key (<code>.env</code>) and 48 MB of data. Git has a file for that. Its name is a dot, then “git”, then “ignore”.",
      clue: "Write it as one word, in small letters. The dot comes first.", why: "Git looks for one exact name in the top folder.",
      yes: "Git looks for exactly this name in the top folder. Everything you list in it stays out of git." },
    { kind: "rules", title: "Hide the key and the data",
      how: "Type one rule per line: <code>.env</code> for the key and <code>data/raw/*.parquet</code> for the data. The star stands for any name. The checks below answer while you type.",
      yes: "<code>.env</code> hides the key. The star in <code>data/raw/*.parquet</code> hides every data file, also the one from next month. All other files stay visible." },
    { kind: "commit", title: "Save it as your first commit", files: [".gitignore"], how: "Tick <code>.gitignore</code>, say what you did, and press <b>Commit</b>.",
      about: /ignor|hid|secret|key|data|\benv\b/i, example: "Hide the key and the data",
      yes: "The rules are in the first commit, before anything else. So the key can never slip into the history." },
    { kind: "name", title: "Make the project installable", text: F.pyproject, path: "pyproject.toml",
      how: "Nour sent you the project settings. pip reads them from a file called <code>pyproject.toml</code> in the top folder.",
      clue: "Top folder means: no folder in front of the name.", why: "pip looks for <code>pyproject.toml</code> in the top folder and nowhere else.",
      yes: "pip finds it in the top folder. Now anybody can install your project with one command." },
    { kind: "name", title: "Give the code a home that Python can import", text: STUB, path: FEAT,
      how: "The tests will say <code>from prodml.features import make_features</code>. So the file is <code>features.py</code>, in a folder <code>prodml</code>, and that folder is in <code>src</code>.",
      clue: "Three parts with a slash between them: the outer folder, the inner folder, the file.", why: "Python turns folders into import names: <code>prodml.features</code> is <code>prodml/features.py</code>, inside <code>src</code>.",
      yes: "Folders become the import name. <code>src/prodml/features.py</code> is now <code>prodml.features</code>, just like the tests expect." },
    { kind: "name", title: "Add the tests that Nour wrote", text: F.tests, path: TEST,
      how: "Tests live in a folder called <code>tests</code>. pytest only opens files that start with <code>test_</code>. This one tests <code>features.py</code>.",
      clue: "The folder, a slash, then <code>test_</code> and the name of the file it tests.", why: "pytest would not find it, or nobody would know what it tests.",
      yes: "pytest finds it by itself, because the name starts with <code>test_</code>. And everybody can see that it tests <code>features.py</code>." },
    { kind: "code", title: "Finish the function until the tests are green",
      how: "The function returns nothing yet. The three comments say what it must do. Write it and press <b>Run the tests</b>, as often as you like. It is free. Nour also tries a trip that is not in her tests." },
    { kind: "commit", title: "Save the package", files: ["pyproject.toml", FEAT, TEST], how: "The settings, the code and its tests belong together. Tick all three and say what you built.",
      about: /featur|packag|test|trip|function|code|setting|install|prodml/i, example: "Add tested trip features",
      yes: "One commit, one idea: the code, its settings, and the tests that prove it works. If something breaks later, you can undo this one step." },
    { kind: "name", title: "Let GitHub test every push", text: F.ci, path: CI,
      how: "This file tells GitHub to run your tests by itself. GitHub only looks in <code>.github/workflows</code>. Call the file <code>ci.yml</code>.",
      clue: "Two folders and a file. The first folder starts with a dot.", why: "GitHub would skip it and not warn you. You would think your code is tested, and it is not.",
      yes: "This is the only folder where GitHub looks for workflows. From now on, every push gets tested." },
    { kind: "name", title: "Welcome your visitors", text: F.readme(), path: "README.md",
      how: "GitHub shows one file on the front page of every repo. Its name says what to do with it: “read me”, in capitals, and it ends in <code>.md</code>.",
      clue: "Six capital letters without a space, then <code>.md</code>. No folder in front.", why: "GitHub shows <code>README.md</code> from the top folder on the front page.",
      yes: "GitHub shows it under the file list. It is the first thing a visitor reads." },
    { kind: "commit", title: "Save the robot and the front page", files: [CI, "README.md"], how: "Tick both files and say what they are for.",
      about: /\bci\b|robot|workflow|readme|front|github|push|visitor|welcom|action|page/i, example: "Test every push and welcome visitors",
      yes: "Now everything Nour needs is in the history. Files that are not committed never leave your laptop." },
    { kind: "clone", title: "Send it to Nour", how: "Nour copies your repo to her laptop. She gets only what you committed. Does it work there?" }
  ];
  const KEEP = [".gitignore", "README.md", "pyproject.toml", FEAT, TEST, CI, PARQUET + ".dvc"];
  const lines = () => (repo.work.get(".gitignore") || "").split("\n").map((l) => l.trim()).filter((l) => l && l[0] !== "#");
  function rules() {
    const list = Q.ruleReport(lines().join("\n"), { hide: [[".env", "The key"], [PARQUET, "The data"]], keep: KEEP });
    const idle = lines().find((l) => !Q.ignoredBy(l, ".env") && !Q.ignoredBy(l, PARQUET));
    if (idle) list.push({ ok: false, text: `<code>${esc(idle)}</code> matches nothing in this folder. Finish it, or check the letters.` });
    return list;
  }
  const DONE = {
    name: (t) => has(t.path), rules: () => has(".gitignore") && rules().every((c) => c.ok), code: () => green !== null && green === repo.work.get(FEAT),
    commit: (t) => t.files.every((p) => stateOf(p) === "committed"), clone: () => won
  };
  const step = () => TASKS.findIndex((t) => !DONE[t.kind](t));

  // what is wrong with this path? Says which part, without giving the answer away.
  const far = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = next; } return row[b.length]; };
  function trouble(p, t) {
    const cut = (x) => [x.slice(0, x.lastIndexOf("/") + 1), x.slice(x.lastIndexOf("/") + 1)], [dir, name] = cut(p), [wantDir, wantName] = cut(t.path), you = `You typed <code>${esc(p)}</code>. `;
    if (p.toLowerCase() === t.path.toLowerCase()) return you + "The letters are right, but capital and small letters count too.";
    if (name === wantName) return you + (!wantDir ? "The name is right, but it goes in the top folder, with no folder in front. " : !dir ? "The name is right, but the folder is missing. " : "The name is right, but the folder is not. ") + t.why;
    if (dir === wantDir && dir) return you + (far(name, wantName) < 4 ? "The folder is right. Look at the file name again, letter by letter." : "The folder is right, but the file name is not. ") + (far(name, wantName) < 4 ? "" : t.why);
    if (t.path[0] === "." && p[0] !== ".") return you + (far("." + p, t.path) === 0 ? "Only the dot at the front is missing." : "The dot at the front is missing, and the letters are not right yet.") + " " + t.why;
    if (far(p, t.path) < 4) return you + "Very close. Compare it letter by letter. One wrong letter, and the tool does not find the file.";
    return you + t.why;
  }

  function guide() {
    if (won || hold) return;
    const i = step(), t = TASKS[i];
    if (i !== at) { at = i; asked = 0; Q.unspot(); $("#path").value = $("#msg").value = ""; $("#nameNote").innerHTML = ""; if (t.kind === "name" || t.kind === "commit") open = null; if (t.kind === "rules") open = ".gitignore"; if (t.kind === "code") { open = FEAT; $("#out").hidden = true; } screen(); }
    Q.mission({ count: `Task ${i + 1} of ${TASKS.length}`, title: t.title, how: t.how + (t.kind === "clone" ? '<br><button class="btn go" id="clone" style="margin-top:8px">Clone it on Nour’s laptop</button>' : ""), hint: t.kind === "clone" ? null : () => { asked++; hint(t); }, at: i, of: TASKS.length, target: target(t) });
    if ($("#clone")) $("#clone").onclick = clone;
  }
  const untick = (t) => t.files.find((p) => !["staged", "committed"].includes(stateOf(p)));
  const target = (t) => ({ name: "#path", rules: "#editor", code: "#testBtn", clone: "#clone" })[t.kind] || (untick(t) ? `[data-s="${untick(t)}"]` : $("#msg").value.trim() ? "#commitBtn" : "#msg");

  // the middle card: a file that needs a name, or the open file
  function screen() {
    const t = TASKS[at], naming = t.kind === "name" && !open, ed = $("#editor");
    $("#nameForm").hidden = t.kind !== "name";
    $("#edName").textContent = t.kind === "clone" && !open ? "Everything is committed. But does it work for somebody else?" : naming ? (t.text ? "What is in it" : "") : open || "";
    ed.hidden = naming ? !t.text : !open; ed.value = naming ? t.text : repo.work.get(open) || "";
    ed.readOnly = !(open && ((t.kind === "rules" && open === ".gitignore") || (t.kind === "code" && open === FEAT)));
    ed.classList.toggle("locked", ed.readOnly); ed.rows = t.kind === "rules" ? 5 : 15; ed.paint();
    $("#live").innerHTML = t.kind === "rules" && open === ".gitignore" ? Q.checks(rules()) : "";
    $("#testBtn").hidden = !(t.kind === "code" && open === FEAT);
    if (t.kind !== "code") $("#out").hidden = true;
    $("#model").hidden = !(t.kind === "commit" && t.files.includes(FEAT));
    const first = naming ? $("#path") : !ed.readOnly && !ed.hidden ? ed : null;
    if (first && !document.querySelector("dialog[open]")) first.focus({ preventScroll: true });
  }

  const WHY = { ".gitignore": "Git skips everything listed here. That is why the key and the data stay on your laptop.", "pyproject.toml": "pip reads this file in the top folder. It makes the project installable.", [FEAT]: "The path is the import: src/prodml/features.py becomes prodml.features.", [TEST]: "pytest finds it because the name starts with test_.", [CI]: "GitHub only looks in .github/workflows/. It runs your tests on every push.", "README.md": "GitHub shows this file on the front page of the repo.", ".env": "A secret key. It must never be in a commit.", [PARQUET]: "48 MB of data. Git would keep it forever." };
  const NAMES = { untracked: "new", ignored: "hidden", staged: "ticked", committed: "saved", modified: "changed" }, LOOK = { ignored: "hidden", staged: "ready", committed: "saved" };
  const STATE = { new: "Git sees this file, but does not have it.", hidden: "Listed in .gitignore, so git skips it.", ticked: "It goes into the next commit.", saved: "It is in your last commit.", changed: "You changed it after the last commit." };
  function draw() {
    if (won) return;
    guide();
    const st = repo.status(), t = TASKS[at], ticking = t.kind === "commit";
    $("#files").innerHTML = Q.tree("ride-time/", st.map((s) => s.path), {
      root: (n) => `<div class="rowx">${Q.folderIcon("var(--c3)")}<b>${n}</b></div>`, dir: (p, n) => `<div class="rowx">${Q.folderIcon()}<span>${n}</span></div>`,
      leaf: (p, name) => { const s = st.find((x) => x.path === p).state;
        return `<li class="${p === landed ? "new" : ""}"><div class="rowx ${p === open ? "open" : ""}">${ticking && t.files.includes(p) ? `<input type="checkbox" data-s="${esc(p)}" ${s === "staged" || s === "committed" ? "checked" : ""} ${s === "committed" ? "disabled" : ""} aria-label="Tick ${esc(p)}">` : ""}${Q.fileIcon(p)}<button class="name" data-o="${esc(p)}" data-tip="${esc(WHY[p] || "")}">${esc(name)}</button><span class="state ${LOOK[s] || ""}" data-tip="${STATE[NAMES[s]]}">${NAMES[s]}</span></div></li>`; }
    });
    landed = null;
    $("#files").querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { Q.unspot(); open = open === b.dataset.o && t.kind === "name" ? null : b.dataset.o; screen(); draw(); }));
    $("#files").querySelectorAll("[data-s]").forEach((b) => (b.onchange = () => { Q.unspot(); if (b.checked) { repo.add(b.dataset.s); cmd(`git add ${b.dataset.s}`); } else { repo.unstage(b.dataset.s); cmd(`git restore --staged ${b.dataset.s}`); } draw(); }));
    $("#commitBox").hidden = !ticking;
    town.show(st.map((s) => ({ path: s.path, plot: plot(s.path), state: s.state })));
    guide(); // the glow may belong to a row that was just drawn
  }

  $("#nameForm").onsubmit = (e) => {
    e.preventDefault(); Q.unspot();
    const t = TASKS[at], p = $("#path").value.trim().replace(/\\/g, "/").replace(/^\.\//, "");
    if (!p) { $("#nameNote").innerHTML = '<div class="box note"><p>Type the name first.</p></div>'; return $("#path").focus(); }
    if (p !== t.path) { return wrong("#path", trouble(p, t), t.path); }
    repo.write(p, t.text); landed = p; $("#nameNote").innerHTML = ""; right(`[data-o="${p}"]`, t.yes, { side: true });
  };
  $("#editor").oninput = (e) => {
    const t = TASKS[at]; if (e.target.readOnly) return;
    repo.write(open, e.target.value);
    if (t.kind === "rules") { $("#live").innerHTML = Q.checks(rules()); if (rules().every((c) => c.ok)) { repo.write(open, e.target.value.replace(/\s*$/, "\n")); right("#editor", t.yes); } }
  };
  $("#editor").onkeydown = (e) => { // Tab writes four spaces; Shift+Tab still leaves the box
    if (e.key === "Tab" && !e.shiftKey && !e.target.readOnly) { e.preventDefault(); const t = e.target; t.setRangeText("    ", t.selectionStart, t.selectionEnd, "end"); t.dispatchEvent(new Event("input")); }
  };
  $("#msg").oninput = () => guide();
  $("#msg").onkeydown = (e) => { if (e.key === "Enter") $("#commitBtn").click(); };
  $("#commitBtn").onclick = () => {
    Q.unspot();
    const t = TASKS[at], m = $("#msg").value.trim(), words = new Set(m.toLowerCase().match(/[\p{L}\d.]{2,}/gu) || []), tell = (at, h) => Q.verdict(false, at, h, { title: "Not complete yet" });
    if (untick(t)) return tell(`[data-s="${untick(t)}"]`, `<code>${untick(t)}</code> is not ticked. Without it, this commit is not complete.`);
    if (!m) return tell("#msg", "Write a message first. What did you add, and why?");
    if (words.size < 3) return wrong("#msg", "That is too short. Use at least three different words, so that you still understand it in three months.", "message");
    if (!t.about.test(m)) return wrong("#msg", `“${esc(m)}” does not say what is in this commit. Name the thing you saved. Point at the ticked files to see what they do.`, "message");
    repo.commit(m, Q.me()); cmd(`git commit -m "${m}"`); right("#log .now", t.yes);
  };
  $("#testBtn").onclick = async (e) => {
    if (busy) return; busy = true; Q.unspot(); e.target.disabled = true; $("#out").hidden = false; const now = repo.work.get(FEAT);
    const r = await Q.runTests({ ...Object.fromEntries(repo.work), "tests/test_another_trip.py": EXTRA }, $("#out"));
    busy = false; e.target.disabled = false; lastRun = r.broken ? null : Object.assign(r, { now });
    if (r.broken || now !== repo.work.get(FEAT)) return;
    if (!r.pass) return markCode(true); // the red run marks its own mistake
    green = now;
    $("#model").innerHTML = `<p><b>Green. Compare it with one good answer.</b> Point at the marked parts to see why they are there.</p><pre class="code wrap vs" style="margin-top:4px">${Q.explain(F.features.slice(F.features.indexOf("def ")).trim(), [["<= 0", "Checks first, so bad trips never reach the model. <= also catches 0, and a plain < would not."], ["raise ValueError", "Stops with a clear message. A wrong number that goes on quietly is much harder to find."], ["f\"", "An f-string: the parts in curly brackets are replaced by their values."], ["_", "The model was trained on names like 74_41. The order and the underscore must be the same."], ["float(", "Makes sure it is a number, even when the raw data has the text \"2.5\"."]])}</pre>`;
    right("#out", "All tests pass. It also works for a trip that you have never seen, because your function reads the values from <code>trip</code> and does not repeat the ones in the tests.");
  };

  // the hint marks the place. The second one says it plainly.
  function hint(t) {
    if (t.kind === "name") return Q.spot("#path", asked < 2 ? t.clue + " Ask again to see the exact name." : `Type exactly: <code>${t.path}</code>`);
    if (t.kind === "rules") { if (open !== ".gitignore") { open = ".gitignore"; screen(); } return Q.spot("#live li.no", !Q.ignoredBy(lines().join("\n"), ".env") ? "Start with this one. Type <code>.env</code> on the first line, with the dot." : "Type <code>data/raw/*.parquet</code> on its own line, and remove anything else.", { up: true }); }
    if (t.kind === "code") return markCode();
    const at = target(t);
    Q.spot(at, at === "#msg" ? `Say what you added and why. For example: <code>${t.example}</code>` : at === "#commitBtn" ? "Your message is there. This button saves the ticked files." : "Tick this box. Then the file goes into the next commit.");
  }
  const STEPS = [
    [/test_joins/, "# 1.", "This step is not done. <code>PU_DO</code> needs the two zones with an underscore between them.", 'f"{trip[\'PULocationID\']}_{trip[\'DOLocationID\']}"'],
    [/test_keeps/, "# 2.", "This step is not done. The returned dictionary has no correct <code>trip_distance</code>.", '"trip_distance": float(trip["trip_distance"])'],
    [/test_rejects/, "# 3.", "This step is not done. A trip with distance 0 must not get through. Check it first, before you return anything.", 'if trip["trip_distance"] <= 0:<br>&nbsp;&nbsp;&nbsp;&nbsp;raise ValueError("no distance")'],
    [/another_trip/, "return", "It works for the trip in the tests, but not for another one. Do not write the values by hand. Take them from <code>trip</code>.", 'f"{trip[\'PULocationID\']}_{trip[\'DOLocationID\']}"']
  ];
  function markCode(auto) {
    const note = (at, html, title) => auto ? Q.verdict(false, at, html, { title, then: () => $("#editor").focus() }) : Q.spot(at, html, { title });
    if (open !== FEAT) { open = FEAT; screen(); }
    if (!lastRun || lastRun.now !== repo.work.get(FEAT)) return Q.spot("#testBtn", "Run the tests first. Then I can mark the line that is not right yet.");
    const text = repo.work.get(FEAT), bad = lastRun.out.match(/features\.py", line (\d+)/);
    if (bad) { const l = (text.split("\n")[bad[1] - 1] || "").trim(); if (l) Q.reveal("#editor", l); return note(l ? Q.lineIn("#editor", l) : "#editor", "Python cannot read this line, so nothing runs. Check brackets, quotes, the colon, and the spaces at the front.", "Python stops here"); }
    const s = STEPS.find(([re]) => lastRun.tests.some((x) => !x.ok && re.test(x.name)));
    if (!s) return note("#out", "Read the last red line. It names the problem.");
    const line = [s[1], "return", "def make_features"].find((x) => text.includes(x));
    if (!line) return note("#editor", "The function <code>make_features</code> is gone. The tests need it.");
    Q.reveal("#editor", line);
    note(Q.lineIn("#editor", line), s[2] + (auto ? " Press <b>Hint</b> twice if you want to see the code." : asked > 1 ? `<br>One way to write it:<br><code>${s[3]}</code>` : " Ask again if you want to see the code."), auto ? "This part is not right yet" : "This part is missing");
  }

  // Nour's laptop: every line is a real check on what was committed
  async function clone() {
    $("#clone").disabled = true; Q.unspot(); cmd("git clone <your repo>");
    $("#work").innerHTML = '<h2>On Nour’s laptop</h2><div id="found"></div><pre class="code" id="cout"></pre>';
    const head = repo.filesAt(repo.head), r = await Q.runTests(head, $("#cout"));
    if (r.broken) { $("#clone").disabled = false; return; }
    const past = repo.log().map((c) => repo.filesAt(c.sha)), clean = !past.some((f) => ".env" in f || PARQUET in f);
    const list = [
      { ok: r.install, text: "pip can install it." }, { ok: r.pass, text: `All ${r.tests.length} tests pass.` }, { ok: head[CI] === F.ci, text: "GitHub finds the robot, so every push gets tested." },
      { ok: "README.md" in head, text: "A visitor sees a front page." }, { ok: clean, text: "The key and the data never left your laptop." }, { ok: past.length >= 3, text: `${past.length} commits tell the story of the build.` }
    ];
    $("#found").innerHTML = Q.checks(list);
    if (!list.every((c) => c.ok)) { $("#clone").disabled = false; return; }
    won = true;
    Q.mission({ count: "Done", title: "It works on Nour’s laptop", how: `<button class="btn go" id="end" style="margin-top:8px">See your repo</button>`, at: TASKS.length, of: TASKS.length, target: "#end" });
    $("#end").onclick = end;
  }
  function end() {
    Q.finish({
      level: 3, repo, trust: trust.v, repoName: "repo-quest-build", description: "An installable, tested Python package, built from an empty folder",
      lessons: ["“Works on my laptop” and “works from a clean clone” are two different claims. Only the second one helps your team.", "Git tracks files, not folders. The path you type is the structure.", ...[...learned].map((m) => told[m])],
      question: "Which mistake in your own project would only show up on somebody else’s laptop?",
      next: { href: "../level-4-repair/index.html", label: "Level 4: repair a broken one" }
    });
  }

  Q.header(3, Q.slides);
  trust = new Q.Trust($("#trust"), 3);
  town = new Q.City($("#stage"), PLACES, null, "62 14 576 356", 17);
  Q.editor($("#editor"), () => open || (TASKS[at] || {}).path || "a.py");
  Q.gitlog($("#log"), log); Q.sides(); draw();
  Q.cover(3, Q.slides, () => screen());
  window.__game = { repo, trust, TASKS, FEAT };
})();
