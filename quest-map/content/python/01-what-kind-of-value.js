(function () {
  Quest.addGame({
    id: "python-1",
    topic: "python",
    type: "connect",
    name: "What kind of value?",
    goal: "Every value in Python has a type. Once you see the type, half of all error messages make sense.",
    story: {
      who: "salma",
      says: "The app shows 745 minutes. It should be 79!",
      text: "It is your first day at a small ride app in Giza. A rider sent “74” and “5”, and the app glued them together like words. Learn what kinds of values Python knows, and you can find bugs like this one."
    },
    refresher: [
      [
        "Every value has a type",
        "The type decides what you can do with the value.",
        'type(3)         # a whole number: int\ntype("hello")   # a text: str'
      ],
      [
        "Quotes make it text",
        "Text in quotes is never a number, even when it looks like one.",
        '3 + 4       # 7\n"3" + "4"   # \'34\''
      ],
      [
        "You can change the type",
        "int() makes a whole number. float() makes a number with a point.",
        'int("12") + 1   # 13\nfloat("1.5")    # 1.5'
      ]
    ],
    steps: [
      {
        kind: "match",
        scene: "These four values come from the ride database. Look at how each one is written.",
        question: "Which type is each value?",
        mono: 1,
        concept: ["Types", "int is a whole number, float has a point, str is text in quotes, bool is True or False."],
        pairs: [
          [
            "74",
            "int",
            "It is a whole number, with no point and no quotes.",
            "A whole number is an <code>int</code>. Zone 74 is an int."
          ],
          [
            "2.5",
            "float",
            "Look at the point in the middle.",
            "A number with a point is a <code>float</code>. Distances are usually floats."
          ],
          [
            '"74"',
            "str",
            "Look at the quotes. They decide it.",
            "Quotes make it text, a <code>str</code>, even when only digits are inside."
          ],
          [
            "True",
            "bool",
            "It is an answer to a yes-or-no question.",
            "<code>True</code> and <code>False</code> are the only two values of type <code>bool</code>."
          ]
        ]
      },

      {
        kind: "live",
        scene: "A photo is stored as numbers, too: every point has a number from 0 to 255, and 0 is black.",
        question: "Make the dark points black and the light points white",
        name: "filter.py",
        file: "a.py",
        code: "for pixel in picture:\n    if pixel < 128:\n        pixel = ▢\n    else:\n        pixel = ▢",
        tokens: ["0", "128", "255"],
        hint: "Every point is a number from 0 to 255. 0 is black. What would 255 be?",
        why: "0 is black, 255 is white, and everything between is grey. A photo is a long list of whole numbers, of type <code>int</code>.",
        concept: ["Pictures are numbers", "One number for each point: 0 is black, 255 is white."],
        slots: [
          [
            "0",
            {
              128: "128 is in the middle, so the dark parts turn grey. You want them black.",
              255: "255 is the lightest number. The dark parts got white."
            }
          ],
          [
            "255",
            {
              0: "0 is black, so the light parts disappear in the dark.",
              128: "128 is only grey. Which number is the lightest?"
            }
          ]
        ],
        stage: { type: "pixels", goal: [0, 255], f: (v, p) => (p < 128 ? v[0] : v[1]), path: [0, 1, 2, 0, 1, 4] }
      },

      {
        kind: "sort",
        scene: "Each line runs alone in Python. Some of them mix text and numbers.",
        question: "Does this line work, or does Python stop with an error?",
        bins: ["Works", "Python stops"],
        hint: "Look at the quotes first. Text and numbers do not add up.",
        concept: [
          "Text and numbers",
          "Python never guesses: text + number is an error. Convert with int() or float() first."
        ],
        items: [
          ["2 + 5", 0, "Two numbers. The answer is 7."],
          ['"2" + "5"', 0, 'It works, but it glues the texts together: <code>"25"</code>, not 7.'],
          ['"2" + 5', 1, "<code>TypeError</code>. Text plus number: Python does not guess what you mean."],
          ['"2" * 3', 0, 'Text times a number repeats the text: <code>"222"</code>.'],
          ['float("2.5")', 0, "The text looks like a number with a point, so float can read it: 2.5."],
          ['int("2.5")', 1, "<code>ValueError</code>. int reads only whole numbers from text. Use float first."]
        ]
      },

      {
        kind: "trace",
        scene: "The text “9” comes in from a form. Watch what happens to it on its way.",
        question: "You are Python. What is in each box after every line?",
        name: "minutes.py",
        code: 'text = "9"\nkm = int(text)\nhalf = km / 2\nfull = km // 2',
        hint: "Look at the marked line. What comes in, and what comes out?",
        concept: [
          "Two kinds of division",
          "/ always gives a float. // cuts off the rest and keeps whole numbers whole."
        ],
        frames: [
          [1, { text: '"9"' }],
          [
            2,
            { text: '"9"', km: "9" },
            [
              "What is in km now?",
              [
                ["9", "<code>int</code> reads the text and makes a number. No quotes any more."],
                ['"9"', "With quotes it would still be text. What does <code>int</code> do?"],
                ["9.0", "<code>int</code> gives a whole number, without a point."]
              ],
              "km"
            ]
          ],
          [
            3,
            { text: '"9"', km: "9", half: "4.5" },
            [
              "And in half?",
              [
                ["4.5", "One slash divides exactly and gives a float."],
                ["4", "One slash does not cut anything off."],
                ["5", "Python does not round here."]
              ],
              "half"
            ]
          ],
          [
            4,
            { text: '"9"', km: "9", half: "4.5", full: "4" },
            [
              "Now two slashes. What is in full?",
              [
                ["4", "Two slashes cut off the rest. It is not rounded, it is cut."],
                ["4.5", "That was one slash. Two slashes keep only the whole part."],
                ["5", "It is cut off, not rounded up."]
              ],
              "full"
            ]
          ]
        ]
      },

      {
        kind: "type",
        scene: "A rider typed 2.5 into a form. Forms always send text.",
        question: "What does this print?",
        code: 'distance = "2.5"\nprint(distance * 2)',
        out: "2.52.5",
        answer: ["2.52.5"],
        near: [
          [
            "^5(\\.0)?$",
            "That would be right for a number. But look at the quotes: <code>distance</code> is text. What does Python do with text times 2?"
          ],
          ["rror", "No error here. Text times a whole number is allowed. What does it do?"]
        ],
        no: "Look at the type of <code>distance</code> first, then think what times 2 does with that type.",
        hint: "The quotes make it text. Text times 2 repeats it.",
        mark: '"2.5"',
        why: "It is text, so it is repeated, not doubled. No error, just a wrong result. Such bugs are the hardest to find: write <code>float(distance) * 2</code>.",
        concept: [
          "Data arrives as text",
          "Forms, files and web addresses give you text. Convert it before you calculate."
        ]
      }
    ]
  });
})();
