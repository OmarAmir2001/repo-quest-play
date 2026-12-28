/* The small window "How to play". It walks from one place on the page to the next and shows what to do there.
   The page behind it stays alive: as soon as the player does something there, the window goes away. */
(function () {
  const Q = window.Quest,
    { $, $$ } = Q,
    GAP = 16;
  const HAND =
    '<svg class="hand" viewBox="0 0 32 36" aria-hidden="true"><path d="M11 20V6.5a3 3 0 0 1 6 0V16l8.500 1.800a4 4 0 0 1 3.100 4.700l-1.300 6.700A6 6 0 0 1 21.400 34h-6.200a6 6 0 0 1-4.800-2.400l-6.200-8.300a2.900 2.900 0 0 1 4.300-3.800Z" fill="#fff" stroke="#08142e" stroke-width="2.400" stroke-linejoin="round"/></svg>';
  let live = null;

  Q.closeCoach = (back) => {
    if (!live) return;
    cancelAnimationFrame(live.frame);
    live.parts.forEach((e) => e.remove());
    live = null;
    if (back) $("#howBtn").focus({ preventScroll: true });
  };

  // the best place next to the marked thing: below, above, right, left, or else in the corner
  const placeFor = (mark, w, h) => {
    const clampX = (x) => Math.max(10, Math.min(innerWidth - w - 10, x)),
      clampY = (y) => Math.max(10, Math.min(innerHeight - h - 10, y));
    const midX = clampX(mark.left + mark.width / 2 - w / 2),
      midY = clampY(mark.top + mark.height / 2 - h / 2);
    if (mark.bottom + GAP + h < innerHeight - 8) return [midX, mark.bottom + GAP];
    if (mark.top - GAP - h > 8) return [midX, mark.top - GAP - h];
    if (mark.right + GAP + w < innerWidth - 8) return [mark.right + GAP, midY];
    if (mark.left - GAP - w > 8) return [mark.left - GAP - w, midY];
    return [innerWidth - w - 14, innerHeight - h - 14];
  };

  Q.coach = (stops) => {
    Q.closeCoach();
    Q.hush();
    const make = (cls) => {
      const e = document.createElement("div");
      e.className = cls;
      document.body.append(e);
      return e;
    };
    const ring = make("coach-ring"),
      hand = make("coach-hand"),
      box = make("coach");
    hand.innerHTML = HAND;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "How to play");
    const me = (live = { parts: [ring, hand, box], frame: 0 });
    let at = 0,
      before = "";

    const follow = () => {
      if (live !== me) return;
      const [where, , , to] = stops[at],
        from = $(where),
        target = to && $(to);
      if (!from) return Q.closeCoach();
      const mark = (target || from).getBoundingClientRect(),
        start = from.getBoundingClientRect();
      const now = [
        mark.left,
        mark.top,
        mark.width,
        mark.height,
        start.left,
        start.top,
        box.offsetHeight,
        innerWidth,
        innerHeight
      ]
        .map(Math.round)
        .join();
      if (now !== before) {
        before = now;
        Object.assign(ring.style, {
          left: mark.left - 6 + "px",
          top: mark.top - 6 + "px",
          width: mark.width + 12 + "px",
          height: mark.height + 12 + "px"
        });
        const [x, y] = placeFor(mark, box.offsetWidth, box.offsetHeight);
        Object.assign(box.style, { left: x + "px", top: y + "px" });
        const spot = (r) =>
          `translate(${r.left + Math.min(r.width / 2, 140)}px,${r.top + Math.min(r.height / 2, 60)}px)`;
        hand.getAnimations().forEach((a) => a.cancel());
        const press = `${spot(mark)} scale(.82)`;
        const moves = target
          ? [
              { transform: spot(start), opacity: 0 },
              { transform: spot(start), opacity: 1, offset: 0.15 },
              { transform: `${spot(start)} scale(.82)`, offset: 0.25 },
              { transform: press, offset: 0.7 },
              { transform: spot(mark), offset: 0.8 },
              { transform: spot(mark), opacity: 0 }
            ]
          : [
              { transform: spot(mark) },
              { transform: spot(mark), offset: 0.55 },
              { transform: press, offset: 0.7 },
              { transform: spot(mark), offset: 0.85 },
              { transform: spot(mark) }
            ];
        hand.style.transform = spot(mark);
        if (!Q.calm())
          hand.animate(moves, { duration: target ? 2600 : 1700, iterations: Infinity, easing: "ease-in-out" });
      }
      me.frame = requestAnimationFrame(follow);
    };

    const show = (n) => {
      at = n;
      before = "";
      const [where, title, text, to] = stops[n],
        last = n === stops.length - 1;
      box.innerHTML = `<button class="x" aria-label="Close">×</button><p class="count">${n + 1} of ${stops.length}</p><h2>${title}</h2><p>${text}</p>
        <div class="row">${n ? '<button class="btn" data-n="-1">Back</button>' : ""}<button class="btn go" data-n="1">${last ? "Got it" : "Next"}</button></div>`;
      $(".x", box).onclick = () => Q.closeCoach(true);
      $$("[data-n]", box).forEach(
        (b) => (b.onclick = () => (last && b.dataset.n === "1" ? Q.closeCoach(true) : show(at + +b.dataset.n)))
      );
      const r = ((to && $(to)) || $(where)).getBoundingClientRect();
      if (r.top < 60 || r.bottom > innerHeight - 40) scrollBy({ top: r.top - innerHeight * 0.3 });
      $(".btn.go", box).focus({ preventScroll: true });
      cancelAnimationFrame(me.frame);
      follow();
    };
    show(0);
  };

  addEventListener("pointerdown", (e) => live && !e.target.closest(".coach") && Q.closeCoach(), true);
  addEventListener("keydown", (e) => e.key === "Escape" && Q.closeCoach(true));
})();
