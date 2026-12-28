(function () {
  Quest.addGame({
    id: "python-7",
    topic: "python",
    type: "build",
    name: "A function that says no",
    goal: "A trip of −5 km is nonsense. Good code refuses it at the door, with a clear message, before it reaches the model.",
    story: {
      who: "salma",
      says: "A ride of −5 km. And the app said: −20 minutes.",
      text: "Nobody checked what comes in. Good code is like a doorman: it looks at everything that wants to enter, and it sends nonsense away with a clear message."
    },
    refresher: [
      [
        "raise stops the function",
        "You decide what is wrong, and you say it in one clear sentence.",
        'def ticket(age):\n    if age < 0:\n        raise ValueError("age is below 0")\n    return 5'
      ],
      [
        "try and except",
        "Python tries the first part. If this error comes, it continues in the second part.",
        'try:\n    int("two")\nexcept ValueError:\n    print("That is no number")'
      ],
      [
        "and, or",
        "With and, both sides must be true. With or, one is enough.",
        "3 > 0 and 3 < 2   # False\n3 > 0 or 3 < 2    # True"
      ],
      [
        "A test can expect an error",
        "It is green only when the function really refuses.",
        "with pytest.raises(ValueError):\n    ticket(-1)"
      ]
    ],
    steps: [
      {
        kind: "fill",
        scene: "minutes() must refuse a distance that makes no sense. The test below proves it.",
        question: "Fill the gaps: refuse a wrong distance, and test it",
        code: 'import pytest\n\ndef minutes(km):\n    if km <= 0:\n        ▢ ValueError("km must be above 0")\n    return km * 4\n\ndef test_no_distance():\n    with pytest.▢(ValueError):\n        minutes(-5)',
        out: "1 passed",
        outName: "pytest says",
        hint: "One word stops the function with an error. A similar word in pytest says: I expect this error.",
        concept: ["raise", "raise stops the function and tells the caller why."],
        holes: [
          [
            ["raise", "<code>raise</code> stops here and tells the caller what is wrong."],
            ["return", "Then the caller gets an error object as if it were a number of minutes, and nobody notices."],
            ["print", "It would show a line and carry on. The result would be −20 minutes."]
          ],
          [
            ["raises", "The test passes only if this error really comes."],
            ["raise", "That is the Python word. pytest calls its helper almost the same, with one letter more."],
            ["error", "pytest has nothing with this name."]
          ]
        ]
      },

      {
        kind: "order",
        scene: "Riders type “3.5”, but also “three”. The function gives None when it is no number.",
        question: "Build read_km(). One block is a trap",
        file: "a.py",
        hint: "Try it first. Then say what to do if exactly this goes wrong.",
        after: '\n\nprint(read_km("2.5"), read_km("far"))',
        out: "2.5 None",
        concept: ["try and except", "Put only the risky line in try, and name the error you expect."],
        parts: [
          ["def read_km(text):", "Text comes in, a number should come out.", ""],
          ["    try:", "Here begins the part that may go wrong.", "This belongs into a function. Open it first."],
          [
            "        return float(text)",
            'The one risky line. For <code>"2.5"</code> it works, and the function ends here.',
            'This can fail for text such as <code>"far"</code>. Say first that you are ready for that.'
          ],
          [
            "    except ValueError:",
            "Only this one error is expected, so only this one is caught.",
            "What should be tried? The risky line has to come first."
          ],
          [
            "        return None",
            "None says clearly: there is no number.",
            "Then the function would never read any number. When exactly should None come back?"
          ]
        ],
        extra: [
          [
            "    except:",
            "This catches <b>every</b> error, also your own typos. You would search for hours. Name the error you expect."
          ]
        ]
      },

      {
        kind: "code",
        scene: "Three trips come in: 3 km, 0 km and −2 km. Only one of them can be true.",
        question: "Write clean(): it keeps only trips above 0 km",
        name: "clean.py",
        start:
          'def clean(trips):\n    # keep the trips where km is above 0\n    \n\nprint(clean([{"km": 3}, {"km": 0}, {"km": -2}]))',
        must: ["Trips with km above 0 stay", "0 and negative trips are gone", "The list that comes in is not changed"],
        hint: "Start a new empty list. Look at every trip, and add only the good ones.",
        solution:
          'def clean(trips):\n    return [t for t in trips if t["km"] > 0]\n\nprint(clean([{"km": 3}, {"km": 0}, {"km": -2}]))',
        check:
          'old = [{"km": 3}, {"km": 0}, {"km": -2}, {"km": 0.4}]\nr = clean(old)\nassert r is not None, "Your function gives nothing back. Did you forget return?"\nassert {"km": 0} not in r, "A trip with 0 km is still in the list."\nassert {"km": -2} not in r, "A trip with -2 km is still in the list. If you remove items from a list while you loop over it, some are skipped."\nassert {"km": 0.4} in r, "A trip of 0.4 km is short, but it is possible. It should stay."\nassert [t["km"] for t in r] == [3, 0.4], f"The right trips would be 3 and 0.4, but you gave {r}."\nassert len(old) == 4, "You changed the list that came in. Build a new one instead."\nprint("3 and 0.4 stay, 0 and -2 are gone, the old list is unchanged")',
        why: "A new list is safer than changing the old one: somebody else may still use it. That is the lesson from “Two names, one list”.",
        concept: ["Do not change what comes in", "Build a new list and give it back."]
      },

      {
        kind: "breakit",
        scene: "Karim wrote this check. The rule stands on the right.",
        question: "Which distance gets in, but should not?",
        name: "check.py",
        fname: "allowed",
        code: "def allowed(km):\n    return km > 0 or km < 200",
        rule: ["True only for distances above 0 <b>and</b> below 200.", "Everything else is False."],
        args: [["km", "number", "12"]],
        fine: ["12"],
        solution: ["-5"],
        hint: "<code>or</code> needs only one side to be true. Try a number far outside.",
        no: "Try something that is clearly nonsense.",
        fn: (k) => (k > 0 || k < 200 ? "True" : "False"),
        want: (k) => (k > 0 && k < 200 ? "True" : "False"),
        why: "Every number is above 0 or below 200, so this check lets everything in. It has to be <code>and</code>, or shorter: <code>0 &lt; km &lt; 200</code>.",
        concept: ["and, or", "Two limits need and. With or, one side is always true."]
      },

      {
        kind: "code",
        scene: "A ride costs 10, and 3 more for each km. A distance of 0 or less is nonsense.",
        question: "Write fare(): it calculates the price, and it refuses nonsense",
        name: "fare.py",
        start:
          "def fare(km):\n    # 10 to start, then 3 for each km\n    # refuse a distance of 0 or less with a ValueError\n    \n\nprint(fare(4))",
        must: [
          "<code>fare(4)</code> gives 22",
          "<code>fare(0)</code> and <code>fare(-1)</code> raise a <code>ValueError</code>"
        ],
        hint: "First check and refuse. Below that, calculate.",
        solution:
          'def fare(km):\n    if km <= 0:\n        raise ValueError("km must be above 0")\n    return 10 + 3 * km\n\nprint(fare(4))',
        check:
          'r = fare(4)\nassert r == 22, f"fare(4) should be 10 + 4 * 3 = 22, but it is {r}."\nassert fare(10) == 40, "fare(10) should be 40. Use km, no fixed number."\nfor bad in (0, -1):\n    try:\n        r = fare(bad)\n    except ValueError:\n        continue\n    raise AssertionError(f"fare({bad}) should raise a ValueError, but it gave {r}.")\nprint("fare(4) = 22, and 0 and -1 are refused")',
        why: "Check first, calculate afterwards. Below the check you can be sure that <code>km</code> makes sense.",
        concept: ["Check at the door", "Refuse bad values in the first lines. The rest of the code can trust them."]
      }
    ]
  });
})();
