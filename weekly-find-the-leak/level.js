/* WEEKLY QUEST - FIND THE LEAK.  A real notebook with pandas and scikit-learn, in the browser.
   Two leaks: one column that only exists after the answer, and one that was computed with the answers of the test set.
   Fixing the first one still gives a score that is too good, so "drop the odd column" is not enough. */
(function () {
  const Q = Quest, $ = Q.$, L = Q.leak, repo = new Q.Repo();
  const cellIn = (n, text) => Q.lineIn(`textarea[data-c="${n}"]`, text), codeHas = (n, text) => nb.cells[n].code.includes(text);
  // [name, when it applies, what it marks]. The first one not used yet is taken; hints about solved parts drop out.
  // customer_rate is only a problem while it is made from all orders
  const badRate = () => codeHas(2, '"customer_rate"') && codeHas(1, 'orders.groupby("customer")') && !nb.codes.join("").includes("train.groupby");
  const HINTS = [
    ["run", () => !nb.cells[1].res, () => Q.spot("#all", "Run the notebook first. Then I can show you something in the results.")],
    ["table", () => codeHas(2, '"refund_minutes"') && nb.cells[1].res && nb.cells[1].res.ok, () => Q.spot(Q.textIn(nb.el.querySelectorAll(".cell")[1].querySelector(".res"), "refund_minutes"), "Compare the two rows under this name. Row 0 is “not returned”, row 1 is “returned”. Do you see a column that gives the answer away?", { title: "Suspicious" })],
    ["refund", () => codeHas(2, '"refund_minutes"'), () => Q.spot(cellIn(2, '"refund_minutes"'), "<b>When</b> is this filled in? After the customer sent the order back. For next month’s orders it is 0 for everybody. Take it out of the list.", { title: "Knows the future" })],
    ["rate", badRate, () => Q.spot(cellIn(1, 'orders.groupby("customer")'), "This average uses <b>all</b> orders, also the ones you test on later. So every test order helped to build its own hint.", { title: "Test answers inside" })],
    ["out", badRate, () => Q.spot(cellIn(2, '"customer_rate"'), "Two honest ways: take it out of the list, or compute it after the split, from <code>train</code> only.", { title: "Two ways out" })],
    ["done", () => !codeHas(2, '"refund_minutes"') && !badRate(), () => Q.spot("#check", "I see nothing suspicious in your features now. Try it on next month.")]
  ], used = new Set();
  let trust, nb, stage = 0, tried = [], won = false;
  const STUDY = {
    refund: ["Columns from the future", "Ask of every column: when is it filled in? If the answer is “afterwards”, it cannot be a feature."],
    rate: ["Averages that know the test answers", "Anything you compute from the target must come from the training part only."],
    weak: ["Useful features", "Honest is not enough. Keep the columns that are known in time and really help."],
    missing: ["The names a check needs", "The check reads <code>model</code>, <code>features</code> and <code>score</code> from your notebook."],
    unknown: ["Features at prediction time", "A feature has to exist for new orders too, not only in your training table."]
  };
  const FIX = { refund: ["The notebook knew the future", "One of your features is only filled in <b>after</b> the order came back. For next month’s orders it is still empty, so the model has nothing to stand on."], rate: ["Better, and still too good", "The obvious one is gone. But the notebook still scores higher than real life. Something in your features was built with the answers of the test orders."], weak: ["Honest, but not useful yet", "Your score is true, but the model hardly beats guessing. Did you remove a good column too?"], missing: ["Something is missing", "The check needs three variables from your notebook: <code>model</code>, <code>features</code> and <code>score</code>. Missing now: "], unknown: ["Next month does not have this column", "Your features use something that new orders do not have: "] };

  function guide() {
    const m = { at: stage, of: 4 }, ran = nb.cells.every((c) => c.res && c.res.ok && !c.stale);
    if (won) return Q.mission({ count: "Quest solved", title: "The score is true now", how: `<button class="btn go" id="end" style="margin-top:8px">See your repo</button>`, at: 4, of: 4, target: "#end" });
    if (stage === 0) return Q.mission(Object.assign(m, { count: "Step 1 of 4", title: "Run Salma’s notebook", how: "Press ▶ on each cell, from top to bottom, and read what comes out. Or press <b>Run all cells</b>.", target: "#all" }));
    if (stage === 1) return Q.mission(Object.assign(m, { count: "Step 2 of 4", title: "Perfect? Show it to next month", how: "The score is 1.00. Before you believe it, let the model predict orders it has never seen. This first try is free.", target: "#check" }));
    if (!ran) return Q.mission(Object.assign(m, { count: `Step ${stage + 1} of 4`, title: "Your code changed. Run it again", how: "Press <b>Run all cells</b>, so that every result matches the code you see.", target: "#all" }));
    Q.mission(Object.assign(m, { count: `Step ${stage + 1} of 4`, title: stage === 2 ? "Find the column that knows the answer" : "Find the second reason", how: "Change the code, run all cells, and watch the score at the bottom. When you think it is honest, try next month again.", target: tried.length && nb.edited ? "#check" : null }));
  }
  const bars = (v) => `<div style="display:grid;gap:8px;margin-top:12px">${[["Your notebook says", v.said, v.ok ? "var(--teal)" : "var(--amber)"], ["Next month it is", v.real, v.ok ? "var(--teal)" : "var(--coral)"]].map(([t, n, c]) => `<div style="display:grid;grid-template-columns:170px 1fr;align-items:center;gap:10px"><b>${t}</b><div style="background:var(--card2);border-radius:8px"><div style="width:${n * 100}%;background:${c};color:#08142e;font-weight:800;border-radius:8px;padding:6px 12px;text-align:right">${n.toFixed(2)}</div></div></div>`).join("")}</div>`;
  const status = (t) => { $("#status").textContent = t; $("#status").hidden = !t; };

  async function check() {
    Q.unspot();
    $("#check").disabled = $("#all").disabled = true; status("Running your notebook from the top…");
    const ran = await nb.runAll();
    const r = ran && await Q.python.cell("import json, check\nprint(json.dumps(check.verdict(globals())))").catch(() => null);
    status(""); $("#check").disabled = $("#all").disabled = false;
    if (!ran || !r || !r.ok) { $("#verdict").innerHTML = `<div class="box bad"><p><b>Not checked.</b> ${ran ? "The check stopped: " + Q.esc((r && r.err) || "Python did not answer") : "One of your cells has an error. Fix it first."} This cost you nothing.</p></div>`; return guide(); }
    const v = JSON.parse(r.out.split("\n").pop()), first = !tried.length; tried.push(v.why);
    nb.edited = false;
    if (v.ok) {
      won = true;
      $("#verdict").innerHTML = bars(v) + `<div class="box info"><p><b>Why these columns?</b> Point at each one.</p><pre class="code wrap vs" style="margin-top:4px">${Q.explain('"price_egp", "delivery_days", "refund_minutes", "customer_rate"', [['"price_egp"', "Honest. The price is known the moment somebody orders."], ['"delivery_days"', "Honest. It is known before the customer decides to send it back."], ['"refund_minutes"', "A leak. It is only filled in after the order came back, so it is the answer itself."], ['"customer_rate"', "A leak the way Salma made it: the average included the test orders. Made from the training part only, it is honest."]])}</pre></div>`;
    } else {
      if (!first) trust.lose(8, STUDY[v.why]);
      const [t, why] = FIX[v.why];
      stage = v.why === "rate" ? 3 : 2;
      $("#verdict").innerHTML = v.real ? bars(v) : "";
      Q.verdict(false, v.real ? "#verdict > div" : "#check", `${why}${v.missing ? v.missing.map((m) => `<code>${Q.esc(m)}</code>`).join(", ") + "." : ""}`, { title: t, cost: first ? 0 : 8 });
    }
    guide(); if (won) { $("#end").onclick = end; Q.verdict(true, "#verdict > div", `Both scores agree. ${v.said.toFixed(2)} looks worse than 1.00, and it is worth much more: the shop can plan with it.`, { then() {} }); }
  }

  function end() {
    const files = { "orders.py": L.ORDERS, "check.py": L.CHECK, "requirements.txt": "pandas\nscikit-learn\n", ".gitignore": "__pycache__/\n.ipynb_checkpoints/\n.venv/\n", ".github/workflows/check.yml": L.CI };
    const put = (o, m) => { for (const [p, t] of Object.entries(o)) { repo.write(p, t); repo.add(p); } repo.commit(m, Q.me()); };
    const book = (codes, note) => Q.ipynb([{ md: "# Find the leak\n\n" + note }, ...codes.filter((c) => c.trim()).map((code) => ({ code }))]);
    if (!repo.head) {
      put(files, "Add the shop data and the check for next month");
      put({ "notebooks/find-the-leak.ipynb": book(L.CELLS, "Salma's version. The score is too good to be true.") }, "Add the notebook with the perfect score");
      put({ "notebooks/find-the-leak.ipynb": book(nb.codes, "The score is honest now: it holds on next month's orders."), "README.md": "# Find the leak\n\nA model that predicts returned orders scored 1.00 in the notebook and about 0.64 in real life.\nThis repo holds the repaired notebook. The data is made up.\n\n```bash\npip install -r requirements.txt\npython check.py\n```\n\n`check.py` runs the notebook and compares its score with next month's orders. GitHub does the same on every push.\n" }, "Remove the features that knew the answer");
    }
    Q.finish({ level: "weekly", repo, trust: trust.v, repoName: "repo-quest-find-the-leak", description: "A leaking ML notebook, found and repaired, with a check that runs on GitHub",
      lessons: ["A leak is information that you will not have at the moment you need the prediction.", "Ask of every column: <b>when</b> is it filled in? If the answer is “afterwards”, it cannot be a feature.", "Anything you compute from the target (averages, rates) must come from the training part only.", "A score that looks too good is a warning, not a win."],
      question: "Think of a dataset you know. Which column could only be filled in after the answer is known?" });
  }

  Q.packages = ["pandas", "scikit-learn"];
  Q.header("weekly", Q.slides); trust = new Q.Trust($("#trust"), "weekly");
  nb = new Q.Notebook($("#nb"), L.CELLS, { packages: Q.packages, files: { "orders.py": L.ORDERS, "check.py": L.CHECK }, say: status, onEdit: () => { nb.edited = true; guide(); }, onRun: (i) => { if (!stage && i === L.CELLS.length - 1 && nb.cells.every((c) => c.res && c.res.ok)) stage = 1; guide(); } });
  $("#all").onclick = async () => { $("#all").disabled = true; await nb.runAll(); $("#all").disabled = false; guide(); };
  $("#check").onclick = check;
  $("#undo").onclick = () => { Q.unspot(); used.clear(); nb.set(L.CELLS); guide(); };
  $("#hint").onclick = () => { const list = HINTS.filter(([, when]) => when()), next = list.find(([n]) => !used.has(n)) || list[list.length - 1]; used.add(next[0]); next[2](); };
  guide();
  Q.cover("weekly", Q.slides, () => {});
  window.__game = { repo, nb, end };
})();
