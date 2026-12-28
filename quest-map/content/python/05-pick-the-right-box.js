(function () {
  Quest.addGame({
    id: "python-4",
    topic: "python",
    type: "connect",
    name: "Pick the right box",
    goal: "List, dict, set or tuple? The right box makes the code short. The wrong one makes it slow and long.",
    story: {
      who: "salma",
      says: "All rides are in one long text. Nobody finds anything!",
      text: "Before you store the rides, you choose a box for them. Python has four boxes: list, dict, set and tuple. Choose well, and the next ten functions get short."
    },
    refresher: [
      [
        "A list keeps the order",
        "You can add, remove and change items.",
        "km = [3, 7]\nkm.append(5)\nkm   # [3, 7, 5]"
      ],
      [
        "A dict gives values a name",
        "You ask by name. get() has an answer ready when the name is missing.",
        'car = {"seats": 4}\ncar["seats"]          # 4\ncar.get("color", "?") # \'?\''
      ],
      ["A set keeps things once", "Doubles disappear by themselves.", "set([1, 1, 2])   # {1, 2}"],
      [
        "Changed, or made new?",
        "Some values can change in place. For others, Python makes a new value and leaves the old one alone.",
        "name = \"taxi\"\nname.upper()   # 'TAXI'\nname           # 'taxi'"
      ]
    ],
    steps: [
      {
        kind: "match",
        scene: "Four jobs from the ride app. Each one fits a different box.",
        question: "Which box fits which job?",
        concept: ["Four boxes", "list: in order. dict: find by name. set: no doubles. tuple: fixed."],
        pairs: [
          [
            "list",
            "All trips of today, in the order they came",
            "It keeps the order, and you can add more.",
            "A list keeps the order and can grow."
          ],
          [
            "dict",
            "One trip, where every value has a name",
            "You look things up by a key, not by a number.",
            'A dict finds values by name: <code>trip["km"]</code>.'
          ],
          [
            "set",
            "The zones we drove to, each one only once",
            "It throws doubles away by itself.",
            "A set keeps every value once. Doubles disappear."
          ],
          [
            "tuple",
            "A point on the map that must never change",
            "Once made, it stays as it is.",
            "A tuple is fixed. Good for things that belong together, such as latitude and longitude."
          ]
        ]
      },

      {
        kind: "sort",
        scene:
          "Look at the value in the dark box. Could you add, remove or replace something inside it, and it is still the same object?",
        question: "Can this value change after you made it?",
        bins: ["Yes, it can change", "No, it is fixed"],
        hint: "Can you add something to it, and it is still the same object?",
        concept: ["What can change", "Lists, dicts and sets can change in place. Numbers, text and tuples cannot."],
        items: [
          ["[3, 7]", 0, "Lists can change: <code>.append()</code> adds to the same list.", "a list"],
          ['{"km": 3}', 0, 'Dicts can change: <code>d["km"] = 4</code>.', "a dict"],
          ["(30.0, 31.2)", 1, "A tuple is fixed. You would have to make a new one.", "a tuple"],
          [
            '"Giza"',
            1,
            "Text is fixed. <code>.upper()</code> gives you a <b>new</b> text, the old one stays.",
            "a text"
          ],
          ["{74, 41}", 0, "Sets can change: <code>.add()</code> puts one more in.", "a set"],
          [
            "12",
            1,
            "A number never changes. <code>n += 1</code> gives the name <code>n</code> to a new number.",
            "a whole number"
          ]
        ]
      },

      {
        kind: "trace",
        scene: "trip is a dict about one ride. Four lines work with it.",
        question: "You are Python. What do you find after each line?",
        name: "trip.py",
        code: 'trip = {"km": 3}\ntrip["tip"] = 1\na = trip.get("stops", 0)\nb = "stops" in trip',
        hint: "Which names does the dict know at this moment?",
        concept: ["get", 'd["x"] stops when x is missing. d.get("x", 0) gives 0 instead.'],
        frames: [
          [1, { trip: '{"km": 3}' }],
          [
            2,
            { trip: '{"km": 3, "tip": 1}' },
            [
              "What is in trip now?",
              [
                ['{"km": 3, "tip": 1}', "The name was not there, so it is added."],
                ['{"tip": 1}', "The old values stay. Only something new comes in."],
                ["an error", "Reading an unknown name is an error. Writing one is fine."]
              ],
              "trip"
            ]
          ],
          [
            3,
            { trip: '{"km": 3, "tip": 1}', a: "0" },
            [
              "There is no “stops”. What is in a?",
              [
                ["0", "<code>get</code> takes the second value when the name is missing."],
                ["None", "Only if you give no second value. Here it is 0."],
                ["KeyError", 'This happens with <code>trip["stops"]</code>. <code>get</code> is the soft way.']
              ],
              "a"
            ]
          ],
          [
            4,
            { trip: '{"km": 3, "tip": 1}', a: "0", b: "False" },
            [
              "And b?",
              [
                ["False", "<code>get</code> only asked. It did not add the name."],
                ["True", "Did line 3 put it into the dict? It only looked."]
              ],
              "b"
            ]
          ]
        ]
      },

      {
        kind: "pick",
        scene: "zones is the list of places you drove to today. Some came up twice.",
        question: "zones = [74, 41, 74, 7, 41]. Which line counts the different zones?",
        mono: 1,
        hint: "Which box throws doubles away by itself?",
        concept: ["Count without doubles", "len(set(x)) counts each value only once."],
        opts: [
          ["len(set(zones))", "The set removes doubles, <code>len</code> counts what is left: 3."],
          ["len(zones)", "That is 5. It counts 74 twice."],
          ["zones.count(74)", "This counts how often 74 is in the list. You want the number of different zones."],
          ["len(sorted(zones))", "Sorting changes the order, but the doubles are still in."]
        ]
      }
    ]
  });
})();
