/* The four scenes before level 3.  */
Quest.slides = [
  { title: "Build a repo from an empty folder", bg: "#08142e", alt: "Files drop onto empty folders until the repo is complete",
    body: "<p>Felucca Rides wants the ride-time model as a real Python package. You start with nothing.</p><p><b>Your goal:</b> create the files, finish one small function, and save it all in git, so it works on Nour’s laptop.</p>",
    async play(s) {
      const P = [["workflows/", 320, 90, "ci.yml"], ["src/prodml/", 180, 170, "a.py"], ["tests/", 460, 170, "test_a.py"], ["top folder", 320, 250, "x.toml"]];
      for (const [l, x, y] of P) s.plot(x, y, l, "#dfe8f4");
      s.person(560, 370, "#ff6b7a", "Nour"); const t = s.tag("Can you build it?", 420, 360, 18); s.pop(t, 420, 360);
      await s.wait(900);
      for (const [, x, y, n] of [P[3], P[1], P[2], P[0]]) { const c = s.cube(n, 46); c.style.transition = "none"; s.at(c, x, y - 220); void c.getBoundingClientRect(); c.style.transition = ""; s.at(c, x, y - 8); await s.wait(620); }
    } },
  { title: "Do what the bar at the top says", bg: "#0d9c90", alt: "The bar shows a task, the cursor makes a file, ticks it and commits it, and it turns solid",
    body: "<p>The bar gives you <b>one small task at a time</b>, and the place you need glows. The rhythm is always the same:</p><ol><li><b class=\"num\">1</b><span><b>Name the file.</b> Type its folder and name. It is checked at once.</span></li><li><b class=\"num\">2</b><span><b>Tick it.</b> It lifts up, ready for the next commit.</span></li><li><b class=\"num\">3</b><span><b>Commit.</b> It is solid: saved in git.</span></li></ol>",
    async play(s) {
      const bar = s.add('<rect x="-290" y="-26" width="580" height="52" rx="12" fill="#f5a623" stroke="#08142e" stroke-width="2.6"/><text class="t" x="-268" y="7" font-size="19" font-weight="800" fill="#08142e"></text>', 320, 52), say = (t) => { bar.querySelector(".t").textContent = t; };
      s.plot(320, 220, "top folder", "#08142e", 140);
      const B = ["Name it", "☐ Tick", "Commit"].map((t, i) => { const x = 120 + i * 200, b = s.add(`<rect x="-78" y="-24" width="156" height="48" rx="11" fill="#fff" stroke="#08142e" stroke-width="2.6"/><text x="0" y="7" text-anchor="middle" font-size="18" font-weight="800" fill="#08142e">${t}</text>`, x, 400); return b; }), cur = s.cursor(580, 330);
      say("1  Name the file"); await s.wait(700); await s.click(cur, 130, 402);
      const c = s.cube("x.toml", 56); s.at(c, 320, 206); c.style.opacity = 0.35; await s.wait(1000);
      say("2  Tick it"); await s.click(cur, 330, 402); B[1].querySelector("text").textContent = "☑ Tick"; c.style.opacity = 0.8; s.at(c, 320, 180); await s.wait(1000);
      say("3  Commit"); await s.click(cur, 530, 402); c.style.opacity = 1; s.at(c, 320, 206); await s.wait(500); s.mark(true, 392, 150); say("Saved in git");
    } },
  { title: "Nour only gets what you commit", bg: "#0e7c99", alt: "Two committed files reach Nour's laptop while a pale file stays behind",
    body: "<ul><li><b>free</b><span>Running the tests, and hints that mark the place. <b>No timer.</b></span></li><li><b class=\"cost\">−3</b><span>A wrong file name, or a commit message that says nothing. You see why, and you try again.</span></li><li><b class=\"cost\">0</b><span>No trust left: the boss shows you the door. You study, and you start this level again.</span></li></ul><p>Your folder already holds a <b>secret key</b> and a <b>48 MB data file</b>. If you commit them, she sees them too. So the first task is to hide them.</p>",
    async play(s) {
      const lap = s.laptop(470, 270); s.person(585, 420, "#ff6b7a", "Nour"); s.plot(160, 230, "your folder", "#dfe8f4", 170);
      const a = s.cube("a.py", 44), b = s.cube("test_a.py", 44), c = s.cube(".env", 44); s.at(a, 120, 215); s.at(b, 160, 240); s.at(c, 205, 212); c.style.opacity = 0.4; const m = s.meter(470, 80);
      lap.type([["$ git clone", "#dfe8f4"]]); await s.wait(1100);
      for (const e of [a, b]) { s.at(e, 470, 200, 0.3); await s.wait(420); e.style.opacity = 0; }
      lap.type([["$ git clone", "#dfe8f4"], ["2 files arrived", "#33cec0"]]); await s.wait(500);
      const t = s.tag("not committed, stays here", 160, 120, 15); s.pop(t, 160, 120); await s.wait(900);
      lap.type([["$ pytest", "#dfe8f4"], ["✕ a file is missing", "#ff8c98"]]); m.set(97, true); await s.shake(m, 470, 80);
    } },
  { title: "You win when her tests are green", bg: "#33466b", alt: "Twelve task steps fill up, then Nour's laptop shows passing tests",
    body: "<p>There are <b>12 small tasks</b>. The last one sends your repo to Nour. When everything there is green, you win and the repo is yours.</p>",
    async play(s) {
      for (let i = 0; i < 12; i++) s.add('<rect x="-21" y="-9" width="42" height="18" rx="9" fill="#fff" fill-opacity=".35" stroke="#08142e" stroke-width="2"/>', 45 + i * 50, 70);
      const lap = s.laptop(330, 330); s.person(500, 300, "#dfe8f4", "Nour"); await s.wait(300);
      for (let i = 0; i < 12; i++) { s.pop(s.add('<rect x="-21" y="-9" width="42" height="18" rx="9" fill="#f5a623" stroke="#08142e" stroke-width="2"/>'), 45 + i * 50, 70); await s.wait(150); }
      const L = [["$ pytest", "#dfe8f4"]]; for (const t of ["installs", "tests pass", "robot found", "no secrets"]) { L.push(["✓ " + t, "#33cec0"]); lap.type(L); await s.wait(330); }
      const t = s.tag("It works on my laptop!", 330, 155, 22); s.pop(t, 330, 155);
    } }
];
