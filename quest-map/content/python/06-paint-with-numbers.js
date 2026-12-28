(function () {
  const { three } = Quest.shared.python;

  Quest.addGame({
    id: "python-pixels",
    topic: "python",
    type: "build",
    name: "Paint with numbers",
    goal: "A picture is a list of numbers. With one if you can change every point of it. This is how photo filters work.",
    story: {
      who: "nour",
      says: "The photos look boring. Can you make a filter?",
      text: "Riders send photos of the place where they wait. A photo is only a long list of numbers, so a few lines of Python can change all of it. Every photo app in the world works like this."
    },
    refresher: [
      [
        "0 is black, 255 is white",
        "Every point of a grey picture is one number. Small is dark, large is light.",
        "pixel = 20    # nearly black\npixel = 200   # light grey"
      ],
      [
        "if and else",
        "Python asks the question. Yes: the lines under if. No: the lines under else.",
        "pixel = 90\nif pixel < 100:\n    pixel = 10\nelse:\n    pixel = 240\npixel   # 10"
      ],
      [
        "The loop does it for all",
        "The same small rule runs for thousands of points.",
        "for pixel in picture:\n    ...   # once for each point"
      ]
    ],
    steps: [
      {
        kind: "tune",
        scene: "Points below the border turn black, all others turn white.",
        question: "Move the border until your picture looks like the wanted one",
        name: "filter.py",
        code: "for pixel in picture:\n    if pixel < ▢:\n        pixel = 0\n    else:\n        pixel = 255",
        knobs: [["border", 0, 250, 10, 0]],
        good: [110],
        hint: "At 0 everything is light. Move it slowly, and watch the pyramids first, then the sand.",
        stage: { type: "pixels", goal: [110], f: (v, p) => (p < v[0] ? 0 : 255) },
        no: (v) =>
          v[0] < 110
            ? "Too much is white. Some dark sides are missing."
            : "Too much is black. The ground or the sky got lost.",
        why: "Everything below the border turns black, everything else white. Computers find letters in scanned pages with exactly this trick.",
        concept: ["A border", "One if splits all values into two groups."]
      },

      {
        kind: "live",
        scene: "Think of an old film: 0 has to become 255, and 255 has to become 0.",
        question: "Turn dark into light, and light into dark",
        name: "filter.py",
        code: "for pixel in picture:\n    pixel = ▢ - ▢",
        tokens: ["0", "128", "255", "pixel"],
        hint: "Black is 0 and should become 255. White is 255 and should become 0. What do you subtract from what?",
        why: "0 becomes 255, 255 becomes 0, and 100 becomes 155. One line for every point, and no if at all.",
        concept: ["Calculate instead of ask", "Sometimes one formula replaces many ifs."],
        slots: [
          [
            "255",
            {
              0: "0 minus something is negative, so everything turns black.",
              128: "Only half of the numbers are left. Light points turn black.",
              pixel: "Then the picture gets darker, but it does not turn around."
            }
          ],
          [
            "pixel",
            {
              0: "Then every point is the same, and the picture is gone.",
              128: "Then every point is the same grey.",
              255: "255 minus 255 is 0 for every point."
            }
          ]
        ],
        stage: {
          type: "pixels",
          goal: ["255", "pixel"],
          f: (v, p) => {
            const g = (t) => (String(t) === "pixel" ? p : +t);
            return Math.max(0, Math.min(255, g(v[0]) - g(v[1])));
          },
          path: [0, 1]
        }
      },

      {
        kind: "trace",
        scene: "The points 40, 128 and 200 come in, one after the other.",
        question: "You are the filter. What happens to each point?",
        name: "filter.py",
        code: "for pixel in [40, 128, 200]:\n    if pixel < 128:\n        pixel = 0\n    else:\n        pixel = 255",
        hint: "Is 128 smaller than 128?",
        concept: ["Test the border", "< does not include the number itself. <= does."],
        frames: [
          [1, { pixel: "40" }],
          [
            3,
            { pixel: "0" },
            [
              "40 comes in. What comes out?",
              [
                ["0", "40 is below 128, so it turns black."],
                ["255", "40 is dark. Which line does it reach?"],
                ["40", "One of the two lines always changes it."]
              ],
              "pixel"
            ]
          ],
          [1, { pixel: "128" }],
          [
            5,
            { pixel: "255" },
            [
              "Now exactly 128. What comes out?",
              [
                ["255", "128 is not <b>smaller</b> than 128, so it goes to else."],
                ["0", "Only with <code>&lt;=</code>. Look at the sign again."],
                ["128", "One of the two lines always changes it."]
              ],
              "pixel"
            ]
          ]
        ]
      },

      {
        kind: "live",
        scene: "Two borders cut the picture into black, middle grey and white, like a poster.",
        question: "Choose both borders, so that your picture looks like the wanted one",
        name: "poster.py",
        code: "for pixel in picture:\n    if pixel < ▢:\n        pixel = 0\n    elif pixel < ▢:\n        pixel = 128\n    else:\n        pixel = 255",
        tokens: ["80", "180", "255"],
        hint: "Python asks from top to bottom and stops at the first yes. Which border must come first?",
        why: "The smaller border comes first. The other way round, the second question is never reached, because every dark point has already said yes.",
        concept: ["if and elif", "Python takes the first one that is true. Order matters."],
        slots: [
          [
            "80",
            {
              180: "Now almost everything is below 180 and turns black at once. The second question gets nothing to do.",
              255: "Everything is below 255, so everything turns black."
            }
          ],
          [
            "180",
            {
              80: "Whoever is below 80 is already black. So nobody gets here, and the grey is missing.",
              255: "Now even the sun is only grey. White is left for nobody."
            }
          ]
        ],
        stage: { type: "pixels", goal: [80, 180], f: three, path: [0, 1, 2, 0, 1, 3, 4, 0, 1, 3, 6] }
      }
    ]
  });
})();
