/* The smallest helpers. */
(function () {
  const Q = window.Quest;

  Q.$ = (selector, root = document) => root.querySelector(selector);
  Q.$$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  Q.esc = (text) =>
    String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  Q.shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  Q.calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
})();
