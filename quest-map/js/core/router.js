/* The address after # decides the page: #map, #library, #library-docker, #projects, #project-rides-guided, #morning, #python-1 */
(function () {
  const Q = window.Quest,
    { $, $$ } = Q;

  Q.start = () => {
    const address = location.hash.slice(1),
      library = address.match(/^library(?:-(\w+))?$/),
      project = /^projects?\b/.test(address);
    const game = address === "morning" || Q.game(address);
    Q.leaveGame();
    Q.leaveProject();
    $$("dialog").forEach((d) => (d.close(), d.remove()));
    Q.markPage(library ? "library" : project ? "projects" : address === "morning" ? "morning" : game ? "" : "map");
    if (game) return Q.play(address);

    const keep = library && $(".lib") ? scrollY : 0; // changing the filter keeps the place on the page
    if (project) Q.pages.projects(address);
    else if (library) Q.pages.library(Q.config.topics[library[1]] ? library[1] : "");
    else Q.pages.map();
    scrollTo(0, keep);
  };
  addEventListener("hashchange", Q.start);
})();
