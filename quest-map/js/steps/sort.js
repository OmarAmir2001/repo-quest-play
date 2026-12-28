/* Sort into 2 or 3 groups, one thing at a time. items: [[text, group number, why, what it is], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { mix, all } = Q.stepTools;

  K.sort = function (s, ui) {
    const o = mix(s.items.length, s.question);
    let at = 0;
    ui.box.className = "one";
    ui.box.innerHTML = `<div id="item" class="item"></div><div class="bins" id="bins" style="--n:${s.bins.length}">${s.bins.map((b, i) => `<button class="bin" data-b="${i}"><b>${b}</b><span class="in"></span></button>`).join("")}</div>`;
    const show = (t) => (s.plain ? t : `<code>${esc(t)}</code>`),
      draw = () => {
        $("#item").innerHTML =
          at < o.length
            ? `<span class="small">${at + 1} of ${o.length}</span><div class="big">${show(s.items[o[at]][0])}</div>${s.items[o[at]][3] ? `<span class="label">${s.items[o[at]][3]}</span>` : ""}`
            : `<span class="small">All sorted</span><div class="big">${o.length} of ${o.length}</div>`;
      };
    const B = (i) => $(`[data-b="${i}"]`);
    const put = (b) => {
      if (at >= o.length) return;
      const it = s.items[o[at]];
      if (it[1] !== b) return ui.bad(B(b), it[2]);
      $(".in", B(b)).insertAdjacentHTML("beforeend", `<span class="got">${show(it[0])}</span>`);
      at++;
      draw();
      at === o.length ? ui.done(B(b), it[2], { by: "#bins" }) : ui.good(B(b), it[2], { by: "#bins" });
    };
    all(".bin", ui.box).forEach((b) => (b.onclick = () => put(+b.dataset.b)));
    draw();
    Q.drag(ui.box, ".item", ".bin", (el, to) => put(+to.dataset.b));
    return {
      how: s.how || "Drag it into the right group, or click the group.",
      hint: (n) => (n ? [B(s.items[o[at]][1]), "It belongs here."] : ["#item", s.hint]),
      wrong: () => put((s.items[o[at]][1] + 1) % s.bins.length),
      right: () => put(s.items[o[at]][1])
    };
  };
})();
