/* Every button answers with an effect that fits what it does. One listener serves all buttons, also those that come later.
   To give a button another effect, add its selector to WHICH. A button that is not named gets a ripple.
   Nothing here changes the game. Players who asked their computer for less motion see only a short flash. */
(function () {
  const Q = window.Quest,
    { $ } = Q,
    C = { teal: "#33cec0", cyan: "#2cacd1", amber: "#f5a623", coral: "#ff6b7a", violet: "#a78bfa", white: "#fff" };

  const WHICH = [
    ["#themeBtn", "sky"],
    ["#hintBtn, #hint, #one", "light"],
    ["#run, #build, #send, #all, .play", "power"],
    ["#check, #chk, #try", "scan"],
    ["#again, #againBtn, #reset, #undo, #clear, #over, #backIn", "rewind"],
    ["#copy", "copy"],
    ["#dl, #csv, #take", "fall"],
    [".x, [data-out]", "puff"],
    ["[data-up]", "lift"],
    [".nav [data-go]:first-child, .coach [data-n='-1'], a.btn[href='#map']:not(.go), #toMap", "back"],
    [".btn.go, .bubble.yes button, .coach .go, #next, #skip, .stop, .book, .proj .btn", "forward"],
    [".answer, .tok, .codebit, .bin, .match button, .slot, .hunt2 button, .ln[role=button], [data-a], .chip", "press"]
  ];

  // ---- the layer lies above everything, also above the big pages, and never catches a click
  const layer = document.createElement("div");
  layer.className = "fx";
  layer.setAttribute("aria-hidden", "true");
  if ("popover" in layer) layer.popover = "manual";
  document.body.append(layer);
  const toTop = () => {
    if (!layer.showPopover) return;
    if (layer.matches(":popover-open")) layer.hidePopover();
    layer.showPopover();
  };

  const random = (from, to) => from + Math.random() * (to - from);
  // one small thing that moves and disappears
  const fly = (cls, style, frames, options) => {
    const e = document.createElement("i");
    e.className = cls;
    Object.assign(e.style, style);
    layer.append(e);
    e.animate(frames, { duration: 600, easing: "cubic-bezier(.2,.8,.3,1)", fill: "both", ...options }).finished.then(
      () => e.remove(),
      () => e.remove()
    );
    return e;
  };
  const dot = (x, y, size, colour) => ({
    left: x - size / 2 + "px",
    top: y - size / 2 + "px",
    width: size + "px",
    height: size + "px",
    background: colour
  });
  // a sheet with the shape of the button. What moves inside does not leave it
  const sheet = (r, radius, inner, frames, options) => {
    const e = document.createElement("i");
    e.className = "sheet";
    Object.assign(e.style, {
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      borderRadius: radius
    });
    e.innerHTML = `<b style="${inner}"></b>`;
    layer.append(e);
    e.firstChild.animate(frames, { duration: 500, easing: "ease-out", fill: "both", ...options }).finished.then(
      () => e.remove(),
      () => e.remove()
    );
  };
  const icon = (x, y, size, path, colour, frames, options) => {
    const e = fly(
      "icon",
      { left: x - size / 2 + "px", top: y - size / 2 + "px", width: size + "px", height: size + "px", color: colour },
      frames,
      options
    );
    e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  };
  const sparks = (x, y, count, colours, from, to, far, options = {}) => {
    for (let i = 0; i < count; i++) {
      const angle = random(from, to),
        way = random(far * 0.5, far),
        size = random(5, 10);
      fly(
        "spark",
        dot(x, y, size, colours[i % colours.length]),
        [
          { transform: "none", opacity: 1 },
          { transform: `translate(${Math.cos(angle) * way}px,${Math.sin(angle) * way}px) scale(.3)`, opacity: 0 }
        ],
        { duration: random(420, 760), ...options }
      );
    }
  };

  // ---- the effects. r: where the button is, x and y: where it was clicked
  const FX = {
    ripple(r, x, y, radius, colour) {
      const size = Math.hypot(r.width, r.height) * 2;
      sheet(
        r,
        radius,
        `left:${x - r.left - size / 2}px;top:${y - r.top - size / 2}px;width:${size}px;height:${size}px;border-radius:50%;background:${colour}`,
        [
          { transform: "scale(0)", opacity: 0.55 },
          { transform: "scale(1)", opacity: 0 }
        ]
      );
    },
    // a choice: it lights up where you touched it
    press(r, x, y, radius, colour) {
      FX.ripple(r, x, y, radius, colour);
      sparks(x, y, 6, [colour, C.white], 0, 6.28, 34);
    },
    // go on: arrows run to the right
    forward(r, x, y, radius) {
      FX.ripple(r, x, y, radius, C.white);
      [0, 1, 2].forEach((i) =>
        icon(
          r.right - 6,
          r.top + r.height / 2,
          20,
          '<path d="M8 4l8 8-8 8"/>',
          C.amber,
          [
            { transform: "translateX(-14px)", opacity: 0 },
            { opacity: 1, offset: 0.35 },
            { transform: "translateX(46px)", opacity: 0 }
          ],
          { delay: i * 85, duration: 520 }
        )
      );
    },
    back(r, x, y, radius, colour) {
      FX.ripple(r, x, y, radius, colour);
      [0, 1].forEach((i) =>
        icon(
          r.left + 6,
          r.top + r.height / 2,
          20,
          '<path d="M16 4l-8 8 8 8"/>',
          C.cyan,
          [
            { transform: "translateX(14px)", opacity: 0 },
            { opacity: 1, offset: 0.35 },
            { transform: "translateX(-36px)", opacity: 0 }
          ],
          { delay: i * 85, duration: 480 }
        )
      );
    },
    // run: a current goes through the button, and sparks fly out behind it
    power(r, x, y, radius) {
      sheet(
        r,
        radius,
        "inset:0;width:45%;background:linear-gradient(90deg,transparent,#fff,transparent)",
        [{ transform: "translateX(-110%)" }, { transform: "translateX(330%)" }],
        { duration: 430 }
      );
      setTimeout(() => sparks(r.right - 4, r.top + r.height / 2, 12, [C.amber, C.teal, C.white], -0.8, 0.8, 80), 260);
    },
    // check: a line of light reads the button, like a scanner
    scan(r, x, y, radius) {
      sheet(
        r,
        radius,
        `inset:0;width:100%;height:5px;background:${C.teal};box-shadow:0 0 14px 5px ${C.teal}`,
        [
          { transform: "translateY(-8px)" },
          { transform: `translateY(${r.height}px)` },
          { transform: "translateY(-8px)" }
        ],
        { duration: 620, easing: "ease-in-out" }
      );
    },
    // hint: a lamp goes on
    light(r) {
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      fly(
        "glow",
        dot(x, y, r.width * 1.7, `radial-gradient(circle,${C.amber} 0,transparent 65%)`),
        [
          { transform: "scale(.3)", opacity: 0.9 },
          { transform: "scale(1.15)", opacity: 0 }
        ],
        { duration: 800 }
      );
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * 6.28,
          dx = Math.cos(angle),
          dy = Math.sin(angle),
          wide = r.width / 2 + 4,
          high = r.height / 2 + 4;
        fly(
          "ray",
          { left: x - 2 + "px", top: y - 7 + "px" },
          [
            { transform: `translate(${dx * wide}px,${dy * high}px) rotate(${angle + 1.57}rad) scaleY(.2)`, opacity: 1 },
            {
              transform: `translate(${dx * (wide + 24)}px,${dy * (high + 24)}px) rotate(${angle + 1.57}rad)`,
              opacity: 0
            }
          ],
          { duration: 650 }
        );
      }
    },
    // start over: time runs backwards
    rewind(r) {
      icon(
        r.left + r.width / 2,
        r.top + r.height / 2,
        r.height + 26,
        '<path d="M4 12a8 8 0 1 0 3-6.200"/><path d="M8 1.500 6.500 6.200l4.700 1"/>',
        C.coral,
        [
          { transform: "rotate(0) scale(.7)", opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: "rotate(-360deg) scale(1.1)", opacity: 0 }
        ],
        { duration: 800, easing: "ease-in-out" }
      );
    },
    // copy: a second sheet lifts off
    copy(r) {
      [0, 1].forEach((i) =>
        icon(
          r.left + 26 + i * 10,
          r.top - 4,
          34,
          '<path d="M5 2h10l4 4v16H5Z" fill="#fff"/><path d="M9 11h6M9 15h6" stroke-width="2"/>',
          "#08142e",
          [
            { transform: "translateY(16px) scale(.5)", opacity: 0 },
            { opacity: 1, offset: 0.3 },
            { transform: `translate(${i * 24}px,-46px) rotate(${i ? 14 : -6}deg)`, opacity: 0 }
          ],
          { delay: i * 120, duration: 850 }
        )
      );
    },
    // download: it falls into your folder
    fall(r) {
      icon(
        r.left + r.width / 2,
        r.top + r.height / 2,
        34,
        '<path d="M12 2v14M6 11l6 6 6-6M4 22h16"/>',
        C.amber,
        [
          { transform: "translateY(-46px)", opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: "translateY(8px)", offset: 0.7 },
          { transform: "translateY(8px)", opacity: 0 }
        ],
        { duration: 850, easing: "cubic-bezier(.5,0,.6,1)" }
      );
    },
    // take out: gone in a little cloud
    puff(r) {
      sparks(r.left + r.width / 2, r.top + r.height / 2, 9, ["#a3b1c6", "#dfe8f4"], 0, 6.28, 36);
    },
    lift(r, x, y, radius, colour) {
      icon(
        r.left + r.width / 2,
        r.top,
        22,
        '<path d="M12 21V4M5 11l7-7 7 7"/>',
        colour,
        [
          { transform: "translateY(10px)", opacity: 0 },
          { opacity: 1, offset: 0.3 },
          { transform: "translateY(-26px)", opacity: 0 }
        ],
        { duration: 520 }
      );
    },
    // light and dark: the new sky spreads from the button
    sky(r) {
      const size = Math.hypot(innerWidth, innerHeight) * 2,
        dark = document.documentElement.dataset.theme === "dark"; // still the old one
      fly(
        "glow",
        dot(r.left + r.width / 2, r.top + r.height / 2, size, dark ? "#fdebcb" : "#142850"),
        [
          { transform: "scale(0)", opacity: 0.75 },
          { transform: "scale(1)", opacity: 0 }
        ],
        { duration: 750, easing: "ease-out" }
      );
      sparks(r.left, r.top + r.height / 2, 7, [C.amber, C.white], 1.6, 4, 60);
    }
  };

  const isButton = "button, a[href], .ln[role=button]";
  addEventListener(
    "click",
    (e) => {
      const button = e.target instanceof Element && e.target.closest(isButton);
      if (!button || button.disabled || button.getAttribute("aria-disabled") === "true" || Q.fast) return;
      const r = button.getBoundingClientRect(),
        keyboard = !e.detail,
        style = getComputedStyle(button);
      const x = keyboard ? r.left + r.width / 2 : e.clientX,
        y = keyboard ? r.top + r.height / 2 : e.clientY,
        colour = style.getPropertyValue("--hot").trim() || C.teal;
      toTop();
      if (Q.calm())
        return fly(
          "flash",
          {
            left: r.left + "px",
            top: r.top + "px",
            width: r.width + "px",
            height: r.height + "px",
            borderRadius: style.borderRadius
          },
          [{ opacity: 0.5 }, { opacity: 0 }],
          { duration: 250 }
        );
      FX[Q.effectOf(button)](r, x, y, style.borderRadius, colour);
    },
    true
  ); // before the button's own work, because that may take the button away

  Q.effectOf = (button) => (WHICH.find(([selector]) => button.matches(selector)) || [0, "ripple"])[1];

  // ---- a right answer throws little cubes, a wrong one shakes
  const CUBE =
    '<svg viewBox="0 0 24 24"><path d="M12 1 22 7v10l-10 6L2 17V7Z" fill="currentColor"/><path d="M2 7l10 6v10L2 17Z" fill="#08142e" opacity=".18"/><path d="M22 7l-10 6v10l10-6Z" fill="#08142e" opacity=".35"/></svg>';
  const cubes = (x, y, count, far) => {
    const colours = [C.teal, C.amber, C.violet, C.cyan, C.coral];
    for (let i = 0; i < count; i++) {
      const dx = random(-far, far),
        up = random(far * 0.35, far),
        size = random(11, 20);
      const e = fly(
        "icon",
        {
          left: x - size / 2 + "px",
          top: y - size / 2 + "px",
          width: size + "px",
          height: size + "px",
          color: colours[i % 5]
        },
        [
          { transform: "scale(.4)", opacity: 1 },
          {
            transform: `translate(${dx * 0.7}px,${-up}px) rotate(${dx}deg)`,
            opacity: 1,
            offset: 0.45,
            easing: "cubic-bezier(.4,0,.9,.6)"
          },
          { transform: `translate(${dx}px,${far * 0.55}px) rotate(${dx * 2.5}deg)`, opacity: 0 }
        ],
        { duration: random(850, 1250) }
      );
      e.innerHTML = CUBE;
    }
  };
  Q.fxVerdict = (ok) => {
    const ring = $(".spot");
    if (!ring || Q.calm() || Q.fast) return;
    const r = ring.getBoundingClientRect();
    toTop();
    if (ok) return cubes(r.left + r.width / 2, r.top + r.height / 2, 14, 130);
    ring.animate(
      [0, -9, 8, -5, 3, 0].map((d) => ({ transform: `translateX(${d}px)` })),
      { duration: 380 }
    );
    sparks(r.left + r.width / 2, r.bottom, 8, [C.coral, "#ffb3bb"], 0.4, 2.7, 46);
  };
  Q.fxParty = () => {
    if (Q.calm() || Q.fast) return;
    toTop();
    [0.25, 0.5, 0.75].forEach((part, i) =>
      setTimeout(() => cubes(innerWidth * part, innerHeight * 0.38, 18, 210), i * 180)
    );
  };
})();
