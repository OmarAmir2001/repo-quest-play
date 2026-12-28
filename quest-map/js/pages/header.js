/* The bar at the top. It stays the same on every page. */
(function () {
  const Q = window.Quest,
    { $, $$ } = Q;

  const PAGES = [
    ["map", "Map"],
    ["library", "Library"],
    ["projects", "Projects"],
    ["morning", 'Morning<span class="xw"> routine</span>']
  ];
  const MOON =
    '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 11.5A6.5 6.5 0 0 1 6.5 3 6.5 6.5 0 1 0 15 11.5Z" stroke-linejoin="round"/></svg>';

  const head = document.createElement("header");
  head.className = "top";
  head.innerHTML = `<a class="brand" href="#map">Quest <mark>Map</mark></a>
    <nav aria-label="Pages">${PAGES.map(([page, name]) => `<a href="#${page}" data-page="${page}">${name}</a>`).join("")}</nav>
    <span class="where" id="where"></span>
    <button id="freshBtn" hidden>Refresher</button>
    <button id="howBtn" hidden>How to play</button>
    <button id="themeBtn" aria-label="Switch light or dark">${MOON}</button>`;
  document.body.prepend(head);
  $("#themeBtn").onclick = Q.switchTheme;

  /* Every page calls this first. where: the text on the right, fresh and how: what the buttons "Refresher" and "How to play" do */
  Q.enterPage = ({ title, cls = "l0", where = "", fresh = null, how = null }) => {
    Q.unspot();
    Q.closeCoach();
    document.title = title ? `${title} · Quest Map` : "Quest Map";
    document.body.className = cls;
    $("#where").textContent = where;
    for (const [id, action] of [
      ["#freshBtn", fresh],
      ["#howBtn", how]
    ]) {
      $(id).hidden = !action;
      $(id).onclick = action;
      $(id).classList.remove("nudge");
    }
  };
  Q.markPage = (page) =>
    $$("[data-page]", head).forEach((a) =>
      a.dataset.page === page ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")
    );
})();
