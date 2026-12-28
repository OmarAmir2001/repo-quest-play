(function () {
  Quest.addGame({
    id: "git-bisect",
    topic: "git",
    type: "fix",
    name: "Find the bad commit",
    goal: "It worked on Monday. Now it is broken, with fifteen commits in between. Find the guilty one in four steps.",
    story: {
      who: "boss",
      says: "It worked on Monday! What did you do?",
      text: "Fifteen commits lie between Monday and today, and one of them broke the app. To read all of them takes hours. You need only four tests."
    },
    refresher: [
      [
        "Good and bad",
        "You know an old commit where it worked, and a new one where it does not. The guilty one lies between them."
      ],
      ["One test tells you about many", "If the app still works at one commit, the mistake must have come later."],
      [
        "git bisect does the walking",
        "Git jumps through the history for you. After each test you only say good or bad."
      ]
    ],
    steps: [
      {
        kind: "hunt",
        scene: "Every circle is a commit. When you click it, the test runs there.",
        question: "Find the first bad commit with 4 tests",
        mode: "bisect",
        n: 15,
        target: 8,
        limit: 4,
        what: "Commit",
        how: "Click a commit to test it. If it is good, all before it are good too. If it is bad, the mistake was made there or earlier.",
        hint: "One test should tell you something about as many commits as possible.",
        no: "Each test should rule out as many commits as possible. Which one does that: one at the edge, or one in the middle?",
        why: "Four tests instead of fifteen. Git can do this for you: it is called <code>git bisect</code>.",
        concept: ["git bisect", "Tests the commit in the middle, again and again, until the first bad one is found."]
      },

      {
        kind: "order",
        scene:
          "You stand at the newest commit, and it is broken. a1 is from Monday and worked. At the commit that git picks, the test is green.",
        question: "Now with the real commands: put them in order",
        file: "term",
        name: "Terminal",
        hint: "Start the search. Then git must know one bad and one good commit.",
        concept: ["Bisect, step by step", "start, bad, good, then test and answer, and reset at the end."],
        parts: [
          ["$ git bisect start", "Git gets ready for the search.", ""],
          ["$ git bisect bad", "Where you stand now it is broken.", "Tell git first that a search begins."],
          [
            "$ git bisect good a1",
            "On Monday, in commit a1, it still worked. Now git jumps to the middle.",
            "First say where it is broken, then where it was fine."
          ],
          [
            "$ pytest",
            "Test the commit that git has chosen.",
            "Git has not chosen a commit yet. It needs a bad one and a good one."
          ],
          [
            "$ git bisect good",
            "Tell git the result. It jumps again to the middle of the rest.",
            "How do you know? Run the test first."
          ],
          ["$ git bisect reset", "The commit is found. Go back to where you were.", "The search is not over yet."]
        ]
      },

      {
        kind: "type",
        scene: "Git jumped to another commit. You run pytest there, and it fails.",
        question: "Which command do you type now?",
        label: "$",
        ph: "git …",
        answer: ["git bisect bad"],
        near: [
          ["good", "The test failed, so this commit is not good."],
          ["^git bad$", "The word for the search is missing in between."],
          ["reset", "This ends the search, and it is not over."]
        ],
        no: "<code>git bisect</code>, and then the result.",
        hint: "The test failed. Is this commit good or bad?",
        why: "Then git looks at the older half. After a few answers it says: <code>c7 is the first bad commit</code>.",
        concept: ["Answer after each test", "git bisect good or git bisect bad."]
      },

      {
        kind: "pick",
        scene: "Next time you want to find the guilty commit even faster.",
        question: "Which commits make the search easy?",
        hint: "Imagine git has found the commit. What do you want to see when you open it?",
        concept: ["Small commits pay off", "The smaller a commit, the smaller the place where the bug can hide."],
        opts: [
          [
            "Small ones, and each of them runs",
            "Then the guilty commit has ten lines, and you see the mistake at once."
          ],
          ["A few big ones", "Git finds the commit, but then you search through 800 lines."],
          [
            "Many small ones, no matter whether they run",
            "If a commit does not run at all, you cannot test it, and git has to skip it."
          ]
        ]
      }
    ]
  });
})();
