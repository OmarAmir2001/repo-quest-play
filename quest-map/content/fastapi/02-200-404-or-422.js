(function () {
  const { APP, PROBE } = Quest.shared.fastapi;

  Quest.addGame({
    id: "fastapi-2",
    topic: "fastapi",
    type: "predict",
    name: "200, 404 or 422?",
    goal: "One small API and four questions. Say the number before the server does.",
    story: {
      who: "nour",
      says: "I get a 422. Is that my fault or yours?",
      text: "Every answer of an API starts with a number. If you can say it before the server does, you find mistakes in seconds. Here is one small API, and you ask it four times."
    },
    refresher: [
      [
        "A value in the address",
        "What stands in the place of {zone_id} goes into the function.",
        '@app.get("/zones/{zone_id}")\ndef zone(zone_id: int):\n    return zone_id'
      ],
      [
        "FastAPI looks at the type",
        "Behind : int only whole numbers get in. The rest is refused before your code runs."
      ],
      [
        "Numbers to know",
        "200: it worked. 404: there is nothing here. 405: wrong verb. 422: wrong form. 500: the code broke."
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "Somebody writes the number as a word.",
        question: "<code>GET /trips/seven</code>: which number comes back?",
        name: "main.py",
        code: APP,
        mark: "trip_id: int",
        out: 'HTTP 422\n"Input should be a valid integer, unable to parse string as an integer"',
        outName: "The answer",
        hint: "Look at the type behind trip_id.",
        concept: [
          "Types check the data",
          "trip_id: int is enough. FastAPI refuses everything else with 422, before your code runs."
        ],
        opts: [
          [
            "422",
            "The address fits, but “seven” is not an <code>int</code>. FastAPI refuses it, and your function never runs."
          ],
          ["404", "The address pattern <code>/trips/…</code> fits. Only the value is wrong."],
          ["500", "It would be a 500 if your code had to handle the word. FastAPI stops it before that."],
          ["200", "The type <code>int</code> does not accept a word."]
        ]
      },

      {
        ...PROBE(
          "Now you are the visitor. Get these three answers",
          [
            [404, "Get a <b>404</b>"],
            [405, "The address is right, but the method is wrong: get a <b>405</b>"],
            [500, "Break the server: get a <b>500</b>"]
          ],
          ["GET", "POST"],
          ["/trips/7", "/trips/99", "/trip/7", "/trips/seven"],
          "Three different problems, three different numbers.",
          ["405 and 500", "405: this address does not take this method. 500: the code broke."]
        ),
        scene: "Now you are the visitor. You choose the method and the address.",
        question: "Get each of these three numbers as an answer"
      },

      {
        kind: "line",
        scene: "Somebody asks for trip 99, and the server breaks with a 500.",
        question: "In which line does it break?",
        log: "GET /trips/99  ->  HTTP 500 error\nKeyError: 99",
        name: "main.py",
        code: APP,
        bad: [8],
        hint: "A KeyError has to do with a dict. Where does the code look into one?",
        why: "Nobody checked whether trip 99 exists. The server should say 404 here, and you will repair exactly this soon.",
        others: {
          7: "99 is a good <code>int</code>. It gets through here without a problem.",
          4: "The dict is fine. It has a trip 7. Who asks it for 99?",
          6: "The address fits. The question goes on to the function."
        },
        no: "This line works.",
        concept: [
          "Unknown things",
          "Check whether it exists, and raise HTTPException(404). Otherwise it becomes a 500."
        ]
      },

      {
        kind: "type",
        scene: "Trip 7 is in the dictionary TRIPS.",
        question: "<code>GET /trips/7</code>: what is in the answer?",
        name: "main.py",
        code: APP,
        tight: 1,
        ph: "{ … }",
        answer: ['{"km": 3}', "{'km': 3}", '{"km":3}'],
        near: [
          ["^3$", "The function gives back the whole dict of trip 7, not only the number."],
          ["7", "7 is the key. What stands behind it?"]
        ],
        no: "Look up 7 in <code>TRIPS</code>, and write what stands behind it.",
        hint: "TRIPS[7] is a small dict.",
        mark: "TRIPS = {7:",
        why: "FastAPI turns the dict into JSON by itself. With it comes a 200.",
        concept: ["Dict to JSON", "Return a dict, and FastAPI sends JSON."]
      }
    ]
  });
})();
