/* Everything you may want to tune lives here. */
window.Quest = window.Quest || {};
Quest.config = {
  saveKey: "quest-map-1",
  trust: { start: 100, word: "trust", cost: 10 }, // 10 wrong answers and you are out
  pyodide: "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/",
  // As a Claude artifact the page may not download from other sites. There it carries Python's files itself, in the folder py/ (name + ".bin").
  pyodideLocal: /claudeusercontent\.com$/.test(location.hostname) ? "py/" : "",
  pythonTimeoutMs: 20000,
  repoQuest: "https://omaramir2001.github.io/repo-quest-play/",
  // The first games, longer than the ones here. They live on their own page: [folder, name, kind, topic, goal]
  missions: [
    ["level-1-basics", "Basics", "connect", "git", "Never used git? Connect words, fill in code, and put commands in order."],
    ["level-2-unpack", "Unpack", "connect", "git", "Fourteen files and a folder tree. Decide where each one lives."],
    ["level-3-build", "Build", "build", "git", "Start from an empty folder and end with a package that works."],
    ["level-4-repair", "Repair", "fix", "git", "Three alerts that sound the same. Find each cause and choose the right repair."],
    ["weekly-find-the-leak", "Find the leak", "fix", "python", "A model scores a perfect 1.00. Find out why it is lying, in a real notebook."]
  ],
  // The five kinds of game. cls picks the lead colour, the same as in Repo Quest.
  types: {
    connect: { name: "Connect", cls: "l1", what: "Match, sort, put in order" },
    predict: { name: "Predict", cls: "l2", what: "Say what will happen, then run it" },
    build: { name: "Build", cls: "l3", what: "Put the parts together until it works" },
    fix: { name: "Fix", cls: "l4", what: "Find what broke and repair it" },
    review: { name: "Review", cls: "q1", what: "Read somebody’s work and decide" }
  },
  // The order is the road: each topic uses what the one before it made.
  topics: {
    python: { name: "Python", story: "Write the function that guesses how long a ride takes." },
    git: { name: "Git and GitHub", story: "Save that function, share it, and undo mistakes." },
    fastapi: { name: "FastAPI", story: "Give the function an address, so that an app can ask it." },
    docker: { name: "Docker", story: "Pack the API, so that it runs on any machine." }
  }
};
Quest.games = [];
/* One game: Quest.add(topic, type, name, goal, steps, {take}). See README for the step kinds. */
// more.id gives a game its own address, more.after puts it behind another game. Never change an id: the player's stars hang on it.
Quest.add = (topic, type, name, goal, steps, more = {}) => {
  const G = Quest.games, count = G.filter((g) => g.topic === topic).length + 1, g = { id: `${topic}-${count}`, topic, type, name, goal, steps, ...more };
  G.splice(more.after ? G.findIndex((x) => x.id === more.after) + 1 : G.length, 0, g); G.filter((x) => x.topic === topic).forEach((x, i) => (x.n = i + 1));
};
Quest.projects = [];
