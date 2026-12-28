(function () {
  Quest.addGame({
    id: "python-search",
    topic: "python",
    type: "predict",
    name: "Search and sort",
    goal: "The same job, done in two ways: one takes a second, the other a week. See with your own hands why.",
    story: {
      who: "boss",
      says: "The report takes four hours. Why?!",
      text: "The app looks up zones thousands of times, and every time it reads the whole list. There is a much faster way. You will not read about it: you will find it with your own hands."
    },
    refresher: [
      [
        "Sorted means you can skip",
        "In a phone book you do not start at page 1. You open it somewhere, and then you know in which direction to go."
      ],
      [
        "Halves get small quickly",
        "100, 50, 25, 12, 6, 3, 1. Cut the rest in half a few times, and only one thing is left."
      ],
      [
        "The box decides the speed",
        "A list looks at one item after the other. A set goes straight to the right place.",
        '"Giza" in ["Cairo", "Giza"]   # True\n"Giza" in {"Cairo", "Giza"}   # True'
      ]
    ],
    steps: [
      {
        kind: "hunt",
        scene: "The report needs zone 74. Every box that you open counts as one look.",
        question: "The boxes are sorted from small to large. Find zone 74 with 4 looks",
        n: 15,
        target: 74,
        limit: 4,
        what: "Box",
        how: "Click any box to open it. Its number tells you whether 74 is further left or further right.",
        hint: "After one look, you want to be rid of as many boxes as possible, whatever is inside.",
        no: "Each look should rule out as many boxes as possible. Which box does that: one at the edge, or one in the middle?",
        why: "Always the middle: 15, 7, 3, 1. Each look throws half away. This is called binary search, and it needs a sorted list.",
        concept: ["Binary search", "In a sorted list look in the middle, and throw half away each time."]
      },

      {
        kind: "type",
        scene: "Every look in the middle throws half of the boxes away: 1,000, 500, 250 and so on.",
        question: "How many looks are enough for 1,000 sorted zones?",
        label: "Looks",
        ph: "a number",
        answer: ["10"],
        near: [
          ["^(1000|999|1,000)$", "This is how many you need when you go one by one."],
          ["^500$", "You throw away half <b>each time</b>, not only once."],
          ["^(8|9)$", "Very close. 2 × 2 × 2 … how often, until you pass 1,000?"],
          ["^(11|12)$", "It would work, but fewer are enough."]
        ],
        no: "Halve 1,000 again and again. How often, until only one is left?",
        hint: "1000, 500, 250, 125, 62, 31, 15, 7, 3, 1.",
        why: "Ten looks for a thousand, twenty for a million. Going one by one could take a million.",
        concept: ["Halving", "Twice as much data costs only one look more."]
      },

      {
        kind: "swap",
        scene: "You may only compare the two marked bars. Swap them when the left one is larger.",
        question: "Sort the bars from small to large",
        values: [7, 3, 9, 2],
        hint: "The smaller one belongs on the left.",
        why: "Six looks for only four numbers. For 1,000 numbers it would be about 500,000. Python’s <code>sorted()</code> is much cleverer, so use it.",
        concept: ["Comparing all neighbours", "Twice as many items cost four times as many looks."]
      },

      {
        kind: "pick",
        scene: "The list zones has 10,000 zones. The report asks 10,000 times whether a zone is in it. It takes ages.",
        question: "Which change makes the report much faster?",
        mono: 1,
        hint: "Which box finds a value without looking through it?",
        concept: ["Set for “is it in?”", "x in list looks through everything. x in set finds it at once."],
        opts: [
          [
            "zones = set(zones)\nif 74 in zones: ...",
            "A set finds a value at once, however large it is. One word more, and the program is thousands of times faster."
          ],
          [
            "zones = sorted(zones)\nif 74 in zones: ...",
            "Sorting alone does not help: <code>in</code> still goes through a list one by one."
          ],
          ["zones = list(zones)\nif 74 in zones: ...", "It is a list already. Nothing changes."],
          ["for z in zones:\n    if z == 74: ...", "This is what <code>in</code> does with a list, only slower."]
        ]
      }
    ]
  });
})();
