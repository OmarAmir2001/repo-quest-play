(function () {
  Quest.addGame({
    id: "python-8",
    topic: "python",
    type: "review",
    name: "Karim’s pull request",
    goal: "Karim is new. His code runs on his laptop, and he asks for your review. What would you say?",
    story: {
      who: "karim",
      says: "My first pull request! Can you look at it?",
      text: "A pull request is a question to the team: may my change go in? Karim is proud and a little nervous. Find what is dangerous, and say it so that he learns something."
    },
    refresher: [
      ["What a review is for", "Look for things that break, hide mistakes or hurt somebody. Style comes last."],
      [
        "Mistakes should be loud",
        "A program that stops with a clear message is easy to repair. One that stays silent is not."
      ],
      [
        "Other people run your code",
        "What exists only on your computer does not exist on theirs.",
        'open("data/rides.csv")   # inside the project'
      ],
      ["Train and test", "First split the data. The test part stays locked away until the very end."]
    ],
    steps: [
      {
        kind: "line",
        scene: "This function reads a file. When something goes wrong, nobody will ever know.",
        question: "Which line hides every mistake?",
        name: "load.py",
        code: "def load(path):\n    try:\n        return open(path).read()\n    except:\n        pass",
        bad: [4, 5],
        hint: "What happens if the file does not exist? Who hears about it?",
        why: "<code>except: pass</code> catches everything and says nothing. The function gives back <code>None</code>, and the program breaks much later, somewhere else.",
        others: {
          3: "Opening a file can fail, and that is normal. The question is what happens then.",
          2: "<code>try</code> is fine, as long as the errors are handled well."
        },
        no: "Nothing wrong here.",
        concept: ["Silent errors", "Never write except: pass. Name the error, and do something about it."]
      },

      {
        kind: "pick",
        scene: "You found the problem. Now you have to tell Karim.",
        question: "Which comment helps Karim most?",
        hint: "A good comment says what happens, and how to do it better.",
        concept: [
          "Good review comments",
          "Say what will happen, and suggest a way. Talk about the code, not about the person."
        ],
        opts: [
          [
            "“If the file is missing, we get None and no message. Could you catch only FileNotFoundError and tell which path is missing?”",
            "It names what will happen and offers a way out. Karim learns something and knows what to do."
          ],
          ["“Bad error handling.”", "True, but Karim does not know what is bad about it, or what to do."],
          [
            "“Did you even test this?”",
            "This is about Karim, not about the code. He will ask for fewer reviews next time."
          ],
          ["“I would do it differently, but OK.”", "Then nothing changes, and the problem goes into the project."]
        ]
      },

      {
        kind: "line",
        scene: "Karim says: “It works on my laptop.”",
        question: "Which line will fail on your laptop?",
        name: "train.py",
        code: 'import pandas as pd\n\ndf = pd.read_csv("C:/Users/karim/Desktop/rides.csv")\ndf = df[df["km"] > 0]\nprint(len(df), "rides")',
        bad: [3],
        hint: "Which line knows something about Karim’s laptop?",
        why: "This folder exists only on Karim’s laptop. Use a path inside the project, such as <code>data/rides.csv</code>.",
        others: { 1: "pandas is easy to install everywhere, if it is in the requirements." },
        no: "This line does not care whose laptop it is.",
        concept: ["Paths", "Write paths from the project folder, never from your own desktop."]
      },

      {
        kind: "breakit",
        scene: "Karim’s next function calculates the price, and his tests are green.",
        question: "Which distance breaks price() anyway?",
        name: "price.py",
        fname: "price",
        code: "def price(km):\n    if km < 5:\n        return 20\n    if km > 5:\n        return 20 + (km - 5) * 3",
        rule: ["Up to 5 km a ride costs 20.", "Each km above 5 costs 3 more."],
        args: [["km", "number", "3"]],
        fine: ["8"],
        solution: ["5"],
        hint: "Which number is not smaller, and not larger?",
        no: "Look at the border between the two ifs.",
        fn: (k) => (k < 5 ? 20 : k > 5 ? 20 + (k - 5) * 3 : "None"),
        want: (k) => (k <= 5 ? 20 : 20 + (k - 5) * 3),
        why: "Exactly 5 falls between the two ifs, and the ride costs nothing at all. Bugs live on borders, so test the border itself.",
        concept: ["Test the border", "For a limit of 5, test 4, 5 and 6."]
      },

      {
        kind: "line",
        scene: "The model gets a great score, a little too great. A scaler learns from every number it sees.",
        question: "Which line lets the test data leak into the training?",
        name: "train.py",
        code: "scaler.fit(X)\nX_train, X_test, y_train, y_test = train_test_split(X, y)\nmodel.fit(scaler.transform(X_train), y_train)\nprint(model.score(scaler.transform(X_test), y_test))",
        bad: [1],
        hint: "Before the split, everything is still in one pile.",
        why: "The scaler learns from <b>all</b> data, also from the test data. Split first, then fit the scaler on the training part only.",
        others: {
          2: "Splitting is right. But it comes too late here.",
          3: "Here only the training part is used. Good.",
          4: "Transforming the test data is right. What did the scaler see before?"
        },
        no: "This line is fine.",
        concept: ["Data leak", "Split first. Everything that learns may only see the training data."]
      },

      {
        kind: "pick",
        scene: "Karim repaired everything and sends a new version.",
        question: "What do you decide?",
        name: "speed.py",
        code: 'def speed(km, minutes):\n    """Speed in km per hour."""\n    if minutes <= 0:\n        raise ValueError("minutes must be above 0")\n    return km / minutes * 60\n\ndef test_speed():\n    assert speed(5, 15) == 20',
        hint: "Try it with 0 minutes, in your head. What happens?",
        concept: ["Saying yes", "If it is correct, clear and tested, approve it. Small wishes can be a note."],
        opts: [
          [
            "Approve it",
            "It is clear, it refuses nonsense, and there is a test. A test for 0 minutes would be nice, and you can say so while you approve."
          ],
          [
            "Ask for changes: it breaks when minutes is 0",
            "Look at line 3. Exactly this case is refused, with a clear message."
          ],
          ["Ask for changes: write it in one line", "Shorter is not better. This version can be read at first sight."],
          ["Do not answer, somebody else will", "Then Karim waits, and everybody thinks somebody else looks at it."]
        ]
      }
    ]
  });
})();
