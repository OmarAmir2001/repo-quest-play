/* The morning routine: a few questions from finished games, only from the topics the player ticked.
   What went wrong comes first. Mistakes are free. The questions are played by js/pages/game.js. */
(function () {
  const Q = window.Quest,
    cfg = Q.config,
    { $, $$, esc } = Q;
  const state = Q.save.morning,
    ASKABLE = ["pick", "type", "multi", "line", "fill", "sort", "match", "trace", "breakit", "live", "tune"];

  const today = () => new Date().toLocaleDateString("en-CA"); // 2026-12-28, in the player's own time zone
  const finished = () => Q.games.filter((g) => Q.won(g.id));
  const topics = () => Object.keys(cfg.topics).filter((key) => finished().some((g) => g.topic === key));
  const isOpen = () => finished().length >= cfg.morning.opensAfter;
  const pool = () =>
    finished()
      .filter((g) => !state.off.includes(g.topic))
      .flatMap((game) => game.steps.map((step, i) => ({ step, game, key: `${game.id}:${i}` })))
      .filter((x) => ASKABLE.includes(x.step.kind));

  const sayClosed = () =>
    Q.spot("#morningBtn", "Finish two games first. Then there is something to remember.", { title: "Not open yet" });

  Q.morning = {
    canPlay: () => isOpen() && pool().length > 0,
    known: () => state.days > 0,
    sayClosed: () => {
      $("#morning").scrollIntoView({ block: "center" });
      sayClosed();
    },
    questions() {
      const all = Q.shuffle(pool()),
        missed = (x) => Q.save.miss[x.key];
      return Q.shuffle([...all.filter(missed), ...all.filter((x) => !missed(x))].slice(0, cfg.morning.questions));
    },
    end(total, clean, learned) {
      if (state.last !== today()) {
        state.last = today();
        state.days++;
      }
      Q.store();
      const next = Q.nextGame(),
        left = total - clean;
      $("#app").innerHTML = `<main class="done"><section class="hero"><h1>Morning routine: done</h1>
        <div class="score"><div class="metric"><span>right at once</span><b>${clean} of ${total}</b></div><div class="metric"><span>mornings</span><b>${state.days}</b></div></div>
        <p>${left ? `${left === 1 ? "One question" : left + " questions"} will come back until you know ${left === 1 ? "it" : "them"}.` : "You remembered everything."}</p>
        <div class="row"><a class="btn go" id="nextBtn" href="#map">Back to the map</a>${next ? `<a class="btn" href="#${next.id}">Next game: ${esc(next.name)}</a>` : ""}</div></section>${Q.learnedCard(learned)}</main>`;
    }
  };

  // ---- the card on the map
  Q.morningCard = () => {
    const open = isOpen(),
      done = state.last === today(),
      waiting = pool().filter((x) => Q.save.miss[x.key]).length;
    const text = !open
      ? "Five quick questions from games you finished. It opens after two games."
      : done
        ? "Done for today. See you tomorrow."
        : `Five quick questions from games you finished. Mistakes are free.${waiting ? ` ${waiting} that went wrong ${waiting === 1 ? "is" : "are"} waiting.` : ""}`;
    const chips = topics().map(
      (key) =>
        `<button class="chip" data-t="${key}" aria-pressed="${!state.off.includes(key)}">${cfg.topics[key].name}</button>`
    );
    return `<section class="morning" id="morning"><span class="tile">${Q.sign("sun")}</span>
      <div class="txt"><h2>Morning routine</h2><p>${text}</p>${open ? `<div class="pickt" role="group" aria-label="Topics in your routine"><span>Ask me about</span>${chips.join("")}</div>` : ""}</div>
      <div class="act">${state.days ? `<span class="small">${state.days} ${state.days === 1 ? "morning" : "mornings"} so far</span>` : ""}<a class="btn ${open && !done ? "go" : ""}" id="morningBtn" href="#morning" ${open ? "" : 'aria-disabled="true"'}>${done ? "Do it again" : "Start the routine"}</a></div></section>`;
  };

  const toggle = (button) => {
    const key = button.dataset.t,
      on = !state.off.includes(key);
    if (on && topics().filter((t) => !state.off.includes(t)).length === 1)
      return Q.spot(button, "Keep at least one topic, or there is nothing to ask.", { title: "The last one stays" });
    Q.unspot();
    state.off = on ? [...state.off, key] : state.off.filter((t) => t !== key);
    Q.store();
    $("#morning").outerHTML = Q.morningCard();
    Q.wireMorningCard();
    $(`[data-t="${key}"]`).focus({ preventScroll: true });
  };
  Q.wireMorningCard = () => {
    $$("#morning [data-t]").forEach((b) => (b.onclick = () => toggle(b)));
    $("#morningBtn").onclick = (e) => {
      if (isOpen()) return;
      e.preventDefault();
      sayClosed();
    };
  };
})();
