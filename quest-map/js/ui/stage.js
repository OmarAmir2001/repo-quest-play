/* A small stage for the animated scenes. Quest.act(svg, play) plays a scene again and again
   until somebody sets live to false. play(stage) is an async function that uses the props below. */
(function () {
  const Q = window.Quest,
    { $, esc } = Q,
    INK = "#08142e";

  class Stage {
    constructor(svg) {
      this.svg = svg;
      this.live = true;
    }
    reset() {
      this.svg.innerHTML = Q.grid("gridC", 640, 460);
    }
    add(html, x = 0, y = 0) {
      const e = Q.svgG("mv", html);
      this.svg.append(e);
      this.at(e, x, y);
      return e;
    }
    at(e, x, y, scale = 1) {
      e.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    }
    async wait(ms) {
      await new Promise((done) => setTimeout(done, Q.calm() ? Math.min(ms, 400) : ms));
      if (!this.live) throw "stop";
    }

    // ---- props, each drawn around its own 0,0
    cube(name, s = 34) {
      return this.add(Q.isoBox(Q.isoAt(0, 0), -s / 2, -s / 2, 0, s, s, s * 0.85, Q.fileColor(name), 2));
    }
    tag(text, x, y, size = 15) {
      return this.add(Q.tag(0, 0, text, size), x, y);
    }
    person(who, x, y) {
      return this.add(Q.drawPerson(who), x, y);
    }
    // what somebody says. The tail points down to the left
    bubble(text, x, y) {
      const lines = wrap(text, 27),
        height = lines.length * 29 + 30,
        width = Math.max(...lines.map((l) => l.length)) * 11.2 + 44;
      const e = this.add(
        `<path d="M34 ${-height} H${width - 18} q18 0 18 18 V-18 q0 18 -18 18 H64 L30 26 V0 q-18 0 -18 -18 V${18 - height} q0 -18 18 -18 Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <text font-size="21" font-weight="700" fill="${INK}">${lines.map((_, i) => `<tspan x="34" y="${-height + 38 + i * 29}"></tspan>`).join("")}</text>`,
        x,
        y
      );
      const rows = [...e.querySelectorAll("tspan")];
      e.write = async () => {
        for (const [i, line] of lines.entries())
          for (const word of line.split(" ")) {
            rows[i].textContent += (rows[i].textContent ? " " : "") + word;
            await this.wait(110);
          }
      };
      return e;
    }
    laptop(x, y) {
      const e = this.add(
        `<rect x="-92" y="-118" width="184" height="118" rx="10" fill="${INK}" stroke="#fff" stroke-width="4"/><path d="M-112 4 h224 l14 16 h-252 Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><g class="scr"></g>`,
        x,
        y
      );
      e.type = (lines) => {
        $(".scr", e).innerHTML = lines
          .map(
            ([text, colour], i) =>
              `<text x="-78" y="${-91 + i * 21}" font-size="14" font-weight="700" fill="${colour || "#fff"}">${esc(text)}</text>`
          )
          .join("");
      };
      return e;
    }
    meter(x, y) {
      const e = this.add(
        `<rect x="-62" y="-30" width="124" height="62" rx="12" fill="#fff" stroke="${INK}" stroke-width="2.6"/><text x="0" y="-9" text-anchor="middle" font-size="13" fill="${INK}">trust</text><text class="n" x="0" y="20" text-anchor="middle" font-size="26" font-weight="800" fill="${INK}">100</text>`,
        x,
        y
      );
      e.set = (n, bad) => {
        $(".n", e).textContent = n;
        $("rect", e).setAttribute("fill", bad ? "#ffb3bb" : "#fff");
      };
      return e;
    }
    mark(ok, x, y) {
      const e = this.add(
        `<circle r="21" fill="${ok ? "#33cec0" : "#ff6b7a"}" stroke="${INK}" stroke-width="2.6"/><path d="${ok ? "M-9 0 L-3 8 L10 -8" : "M-8 -8 L8 8 M8 -8 L-8 8"}" fill="none" stroke="${ok ? INK : "#fff"}" stroke-width="4.4" stroke-linecap="round"/>`,
        x,
        y
      );
      this.pop(e, x, y);
      return e;
    }

    // ---- moves
    pop(e, x, y) {
      e.style.transition = "none";
      this.at(e, x, y, 0.2);
      void e.getBoundingClientRect();
      e.style.transition = "";
      this.at(e, x, y);
    }
    async shake(e, x, y) {
      for (const d of [-14, 12, -8, 0]) {
        e.style.transitionDuration = ".09s";
        this.at(e, x + d, y);
        await this.wait(95);
      }
      e.style.transitionDuration = "";
    }
  }

  const wrap = (text, max) => {
    const lines = [""];
    for (const word of text.split(" ")) {
      const last = lines[lines.length - 1];
      if (last && (last + " " + word).length > max) lines.push(word);
      else lines[lines.length - 1] = last ? last + " " + word : word;
    }
    return lines;
  };

  Q.act = (svg, play) => {
    const stage = new Stage(svg);
    (async () => {
      try {
        do {
          stage.reset();
          await play(stage);
          await stage.wait(1900);
        } while (!Q.calm());
      } catch (e) {
        if (e !== "stop") throw e;
      }
    })();
    return stage;
  };
})();
