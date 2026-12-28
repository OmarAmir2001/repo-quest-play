/* Quest.drag lets things be dragged as well as clicked. */
(function () {
  const Q = window.Quest;

  // drag el onto a target; a click still works. sel: what can be dragged, to: where it can land
  Q.drag = function (root, sel, to, land) {
    root.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(sel);
      if (!el || el.disabled || e.button || (e.pointerType === "touch" && !el.matches(".tok,.codebit,.item *,.item")))
        return;
      const x0 = e.clientX,
        y0 = e.clientY,
        box = el.getBoundingClientRect();
      let ghost = null;
      const over = (ev) => {
        const t = document.elementFromPoint(ev.clientX, ev.clientY);
        return t && t.closest(to);
      };
      const move = (ev) => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
          Q.hush();
          ghost = el.cloneNode(true);
          ghost.className += " ghost";
          ghost.style.width = box.width + "px";
          document.body.append(ghost);
          el.classList.add("lifted");
        }
        ghost.style.transform = `translate(${box.left + ev.clientX - x0}px,${box.top + ev.clientY - y0}px) rotate(-2deg)`;
        root.querySelectorAll(".over").forEach((n) => n.classList.remove("over"));
        const t = over(ev);
        if (t) t.classList.add("over");
      };
      const up = (ev) => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        if (!ghost) return;
        ghost.remove();
        el.classList.remove("lifted");
        root.querySelectorAll(".over").forEach((n) => n.classList.remove("over"));
        const stop = (c) => {
          c.stopPropagation();
          c.preventDefault();
        };
        addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => removeEventListener("click", stop, true), 30);
        const t = ev.type === "pointerup" && over(ev);
        if (t) land(el, t);
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
  };
})();
