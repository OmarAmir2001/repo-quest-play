(function () {
  Quest.addGame({
    id: "python-taxi",
    topic: "python",
    type: "build",
    name: "Drive the taxi",
    goal: "Four commands and one loop. Write the way for the taxi, press Run, and see where it really goes.",
    story: {
      who: "nour",
      says: "The rider is waiting, and the taxi just stands there!",
      text: "Nour builds the phone app. She shows you a small simulator. The taxi does only what your program says, line by line. Bring the rider to the flag, first by hand and then with a loop."
    },
    refresher: [
      [
        "One line after the other",
        "The computer starts at the top and goes down. It never guesses what you meant.",
        "pick_up()\ndrive()\ndrop_off()"
      ],
      [
        "Turning is not driving",
        "right() and left() turn the taxi on the spot. drive() moves it one square.",
        "right()   # looks another way\ndrive()   # one square forward"
      ],
      [
        "for: a fixed number of times",
        "Use it when you know how often.",
        "for i in range(3):\n    drive()   # 3 squares"
      ],
      [
        "while: as long as it is true",
        "Before every round, Python asks the question again.",
        "while light_is_red():\n    wait()"
      ]
    ],
    steps: [
      {
        kind: "live",
        scene: "The taxi looks to the right. Drive to the rider, let them get in, and bring them to the flag.",
        question: "Write the whole way: taxi, rider, flag",
        stack: 8,
        tokens: ["drive()", "left()", "right()", "pick_up()", "drop_off()"],
        solution: ["drive()", "drive()", "pick_up()", "right()", "drive()", "drop_off()"],
        hint: "The taxi looks to the right. Where does it have to stop first? Go there square by square.",
        why: "The computer does exactly what stands there, in this order, and nothing else. That is all a program is.",
        concept: ["Order", "A program runs from top to bottom, one line after the other."],
        stage: { type: "taxi", map: ["....", ".#.#", ".#.#"], start: [0, 0, 0], rider: [2, 0], home: [2, 1] }
      },

      {
        kind: "type",
        scene: "Nothing runs here. Read the program and count in your head.",
        question: "How many squares does the taxi drive?",
        name: "way.py",
        code: "for i in range(4):\n    drive()\nright()\nfor i in range(2):\n    drive()",
        label: "Squares",
        ph: "a number",
        answer: ["6"],
        near: [
          ["^2$", "You counted the lines with drive(). But they stand in loops."],
          ["^8$", "The second loop comes after the first, not inside it. So you add."],
          ["^7$", "right() only turns the taxi. It does not move."]
        ],
        no: "Count each loop on its own, then add.",
        hint: "Everything that is indented is repeated.",
        mark: "range(4)",
        why: "4 and then 2. Two loops one after the other add up. A loop inside a loop would multiply.",
        concept: ["Loops", "What is indented under for is repeated."]
      },

      {
        kind: "live",
        scene: "The way is longer now. Count the squares in the picture, then fill the gaps.",
        question: "How often must each loop drive?",
        name: "way.py",
        code: "for i in range(▢):\n    drive()\npick_up()\n▢()\nfor i in range(▢):\n    drive()\ndrop_off()",
        tokens: ["2", "3", "4", "left", "right"],
        again: 1,
        slots: [
          [
            "4",
            {
              2: "The taxi stops after 2 squares. The rider stands further away.",
              3: "One square is missing.",
              left: "<code>range</code> needs a number.",
              right: "<code>range</code> needs a number."
            }
          ],
          [
            "right",
            {
              left: "The taxi looks to the right. A left turn points up, and there is no road.",
              2: "Here you need a command, not a number.",
              3: "Here you need a command, not a number.",
              4: "Here you need a command, not a number."
            }
          ],
          [
            "2",
            {
              left: "<code>range</code> needs a number.",
              right: "<code>range</code> needs a number.",
              3: "One too many. Count the squares down to the flag.",
              4: "The flag is closer."
            }
          ]
        ],
        hint: "Count the squares between taxi and rider. The square where the taxi stands does not count.",
        why: "Seven lines instead of ten. If the way gets longer, you change one number.",
        concept: ["for", "Use for when you know how often."],
        stage: { type: "taxi", map: [".....", "####.", "####."], start: [0, 0, 0], rider: [4, 0], home: [4, 2] }
      },

      {
        kind: "trace",
        scene: "Every round costs 2 units of gas. Before each round, Python asks: is gas above 0?",
        question: "The taxi drives while there is gas. What is left at the end?",
        name: "way.py",
        code: "gas = 3\nwhile gas > 0:\n    drive()\n    gas = gas - 2\nprint(gas)",
        hint: "Before each round, Python asks the question behind while once more.",
        concept: ["while", "While asks before every round. It stops when the answer is no."],
        frames: [
          [1, { gas: "3" }],
          [2, { gas: "3", "gas > 0": "True" }],
          [
            4,
            { gas: "1" },
            [
              "One round is over. What is gas?",
              [
                ["1", "3 minus 2."],
                ["2", "It subtracts 2, not 1."],
                ["3", "Line 4 gives gas a new value."]
              ],
              "gas"
            ]
          ],
          [
            2,
            { gas: "1", "gas > 0": "True" },
            [
              "Does the loop go on?",
              [
                ["True", "1 is above 0, so there is one more round."],
                ["False", "1 is still above 0."]
              ],
              "gas > 0"
            ]
          ],
          [4, { gas: "-1" }],
          [
            5,
            { gas: "-1" },
            [
              "The loop is over. What is printed?",
              [
                ["-1", "The loop looks only before a round. So gas can fall below 0."],
                ["0", "It jumps from 1 to −1. Zero never comes."],
                ["1", "There was one more round after that."]
              ],
              "gas"
            ]
          ]
        ]
      },

      {
        kind: "live",
        scene:
          "You do not count squares any more. at_rider, road_ahead and at_flag are questions that the taxi can ask.",
        question: "Let the taxi find the way itself. Which question belongs in each gap?",
        name: "way.py",
        code: "while not ▢():\n    if ▢():\n        drive()\n    else:\n        right()\npick_up()\nright()\nwhile not at_flag():\n    drive()\ndrop_off()",
        tokens: ["at_rider", "road_ahead", "at_flag"],
        slots: [
          [
            "at_rider",
            {
              road_ahead: "Then it waits for a road, not for the rider.",
              at_flag: "Then it drives past the rider and looks for the flag first."
            }
          ],
          [
            "road_ahead",
            {
              at_rider: "It may drive only when there is a road in front of it.",
              at_flag: "It may drive only when there is a road in front of it."
            }
          ]
        ],
        hint: "What does the taxi look for first? And what must be in front of it, so that it can drive?",
        why: "No numbers any more. This program finds the way in many towns, not only in this one. That is the step from a recipe to a rule.",
        concept: ["while and if", "While: until something is true. If: only when something is true."],
        stage: { type: "taxi", map: ["....", "###.", "...."], start: [0, 0, 0], rider: [3, 2], home: [0, 2] }
      }
    ]
  });
})();
