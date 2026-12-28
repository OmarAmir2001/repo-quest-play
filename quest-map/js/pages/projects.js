/* The project pages: the list, and a notebook with a guided and a free way. Everything runs in the player's browser. */
(function () {
  const Q = window.Quest,
    esc = Q.esc,
    $ = Q.$;
  let nb = null,
    live = 0;
  const S = Q.save.projects,
    mine = (p, w) => (S[p.id + "-" + w] = S[p.id + "-" + w] || { at: 0, codes: null, done: false });
  Q.leaveProject = () => {
    live++;
    nb = null;
  };
  const save = (name, text, type) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
  };
  Q.projectCards = () =>
    Q.projects
      .map(
        (p) => `<article class="proj"><div class="show"><svg viewBox="0 0 300 170" aria-hidden="true">${[
          ["#ff6b7a", 0],
          ["#33cec0", 1],
          ["#33cec0", 2],
          ["#f5a623", 3],
          ["#33cec0", 4]
        ]
          .map(
            ([c, i]) =>
              `<g transform="translate(${26 + (i % 2) * 9},${24 + i * 25})"><rect width="118" height="17" rx="5" fill="${c}" opacity="${i % 2 ? 0.55 : 1}"/></g>`
          )
          .join(
            ""
          )}<path d="M176 146V28M176 146H282" stroke="#a3b1c6" stroke-width="3" fill="none"/><path d="M182 136 276 44" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/>${[
          [192, 122],
          [206, 118],
          [218, 94],
          [234, 92],
          [248, 66],
          [264, 62]
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#33cec0"/>`)
          .join(
            ""
          )}</svg></div><div class="txt"><h2>${p.name}</h2><p>${p.goal}</p><ul>${p.learn.map((l) => `<li>${l}</li>`).join("")}</ul>
    <div class="row">${[
      ["guided", "With a guide"],
      ["free", "On your own"]
    ]
      .map(([w, t]) => {
        const m = S[p.id + "-" + w];
        return `<a class="btn ${w === "guided" ? "go" : ""}" href="#project-${p.id}-${w}">${t}${m && m.done ? " ✓" : m && m.codes ? ": go on" : ""}</a>`;
      })
      .join("")}<span class="small muted">${p.time}</span></div></div></article>`
      )
      .join("");

  Q.pages.projects = (h) => {
    const m = h.match(/^project-(\w+)-(guided|free)$/),
      p = m && Q.projects.find((x) => x.id === m[1]);
    if (p) return work(p, m[2]);
    Q.enterPage({ title: "Projects" });
    $("#app").innerHTML =
      `<main class="map"><header class="libhead"><h1>Projects</h1><p>A messy file, a real notebook, and nothing to install. Python runs in your own browser, and your work stays on this computer.</p></header>${Q.projectCards()}</main>`;
  };

  function work(p, way) {
    const me = ++live,
      st = mine(p, way),
      G = way === "guided",
      N = p.guided.length,
      here = () => live === me && $("#nb");
    Q.enterPage({ title: p.name, cls: "l3" });
    if (!st.codes) st.codes = G ? [p.guided[0].start] : p.freeStart.slice();
    $("#app").innerHTML =
      `<main class="bench"><aside class="side"><div class="card" id="task"></div></aside><section class="desk"><div class="bar2"><b>${p.name}</b><span class="small muted" id="say" aria-live="polite"></span><button class="btn" id="all">Run all</button>${G ? "" : '<button class="btn" id="add">Add a cell</button>'}<button class="btn" id="more" aria-expanded="false">More</button></div><div class="moreb" id="moreb" hidden><button class="btn" id="dl">Download the notebook (.ipynb)</button><button class="btn" id="csv">Download the data (.csv)</button><button class="btn" id="over">Start over</button></div><p class="pystate" id="pystate" role="status"></p><div id="nb"></div></section></main>`;
    const keep = () => {
      if (!here() || !nb) return;
      st.codes = nb.codes;
      Q.store();
    };
    nb = new Q.Notebook($("#nb"), st.codes, {
      packages: p.packages,
      files: p.files,
      say: (t) => here() && ($("#say").textContent = t && (/Download|Start/.test(t) ? t + " Only the first time." : t)),
      onRun: keep,
      onEdit: () => {
        clearTimeout(nb && nb.t);
        if (nb) nb.t = setTimeout(keep, 400);
      }
    });
    const my = nb;
    const test = (code) =>
      Q.python
        .cell(
          "def _check():\n" +
            code
              .split("\n")
              .map((l) => "    " + l)
              .join("\n") +
            "\n_check()",
          { packages: p.packages }
        )
        .then((r) =>
          r.ok
            ? ""
            : r.err
                .split("\n")
                .pop()
                .replace(/^\w*(Error|Exception): ?/, "")
        );
    // after a page load nothing has run yet: run the cells once before anything is checked
    const ready = async () => {
      if (!my.fresh && my.cells.every((c) => c.res && c.res.ok && !c.stale)) return true;
      return my.runAll();
    };
    const failed = () => {
      const i = my.cells.findIndex((c) => c.res && !c.res.ok);
      return i < 0
        ? "Run the cells first."
        : `Cell ${i + 1} stops with an error. The last line of the red text says why.`;
    };
    const busy = (b, t) => {
      b.disabled = t;
    };

    const side = () => {
      const T = $("#task");
      if (!T) return;
      if (G) {
        const t = p.guided[st.at],
          done = st.at >= N;
        T.innerHTML = `<ol class="steps2">${p.guided.map((x, i) => `<li class="${i < st.at ? "on" : i === st.at ? "now" : ""}">${x.name}</li>`).join("")}</ol>${done ? `<h2>Done. This is your first real analysis</h2><p>You cleaned 314 rows, answered a question with SQL, and trained a model that you tested honestly.</p><button class="btn go" id="take">Download the notebook</button><p class="small muted">It opens in Jupyter, VS Code, Kaggle and Colab. Take the data file with you too, under “More”.</p><a class="btn" href="#project-${p.id}-free">Now without a guide</a>` : `<h2>${st.at + 1}. ${t.name}</h2><p>${t.text}</p><button class="btn go" id="chk">Check this step</button><div class="row"><button class="btn" id="hint">Hint</button><button class="btn" id="one">Show one way</button></div><p class="small muted">Run a cell with Shift and Enter. Nothing costs points here.</p>`}`;
        if (done) {
          $("#take").onclick = () => $("#dl").click();
          return;
        }
        const cell = () => my.cells[my.cells.length - 1],
          at = () => [...document.querySelectorAll("#nb .cell")].pop();
        $("#hint").onclick = () => Q.spot("#hint", t.hint, { title: `${Q.CUBI}<span>Think about this</span>` });
        $("#one").onclick = () =>
          Q.spot("#one", `<pre class="sol">${esc(t.solution)}</pre>`, { title: "One way to write it", side: true });
        $("#chk").onclick = async (e) => {
          const b = e.currentTarget;
          busy(b, true);
          Q.hush();
          $("#say").textContent = "Checking…";
          const ok = await ready();
          if (!here()) return;
          const err = ok ? await test(t.check) : failed();
          if (!here()) return;
          busy(b, false);
          $("#say").textContent = "";
          if (err) return Q.verdict(false, "#chk", esc(err), { title: "Not there yet", label: "Keep going" });
          Q.verdict(true, "#chk", t.why, {
            then: () => {
              if (!here()) return;
              st.at++;
              if (st.at < N) {
                const r = my.cells;
                r.push({ code: p.guided[st.at].start, n: null, res: null, stale: false });
                my.draw();
              } else st.done = true;
              keep();
              side();
              const c = at();
              if (c) c.scrollIntoView({ block: "center", behavior: "smooth" });
            }
          });
          void cell;
        };
      } else {
        T.innerHTML = `<h2>On your own</h2><p>${p.brief}</p><ol class="goals" id="goals">${p.goals.map((g) => `<li>${g[0]}<small></small></li>`).join("")}</ol><button class="btn go" id="chk">Check my work</button><p class="small muted">Check as often as you like. Shift and Enter runs a cell.</p>`;
        $("#chk").onclick = async (e) => {
          const b = e.currentTarget;
          busy(b, true);
          Q.hush();
          $("#say").textContent = "Running everything from the top, then checking…";
          const ok = await my.runAll();
          if (!here()) return;
          const L = [...document.querySelectorAll("#goals li")];
          let good = 0;
          if (ok)
            for (let i = 0; i < p.goals.length; i++) {
              const r = await test(p.goals[i][1]);
              if (!here()) return;
              L[i].className = r ? "no" : "on";
              L[i].querySelector("small").textContent = r ? "Not yet: " + r : "";
              good += !r;
            }
          busy(b, false);
          $("#say").textContent = "";
          if (!ok)
            return Q.verdict(false, "#chk", failed(), { title: "It does not run from the top", label: "Keep going" });
          if (good === p.goals.length) {
            st.done = true;
            keep();
            Q.verdict(
              true,
              "#chk",
              "All four, and nobody told you how. Download the notebook under “More”: this one belongs into your portfolio.",
              { title: "Your boss is happy", label: "Good" }
            );
          }
        };
      }
    };
    $("#all").onclick = async (e) => {
      const b = e.currentTarget;
      busy(b, true);
      await my.runAll();
      if (here()) busy(b, false);
    };
    if (!G)
      $("#add").onclick = () => {
        my.cells.push({ code: "", n: null, res: null, stale: false });
        my.draw();
        keep();
        const t = [...document.querySelectorAll("#nb textarea")].pop();
        t.focus();
      };
    $("#more").onclick = () => {
      const b = $("#moreb");
      b.hidden = !b.hidden;
      $("#more").setAttribute("aria-expanded", !b.hidden);
    };
    $("#dl").onclick = () => {
      keep();
      save(
        p.id + ".ipynb",
        Q.ipynb([
          { md: "# " + p.name + "\n\nMade in Quest Map. Put rides.csv into the same folder." },
          ...my.codes.filter((c) => c.trim()).map((code) => ({ code }))
        ]),
        "application/json"
      );
    };
    $("#csv").onclick = () => Object.entries(p.files).forEach(([n, t]) => save(n, t, "text/csv"));
    $("#over").onclick = (e) => {
      const b = e.currentTarget;
      if (b.dataset.sure) {
        delete S[p.id + "-" + way];
        Q.store();
        return work(p, way);
      }
      b.dataset.sure = 1;
      b.textContent = "Really? Your cells will be gone";
    };
    side();
    Q.store();
    window.__project = {
      nb: my,
      p,
      st,
      solve: (i) => {
        Object.assign(my.cells[my.cells.length - 1], { code: p.guided[i].solution, stale: true });
        my.draw();
      }
    };
    const box = $("#pystate");
    box.textContent = "Starting Python in your browser. The first time this downloads about 15 MB…";
    setTimeout(() => {
      if (here() && box.className === "pystate")
        box.textContent += " Still loading. A slow connection needs a few minutes, only the first time.";
    }, 25000);
    let gone = "";
    const seen = (e) => (gone = `${e.effectiveDirective} ${e.blockedURI}`);
    addEventListener("securitypolicyviolation", seen);
    Promise.resolve()
      .then(() => Q.python.prepare(p.packages, (t) => here() && (box.textContent = t)))
      .then(
        () => {
          if (here()) {
            box.className = "pystate ok";
            box.textContent = "Python is ready";
          }
        },
        (e) => {
          if (here()) {
            box.className = "pystate no";
            box.textContent = "Python could not start here. Reason: " + e.message + (gone ? " [" + gone + "]" : "");
          }
        }
      );
  }
})();
