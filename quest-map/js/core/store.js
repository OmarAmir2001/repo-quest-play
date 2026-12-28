/* What the player has reached. It lives in this browser only. */
(function () {
  const Q = window.Quest,
    cfg = Q.config;

  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(cfg.saveKey)) || {};
    } catch (e) {
      return {}; // a private window, or a broken entry: start from zero
    }
  };
  Q.save = { games: {}, miss: {}, tours: {}, projects: {}, morning: { off: [], days: 0, last: "" }, ...read() };
  Q.store = () => {
    try {
      localStorage.setItem(cfg.saveKey, JSON.stringify(Q.save));
    } catch (e) {
      /* a private window: the game still works, it only forgets */
    }
  };

  Q.won = (id) => Q.save.games[id]; // {best, stars} or undefined
  Q.starsFor = (trust) => (trust >= cfg.stars.three ? 3 : trust >= cfg.stars.two ? 2 : 1);
  Q.nextGame = () => Q.games.find((g) => !Q.won(g.id));

  const root = document.documentElement,
    dark = matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = Q.save.theme || root.dataset.theme || (dark ? "dark" : "light");
  Q.switchTheme = () => {
    root.dataset.theme = Q.save.theme = root.dataset.theme === "dark" ? "light" : "dark";
    Q.store();
  };
})();
