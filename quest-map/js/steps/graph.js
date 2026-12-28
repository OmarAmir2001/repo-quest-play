/* Graph: git commands grow a tree. Make it look like the goal. solution: [command, ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { all } = Q.stepTools;

  const repo = () => ({ c: [{ id: 0, p: [], lane: 0 }], b: { main: 0 }, h: "main" });
  const git = (r, cmd) => {
    const w = cmd.replace(/^git /, "").split(" "),
      tip = r.b[r.h],
      add = (p, x) => {
        const lane = Math.max(0, Object.keys(r.b).indexOf(r.h));
        r.c.push({ id: r.c.length, p, lane, ...x });
        r.b[r.h] = r.c.length - 1;
      };
    const old = (a, b) => {
      const st = [b];
      while (st.length) {
        const k = st.pop();
        if (k === a) return true;
        st.push(...r.c[k].p);
      }
      return false;
    };
    if (w[0] === "commit") add([tip]);
    else if (w[0] === "revert") add([tip], { undo: true });
    else if (w[0] === "switch") {
      if (w[1] === "-c") {
        if (w[2] in r.b) return `fatal: a branch named '${w[2]}' already exists`;
        r.b[w[2]] = tip;
        r.h = w[2];
      } else if (!(w[1] in r.b)) return `fatal: invalid reference: ${w[1]}`;
      else r.h = w[1];
    } else if (w[0] === "merge") {
      const o = r.b[w[1]];
      if (o === undefined) return `merge: ${w[1]} - not something we can merge`;
      if (old(o, tip)) return "Already up to date.";
      if (old(tip, o)) r.b[r.h] = o;
      else add([tip, o]);
    }
    return "";
  };
  const shape = (r) => {
    const m = {},
      f = (k) => m[k] || (m[k] = "(" + (r.c[k].undo ? "u" : "") + r.c[k].p.map(f).join("") + ")");
    return JSON.stringify([
      r.h,
      Object.keys(r.b)
        .sort()
        .map((n) => [n, f(r.b[n])])
    ]);
  };
  const tree = (r, label) => {
    const X = (k) => 34 + k * 62,
      Y = (l) => 40 + l * 62,
      W = Math.max(340, X(r.c.length - 1) + 110),
      H = 62 * Math.max(1, ...r.c.map((c) => c.lane)) + 78,
      col = ["#33cec0", "#f5a623", "#a78bfa"],
      tags = {};
    Object.entries(r.b).forEach(([n, k]) => (tags[k] = tags[k] || []).push(n));
    return `<svg class="stage gr" viewBox="0 0 ${W} ${H}" style="max-width:${W * 1.15}px" role="img" aria-label="${label}">${r.c.map((c, k) => c.p.map((p) => `<path d="M${X(p)} ${Y(r.c[p].lane)}C${X(p) + 34} ${Y(r.c[p].lane)} ${X(k) - 34} ${Y(c.lane)} ${X(k)} ${Y(c.lane)}" fill="none" stroke="${col[Math.max(c.lane, r.c[p].lane) % 3]}" stroke-width="5"/>`).join("")).join("")}${r.c.map((c, k) => `<circle cx="${X(k)}" cy="${Y(c.lane)}" r="15" fill="${c.undo ? "#ff6b7a" : col[c.lane % 3]}" stroke="var(--b2)" stroke-width="4"/><text x="${X(k)}" y="${Y(c.lane) + 5}" class="t d" text-anchor="middle">${c.undo ? "↶" : c.p.length > 1 ? "M" : k + 1}</text>${(tags[k] || []).map((n, j) => `<g transform="translate(${X(k) - 22},${Y(c.lane) + 19 + j * 19})"><rect width="${n.length * 7.6 + (n === r.h ? 26 : 12)}" height="17" rx="5" fill="${n === r.h ? "#fff" : "var(--b3)"}"/><text x="6" y="13" class="t s" style="fill:${n === r.h ? "#08142e" : "var(--ink2)"}">${n === r.h ? "▸ " : ""}${n}</text></g>`).join("")}`).join("")}</svg>`;
  };
  K.graph = function (s, ui) {
    let r, log;
    const want = repo();
    (s.before || []).concat(s.solution).forEach((c) => git(want, c));
    ui.box.className = "two live";
    ui.box.innerHTML = `<div class="panel"><p class="fname">Your repo</p><div class="gbox" id="mine"></div><p class="fname" style="margin-top:12px">The goal</p><div class="gbox goal" id="goal">${tree(want, "The goal")}</div></div><div class="panel"><p class="fname">Commands</p><div class="toks" id="toks">${s.tokens.map((t) => `<button class="tok" data-t="${esc(t)}"><code>${esc(t)}</code></button>`).join("")}</div><pre class="code vs plain wrap" id="term"></pre><div class="row"><button class="btn go" id="check">It looks like the goal</button><button class="btn" id="undo">Start again</button></div></div>`;
    const draw = () => {
      $("#mine").innerHTML = tree(r, "Your repo");
      $("#term").innerHTML = Q.code(log.length ? log.join("\n") : "Click a command. The tree grows at once.", "term");
      $("#term").scrollTop = 1e4;
    };
    const reset = () => {
      r = repo();
      (s.before || []).forEach((c) => git(r, c));
      log = [];
      draw();
    };
    const go = (c) => {
      Q.hush();
      if (r.c.length > 9)
        return Q.spot("#mine", "This tree is full. Start again. It is free.", { title: "Too many commits" });
      const e = git(r, c);
      log.push("$ " + c + (e ? "\n" + e : ""));
      draw();
    };
    all("#toks .tok").forEach((b) => (b.onclick = () => go(b.dataset.t)));
    $("#undo").onclick = () => {
      Q.hush();
      reset();
    };
    const check = () => {
      if (shape(r) === shape(want)) {
        const n = log.length,
          k = s.solution.length;
        return ui.done("#mine", s.why + (n > k ? ` You used ${n} commands. It also works with ${k}.` : ""), {
          by: "#mine"
        });
      }
      const a = r.b,
        b = want.b,
        gone = Object.keys(b).find((n) => !(n in a)),
        extra = Object.keys(a).find((n) => !(n in b));
      ui.bad(
        "#mine",
        gone
          ? `The goal has a branch called <code>${gone}</code>. Yours has none.`
          : extra
            ? `You have a branch <code>${extra}</code> that is not in the goal.`
            : r.c.length < want.c.length
              ? "The goal has more commits than yours. On which branch are they missing?"
              : r.c.length > want.c.length
                ? "You have more commits than the goal. Start again, it is free."
                : r.h !== want.h
                  ? `The commits are right, but the little arrow should stand at <code>${want.h}</code>. That is the branch you are on.`
                  : "The number of commits is right, but they hang in another place. Look at where the goal splits.",
        { by: "#mine" }
      );
    };
    $("#check").onclick = check;
    reset();
    return {
      how: s.how || "Click commands until your tree looks like the goal. Trying is free, only a wrong check costs.",
      hint: (n) =>
        n
          ? ["#toks", `One way:<pre class="sol">${s.solution.map(esc).join("\n")}</pre>`, { side: true }]
          : ["#goal", s.hint],
      wrong: () => {
        reset();
        check();
      },
      right: () => {
        reset();
        s.solution.forEach(go);
        check();
      }
    };
  };
})();
