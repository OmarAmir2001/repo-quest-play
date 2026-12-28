/* The library: every game, filtered by topic. */
(function () {
  const Q = window.Quest,
    cfg = Q.config,
    { $, esc, sign } = Q;

  let shelf = null;
  const fill = () =>
    (shelf = shelf || [
      ...Q.games,
      ...cfg.missions.map((m) => ({ ...m, href: `${cfg.repoQuest}${m.dir}/index.html` }))
    ]);

  const card = (g) => {
    const type = cfg.types[g.type],
      won = g.id && Q.won(g.id);
    const size = g.href ? "Big mission, opens on its own page" : `${g.steps.length} steps`;
    return `<li><a class="book ${type.cls}" href="${g.href || "#" + g.id}" ${g.href ? 'target="_blank" rel="noopener"' : ""}><span class="tile">${sign(g.type)}</span>
      <span class="txt"><b>${esc(g.name)}</b><span class="goal">${esc(g.goal)}</span><span class="meta"><span>${type.name}</span><span>${size}</span>${won ? Q.starRow(won.stars) : ""}</span></span></a></li>`;
  };

  /* only: a topic, or "" for all */
  Q.pages.library = (only) => {
    Q.enterPage({ title: "Library" });
    fill();
    const topics = Object.entries(cfg.topics),
      of = (key) => shelf.filter((g) => g.topic === key);
    const chip = (key, name, count) =>
      `<a class="chip" href="#library${key ? "-" + key : ""}" ${only === key ? 'aria-current="true"' : ""}>${name} <i>${count}</i></a>`;
    const section = ([key, topic]) =>
      `<section class="topic" aria-label="${topic.name}"><header><h2>${topic.name}</h2><p>${topic.story}</p></header><ul class="books">${of(key).map(card).join("")}</ul></section>`;
    $("#app").innerHTML =
      `<main class="map lib"><header class="libhead"><h1>Library</h1><p>All ${shelf.length} games. Pick any one, in any order.</p>
      <nav class="filter" aria-label="Topics">${chip("", "All", shelf.length)}${topics.map(([key, t]) => chip(key, t.name, of(key).length)).join("")}</nav></header>
      ${topics
        .filter(([key]) => !only || key === only)
        .map(section)
        .join("")}</main>`;
  };
})();
