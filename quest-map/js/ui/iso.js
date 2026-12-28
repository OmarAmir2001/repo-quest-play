/* Isometric drawing, the same projection as on the course pages: boxes, a grid, and name tags. */
(function () {
  const Q = window.Quest,
    NS = "http://www.w3.org/2000/svg",
    C = 0.866;
  const esc = Q.esc;
  Q.isoAt =
    (ox, oy) =>
    (x, y, z = 0) => [ox + (x - y) * C, oy + (x + y) * 0.5 - z];
  Q.isoBox = function (iso, x, y, z, w, d, h, fill, sw = 2) {
    const P = (l) =>
      l
        .map((p) =>
          iso(...p)
            .map((n) => n.toFixed(1))
            .join(",")
        )
        .join(" ");
    const st = `stroke="var(--line)" stroke-width="${sw}" stroke-linejoin="round"`;
    const left = P([
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h]
    ]);
    const right = P([
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h]
    ]);
    const top = P([
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h]
    ]);
    return (
      `<polygon points="${left}" fill="${fill}" ${st}/><polygon points="${left}" fill="#08142e" opacity=".16" style="stroke:none"/>` +
      `<polygon points="${right}" fill="${fill}" ${st}/><polygon points="${right}" fill="#08142e" opacity=".3" style="stroke:none"/><polygon points="${top}" fill="${fill}" ${st}/>`
    );
  };
  Q.svgG = (cls, html) => {
    const e = document.createElementNS(NS, "g");
    e.setAttribute("class", cls);
    e.innerHTML = html;
    return e;
  };
  Q.grid = (id, w, h) =>
    `<defs><pattern id="${id}" width="34.64" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 L17.32 0 L34.64 10 L17.32 20 Z" fill="none" stroke="#fff" stroke-opacity=".13"/></pattern></defs><rect x="-700" y="-400" width="${w + 1400}" height="${h + 800}" fill="url(#${id})"/>`;
  Q.fileColor = (p) =>
    /\.env$|\.pkl$|\.parquet$|pycache/.test(p)
      ? "var(--f-risk)"
      : /test_/.test(p)
        ? "var(--f-test)"
        : /\.py$/.test(p)
          ? "var(--f-code)"
          : /\.(ya?ml|toml)$|\.gitignore|\.dvc$|\.env\.example$/.test(p)
            ? "var(--f-set)"
            : /\.ipynb$/.test(p)
              ? "var(--f-book)"
              : "var(--f-word)";
  Q.tag = (x, y, text, fs = 13) => {
    const w = text.length * fs * 0.61 + 18;
    return `<rect x="${x - w / 2}" y="${y - fs * 0.85}" width="${w}" height="${fs * 1.75}" rx="${fs * 0.85}" fill="#fff"/><text x="${x}" y="${y + fs * 0.38}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#08142e">${esc(text)}</text>`;
  };
})();
