/* Swap: sort by hand, pair by pair */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $ } = Q;
  const { all } = Q.stepTools;

  K.swap = function (s, ui) {
    let v = s.values.slice(),
      i = 0,
      end = v.length - 1,
      count = 0;
    const top = Math.max(...v);
    ui.box.className = "one";
    ui.box.innerHTML =
      '<div class="panel"><div class="poles" id="bars"></div><div class="row mid"><button class="btn go" data-a="1">Swap them</button><button class="btn go" data-a="0">Keep them</button></div><p class="tally" id="score"></p></div>';
    const draw = (over) => {
      $("#bars").innerHTML = v
        .map(
          (x, k) =>
            `<div class="pole ${!over && (k === i || k === i + 1) ? "on" : ""} ${over || k > end ? "fixed" : ""}" style="--h:${(x / top) * 100}%"><span>${x}</span></div>`
        )
        .join("");
      $("#score").innerHTML = `Pairs you looked at: <b>${count}</b>`;
    };
    draw();
    const act = (sw) => {
      const need = v[i] > v[i + 1];
      if (sw !== need)
        return ui.bad(
          "#bars",
          need
            ? `${v[i]} is larger than ${v[i + 1]}, but it stands on the left. Small ones go left.`
            : `${v[i]} is not larger than ${v[i + 1]}. They already stand right.`,
          { by: "#score" }
        );
      count++;
      const t = need
        ? `${v[i]} is larger, so it moves to the right.`
        : `Already in order, so nothing moves. Looking at them still took time.`;
      if (need) [v[i], v[i + 1]] = [v[i + 1], v[i]];
      i++;
      let round = "";
      if (i >= end) {
        round = ` The end of a round: ${v[end]} has found its place.`;
        end--;
        i = 0;
      }
      if (end < 1) {
        draw(true);
        return ui.done("#bars", s.why, { by: "#score" });
      }
      draw();
      ui.good("#bars", t + round, { by: "#score" });
    };
    all("[data-a]", ui.box).forEach((b) => (b.onclick = () => act(b.dataset.a === "1")));
    return {
      how: s.how || "Compare the two marked bars. Swap them, or keep them?",
      hint: (n) => (n ? [`[data-a="${v[i] > v[i + 1] ? 1 : 0}"]`, "This one."] : ["#bars .on", s.hint]),
      wrong: () => act(!(v[i] > v[i + 1])),
      right: () => act(v[i] > v[i + 1])
    };
  };
})();
