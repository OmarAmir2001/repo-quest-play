/* One game: the cover, one step after the other, and the end. The morning routine uses the same loop. */
(function () {
  const Q = window.Quest,
    cfg = Q.config,
    { $, esc } = Q;
  let current = null; // the round that is being played. A round that is over must not answer any more

  Q.leaveGame = () => (current = null);
  Q.learnedCard = (learned) =>
    learned.length
      ? `<section class="card"><h2>What to remember</h2><ul class="checks">${learned.map((c) => `<li class="on"><span><b>${c[0]}.</b> ${c[1]}</span></li>`).join("")}</ul></section>`
      : "";
  const restart = (element, cls) => {
    element.classList.remove(cls);
    void element.offsetWidth;
    element.classList.add(cls);
  };

  // what the two ways to play have in common: {id, title, where, cls, cost, steps, slides, kick, quick, count, end}
  const asGame = (id) => {
    const game = Q.game(id),
      type = cfg.types[game.type],
      topic = cfg.topics[game.topic];
    return {
      id,
      title: game.name,
      where: `${topic.name} ${game.n}: ${game.name}`,
      cls: type.cls,
      cost: cfg.trust.cost,
      steps: game.steps.map((step, i) => ({ step, game, key: `${id}:${i}` })),
      slides: Q.slides(game, type),
      kick: `${topic.name}, game ${game.n}`,
      quick: false,
      count: (at, all) => `Step ${at + 1} of ${all}`,
      end: (round) => endGame(game, round)
    };
  };
  const asMorning = () => ({
    id: "morning",
    title: "Morning routine",
    where: "Morning routine",
    cls: "l0",
    cost: 0,
    steps: Q.morning.questions(),
    slides: Q.morningSlides,
    kick: "Morning routine",
    quick: Q.morning.known(),
    count: (at, all, game) => `Question ${at + 1} of ${all}, from ${cfg.topics[game.topic].name}: ${game.name}`,
    end: (round) => Q.morning.end(round.steps.length, round.clean, round.learned)
  });

  Q.play = (id) => {
    const isMorning = id === "morning";
    if (isMorning && !Q.morning.canPlay()) {
      history.replaceState(null, "", "#map");
      Q.start();
      return Q.morning.sayClosed();
    }
    const plan = isMorning ? asMorning() : asGame(id);
    const round = (current = { ...plan, at: -1, slips: 0, missed: 0, clean: 0, hints: 0, learned: [], player: null });

    document.querySelectorAll("dialog").forEach((d) => (d.close(), d.remove()));
    Q.enterPage({
      title: plan.title,
      cls: plan.cls,
      where: plan.where,
      fresh: isMorning ? null : () => Q.cover(plan.kick, plan.slides, { at: 1 }),
      how: () => showTour(round)
    });
    scrollTo(0, 0);
    $("#app").innerHTML = `<main class="game solo">
      <section class="mission wide" id="mission" aria-live="polite">
        <div><span class="count" id="mCount"></span><p class="scene" id="mScene"></p><h2 id="mTitle"></h2><p class="do"><b>Do this</b><span id="mHow"></span></p><div class="bar" id="mBar" aria-hidden="true"></div></div>
        <div class="meters"><button class="btn" id="hintBtn">Hint (free)</button><div class="metric" id="trust" ${isMorning ? "hidden" : ""}></div></div>
      </section>
      <section class="card" id="work"></section></main>`;
    round.trust = new Q.Trust($("#trust"), id);
    $("#hintBtn").onclick = () => showHint(round);
    window.__game = { over: false, ready: false, trust: round.trust }; // for the tests
    Q.cover(plan.kick, plan.slides, { quick: plan.quick, start: () => nextStep(round) });
    if (plan.steps.some((x) => x.step.kind === "code")) Q.python.warm();
  };

  const nextStep = (round) => {
    if (current !== round) return;
    if (++round.at >= round.steps.length) {
      round.end(round);
      window.__game = { over: true };
      return scrollTo(0, 0);
    }
    const { step, game } = round.steps[round.at],
      old = $("#work"),
      box = old.cloneNode(false); // a fresh box: no listener of the last step stays
    old.replaceWith(box);
    restart(box, "enter2");
    round.slips = round.hints = 0;
    const player = (round.player = Q.kinds[step.kind](step, judge(round, box)));
    $("#mCount").textContent = round.count(round.at, round.steps.length, game);
    $("#mScene").innerHTML = step.scene || "";
    $("#mTitle").innerHTML = step.question;
    $("#mHow").innerHTML = player.how;
    $("#mBar").innerHTML = round.steps.map((_, i) => `<i class="${i < round.at ? "on" : ""}"></i>`).join("");
    restart($("#mission"), "enter");
    offerTour(round);
    window.__game = {
      over: false,
      ready: true,
      trust: round.trust,
      step,
      right: () => player.right(),
      wrong: () => player.wrong(),
      free: player.free
    };
  };

  // the window opens by itself only in the very first game. Later the button shows that there is something new
  const offerTour = (round) => {
    const { kind } = round.steps[round.at].step,
      first = !Object.keys(Q.save.tours).length;
    Q.closeCoach();
    $("#howBtn").classList.toggle("nudge", !Q.save.tours[kind]);
    if (first && !Q.fast) setTimeout(() => current === round && round.at === 0 && showTour(round), 500);
  };
  const showTour = (round) => {
    const step = round.steps[round.at];
    if (!step) return;
    Q.save.tours[step.step.kind] = 1;
    Q.store();
    $("#howBtn").classList.remove("nudge");
    Q.coach(Q.tourFor(step.step.kind));
  };

  // what a step may call when the player answers
  const judge = (round, box) => {
    const { step, key } = round.steps[round.at],
      live = () => current === round;
    return {
      box,
      done(where, why, options = {}) {
        if (!live()) return;
        if (!round.slips) {
          round.clean++;
          delete Q.save.miss[key];
        }
        if (step.concept && !round.learned.some((c) => c[0] === step.concept[0])) round.learned.push(step.concept);
        Q.store();
        window.__game.ready = false;
        Q.verdict(true, where, why, { ...options, then: () => nextStep(round) });
      },
      good(where, why, options = {}) {
        if (live()) Q.verdict(true, where, why, { ...options, free: true, label: "OK" });
      },
      bad(where, why, options = {}) {
        if (!live() || round.trust.out) return;
        const cost = options.cost === undefined ? round.cost : options.cost;
        if (options.cost !== 0) {
          round.slips++;
          round.missed++;
          Q.save.miss[key] = (Q.save.miss[key] || 0) + 1;
          Q.store();
        }
        Q.verdict(false, where, why, { ...options, cost });
        if (options.off) options.off.disabled = true;
        if (cost) round.trust.lose(cost, step.concept);
      }
    };
  };

  // the first hint makes the player think, the second one shows the answer
  const showHint = (round) => {
    const second = round.hints++ > 0,
      hint = round.player && round.player.hint(second);
    if (!hint) return;
    const [where, text, more] = hint,
      options = { title: `${Q.CUBI}<span>${second ? "Look here" : "Think about this"}</span>`, ...more };
    if (!Q.spot(where, text, options)) Q.spot("#work", text, options);
  };

  const endGame = (game, { trust, missed, learned }) => {
    const before = Q.won(game.id) || { best: 0, stars: 0 },
      stars = Q.starsFor(trust.value);
    Q.save.games[game.id] = { best: Math.max(trust.value, before.best), stars: Math.max(stars, before.stars) };
    Q.store();
    Q.fxParty();
    const next = Q.games[Q.games.indexOf(game) + 1],
      take = game.take;
    const wrong =
      missed === 1
        ? "One thing went wrong. It will come back in your morning routine."
        : `${missed} things went wrong. They will come back in your morning routine.`;
    $("#app").innerHTML = `<main class="done"><section class="hero"><h1>${esc(game.name)}: done</h1>
      <div class="score">${Q.starRow(stars)}<div class="metric"><span>trust</span><b>${trust.value}</b></div></div>
      <p>${missed ? wrong : "No mistakes at all."}</p>
      <div class="row">${next ? `<a class="btn go" id="nextBtn" href="#${next.id}">Next: ${esc(next.name)}</a>` : ""}<a class="btn" href="#map">Back to the map</a><button class="btn" id="againBtn">Play again</button></div></section>
      ${Q.learnedCard(learned)}
      ${take ? `<section class="card"><h2>${take.title}</h2><p class="lead">${take.text}</p><pre class="code vs" id="takeCode">${Q.code(take.content.trimEnd(), take.file)}</pre><button class="btn go" id="copy">Copy it</button></section>` : ""}</main>`;
    $("#againBtn").onclick = () => Q.play(game.id);
    if (take) $("#copy").onclick = () => copy(take.content);
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      $("#copy").textContent = "Copied";
    } catch (e) {
      const range = document.createRange(); // the browser does not allow it: select the text instead
      range.selectNodeContents($("#takeCode"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      $("#copy").textContent = "Selected. Press Ctrl+C";
    }
  };
})();
