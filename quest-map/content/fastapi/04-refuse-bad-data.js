(function () {
  const { ASK, pk } = Quest.shared.fastapi;

  Quest.addGame({
    id: "fastapi-4",
    topic: "fastapi",
    type: "build",
    name: "Refuse bad data",
    goal: "A model answers every question, also stupid ones. Pydantic stands at the door, and lets in only what makes sense.",
    story: {
      who: "salma",
      says: "Somebody asked for −3 km. The model said −12 minutes.",
      text: "A model answers every question, also stupid ones. Pydantic is the doorman of your API: you write down what a good request looks like, and everything else stays outside."
    },
    refresher: [
      [
        "A class describes the data",
        "Every line is a field with its type. A field with = may be missing.",
        "class Zone(BaseModel):\n    name: str\n    people: int = 0"
      ],
      ["Field sets limits", "gt means greater than. le means less than or equal.", "age: int = Field(gt=0, le=120)"],
      ["It converts what is safe", "The text “5” becomes the number 5. The text “five” is refused with 422."]
    ],
    steps: [
      {
        kind: "order",
        scene: "The app sends a trip in the body of a POST request.",
        question: "Build the class Trip and the endpoint that takes it",
        file: "a.py",
        name: "main.py",
        before: "from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\n",
        hint: "First describe what a trip is. Then the endpoint can ask for one.",
        out: '200\n{"minutes": 10.0}',
        outName: 'POST /predict with {"km": 2.5}',
        concept: [
          "Body model",
          "A class that inherits from BaseModel describes the data. Use it as the type of a parameter."
        ],
        parts: [
          ["class Trip(BaseModel):", "Describe once what a trip looks like.", ""],
          [
            "    km: float = Field(gt=0)",
            "A number, and greater than 0. That is the whole check.",
            "Which thing has this field? Name it first."
          ],
          [
            '@app.post("/predict")',
            "Data is sent in, so it is a POST.",
            "This endpoint needs a <code>Trip</code>. Describe it above."
          ],
          [
            "def predict(trip: Trip):",
            "Because <code>Trip</code> is a model, FastAPI reads it from the body.",
            "At which address? That line stands directly above the function."
          ],
          [
            '    return {"minutes": trip.km * 4}',
            "Here you can be sure: <code>trip.km</code> is a number above 0.",
            "This belongs inside a function."
          ]
        ]
      },

      {
        kind: "tune",
        scene:
          "The points are distances that people sent: real rides, and nonsense. The gate lets in what lies between your two limits.",
        question: "Set both limits: let in every real ride, and no nonsense",
        name: "main.py",
        code: "km: float = Field(gt=▢, le=▢)",
        knobs: [
          ["gt: greater than", -20, 60, 5, -20],
          ["le: up to and with", 0, 300, 10, 300]
        ],
        good: [0, 200],
        hint: "Green points are real rides, red ones are nonsense. Look at the red ones left and right.",
        stage: {
          type: "gate",
          from: -30,
          to: 310,
          ticks: [0, 100, 200, 300],
          dots: [
            [-20, false],
            [-6, false],
            [0, false],
            [3, true],
            [12, true],
            [28, true],
            [45, true],
            [70, true],
            [110, true],
            [150, true],
            [198, true],
            [240, false],
            [290, false]
          ]
        },
        no: (v, r) =>
          r.missed
            ? `${r.missed} real ${r.missed === 1 ? "ride is" : "rides are"} refused. These customers get an error, although they did nothing wrong.`
            : `${r.slipped} nonsense ${r.slipped === 1 ? "value gets" : "values get"} in. The model would answer them as if they were real.`,
        why: "<code>gt=0</code> refuses 0 itself, <code>le=200</code> still takes 200. Limits are a decision: look at real data before you set them.",
        concept: ["Limits", "gt and lt: the number itself is not allowed. ge and le: it is."]
      },

      {
        kind: "multi",
        scene: "Each of these is the body of one request.",
        question: "Which bodies are accepted?",
        name: "main.py",
        code: "class Trip(BaseModel):\n    km: float = Field(gt=0)\n    passengers: int = 1",
        mono: 1,
        hint: "A field with a value behind = may be left out. And Pydantic reads numbers from text if it can.",
        concept: [
          "What Pydantic accepts",
          'It fills in defaults and reads "2.5" as 2.5. It refuses missing fields and broken limits.'
        ],
        why: "Pydantic is friendly with types, and strict with limits.",
        opts: [
          ['{"km": 2.5, "passengers": 2}', true, "Everything fits."],
          ['{"km": 3}', true, "<code>passengers</code> has a default: 1."],
          ['{"km": "2.5"}', true, "The text can be read as a number, so it becomes 2.5."],
          ['{"km": -1}', false, "<code>gt=0</code> refuses it."],
          ['{"passengers": 2}', false, "<code>km</code> has no default, so it must be there."],
          ['{"km": 3, "passengers": "two"}', false, "“two” is a word. Pydantic does not guess."]
        ]
      },

      {
        kind: "code",
        scene: "Now you write all of it yourself. The list on the right says what must work.",
        question: "Write the class and the endpoint",
        name: "main.py",
        ...pk,
        start:
          'from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass Trip(BaseModel):\n    km: float\n    # passengers: 1 to 6, and 1 if nobody says it\n\n@app.post("/predict")\ndef predict(trip: Trip):\n    # 4 minutes for each km, and 1 more for each passenger\n    return {"minutes": 0}\n',
        must: [
          '<code>{"km": 2, "passengers": 3}</code> gives 11 minutes',
          '<code>{"km": 2}</code> gives 9 minutes',
          "km of 0 or less, and 7 passengers, are refused with 422"
        ],
        hint: "Both fields need a Field(…) with limits. passengers also needs a default: Field(default=1, …).",
        solution:
          'from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass Trip(BaseModel):\n    km: float = Field(gt=0)\n    passengers: int = Field(default=1, ge=1, le=6)\n\n@app.post("/predict")\ndef predict(trip: Trip):\n    return {"minutes": trip.km * 4 + trip.passengers}',
        check:
          ASK +
          'st, d = ask("POST", "/predict", {"km": 2, "passengers": 3})\nassert st == 200, f"A good trip is not accepted: {st}."\nassert d.get("minutes") == 11, f"2 km with 3 passengers: 2 * 4 + 3 = 11, but the answer is {d.get(\'minutes\')}."\nst, d = ask("POST", "/predict", {"km": 2})\nassert st == 200, "Without passengers it is refused. Give the field a default of 1."\nassert d.get("minutes") == 9, f"2 km and nobody counted: 2 * 4 + 1 = 9, but the answer is {d.get(\'minutes\')}."\nfor bad, why in (({"km": 0}, "0 km gets in. Use gt=0."), ({"km": -3}, "-3 km gets in. Use gt=0."), ({"km": 2, "passengers": 7}, "7 passengers get in. Use le=6."), ({"km": 2, "passengers": 0}, "0 passengers get in. Use ge=1.")):\n    st, d = ask("POST", "/predict", bad)\n    assert st == 422, why\nst, d = ask("POST", "/predict", {"km": 2, "passengers": 6})\nassert st == 200, "6 passengers are allowed. Use le=6, not lt=6."',
        why: "All the rules stand in one place, and your function has not a single <code>if</code>. The model behind it never sees nonsense.",
        concept: ["Rules in the model", "Put limits in the Pydantic class, not as ifs in the function."]
      }
    ],
    take: {
      title: "Keep your API",
      text: "Save it as main.py. In the Docker road you pack exactly this file.",
      file: "a.py",
      content:
        'from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\n\nclass Trip(BaseModel):\n    km: float = Field(gt=0)\n    passengers: int = Field(default=1, ge=1, le=6)\n\n\n@app.get("/health")\ndef health():\n    return {"status": "ok"}\n\n\n@app.post("/predict")\ndef predict(trip: Trip):\n    return {"minutes": trip.km * 4 + trip.passengers}\n'
    }
  });
})();
