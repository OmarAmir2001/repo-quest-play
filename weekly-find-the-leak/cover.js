/* The four scenes before the weekly quest. */
Quest.slides = [
  { title: "This model is too good to be true", bg: "#08142e", alt: "A score climbs to 1.00 while Salma celebrates and Nour doubts it",
    body: "<p>Salma’s model predicts which online orders will be returned. Her notebook says it is <b>perfect</b>. Nour does not believe it, and she is right.</p><p><b>Your goal:</b> find out why the score is too high, and make it honest.</p>",
    async play(s) {
      const m = s.laptop(320, 280); s.person(110, 290, "#f5a623", "Salma"); s.person(540, 290, "#a78bfa", "Nour");
      for (const n of ["0.71", "0.86", "0.95", "1.00"]) { m.type([["score", "#a3b1c6"], [n, "#33cec0"]]); await s.wait(450); }
      const a = s.tag("Perfect!", 110, 170, 18); s.pop(a, 110, 170); await s.wait(900); const b = s.tag("Too perfect.", 540, 170, 18); s.pop(b, 540, 170); await s.wait(900);
    } },
  { title: "Run it, change it, run it again", bg: "#0d9c90", alt: "Notebook cells run one after another, then one word is removed and they run again",
    body: "<ol><li><b class=\"num\">1</b><span><b>Run the cells</b> from top to bottom. Press ▶ or Shift+Enter.</span></li><li><b class=\"num\">2</b><span><b>Look at the columns.</b> Ask of each one: do we know this <b>before</b> the customer decides?</span></li><li><b class=\"num\">3</b><span><b>Change the code</b> and run again. Then try the model on next month.</span></li></ol>",
    async play(s) {
      const C = [90, 190, 290].map((y, i) => s.add(`<rect x="-250" y="-38" width="500" height="76" rx="13" fill="#fff" stroke="#08142e" stroke-width="2.4"/><text x="-228" y="6" font-size="17" font-weight="700" fill="#08142e">In [ ]</text><text class="c" x="-150" y="6" font-size="17" fill="#08142e">${["orders", "features = [ price, days, ??? ]", "model.fit(…)"][i]}</text>`, 320, y)), cur = s.cursor(600, 420);
      await s.wait(500); for (const [i, c] of C.entries()) { await s.click(cur, 110, [94, 194, 294][i]); c.querySelector("text").textContent = `In [${i + 1}]`; await s.wait(200); }
      const t = s.tag("score 1.00", 320, 385, 20); s.pop(t, 320, 385); await s.wait(900); await s.click(cur, 455, 196); C[1].querySelector(".c").textContent = "features = [ price, days ]"; C[1].querySelector("rect").setAttribute("fill", "#fdebcb"); await s.wait(1000);
    } },
  { title: "A high score is not the goal", bg: "#0e7c99", alt: "Two bars: a tall notebook score and a short real score, then both become equal",
    body: "<ul><li><b>free</b><span>Running, changing, breaking, resetting. Hints <b>mark the spot</b>. <b>No timer.</b></span></li><li><b class=\"cost\">−8</b><span>Trying it on next month while the score is still too good.</span></li><li><b class=\"cost\">0</b><span>No trust left: the boss shows you the door. You study, and you start this level again.</span></li></ul><p>A lower score that is <b>true</b> beats a high score that is not.</p>",
    async play(s) {
      const bar = (x, t) => { s.tag(t, x, 385, 16); const g = s.add('<rect x="-55" y="-270" width="110" height="270" rx="12" fill="#fff" fill-opacity=".18"/><rect class="f" x="-55" width="110" rx="12" stroke="#08142e" stroke-width="2.4"/><text x="0" text-anchor="middle" font-size="24" font-weight="800" fill="#fff"></text>', x, 350); g.set = (v, c) => { const f = g.querySelector(".f"), h = 270 * v; f.setAttribute("y", -h); f.setAttribute("height", h); f.setAttribute("fill", c); const l = g.querySelector("text"); l.setAttribute("y", -h - 12); l.textContent = v.toFixed(2); }; g.set(0.02, "#fff"); return g; };
      const a = bar(210, "notebook says"), b = bar(430, "next month"); await s.wait(600); a.set(1, "#f5a623"); await s.wait(700); b.set(0.64, "#ff6b7a"); await s.shake(b, 430, 350); await s.wait(1400);
      a.set(0.73, "#33cec0"); b.set(0.74, "#33cec0"); s.mark(true, 320, 90); await s.wait(900);
    } },
  { title: "You win when both scores agree", bg: "#33466b", alt: "A notebook turns into a repo with a green check",
    body: "<p>One reason is easy to find. There may be another one. Then you take home the notebook, in a repo that checks itself on GitHub.</p><p class=\"small muted\">This quest downloads about 36 MB of Python the first time. Use Wi-Fi if your data is limited.</p>",
    async play(s) {
      const a = s.cube("a.ipynb", 80); s.pop(a, 170, 230); await s.wait(350); const b = s.cube("a.py", 80); s.pop(b, 320, 230); await s.wait(350); const c = s.cube("x.yml", 80); s.pop(c, 470, 230); await s.wait(700);
      for (const [e, x] of [[a, 265], [b, 320], [c, 375]]) s.at(e, x, 230 + (x === 320 ? 32 : 0)); await s.wait(700); const m = s.mark(true, 320, 110); s.at(m, 320, 110, 1.7); const t = s.tag("it holds next month too", 320, 370, 20); s.pop(t, 320, 370);
    } }
];
