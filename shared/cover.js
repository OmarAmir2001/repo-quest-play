/* The animated cover before each level: goal, how to play, rules, how to win.
   Quest.cover(level, slides, onStart). A slide is {title, body, bg, play(stage)}.
   play() acts the slide out on a small stage and loops until the player moves on. */
(function () {
  const Q = window.Quest, $ = Q.$, esc = Q.esc;
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;

  class Stage {
    constructor(svg) { this.svg = svg; this.live = true; }
    reset() { this.svg.innerHTML = Q.grid("gridC", 640, 460); }
    add(html, x = 0, y = 0) { const e = Q.svgG("mv", html); this.svg.append(e); this.at(e, x, y); return e; }
    at(e, x, y, s = 1) { e.style.transform = `translate(${x}px,${y}px) scale(${s})`; }
    async wait(ms) { if (calm) ms = Math.min(ms, 400); await new Promise((r) => setTimeout(r, ms)); if (!this.live) throw "stop"; }
    // ---- props, each drawn around its own 0,0
    cube(name, s = 34) { return this.add(Q.isoBox(Q.isoAt(0, 0), -s / 2, -s / 2, 0, s, s, s * 0.85, Q.fileColor(name), 2)); }
    plot(x, y, label, fill = "var(--plot)", s = 104) { return this.add(Q.isoBox(Q.isoAt(0, 0), -s / 2, -s / 2, -10, s, s, 10, fill, 2.4) + (label ? Q.tag(0, s / 2 + 20, label, 15) : ""), x, y); }
    tree(x, y, rows) { // rows: [indent, name]; returns the middle of each row
      return rows.map(([d, name, risk], i) => { const yy = y + i * 46, xx = x + d * 30; this.add(`${d ? `<path d="M-16 ${i && rows[i - 1][0] < d ? -24 : -46} V0 H-3" fill="none" stroke="#fff" stroke-width="2.4"/>` : ""}<rect x="0" y="-19" width="${name.length * 10.6 + 48}" height="38" rx="10" fill="${risk ? "#ffb3bb" : "#fff"}" stroke="#08142e" stroke-width="2.2"/><path d="M12 -8 h8 l3 4 h11 v13 h-22 Z" fill="${risk ? "#ff6b7a" : "#2cacd1"}" stroke="#08142e" stroke-width="1.8" stroke-linejoin="round"/><text x="42" y="6" font-size="17" font-weight="700" fill="#08142e">${esc(name)}</text>`, xx, yy); return [xx + name.length * 10.6 + 78, yy]; });
    }
    tag(text, x, y, fs = 15) { return this.add(Q.tag(0, 0, text, fs), x, y); }
    cursor(x, y) { return this.add('<path d="M0 0 L0 27 L7 21 L12 32 L17 30 L12 19 L21 19 Z" fill="#fff" stroke="#08142e" stroke-width="2.4" stroke-linejoin="round"/>', x, y); }
    person(x, y, fill, name) { return this.add(`<rect x="-17" y="-52" width="34" height="50" rx="17" fill="${fill}" stroke="#08142e" stroke-width="2.6"/><circle cx="0" cy="-68" r="16" fill="#fff" stroke="#08142e" stroke-width="2.6"/>${name ? Q.tag(0, 18, name, 14) : ""}`, x, y); }
    laptop(x, y) {
      const e = this.add('<rect x="-92" y="-118" width="184" height="118" rx="10" fill="#08142e" stroke="#fff" stroke-width="4"/><path d="M-112 4 h224 l14 16 h-252 Z" fill="#fff" stroke="#08142e" stroke-width="2.4" stroke-linejoin="round"/><g class="scr"></g>', x, y);
      e.type = (lines) => { $(".scr", e).innerHTML = lines.map(([t, c], i) => `<text x="-78" y="${-91 + i * 21}" font-size="14" font-weight="700" fill="${c || "#fff"}">${esc(t)}</text>`).join(""); };
      return e;
    }
    meter(x, y) {
      const e = this.add('<rect x="-62" y="-30" width="124" height="62" rx="12" fill="#fff" stroke="#08142e" stroke-width="2.6"/><text x="0" y="-9" text-anchor="middle" font-size="13" fill="#08142e">trust</text><text class="n" x="0" y="20" text-anchor="middle" font-size="26" font-weight="800" fill="#08142e">100</text>', x, y);
      e.set = (n, bad) => { $(".n", e).textContent = n; $("rect", e).setAttribute("fill", bad ? "#ffb3bb" : "#fff"); };
      return e;
    }
    mark(ok, x, y) { const e = this.add(`<circle r="21" fill="${ok ? "#33cec0" : "#ff6b7a"}" stroke="#08142e" stroke-width="2.6"/><path d="${ok ? "M-9 0 L-3 8 L10 -8" : "M-8 -8 L8 8 M8 -8 L-8 8"}" fill="none" stroke="${ok ? "#08142e" : "#fff"}" stroke-width="4.4" stroke-linecap="round"/>`, x, y); this.pop(e, x, y); return e; }
    pop(e, x, y) { e.style.transition = "none"; this.at(e, x, y, 0.2); void e.getBoundingClientRect(); e.style.transition = ""; this.at(e, x, y); }
    async click(c, x, y) { this.at(c, x, y); await this.wait(750); this.at(c, x, y, 0.8); await this.wait(140); this.at(c, x, y); }
    async shake(e, x, y) { for (const d of [-14, 12, -8, 0]) { e.style.transitionDuration = ".09s"; this.at(e, x + d, y); await this.wait(95); } e.style.transitionDuration = ""; }
  }

  // play a scene again and again until somebody sets live to false
  Q.act = (svg, play) => {
    const me = new Stage(svg);
    (async () => { try { do { me.reset(); await play(me); await me.wait(1900); } while (!calm); } catch (e) { if (e !== "stop") throw e; } })();
    return me;
  };

  Q.cover = function (level, slides, onStart) {
    Q.hush();
    const d = document.createElement("dialog"), first = !!onStart;
    let i = 0, stage = null;
    d.className = "cover"; d.setAttribute("aria-label", "How to play");
    document.body.append(d);
    const shut = () => { if (stage) stage.live = false; d.close(); d.remove(); };
    const go = (n) => {
      if (stage) stage.live = false;
      i = n;
      const s = slides[i], last = i === slides.length - 1, me = Q.save.player || {};
      d.innerHTML = `<div class="show" style="background:${s.bg}"><svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(s.alt)}"></svg></div>
        <form class="say"><p class="kick">${Q.config.levels[level].label || "Level " + level}: ${Q.config.levels[level].name}. ${["The goal", "How to play", "The rules", "How you win"][i]}</p><h1>${s.title}</h1><div>${s.body}
        ${last && first ? `<div class="fields"><div><label for="pn">Your name</label><input id="pn" type="text" required maxlength="60" value="${esc(me.name || "")}" autocomplete="name"></div><div><label for="pe">Your GitHub email</label><input id="pe" type="email" required value="${esc(me.email || "")}" autocomplete="email"></div></div><p class="small muted" style="font-size:12.5px;margin-top:8px">Git signs each commit with these, and a public repo shows them. They stay in this browser until you publish.</p>` : ""}</div>
        <div class="nav">${i ? `<button type="button" class="btn" data-go="${i - 1}">Back</button>` : ""}<button class="btn go" id="coverNext">${last ? (first ? "Start playing" : "Back to the game") : "Next"}</button>${last ? "" : `<button type="button" class="btn" data-go="${slides.length - 1}" style="border-color:transparent">Skip</button>`}
        <span class="dots">${slides.map((x, n) => `<button type="button" data-go="${n}" aria-label="Scene ${n + 1}" ${n === i ? "aria-current" : ""}></button>`).join("")}</span></div></form>`;
      d.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => go(+b.dataset.go)));
      $("form", d).onsubmit = (e) => {
        e.preventDefault();
        if (!last) return go(i + 1);
        if (first) {
          const clean = (t) => t.replace(/[<>\n]/g, "").trim();
          Q.save.player = { name: clean($("#pn", d).value) || "Player One", email: clean($("#pe", d).value) }; Q.store();
        }
        shut(); if (first) onStart();
      };
      $("#coverNext", d).focus({ preventScroll: true });
      stage = Q.act($("svg", d), s.play);
    };
    d.addEventListener("cancel", (e) => { e.preventDefault(); if (!first) shut(); });
    d.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight" && i < slides.length - 1) go(i + 1);
      if (e.key === "ArrowLeft" && i) go(i - 1);
    });
    d.showModal(); go(0);
    Q.python.boot().catch(() => {}); // warm up Python while they watch
  };
})();
