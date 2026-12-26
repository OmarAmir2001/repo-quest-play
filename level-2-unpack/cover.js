/* The four scenes before level 2.  */
Quest.slides = [
  { title: "Rescue the project from Salma’s folder", bg: "#08142e", alt: "Salma leaves and her files fall out of her laptop in a pile",
    body: "<p>Salma built the ride-time model for Felucca Rides. She left yesterday, and her messy folder only works on her laptop.</p><p><b>Your goal:</b> give all 14 files the right place, so the project runs on Nour’s laptop.</p>",
    async play(s) {
      const lap = s.laptop(230, 230), who = s.person(450, 240, "#f5a623", "Salma"), names = ["a.py", "test_a.py", ".env", "x.yml", "README", "m.pkl", "b.py"];
      lap.type([["model_final_v3_REAL", "#dfe8f4"], ["(my laptop only)", "#a3b1c6"]]);
      await s.wait(900); s.at(who, 780, 240);
      await s.wait(500);
      for (const [i, n] of names.entries()) { const x = 110 + (i % 4) * 78 + (i > 3 ? 40 : 0), y = i > 3 ? 352 : 400, c = s.cube(n, 44); s.at(c, 230, 170, 0.3); await s.wait(60); s.at(c, x, y); await s.wait(240); }
      const q = s.tag("Where does all this go?", 440, 70, 19); s.pop(q, 440, 70); await s.wait(1200);
    } },
  { title: "Read the file, then click its folder", bg: "#0d9c90", alt: "A cursor picks a test file, clicks the tests folder, and the file flies there",
    body: "<ol><li><b class=\"num\">1</b><span>A file is open. <b>Read it.</b></span></li><li><b class=\"num\">2</b><span><b>Click its folder</b> in the tree, or drag the file there. Each folder says what it is for.</span></li><li><b class=\"num\">3</b><span>The next file opens by itself. Go on until nothing is left.</span></li></ol>",
    async play(s) {
      const T = s.tree(60, 80, [[0, "ride-time/"], [1, "notebooks/"], [1, "reports/"], [1, "src/"], [2, "prodml/"], [1, "tests/"]]);
      const c = s.cube("test_a.py", 40), cur = s.cursor(580, 420); s.at(c, 500, 170); const t = s.tag("test_features.py", 500, 96, 16); s.tag("open file", 500, 212, 14);
      await s.wait(900); await s.click(cur, 505, 160); await s.wait(300); await s.click(cur, 170, 316); s.at(c, T[5][0], 322); t.style.opacity = 0; await s.wait(700); s.mark(true, T[5][0] + 52, 310); await s.wait(500);
      const d = s.cube("b.py", 40), t2 = s.tag("predict.py", 500, 96, 16); s.at(d, 500, 40); await s.wait(30); s.at(d, 500, 170); await s.wait(700); await s.click(cur, 190, 270); s.at(d, T[4][0], 276); t2.style.opacity = 0; await s.wait(700); s.mark(true, T[4][0] + 52, 264);
    } },
  { title: "A wrong folder costs trust", bg: "#0e7c99", alt: "A secret file is dropped in the top folder and trust falls, then it goes to keep out of git",
    body: "<ul><li><b>free</b><span>Reading files, and hints. A hint <b>marks the clue</b>. <b>No timer.</b></span></li><li><b class=\"cost\">−6</b><span>Wrong folder. You see why, and try again.</span></li><li><b class=\"cost\">−10</b><span>The same file wrong a second time.</span></li><li><b class=\"cost\">0</b><span>No trust left: the boss shows you the door. You study, and you start this level again.</span></li></ul><p>Some files belong in <b>no</b> folder. Secrets, huge files and things a tool makes again go to <b>keep out of git</b>.</p>",
    async play(s) {
      const T = s.tree(60, 110, [[0, "ride-time/"], [1, "src/"], [1, "tests/"]]), K = s.tree(60, 320, [[0, "keep out of git", true]]), m = s.meter(510, 90);
      const c = s.cube(".env", 42), cur = s.cursor(560, 430); s.at(c, 480, 250); s.tag(".env  (a secret key)", 480, 298, 16);
      await s.wait(900); await s.click(cur, 180, 104); s.at(c, T[0][0], 110); await s.wait(700);
      const x = s.mark(false, T[0][0] + 56, 96); m.set(94, true); await s.shake(c, T[0][0], 110); await s.wait(900); x.style.opacity = 0; s.at(c, 480, 250); m.set(94);
      await s.wait(700); await s.click(cur, 200, 314); s.at(c, K[0][0], 322); await s.wait(700); s.mark(true, K[0][0] + 56, 306);
    } },
  { title: "You win when it runs on Nour’s laptop", bg: "#33466b", alt: "The files travel to Nour's laptop and four tests pass",
    body: "<p>After the last file, Nour copies your repo and runs its tests. Finish with <b>70 trust</b> or more. With less, you replay only the files you missed.</p><p>Then the repo is yours to keep, with its real git history.</p>",
    async play(s) {
      const lap = s.laptop(440, 300); s.person(570, 250, "#2cacd1", "Nour"); lap.type([["$ git clone", "#dfe8f4"]]);
      const cs = ["a.py", "test_a.py", "x.yml", "README"].map((n, i) => { const c = s.cube(n, 42); s.at(c, 90 + (i % 2) * 74, 200 + i * 40); return c; });
      await s.wait(800); for (const c of cs) { s.at(c, 440, 220, 0.2); await s.wait(260); c.style.opacity = 0; }
      const L = [["$ pytest", "#dfe8f4"]]; for (const t of ["pickup-dropoff", "distance", "zero trip", "negative trip"]) { L.push(["✓ " + t, "#33cec0"]); lap.type(L); await s.wait(380); }
      const t = s.tag("It runs!", 440, 130, 24); s.pop(t, 440, 130);
    } }
];
