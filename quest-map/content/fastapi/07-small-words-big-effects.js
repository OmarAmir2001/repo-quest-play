(function () {
  Quest.addGame({
    id: "fastapi-6",
    topic: "fastapi",
    type: "predict",
    name: "Small words, big effects",
    goal: "One word more in the code, and the API behaves differently. Say what each one does.",
    story: {
      who: "salma",
      says: "One word in this file cost us a whole evening.",
      text: "In FastAPI, small words do a lot: a default value, response_model, async. Say what each of them does now, before it surprises you at night."
    },
    refresher: [
      [
        "A default makes it optional",
        "Without =, the app has to send the value.",
        "def zones(country: str, page: int = 1):\n    ..."
      ],
      ["response_model", "It describes what may leave your API."],
      [
        "async shares one worker",
        "While one function waits with await, the others get their turn. If it waits without await, nobody does."
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "The function also returns what a trip costs us.",
        question: "What does the app get?",
        name: "main.py",
        code: 'class TripOut(BaseModel):\n    km: float\n    minutes: float\n\n@app.get("/trips/7", response_model=TripOut)\ndef trip():\n    return {"km": 3, "minutes": 12, "our_cost": 5}',
        out: '200\n{"km": 3.0, "minutes": 12.0}',
        outName: "The answer",
        mark: "response_model=TripOut",
        hint: "response_model is a filter on the way out.",
        concept: ["response_model", "Only the fields of this model leave the server."],
        opts: [
          [
            "Only km and minutes",
            "<code>response_model</code> lets out only what is in <code>TripOut</code>. The cost stays inside."
          ],
          [
            "All three fields",
            "Without <code>response_model</code>, yes. With it, only the fields of <code>TripOut</code> go out."
          ],
          [
            "An error, because one field is too much",
            "Too much is no problem, it is left out. A <b>missing</b> field would be an error."
          ]
        ]
      },

      {
        kind: "type",
        scene: "There are 500 trips. Somebody asks GET /trips, with nothing behind it.",
        question: "How many trips come back?",
        name: "main.py",
        code: '@app.get("/trips")\ndef trips(limit: int = 10):\n    return ALL_TRIPS[:limit]   # there are 500',
        label: "Number of trips",
        answer: ["10"],
        near: [
          [
            "^500$",
            "That would be all of them. But the slice stops at <code>limit</code>. What is <code>limit</code> when nobody says it?"
          ],
          ["^0$", "<code>limit</code> has a value, even when nobody sends one."],
          ["^(9|11)$", "Close. <code>[:10]</code> gives exactly ten items, from place 0 to 9."]
        ],
        no: "Nobody sends a limit, so the value after = counts.",
        hint: "What is limit if nobody sends it?",
        mark: "limit: int = 10",
        why: "Nobody sent <code>?limit=…</code>, so the default counts. Always give lists a limit. Otherwise one question can send your whole database.",
        concept: ["Default values", "A query parameter with a default may be left out."]
      },

      {
        kind: "multi",
        scene: "city has no default value. limit has one.",
        question: "Which of these questions are refused with 422?",
        name: "main.py",
        code: '@app.get("/search")\ndef search(city: str, limit: int = 10):\n    return find_rides(city)[:limit]',
        mono: 1,
        mark: "city: str",
        hint: "Which part has no = behind it? That one must be there.",
        concept: ["Required parameters", "Without a default value the parameter must be sent."],
        why: "FastAPI checks this before your code runs. The answer even names the field that is missing or wrong.",
        opts: [
          ["GET /search", true, "<code>city</code> has no default, so it must be sent."],
          ["GET /search?town=Giza", true, "<code>town</code> is not <code>city</code>. So city is still missing."],
          ["GET /search?city=Giza&limit=many", true, "“many” is not an int."],
          ["GET /search?city=Giza", false, "Everything needed is there. <code>limit</code> is 10."],
          ["GET /search?city=12", false, "Every value can be read as text, so “12” is a fine str."]
        ]
      },

      {
        kind: "pick",
        scene: "One person asks /slow. A second person asks /health right after.",
        question: "How long does the second person wait?",
        name: "main.py",
        code: '@app.get("/slow")\nasync def slow():\n    time.sleep(5)\n    return "done"\n\n@app.get("/health")\nasync def health():\n    return "ok"',
        mark: "time.sleep(5)",
        hint: "With async def, all questions share one worker. And time.sleep does not let go of it.",
        concept: ["async def", "In async def, use only things you can await. For slow normal code, write def."],
        opts: [
          [
            "About 5 seconds",
            "<code>async def</code> runs on the one shared lane, and <code>time.sleep</code> blocks it for everybody. Write plain <code>def</code>, and FastAPI moves it to a side lane."
          ],
          [
            "Not at all, async makes it fast",
            "Only when the function gives way with <code>await</code>. <code>time.sleep</code> never gives way."
          ],
          ["For ever", "After 5 seconds the lane is free again."]
        ]
      }
    ]
  });
})();
