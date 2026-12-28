/* Tune: move sliders, the picture follows at once. knobs: [[label, min, max, step, start], ...], good: values that work */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;

  K.tune = function (s, ui) {
    const v = s.knobs.map((k) => k[4]);
    ui.box.className = "two live";
    ui.box.innerHTML = `<div class="panel"><div id="stage"></div></div><div class="panel"><p class="fname">${esc(s.name || "main.py")}</p><pre class="code vs" id="src"></pre><div class="knobs">${s.knobs.map((k, i) => `<label for="k${i}"><span>${k[0]}</span><output id="o${i}"></output><input type="range" id="k${i}" min="${k[1]}" max="${k[2]}" step="${k[3]}" value="${k[4]}"></label>`).join("")}</div><p class="tally" id="score" aria-live="polite"></p><button class="btn go" id="check">That is it</button></div>`;
    const st = Q.stages[s.stage.type]($("#stage"), s.stage);
    let r;
    const draw = () => {
      r = st.draw(v);
      $("#src").innerHTML = Q.code(
        s.code.replace(
          /▢/g,
          (
            (i) => () =>
              String(v[i++])
          )(0)
        ),
        "a.py"
      );
      s.knobs.forEach((k, i) => {
        $("#o" + i).textContent = v[i];
        $("#k" + i).value = v[i];
      });
      $("#score").innerHTML = r.score || "";
    };
    s.knobs.forEach(
      (k, i) =>
        ($("#k" + i).oninput = (e) => {
          v[i] = +e.target.value;
          draw();
        })
    );
    $("#check").onclick = () =>
      r.ok
        ? ui.done("#stage", s.why, { by: "#stage" })
        : ui.bad("#score", typeof s.no === "function" ? s.no(v, r) : s.no, { up: true });
    draw();
    return {
      how: s.how || "Move the slider. The picture and the code follow at once.",
      hint: (n) =>
        n
          ? [`#k0`, `Try ${s.good.map((g, i) => `<b>${s.knobs[i][0]}</b> at ${g}`).join(" and ")}.`]
          : ["#stage", s.hint],
      wrong: () => {
        s.knobs.forEach((k, i) => (v[i] = k[4]));
        draw();
        $("#check").click();
      },
      right: () => {
        s.good.forEach((g, i) => (v[i] = g));
        draw();
        $("#check").click();
      }
    };
  };
})();
