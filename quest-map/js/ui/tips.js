/* Three helpers that explain things where they are.
   1. Quest.spot(where, html, {kind}) marks a place on the page and puts a bubble next to it.
      where: an element, a selector, or a function that returns a rectangle (see textIn and lineIn).
      kind "hint" is amber (here is the problem), kind "why" is teal (this is why it is right).
   2. Quest.verdict(ok, where, html, {then}) is the answer to an answer: a green or red ring around what the
      player chose, the reason next to it, and one button. "Continue" runs then(); "Try again" gives the turn back.
   3. data-tip="..." on any element shows a small tooltip on hover, focus or tap. */
(function () {
  const Q = window.Quest;
  let live = null;

  // where some text sits inside an element that shows text (a <pre>, an output, a diff)
  Q.textIn = (el, text) => () => {
    const e = typeof el === "string" ? document.querySelector(el) : el;
    if (!e) return null;
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let all = "",
      nodes = [];
    for (let n; (n = walk.nextNode());) {
      nodes.push([all.length, n]);
      all += n.data;
    }
    const at = all.indexOf(text);
    if (at < 0) return null;
    const pos = (i) => {
      const [from, n] = nodes.filter(([f]) => f <= i).pop();
      return [n, i - from];
    };
    const r = document.createRange();
    r.setStart(...pos(at));
    r.setEnd(...pos(at + text.length - 1));
    r.setEnd(r.endContainer, r.endOffset + 1);
    return clip(r.getBoundingClientRect(), e);
  };
  // where some text sits inside a <textarea>, measured on an invisible copy
  Q.lineIn = (area, text) => () => {
    const a = typeof area === "string" ? document.querySelector(area) : area;
    if (!a) return null;
    const at = a.value.indexOf(text);
    if (at < 0) return null;
    const s = getComputedStyle(a),
      m = document.createElement("div");
    for (const k of [
      "fontFamily",
      "fontSize",
      "fontWeight",
      "fontStyle",
      "fontVariantLigatures",
      "lineHeight",
      "letterSpacing",
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "borderTopWidth",
      "borderRightWidth",
      "borderBottomWidth",
      "borderLeftWidth",
      "borderStyle",
      "tabSize"
    ])
      m.style[k] = s[k];
    Object.assign(m.style, {
      position: "absolute",
      visibility: "hidden",
      left: "0",
      top: "0",
      boxSizing: "border-box",
      width: a.clientWidth + parseFloat(s.borderLeftWidth) + parseFloat(s.borderRightWidth) + "px",
      whiteSpace: "pre-wrap",
      overflowWrap: "break-word"
    });
    const mark = document.createElement("span");
    mark.textContent = text;
    m.append(a.value.slice(0, at), mark, a.value.slice(at + text.length));
    document.body.append(m);
    const o = m.getBoundingClientRect(),
      q = mark.getBoundingClientRect(),
      b = a.getBoundingClientRect();
    m.remove();
    return clip(new DOMRect(b.left + q.left - o.left, b.top + q.top - o.top - a.scrollTop, q.width, q.height), a);
  };
  // keep the mark inside a box that scrolls
  function clip(r, box) {
    const b = box.getBoundingClientRect(),
      t = Math.max(r.top, b.top),
      l = Math.max(r.left, b.left);
    return new DOMRect(
      l,
      Math.min(t, b.bottom - 20),
      Math.max(18, Math.min(r.right, b.right) - l),
      Math.max(18, Math.min(r.bottom, b.bottom) - t)
    );
  }
  // bring the text into view inside its own scrolling box
  Q.reveal = (el, text) => {
    const e = typeof el === "string" ? document.querySelector(el) : el;
    if (!e) return;
    const full = "value" in e ? e.value : e.textContent,
      at = full.indexOf(text);
    if (at >= 0 && e.scrollHeight > e.clientHeight + 4)
      e.scrollTop = Math.max(
        0,
        (full.slice(0, at).split("\n").length / full.split("\n").length) * e.scrollHeight - e.clientHeight / 2
      );
  };

  Q.unspot = () => {
    if (!live) return;
    cancelAnimationFrame(live.raf);
    live.ring.remove();
    live.box.remove();
    if (live.veil) live.veil.remove();
    live = null;
  };
  const finish = () => {
    const t = live && live.then;
    Q.unspot();
    if (t) t();
  };
  Q.hush = () => {
    if (!live || !live.then) Q.unspot();
  }; // close it, unless the game waits for its button
  Q.spot = function (where, html, { kind = "hint", title, up, side, by, label = "Got it", then, veil } = {}) {
    Q.unspot();
    const mid = () => new DOMRect(innerWidth / 2 - 20, innerHeight / 3, 40, 20); // when the marked thing is gone, the reason still has to be read
    const rect0 =
      typeof where === "function"
        ? where
        : () => {
            const e = typeof where === "string" ? document.querySelector(where) : where;
            return e && e.isConnected ? e.getBoundingClientRect() : null;
          };
    const rect = () => rect0() || (then ? mid() : null);
    let r = rect();
    if (!r) return false;
    const ring = document.createElement("div"),
      box = document.createElement("div");
    ring.className = "spot " + kind;
    box.className = "bubble " + kind;
    box.setAttribute("role", "status");
    box.innerHTML = `<b class="cap">${title || (kind === "hint" ? "Look here" : "Why")}</b><div>${html}</div><button>${label}</button><i></i>`;
    document.body.append(ring, box);
    const born = Date.now(),
      close = (ms) => {
        if (live === me && Date.now() - born > ms) finish();
      };
    box.querySelector("button").onclick = (e) => close(e.detail ? 0 : 500); // a held Enter key must not skip the reason
    if (r.top < 90 || r.bottom > innerHeight - 40) {
      scrollBy({ top: r.top - innerHeight * 0.45, behavior: "auto" });
      r = rect() || r;
    }
    const me = (live = { ring, box, raf: 0, then, kind });
    if (veil) {
      me.veil = document.createElement("div");
      me.veil.className = "veil";
      me.veil.onclick = () => close(400);
      document.body.append(me.veil);
    }
    let last = "";
    const place = () => {
      if (live !== me) return;
      const q = rect();
      if (!q) return Q.unspot();
      const key = [q.left, q.top, q.width, q.height, innerWidth, innerHeight].map(Math.round).join();
      if (key !== last) {
        last = key;
        Object.assign(ring.style, {
          left: q.left - 6 + "px",
          top: q.top - 5 + "px",
          width: q.width + 12 + "px",
          height: q.height + 10 + "px"
        });
        const w = box.offsetWidth,
          h = box.offsetHeight,
          below = !(up && q.top > h + 26) && (q.bottom + h + 26 < innerHeight || q.top < h + 26);
        const x = Math.max(10, Math.min(innerWidth - w - 10, q.left + Math.min(q.width, 260) / 2 - w / 2));
        if (by) {
          // the note sits under another element, for places where everything around the mark is clickable
          const b = document.querySelector(by).getBoundingClientRect();
          box.classList.add("apart");
          box.style.left = Math.max(10, Math.min(innerWidth - w - 10, b.left)) + "px";
          box.style.top =
            (b.bottom + 10 + h > innerHeight - 8 && q.top > h + 30
              ? q.top - h - 18
              : Math.min(innerHeight - h - 8, b.bottom + 10)) + "px";
          me.raf = requestAnimationFrame(place);
          return;
        }
        if (side && q.right + w + 26 < innerWidth) {
          // beside the mark, so that nothing below it is covered
          const y = Math.max(8, Math.min(innerHeight - h - 8, q.top + q.height / 2 - 34));
          box.classList.add("beside");
          box.style.left = q.right + 20 + "px";
          box.style.top = y + "px";
          box.querySelector("i").style.cssText = `top:${q.top + q.height / 2 - y - 9}px;left:-9px`;
          me.raf = requestAnimationFrame(place);
          return;
        }
        box.classList.remove("beside");
        box.querySelector("i").style.cssText = "";
        box.classList.toggle("up", !below);
        box.style.left = x + "px";
        box.style.top = Math.max(8, Math.min(innerHeight - h - 8, below ? q.bottom + 18 : q.top - h - 18)) + "px";
        box.querySelector("i").style.left =
          Math.max(16, Math.min(w - 30, q.left + Math.min(q.width, 260) / 2 - x - 8)) + "px";
      }
      me.raf = requestAnimationFrame(place);
    };
    place();
    return true;
  };
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !document.querySelector("dialog[open]")) finish();
  });
  addEventListener("input", () => {
    if (!live || live.kind !== "yes") Q.unspot();
  }); // they are working on it, so get out of the way

  const YES = ["That’s right", "Exactly", "Well done", "Correct"],
    NO = ["Not quite", "Not this one", "Not yet"];
  let nth = 0;
  Q.verdict = function (ok, where, html, { title, cost, free, label, ...o } = {}) {
    const icon = `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="9.500"/><path d="${ok ? "M6.500 11.500l3 3 6-6.500" : "M7.500 7.500l7 7M14.500 7.500l-7 7"}"/></svg>`;
    const words = ok ? YES : NO,
      t = title || words[nth++ % words.length];
    Q.spot(where, html, {
      ...o,
      kind: ok ? "yes" : "no",
      title: `${icon}<span>${t}</span>${cost ? `<em>−${cost} trust</em>` : ""}`,
      label: label || (ok ? "Continue" : "Try again"),
      veil: ok && !free
    });
    Q.fxVerdict(ok);
    const b = document.querySelector(".bubble button");
    if (b) b.focus({ preventScroll: true });
  };

  // ---- small tooltips for data-tip
  let tip = null,
    owner = null;
  const hide = () => {
    if (tip) tip.remove();
    if (owner) owner.removeAttribute("aria-describedby");
    tip = owner = null;
  };
  const show = (e) => {
    if (owner === e) return;
    hide();
    owner = e;
    tip = document.createElement("div");
    tip.className = "tip";
    tip.id = "tip";
    tip.setAttribute("role", "tooltip");
    tip.textContent = e.dataset.tip;
    (e.closest("dialog") || document.body).append(tip);
    e.setAttribute("aria-describedby", "tip");
    const r = e.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight,
      up = r.top > h + 14;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + Math.min(r.width, 300) / 2 - w / 2)) + "px";
    tip.style.top = (up ? r.top - h - 8 : r.bottom + 8) + "px";
  };
  const of = (t) => t instanceof Element && t.closest("[data-tip]");
  addEventListener("pointerover", (e) => {
    if (e.pointerType !== "touch") {
      const t = of(e.target);
      t ? show(t) : hide();
    }
  });
  addEventListener("focusin", (e) => {
    const t = of(e.target);
    if (t && t.matches(":focus-visible")) show(t);
  });
  addEventListener("focusout", hide);
  addEventListener("click", (e) => {
    const t = of(e.target);
    if (t && t.classList.contains("tipword")) show(t);
    else if (owner && !owner.isConnected) hide();
  });
  addEventListener("scroll", hide, true);
  // an element that disappears takes its tooltip with it
  new MutationObserver(() => {
    if (owner && !owner.isConnected) hide();
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
