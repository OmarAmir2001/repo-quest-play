/* A small, real git. It makes the same blobs, trees and commits that git makes,
   so a hash shown in the game is the hash you get on your laptop and on GitHub.
   Text files only. One branch (main). */
(function () {
  const Q = (window.Quest = window.Quest || {});
  const enc = new TextEncoder(), dec = new TextDecoder();

  function sha1(bytes) {
    const n = bytes.length, words = new Uint32Array((((n + 8) >> 6) + 1) * 16);
    for (let i = 0; i < n; i++) words[i >> 2] |= bytes[i] << (24 - (i % 4) * 8);
    words[n >> 2] |= 0x80 << (24 - (n % 4) * 8);
    words[words.length - 1] = n * 8;
    let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    const w = new Uint32Array(80), rol = (x, s) => (x << s) | (x >>> (32 - s));
    for (let i = 0; i < words.length; i += 16) {
      let [a, b, c, d, e] = h;
      for (let t = 0; t < 80; t++) {
        w[t] = t < 16 ? words[i + t] : rol(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16], 1);
        const f = t < 20 ? (b & c) | (~b & d) : t < 40 ? b ^ c ^ d : t < 60 ? (b & c) | (b & d) | (c & d) : b ^ c ^ d;
        const k = t < 20 ? 0x5a827999 : t < 40 ? 0x6ed9eba1 : t < 60 ? 0x8f1bbcdc : 0xca62c1d6;
        const x = (rol(a, 5) + f + e + k + w[t]) | 0;
        e = d; d = c; c = rol(b, 30); b = a; a = x;
      }
      h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d, h[4] + e].map((v) => v | 0);
    }
    return h.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const unhex = (s) => Uint8Array.from(s.match(/../g), (x) => parseInt(x, 16));
  const concat = (list) => {
    const out = new Uint8Array(list.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of list) { out.set(a, at); at += a.length; }
    return out;
  };

  /* .gitignore: the common rules (comments, !, trailing /, leading /, *, **, ?) */
  function ignoreRules(text) {
    return (text || "").split("\n").map((l) => l.replace(/\r$/, "").trimEnd()).filter((l) => l && !l.startsWith("#")).map((raw) => {
      let p = raw, neg = false;
      if (p[0] === "!") { neg = true; p = p.slice(1); }
      const dir = p.endsWith("/");
      if (dir) p = p.slice(0, -1);
      const anchored = p.includes("/");
      if (p[0] === "/") p = p.slice(1);
      const re = p.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\/\*\*\/|\*\*\/|\/\*\*|\*|\?/g, (m) => m === "/**/" ? "/(?:.*/)?" : m === "**/" ? "(?:.*/)?" : m === "/**" ? "/.*" : m === "*" ? "[^/]*" : "[^/]");
      return { raw, neg, dir, re: new RegExp("^" + (anchored ? "" : "(?:.*/)?") + re + "$") };
    });
  }
  function ignoredBy(text, path) {
    const rules = ignoreRules(text), parts = path.split("/");
    for (let i = 1; i <= parts.length; i++) {
      const sub = parts.slice(0, i).join("/"), isDir = i < parts.length;
      let hit = null;
      for (const r of rules) if ((!r.dir || isDir) && r.re.test(sub)) hit = r;
      if (hit && !hit.neg) return hit.raw; // a file cannot be re-included once its folder is ignored
    }
    return null;
  }

  class Repo {
    constructor() {
      this.objects = new Map(); // sha -> {type, bytes}
      this.work = new Map();    // path -> text
      this.index = new Map();   // path -> blob sha
      this.head = null;
    }
    put(type, bytes) {
      const sha = sha1(concat([enc.encode(`${type} ${bytes.length}\0`), bytes]));
      this.objects.set(sha, { type, bytes });
      return sha;
    }
    // ---- working folder
    write(path, text) { this.work.set(path, text); }
    remove(path) { this.work.delete(path); }
    ignored(path) { return ignoredBy(this.work.get(".gitignore"), path); }
    status() {
      const head = this.head ? this.treeOf(this.head) : new Map(), out = [];
      for (const path of new Set([...this.work.keys(), ...this.index.keys(), ...head.keys()])) {
        const w = this.work.has(path) ? this.put("blob", enc.encode(this.work.get(path))) : null;
        const i = this.index.get(path) || null, h = head.get(path) || null;
        let state = "committed";
        if (!i && !h) state = this.ignored(path) ? "ignored" : "untracked";
        else if (i !== h) state = "staged";
        else if (w !== i) state = "modified";
        out.push({ path, state, dirty: !!i && w !== i });
      }
      return out.sort((a, b) => (a.path < b.path ? -1 : 1));
    }
    // ---- staging
    add(path) {
      if (!this.work.has(path)) { this.index.delete(path); return true; }
      if (!this.index.has(path) && this.ignored(path)) return false;
      this.index.set(path, this.put("blob", enc.encode(this.work.get(path))));
      return true;
    }
    addAll() { for (const s of this.status()) if (s.state !== "ignored") this.add(s.path); }
    unstage(path) {
      const h = this.head && this.treeOf(this.head).get(path);
      if (h) this.index.set(path, h); else this.index.delete(path);
    }
    untrack(path) { this.index.delete(path); } // git rm --cached
    // ---- commits
    writeTree(files) {
      const dirs = new Map(), entries = [];
      for (const [path, sha] of files) {
        const cut = path.indexOf("/");
        if (cut < 0) entries.push({ mode: "100644", name: path, sha, key: path });
        else {
          const d = path.slice(0, cut);
          if (!dirs.has(d)) dirs.set(d, []);
          dirs.get(d).push([path.slice(cut + 1), sha]);
        }
      }
      for (const [name, sub] of dirs) entries.push({ mode: "40000", name, sha: this.writeTree(sub), key: name + "/" });
      entries.sort((a, b) => (a.key < b.key ? -1 : 1));
      return this.put("tree", concat(entries.flatMap((e) => [enc.encode(`${e.mode} ${e.name}\0`), unhex(e.sha)])));
    }
    commit(message, who, when) {
      const tree = this.writeTree(this.index);
      if (this.head && this.read(this.head).tree === tree) return null; // nothing changed
      const t = Math.floor((when ? new Date(when) : new Date()).getTime() / 1000);
      const sig = `${who.name} <${who.email}> ${t} +0000`;
      const text = `tree ${tree}\n${this.head ? `parent ${this.head}\n` : ""}author ${sig}\ncommitter ${sig}\n\n${message}\n`;
      return (this.head = this.put("commit", enc.encode(text)));
    }
    read(sha) {
      const text = dec.decode(this.objects.get(sha).bytes), cut = text.indexOf("\n\n");
      const c = { sha, message: text.slice(cut + 2), parent: null };
      for (const l of text.slice(0, cut).split("\n")) {
        if (l.startsWith("tree ")) c.tree = l.slice(5);
        if (l.startsWith("parent ")) c.parent = l.slice(7);
        const m = l.match(/^author (.*) <(.*)> (\d+) /);
        if (m) c.author = { name: m[1], email: m[2], date: new Date(m[3] * 1000).toISOString().replace(".000", "") };
      }
      c.title = c.message.split("\n")[0];
      return c;
    }
    log() { const out = []; for (let s = this.head; s; ) { const c = this.read(s); out.push(c); s = c.parent; } return out; }
    treeOf(commit) {
      const out = new Map();
      const walk = (sha, prefix) => {
        const b = this.objects.get(sha).bytes;
        for (let i = 0; i < b.length; ) {
          const z = b.indexOf(0, i), [mode, name] = dec.decode(b.subarray(i, z)).split(" ");
          const child = [...b.subarray(z + 1, z + 21)].map((x) => x.toString(16).padStart(2, "0")).join("");
          if (mode === "40000") walk(child, prefix + name + "/"); else out.set(prefix + name, child);
          i = z + 21;
        }
      };
      walk(this.read(commit).tree, "");
      return out;
    }
    text(blob) { return dec.decode(this.objects.get(blob).bytes); }
    filesAt(commit) { return Object.fromEntries([...this.treeOf(commit)].map(([p, s]) => [p, this.text(s)])); }
    changes(commit) { // [{path, before, after}]
      const c = this.read(commit), now = this.treeOf(commit), was = c.parent ? this.treeOf(c.parent) : new Map(), out = [];
      for (const p of new Set([...was.keys(), ...now.keys()])) if (was.get(p) !== now.get(p))
        out.push({ path: p, before: was.has(p) ? this.text(was.get(p)) : null, after: now.has(p) ? this.text(now.get(p)) : null });
      return out;
    }
    // Put files back the way they were before a commit. Returns null on a conflict.
    revert(commit, who) {
      const head = this.treeOf(this.head), ch = this.changes(commit);
      if (ch.some((c) => (head.has(c.path) ? this.text(head.get(c.path)) : null) !== c.after)) return null;
      for (const c of ch) { if (c.before === null) this.work.delete(c.path); else this.work.set(c.path, c.before); this.add(c.path); }
      const t = this.read(commit).title;
      return this.commit(`Revert "${t}"\n\nThis reverts commit ${commit}.`, who);
    }
    undoCommit(keepWork) { // git reset --soft / --hard HEAD~1
      const old = this.treeOf(this.head);
      this.head = this.read(this.head).parent;
      if (keepWork) return;
      const now = this.head ? this.treeOf(this.head) : new Map();
      this.index = new Map(now);
      for (const p of old.keys()) if (!now.has(p)) this.work.delete(p);
      for (const [p, s] of now) this.work.set(p, this.text(s));
    }
  }

  // ---- export: a zip that holds the files AND a working .git folder
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc32 = (b) => { let c = -1; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const le = (n, size) => Uint8Array.from({ length: size }, (_, i) => (n / 2 ** (8 * i)) & 255);
  const be32 = (n) => Uint8Array.from([n >>> 24, n >>> 16, n >>> 8, n]);
  function zip(files) {
    const body = [], dir = []; let at = 0;
    for (const [name, data] of files) {
      const n = enc.encode(name), meta = concat([le(20, 2), le(0x800, 2), le(0, 2), le(0, 2), le(0x5d9a, 2), le(crc32(data), 4), le(data.length, 4), le(data.length, 4), le(n.length, 2), le(0, 2)]);
      dir.push(concat([le(0x02014b50, 4), le(20, 2), meta, le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(at, 4), n]));
      const part = concat([le(0x04034b50, 4), meta, n, data]);
      body.push(part); at += part.length;
    }
    const d = concat(dir);
    return concat([...body, d, le(0x06054b50, 4), le(0, 4), le(files.length, 2), le(files.length, 2), le(d.length, 4), le(at, 4), le(0, 2)]);
  }
  const deflate = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());

  Repo.prototype.toZip = async function (folder) {
    const tree = this.treeOf(this.head), out = [];
    for (const [p, s] of tree) out.push([`${folder}/${p}`, this.objects.get(s).bytes]);
    const g = (p, d) => out.push([`${folder}/.git/${p}`, typeof d === "string" ? enc.encode(d) : d]);
    g("HEAD", "ref: refs/heads/main\n");
    g("config", "[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tautocrlf = false\n");
    g("refs/heads/main", this.head + "\n");
    // only objects that the history uses
    const used = new Set();
    const walk = (sha) => {
      if (used.has(sha)) return; used.add(sha);
      const b = this.objects.get(sha).bytes;
      for (let i = 0; i < b.length; ) {
        const z = b.indexOf(0, i), child = [...b.subarray(z + 1, z + 21)].map((x) => x.toString(16).padStart(2, "0")).join("");
        if (b[i] === 52) walk(child); else used.add(child);
        i = z + 21;
      }
    };
    for (const c of this.log()) { used.add(c.sha); walk(c.tree); }
    for (const sha of used) {
      const o = this.objects.get(sha);
      g(`objects/${sha.slice(0, 2)}/${sha.slice(2)}`, await deflate(concat([enc.encode(`${o.type} ${o.bytes.length}\0`), o.bytes])));
    }
    // the index, so `git status` starts clean
    const paths = [...tree].map(([p, s]) => [enc.encode(p), s]).sort(([a], [b]) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i]; return a.length - b.length; });
    const idx = concat([enc.encode("DIRC"), be32(2), be32(paths.length), ...paths.flatMap(([p, s]) => {
      const e = concat([new Uint8Array(24), be32(0o100644), new Uint8Array(12), unhex(s), Uint8Array.from([p.length >> 8, p.length & 255]), p]);
      return [e, new Uint8Array(8 - (e.length % 8))];
    })]);
    g("index", concat([idx, unhex(sha1(idx))]));
    return zip(out);
  };

  Q.Repo = Repo; Q.ignoredBy = ignoredBy; Q.sha1 = sha1;
})();
