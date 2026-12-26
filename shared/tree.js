/* A folder tree, the way an editor shows it.
   Quest.tree(items, leaf): items are paths ("src/prodml/a.py"); leaf(path, name) returns the row's HTML.
   Quest.targets(...): the same tree with folders you can click or drop a file on. */
(function () {
  const Q = window.Quest, esc = Q.esc;
  Q.folderIcon = (c = "var(--hot)") => `<svg width="18" height="15" viewBox="0 0 18 15" aria-hidden="true"><path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h4L8.5 3h7A1.5 1.5 0 0 1 17 4.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 1 12.500Z" fill="${c}" stroke="var(--ink)" stroke-width="1.2"/></svg>`;
  Q.fileIcon = (p) => `<svg width="14" height="17" viewBox="0 0 14 17" aria-hidden="true"><path d="M1.500 1h7L13 5.500V16H1.500Z" fill="${Q.fileColor(p)}" stroke="var(--ink)" stroke-width="1.200" stroke-linejoin="round"/></svg>`;
  function nest(paths) {
    const root = { dirs: {}, files: [] };
    for (const p of paths) { let n = root; const parts = p.split("/"), last = parts.pop(); let at = ""; for (const d of parts) { at += d + "/"; n = n.dirs[d] = n.dirs[d] || { dirs: {}, files: [], path: at }; } if (last) n.files.push([p, last]); }
    return root;
  }
  // folders: extra folder paths to show even when they are empty
  Q.tree = function (rootName, paths, { folders = [], leaf, dir, root }) {
    const walk = (n) => {
      const d = Object.keys(n.dirs).sort().map((k) => `<li>${dir(n.dirs[k].path, k + "/")}${walk(n.dirs[k])}</li>`);
      const f = n.files.sort((a, b) => (a[1] < b[1] ? -1 : 1)).map(([p, name]) => leaf(p, name));
      return d.length + f.length ? `<ul>${d.join("")}${f.join("")}</ul>` : "";
    };
    return `<ul class="tree"><li>${root(rootName)}${walk(nest([...paths, ...folders]))}</li></ul>`;
  };
})();
