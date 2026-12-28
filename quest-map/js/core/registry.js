/* Where the content signs in. The files in content/ call these functions, the pages read the lists. */
(function () {
  const Q = window.Quest;

  Q.games = []; // in the order of the files in index.html, and that is the order on the map
  Q.projects = [];
  Q.shared = {}; // pieces that several games of one topic use
  Q.kinds = {}; // how a step is played: js/steps/
  Q.stages = {}; // the moving pictures: js/pictures/
  Q.pages = {}; // js/pages/

  /* One game: {id, topic, type, name, goal, steps, take}. Never change an id: the player's stars hang on it. */
  Q.addGame = (game) => {
    if (Q.games.some((g) => g.id === game.id)) throw new Error("Two games have the id " + game.id);
    Q.games.push({ ...game, n: Q.games.filter((g) => g.topic === game.topic).length + 1 });
  };
  Q.game = (id) => Q.games.find((g) => g.id === id);
})();
