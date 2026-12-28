(function () {
  const { ASK, pk } = Quest.shared.fastapi;

  Quest.addGame({
    id: "fastapi-5",
    topic: "fastapi",
    type: "fix",
    name: "The endpoint is broken",
    goal: "The app team writes: “Your API is down.” It is not down. But two things are wrong, and you find both.",
    story: {
      who: "nour",
      says: "Your API is down. My app shows only errors!",
      text: "It is not down. But something is wrong in two places, and you find both. Breathe, read the number in the answer, and go one by one."
    },
    refresher: [
      [
        "FastAPI reads from top to bottom",
        "The first address that fits gets the question. The rest is not looked at any more."
      ],
      [
        "raise HTTPException",
        "It ends the function and sends a number and a text to the app.",
        'raise HTTPException(status_code=403, detail="Not yours")'
      ],
      ["200 is a promise", "An app looks at the number first. When it says 200, the app believes that all is well."]
    ],
    steps: [
      {
        kind: "line",
        scene: "Somebody asks for /trips/latest and gets a 422.",
        question: "Which line catches this question by mistake?",
        log: "GET /trips/latest  ->  422  unable to parse string as an integer",
        name: "main.py",
        code: '@app.get("/trips/{trip_id}")\ndef get_trip(trip_id: int):\n    return TRIPS[trip_id]\n\n@app.get("/trips/latest")\ndef latest():\n    return TRIPS[max(TRIPS)]',
        bad: [1],
        hint: "FastAPI looks from top to bottom and takes the first address that fits. Does “latest” fit into {trip_id}?",
        why: "FastAPI goes from top to bottom. <code>{trip_id}</code> fits every word, also “latest”, so the second function is never asked.",
        others: {
          5: "This is the right address, but nobody gets here. Who was faster?",
          2: "Here “latest” is refused as an int. But why did it get here at all? Look one line up."
        },
        no: "The question never reaches this line.",
        concept: ["Order of addresses", "The first address that fits wins. Fixed words go above {variables}."]
      },

      {
        kind: "pick",
        scene: "Trip 99 does not exist, and the app gets a 500. Line 3 is only a comment so far.",
        question: "Which code belongs in line 3?",
        name: "main.py",
        code: '@app.get("/trips/{trip_id}")\ndef get_trip(trip_id: int):\n    # trip 99 is not in TRIPS\n    return TRIPS[trip_id]',
        mono: 1,
        hint: "The answer should have the right number, not only the right words.",
        concept: ["HTTPException", "raise HTTPException(status_code=404) sends the right number."],
        mark: "# trip 99 is not in TRIPS",
        opts: [
          [
            'if trip_id not in TRIPS:\n    raise HTTPException(status_code=404, detail="Trip not found")',
            "The right number and a clear reason. The app can show “not found”."
          ],
          [
            'if trip_id not in TRIPS:\n    return {"error": "Trip not found"}',
            "This sends <b>200</b> with an error inside. The app thinks everything went well."
          ],
          [
            "if trip_id not in TRIPS:\n    return None",
            "This sends 200 and <code>null</code>. Is it empty, or is something broken? Nobody knows."
          ],
          [
            'if trip_id not in TRIPS:\n    raise ValueError("Trip not found")',
            "FastAPI does not know what you mean by that, so it stays a 500."
          ]
        ]
      },

      {
        kind: "code",
        scene: "Both mistakes are in this file.",
        question: "Repair it: /trips/latest works, and trip 99 gives a 404",
        name: "main.py",
        ...pk,
        start:
          'from fastapi import FastAPI, HTTPException\n\napp = FastAPI()\nTRIPS = {7: {"km": 3}, 8: {"km": 5}}\n\n@app.get("/trips/{trip_id}")\ndef get_trip(trip_id: int):\n    return TRIPS[trip_id]\n\n@app.get("/trips/latest")\ndef latest():\n    return TRIPS[max(TRIPS)]\n',
        must: [
          "<code>GET /trips/7</code> still answers 200",
          "<code>GET /trips/latest</code> answers 200 with 5 km",
          "<code>GET /trips/99</code> answers 404"
        ],
        hint: "Move one function up. Then check in the other one whether the trip exists.",
        solution:
          'from fastapi import FastAPI, HTTPException\n\napp = FastAPI()\nTRIPS = {7: {"km": 3}, 8: {"km": 5}}\n\n@app.get("/trips/latest")\ndef latest():\n    return TRIPS[max(TRIPS)]\n\n@app.get("/trips/{trip_id}")\ndef get_trip(trip_id: int):\n    if trip_id not in TRIPS:\n        raise HTTPException(status_code=404, detail="Trip not found")\n    return TRIPS[trip_id]',
        check:
          ASK +
          'st, d = ask("GET", "/trips/7")\nassert (st, d) == (200, {"km": 3}), f"Trip 7 worked before. Now it answers {st} {d}."\nst, d = ask("GET", "/trips/latest")\nassert st != 422, "/trips/latest is still caught by {trip_id}. Which one stands higher?"\nassert (st, d) == (200, {"km": 5}), f"/trips/latest should give the trip with 5 km, but it gives {st} {d}."\ntry: st, d = ask("GET", "/trips/99")\nexcept KeyError: raise AssertionError("Trip 99 still breaks the server with a KeyError. Check first whether it is in TRIPS.")\nassert st != 200, "Trip 99 answers 200, although it does not exist. Use raise HTTPException, not return."\nassert st == 404, f"Trip 99 should be a 404, but it is {st}."',
        why: "The app team gets a clear answer for every question now. And your error log stays empty, so a real 500 stands out.",
        concept: ["Honest answers", "Not found is 404, not 500 and not 200."]
      }
    ]
  });
})();
