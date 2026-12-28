/* Build a Dockerfile from blocks, build it, run it, build it again */
(function () {
  const Q = window.Quest,
    K = Q.kinds,
    { $ } = Q;
  const { mix, all } = Q.stepTools;

  K.docker = function (s, ui) {
    const o = mix(s.blocks.length, s.question);
    let lines = [],
      busy = false,
      slow = 0,
      phase = 0;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches || Q.fast;
    ui.box.className = "three";
    ui.box.innerHTML = `<div class="panel"><p class="fname">Blocks</p><div class="answers tight" id="tray"></div></div><div class="panel"><p class="fname">Dockerfile</p><ol class="df" id="df"></ol><button class="btn go" id="build" style="margin-top:12px">Build and run</button></div>
      <div class="panel"><p class="fname">Terminal <span class="clock" id="clock"></span></p><ol class="ph" id="ph"><li>Build</li><li>Run</li><li>Build again</li></ol><pre class="code vs plain wrap" id="term">Put the blocks in the file, then build.</pre></div>`;
    const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms)),
      alive = () => document.body.contains(ui.box) && $("#df");
    const lineEl = (i) => $(`#df li[data-n="${Math.max(0, Math.min(i, lines.length - 1))}"]`) || $("#df");
    const steps = (n, no) => {
      phase = n;
      all("#ph li", ui.box).forEach((l, i) => {
        l.className = i < n ? "on" : i === n ? (no ? "no" : "now") : "";
      });
    };
    const term = (t, add) => {
      const e = $("#term");
      e.dataset.t = add ? e.dataset.t + "\n" + t : t;
      e.innerHTML = Q.code(e.dataset.t, "term");
      e.scrollTop = e.scrollHeight;
    };
    const draw = () => {
      $("#tray").innerHTML = o
        .map(
          (k) =>
            `<button class="answer" data-k="${k}" ${lines.includes(k) ? "disabled" : ""}><span class="codeopt">${Q.code(s.blocks[k], "Dockerfile")}</span></button>`
        )
        .join("");
      $("#df").innerHTML =
        lines
          .map(
            (k, n) =>
              `<li data-n="${n}"><span class="codeopt">${Q.code(s.blocks[k], "Dockerfile")}</span><span class="mv2"><button data-up="${n}" aria-label="Move up" ${n ? "" : "disabled"}>↑</button><button data-out="${n}" aria-label="Take out">×</button></span></li>`
          )
          .join("") +
        (lines.length < s.blocks.length
          ? `<li class="next">${lines.length ? "Next block" : "Click a block on the left"}</li>`
          : "");
      all("#tray .answer", ui.box).forEach(
        (b) =>
          (b.onclick = () => {
            if (busy) return;
            Q.hush();
            lines.push(+b.dataset.k);
            draw();
          })
      );
      all("[data-up]", ui.box).forEach(
        (b) =>
          (b.onclick = () => {
            if (busy) return;
            Q.hush();
            const n = +b.dataset.up;
            [lines[n - 1], lines[n]] = [lines[n], lines[n - 1]];
            draw();
          })
      );
      all("[data-out]", ui.box).forEach(
        (b) =>
          (b.onclick = () => {
            if (busy) return;
            Q.hush();
            lines.splice(+b.dataset.out, 1);
            draw();
          })
      );
    };
    const clock = async (rows, from) => {
      let t = from || 0;
      for (const r of rows) {
        if (!alive()) return t;
        term(` ${r.cached ? "CACHED" : "=>"} [${r.i + 1}/${rows.length}] ${r.text}`, true);
        const to = t + r.secs,
          n = Math.max(1, Math.min(18, Math.round(r.secs)));
        for (let k = 1; k <= n; k++) {
          await wait(r.secs > 3 ? 95 : 110);
          if (!alive()) return t;
          $("#clock").textContent = (t + ((to - t) * k) / n).toFixed(1) + " s";
        }
        t = to;
      }
      return t;
    };
    const stop = (i, why, o2) => {
      busy = false;
      $("#build").disabled = false;
      steps(phase, true);
      ui.bad(lineEl(i), why, { by: "#df", ...o2 });
    };
    async function go() {
      if (busy) return;
      Q.hush();
      if (!lines.length)
        return Q.spot("#tray", "Put at least one block in the file first. This cost nothing.", {
          title: "The file is empty"
        });
      busy = true;
      $("#build").disabled = true;
      const r = Q.dockerSim(lines.map((k) => s.blocks[k]));
      steps(0);
      term("$ docker build -t rides .");
      let t = await clock(r.rows);
      if (!alive()) return;
      if (r.err) {
        term(r.err.out, true);
        return stop(r.err.i, r.err.why);
      }
      term(
        `Built in ${t.toFixed(0)} s. Size: about ${r.size >= 1000 ? (r.size / 1000).toFixed(1) + " GB" : r.size + " MB"}`,
        true
      );
      await wait(500);
      steps(1);
      term("\n$ docker run -d -p 8000:8000 rides", true);
      await wait(600);
      if (!alive()) return;
      if (!r.run.ok) {
        term(r.run.out, true);
        return stop(r.run.i, r.run.why);
      }
      term('$ curl localhost:8000/health\n200 OK {"status":"ok"}', true);
      await wait(700);
      if (!alive()) return;
      const w = s.want || {},
        find = (re) => lines.findIndex((k) => re.test(s.blocks[k]));
      if (w.noSecret && r.secret >= 0)
        return stop(
          r.secret,
          "It runs, but now everybody who gets the image can read your keys. Give secrets to the container when it starts, with <code>--env-file</code>."
        );
      if (w.maxMB && r.size > w.maxMB)
        return stop(
          find(/^FROM/),
          `It runs, but the image is about ${(r.size / 1000).toFixed(1)} GB. The limit is ${w.maxMB} MB. Look at the base image.`
        );
      if (w.nonRoot && r.root)
        return stop(
          find(/^CMD/),
          "It runs, but as <b>root</b>. If somebody breaks into the app, he owns the whole container. Two blocks on the left change the user."
        );
      steps(2);
      term("\n# Karim changed one line in main.py\n$ docker build -t rides .", true);
      await wait(500);
      const again = r.again("main.py");
      t = await clock(again);
      if (!alive()) return;
      term(`Built in ${t.toFixed(1)} s. The limit is ${s.limit} s.`, true);
      if (t > s.limit)
        return stop(
          r.copyAll,
          `One changed line cost ${t.toFixed(0)} seconds. <code>COPY . .</code> brings your code in <b>before</b> pip, so every change makes Docker install everything again. Copy only <code>requirements.txt</code> first, install, and copy the rest afterwards.`,
          slow++ ? {} : { cost: 0, title: "It runs, but it is slow" }
        );
      busy = false;
      steps(3);
      ui.done("#build", s.why, { by: "#build" });
    }
    $("#build").onclick = go;
    draw();
    steps(0);
    const good = s.solution.map((t) => s.blocks.indexOf(t));
    return {
      how: s.how || "Click blocks to fill the file. The arrow moves a block up, × takes it out. Then build.",
      hint: (n) => {
        const i = good.findIndex((k, x) => lines[x] !== k);
        if (i < 0) return ["#build", "The file looks good. Build it."];
        if (!n) return ["#df", s.hint];
        return lines.includes(good[i])
          ? [lineEl(lines.indexOf(good[i])), `This belongs on line ${i + 1}.`]
          : [$(`#tray [data-k="${good[i]}"]`), `Line ${i + 1} is this block.`];
      },
      wrong: () => {
        if (busy) return false;
        lines = [good[1]];
        draw();
        go();
      },
      right: () => {
        lines = good.slice();
        draw();
        go();
      },
      free: false
    };
  };
})();
