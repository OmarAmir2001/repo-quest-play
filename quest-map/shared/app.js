/* The page: top bar, the map, the library, one game after the other, the end of a game, and the morning routine. */
(function () {
  const Q = window.Quest, cfg = Q.config, esc = Q.esc, $ = (Q.$ = (s, r = document) => r.querySelector(s));
  Q.save = (() => { try { return JSON.parse(localStorage.getItem(cfg.saveKey)) || {}; } catch (e) { return {}; } })();
  Q.save.games = Q.save.games || {}; Q.save.miss = Q.save.miss || {}; Q.save.met = Q.save.met || {};
  Q.store = () => { try { localStorage.setItem(cfg.saveKey, JSON.stringify(Q.save)); } catch (e) { /* private window: the game still works */ } };
  const root = document.documentElement, theme = (t) => (root.dataset.theme = t);
  theme(Q.save.theme || root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const game = (id) => Q.games.find((g) => g.id === id), won = (id) => Q.save.games[id], T = (g) => cfg.types[g.type];
  const stars = (t) => (t >= 90 ? 3 : t >= 60 ? 2 : 1);
  const starRow = (n) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<svg viewBox="0 0 20 20" class="${i <= n ? "on" : ""}"><path d="M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8Z"/></svg>`).join("")}</span>`;
  // the helper who asks the questions in the hints
  Q.CUBI = '<svg class="cubi" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 36 12v17L20 38 4 29V12Z" fill="#f5a623" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/><path d="M4 12l16 9 16-9M20 21v17" fill="none" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="24" r="2.600" fill="#08142e"/><circle cx="28.500" cy="24" r="2.600" fill="#08142e"/><path d="M20 3 36 12 20 21 4 12Z" fill="#33cec0" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/></svg>';
  // one sign per kind of game, the same everywhere
  const SIGN = {
    connect: '<circle cx="6" cy="7" r="3.500"/><circle cx="18" cy="17" r="3.500"/><path d="M9 9.500l6 5"/>',
    predict: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="2.800"/>',
    build: '<path d="M3 13h8v8H3ZM13 13h8v8h-8ZM8 3h8v8H8Z"/>',
    fix: '<path d="M14.500 9.500 4 20M20 7.500a5 5 0 0 1-6.700 4.200M12.300 10.700A5 5 0 0 1 16.500 4l-1 3.500 1.500 1.500L20.500 8"/>',
    review: '<path d="M3 4h18v12H11l-5 4v-4H3Z"/><path d="M8 10l3 3 5-5.500"/>'
  };
  const sign = (t, c = "") => `<svg class="sign ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGN[t]}</svg>`;

  const head = document.createElement("header"); head.className = "top";
  head.innerHTML = `<a class="brand" href="#map">Quest <mark>Map</mark></a><nav aria-label="Pages"><a href="#map" data-p="map">Map</a><a href="#library" data-p="library">Library</a><a href="#projects" data-p="projects">Projects</a><a href="#morning" data-p="morning">Morning<span class="xw"> routine</span></a></nav><span class="where" id="where"></span><button id="howBtn" hidden>How to play</button><button id="themeBtn" aria-label="Switch light or dark"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 11.500A6.500 6.500 0 0 1 6.500 3 6.500 6.500 0 1 0 15 11.500Z" stroke-linejoin="round"/></svg></button>`;
  document.body.prepend(head);
  $("#themeBtn").onclick = () => { Q.save.theme = root.dataset.theme === "dark" ? "light" : "dark"; theme(Q.save.theme); Q.store(); };

  Q.Trust = class {
    constructor(el, level) { this.v = cfg.trust.start; this.el = el; this.level = level; this.gaps = new Map(); this.draw(); }
    lose(n, concept) {
      if (this.out) return;
      if (concept) { const [name, text] = concept, had = this.gaps.get(name); this.gaps.set(name, [name, text, had ? had[2] + 1 : 1]); }
      this.v = Math.max(0, this.v - n);
      if (!this.v) { this.out = true; const wall = document.createElement("div"); wall.className = "veil top"; document.body.append(wall); setTimeout(() => { wall.remove(); Q.fired(this.level, [...this.gaps.values()].sort((a, b) => b[2] - a[2])); }, 900); }
      this.draw(); this.el.classList.remove("bump"); void this.el.offsetWidth; this.el.classList.add("bump");
    }
    draw() { this.el.innerHTML = `<span>${cfg.trust.word}</span><b>${this.v}</b>`; }
  };

  // ---------------------------------------------------------------- the map
  const nextGame = () => Q.games.find((g) => !won(g.id));
  function map() {
    Q.unspot(); document.body.className = "l0"; $("#where").textContent = ""; $("#howBtn").hidden = true; document.title = "Quest Map";
    const n = Q.games.filter((g) => won(g.id)).length, next = nextGame();
    const node = (g) => { const w = won(g.id); return `<li><a class="stop ${T(g).cls} ${w ? "won" : ""} ${g === next ? "next" : ""}" href="#${g.id}"><span class="tile">${sign(g.type)}<i>${g.n}</i></span><b>${esc(g.name)}</b><small>${T(g).name}</small>${w ? starRow(w.stars) : g === next ? '<em>Start here</em>' : ""}</a></li>`; };
    $("#app").innerHTML = `<div class="map"><section class="intro"><div><h1>Five kinds of game. Four topics. One ride app.</h1><p>Learn how a kind of game works once, and you can play it in every topic. Each game has only a few steps.</p>
      <div class="row">${next ? `<a class="btn go" href="#${next.id}">${n ? "Continue" : "Start"}: ${esc(next.name)}</a>` : '<span class="btn go">You finished every game</span>'}<span class="count">${n} of ${Q.games.length} finished</span></div></div>
      <ul class="kinds">${Object.entries(cfg.types).map(([k, t]) => `<li class="${t.cls}"><span class="tile">${sign(k)}</span><span><b>${t.name}</b><br>${t.what}</span></li>`).join("")}</ul></section>
      ${morningCard()}
      ${Object.entries(cfg.topics).map(([k, t], i) => `<section class="topic" id="topic-${k}"><header><h2>${i + 1}. ${t.name}</h2><p>${t.story}</p></header><ol class="road">${Q.games.filter((g) => g.topic === k).map(node).join("")}</ol>
      ${k === "git" ? `<div class="big-one"><header><h3>Repo Quest: the big missions</h3><p>The first five games. Turn a messy folder into a real repo. They open on their own page and keep their own score.</p></header><ol class="road">${cfg.missions.map(([dir, name, type], n) => `<li><a class="stop ${cfg.types[type].cls}" href="${cfg.repoQuest}${dir}/index.html" target="_blank" rel="noopener"><span class="tile">${sign(type)}<i>${n < 4 ? n + 1 : "Q"}</i></span><b>${name}</b><small>${n < 4 ? cfg.types[type].name : "Weekly quest"}</small></a></li>`).join("")}</ol></div>` : ""}</section>`).join("")}<section class="topic" id="topic-projects"><header><h2>Then a real project</h2><p>A messy file, and your own notebook.</p></header>${Q.projectCards()}</section></div>`;
    wireMorning();
  }

  // ---------------------------------------------------------------- the library: every game, filtered by topic
  let shelf = null;
  const fillShelf = () => (shelf = shelf || [...Q.games, ...cfg.missions.map(([dir, name, type, topic, goal]) => ({ topic, type, name, goal, href: `${cfg.repoQuest}${dir}/index.html`, out: true }))]);
  function library(only) {
    Q.unspot(); document.body.className = "l0"; $("#where").textContent = ""; $("#howBtn").hidden = true; document.title = "Library · Quest Map";
    fillShelf(); const topics = Object.entries(cfg.topics), of = (k) => shelf.filter((g) => g.topic === k);
    const card = (g) => { const w = g.id && won(g.id), t = cfg.types[g.type]; return `<li><a class="book ${t.cls}" href="${g.href || "#" + g.id}" ${g.out ? 'target="_blank" rel="noopener"' : ""}><span class="tile">${sign(g.type)}</span><span class="txt"><b>${esc(g.name)}</b><span class="goal">${esc(g.goal)}</span><span class="meta"><span>${t.name}</span>${g.out ? "<span>Big mission, opens on its own page</span>" : `<span>${g.steps.length} steps</span>`}${w ? starRow(w.stars) : ""}</span></span></a></li>`; };
    const chip = (k, name, n) => `<a class="chip" href="#library${k ? "-" + k : ""}" ${(only || "") === k ? 'aria-current="true"' : ""}>${name} <i>${n}</i></a>`;
    $("#app").innerHTML = `<main class="map lib"><header class="libhead"><h1>Library</h1><p>All ${shelf.length} games. Pick any one, in any order.</p><nav class="filter" aria-label="Topics">${chip("", "All", shelf.length)}${topics.map(([k, t]) => chip(k, t.name, of(k).length)).join("")}</nav></header>
      ${topics.filter(([k]) => !only || k === only).map(([k, t]) => `<section class="topic" aria-label="${t.name}"><header><h2>${t.name}</h2><p>${t.story}</p></header><ul class="books">${of(k).map(card).join("")}</ul></section>`).join("")}</main>`;
  }

  // ---------------------------------------------------------------- the morning routine
  // Five questions from finished games, only from the topics the player ticked. What went wrong comes first. Mistakes are free.
  const OPEN = 2, MANY = 5, today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-"); };
  const M = (Q.save.morning = Q.save.morning || { off: [], days: 0, last: "" });
  const again = (x) => /^(pick|type|multi|line|fill|sort|match|trace|breakit|live|tune)$/.test(x.s.k), finished = () => Q.games.filter((g) => won(g.id));
  const played = () => Object.keys(cfg.topics).filter((k) => finished().some((g) => g.topic === k));
  const pool = () => finished().filter((g) => !M.off.includes(g.topic)).flatMap((g) => g.steps.map((s, i) => ({ s, g, key: g.id + ":" + i }))).filter(again);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const recall = (n) => { const p = shuffle(pool()); return [...p.filter((x) => Q.save.miss[x.key]), ...p.filter((x) => !Q.save.miss[x.key])].slice(0, n); };
  const SUN = '<svg class="sign" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 19h20M6 19a6 6 0 0 1 12 0M12 5v4M4.500 9.500l2 2M19.500 9.500l-2 2"/></svg>';
  function morningCard() {
    const open = finished().length >= OPEN, done = M.last === today(), old = Object.keys(Q.save.miss).filter((k) => pool().some((x) => x.key === k)).length;
    return `<section class="morning" id="morning"><span class="tile">${SUN}</span><div class="txt"><h2>Morning routine</h2><p>${!open ? "Five quick questions from games you finished. It opens after two games." : done ? "Done for today. See you tomorrow." : `Five quick questions from games you finished. Mistakes are free.${old ? ` ${old} that went wrong ${old === 1 ? "is" : "are"} waiting.` : ""}`}</p>
      ${open ? `<div class="pickt" role="group" aria-label="Topics in your routine"><span>Ask me about</span>${played().map((k) => `<button class="chip" data-t="${k}" aria-pressed="${!M.off.includes(k)}">${cfg.topics[k].name}</button>`).join("")}</div>` : ""}</div>
      <div class="act">${M.days ? `<span class="small">${M.days} ${M.days === 1 ? "morning" : "mornings"} so far</span>` : ""}<a class="btn ${open && !done ? "go" : ""}" id="morningBtn" href="#morning" ${open ? "" : 'aria-disabled="true"'}>${done ? "Do it again" : "Start the routine"}</a></div></section>`;
  }
  function wireMorning() {
    const box = $("#morning"), put = () => { box.outerHTML = morningCard(); wireMorning(); };
    box.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.t, on = !M.off.includes(k);
      if (on && played().filter((x) => !M.off.includes(x)).length === 1) return Q.spot(b, "Keep at least one topic, or there is nothing to ask.", { title: "The last one stays" });
      Q.unspot(); M.off = on ? [...M.off, k] : M.off.filter((x) => x !== k); Q.store(); put(); const again = $(`[data-t="${k}"]`); if (again) again.focus({ preventScroll: true });
    }));
    $("#morningBtn").onclick = (e) => { if (finished().length < OPEN) { e.preventDefault(); Q.spot("#morningBtn", "Finish two games first. Then there is something to remember.", { title: "Not open yet" }); } };
  }

  // ---------------------------------------------------------------- one game
  Q.play = function (id) {
    const isMix = id === "morning", g = isMix ? { id, name: "Morning routine", type: "connect", topic: "", steps: [] } : game(id);
    if (!g || (isMix && (finished().length < OPEN || !pool().length))) { history.replaceState(null, "", "#map"); Q.start(); if (isMix) { $("#morning").scrollIntoView({ block: "center" }); Q.spot("#morningBtn", "Finish two games first. Then there is something to remember.", { title: "Not open yet" }); } return; }
    Q.unspot(); document.querySelectorAll("dialog").forEach((d) => { d.close(); d.remove(); });
    const t = T(g), topic = cfg.topics[g.topic], steps = isMix ? shuffle(recall(MANY)) : g.steps.map((s, i) => ({ s, g, key: g.id + ":" + i }));
    document.body.className = isMix ? "l0" : t.cls; document.title = g.name + " · Quest Map"; scrollTo(0, 0);
    $("#where").textContent = isMix ? "Morning routine" : `${topic.name} ${g.n}: ${g.name}`;
    $("#app").innerHTML = `<main class="game solo"><section class="mission wide" id="mission" aria-live="polite"><div><span class="count" id="mCount"></span><h2 id="mTitle"></h2><p id="mHow"></p><div class="bar" id="mBar" aria-hidden="true"></div></div>
      <div class="meters"><button class="btn" id="hintBtn">Hint (free)</button><div class="metric" id="trust" ${isMix ? "hidden" : ""}></div></div></section><section class="card" id="work"></section></main>`;
    const trust = new Q.Trust($("#trust"), g.id), slides = isMix ? Q.morningSlides : Q.slides(g, t, topic), kick = isMix ? "Morning routine" : `${topic.name}, game ${g.n}. ${t.name}`;
    let at = -1, kind = null, hints = 0, missed = 0, clean = 0, token = {}; const me = (Q.now = token), learned = [];
    const step = () => {
      if (Q.now !== me) return;
      if (++at >= steps.length) return end();
      const { s, key, g: from } = steps[at], old = $("#work"), box = old.cloneNode(false); old.replaceWith(box); let slips = 0; hints = 0; box.classList.remove("enter2"); void box.offsetWidth; box.classList.add("enter2");
      const live = () => Q.now === me, cost = isMix ? 0 : cfg.trust.cost;
      const ui = { box,
        done: (w, why, o = {}) => { if (!live()) return; if (!slips) { clean++; delete Q.save.miss[key]; } if (s.c && !learned.some((c) => c[0] === s.c[0])) learned.push(s.c); Q.store(); window.__game.ready = false; Q.verdict(true, w, why, { ...o, then: step }); },
        good: (w, why, o = {}) => live() && Q.verdict(true, w, why, { ...o, free: true, label: "OK" }),
        bad: (w, why, o = {}) => { if (!live() || trust.out) return; const c = o.cost === undefined ? cost : o.cost; if (o.cost !== 0) { slips++; missed++; Q.save.miss[key] = (Q.save.miss[key] || 0) + 1; Q.store(); } Q.verdict(false, w, why, { ...o, cost: c }); if (o.off) o.off.disabled = true; if (c) trust.lose(c, s.c); } };
      kind = Q.kinds[s.k](s, ui);
      $("#mCount").textContent = isMix ? `Question ${at + 1} of ${steps.length}, from ${cfg.topics[from.topic].name}: ${from.name}` : `Step ${at + 1} of ${steps.length}`;
      $("#mTitle").innerHTML = s.q; $("#mHow").innerHTML = kind.how;
      $("#mBar").innerHTML = steps.map((_, i) => `<i class="${i < at ? "on" : ""}"></i>`).join("");
      const m = $("#mission"); m.classList.remove("enter"); void m.offsetWidth; m.classList.add("enter");
      window.__game = { over: false, ready: true, trust, step: s, right: () => kind.right(), wrong: () => kind.wrong(), free: kind.free };
    };
    $("#hintBtn").onclick = () => { const h = kind && kind.hint(hints++ > 0); const o = h && { title: `${Q.CUBI}<span>${hints > 1 ? "Look here" : "Think about this"}</span>`, ...h[2] }; if (h && !Q.spot(h[0], h[1], o)) Q.spot("#work", h[1], o); };
    const end = () => {
      if (isMix) return endMorning(steps, clean, learned);
      const old = won(g.id), n = stars(trust.v); Q.save.met[g.type] = 1;
      Q.save.games[g.id] = { best: Math.max(trust.v, (old || {}).best || 0), stars: Math.max(n, (old || {}).stars || 0) }; Q.store();
      const next = Q.games[Q.games.indexOf(g) + 1]; kind = null;
      const tk = g.take;
      $("#app").innerHTML = `<main class="done"><section class="hero"><h1>${esc(g.name)}: done</h1><div class="score">${starRow(n)}<div class="metric"><span>trust</span><b>${trust.v}</b></div></div><p>${missed ? (missed === 1 ? "One thing went wrong. It will" : `${missed} things went wrong. They will`) + " come back in your morning routine." : "No mistakes at all."}</p>
        <div class="row">${next ? `<a class="btn go" id="nextBtn" href="#${next.id}">Next: ${esc(next.name)}</a>` : ""}<a class="btn" href="#map">Back to the map</a><button class="btn" id="againBtn">Play again</button></div></section>
        ${learned.length ? `<section class="card"><h2>What to remember</h2><ul class="checks">${learned.map((c) => `<li class="on"><span><b>${c[0]}.</b> ${c[1]}</span></li>`).join("")}</ul></section>` : ""}
        ${tk ? `<section class="card"><h2>${tk.title}</h2><p class="lead">${tk.text}</p><pre class="code vs" id="takeCode">${Q.code(tk.content.trimEnd(), tk.file)}</pre><button class="btn go" id="copy" style="margin-top:12px">Copy it</button></section>` : ""}</main>`;
      $("#againBtn").onclick = () => Q.play(g.id);
      if (tk) $("#copy").onclick = async () => { try { await navigator.clipboard.writeText(tk.content); $("#copy").textContent = "Copied"; } catch (e) { const r = document.createRange(); r.selectNodeContents($("#takeCode")); getSelection().removeAllRanges(); getSelection().addRange(r); $("#copy").textContent = "Selected. Press Ctrl+C"; } };
      window.__game = { over: true }; scrollTo(0, 0);
    };
    window.__game = { over: false, ready: false, trust };
    $("#howBtn").hidden = false; $("#howBtn").onclick = () => Q.cover(kick, slides);
    Q.cover(kick, slides, { known: isMix ? M.days > 0 : !!Q.save.met[g.type], start: step });
    if (steps.some((x) => x.s.k === "code")) Q.python.warm();
  };

  function endMorning(steps, clean, learned) {
    if (M.last !== today()) { M.last = today(); M.days++; } Q.store();
    const next = nextGame(), left = steps.length - clean;
    $("#app").innerHTML = `<main class="done"><section class="hero"><h1>Morning routine: done</h1><div class="score"><div class="metric"><span>right at once</span><b>${clean} of ${steps.length}</b></div><div class="metric"><span>mornings</span><b>${M.days}</b></div></div>
      <p>${left ? `${left === 1 ? "One question" : left + " questions"} will come back until you know ${left === 1 ? "it" : "them"}.` : "You remembered everything."}</p><div class="row"><a class="btn go" id="nextBtn" href="#map">Back to the map</a>${next ? `<a class="btn" href="#${next.id}">Next game: ${esc(next.name)}</a>` : ""}</div></section>
      ${learned.length ? `<section class="card"><h2>What to remember</h2><ul class="checks">${learned.map((c) => `<li class="on"><span><b>${c[0]}.</b> ${c[1]}</span></li>`).join("")}</ul></section>` : ""}</main>`;
    window.__game = { over: true }; scrollTo(0, 0);
  }

  const route = () => {
    const h = location.hash.slice(1), lib = h.match(/^library(?:-(\w+))?$/), play = h === "morning" || game(h), pro = /^projects?\b/.test(h); Q.now = null; Q.leave && Q.leave();
    document.querySelectorAll("dialog").forEach((d) => { d.close(); d.remove(); });
    head.querySelectorAll("[data-p]").forEach((a) => { const on = a.dataset.p === (lib ? "library" : pro ? "projects" : h === "morning" ? h : play ? "" : "map"); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    if (play) return Q.play(h);
    if (pro) { Q.unspot(); document.body.className = "l0"; $("#where").textContent = ""; $("#howBtn").hidden = true; scrollTo(0, 0); return Q.projectPage(h); }
    const y = lib && $(".lib") ? scrollY : 0; // changing the filter keeps the place on the page
    if (lib) library(cfg.topics[lib[1]] ? lib[1] : ""); else map(); scrollTo(0, y);
  };
  addEventListener("hashchange", route);
  Q.start = route;
})();
