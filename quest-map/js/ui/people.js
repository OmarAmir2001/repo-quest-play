/* The team. The same five people in every story, always with the same face and colour. */
(function () {
  const Q = window.Quest,
    INK = "#08142e",
    LINE = `stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;

  Q.people = {
    salma: {
      name: "Salma",
      job: "She has built apps for ten years, and she teaches you",
      shirt: "#33cec0",
      skin: "#e8b98f",
      back: '<path d="M-31 -112 q0 -34 31 -34 q31 0 31 34 q4 34 12 48 h-86 q8 -14 12 -48 Z" fill="#0d9c90"/>',
      front: '<path d="M-24 -112 q2 -20 24 -20 q22 0 24 20 q-6 -9 -24 -9 q-18 0 -24 9 Z" fill="#0d9c90"/>'
    },
    karim: {
      name: "Karim",
      job: "He is new, like you",
      shirt: "#a78bfa",
      skin: "#d9a273",
      back: "",
      front:
        '<path d="M-25 -112 q-4 -30 14 -33 q10 -8 22 -2 q18 2 14 35 q-6 -16 -14 -17 q-20 6 -30 1 q-4 6 -6 16 Z" fill="#3a2a20"/><circle cx="-9" cy="-107" r="8" fill="none"/><circle cx="11" cy="-107" r="8" fill="none"/><path d="M-1 -107 h4" fill="none"/>'
    },
    nour: {
      name: "Nour",
      job: "She builds the phone app",
      shirt: "#f5a623",
      skin: "#f0c8a2",
      back: '<path d="M-28 -110 q-2 -36 28 -36 q30 0 28 36 v44 h-56 Z" fill="#6b3b1f"/>',
      front: '<path d="M-25 -110 q-2 -26 25 -26 q27 0 25 26 q-10 -14 -20 -16 q-14 12 -30 16 Z" fill="#6b3b1f"/>'
    },
    boss: {
      name: "The boss",
      job: "Wants everything by Thursday",
      shirt: "#5b6b8c",
      skin: "#e2ad82",
      back: "",
      front:
        '<path d="M-25 -108 q-3 -14 3 -20 v12 Z M25 -108 q3 -14 -3 -20 v12 Z" fill="#8a94a8"/><path d="M-11 -93 q11 -8 22 0 q-11 4 -22 0 Z" fill="#8a94a8"/><path d="M-6 -78 h12 l-3 10 5 26 -8 9 -8 -9 5 -26 Z" fill="#ff6b7a"/>'
    },
    you: {
      name: "You",
      job: "",
      shirt: "#2cacd1",
      skin: "#e8b98f",
      back: "",
      front: '<path d="M-25 -110 q-2 -32 25 -32 q27 0 25 32 q-8 -16 -22 -18 q-18 2 -28 18 Z" fill="#22334f"/>'
    }
  };

  /* A person from the head to the chest. 0,0 is the middle of the lower edge. */
  Q.drawPerson = (who) => {
    const p = Q.people[who];
    return `<g ${LINE}>${p.back}<path d="M-46 0 v-30 q0 -38 46 -38 q46 0 46 38 v30 Z" fill="${p.shirt}"/><circle cy="-105" r="25" fill="${p.skin}"/>${p.front}</g>
      <circle cx="-9" cy="-107" r="2.8" fill="${INK}"/><circle cx="11" cy="-107" r="2.8" fill="${INK}"/><path class="mouth" d="M-6 -93 q7 6 14 0" fill="none" ${LINE}/>${Q.tag(0, 20, p.name, 15)}`;
  };
})();
