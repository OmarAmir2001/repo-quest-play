/* What stands on the pages before a game: the story, then a refresher. The words come from content/. */
(function () {
  const Q = window.Quest,
    cfg = Q.config;
  const BACKGROUND = { python: "#0e7c99", git: "#5b46a8", fastapi: "#0d9c90", docker: "#33466b" };

  // somebody from the team comes in and says what is wrong. You sit at your laptop
  const scene = (story) => async (s) => {
    s.add('<path d="M-700 0 H1400 V500 H-700 Z" fill="#08142e" opacity=".3"/>', 0, 392);
    s.person("you", 520, 392);
    const laptop = s.laptop(520, 396);
    s.at(laptop, 520, 396, 0.62);
    laptop.type([["$ …", "#33cec0"]]);
    const speaker = s.person(story.who, -80, 392);
    await s.wait(60);
    s.at(speaker, 120, 392);
    await s.wait(550);
    const bubble = s.bubble(story.says, 130, 216);
    s.pop(bubble, 130, 216);
    await s.wait(250);
    await bubble.write();
    await s.wait(500);
    laptop.type([
      ["$ …", "#33cec0"],
      ["I am on it!", "#f5a623"]
    ]);
    await s.wait(9000);
  };

  const card = ([title, text, code, file = "a.py"]) =>
    `<li class="fresh"><h2>${title}</h2><p>${text}</p>${code ? `<pre class="code vs plain">${Q.code(code, file)}</pre>` : ""}</li>`;

  Q.slides = (game, type) => {
    const person = Q.people[game.story.who],
      cost = cfg.trust.cost;
    return [
      {
        title: game.name,
        bg: BACKGROUND[game.topic],
        play: scene(game.story),
        alt: `${person.name} says: ${game.story.says}`,
        next: "Next: a quick refresher",
        body: `<p>${game.story.text}</p><ul class="facts"><li><b>${type.name}</b>${type.what}</li><li><b>${game.steps.length} steps</b>No timer</li><li><b>Hints</b>Always free</li><li><b>−${cost} trust</b>For a wrong answer</li></ul>`
      },
      {
        title: "Before you start",
        wide: true,
        body: `<p>This is all you need for this game. You can open it again at any time with the button “Refresher”.</p><ul class="freshes n${game.refresher.length}">${game.refresher.map(card).join("")}</ul>`
      }
    ];
  };

  Q.morningSlides = [
    {
      title: "Five questions to wake up",
      bg: "#0e7c99",
      alt: "The sun rises behind a row of cubes.",
      next: "How it works",
      body: "<p>A few questions from games you finished, so that you still know them next week. Do it once a day, before you play or study.</p><p>You choose the topics on the map.</p>",
      play: async (s) => {
        const sun = s.add('<circle r="62" fill="#f5a623" stroke="#08142e" stroke-width="3"/>', 320, 420);
        s.add('<rect x="-700" y="0" width="2100" height="400" fill="#08142e"/>', 0, 330);
        [
          ["a.toml", 170],
          ["a.ipynb", 270],
          ["a.py", 370],
          ["test_a.py", 470]
        ].forEach(([file, x]) => s.at(s.cube(file, 46), x, 330));
        sun.style.transition = "transform 2.2s ease-out";
        await s.wait(300);
        s.at(sun, 320, 170);
        await s.wait(2400);
        s.pop(s.tag("Good morning", 320, 60, 22), 320, 60);
        await s.wait(1200);
      }
    },
    {
      title: "Nothing to lose here",
      bg: "#33466b",
      alt: "A wrong answer comes back later and is right.",
      body: '<ul class="facts"><li><b>Free</b>Mistakes, hints and time. There is no trust score</li><li><b>First</b>What went wrong in a game is asked first</li><li><b>Back</b>A question returns until you answer it right at once</li></ul>',
      play: async (s) => {
        const question = s.tag("a question", 200, 180, 20);
        await s.wait(500);
        const wrong = s.mark(false, 320, 180);
        await s.shake(question, 200, 180);
        await s.wait(500);
        wrong.style.opacity = 0;
        s.at(question, 440, 300);
        await s.wait(500);
        s.pop(s.tag("tomorrow", 440, 350, 15), 440, 350);
        await s.wait(500);
        s.mark(true, 560, 300);
        await s.wait(1000);
      }
    }
  ];
})();
