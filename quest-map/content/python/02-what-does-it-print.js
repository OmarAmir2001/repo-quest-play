(function () {
  Quest.addGame({
    id: "python-2",
    topic: "python",
    type: "predict",
    name: "What does it print?",
    goal: "Read small pieces of code and say what comes out. People who can run code in their head find bugs faster.",
    story: {
      who: "karim",
      says: "I changed one word. Now I have to run it all again.",
      text: "Karim started on the same day as you. He runs his program after every small change, because he cannot see what it will do. Salma can: she reads a line and says the result. Today you practise that."
    },
    refresher: [
      [
        "Python counts from 0",
        "The first item has the number 0. A slice [a:b] begins at a and stops before b.",
        "names = [\"Ali\", \"Mona\", \"Sara\"]\nnames[0]     # 'Ali'\nnames[0:2]   # ['Ali', 'Mona']"
      ],
      [
        "A loop repeats",
        "for runs the lines below it once for each value.",
        "for n in range(4):\n    print(n)   # 0, 1, 2, 3"
      ],
      [
        "True or False",
        "== asks whether two things are equal. bool() asks whether something is there.",
        'bool("")     # False\nbool("hi")   # True\n1 == 1.0     # True'
      ],
      [
        "Values inside a text",
        "An f before the quotes lets you put values in { }. :.2f means two digits after the point.",
        "f\"{3.14159:.2f} km\"   # '3.14 km'"
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "The list trips holds the length of three rides in km.",
        question: "What does this print?",
        code: "trips = [3, 7, 1]\nprint(trips[1])",
        out: "7",
        hint: "Python counts places from 0.",
        mark: "trips[1]",
        concept: ["Counting from 0", "The first item of a list is at place 0, the last one at -1."],
        opts: [
          ["7", "Places are counted from 0, so place 1 is the <b>second</b> item."],
          ["3", "That is <code>trips[0]</code>. Python starts to count at 0, not at 1."],
          ["1", "1 is the place you ask for, not the value that is there."],
          ["An error", "Place 1 exists: the list has the places 0, 1 and 2."]
        ]
      },

      {
        kind: "trace",
        scene: "total starts at 0. The loop adds the next number in every round.",
        question: "You are Python. How does total grow?",
        name: "total.py",
        code: "total = 0\nfor n in range(3):\n    total += n\nprint(total)",
        hint: "range(3) has three numbers, and the first one is 0.",
        concept: ["range", "range(3) gives 0, 1, 2. It stops before 3."],
        frames: [
          [1, { total: "0" }],
          [
            2,
            { total: "0", n: "0" },
            [
              "The loop starts. What is n?",
              [
                ["0", "<code>range</code> starts at 0."],
                ["1", "Python starts to count at 0."],
                ["3", "3 is where it stops, and it never gets there."]
              ],
              "n"
            ]
          ],
          [3, { total: "0", n: "0" }],
          [2, { total: "0", n: "1" }],
          [
            3,
            { total: "1", n: "1" },
            [
              "What is total now?",
              [
                ["1", "0 + 1. <code>+=</code> adds to what is already there."],
                ["0", "<code>+=</code> adds n, and n is 1 now."],
                ["2", "Only 1 is added in this round."]
              ],
              "total"
            ]
          ],
          [2, { total: "1", n: "2" }],
          [
            3,
            { total: "3", n: "2" },
            [
              "The last round. And now?",
              [
                ["3", "1 + 2. After this, <code>range(3)</code> has nothing left."],
                ["6", "That would be 1 + 2 + 3. But 3 never comes."],
                ["2", "2 is n. The total keeps what came before."]
              ],
              "total"
            ]
          ]
        ]
      },

      {
        kind: "type",
        scene: "The list km holds four rides. A slice takes some of them.",
        question: "What does this print?",
        code: "km = [2, 5, 8, 11]\nprint(km[1:3])",
        out: "[5, 8]",
        tight: 1,
        ph: "[ … ]",
        answer: ["[5, 8]"],
        near: [
          ["^5,8$", "The numbers are right. But a slice of a list is again a list, so it prints with square brackets."],
          [
            "11",
            "You went one too far. The second number of a slice is where it <b>stops</b>, and that place is not included."
          ],
          ["\\[2,", "The slice starts at place 1. Place 0 is the 2, so it is not in."]
        ],
        no: "Start at place 1, stop before place 3, and write the result as a list.",
        hint: "Place 1 is in, place 3 is out.",
        mark: "[1:3]",
        why: "Place 1 is in, place 3 is out: two items. The length of a slice is simply 3 − 1.",
        concept: ["Slices", "a[1:3] takes the places 1 and 2. The start is in, the end is out."]
      },

      {
        kind: "multi",
        scene: "Each of these lines prints True or False.",
        question: "Which lines print True?",
        mono: 1,
        hint: "Every text that is not empty counts as true, whatever it says.",
        concept: ["True and empty", 'Empty things count as False: 0, "", [], None. Everything else counts as True.'],
        why: 'Three of five. The one to remember is <code>bool("False")</code>.',
        opts: [
          ["print(3 == 3.0)", true, "Same value, although the types differ."],
          ['print(bool("False"))', true, "A text that is not empty counts as True. Python does not read the word."],
          ["print(not [])", true, "An empty list counts as False, and <code>not</code> turns it around."],
          [
            'print("Ride" == "ride")',
            false,
            "Capital letters matter: <code>R</code> and <code>r</code> are two different characters."
          ],
          ["print(5 < 3 or 2 > 4)", false, "<code>or</code> needs at least one side that is true. Both are false."]
        ]
      },

      {
        kind: "type",
        scene: "The screen has room for a short number, not for 12.349.",
        question: "What does this print?",
        code: 'minutes = 12.349\nprint(f"{minutes:.1f} min")',
        out: "12.3 min",
        answer: ["12.3 min"],
        near: [
          ["^12\\.3$", "The number is right. What else stands between the quotes?"],
          ["^12\\.35", "<code>.1f</code> means one digit after the point, not two."],
          ["12\\.349", "<code>:.1f</code> changes how the number is shown. How many digits does it keep?"],
          ["^12\\.4", "Look at the next digit: it is a 4, so it is rounded down."]
        ],
        no: "Read the part after the colon: <code>.1f</code> means one digit after the point.",
        hint: "The f before the quotes puts the value in. The part after the colon says how many digits.",
        mark: "{minutes:.1f}",
        why: "<code>.1f</code> keeps one digit after the point. Only the picture changes: <code>minutes</code> itself is still 12.349.",
        concept: ["f-strings", 'f"{x:.1f}" puts x into the text with one digit after the point.']
      }
    ]
  });
})();
