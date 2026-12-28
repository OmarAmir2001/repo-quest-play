(function () {
  Quest.addGame({
    id: "fastapi-door",
    topic: "fastapi",
    type: "fix",
    name: "Knock on the door",
    goal: "The app team says: “Your API does not take our rides.” You do not see their code. So ask your API yourself.",
    story: {
      who: "nour",
      says: "Your API does not take our rides!",
      text: "Nour sees only the word “error”. You do not see her code. So you do what good engineers do: you knock at your own door, send a ride yourself, and read what comes back."
    },
    refresher: [
      [
        "A POST carries a body",
        "This is the data that you send, usually as JSON.",
        '{"city": "Giza", "people": 3}',
        "a.json"
      ],
      ["A 422 comes with a letter", "loc says which field is wrong. msg says why."],
      ["Make the mistake happen", "You can only repair a bug that you can repeat."]
    ],
    steps: [
      {
        kind: "probe",
        scene: "You choose the method, the address and the body. Asking is free.",
        question: "Send a ride: first get the 422, then find one that is accepted",
        goals: [
          [422, "First do it like the app team: get the <b>422</b>"],
          [201, "Now find a ride that is accepted: <b>201</b>"]
        ],
        code: 'class Trip(BaseModel):\n    km: float = Field(gt=0)\n    passengers: int = 1\n\n@app.post("/trips", status_code=201)\ndef add_trip(trip: Trip):\n    return {"saved": trip.km}',
        rows: [
          ["Method", ["POST", "GET"]],
          ["Address", ["/trips", "/trip"]],
          ["Body", ['{"distance": 3}', '{"km": 3}', '{"km": 0}', "nothing"]]
        ],
        ask: (m, p, b) =>
          p !== "/trips"
            ? [404, '{"detail": "Not Found"}', "No function listens to <code>/trip</code>."]
            : m !== "POST"
              ? [405, '{"detail": "Method Not Allowed"}', "This address takes only POST."]
              : b === "nothing"
                ? [422, '"loc": ["body"], "msg": "Field required"', "The body is missing completely."]
                : b.includes("distance")
                  ? [
                      422,
                      '"loc": ["body", "km"], "msg": "Field required"',
                      "The API waits for <code>km</code>. The app sends <code>distance</code>."
                    ]
                  : b.includes("0")
                    ? [
                        422,
                        '"loc": ["body", "km"], "msg": "Input should be greater than 0"',
                        "The name is right, but 0 is not allowed."
                      ]
                    : [201, '{"saved": 3.0}', "Method, address and body fit."],
        hint: "Compare the names in the body with the names in the class Trip.",
        why: "The API was never broken: the app used another name. The answer had said so, in <code>loc</code>.",
        concept: ["Read the 422", "loc says which field, msg says what is wrong with it."]
      },

      {
        kind: "line",
        scene: "This is what Nour’s app gets back.",
        question: "Which line tells her what to repair?",
        name: "The answer",
        file: "a.json",
        code: '{\n  "detail": [\n    {\n      "type": "missing",\n      "loc": ["body", "km"],\n      "msg": "Field required"\n    }\n  ]\n}',
        bad: [5],
        hint: "loc is short for location: the place.",
        why: "In the body, the field <code>km</code>. Together with the next line: it is missing. You can send this to the app team, and they repair it in a minute.",
        others: {
          6: "This says that something is missing. But what?",
          4: "This says what kind of problem it is, not where."
        },
        no: "This belongs only to the frame.",
        concept: ["Read the 422", "loc says which field, msg says what is wrong with it."]
      },

      {
        kind: "breakit",
        scene: "A second report: “Some prices are strange.” The rule stands on the right.",
        question: "Find a ride where price() breaks the rule",
        name: "price.py",
        fname: "price",
        code: "def price(km, passengers):\n    total = 10 + km * 3\n    if passengers > 4:\n        total = 15\n    return total",
        rule: ["A ride costs 10, and 3 more for each km.", "With more than 4 passengers, 15 come <b>on top</b>."],
        args: [
          ["km", "number", "2"],
          ["passengers", "number", "1"]
        ],
        fine: ["2", "1"],
        solution: ["10", "5"],
        hint: "Take a big family. Calculate it yourself, and compare.",
        no: "Which part of the code did you not reach yet?",
        fn: (k, p) => (p > 4 ? 15 : 10 + k * 3),
        want: (k, p) => 10 + k * 3 + (p > 4 ? 15 : 0),
        why: "It throws the price away and sets it to 15. One sign is missing: <code>total += 15</code>. No error, no 500, only less money.",
        concept: ["Try every branch", "A test should reach every if at least once."]
      },

      {
        kind: "pick",
        scene: "You know which ride goes wrong. Now you repair it.",
        question: "How do you make sure that this never comes back?",
        hint: "You just found an input that breaks it. Do not throw it away.",
        concept: ["Bug, test, repair", "Write a test that fails because of the bug. Then repair it."],
        opts: [
          [
            "Write a test with 10 km and 5 passengers, then repair the function",
            "First the test is red, then it is green. And it stands guard for ever."
          ],
          ["Repair it, and be more careful", "In half a year somebody else changes the line."],
          ["Tell the app team to check the prices", "They cannot see your rules."]
        ]
      }
    ]
  });
})();
