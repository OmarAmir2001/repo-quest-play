(function () {
  Quest.addGame({
    id: "fastapi-7",
    topic: "fastapi",
    type: "review",
    name: "Is this API safe?",
    goal: "Tomorrow the API goes online, and strangers can ask it anything. Read it like one of them.",
    story: {
      who: "boss",
      says: "It goes online tomorrow. Is it safe?",
      text: "From tomorrow on, strangers can send your API anything they like. Read the code like one of them: what can I steal, what can I break, what can I slow down?"
    },
    refresher: [
      ["Send only what is needed", "Every extra field is one more that can leak."],
      [
        "What people type is not code",
        "Never glue it into a command. Hand it over separately.",
        'db.execute("SELECT * FROM cars WHERE id = ?", [car_id])'
      ],
      [
        "Once, or every time?",
        "Lines outside the functions run once, at the start. Lines inside run at every question.",
        "city = load_city()    # once\n\ndef show():\n    return city.name  # every time"
      ]
    ],
    steps: [
      {
        kind: "line",
        scene: "This endpoint answers with everything it knows about a user.",
        question: "Which line gives strangers too much?",
        name: "main.py",
        code: 'USERS = {1: {"name": "Mona", "phone": "0100…", "password_hash": "x9…"}}\n\n@app.get("/users/{user_id}")\ndef get_user(user_id: int):\n    return USERS[user_id]',
        bad: [5],
        hint: "What exactly goes out to the person who asks?",
        why: "It sends <b>everything</b>, with phone and password hash. Describe the answer with a <code>response_model</code>, and only the name goes out.",
        others: {
          1: "The server has to store it somewhere. The question is what gets out.",
          3: "The address is fine. What does the function answer?"
        },
        no: "This line gives nothing away.",
        concept: ["Do not send everything", "Use a response_model with only the fields the app needs."]
      },

      {
        kind: "pick",
        scene: "A pull request brings a search for rides by city.",
        question: "Which comment do you write?",
        name: "main.py",
        code: '@app.get("/rides")\ndef rides(city: str):\n    sql = f"SELECT * FROM rides WHERE city = \'{city}\'"\n    return db.execute(sql).fetchall()',
        mark: "'{city}'",
        hint: "What if somebody types a piece of SQL instead of a city?",
        concept: ["SQL injection", "Never build SQL with f-strings. Let the database driver put the value in."],
        opts: [
          [
            "“The city goes straight into the SQL. Somebody can type SQL there and read or delete everything. Please pass it as a parameter.”",
            'Right. <code>execute("… WHERE city = ?", (city,))</code> treats the value as text, whatever is in it.'
          ],
          ["“Please write SELECT in small letters.”", "SQL does not care. And a stranger can still empty your table."],
          [
            "“Add a try around it, in case the city does not exist.”",
            "An unknown city gives an empty list, no error. The danger is another one."
          ],
          ["“Looks good to me.”", "A stranger can write his own SQL here. This must not go online."]
        ]
      },

      {
        kind: "line",
        scene: "Every question takes 3 seconds, also the second and the third.",
        question: "Which line makes it slow?",
        name: "main.py",
        code: 'app = FastAPI()\n\n@app.post("/predict")\ndef predict(trip: Trip):\n    model = joblib.load("model.pkl")\n    x = [[trip.km, trip.passengers]]\n    return {"minutes": model.predict(x)[0]}',
        bad: [5],
        hint: "What does the function do again and again, although it never changes?",
        why: "The model is loaded from the disk for <b>every</b> question. Load it once, when the server starts, and keep it.",
        others: { 7: "A prediction for one trip takes almost no time.", 6: "This makes one small list." },
        no: "This line is fast.",
        concept: ["Load once", "Load the model when the app starts, not in each request."]
      },

      {
        kind: "type",
        scene: "The model breaks, and this code catches the error.",
        question: "Which status code does the app get?",
        name: "main.py",
        code: '@app.post("/predict")\ndef predict(trip: Trip):\n    try:\n        return {"minutes": model.predict(row(trip))[0]}\n    except Exception as e:\n        return {"error": str(e)}',
        mark: 'return {"error": str(e)}',
        label: "Status code",
        ph: "three digits",
        answer: ["200"],
        near: [
          [
            "^5\\d\\d$",
            "It should be a 500! But the error is caught, and then the function returns something, quite normally."
          ],
          ["^4\\d\\d$", "Nobody raises anything here. What happens after a normal return?"]
        ],
        no: "The function returns normally. Which code belongs to a normal answer?",
        hint: "A return always means: all good.",
        why: "The app thinks all is well, and strangers read your file names in the error text. Write the details into the log, and send an honest 500.",
        concept: [
          "Errors that look like success",
          "A return is always 200. Raise an HTTPException, and write the details into the log."
        ]
      },

      {
        kind: "pick",
        scene: "This is the last file before the release.",
        question: "What do you decide?",
        name: "main.py",
        code: 'model = load_model()\n\nclass Answer(BaseModel):\n    minutes: float\n\n@app.post("/predict", response_model=Answer)\ndef predict(trip: Trip):\n    return {"minutes": model.predict(row(trip))[0]}',
        hint: "Go through your list: load once, check the input, filter the output.",
        concept: ["A safe endpoint", "Model loaded once, input checked by a class, output filtered by a class."],
        opts: [
          [
            "Approve it",
            "Loaded once, input checked by <code>Trip</code>, output filtered by <code>Answer</code>. An unexpected error becomes an honest 500 by itself."
          ],
          [
            "Ask for changes: load the model inside the function",
            "That is the 3-second mistake from before. Here it is right."
          ],
          ["Ask for changes: there is no try", "FastAPI turns an unexpected error into a 500. That is what you want."],
          [
            "Ask for changes: it needs async def",
            "<code>model.predict</code> is normal, busy code. With <code>async def</code> it would block everybody."
          ]
        ]
      }
    ]
  });
})();
