/* The four scenes before level 1. */
(function () {
  const btn = (s, t, x, y, w = 190) => s.add(`<rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="13" fill="#fff" stroke="#08142e" stroke-width="2.4"/><text x="0" y="6" text-anchor="middle" font-size="16" font-weight="700" fill="#08142e">${Quest.esc(t)}</text>`, x, y);
  const line = (s, x1, y1, x2, y2, c) => s.add(`<path d="M${x1} ${y1} C${x1 + 60} ${y1} ${x2 - 60} ${y2} ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="8" fill="${c}"/><circle cx="${x2}" cy="${y2}" r="8" fill="${c}"/>`);
  Quest.slides = [
    { title: "Start from zero", bg: "#08142e", alt: "Words like repo and commit appear and join together into one block",
      body: "<p>No git? No Python project before? This level is for you. Nothing to install.</p><p><b>Your goal:</b> learn the words, run your first lines of Python, and put the git commands in order.</p>",
      async play(s) {
        const W = [["repo", 150, 110, "#33cec0"], ["commit", 470, 90, "#2cacd1"], ["push", 110, 330, "#f5a623"], ["test", 530, 320, "#ff6b7a"], ["README", 330, 390, "#a78bfa"]];
        const e = W.map(([t, x, y]) => { const g = s.tag(t, x, y, 24); s.pop(g, x, y); return g; }); await s.wait(900);
        for (const g of e) { s.at(g, 320, 215, 0.3); await s.wait(170); g.style.opacity = 0; }
        const c = s.add(Quest.isoBox(Quest.isoAt(0, 0), -70, -70, 0, 140, 140, 90, "#33cec0", 3), 320, 260); s.pop(c, 320, 260); await s.wait(500);
        const t = s.tag("your first repo", 320, 400, 22); s.pop(t, 320, 400);
      } },
    { title: "Connect. Fill in. Put in order.", bg: "#0d9c90", alt: "A line is drawn between two boxes, then a snippet drops into an empty place in a cell and it runs",
      body: "<ol><li><b class=\"num\">1</b><span><b>Connect the two.</b> Click a word, then its meaning. Or draw a line between them.</span></li><li><b class=\"num\">2</b><span><b>Fill the cell.</b> Pick the snippet that belongs in the gap. Python runs it for real.</span></li><li><b class=\"num\">3</b><span><b>Put it in order.</b> Click the commands in the order you would type them.</span></li></ol>",
      async play(s) {
        const a = btn(s, "README.md", 140, 80), b = btn(s, ".env", 140, 160), c = btn(s, "secret keys", 500, 80), d = btn(s, "front page", 500, 160), cur = s.cursor(560, 420);
        await s.wait(500); await s.click(cur, 215, 84); await s.click(cur, 440, 164); line(s, 235, 80, 405, 160, "#f5a623"); await s.wait(700);
        const cell = s.add('<rect x="-240" y="-42" width="480" height="84" rx="14" fill="#fff" stroke="#08142e" stroke-width="2.4"/><text x="-215" y="7" font-size="20" font-weight="700" fill="#08142e">print(</text><rect x="-138" y="-18" width="190" height="36" rx="9" fill="#eef3f9" stroke="#f5a623" stroke-width="3" stroke-dasharray="7 5"/><text x="58" y="7" font-size="20" font-weight="700" fill="#08142e">)</text>', 320, 270);
        const p = btn(s, 'trip["km"]', 230, 390, 170), q = btn(s, "trip.km", 430, 390, 140); await s.wait(600); await s.click(cur, 240, 396); s.at(p, 277, 270); await s.wait(700);
        const o = s.tag("2.5", 510, 270, 22); s.pop(o, 510, 270); await s.wait(700);
      } },
    { title: "Mistakes are cheap here", bg: "#0e7c99", alt: "A wrong snippet shows Python's own error, then the right one works",
      body: "<ul><li><b>free</b><span>Hints. A hint <b>marks the spot</b> you should look at. <b>No timer.</b></span></li><li><b class=\"cost\">−3</b><span>A wrong connection, snippet or order. You see what went wrong and try again.</span></li><li><b class=\"cost\">0</b><span>No trust left: the boss shows you the door. You study, and you start this level again.</span></li></ul><p>When a snippet is wrong, you see <b>Python’s own error</b>. Read it. Reading errors is half the job.</p>",
      async play(s) {
        const m = s.meter(530, 80), lap = s.laptop(250, 260); lap.type([["trip.km", "#e6edf7"]]); await s.wait(1000);
        lap.type([["trip.km", "#e6edf7"], ["AttributeError", "#ff8c98"], ["no attribute 'km'", "#ff8c98"]]); m.set(97, true); await s.shake(lap, 250, 260); await s.wait(1300); m.set(97);
        const t = s.tag("Ah, square brackets!", 470, 320, 18); s.pop(t, 470, 320); await s.wait(700); lap.type([['trip["km"]', "#e6edf7"], ["2.5", "#33cec0"]]); s.mark(true, 390, 170);
      } },
    { title: "You win after eight short rounds", bg: "#33466b", alt: "Eight dots fill up and a notebook appears",
      body: "<p>Your answers are saved in a <b>real notebook</b>, inside a <b>real git repo</b>, and you can take both home. Then you are ready for level 2.</p>",
      async play(s) {
        for (let i = 0; i < 8; i++) s.add('<circle r="17" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-width="2.4"/>', 75 + i * 70, 110); await s.wait(300);
        for (let i = 0; i < 8; i++) { s.pop(s.add('<circle r="17" fill="#33cec0" stroke="#08142e" stroke-width="2.4"/>'), 75 + i * 70, 110); await s.wait(200); }
        const c = s.cube("a.ipynb", 90); s.pop(c, 320, 300); const t = s.tag("basics.ipynb", 320, 390, 20); s.pop(t, 320, 390);
      } }
  ];
})();
