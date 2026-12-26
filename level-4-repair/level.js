/* LEVEL 4 - REPAIR.  Bloom: analyse and evaluate.  Core dynamic: solution.
   Three alerts, and each one needs a different fix. Every alert has the same rhythm: find it, explain it, fix it.
   There is one question on the screen at a time, and only the things that belong to it can be clicked. */
(function () {
  const Q = Quest, $ = Q.$, F = Q.files, esc = Q.esc, COST = 5;
  const PARQUET = "data/raw/green_tripdata_2023-01.parquet", DATA = "src/prodml/data.py";
  const salma = { name: "Salma", email: "salma@example.com" }, nour = { name: "Nour", email: "nour@example.com" }, karim = { name: "Karim", email: "karim@example.com" };
  const repo = new Q.Repo(), flags = {}, told = {}, drawn = new Set(), ids = {}, log = [];
  let alert = 0, part = 0, trust, asked = 0, busy = false, proof = false, look = null;

  const early = F.features.replace(/    if trip.*\n.*\n/, "");
  const earlyTests = F.tests.replace("import pytest\n\n", "").replace(/\n\n@pytest[\s\S]*$/, "");
  const fast = F.features.replace('    if trip["trip_distance"] <= 0:\n        raise ValueError("trip_distance must be above 0")\n    return {\n        "PU_DO": f"{trip[\'PULocationID\']}_{trip[\'DOLocationID\']}",\n        "trip_distance": float(trip["trip_distance"]),\n    }',
    '    distance = float(trip["trip_distance"])\n    if distance < 0:\n        raise ValueError("trip_distance must be above 0")\n    return {"PU_DO": f"{trip[\'PULocationID\']}_{trip[\'DOLocationID\']}", "trip_distance": distance}');
  const loader = `"""Read raw trips from a CSV file."""

import csv


def load_trips(path) -> list[dict]:
    with open(path, newline="") as f:
        return [
            {
                "PULocationID": int(row["PULocationID"]),
                "DOLocationID": int(row["DOLocationID"]),
                "trip_distance": float(row["trip_distance"]),
            }
            for row in csv.DictReader(f)
        ]
`;
  const loaderTest = `from prodml.data import load_trips


def test_reads_numbers_not_text(tmp_path):
    csv = tmp_path / "trips.csv"
    csv.write_text("PULocationID,DOLocationID,trip_distance\\n74,41,2.5\\n")
    assert load_trips(csv) == [{"PULocationID": 74, "DOLocationID": 41, "trip_distance": 2.5}]
`;
  const demo = `"""Small demo for the Thursday meeting."""

import os

from prodml.predict import predict_one


def demo() -> str:
    if not os.environ.get("MAPS_KEY"):
        return "Set MAPS_KEY first. See the README."
    minutes = predict_one({"PULocationID": 74, "DOLocationID": 41, "trip_distance": 2.5})
    return f"{minutes:.0f} minutes"
`;
  const put = (files, msg, who, day) => { for (const [p, t] of Object.entries(files)) { repo.write(p, t); repo.add(p); } return repo.commit(msg, who, `2026-12-${day}:00Z`); };

  // ---- the history the player inherits
  put({ "pyproject.toml": F.pyproject, "src/prodml/__init__.py": F.init, ".gitignore": "__pycache__/\n.venv/\n" }, "Set up the prodml package", salma, "01T09:00");
  put({ "src/prodml/features.py": early, "tests/test_features.py": earlyTests }, "Add pickup-dropoff and distance features", salma, "02T10:30");
  put({ ".github/workflows/ci.yml": F.ci }, "Run the tests on every push", nour, "03T12:00");
  ids.reject = put({ "src/prodml/features.py": F.features, "tests/test_features.py": F.tests }, "Reject trips with no distance", nour, "06T09:15");
  ids.ignore = put({ ".gitignore": "__pycache__/\n.venv/\ndata*\n" }, "Keep raw data out of git", salma, "07T15:40");
  ids.bug = put({ "src/prodml/features.py": fast }, "Tidy up the feature code, no change in behaviour", karim, "08T11:05");
  put({ "src/prodml/predict.py": F.predict }, "Predict ride time from the features", salma, "09T13:20");
  put({ "README.md": F.readme("\nThe history holds three repaired incidents on purpose.\nSalma, Nour and Karim are characters in the game.\n") }, "Explain how to install and test", nour, "10T10:00");
  repo.write(PARQUET, "PAR1 (48 MB of trips)\n");

  const short = (sha) => sha.slice(0, 7), history = () => repo.log().reverse(), tree = () => repo.filesAt(repo.head);
  const cmd = (...l) => { log.push(l); Q.gitlog($("#log"), log); };
  // what to study after a mistake: one line for every step of every alert
  const STUDY = [
    [["Searching with tests", "Test in the middle, and half of the commits drop out each time."],
      ["Reading a change", "Lines with − were removed, lines with + are new. Compare them in pairs."],
      ["<code>git revert</code> and <code>git reset</code>", "Revert undoes one old commit with a new one. Reset --hard throws commits away."]],
    [["Imports and folders", "<code>prodml.data</code> is the file <code>data.py</code> in the folder <code>prodml</code>."],
      ["The star in <code>.gitignore</code>", "<code>data*</code> matches every name that starts with data, in every folder."],
      ["Narrow ignore rules", "<code>/data/</code> means only the folder data at the top. A good rule hides one thing."]],
    [["Secrets in a repo", "A key lives in <code>.env</code>, and <code>.env</code> never goes into git."],
      ["What to do after a leak", "Cancel the key first. Old commits keep it forever, so cleaning up is not enough."],
      ["<code>git rm --cached</code>", "Takes a file out of git and leaves it on the laptop."],
      ["Ignoring <code>.env</code>", "One line in <code>.gitignore</code> stops the next <code>git add .</code> from taking it."]]
  ];
  const wrong = (el, html) => { trust.lose(COST, STUDY[alert][part]); el.classList.add("shake"); el.onanimationend = () => el.classList.remove("shake"); Q.verdict(false, el, html, { cost: COST }); };
  const right = (el, html, then = next) => Q.verdict(true, el, html, { then: () => then() });
  const pre = (html) => `<pre class="code" id="out" style="max-height:340px">${html}</pre>`;

  /* ---- the kinds of question */
  // click the line that is wrong. right: the texts that count. why: [part of a line, what to say about it]
  const lineStep = (o) => ({ ...o,
    show(el) {
      look = o.sha(); const rows = [];
      for (const c of repo.changes(look)) {
        rows.push(`<span class="file">${esc(c.path)}${c.before === null ? " (new file)" : ""}</span>`);
        const a = (c.before || "").split("\n").slice(0, -1), b = (c.after || "").split("\n").slice(0, -1);
        const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); // line diff by longest common subsequence
        for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
        const row = (k, t) => rows.push(t.trim() ? `<button class="dl ${k}" data-l="${esc(t.trim())}">${k === "ok" ? "+" : "−"} ${esc(t)}</button>` : `<span class="same"> </span>`);
        for (let i = 0, j = 0; i < a.length || j < b.length; ) {
          if (i < a.length && j < b.length && a[i] === b[j]) { rows.push(`<span class="same">  ${esc(a[i])}</span>`); i++; j++; }
          else if (i < a.length && (j >= b.length || L[i + 1][j] >= L[i][j + 1])) row("no", a[i++]); else row("ok", b[j++]);
        }
      }
      const near = (i) => rows.slice(Math.max(0, i - 2), i + 3).some((r) => r.startsWith("<button")), slim = rows.filter((r, i) => r.includes('class="file"') || near(i));
      if (!seen.has(look)) { seen.add(look); cmd(`git show ${short(look)}`); }
      el.innerHTML = `<p class="small muted">What the commit “${esc(repo.read(look).title)}” changed. <b class="ok">+ is new</b>, <b class="no">− was removed</b>.</p><div class="code diff" id="out">${slim.join("")}</div>`;
      el.querySelectorAll("[data-l]").forEach((b) => (b.onclick = () => o.right.some((r) => b.dataset.l === r) ? right(b, o.good) : wrong(b, (o.why.find(([t]) => b.dataset.l.includes(t)) || [0, o.other])[1])));
    },
    hint() { Q.spot(`[data-l="${CSS.escape(o.right[0])}"]`, o.clue); }
  });
  const seen = new Set();
  // choose what to do. options: [html, null when right or the reason why not]
  const pickStep = (o) => ({ ...o,
    show(el) {
      const opts = o.options().map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      el.innerHTML = `<div class="answers">${opts.map(([c, t, why]) => `<button class="answer" ${why ? "" : "data-right"}>${c ? `<code>${Q.cmd(c)}</code>` : ""}<span>${t}</span></button>`).join("")}</div><div id="run"></div>`;
      el.querySelectorAll(".answer").forEach((b, i) => (b.onclick = () => { if (busy || b.disabled) return; if (opts[i][2]) { b.disabled = true; return wrong(b, opts[i][2]); } right(b, o.yes, o.act); }));
    },
    hint() { const left = [...document.querySelectorAll(".answer:not([data-right]):not(:disabled)")]; if (asked < 2 && left.length > 1) { left[0].disabled = true; return Q.spot(left[0], "One wrong answer is gone. Point at a command to read what it does."); } Q.spot("[data-right]", o.clue); }
  });
  // type an ignore rule and watch what it does
  const ruleStep = (o) => ({ ...o,
    show(el) {
      el.innerHTML = `<form id="ruleForm"><label for="rule" style="margin-top:0">${o.label}</label><div class="row" style="flex-wrap:nowrap"><input id="rule" type="text" value="${o.start}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn go" style="flex:none">Save and commit</button></div></form><div id="live" aria-live="polite" style="margin-top:14px"></div><div id="run"></div>`;
      const report = () => Q.ruleReport(o.rules($("#rule").value.trim()), o.test), live = () => ($("#live").innerHTML = Q.checks(report()));
      live(); $("#rule").oninput = live; $("#rule").focus({ preventScroll: true });
      $("#ruleForm").onsubmit = (e) => { e.preventDefault(); if (busy) return; const bad = report().find((c) => !c.ok); bad ? wrong($("#rule"), bad.text) : right($("#rule"), o.yes, () => o.act($("#rule").value.trim())); };
    },
    hint() { Q.spot("#rule", o.clue); }
  });

  // a fix is only a fix when the tests agree
  async function prove(good) {
    busy = proof = true; Q.unspot(); look = repo.head; history_(); $("#work").innerHTML = `<h2>Your fix is the new block on the right. Testing it…</h2>${pre("")}`;
    const r = await Q.runTests(tree(), $("#out")); busy = false;
    if (r.broken) { $("#work").insertAdjacentHTML("beforeend", '<button class="btn go" id="retry" style="margin-top:12px">Try again</button>'); $("#retry").onclick = () => prove(good); return; }
    flags[repo.head] = r.pass ? "pass" : "fail"; told[repo.head] = "Your fix."; closed(good);
  }

  const KEEP = [".gitignore", "README.md", "pyproject.toml", "src/prodml/features.py", "tests/test_data.py"];
  const gi = () => repo.work.get(".gitignore");
  const saveRules = (text, msg) => { repo.write(".gitignore", text); repo.addAll(); repo.commit(msg, Q.me()); cmd("git add .", `git commit -m "${msg}"`); };

  // ---- three alerts
  const ALERTS = [
    { who: "The robot", text: "The tests are red. They were green a week ago, so one of these commits broke them.", begin() { flags[repo.head] = "fail"; },
      learned: "One commit broke the behaviour. Testing old commits finds it, and git revert undoes only that one.",
      parts: [
        { name: "Find the commit", title: "Which commit broke it?", blocks: true,
          how: () => { const [g, b] = range(); if (b - g === 1) return "Green on the left, red on the right. You found the border."; return `Click a block to test it. Green works, red is broken. You look for the place where <b>green turns red</b>. ${b - g - 1 === 1 ? "One block is" : `${b - g - 1} blocks are`} left.`; },
          show(el) { look = null; el.innerHTML = pre("Click a block above. The result of its tests appears here."); },
          hint() { const [g, b] = range(), c = history()[Math.floor((g + b) / 2)]; Q.spot(`#hist [data-c="${c.sha}"]`, "Test one in the middle of what is left. Then half of the blocks drop out, whatever the result is."); } },
        lineStep({ name: "Explain it", title: "Which line is the mistake?", how: () => "This commit says “no change in behaviour”. That is not true. Compare the old lines with the new ones and click the line that is wrong.",
          sha: () => ids.bug, right: ["if distance < 0:", 'if trip["trip_distance"] <= 0:'], good: "<code>&lt;= 0</code> became <code>&lt; 0</code>, so a trip with distance 0 gets through. One missing sign, and no error message.",
          why: [["raise", "This line is the same error as before."], ["distance = float", "Same number as before. It only got a name."], ["PU_DO", "Same value as before, only written on one line."], ["trip_distance", "Same value as before."], ["return", "It still returns the same two things."]], other: "This line gives the same result as before.",
          clue: "The old line had <code>&lt;= 0</code>. What happens now to a trip with distance exactly 0?" }),
        pickStep({ name: "Fix it", title: "How do you undo it?", how: () => "Two good commits came after the bad one, and other people already have them. Point at a command to see what it does.",
          options: () => [
            [`git revert --no-edit ${short(ids.bug)}`, "Undo only the broken commit"],
            [`git reset --hard ${short(ids.ignore)}`, "Go back to the last green commit", "This also throws away the two good commits after it: the prediction and the README."],
            ["git rm tests/test_features.py", "Remove the test that is red", "Then the robot is green, but the bug is still there, and nobody will see it."]],
          clue: "This one undoes the bad commit and keeps everything else.", yes: "It adds a new commit that undoes only the bad one. The two good commits stay, and nobody’s copy breaks.",
          act() { cmd(`git revert --no-edit ${short(ids.bug)}`); repo.revert(ids.bug, Q.me()); told[ids.bug] = "The bug: <= 0 became < 0, so a trip with distance 0 got through."; prove(); } })
      ] },
    { who: "The robot", text: "Red again, right after Karim’s push. Karim says: “It works on my laptop.” You are looking at his laptop now.",
      begin() { repo.write(DATA, loader); ids.loader = put({ "tests/test_data.py": loaderTest }, "Load trips from a CSV file", karim, "11T16:45"); flags[ids.loader] = "fail"; },
      learned: "Karim’s code was right. A rule that was too wide hid one file from git. Reverting would have thrown away good work.",
      parts: [
        { name: "Find the file", title: "Which file can Python not find?", how: () => "Read the red lines. Then click the missing file on Karim’s laptop. He has it, but the repo does not.",
          show(el) {
            look = ids.loader;
            el.innerHTML = `<div class="low">${pre("")}</div><h3 style="margin-top:14px">Karim’s laptop</h3><div id="laptop"></div>`;
            $("#laptop").innerHTML = Q.tree("ride-time/", [...repo.work.keys()], { root: (n) => `<div class="rowx">${Q.folderIcon("var(--c3)")}<b>${n}</b></div>`, dir: (p, n) => `<div class="rowx">${Q.folderIcon()}<span>${n}</span></div>`, leaf: (p, n) => `<li><button class="rowx drop" data-f="${esc(p)}">${Q.fileIcon(p)}<span>${esc(n)}</span></button></li>` });
            $("#laptop").querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => { const p = b.dataset.f; if (busy) return; p === DATA ? right(b, "<code>prodml.data</code> is the file <code>src/prodml/data.py</code>. Karim has it, and git never took it.") : wrong(b, p === "tests/test_data.py" ? "This is the test that asks for the missing file. Look at what it imports." : p === PARQUET ? "This is data. Python is looking for code." : "The repo has this one. Look for the name after “No module named”."); }));
            busy = true; cmd(`git checkout ${short(ids.loader)}`); Q.runTests(tree(), $("#out")).then((r) => { busy = false; Q.reveal("#out", "No module named"); if (r.broken) $("#out").insertAdjacentText("beforeend", "\nPython looks for: prodml.data"); });
          },
          hint() { const t = "No module named 'prodml.data'"; if (asked < 2 && $("#out").textContent.includes(t)) { Q.reveal("#out", t); return Q.spot(Q.textIn("#out", t), "A dot in an import is a folder. So <code>prodml.data</code> is the file <code>data.py</code> in the folder <code>prodml</code>."); } Q.spot(`[data-f="${DATA}"]`, "This is the file that Python asks for."); } },
        { name: "Explain it", title: "Which rule hides it?", how: () => "Git skips <code>src/prodml/data.py</code> because of one rule in <code>.gitignore</code>. Click that rule.",
          show(el) {
            cmd("git status --ignored");
            el.innerHTML = `${pre(`<span class="k">$ ${Q.cmd("git status --ignored")}</span>\nignored    ${PARQUET}\nignored    ${DATA}`)}<h3 style="margin-top:16px">.gitignore</h3><div class="answers">${gi().trim().split("\n").map((r) => `<button class="answer" data-r="${esc(r)}"><code>${esc(r)}</code></button>`).join("")}</div>`;
            el.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => b.dataset.r === "data*" ? right(b, "<code>data*</code> means every name that starts with “data”, in every folder. It was meant for the data folder, and it also caught <code>data.py</code>.") : wrong(b, "This hides only a folder with exactly this name.")));
          },
          hint() { Q.spot('[data-r="data*"]', "The star stands for anything. Which names start with “data”?"); } },
        ruleStep({ name: "Fix it", title: "Write a better rule", how: () => "The big data file must stay hidden, and <code>data.py</code> must be visible. Change the rule until all checks are green, then save it.",
          label: "Instead of data*", start: "data*", rules: (r) => gi().replace(/^data\*$/m, r), test: { hide: [[PARQUET, "The 48 MB data file"]], keep: [DATA, ...KEEP] },
          clue: "Type <code>/data/</code>. The first slash means: only in the top folder. The last slash means: only a folder.", yes: "The data stays hidden, and git can see <code>data.py</code> again. A good rule hides one thing and nothing else.",
          act(r) { saveRules(gi().replace(/^data\*$/m, r), "Ignore only the data folder"); told[ids.ignore] = "The rule data* came in here. It also hid data.py."; told[ids.loader] = "The code was right. One file was missing, because git ignored it."; prove(); } })
      ] },
    { who: "Nour", text: "All tests are green. But the maps company called: a stranger is using our key. The demo is on Thursday, so it has to stay.",
      begin() { repo.write(".env", "MAPS_KEY=felucca-demo-key-3\n"); ids.leak = put({ ".env": repo.work.get(".env"), "src/prodml/demo.py": demo }, "Make the Thursday demo start without setup", karim, "12T18:30"); flags[ids.leak] = "pass"; },
      learned: "No commit can take a secret back, because the history keeps the old one. Cancel the key first, then clean up. Green tests say nothing about secrets.",
      parts: [
        lineStep({ name: "Find the leak", title: "Where is the key?", how: () => "Karim’s last commit gave it away. Click the line that a stranger can use.",
          sha: () => ids.leak, right: ["MAPS_KEY=felucca-demo-key-3"], good: "The file <code>.env</code> with the real key is in the repo. Everybody who can read the repo has it.",
          why: [["os.environ", "This line only asks the laptop for a key. The key itself is not here."], ["Set MAPS_KEY", "This is the name of the key, not the key."]], other: "There is no key in this line.", clue: "This is a real key, with its value, in a file that everybody gets." }),
        pickStep({ name: "Stop it", title: "What do you do first?", how: () => "A stranger has the key right now. Which step really stops him?",
          options: () => [
            ["", "Cancel the key at the maps company and get a new one"],
            ["git rm .env", "Delete the file in a new commit", "The old commit still has the file. Anyone can open it and read the key, and the key still works."],
            [`git revert --no-edit ${short(ids.leak)}`, "Undo Karim’s commit", "The demo is gone, and the old commit still shows the key. The key still works."]],
          clue: "Old commits keep the key forever. So make it worthless.", yes: "A dead key is worthless, no matter who still has it. The new one is in <code>.env</code> on this laptop. Everything else can wait.",
          act() { repo.write(".env", "MAPS_KEY=felucca-demo-key-4\n"); next(); } }),
        pickStep({ name: "Take it out", title: "Get .env out of git", how: () => "The demo needs <code>.env</code> on this laptop. Git must not have it. Which command does both?",
          options: () => [
            ["git rm --cached .env", "Out of git, still on the laptop"],
            ["rm .env", "Delete it from the laptop", "Then the demo has no key on Thursday."],
            ["git add .env", "Put it into the next commit", "This saves the new key in the history, and it is stolen again."]],
          clue: "“Cached” means the copy that git has. Only that one goes away.", yes: "<code>--cached</code> removes only the copy that git has. The file stays on the laptop, so the demo still works on Thursday.",
          act() { repo.untrack(".env"); repo.commit("Stop tracking .env", Q.me()); cmd("git rm --cached .env", 'git commit -m "Stop tracking .env"'); flags[repo.head] = "pass"; told[repo.head] = "Takes .env out of git. It stays on the laptop."; next(); } }),
        ruleStep({ name: "Lock the door", title: "Make sure it never comes back", how: () => "The next <code>git add .</code> would take it again. Add a rule for <code>.env</code> to <code>.gitignore</code>.",
          label: "New line in .gitignore", start: "", rules: (r) => gi() + r + "\n", test: { hide: [[".env", "The key file"]], keep: [DATA, "src/prodml/demo.py", ...KEEP] },
          clue: "Type the name of the file: <code>.env</code>, with the dot.", yes: "From now on git skips <code>.env</code>, even when somebody types <code>git add .</code>",
          act(r) { saveRules(gi() + r + "\n", "Ignore .env"); told[ids.leak] = "The leak: .env with the key. The commit is still here, but that key is dead."; prove(); } })
      ] }
  ];

  // the search in alert 1: the last green block and the first red one after it
  function range() { const f = history().map((c) => flags[c.sha]), g = Math.max(f.lastIndexOf("pass"), f.lastIndexOf("old")); return [g, f.indexOf("fail", g + 1)]; }
  async function test(sha, el) {
    if (busy) return; busy = true; Q.unspot(); look = sha; el.classList.add("testing"); cmd(`git checkout ${short(sha)}`);
    const r = await Q.runTests(repo.filesAt(sha), $("#out")); busy = false;
    if (!r.broken) flags[sha] = r.code === 5 ? "old" : r.pass ? "pass" : "fail";
    if (r.code === 5) $("#out").insertAdjacentHTML("beforeend", '\n<span class="c">This commit is older than the first test, so it cannot be the one.</span>');
    const [g, b] = range(); draw();
    if (!r.broken && b - g === 1) return right($(`#hist [data-c="${history()[b].sha}"]`), "The block before it is green, and this one is red. So this change broke it. Testing in the middle each time is what <code>git bisect</code> does.");
    if (flags[sha] === "pass" || flags[sha] === "fail") $("#out").insertAdjacentHTML("beforeend", `\n<span class="c">${flags[sha] === "pass" ? "Green: up to here everything works. The mistake is further right." : "Red: the mistake is here or further left."}</span>`);
  }

  function history_() {
    const list = history(), p = ALERTS[alert].parts[part], hunt = p && p.blocks && !busy, [g, b] = range(), found = b - g === 1;
    $("#hist").classList.toggle("mini", !!p && !p.blocks && !proof);
    $("#hist").innerHTML = list.map((c, i) => { const out = hunt && !found && (i <= g || i >= b);
      return `<button class="block ${drawn.size && !drawn.has(c.sha) ? "fresh" : ""} ${hunt && !out && !found ? "hunt" : ""} ${out ? "out" : ""}" data-c="${c.sha}" data-tip="${esc(told[c.sha] || (hunt && !out ? "Click to test this commit." : c.title))}" aria-pressed="${c.sha === look}" ${hunt && !out && !found ? "" : 'aria-disabled="true"'}>${Q.block(flags[c.sha])}<b>${esc(c.title)}</b><small>${esc(c.author.name)}, ${+c.author.date.slice(8, 10)} Dec</small></button>`; }).join("");
    list.forEach((c) => drawn.add(c.sha));
    $("#hist").querySelectorAll(".hunt").forEach((e) => (e.onclick = () => test(e.dataset.c, e)));
    const on = $(`#hist [data-c="${look || repo.head}"]`), h = $("#hist"); if (on) h.scrollLeft = Math.max(0, on.offsetLeft - h.clientWidth / 2);
  }
  // the bar, the blocks and the story card. The question card is drawn by the step itself.
  function draw() {
    const a = ALERTS[alert], p = a.parts[part], done = part >= a.parts.length;
    history_();
    $("#story").innerHTML = `<h2>${a.who === "Nour" ? "Nour writes" : "The robot reports"}</h2><p>${a.text}</p><ol class="steps">${a.parts.map((x, i) => `<li class="${i < part ? "on" : i === part ? "now" : ""}">${x.name}</li>`).join("")}</ol>`;
    if (done) return;
    Q.mission({ count: `Alert ${alert + 1} of 3, step ${part + 1} of ${a.parts.length}`, title: p.title, how: p.how(), hint: () => { if (busy) return; asked++; p.hint(); }, at: ALERTS.slice(0, alert).reduce((n, x) => n + x.parts.length, 0) + part, of: ALERTS.reduce((n, x) => n + x.parts.length, 0) });
  }
  function ask() {
    asked = 0; proof = false; const w = $("#work"); w.innerHTML = '<div id="q"></div>';
    ALERTS[alert].parts[part].show($("#q")); draw();
  }
  function next() { Q.unspot(); part++; ask(); }
  function closed() {
    const a = ALERTS[alert], last = alert === ALERTS.length - 1; part = a.parts.length; draw();
    const n = ALERTS.slice(0, alert + 1).reduce((k, x) => k + x.parts.length, 0), all = ALERTS.reduce((k, x) => k + x.parts.length, 0);
    Q.mission({ count: `Alert ${alert + 1} of 3 closed`, title: last ? "Everything is safe to ship" : "Fixed. The newest block is green", how: `${a.learned}<br><button class="btn go" id="${last ? "end" : "nextBtn"}" style="margin-top:8px">${last ? "See your repo" : "Next alert"}</button>`, at: n, of: all, target: last ? "#end" : "#nextBtn" });
    $("#work h2").textContent = "Tested on a fresh copy";
    if (last) $("#end").onclick = end; else $("#nextBtn").onclick = () => { alert++; part = 0; ALERTS[alert].begin(); ask(); scrollTo({ top: 0 }); };
  }
  function end() {
    Q.finish({
      level: 4, repo, trust: trust.v, repoName: "repo-quest-repair", description: "Practice repo: three incidents found and repaired, with the full history",
      lessons: ["Three alerts, three different causes. Look before you fix.", ...ALERTS.map((a) => a.learned)],
      question: "Which of the three would have fooled you at work, and what will you check first next time?"
    });
  }

  Q.header(4, Q.slides);
  trust = new Q.Trust($("#trust"), 4);
  ALERTS[0].begin(); Q.sides(); ask();
  Q.cover(4, Q.slides, () => {});
  window.__game = { repo, ids, trust, tree };
})();
