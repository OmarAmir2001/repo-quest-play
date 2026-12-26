/* Everything you may want to tune lives here. */
window.Quest = window.Quest || {};
Quest.config = {
  // Python that runs inside the player's browser (no server).
  pyodide: "https://cdn.jsdelivr.net/pyodide/v0.29.0/full/",
  pythonTimeoutMs: 20000,

  githubApi: "https://api.github.com",
  // Address of login-worker once you deploy it. Empty = players paste a token instead.
  loginWorker: "",

  // First draft, taken from the "Challenges, trials and competitions" table.
  levels: {
    1: { name: "Basics", format: "Warm-up", proof: "Open", points: 5, coins: 0 },
    2: { name: "Unpack", format: "Weekly quest", proof: "Open", points: 10, coins: 0 },
    3: { name: "Build", format: "Weekly quest", proof: "Checked", points: 10, coins: 5 },
    4: { name: "Repair", format: "Broken-pipeline repair", proof: "Checked", points: 20, coins: 10 },
    weekly: { name: "Find the leak", label: "Weekly quest", format: "Weekly quest", proof: "Checked", points: 10, coins: 5 }
  },
  trust: { start: 100, pass: 70 }
};
