/* The four scenes before level 4.  */
(function () {
  const Q = Quest;
  const row = (s, flags, y, x0 = 90, gap = 92) => flags.map((f, i) => { const e = s.add("", x0 + i * gap, y); e.set = (v) => { e.innerHTML = Q.isoBox(Q.isoAt(0, 0), -26, -26, 0, 52, 52, 24, Q.flagFill(v), 2.4) + `<text y="-19" text-anchor="middle" font-size="22" font-weight="800" fill="#08142e">${v === "pass" ? "✓" : v === "fail" ? "✕" : "?"}</text>`; }; e.set(f); return e; });
  Q.slides = [
    { title: "Something broke, and you are on call", bg: "#08142e", alt: "A row of commits, and an alarm starts flashing over the newest one",
      body: "<p>Every block is one commit: one saved change, oldest on the left. The newest one is what the company runs, and it is broken.</p><p><b>Your goal:</b> answer three alerts, one after another, until it is safe again.</p>",
      async play(s) {
        const r = row(s, [0, 0, 0, 0, 0, 0], 270); s.tag("oldest", 90, 340, 14); s.tag("newest", 550, 340, 14); await s.wait(1000);
        r[5].set("fail"); const a = s.add('<path d="M0 -40 L38 26 H-38 Z" fill="#ff6b7a" stroke="#08142e" stroke-width="3" stroke-linejoin="round"/><path d="M0 -16 v20 M0 13 v3" stroke="#fff" stroke-width="7" stroke-linecap="round"/>', 550, 150);
        for (let i = 0; i < 4; i++) { s.pop(a, 550, 150); await s.wait(420); }
        s.person(330, 200, "#f5a623", "You");
      } },
    { title: "Find it, explain it, fix it", bg: "#0d9c90", alt: "The cursor tests blocks, finds where green turns red, undoes that commit and the newest turns green",
      body: "<p>There is <b>one question at a time</b>. Every alert goes the same way:</p><ol><li><b class=\"num\">1</b><span><b>Find it.</b> Click the block, the file or the line where it goes wrong.</span></li><li><b class=\"num\">2</b><span><b>Explain it.</b> Click the reason.</span></li><li><b class=\"num\">3</b><span><b>Fix it.</b> Choose the right command, or write the right rule.</span></li></ol>",
      async play(s) {
        const r = row(s, [0, 0, 0, 0, 0], 230), cur = s.cursor(560, 400), note = s.tag("test the newest", 320, 110, 19), say = (t) => { note.innerHTML = Q.tag(0, 0, t, 19); };
        await s.wait(500); await s.click(cur, 470, 226); r[4].set("fail"); await s.wait(700);
        say("test one in the middle"); await s.click(cur, 286, 226); r[2].set("pass"); await s.wait(700);
        say("test between them"); await s.click(cur, 378, 226); r[3].set("fail"); await s.wait(600);
        say("found it: this change broke it"); s.pop(s.add('<circle r="50" fill="none" stroke="#ff6b7a" stroke-width="7"/>'), 366, 218); await s.wait(1400);
        say("undo it with a new commit"); const n = row(s, ["pass"], 230, 550)[0]; s.pop(n, 550, 230);
      } },
    { title: "Looking is free. Guessing is not", bg: "#0e7c99", alt: "A wrong claim lowers trust, then a tested fix is accepted",
      body: "<ul><li><b>free</b><span>Testing blocks, pointing at a git command to read what it does, and hints. <b>No timer.</b></span></li><li><b class=\"cost\">−5</b><span>A wrong answer. You see why it is wrong, and you try again.</span></li><li><b class=\"cost\">0</b><span>No trust left: the boss shows you the door. You study, and you start this level again.</span></li></ul><p><b>Careful:</b> the three alerts sound alike, but each has a different cause. The same fix will not work twice.</p>",
      async play(s) {
        const nour = s.person(480, 330, "#a78bfa", "Nour"), m = s.meter(480, 110); s.person(170, 330, "#f5a623", "You");
        const r = row(s, ["fail"], 145, 170)[0]; const t = s.tag("It’s fixed!", 170, 222, 18); s.pop(t, 170, 222); await s.wait(1000);
        const x = s.mark(false, 400, 240); m.set(95, true); await s.shake(m, 480, 110); await s.wait(1000); x.style.opacity = 0; t.style.opacity = 0; m.set(95); await s.wait(400);
        const u = s.tag("I test it first…", 170, 222, 18); s.pop(u, 170, 222); await s.wait(800); r.set("pass"); s.pop(r, 170, 145); await s.wait(500); s.mark(true, 400, 240);
      } },
    { title: "You win when all three alerts are closed", bg: "#33466b", alt: "Three alarm lights turn into ticks",
      body: "<p>After every fix, the tests run on a fresh copy. When the newest block is green, the alert is closed. Close all three and the repo is yours.</p>",
      async play(s) {
        const A = [150, 320, 490].map((x) => s.add('<path d="M0 -44 L42 28 H-42 Z" fill="#ff6b7a" stroke="#08142e" stroke-width="3" stroke-linejoin="round"/><path d="M0 -18 v22 M0 15 v3" stroke="#fff" stroke-width="7" stroke-linecap="round"/>', x, 170));
        const r = row(s, ["fail"], 330, 320)[0]; await s.wait(800);
        for (const [i, a] of A.entries()) { a.style.opacity = 0; const m = s.mark(true, 0, 0), x = [150, 320, 490][i]; s.pop(m, x, 165); s.at(m, x, 165, 1.7); await s.wait(700); }
        r.set("pass"); s.pop(r, 320, 330); const t = s.tag("safe to ship", 320, 400, 20); s.pop(t, 320, 400);
      } }
  ];
})();
