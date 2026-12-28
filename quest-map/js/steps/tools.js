/* What several kinds of step use. A kind is one function: Quest.kinds.pick(step, ui) draws the step and returns
   {how, hint(second), wrong(), right()}. wrong() and right() are used by the tests only.
   ui: {box, done(where, why, options), good(where, why, options), bad(where, why, options)} */
(function () {
  const Q = window.Quest,
    { $, $$, esc } = Q;

  // the same order every time, so that a question looks the same when it comes back
  const numbers = (seed, start) => {
    let s = start;
    for (const c of seed) s = (s * 31 + c.charCodeAt(0)) % 9973;
    return (max) => (s = (s * 73 + 41) % 9973) % max;
  };
  const turn = (list, next) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = next(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  // the numbers 0 to n - 1, mixed, and never in the right order
  const mix = (n, seed) => {
    const a = turn([...Array(n).keys()], numbers(seed, 7));
    if (n > 1 && a.every((x, i) => x === i)) a.push(a.shift());
    return a;
  };
  const shuffled = (list, seed) => turn(list.slice(), numbers(seed, 11));

  const sleep = (ms) => new Promise((done) => setTimeout(done, Q.fast ? 0 : Q.calm() ? ms / 3 : ms));

  // code on the left, the answers on the right
  const codeBox = (s) =>
    `<div class="panel"><p class="fname">${esc(s.name || Q.langName(s.file || "a.py"))}</p><pre class="code vs" id="src">${Q.code(s.code, s.file || "a.py")}</pre><div id="out"></div></div>`;
  const two = (s, ui, right) => {
    ui.box.className = s.code ? "two" : "one";
    ui.box.innerHTML = (s.code ? codeBox(s) : "") + `<div class="panel" id="act">${right}</div>`;
  };
  // show what the code prints, after the right answer
  const out = (s) => {
    const box = $("#out");
    if (box && s.out !== undefined)
      box.innerHTML = `<p class="fname">${s.outName || "When it runs"}</p><pre class="code vs plain new">${Q.code(s.out, s.outFile || "term")}</pre>`;
  };
  // where a hint points: at the marked text in the code, or at the fallback
  const seen = (s, fallback) => {
    if (!s.mark || !$("#src") || !$("#src").textContent.includes(s.mark)) return fallback;
    Q.reveal("#src", s.mark);
    return Q.textIn("#src", s.mark);
  };
  // forgive curly quotes and extra spaces
  const clean = (text) => text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();

  Q.stepTools = { mix, shuffled, all: $$, sleep, two, out, seen, clean };
})();
