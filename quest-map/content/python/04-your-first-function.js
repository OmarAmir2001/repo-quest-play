(function () {
  Quest.addGame({
    id: "python-3",
    topic: "python",
    type: "build",
    name: "Your first function",
    goal: "The ride app needs one function: distance in, minutes out. Build it from parts, then write one yourself.",
    story: {
      who: "boss",
      says: "The app must say how long a ride takes. By Thursday.",
      text: "This is the heart of the whole app: one function. Distance goes in, minutes come out. You will meet it again in every chapter: in git, in the API and in Docker. So build it well."
    },
    refresher: [
      [
        "def makes a function",
        "Give it a name, and a name for what comes in. The work stands below.",
        "def double(x):\n    return x * 2\n\ndouble(4)   # 8"
      ],
      [
        "return gives the answer back",
        "Without return, the one who called gets None.",
        "def shout(name):\n    return name.upper()\n\nshout(\"taxi\")   # 'TAXI'"
      ],
      [
        "The spaces have a meaning",
        "Lines that are pushed in by four spaces belong to the line above.",
        'for x in [1, 2]:\n    print(x)   # in the loop\nprint("end")   # after the loop'
      ]
    ],
    steps: [
      {
        kind: "fill",
        scene: "The function takes a distance in km and must hand back the minutes.",
        question: "Fill the two gaps, so that minutes() works",
        code: "▢ minutes(km):\n    ▢ km * 4\n\nprint(minutes(3))",
        out: "12",
        hint: "The first word tells Python that a function starts. The second one hands the result back.",
        concept: ["def and return", "def starts a function, return hands the result back to whoever called it."],
        holes: [
          [
            ["def", "<code>def</code> is short for define. Everything indented below belongs to the function."],
            ["function", "Other languages use this word. Python has a shorter one."],
            ["class", "A <code>class</code> describes a kind of object. You need something that does one job."]
          ],
          [
            ["return", "<code>return</code> hands the result back, so the caller can use it."],
            [
              "print",
              "<code>print</code> shows the number on the screen and then forgets it. The caller would get <code>None</code>."
            ],
            ["give", "Python does not know this word."]
          ]
        ]
      },

      {
        kind: "order",
        scene: "trips is a list of distances. The function looks at each one and remembers the longest.",
        question: "Build longest(): it finds the longest trip",
        file: "a.py",
        hint: "First a place to remember the best so far. Then look at every trip.",
        after: "\n\nprint(longest([3, 9, 4]))",
        out: "9",
        concept: [
          "Remember the best so far",
          "Start with a small value, look at every item, and replace it when you see a bigger one."
        ],
        parts: [
          ["def longest(trips):", "The first line gives the function its name and says what comes in.", ""],
          [
            "    best = 0",
            "Before you compare, you need something to compare with.",
            "This belongs inside the function, so the <code>def</code> line comes first."
          ],
          [
            "    for km in trips:",
            "Now look at every trip, one after the other.",
            "Where do you keep the best one while you look? Prepare that first."
          ],
          [
            "        if km > best:",
            "Is this one longer than the best so far?",
            "<code>km</code> does not exist yet. Which line gives it a value?"
          ],
          [
            "            best = km",
            "Yes: remember it.",
            "If you do this without asking first, the last trip wins, not the longest."
          ],
          [
            "    return best",
            "After the loop, hand back the winner. It stands under <code>for</code>, not inside it.",
            "Not yet. The function ends at <code>return</code>, and the work is not done."
          ]
        ]
      },

      {
        kind: "breakit",
        scene: "You type a list of distances, for example [3, 5]. The game runs average() with it.",
        question: "average() looks fine. Which list makes it fail?",
        name: "average.py",
        fname: "average",
        code: "def average(km):\n    return sum(km) / len(km)",
        rule: ["It gives the average of all distances.", "It gives 0 when there is nothing in the list."],
        args: [["km", "list", "[3, 5]"]],
        fine: ["[3, 5]"],
        solution: ["[]"],
        hint: "Which list has a length that you cannot divide by?",
        no: "Think of a strange list, not of a normal one.",
        fn: (a) => (a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(4) : "ZeroDivisionError"),
        want: (a) => (a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(4) : 0),
        why: "Nobody drove yet, and the program crashes. Two lines repair it: <code>if not km:</code> and <code>return 0</code>. Always try the empty one.",
        concept: ["Empty lists", "Dividing by len(x) breaks when x is empty. Ask first."]
      },

      {
        kind: "code",
        scene: "The ride time comes in minutes, but speed is km per hour. One hour has 60 minutes.",
        question: "Write speed(): distance and time in, km per hour out",
        name: "speed.py",
        start: "def speed(km, minutes):\n    # give back the speed in km per hour\n    \n\nprint(speed(5, 15))",
        must: [
          "<code>speed(30, 60)</code> gives 30",
          "<code>speed(5, 15)</code> gives 20",
          "It gives the number back, it does not only print it"
        ],
        hint: "One hour has 60 minutes. How many km would you make in 60 minutes at this pace?",
        solution: "def speed(km, minutes):\n    return km / minutes * 60\n\nprint(speed(5, 15))",
        check:
          'r = speed(30, 60)\nassert r is not None, "Your function gives nothing back. Did you forget return?"\nassert abs(r - 30) < 1e-6, f"speed(30, 60) should be 30, but it is {r}."\nr = speed(5, 15)\nassert abs(r - 20) < 1e-6, f"speed(5, 15) should be 20, but it is {r}. 5 km in a quarter of an hour."\nr = speed(12, 45)\nassert abs(r - 16) < 1e-6, f"speed(12, 45) should be 16, but it is {r}. Use km and minutes, no fixed numbers."\nprint("speed(30, 60) = 30, speed(5, 15) = 20, and one hidden test passed")',
        why: "It works for numbers you never saw, too. That was the hidden test: a function has to follow the rule, not the example.",
        concept: ["A function follows a rule", "Test it with a value that was not in the example."]
      }
    ],
    take: {
      title: "Keep your function",
      text: "You will need it again: in the Git road you save it, in the FastAPI road an app asks it.",
      file: "a.py",
      content:
        'def minutes(km):\n    """How long a ride takes, in minutes."""\n    return km * 4\n\n\ndef speed(km, minutes):\n    """Speed in km per hour."""\n    return km / minutes * 60\n'
    }
  });
})();
