(function () {
  Quest.addGame({
    id: "python-5",
    topic: "python",
    type: "fix",
    name: "Read the error",
    goal: "A red error message is the most honest help you get. Learn where to look, and it tells you what to repair.",
    story: {
      who: "karim",
      says: "It is all red! I closed it quickly.",
      text: "Karim closes every error before he reads it. Salma smiles: the red text is the best help you can get. It says what went wrong and in which line. You only have to know where to look."
    },
    refresher: [
      [
        "What an error tells you",
        "In which file and line the program was, and what went wrong there.",
        'File "fare.py", line 2, in half\n    return 10 / 0\nZeroDivisionError: division by zero',
        "term"
      ],
      [
        "The name is the kind of mistake",
        "Learn five names, and you understand most of the errors you will ever see.",
        'int("two")   # ValueError\n"a" + 1      # TypeError'
      ],
      [
        "The cause can stand higher up",
        "Python stops where it cannot go on. The wrong value may come from an earlier line.",
        'n = "3"      # the real mistake\nn * 2 + 1    # Python stops here'
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "This is Karim’s terminal. He wants to know where to begin.",
        question: "The program stopped. What do you read first?",
        file: "term",
        name: "Terminal",
        code: '$ python app.py\nTraceback (most recent call last):\n  File "app.py", line 9, in <module>\n    show(trips[0])\n  File "app.py", line 5, in show\n    print(trip["km"])\nKeyError: \'km\'',
        mark: "KeyError: 'km'",
        hint: "The name of the problem stands in one line. The rest is the road that led there.",
        concept: ["Reading a traceback", "Start at the bottom: the last line says what, the lines above say where."],
        opts: [
          [
            "The last line",
            "It says what went wrong: the key <code>km</code> is missing. Then go up one step to see where."
          ],
          ["The first line", "It only says that a list follows. It looks the same for every error."],
          ["Line 9 of app.py", "That is where the call started. The program stopped deeper, in line 5."],
          ["Everything, from top to bottom", "In real projects this can be 80 lines. One of them holds the message."]
        ]
      },

      {
        kind: "line",
        scene: "The program adds distances. It stops in line 3: text plus number is not possible.",
        question: "Python stops in line 3. Which line is the real cause?",
        log: 'TypeError: can only concatenate str (not "int") to str',
        name: "total.py",
        code: 'total = "0"\nfor km in [2, 5]:\n    total = total + km\nprint(total)',
        bad: [1],
        hint: "Python says: one side is text. Where does this text come from?",
        why: "The quotes make <code>total</code> a text. Line 3 only noticed it. The line that stops is often not the line that is wrong.",
        others: {
          3: "Here Python <b>noticed</b> the problem: text plus number. But why is <code>total</code> a text?",
          2: "The loop is fine: 2 and 5 are real numbers."
        },
        no: "The program never got that far.",
        concept: [
          "Cause and place",
          "The error shows where Python noticed the problem. The cause is often some lines above."
        ]
      },

      {
        kind: "match",
        scene: "You will see these four names every week.",
        question: "What does each error tell you?",
        concept: [
          "Names of errors",
          "KeyError: key missing. IndexError: list too short. ModuleNotFoundError: not installed. IndentationError: spaces."
        ],
        pairs: [
          [
            "KeyError",
            "This name is not in the dict",
            "It is about dicts, which have keys.",
            "You asked a dict for a key that it does not have."
          ],
          [
            "IndexError",
            "The list is shorter than you think",
            "An index is the number of a place in a list.",
            "You asked for a place that does not exist, such as <code>trips[10]</code> in a list of three."
          ],
          [
            "ModuleNotFoundError",
            "The package is not installed here",
            "A module is something you import.",
            "Often it is installed, but in another environment."
          ],
          [
            "IndentationError",
            "The spaces at the start of a line are wrong",
            "To indent means to move a line to the right.",
            "Python uses the spaces to see what belongs together."
          ]
        ]
      },

      {
        kind: "code",
        scene: "Some trips in the list have no distance. The app must not stop because of them.",
        question: "Repair minutes(): it gives 0 when a trip has no km",
        name: "minutes.py",
        start: 'def minutes(trip):\n    return trip["km"] * 4\n\nprint(minutes({"km": 2}))\nprint(minutes({}))',
        must: ['<code>minutes({"km": 2})</code> still gives 8', "<code>minutes({})</code> gives 0 and does not stop"],
        hint: "There is a soft way to ask a dict: with a second value for when the key is missing.",
        solution:
          'def minutes(trip):\n    return trip.get("km", 0) * 4\n\nprint(minutes({"km": 2}))\nprint(minutes({}))',
        check:
          'r = minutes({"km": 2})\nassert r == 8, f"minutes({{\'km\': 2}}) should still be 8, but it is {r}."\nr = minutes({})\nassert r == 0, f"minutes({{}}) should be 0, but it is {r}."\nassert minutes({"km": 5}) == 20, "It has to work for every distance, not only for 2."\nprint("8, 0, and the hidden test passed")',
        why: '<code>.get("km", 0)</code> answers 0 when the key is missing. Use it only where 0 is a sensible answer. Otherwise it hides a real problem.',
        concept: ["Missing values", "Decide on purpose what should happen when a value is missing."]
      }
    ]
  });
})();
