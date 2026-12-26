/* Shared page parts: top bar, start card, trust score, the "Nour's laptop" check, and the end card. */
(function () {
  const Q = window.Quest, esc = Q.esc;
  const $ = (Q.$ = (s, r = document) => r.querySelector(s));
  const KEY = "repo-quest-2"; // the level numbers changed, so older scores are not carried over
  Q.save = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  Q.store = () => { try { localStorage.setItem(KEY, JSON.stringify(Q.save)); } catch (e) { /* private window: the game still works */ } };
  Q.me = () => Q.save.player || { name: "Player One", email: "player@example.com" };

  const theme = (t) => (document.documentElement.dataset.theme = t);
  theme(Q.save.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  Q.header = function (level, slides) {
    const up = level ? "../" : "", dirs = { 1: "level-1-basics", 2: "level-2-unpack", 3: "level-3-build", 4: "level-4-repair" };
    const h = document.createElement("header");
    h.className = "top";
    h.innerHTML = `<a class="brand" href="${up}index.html">Repo <mark>Quest</mark></a><nav aria-label="Levels">` +
      [1, 2, 3, 4].map((n) => `<a href="${up}${dirs[n]}/index.html" ${n === level ? 'aria-current="page"' : ""}>${n}<span>. ${Q.config.levels[n].name}</span></a>`).join("") +
      `<a href="${up}weekly-find-the-leak/index.html" ${level === "weekly" ? 'aria-current="page"' : ""}>Q<span>uest</span></a></nav>${slides ? '<button id="howBtn">How to play</button>' : ""}<button id="themeBtn" aria-label="Switch light or dark"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 11.5A6.5 6.5 0 0 1 6.5 3 6.5 6.5 0 1 0 15 11.5Z" stroke-linejoin="round"/></svg></button>`;
    $("#themeBtn", h).onclick = () => { Q.save.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; theme(Q.save.theme); Q.store(); };
    if (slides) $("#howBtn", h).onclick = () => Q.cover(level, slides);
    document.body.prepend(h);
  };

  // The bar that always says the one thing to do next. m: {count, title, how, at, of, target}
  let lastTitle = "";
  Q.mission = function (m) {
    const el = $("#mission");
    $("#mCount").textContent = m.count; $("#mTitle").innerHTML = m.title; $("#mHow").innerHTML = m.how;
    $("#mBar").innerHTML = Array.from({ length: m.of }, (_, i) => `<i class="${i < m.at ? "on" : ""}"></i>`).join("");
    let hb = $("#hintBtn"); if (hb) hb.remove();
    if (m.hint) { hb = document.createElement("button"); hb.className = "btn"; hb.id = "hintBtn"; hb.textContent = "Hint (free)"; hb.onclick = m.hint; $(".meters", el).prepend(hb); }
    if (m.title !== lastTitle) { lastTitle = m.title; el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }
    document.querySelectorAll(".pulse").forEach((e) => e.classList.remove("pulse"));
    const t = m.target && $(m.target); if (t) t.classList.add("pulse");
  };

  // Trust: 100 at the start. Free to look, free to run. Wrong claims cost.
  Q.Trust = class {
    constructor(el, level) { this.v = Q.config.trust.start; this.el = el; this.level = level; this.gaps = new Map(); this.draw(); }
    // concept: [name, one sentence]. What went wrong is collected, so that the player knows what to study.
    lose(n, concept) {
      if (this.out) return;
      if (concept) { const [name, text] = concept, had = this.gaps.get(name); this.gaps.set(name, [name, text, had ? had[2] + 1 : 1]); }
      this.v = Math.max(0, this.v - n);
      if (!this.v) { this.out = true; const wall = document.createElement("div"); wall.className = "veil top"; document.body.append(wall); setTimeout(() => { wall.remove(); Q.fired(this.level, [...this.gaps.values()].sort((a, b) => b[2] - a[2])); }, 900); }
      this.draw(); this.el.classList.remove("bump"); void this.el.offsetWidth; this.el.classList.add("bump"); }
    draw() { this.el.innerHTML = `<span>trust</span><b>${this.v}</b>`; }
  };

  Q.paint = (out) => esc(out).split("\n").map((l) => /^(E |FAILED|ERROR|.*Error)/.test(l) ? `<span class="no">${l}</span>` : /passed/.test(l) && !/failed/.test(l) ? `<span class="ok">${l}</span>` : l).join("\n");
  Q.runTests = async function (files, box) {
    box.innerHTML = `<span class="c">Starting Python in your browser. The first start downloads about 10 MB…</span>`;
    const r = await Q.python.run(files).catch((e) => ({ broken: true, tests: [], out: "Python could not start: " + e.message + "\nCheck your connection and try again. This cost you nothing." }));
    r.pass = !r.broken && r.code === 0;
    box.innerHTML = `<span class="k">$ ${Q.cmd ? Q.cmd("pip install -e . && pytest -q") : "pip install -e . && pytest -q"}</span>\n` + Q.paint(r.out);
    return r;
  };
  Q.download = function (name, bytes) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
    a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };

  /* After play: score, what to remember, one question to answer, and the repo itself. */
  Q.finish = function ({ level, repo, trust, repoName, description, lessons, question, next }) {
    const L = Q.config.levels[level], cfg = Q.config;
    const best = Math.max(trust, ((Q.save.levels || {})[level] || {}).trust || 0);
    Q.save.levels = Object.assign(Q.save.levels || {}, { [level]: { trust: best } }); Q.store();
    const main = $("main");
    main.className = "done";
    main.innerHTML = `<section class="hero"><h1>${L.label || "Level " + level} cleared</h1>
      <div class="score"><div class="metric"><span>trust</span><b>${trust}</b></div><div class="metric"><span>${L.format}</span><b>+${L.points} points</b></div>
      ${L.coins ? `<div class="metric"><span id="coinNote">Waiting for GitHub's check</span><b>+${L.coins} coins</b></div>` : ""}<div class="metric"><span>Commits you can show</span><b id="cc"></b></div></div></section>
      <section class="card"><h3>What this level was really about</h3><ul class="checks">${lessons.map((l) => `<li class="on"><span>${l}</span></li>`).join("")}</ul>
      <label for="ans">${question}</label><textarea id="ans" rows="3" placeholder="One or two sentences, in your own words"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn" id="keep">Commit my answer to the repo</button><span id="kept" class="small muted" role="status">Optional. It becomes a file in reports/.</span></div></section>
      <section class="card"><h2>Take your repo with you</h2><p class="lead">While you played, the game built a real git repo with the history below. Both doors give you exactly this.</p>
      <pre class="code" id="hist"></pre><div class="doors" style="margin-top:16px">
      <div><h3>Publish it on GitHub</h3><p class="small">The game creates a public repo in your account and rebuilds every commit there.</p>
      <label for="rn">Repo name</label><input id="rn" type="text" value="${esc(repoName)}" pattern="[A-Za-z0-9._-]+" maxlength="80">
      ${cfg.loginWorker ? "" : `<label for="tk">GitHub token</label><input id="tk" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_…">
      <p class="small muted" style="margin-top:6px"><a target="_blank" rel="noopener" href="https://github.com/settings/tokens/new?scopes=public_repo,workflow&description=Repo%20Quest%20(delete%20after%20use)">Make a token</a> with the two boxes already ticked and choose the shortest expiry. The game sends it only to GitHub and forgets it when you close the page. Delete it afterwards.</p>`}
      <button class="btn go" id="pub">${cfg.loginWorker ? "Sign in and publish" : "Create my GitHub repo"}</button>
      <pre class="code wrap" id="ghlog" role="status" hidden></pre><div id="ghdone"></div></div>
      <div><h3>Or push it yourself</h3><p class="small">No token needed. The zip holds the files and the full git history. Unzip it, open a terminal in the folder, make an empty repo on GitHub, then:</p>
      <pre class="code" id="cmds"></pre><button class="btn" id="zip" style="margin-top:10px">Download the repo (.zip)</button></div></div>
      ${next ? `<p style="margin-top:18px"><a class="btn go" href="${next.href}">${next.label} →</a></p>` : ""}</section>`;
    scrollTo(0, 0);
    const draw = () => {
      const log = repo.log();
      $("#cc").textContent = log.length;
      $("#hist").innerHTML = log.map((c) => `<span class="k">${c.sha.slice(0, 7)}</span> ${esc(c.title)}`).join("\n");
      $("#cmds").textContent = `git log --oneline\ngit remote add origin https://github.com/<you>/${$("#rn").value}.git\ngit push -u origin main`;
    };
    draw();
    $("#rn").oninput = draw;
    $("#keep").onclick = () => {
      const a = $("#ans").value.trim();
      if (!a) { $("#kept").textContent = "Write a sentence first."; return; }
      const path = `reports/what-i-learned.md`;
      repo.write(path, `# What I learned\n\n**${question}**\n\n${a}\n`); repo.add(path);
      $("#kept").textContent = repo.commit("Write down what I learned", Q.me()) ? "Committed. See the history below." : "That answer is already in the repo.";
      draw();
    };
    $("#zip").onclick = async () => Q.download($("#rn").value + ".zip", await repo.toZip($("#rn").value));
    $("#pub").onclick = async () => {
      const log = $("#ghlog"), btn = $("#pub"), done = $("#ghdone"), name = $("#rn").value.trim();
      const say = (t) => { log.hidden = false; log.textContent += (log.textContent ? "\n" : "") + t; log.scrollTop = log.scrollHeight; };
      log.textContent = ""; done.innerHTML = "";
      if (!/^[A-Za-z0-9._-]+$/.test(name)) return say("Use only letters, numbers, dots and dashes in the repo name.");
      btn.disabled = true; $("#keep").disabled = true;
      try {
        const token = cfg.loginWorker ? await Q.github.login() : $("#tk").value.trim();
        if (!token) return say("Paste a token first, or use the other door.");
        const r = await Q.github.publish(repo, { token, name, description }, say);
        if ($("#tk")) $("#tk").value = "";
        done.innerHTML = `<div class="box good"><p><b>Your repo is live.</b> <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.fullName)}</a></p>${r.sameHashes ? "<p>Its commit hashes match the ones above.</p>" : ""}</div>`;
        const ci = await Q.github.waitForCI(token, r.fullName, r.head, say).catch(() => null);
        const good = ci && ci.result === "success";
        say(good ? "GitHub ran your tests: green." : ci ? "GitHub ran your tests: " + ci.result : "GitHub has not reported a result yet. Look at the Actions tab of your repo.");
        if (good && L.coins) $("#coinNote").textContent = "Checked by GitHub";
      } catch (e) { say(Q.github.explain(e)); }
      finally { btn.disabled = false; $("#keep").disabled = false; }
    };
  };
})();
