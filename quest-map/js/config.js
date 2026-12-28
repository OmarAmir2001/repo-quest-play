/* Everything you may want to tune lives here. */
window.Quest = window.Quest || {};
Quest.config = {
  saveKey: "quest-map-1", // the player's progress in this browser. A new key means everybody starts from zero
  trust: { start: 100, word: "trust", cost: 10 }, // 10 wrong answers and you are out
  stars: { three: 90, two: 60 }, // the trust you need at the end
  morning: { opensAfter: 2, questions: 5 }, // finished games, questions for each morning

  pyodide: "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/",
  // As a Claude artifact the page may not download from other sites. There it carries Python's files itself, in the folder py/ (name + ".bin").
  pyodideLocal: /claudeusercontent\.com$/.test(location.hostname) ? "py/" : "",
  pythonTimeoutMs: 20000,

  // The first games, longer than the ones here. They live on their own page.
  repoQuest: "https://omaramir2001.github.io/repo-quest-play/",
  missions: [
    {
      dir: "level-1-basics",
      name: "Basics",
      type: "connect",
      topic: "git",
      goal: "Never used git? Connect words, fill in code, and put commands in order."
    },
    {
      dir: "level-2-unpack",
      name: "Unpack",
      type: "connect",
      topic: "git",
      goal: "Fourteen files and a folder tree. Decide where each one lives."
    },
    {
      dir: "level-3-build",
      name: "Build",
      type: "build",
      topic: "git",
      goal: "Start from an empty folder and end with a package that works."
    },
    {
      dir: "level-4-repair",
      name: "Repair",
      type: "fix",
      topic: "git",
      goal: "Three alerts that sound the same. Find each cause and choose the right repair."
    },
    {
      dir: "weekly-find-the-leak",
      name: "Find the leak",
      type: "fix",
      topic: "python",
      goal: "A model scores a perfect 1.00. Find out why it is lying, in a real notebook."
    }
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
    python: { name: "Python", story: "Chapter one. Write the function that guesses how long a ride takes." },
    git: {
      name: "Git and GitHub",
      story: "Chapter two. Save that function, share it with the team, and undo mistakes."
    },
    fastapi: { name: "FastAPI", story: "Chapter three. Give the function an address, so that Nour’s app can ask it." },
    docker: { name: "Docker", story: "Chapter four. Pack the API, so that it runs on any machine." }
  }
};
