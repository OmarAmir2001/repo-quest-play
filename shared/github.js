/* Rebuilds the player's repo on GitHub, commit by commit, through GitHub's own API.
   No server and no git install: the browser talks to api.github.com directly. */
(function () {
  const Q = window.Quest;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function call(token, method, path, body) {
    const res = await fetch(Q.config.githubApi + path, {
      method,
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, "X-GitHub-Api-Version": "2022-11-28" },
      body: body ? JSON.stringify(body) : undefined
    });
    const data = res.status === 204 ? null : await res.json().catch(() => null);
    if (!res.ok) { const e = new Error((data && data.message) || "GitHub answered " + res.status); e.status = res.status; e.data = data; throw e; }
    return data;
  }
  function explain(e) {
    if (e.status === 401) return "GitHub did not accept that token. Copy it again, or make a new one.";
    if (e.status === 422 && /already exists/.test(JSON.stringify(e.data))) return "You already have a repo with that name. Pick another name.";
    if (e.status === 403 || e.status === 404) return "The token is missing a permission. It needs public_repo and workflow.";
    if (e instanceof TypeError) return "GitHub could not be reached. Check your connection and try again.";
    return "GitHub said: " + e.message;
  }

  Q.github = {
    call, explain,
    async publish(repo, { token, name, description }, say) {
      const me = await call(token, "GET", "/user");
      say(`Signed in as ${me.login}`);
      const made = await call(token, "POST", "/user/repos", { name, description, private: false, auto_init: true });
      const base = `/repos/${made.full_name}/git`;
      say(`Created ${made.full_name}`);
      // GitHub answers 409 for a moment while a new repo is being set up
      const first = async (fn) => { for (let i = 0; ; i++) try { return await fn(); } catch (e) { if (e.status !== 409 || i > 5) throw e; await sleep(800 * (i + 1)); } };
      const commits = repo.log().reverse();
      let parent = null, same = true;
      for (let i = 0; i < commits.length; i++) {
        const c = commits[i];
        const tree = await first(() => call(token, "POST", `${base}/trees`, {
          tree: Object.entries(repo.filesAt(c.sha)).map(([path, content]) => ({ path, mode: "100644", type: "blob", content }))
        }));
        const done = await call(token, "POST", `${base}/commits`, { message: c.message, tree: tree.sha, parents: parent ? [parent] : [], author: c.author, committer: c.author });
        parent = done.sha;
        same = same && done.sha === c.sha;
        say(`Pushed ${i + 1} of ${commits.length}: ${c.title}`);
      }
      const branch = made.default_branch || "main";
      if (branch === "main") await call(token, "PATCH", `${base}/refs/heads/main`, { sha: parent, force: true });
      else {
        await call(token, "POST", `${base}/refs`, { ref: "refs/heads/main", sha: parent });
        await call(token, "PATCH", `/repos/${made.full_name}`, { default_branch: "main" });
        await call(token, "DELETE", `${base}/refs/heads/${branch}`);
      }
      return { url: made.html_url, fullName: made.full_name, head: parent, sameHashes: same };
    },
    // Waits for the repo's own CI. Resolves to "success", "failure", ... or null when it takes too long.
    async waitForCI(token, fullName, sha, say, tries = 40) {
      for (let i = 0; i < tries; i++) {
        const r = await call(token, "GET", `/repos/${fullName}/actions/runs?head_sha=${sha}`);
        const run = r.workflow_runs[0];
        if (run && run.status === "completed") return { result: run.conclusion, url: run.html_url };
        say(run ? "GitHub is running your tests…" : "Waiting for GitHub to start your tests…");
        await sleep(Q.config.ciPollMs || 5000);
      }
      return null;
    },
    // Popup sign-in through login-worker. Resolves to a token.
    login() {
      return new Promise((resolve, reject) => {
        const from = new URL(Q.config.loginWorker).origin;
        const win = window.open(Q.config.loginWorker + "/login", "gh", "width=720,height=760");
        if (!win) return reject(new Error("The sign-in window was blocked. Allow pop-ups and try again."));
        const got = (e) => { if (e.origin === from && e.source === win && e.data && e.data.questToken) { finish(); resolve(e.data.questToken); } };
        const poll = setInterval(() => { if (win.closed) { finish(); reject(new Error("The sign-in window was closed.")); } }, 700);
        const finish = () => { clearInterval(poll); removeEventListener("message", got); };
        addEventListener("message", got);
      });
    }
  };
})();
