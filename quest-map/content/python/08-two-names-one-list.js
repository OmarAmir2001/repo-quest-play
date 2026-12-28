(function () {
  Quest.addGame({
    id: "python-6",
    topic: "python",
    type: "predict",
    name: "Two names, one list",
    goal: "Some bugs look like magic: you change one list, and another one changes too. After this game it is not magic any more.",
    story: {
      who: "salma",
      says: "I only changed the copy. Why is the original different?",
      text: "A list of rides changed, although nobody touched it. This bug costs people whole days. Look closely once, and you will see it in five seconds for the rest of your life."
    },
    refresher: [
      [
        "A name is a label",
        "The = sign puts a name on a value. It does not make a copy.",
        'city = ["Giza"]\ntown = city\ntown is city   # True: one list'
      ],
      [
        "copy() makes a second list",
        "After that, the two lists live their own lives.",
        'city = ["Giza"]\ntown = city.copy()\ntown is city   # False: two lists'
      ],
      [
        "Default values",
        "The value after = is used when you give none. Python makes it once, when it reads the function.",
        'def greet(name="you"):\n    return "Hi " + name\n\ngreet()   # \'Hi you\''
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "a and b are two names. Only b gets a new item.",
        question: "b gets one more item. What is in a?",
        code: "a = [1, 2]\nb = a\nb.append(3)\nprint(a)",
        out: "[1, 2, 3]",
        mark: "b = a",
        hint: "How many lists did this code make? Count the square brackets.",
        concept: ["Names are labels", "b = a does not copy a list. It puts a second name on the same list."],
        opts: [
          [
            "[1, 2, 3]",
            "There is only one list, with two names. What happens to <code>b</code> happens to <code>a</code>."
          ],
          ["[1, 2]", "That would be true if <code>b = a</code> made a copy. It does not."],
          ["[3]", "<code>append</code> adds to the end. The old items stay."],
          ["An error", "All four lines are allowed. That is why this bug is so quiet."]
        ]
      },

      {
        kind: "type",
        scene: "Nearly the same program. Only one word is new: copy().",
        question: "What is in a at the end now?",
        code: "a = [1, 2]\nb = a.copy()\nb.append(3)\nprint(a)",
        out: "[1, 2]",
        tight: 1,
        ph: "[ … ]",
        answer: ["[1, 2]"],
        near: [
          ["3", "Look at line 2 again. This time <code>b</code> is a list of its own."],
          ["^1,2$", "The numbers are right. A list prints with square brackets."]
        ],
        no: "Which list gets the 3: <code>a</code>, or the copy?",
        hint: "copy() makes a second list.",
        mark: ".copy()",
        why: "<code>copy()</code> makes a second list. The 3 goes only into <code>b</code>.",
        concept: ["copy", "a.copy() makes a new list with the same items."]
      },

      {
        kind: "multi",
        scene: "You want to change b later and leave a alone.",
        question: "a is a list. Which lines give you a new, separate list?",
        mono: 1,
        hint: "Look for lines that only pass the same list on.",
        concept: ["Ways to copy", "a.copy(), list(a), a[:] and sorted(a) make new lists. b = a does not."],
        why: "Everything here makes a new list, except the two that only give the old one a new name.",
        opts: [
          ["b = list(a)", true, "Makes a new list from the items."],
          ["b = a[:]", true, "A slice is always a new list."],
          ["b = sorted(a)", true, "Gives a new, sorted list and leaves <code>a</code> alone."],
          ["b = a", false, "One list, two names."],
          ["b = c = a", false, "Now there are three names, and still only one list."]
        ]
      },

      {
        kind: "pick",
        scene: "add() has an empty list as its default value, and it is called twice.",
        question: "The function is called twice. What does the last line print?",
        code: "def add(km, trips=[]):\n    trips.append(km)\n    return trips\n\nadd(2)\nprint(add(5))",
        out: "[2, 5]",
        mark: "trips=[]",
        hint: "Python makes the list in the brackets once, when it reads the def line.",
        concept: [
          "Lists as default value",
          "A default list is made once and shared by all calls. Use None and make the list inside."
        ],
        opts: [
          ["[2, 5]", "The empty list is made <b>once</b>. Both calls add to the same one."],
          ["[5]", "Everybody expects this. But the list is not made again for each call."],
          ["[2]", "The second call adds a 5, so there is a 5 in it."],
          ["[]", "<code>append</code> puts something in before the list is returned."]
        ]
      },

      {
        kind: "fill",
        scene: "This is the function from the last question. One word means “nothing was given”.",
        question: "Repair add(): every call without a list starts with an empty one",
        name: "add.py",
        code: "def add(km, trips=▢):\n    if trips is ▢:\n        trips = ▢\n    trips.append(km)\n    return trips\n\nadd(2)\nprint(add(5))",
        out: "[5]",
        hint: "Start with nothing. Then make the new list inside the function, each time it runs.",
        concept: [
          "Lists as default value",
          "A default list is made once and shared by all calls. Use None and make the list inside."
        ],
        holes: [
          [
            ["None", "None says: nobody gave me a list."],
            ["[]", "This is the bug itself: one list for all calls."],
            ["list()", "Only another way to write <code>[]</code>. It is still made once."]
          ],
          [
            ["None", "Then nobody gave one, and we need our own."],
            ["[]", "<code>is []</code> is never true: it compares with a brand new list."],
            ["0", "The default is None, not 0."]
          ],
          [
            ["[]", "Made inside the function, so every call gets a new one."],
            ["None", "Then <code>append</code> fails: None is not a list."],
            ["[km]", "Then the next line adds it a second time."]
          ]
        ]
      }
    ]
  });
})();
