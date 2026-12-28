/* Probe: ask an API until it gives the wanted answer. ask(method, path, body) -> [status, text, why]. goals: [[status, text], ...] */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $, esc } = Q;
  const { all, sleep } = Q.stepTools;

  K.probe = function (s, ui) {
    const v = s.rows.map((r) => r[1][0]);
    let g = 0,
      busy = false;
    ui.box.className = "two live";
    ui.box.innerHTML = `<div class="panel"><p class="fname">main.py</p><pre class="code vs" id="src">${Q.code(s.code, "a.py")}</pre></div><div class="panel"><ol class="ph" id="ph">${s.goals.map((x) => `<li>${x[0]}</li>`).join("")}</ol><p class="askq" id="want"></p>${s.rows.map((r, i) => `<div class="pickr"><span>${r[0]}</span>${r[1].map((o) => `<button class="tok" data-r="${i}" data-o="${esc(o)}"><code>${esc(o)}</code></button>`).join("")}</div>`).join("")}<button class="btn go" id="send">Send it</button><div class="wire" id="wire"><i></i></div><pre class="code vs plain wrap" id="term">The answer appears here.</pre></div>`;
    const draw = () => {
      all("[data-r]", ui.box).forEach((b) => b.setAttribute("aria-pressed", v[+b.dataset.r] === b.dataset.o));
      all("#ph li").forEach((l, i) => (l.className = i < g ? "on" : i === g ? "now" : ""));
      $("#want").innerHTML = s.goals[g][1];
    };
    all("[data-r]", ui.box).forEach(
      (b) =>
        (b.onclick = () => {
          if (busy) return;
          Q.hush();
          v[+b.dataset.r] = b.dataset.o;
          draw();
        })
    );
    const send = async () => {
      if (busy) return;
      busy = true;
      Q.hush();
      const [st, body, why] = s.ask(...v),
        w = $("#wire");
      w.className = "wire go";
      await sleep(620);
      if (!document.body.contains(w)) return;
      $("#term").innerHTML = Q.code(
        `$ ${v.filter((x) => x !== "nothing").join(" ")}\n${st === 200 || st === 201 ? st + " OK" : "HTTP " + st + (st >= 400 ? " error" : "")}\n${body}`,
        "term"
      );
      w.className = "wire back " + (st < 400 ? "ok" : "no");
      await sleep(520);
      if (!document.body.contains(w)) return;
      w.className = "wire";
      busy = false;
      if (st !== s.goals[g][0])
        return ui.bad("#term", `${why} You want ${s.goals[g][0]}.`, {
          cost: 0,
          title: `This gives ${st}`,
          up: true,
          label: "Ask again"
        });
      g++;
      if (g === s.goals.length) {
        all("#ph li").forEach((l) => (l.className = "on"));
        return ui.done("#term", why + " " + s.why, { up: true });
      }
      draw();
      ui.good("#term", why, { up: true });
    };
    $("#send").onclick = send;
    draw();
    const find = (ok) => {
      const f = (i, a) =>
        i === s.rows.length
          ? (s.ask(...a)[0] === s.goals[g][0]) === ok
            ? a
            : null
          : s.rows[i][1].reduce((h, o) => h || f(i + 1, [...a, o]), null);
      return f(0, []);
    };
    return {
      free: true,
      how: s.how || "Choose what you send, and look at what comes back. Asking is free.",
      hint: (n) =>
        n
          ? [
              "#send",
              `Send <code>${esc(
                find(true)
                  .filter((x) => x !== "nothing")
                  .join(" ")
              )}</code>`
            ]
          : ["#src", s.hint],
      wrong: () => {
        find(false).forEach((o, i) => (v[i] = o));
        draw();
        send();
      },
      right: () => {
        find(true).forEach((o, i) => (v[i] = o));
        draw();
        send();
      }
    };
  };
})();
