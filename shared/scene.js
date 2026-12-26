/* Isometric drawing, same projection as the course pages (engine.js).
   Quest.City  - a repo as a small town: one plot per folder, one cube per file
   Quest.block - one commit as a block, for the history line */
(function () {
  const Q = window.Quest, NS = "http://www.w3.org/2000/svg", C = 0.866;
  const esc = (Q.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const isoAt = (Q.isoAt = (ox, oy) => (x, y, z = 0) => [ox + (x - y) * C, oy + (x + y) * 0.5 - z]);
  const box = (Q.isoBox = function (iso, x, y, z, w, d, h, fill, sw = 2) {
    const P = (l) => l.map((p) => iso(...p).map((n) => n.toFixed(1)).join(",")).join(" ");
    const st = `stroke="var(--line)" stroke-width="${sw}" stroke-linejoin="round"`;
    const left = P([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]);
    const right = P([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]);
    const top = P([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]);
    return `<polygon points="${left}" fill="${fill}" ${st}/><polygon points="${left}" fill="#08142e" opacity=".16" style="stroke:none"/>` +
      `<polygon points="${right}" fill="${fill}" ${st}/><polygon points="${right}" fill="#08142e" opacity=".3" style="stroke:none"/><polygon points="${top}" fill="${fill}" ${st}/>`;
  });
  const g = (Q.svgG = (cls, html) => { const e = document.createElementNS(NS, "g"); e.setAttribute("class", cls); e.innerHTML = html; return e; });
  Q.grid = (id, w, h) => `<defs><pattern id="${id}" width="34.64" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 L17.32 0 L34.64 10 L17.32 20 Z" fill="none" stroke="#fff" stroke-opacity=".13"/></pattern></defs><rect x="-700" y="-400" width="${w + 1400}" height="${h + 800}" fill="url(#${id})"/>`;
  Q.fileColor = (p) => /\.env$|\.pkl$|\.parquet$|pycache/.test(p) ? "var(--f-risk)" : /test_/.test(p) ? "var(--f-test)" : /\.py$/.test(p) ? "var(--f-code)" : /\.(ya?ml|toml)$|\.gitignore|\.dvc$|\.env\.example$/.test(p) ? "var(--f-set)" : /\.ipynb$/.test(p) ? "var(--f-book)" : "var(--f-word)";
  Q.legend = [["code", "code"], ["test", "tests"], ["set", "settings"], ["word", "text"], ["risk", "risky"]].map(([k, t]) => `<span><i class="dot" style="background:var(--f-${k})"></i>${t}</span>`).join("");
  Q.tag = (x, y, text, fs = 13) => { const w = text.length * fs * 0.61 + 18; return `<rect x="${x - w / 2}" y="${y - fs * 0.85}" width="${w}" height="${fs * 1.75}" rx="${fs * 0.85}" fill="#fff"/><text x="${x}" y="${y + fs * 0.38}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#08142e">${esc(text)}</text>`; };

  // plots: [{key, label, col, row, fill}] on a 3 x 3 town
  Q.City = class {
    constructor(svg, plots, onPick, view = "0 16 700 380", fs = 13) {
      svg.setAttribute("viewBox", view); svg.innerHTML = Q.grid("gridA", 700, 440);
      this.iso = isoAt(350, 196); this.plots = {}; this.cubes = new Map(); this.taken = {};
      const S = 84, GAP = 112, layers = [];
      const wire = (e, key) => { if (onPick) { e.setAttribute("data-plot", key); e.addEventListener("click", () => onPick(key)); } };
      for (const p of [...plots].sort((a, b) => a.col + a.row - b.col - b.row)) {
        const x = (p.col - 1) * GAP - S / 2, y = (p.row - 1) * GAP - S / 2;
        const ground = g("plot", box(this.iso, x, y, 0, S, S, 9, p.fill || "var(--plot)")), cubes = g("cubes", "");
        svg.append(ground, cubes);
        this.plots[p.key] = { x, y, cubes, ground }; this.taken[p.key] = [];
        layers.push([p, x, y]); wire(ground, p.key); wire(cubes, p.key);
      }
      for (const [p, x, y] of layers) { const [lx, ly] = this.iso(x + S, y + S), l = g("label", Q.tag(lx, ly + 7, p.label, fs)); svg.append(l); wire(l, p.key); }
    }
    // files: [{path, plot, state}] - draws the town so that it matches this list
    show(files) {
      const want = new Map(files.map((f) => [f.path, f]));
      for (const [path, c] of this.cubes) if (!want.has(path) || want.get(path).plot !== c.plot) { c.el.remove(); this.taken[c.plot][c.slot] = null; this.cubes.delete(path); }
      for (const f of files) {
        let c = this.cubes.get(f.path);
        if (!c) {
          const list = this.taken[f.plot]; let slot = list.findIndex((v) => !v); if (slot < 0) slot = list.length;
          list[slot] = f.path;
          const { x, y, cubes } = this.plots[f.plot], n = [4, 5, 7, 1, 3, 2, 6, 8, 0][slot % 9], z = 9 + Math.floor(slot / 9) * 17;
          const el = g("cube new", `<title>${esc(f.path)}</title>` + box(this.iso, x + 8 + (n % 3) * 24, y + 8 + Math.floor(n / 3) * 24, z, 20, 20, 18, Q.fileColor(f.path), 1.6));
          const depth = Math.floor(slot / 9) * 10 + (n % 3) + Math.floor(n / 3); // back to front
          el.dataset.depth = depth;
          cubes.insertBefore(el, [...cubes.children].find((k) => +k.dataset.depth > depth) || null);
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("new")));
          this.cubes.set(f.path, (c = { el, slot, plot: f.plot }));
        }
        c.el.classList.toggle("untracked", f.state === "untracked" || f.state === "ignored");
        c.el.classList.toggle("staged", f.state === "staged");
      }
    }
  };
  Q.flagFill = (f) => (f === "pass" ? "#33cec0" : f === "fail" ? "#ff6b7a" : "var(--plot)");
  Q.block = (flag) => `<svg viewBox="0 0 86 70" aria-hidden="true" style="--line:#08142e">${box(isoAt(43, 24), 0, 0, 0, 42, 42, 20, Q.flagFill(flag), 2)}<text x="43" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#08142e">${flag === "pass" ? "✓" : flag === "fail" ? "✕" : "?"}</text></svg>`;
})();
