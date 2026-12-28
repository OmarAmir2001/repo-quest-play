/* A visitor, a door outside, a door inside. */
(function () {
  const Q = window.Quest,
    S = Q.stages,
    svg = Q.stageSvg;

  S.ports = function (el, o) {
    const n = svg(
      el,
      520,
      190,
      `<text x="52" y="34" class="t" text-anchor="middle">Browser</text><rect x="14" y="52" width="76" height="62" rx="9" fill="var(--b2)" stroke="var(--b3)" stroke-width="3"/><path d="M14 68h76" stroke="var(--b3)" stroke-width="3"/><text x="52" y="136" class="t s" text-anchor="middle">knocks at</text><text x="52" y="154" class="t" text-anchor="middle">${o.asks}</text>
      <rect x="170" y="14" width="338" height="162" rx="16" fill="none" stroke="var(--b3)" stroke-width="3" stroke-dasharray="8 6"/><text x="186" y="38" class="t">Server</text><rect x="152" y="60" width="38" height="46" rx="8" fill="#f5a623"/><text x="171" y="88" class="t d" text-anchor="middle" id="pa">?</text>
      <rect x="306" y="34" width="186" height="124" rx="14" fill="var(--b2)" stroke="#33cec0" stroke-width="3"/><text x="336" y="58" class="t">Container</text><rect x="288" y="60" width="42" height="46" rx="8" fill="#33cec0"/><text x="309" y="88" class="t d" text-anchor="middle" id="pb">?</text>
      <circle cx="436" cy="92" r="27" fill="#a78bfa"/><text x="436" y="90" class="t d" text-anchor="middle">app</text><text x="436" y="105" class="t d s" text-anchor="middle">${o.app}</text><text x="436" y="140" class="t s" text-anchor="middle" id="host"></text>
      <g class="mv" id="dot" style="transform:translate(70px,83px);opacity:0"><rect x="-13" y="-9" width="26" height="18" rx="3" fill="#fff" stroke="#08142e" stroke-width="2"/><path d="M-13-8 0 2 13-8" fill="none" stroke="#08142e" stroke-width="2"/></g>`,
      "A message travels from the browser through two doors to the app."
    );
    const q = (s) => n.querySelector(s),
      go = (x) => (q("#dot").style.transform = `translate(${x}px,83px)`);
    const set = (v) => {
      const [a, b, h] = o.read(v);
      q("#pa").textContent = a;
      q("#pb").textContent = b;
      q("#host").textContent = h;
      return [a, b, h];
    };
    return {
      reset() {
        q("#dot").style.opacity = 0;
        go(70);
      },
      async run(ctx) {
        const [a, b, h] = set(ctx.values),
          dot = q("#dot");
        dot.style.opacity = 0;
        go(70);
        await ctx.line(o.lineP, 500);
        dot.style.opacity = 1;
        go(132);
        await ctx.line(o.lineP, 600);
        if (a !== o.asks) {
          go(80);
          await ctx.line(o.lineP, 500);
          return {
            ok: false,
            line: o.lineP,
            why: `The browser knocks at door ${o.asks}, but outside only door ${a} is open. Nobody opens.`
          };
        }
        go(270);
        await ctx.line(o.lineP, 600);
        if (b !== o.app) {
          go(230);
          await ctx.line(o.lineP, 500);
          return {
            ok: false,
            line: o.lineP,
            why: `The message gets to the container and knocks at ${b}. But the app listens at ${o.app}, so nobody hears it.`
          };
        }
        go(360);
        await ctx.line(o.lineH === undefined ? o.lineP : o.lineH, 600);
        if (h && h !== "0.0.0.0") {
          go(290);
          await ctx.line(o.lineH, 500);
          return {
            ok: false,
            line: o.lineH,
            why: `It is inside the container, but the app listens only to <code>${h}</code>, and that means: only to itself.`
          };
        }
        go(436);
        await ctx.line(o.lineP, 600);
        go(70);
        await ctx.line(-1, 700);
        return { ok: true };
      }
    };
  };
})();
