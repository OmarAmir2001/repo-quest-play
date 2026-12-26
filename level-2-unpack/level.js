/* LEVEL 2 - UNPACK.  Bloom: recognise and classify.  Core dynamic: collecting / matching.
   The pattern to discover: names that look alike belong in different places,
   and "looks like junk" is not the same as "keep it out". */
(function () {
  const Q = Quest, $ = Q.$, F = Q.files, esc = Q.esc;
  const OUT = "out";
  const PLACES = [
    { key: "src/prodml/", label: "src/prodml/", col: 0, row: 1, is: "the code itself" },
    { key: "tests/", label: "tests/", col: 1, row: 0, is: "code that checks the code" },
    { key: "", label: "top folder", col: 1, row: 1, is: "what people and tools open first" },
    { key: ".github/workflows/", label: "workflows/", col: 0, row: 0, is: "jobs GitHub runs for you" },
    { key: "notebooks/", label: "notebooks/", col: 2, row: 0, is: "experiments" },
    { key: "reports/", label: "reports/", col: 2, row: 1, is: "results, written for people" },
    { key: "data/raw/", label: "data/raw/", col: 0, row: 2, is: "small pointers to the data" },
    { key: OUT, label: "keep out of git", col: 2, row: 2, fill: "#33466b", is: "secrets, huge files, junk" }
  ];
  const nb = JSON.stringify({ cells: [{ cell_type: "markdown", metadata: {}, source: ["# Baseline\n", "The messy 'before' picture. src/prodml replaces it."] }, { cell_type: "code", execution_count: null, metadata: {}, outputs: [], source: ["trip = {'PULocationID': 74, 'DOLocationID': 41, 'trip_distance': 2.5}\n", "trip"] }], metadata: { language_info: { name: "python" } }, nbformat: 4, nbformat_minor: 5 }, null, 1).replace('"cell_type": "markdown"', '"cell_type": "markdown",\n   "id": "intro"').replace('"cell_type": "code"', '"cell_type": "code",\n   "id": "trip"') + "\n";
  const heavy = "Git keeps every version forever, so everyone who clones the repo downloads it, even after you delete it.";
  const FILES = [
    { name: "features.py", size: "1 KB", to: "src/prodml/", body: F.features, why: "It is code that other code imports, so it belongs in the package.", no: { "": "A loose file in the top folder cannot be imported as prodml.features. The tests would stop at the import line.", "tests/": "This file does the work. The tests folder is for code that checks the work." } },
    { name: "test_features.py", size: "1 KB", to: "tests/", body: F.tests, why: "It checks the code and nobody imports it, so it lives beside the package, not inside it.", no: { "src/prodml/": "Then your tests would be installed on every production server together with the model." } },
    { name: ".env", size: "64 B", to: OUT, body: "MAPS_KEY=felucca-demo-key-1\nMLFLOW_TRACKING_URI=http://localhost:5000\n", rule: ".env", why: "It holds a real key. The .gitignore line stops anyone from adding it by accident.", all: "That puts a live key in public. Bots scan GitHub for keys all day, and deleting the file later does not remove it from the history." },
    { name: ".env.example", size: "58 B", to: "", body: "MAPS_KEY=\nMLFLOW_TRACKING_URI=http://localhost:5000\n", why: "It has the names of the settings and no values. A new teammate copies it to .env and fills it in.", no: { [OUT]: "Open it again: the key is empty. Without this file, nobody knows which settings the project needs." } },
    { name: "green_tripdata_2023-01.parquet", size: "48 MB", to: OUT, body: "PAR1 … 48 MB of trips, not text …", rule: "data/raw/*.parquet", why: "Data goes to DVC storage. Git only needs a small pointer to it.", all: heavy + " 48 MB now, and February is coming." },
    { name: "green_tripdata_2023-01.parquet.dvc", size: "109 B", to: "data/raw/", body: "outs:\n- md5: 5b1f3c0e7a9d4826b3e1f7c2d8a60914\n  size: 50331648\n  hash: md5\n  path: green_tripdata_2023-01.parquet\n", why: "This is the pointer: 109 bytes that say exactly which version of the data belongs to this commit.", no: { [OUT]: "Look at the size and open it: it is not the data, it is the pointer to the data. Without it, dvc pull has nothing to fetch.", "": "The path inside it is relative, so it must sit where the data sits." } },
    { name: "README.md", size: "1 KB", to: "", body: F.readme(), why: "GitHub shows it on the front page of the repo. It is the first thing a stranger reads.", no: { "reports/": "GitHub would show an empty front page. The README has to be where visitors arrive." } },
    { name: "pyproject.toml", size: "1 KB", to: "", body: F.pyproject, why: "pip looks for it in the top folder. It turns a folder of scripts into something you can install.", no: { "src/prodml/": "Run pip install -e . in the top folder and pip answers: this is not a Python project." } },
    { name: "ci.yml", size: "1 KB", to: ".github/workflows/", body: F.ci, why: "GitHub looks for workflows in this one folder and nowhere else.", no: { "": "GitHub would ignore it without any error. You would think you have tests on every push, and you would have none.", "tests/": "GitHub would ignore it without any error. It runs the tests, but it is an instruction for GitHub." } },
    { name: "model_final_v3_REAL.pkl", size: "212 MB", to: OUT, body: "\\x80\\x04\\x95 … 212 MB of pickle, not text …", rule: "*.pkl", why: "Models are built by the code and stored in a registry. Version numbers in file names are what git and MLflow replace.", all: "GitHub refuses files above 100 MB, so your push would fail. " + heavy },
    { name: "predict.py", size: "1 KB", to: "src/prodml/", body: F.predict, why: "It imports prodml.features, so it is part of the same package.", no: { "": "It imports prodml.features, so it belongs next to it, inside the package." } },
    { name: "00-baseline.ipynb", size: "2 KB", to: "notebooks/", body: nb, why: "It is messy, and it is still worth keeping. It is the “before” picture, and your report points at it.", no: { [OUT]: "It is small, it has no secrets, and it shows where the model came from. Messy is not a reason to throw it away.", "src/prodml/": "Python cannot import a notebook. The package is for .py files." } },
    { name: "module-1.md", size: "1 KB", to: "reports/", body: "# Module 1 report\n\nBaseline: one linear model on pickup, dropoff and distance.\nNumbers go here after the first full run.\n", why: "Your lab reports live together, one per module.", no: { "": "The README is the front page. Reports are for the reader who wants to go deeper, so they get their own folder." } },
    { name: "__pycache__/", size: "12 files", to: OUT, body: "features.cpython-311.pyc\npredict.cpython-311.pyc\n…", rule: "__pycache__/", why: "Python makes this folder again on every run, and it is different on every machine.", all: "Python makes this folder by itself. In git it would change on every run and fill every pull request with noise." }
  ];
  // hint 1 marks this text in the open file; hint 2 leaves two folders: the right one and the most tempting wrong one
  const CLUE = {
    "features.py": {
      "see": "def make_features",
      "say": "It defines a function that other files import. It does work.",
      "or": ""
    },
    "test_features.py": {
      "see": "assert",
      "say": "It only checks an answer with assert. It does no work of its own.",
      "or": "src/prodml/"
    },
    ".env": {
      "see": "felucca-demo-key-1",
      "say": "A real key is written here. Who may see it?",
      "or": ""
    },
    ".env.example": {
      "see": "MAPS_KEY=",
      "say": "After the = there is nothing. So is anything here secret?",
      "or": "out"
    },
    "green_tripdata_2023-01.parquet": {
      "see": "48 MB",
      "say": "Look at the size, not at the name.",
      "or": "data/raw/"
    },
    "green_tripdata_2023-01.parquet.dvc": {
      "see": "path: green_tripdata_2023-01.parquet",
      "say": "This is only the name of the data and a fingerprint. The data itself is somewhere else.",
      "or": "out"
    },
    "README.md": {
      "see": "## Run it",
      "say": "It speaks to a visitor. Where does a visitor arrive first?",
      "or": "reports/"
    },
    "pyproject.toml": {
      "see": "[build-system]",
      "say": "pip reads this. And pip only looks in one place.",
      "or": "src/prodml/"
    },
    "ci.yml": {
      "see": "on:",
      "say": "It says when something runs, and on which machine. Whose machine is that?",
      "or": "tests/"
    },
    "model_final_v3_REAL.pkl": {
      "see": "212 MB",
      "say": "GitHub refuses single files above 100 MB. And code can make this file again.",
      "or": ""
    },
    "predict.py": {
      "see": "from prodml.features import",
      "say": "It imports from prodml. So it is part of the same family.",
      "or": ""
    },
    "00-baseline.ipynb": {
      "see": "\"nbformat\"",
      "say": "This is a notebook. Messy, small, and part of the story.",
      "or": "out"
    },
    "module-1.md": {
      "see": "# Module 1 report",
      "say": "The first line says what it is.",
      "or": ""
    },
    "__pycache__/": {
      "see": ".pyc",
      "say": "Python made these files by itself, and it will make them again.",
      "or": "src/prodml/"
    }
  };
  const GENERIC = { "src/prodml/": "This folder becomes the installed package. Only code that other code imports belongs there.", "tests/": "pytest looks here for files that start with test_. This is not one.", ".github/workflows/": "GitHub tries to run every .yml file here as a workflow. This is not one.", "notebooks/": "This is not a notebook, so nobody would look for it there.", "reports/": "Reports are written for people to read. This file has another job.", "data/raw/": "This folder is for pointers to raw data. This is something else.", "": "The top folder is the front door. Only the files that people and tools look for first should be there.", [OUT]: "Someone who clones the repo will need this one. Open it and look: is it a secret, is it huge, or can a tool make it again?" };

  const repo = new Q.Repo(), log = [];
  // features.py first as a gentle start, the rest in a new order every time
  let landed = null, left = ["features.py", ...FILES.slice(1).map((f) => [Math.random(), f.name]).sort((a, b) => a[0] - b[0]).map((x) => x[1])], cur = null, missed = new Map(), town, trust, round = 1;
  const file = (n) => FILES.find((f) => f.name === n);
  const say = (...l) => { log.push(l); Q.gitlog($("#log"), log); };

  function draw() {
    const n = FILES.length - left.length, need = Q.config.trust.pass;
    if (cur) Q.mission({ count: `File ${n + 1} of ${FILES.length}`, title: `Where does <code>${esc(cur)}</code> belong?`, how: `Read the open file, then click its folder in the tree, or drag it there. A wrong folder costs 6 trust. Keep at least ${need}.`, at: n, of: FILES.length });
    $("#tray").innerHTML = left.map((n) => `<button class="chip" data-n="${esc(n)}" aria-pressed="${n === cur}">${esc(n)}</button>`).join("") || "Empty.";
    $("#tray").querySelectorAll("button").forEach((b) => (b.onclick = () => { cur = b.dataset.n; Q.unspot(); draw(); }));
    const placed = FILES.filter((f) => !left.includes(f.name)).map((f) => ({ path: f.name, plot: f.to }));
    if (repo.work.has(".gitignore")) placed.push({ path: ".gitignore", plot: "" });
    town.show(placed); drawTree();
    const f = cur && file(cur);
    if (!f) return;
    $("#panel").innerHTML = `<div class="openfile" draggable="true" title="Drag me to a folder"><h2 class="stepname"><b>1</b> Read ${Q.fileIcon(f.name)} <span class="mono">${esc(f.name)}</span> <span class="small muted">${f.size}</span><button class="btn" id="hint">Hint (free)</button></h2>
      <pre class="code wrap vs" tabindex="0" style="margin-top:0">${Q.code(f.body, f.name)}</pre></div>`;
    $("#hint").onclick = hint;
    $(".openfile").ondragstart = (e) => { e.dataTransfer.setData("text/plain", f.name); e.dataTransfer.effectAllowed = "move"; };
  }

  // The repo as a real tree. Every folder is a place to click or to drop on.
  const asked = {}; // how many hints the player took for each file
  function hint() {
    const c = CLUE[cur], f = file(cur), body = $("#panel .code"); if (!c) return;
    asked[cur] = (asked[cur] || 0) + 1;
    if (asked[cur] % 2) { Q.reveal(body, c.see); return Q.spot(Q.textIn(body, c.see), c.say); }
    const two = [f.to, c.or];
    $("#tree").querySelectorAll("[data-p]").forEach((b) => b.classList.toggle("dim", !two.includes(b.dataset.p)));
    Q.spot("#tree [data-p]:not(.dim)", "Only two places are left. The other one is tempting, so read what each of them is for.", { title: "One of these two", side: true });
  }
  const WHY = { "src/prodml/__init__.py": "Marks the folder as a Python package. The game added it for you.", ".gitignore": "Git reads this list and skips what is on it. Each thing you keep out adds a line." };
  FILES.forEach((f) => (WHY[f.to === OUT ? f.name : f.to + f.name] = f.why));

  function drawTree() {
    const is = Object.fromEntries(PLACES.map((p) => [p.key, p.is])), kept = FILES.filter((f) => f.to === OUT && !left.includes(f.name)).map((f) => f.name);
    const target = (key, name, icon) => key in is ? `<button class="rowx drop" data-p="${key}">${icon}<b>${name}</b><span class="is">${is[key]}</span></button>` : `<div class="rowx">${icon}<span>${name}</span></div>`;
    const leaf = (p, name) => `<li class="${p === landed ? "new" : ""}"><div class="rowx" data-f="${esc(p)}" tabindex="0" data-tip="${esc(WHY[p] || "")}">${Q.fileIcon(name)}<span>${esc(name)}</span></div></li>`;
    $("#tree").innerHTML = Q.tree("ride-time/", [...repo.work.keys()], {
      folders: PLACES.map((p) => p.key).filter((k) => k && k !== OUT), leaf,
      dir: (path, name) => target(path, name, Q.folderIcon()), root: (name) => target("", name, Q.folderIcon("var(--c3)"))
    }) + `<ul class="tree out"><li>${target(OUT, "keep out of git", '<svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true"><circle cx="8.500" cy="8.500" r="7" fill="none" stroke="#d62d3e" stroke-width="2.200"/><path d="M3.700 13.300 13.300 3.700" stroke="#d62d3e" stroke-width="2.200"/></svg>')}${kept.length ? `<ul>${kept.map((n) => leaf(n, n)).join("")}</ul>` : ""}</li></ul>`;
    landed = null;
    $("#tree").querySelectorAll("[data-p]").forEach((b) => {
      b.onclick = () => left.length && place(b.dataset.p);
      b.ondragover = (e) => { e.preventDefault(); b.classList.add("over"); };
      b.ondragleave = () => b.classList.remove("over");
      b.ondrop = (e) => { e.preventDefault(); b.classList.remove("over"); if (left.length) place(b.dataset.p); };
    });
  }

  function place(to) {
    const f = file(cur);
    if (!f) return;
    Q.unspot();
    if (to !== f.to) {
      const times = (missed.get(f.name) || 0) + 1, cost = times === 1 ? 6 : 10;
      missed.set(f.name, times); trust.lose(cost, [`<code>${esc(f.name)}</code>`, f.why]);
      const why = (f.no && f.no[to]) || f.all || GENERIC[to];
      draw();
      const at = $(`[data-p="${to}"]`); at.classList.add("shake"); at.onanimationend = () => at.classList.remove("shake");
      Q.verdict(false, `[data-p="${to}"]`, why, { cost, side: true }); return;
    }
    if (f.to === OUT) {
      const old = repo.work.get(".gitignore") || "";
      if (!old.includes(f.rule + "\n")) {
        repo.write(".gitignore", old + f.rule + "\n"); repo.add(".gitignore");
        repo.commit(`Keep ${f.name} out of git`, Q.me());
        say(`echo "${f.rule}" >> .gitignore`, `git commit -m "Keep ${f.name} out of git"`);
      }
    } else {
      const path = f.to + f.name;
      if (f.to === "src/prodml/" && !repo.work.has("src/prodml/__init__.py")) { repo.write("src/prodml/__init__.py", F.init); repo.add("src/prodml/__init__.py"); }
      repo.write(path, f.body); repo.add(path);
      repo.commit(`Add ${path}`, Q.me());
      say(`git add ${path}`, `git commit -m "Add ${path}"`);
    }
    const row = (landed = f.to === OUT ? f.name : f.to + f.name);
    left = left.filter((n) => n !== f.name); cur = null; draw();
    Q.verdict(true, `#tree [data-f="${row}"]`, `${f.why}${FILES.length - left.length < 3 ? "<br><small>Point at any file in the tree to read this again.</small>" : ""}`, { side: true, then: () => { cur = left[0] || null; draw(); if (!cur) clone(); } });
  }

  function clone() {
    const n = FILES.length;
    Q.mission({ count: "Last step", title: "Every file has a place. Does it run?", how: "Press the glowing button. Nour copies your repo to her laptop, where none of Salma’s files exist, and runs the tests.", at: n - 1, of: n });
    $("#panel").innerHTML = `<button class="btn go pulse" id="go">Clone it on Nour’s laptop</button><pre class="code" id="out" hidden></pre><div id="after"></div>`;
    $("#go").onclick = async () => {
      $("#go").disabled = true; $("#go").classList.remove("pulse"); $("#out").hidden = false;
      const r = await Q.runTests(repo.filesAt(repo.head), $("#out"));
      if (!r.pass) { $("#go").disabled = false; return; }
      if (trust.v < Q.config.trust.pass) {
        const again = [...missed.keys()].reverse();
        $("#after").innerHTML = `<div class="box note"><p><b>It runs. But Nour’s trust is ${trust.v}, and you need ${Q.config.trust.pass}.</b></p><p>She wants to see you place the ${again.length} files you missed once more. You have read why each one goes where it goes, so this round is short.</p></div><button class="btn go" id="again" style="margin-top:12px">Place them again</button>`;
        $("#again").onclick = () => { round++; missed = new Map(); left = again; cur = left[0]; trust.v = 82; trust.draw(); draw(); };
        return;
      }
      $("#after").innerHTML = `<div class="box good"><p><b>It runs on a laptop that never saw Salma’s folder.</b></p></div><button class="btn go" id="end" style="margin-top:12px">See your repo</button>`;
      $("#end").onclick = end;
    };
  }

  function end() {
    const tricky = [...missed.keys()].map((n) => `<b>${esc(n)}</b>: ${file(n).why}`);
    Q.finish({
      level: 2, repo, trust: round > 1 ? Q.config.trust.pass : trust.v, repoName: "repo-quest-unpack", description: "A messy ML folder, sorted into a repo that a stranger can run",
      lessons: ["Twins go to different places: .env and .env.example, data and its .dvc pointer, code and its test.", "Three questions decide what stays out: is it secret, is it huge, can a tool make it again?", "Some folders are fixed by the tool that reads them. GitHub only looks in .github/workflows/, and pip only looks in the top folder.", ...tricky],
      question: "Open one of your own repos. Which file is in the wrong place, and what will you do about it?",
      next: { href: "../level-3-build/index.html", label: "Level 3: build it from nothing" }
    });
  }

  Q.header(2, Q.slides);
  trust = new Q.Trust($("#trust"), 2); $("#legend").innerHTML = Q.legend;
  town = new Q.City($("#stage"), PLACES, (k) => left.length && place(k), "62 14 576 372", 17);
  Q.sides();
  cur = left[0]; draw();
  Q.cover(2, Q.slides, () => {});
  window.__game = { FILES, place: (n, to) => { cur = n; place(to); }, repo, trust };
})();
