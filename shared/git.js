/* Shell commands with an explanation behind them.
   Quest.cmd("git add a.py")  -> HTML with the command marked and a tooltip that says what it does
   Quest.gitlog(el, groups)   -> a list of commands; the newest group is bright
   To explain one more command, add a line here. Longer commands come before shorter ones. */
(function () {
  const Q = window.Quest, esc = Q.esc;
  const SAYS = [
    ["git init -b main", "Starts an empty git history in this folder."],
    ["git clone", "Copies a repo with its whole history to another laptop. Only committed files arrive."],
    ["git add .", "Puts every changed file into the next commit, except the ignored ones."],
    ["git add", "Puts this file into the next commit. Nothing is saved yet."],
    ["git restore --staged", "Takes this file out of the next commit. The file itself does not change."],
    ["git commit -m", "Saves everything you added as one step in the history. The text after -m is the message."],
    ["git checkout", "Shows the files the way they were in that commit."],
    ["git show", "Shows what one commit changed. Red lines were removed, green lines were added."],
    ["git revert --no-edit", "Makes a new commit that undoes one old commit. All other commits stay."],
    ["git reset --hard", "Goes back to an old commit and throws away everything that came after it."],
    ["git status --ignored", "Lists the files that git skips because of a rule in .gitignore."],
    ["git rm --cached", "Takes the file out of git. It stays on the laptop."],
    ["git rm", "Deletes the file, from the laptop and from the next commit."],
    ["rm", "Deletes the file from the laptop."],
    ["echo", "Writes this text. With >> it goes to the end of the file."],
    ["pip install -e .", "Installs your project, so that Python can import it."],
    ["pytest -q", "Runs all the tests. -q means: keep the output short."]
  ];
  Q.cmd = (line) => line.split(" && ").map((part) => {
    const hit = SAYS.find(([c]) => part === c || part.startsWith(c + " "));
    return hit ? `<span class="tipword cmdword" tabindex="0" data-tip="${esc(hit[1])}">${esc(hit[0])}</span>${esc(part.slice(hit[0].length))}` : esc(part);
  }).join(" && ");
  Q.gitlog = (el, groups) => {
    el.innerHTML = groups.map((g, i) => `<span class="${i === groups.length - 1 ? "now" : "old"}">${g.map((l) => "$ " + Q.cmd(l)).join("\n")}</span>`).join("\n");
    el.scrollTop = 1e6;
  };
  // the side columns stay in view below the mission bar, whatever its height is
  Q.sides = () => new ResizeObserver(() => { const m = Q.$("#mission"), g = Q.$("main"); if (m) { g.style.setProperty("--mh", m.offsetHeight + "px"); g.style.setProperty("--top", (g.offsetTop + parseFloat(getComputedStyle(g).paddingTop)) + "px"); } }).observe(Q.$("#mission"));
  // live answers for an ignore rule: what does it hide, and what must stay visible?
  Q.ruleReport = (rules, { hide, keep }) => {
    const list = hide.map(([path, name]) => { const ok = !!Q.ignoredBy(rules, path); return { ok, text: ok ? `${name} is hidden.` : `Git still sees ${name[0].toLowerCase() + name.slice(1)}.` }; });
    const lost = keep.filter((p) => Q.ignoredBy(rules, p));
    list.push({ ok: !lost.length, text: lost.length ? `Too wide: this also hides <code>${esc(lost[0])}</code>, and that file has to be in git.` : "All other files stay visible." });
    return list;
  };
  Q.checks = (list) => `<ul class="checks">${list.map((c) => `<li class="${c.ok ? "on" : "no"}"><span>${c.text}</span></li>`).join("")}</ul>`;
})();
