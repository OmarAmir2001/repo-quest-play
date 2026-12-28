(function () {
  const { PROBE } = Quest.shared.fastapi;

  Quest.addGame({
    id: "fastapi-1",
    topic: "fastapi",
    type: "connect",
    name: "Speak HTTP",
    goal: "An app asks, your API answers. Learn the few words they use, and every API in the world gets easier to read.",
    story: {
      who: "nour",
      says: "I build the phone app. How do I ask your function?",
      text: "Nour’s phone app and your Python code cannot talk to each other yet. They need a common language, and the whole internet already has one: HTTP. It has only a few words."
    },
    refresher: [
      [
        "A question has a verb and an address",
        "The verb says what you want to do. The address says with what.",
        "GET /zones/5",
        "term"
      ],
      [
        "The answer starts with a number",
        "2xx: it worked. 4xx: something is wrong with the question. 5xx: something is wrong in the server."
      ],
      [
        "Extra wishes stand behind ?",
        "They have a name and a value. Between two of them stands an &.",
        "GET /zones?city=Giza&page=2",
        "term"
      ]
    ],
    steps: [
      {
        kind: "match",
        scene: "Nour wants to do four things with trips.",
        question: "Which HTTP word fits which wish?",
        concept: ["Four methods", "GET reads, POST creates, PUT replaces, DELETE removes."],
        pairs: [
          [
            "GET",
            "Show me trip 7",
            "It only reads. Nothing changes.",
            "GET reads and changes nothing. You can ask as often as you like."
          ],
          [
            "POST",
            "Here is a new trip, please save it",
            "Something new is sent.",
            "POST sends something new to the server."
          ],
          [
            "PUT",
            "Replace trip 7 with this one",
            "It puts something in the place of something else.",
            "PUT puts a whole new version in place of the old one."
          ],
          ["DELETE", "Remove trip 7", "The name says it.", "DELETE removes it."]
        ]
      },

      {
        ...PROBE(
          "What does the number in the answer say? Get each one from the API",
          [
            [200, "Get a good answer: <b>200</b>"],
            [404, "Ask for an address that does not exist: <b>404</b>"],
            [422, "Send a value of the wrong type: <b>422</b>"]
          ],
          ["GET"],
          ["/trips/7", "/trips/far", "/tripz/7"],
          "2 at the front: it worked. 4 at the front: the question was wrong.",
          ["Status codes", "2xx worked. 4xx: the question was wrong. 5xx: the server broke."]
        ),
        scene: "This small API knows only trip 7. You choose the address, and you send the question.",
        question: "Get each of these three numbers as an answer"
      },

      {
        kind: "sort",
        scene: "Something went wrong. The number tells who has to repair it.",
        question: "Whose mistake is it?",
        plain: 1,
        bins: ["4xx: the one who asks", "5xx: the server"],
        hint: "Would the same question work if it were asked correctly?",
        concept: ["4xx or 5xx", "4xx: ask better. 5xx: repair the server. Never answer 200 when something failed."],
        items: [
          ["The app sends the word “far” as distance", 0, "The data is wrong. Ask again with a number."],
          ["The file model.pkl is missing", 1, "The app asked correctly. The server is not complete."],
          ["Somebody types /tripz instead of /trips", 0, "Wrong address: 404."],
          ["The code divides by zero", 1, "A bug in your code: 500."],
          ["The login is missing", 0, "The asker has to log in first: 401."]
        ]
      },

      {
        kind: "fill",
        scene: "Nour’s app sends your API one line of text.",
        question: "Write the question: read trip 7, and show only 5 of its stops",
        name: "Request",
        file: "text.txt",
        code: "▢ /trips/▢/stops▢limit=5",
        hint: "First the method. Then which trip. Then a sign that starts the extra wishes.",
        out: '200\n["Giza", "Dokki", "Tahrir", "Ramses", "Shubra"]',
        outName: "The answer",
        concept: ["Path and query", "Path: which one. After the question mark: how many, in which order."],
        holes: [
          [
            ["GET", "You only want to read, so it is GET."],
            ["POST", "POST sends something new. You only want to read."],
            ["DELETE", "Careful: this removes the trip."]
          ],
          [
            ["7", "The path says which trip."],
            ["{7}", "Curly brackets belong into the Python code, not into a real question."],
            ["id", "The server wants to know which one. Give the number."]
          ],
          [
            ["?", "The question mark starts the extra wishes. They are called query."],
            ["/", "Then <code>limit=5</code> becomes a part of the address, and nobody knows it."],
            [":", "A colon stands between server and port. Here you need another sign."]
          ]
        ]
      },

      {
        kind: "type",
        scene: "Nour asks a correct question. Your code divides by zero while it answers.",
        question: "Which number does her app get?",
        label: "Status code",
        ph: "three digits",
        answer: ["500"],
        near: [
          ["^(400|404|422)$", "A 4 at the front blames the one who asked. But the bug is in your code."],
          ["^200$", "Nothing is good here: the code broke."],
          ["^50[1-9]$", "The first digit is right. It is the plain, general one."]
        ],
        no: "Whose mistake is it? Then you know the first digit.",
        hint: "The server broke, so the first digit is a 5.",
        why: "The question was fine, your server was not. Look into your log, there is a traceback.",
        concept: ["500", "An unexpected error in your code. The log shows where."]
      }
    ]
  });
})();
