/* Trust is 0: the boss shows the player the door.
   Quest.fired(level, concepts) opens by itself from Quest.Trust. concepts: [[name, one sentence, how often it went wrong], ...]
   To change the scene, edit play(). To change what is on the list, edit the second argument of trust.lose() in a level. */
(function () {
  const Q = window.Quest,
    { $ } = Q;
  const PEN = 'stroke="#08142e" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

  async function play(s) {
    const floor = 352,
      doorX = 520;
    s.add(
      `<path d="M-700 0 H1400" ${PEN} stroke-width="3"/><rect x="-700" y="0" width="2100" height="500" fill="#08142e" opacity=".28"/>`,
      0,
      floor
    );
    // outside, seen through the open door
    s.add(
      `<rect x="-48" y="-196" width="96" height="196" fill="#fdebcb" ${PEN}/><circle cx="14" cy="-140" r="17" fill="#f5a623"/><path d="M-47 -34 Q-10 -66 47 -40 V-1 H-47 Z" fill="#33cec0"/>`,
      doorX,
      floor
    );
    const outside = s.add("", 0, 0); // the player walks into this layer, behind the door
    const leaf = s.add(
      `<rect x="0" y="-196" width="96" height="196" fill="#2cacd1" ${PEN}/><rect x="14" y="-180" width="68" height="70" rx="5" fill="none" ${PEN} opacity=".5"/><circle cx="80" cy="-92" r="5" fill="#f5a623" ${PEN}/>`
    );
    const door = (open) => {
      leaf.style.transform = `translate(${doorX - 48}px,${floor}px) scaleX(${open ? 0.16 : 1})`;
    };
    door(false);
    const frame = s.add(
      `<path d="M-54 0 V-202 H54 V0" fill="none" stroke="#fff" stroke-width="11"/><path d="M-60 0 V-208 H60 V0 M-48 0 V-196 H48 V0" fill="none" ${PEN}/>`,
      doorX,
      floor
    );
    void frame;
    // the boss: a tie, eyebrows, and an arm that points
    const boss = s.add(
      `<rect x="-25" y="-80" width="50" height="78" rx="22" fill="#a78bfa" ${PEN}/><path d="M-6 -78 h12 l-3 10 5 24 -8 9 -8 -9 5 -24 Z" fill="#ff6b7a" ${PEN} stroke-width="2"/><circle cy="-103" r="23" fill="#fff" ${PEN}/><path d="M-1 -113 l9 4 M20 -113 l-8 4" ${PEN} fill="none"/><circle cx="5" cy="-103" r="2.600" fill="#08142e"/><circle cx="15" cy="-103" r="2.600" fill="#08142e"/><path d="M4 -89 q6 -5 12 0" fill="none" ${PEN}/>${Q.tag(0, 20, "The boss", 14)}`,
      118,
      floor
    );
    const arm = s.add(
      `<path d="M0 0 H50" fill="none" stroke="#08142e" stroke-width="17" stroke-linecap="round"/><path d="M0 0 H50" fill="none" stroke="#a78bfa" stroke-width="12" stroke-linecap="round"/><path d="M54 0 h17" stroke="#08142e" stroke-width="10" stroke-linecap="round"/><path d="M54 0 h17" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/>`
    );
    const point = (deg) => {
      arm.style.transform = `translate(136px,${floor - 60}px) rotate(${deg}deg)`;
    };
    point(78);
    // the player, carrying a box
    const sad =
        '<path d="M1 -58 q5 -5 10 0" fill="none" stroke="#08142e" stroke-width="2.400" stroke-linecap="round"/>',
      calm = '<path d="M1 -61 h10" fill="none" stroke="#08142e" stroke-width="2.400" stroke-linecap="round"/>';
    const you = s.add(
      `<rect x="-17" y="-52" width="34" height="50" rx="17" fill="#f5a623" ${PEN}/><g class="head"><circle cy="-68" r="16" fill="#fff" ${PEN}/><circle cx="2" cy="-71" r="2.200" fill="#08142e"/><circle cx="10" cy="-71" r="2.200" fill="#08142e"/><g class="mouth">${calm}</g></g><g class="stuff" opacity="0"><path d="M4 -46 l4 -17 6 2 M22 -46 v-15" fill="none" ${PEN}/><circle cx="22" cy="-64" r="6" fill="#33cec0" ${PEN} stroke-width="2"/><rect x="-1" y="-46" width="36" height="26" rx="3" fill="#dfe8f4" ${PEN}/></g>${Q.tag(0, 20, "You", 14)}`,
      262,
      floor
    );
    const m = s.meter(262, 74);
    m.set(3);
    await s.wait(700);
    m.set(0, true);
    await s.shake(m, 262, 74);
    await s.wait(300);
    $(".mouth", you).innerHTML = sad;
    point(-9);
    s.pop(boss, 118, floor);
    await s.wait(350);
    const say = s.tag("There is the door.", 186, 170, 19);
    s.pop(say, 186, 170);
    door(true);
    await s.wait(1300);
    $(".stuff", you).setAttribute("opacity", "1");
    s.pop(you, 262, floor);
    await s.wait(650);
    say.style.opacity = 0;
    you.style.transition = "transform .27s ease-in-out";
    for (let i = 1; i <= 8; i++) {
      s.at(you, 262 + i * 32, floor - (i % 2 ? 9 : 0));
      if (i === 7) outside.append(you);
      await s.wait(270);
    }
    you.style.transition = "transform .6s, opacity .5s";
    s.at(you, 536, floor - 12, 0.72);
    you.style.opacity = 0;
    await s.wait(600);
    point(78);
    door(false);
    await s.wait(700);
    const note = s.add(
      `<rect x="-40" y="-31" width="80" height="62" rx="5" fill="#fff" ${PEN}/><text text-anchor="middle" y="-7" font-size="15" font-weight="800" fill="#08142e">Gone</text><text text-anchor="middle" y="13" font-size="15" font-weight="800" fill="#08142e">studying</text>`,
      doorX,
      floor - 132
    );
    s.pop(note, doorX, floor - 132);
    await s.wait(500);
    const t = s.tag("Come back when you are ready.", 250, 150, 17);
    s.pop(t, 250, 150);
    await s.wait(1600);
  }

  Q.fired = function (level, concepts) {
    const d = document.createElement("dialog"),
      n = concepts.length;
    d.className = "cover fired";
    d.setAttribute("aria-labelledby", "firedTitle");
    document.body.append(d);
    d.innerHTML = `<div class="show" style="background:#33466b"><svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The boss points at the door. You take your things and leave, and a note on the door says: gone studying."></svg></div>
      <div class="say"><p class="kick">Your ${Q.config.trust.word} is 0</p><h1 id="firedTitle" tabindex="-1">You have been laid off</h1>
      <div><p>Go back to studying ${n === 1 ? "this concept" : `these ${n} concepts`}, then return and try again. Your place is still free.</p>
      <ul class="study" tabindex="0" aria-label="Concepts to study">${concepts.map(([name, text, times]) => `<li><b>${name}</b>${times > 1 ? `<small>${times} mistakes</small>` : ""}<p>${text}</p></li>`).join("")}</ul></div>
      <div class="nav"><button class="btn go" id="backIn">I studied. Start again</button><button class="btn" id="toMap">Back to the map</button></div></div>`;
    const bye = (then) => {
      d.close();
      d.remove();
      then();
    };
    $("#backIn", d).onclick = () => bye(() => Q.play(level));
    $("#toMap", d).onclick = () =>
      bye(() => {
        location.hash = "";
      });
    d.addEventListener("cancel", (e) => e.preventDefault()); // there is no way back into this round
    d.showModal();
    Q.unspot();
    $("#firedTitle", d).focus({ preventScroll: true });
    Q.act($("svg", d), play);
  };
})();
