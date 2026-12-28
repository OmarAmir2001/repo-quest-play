/* The map: four topics as roads, one stop for each game. */
(function () {
  const Q = window.Quest,
    cfg = Q.config,
    { $, esc, sign } = Q;

  const stop = (game, next) => {
    const type = cfg.types[game.type],
      won = Q.won(game.id),
      isNext = game === next;
    const below = won ? Q.starRow(won.stars) : isNext ? "<em>Start here</em>" : "";
    return `<li><a class="stop ${type.cls} ${won ? "won" : ""} ${isNext ? "next" : ""}" href="#${game.id}"><span class="tile">${sign(game.type)}<i>${game.n}</i></span><b>${esc(game.name)}</b><small>${type.name}</small>${below}</a></li>`;
  };

  const team = () =>
    ["salma", "karim", "nour", "boss"]
      .map(
        (who) =>
          `<li><svg viewBox="-46 -150 92 92" aria-hidden="true">${Q.drawPerson(who)}</svg><span><b>${Q.people[who].name}</b>${Q.people[who].job}</span></li>`
      )
      .join("");

  const intro = (next, done) => {
    const kinds = Object.entries(cfg.types).map(
      ([key, t]) =>
        `<li class="${t.cls}"><span class="tile">${sign(key)}</span><span><b>${t.name}</b><br>${t.what}</span></li>`
    );
    const button = next
      ? `<a class="btn go" href="#${next.id}">${done ? "Continue" : "Start"}: ${esc(next.name)}</a>`
      : '<span class="btn go">You finished every game</span>';
    return `<section class="intro"><div><h1>You just joined a small ride app in Giza</h1>
      <p>Riders are waiting, and the app cannot even say how long a ride takes. Build it with your team, from the first line of Python to a box that runs anywhere.</p>
      <div class="row">${button}<span class="count">${done} of ${Q.games.length} finished</span></div></div>
      <div><ul class="kinds">${kinds.join("")}</ul></div>
      <ul class="team">${team()}</ul></section>`;
  };

  // the five games of Repo Quest stand at the end of the git road
  const missions = () => {
    const stops = cfg.missions.map((m, i) => {
      const type = cfg.types[m.type],
        level = i < 4;
      return `<li><a class="stop ${type.cls}" href="${cfg.repoQuest}${m.dir}/index.html" target="_blank" rel="noopener"><span class="tile">${sign(m.type)}<i>${level ? i + 1 : "Q"}</i></span><b>${m.name}</b><small>${level ? type.name : "Weekly quest"}</small></a></li>`;
    });
    return `<div class="big-one"><header><h3>Repo Quest: the big missions</h3><p>The first five games. Turn a messy folder into a real repo. They open on their own page and keep their own score.</p></header><ol class="road">${stops.join("")}</ol></div>`;
  };

  Q.pages.map = () => {
    Q.enterPage({});
    const next = Q.nextGame(),
      done = Q.games.filter((g) => Q.won(g.id)).length;
    const road = (
      [key, topic],
      i
    ) => `<section class="topic" id="topic-${key}"><header><h2>${i + 1}. ${topic.name}</h2><p>${topic.story}</p></header>
      <ol class="road">${Q.games
        .filter((g) => g.topic === key)
        .map((g) => stop(g, next))
        .join("")}</ol>${key === "git" ? missions() : ""}</section>`;
    $("#app").innerHTML =
      `<div class="map">${intro(next, done)}${Q.morningCard()}${Object.entries(cfg.topics).map(road).join("")}
      <section class="topic" id="topic-projects"><header><h2>Then a real project</h2><p>A messy file, and your own notebook.</p></header>${Q.projectCards()}</section></div>`;
    Q.wireMorningCard();
  };
})();
