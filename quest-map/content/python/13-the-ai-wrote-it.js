(function () {
  Quest.addGame({
    id: "python-ai",
    topic: "python",
    type: "review",
    name: "The AI wrote it",
    goal: "An AI writes ten functions while you drink your coffee. Nine are right. Your job is to find the other one.",
    story: {
      who: "boss",
      says: "The AI writes it in seconds. Why do I need you?",
      text: "The team lets an AI write code now. It is fast, and it is usually right. Usually. Your job is no longer to type. Your job is to know when the answer is wrong."
    },
    refresher: [
      [
        "Look at the borders",
        "Mistakes live at the edges: zero, an empty list, a value exactly on the limit.",
        "5 > 5    # False\n5 >= 5   # True"
      ],
      ["Read the task again", "Code can run perfectly and still do something that nobody asked for."],
      ["It worked once is not a test", "Try the input that you hope nobody will ever send."]
    ],
    steps: [
      {
        kind: "breakit",
        scene: "The task for the AI was: “Write a function that says whether a ride is long.”",
        question: "Find a distance where is_long() breaks the rule",
        name: "ai_1.py",
        fname: "is_long",
        code: "def is_long(km):\n    return km > 10",
        rule: ["A ride is long from 10 km on.", "10 km itself is already long."],
        args: [["km", "number", "7"]],
        fine: ["7"],
        solution: ["10"],
        hint: "Read the rule once more, slowly, and then the sign in the code.",
        no: "Where does “short” end and “long” begin?",
        fn: (k) => (k > 10 ? "True" : "False"),
        want: (k) => (k >= 10 ? "True" : "False"),
        why: "One sign is missing: <code>&gt;=</code>. It runs, it looks right, and it is wrong in exactly one case.",
        concept: ["Compare code and rule", "Read the rule word by word: from, above, up to."]
      },

      {
        kind: "line",
        scene: "The task was: “Give me the rides without a tip.”",
        question: "Which line does something that nobody asked for?",
        name: "ai_2.py",
        code: 'def without_tip(rides):\n    result = []\n    for r in rides:\n        r["tip"] = r.get("tip", 0)\n        if r["tip"] == 0:\n            result.append(r)\n    return result',
        bad: [4],
        hint: "The function should only look. Which line writes something?",
        why: 'It changes the rides that came in. Everybody who uses this list later gets tips that nobody entered. <code>if r.get("tip", 0) == 0</code> only looks.',
        others: {
          5: "The question is right. But what happened one line above?",
          6: "Adding to its own new list is fine."
        },
        no: "This line does what it should.",
        concept: ["Side effects", "A function that answers a question should not change what it gets."]
      },

      {
        kind: "breakit",
        scene: "The task was: “Give the fastest ride.” That is the smallest number of minutes.",
        question: "Find a list where fastest() gives a wrong answer",
        name: "ai_3.py",
        fname: "fastest",
        code: "def fastest(minutes):\n    best = 0\n    for m in minutes:\n        if m < best:\n            best = m\n    return best",
        rule: ["It gives the smallest number of the list.", "The list always has at least one ride."],
        args: [["minutes", "list", "[…]"]],
        fine: ["[0, 4]"],
        solution: ["[12, 9]"],
        hint: "Go through it with two normal rides. What is best at the beginning?",
        no: "Try quite normal rides, such as 12 and 9 minutes.",
        fn: (a) => a.reduce((b, m) => (m < b ? m : b), 0),
        want: (a) => (a.length ? Math.min(...a) : 0),
        why: "Nothing is below 0, so it always says 0. The AI copied the idea of “longest”, where starting at 0 is right. In Python, write <code>min(minutes)</code>.",
        concept: ["Starting value", "For the smallest, start with the first item, not with 0."]
      },

      {
        kind: "pick",
        scene: "The AI gives you 40 lines, and they work in your first try.",
        question: "What do you do before you commit?",
        hint: "Whose name stands on the commit?",
        concept: ["You sign it", "Whoever commits the code answers for it, no matter who wrote it."],
        opts: [
          [
            "Compare it with the task, and test the borders: empty, zero, exactly on the limit",
            "This is where all three mistakes of today were hiding. If you cannot explain a line, do not commit it."
          ],
          ["Commit it, it works", "is_long() worked in your first try as well."],
          ["Ask the AI whether it is right", "It often says yes. A test does not care who is asking."],
          ["Write everything again by hand", "Then you lose the time you won. Checking is faster than writing."]
        ]
      }
    ]
  });
})();
