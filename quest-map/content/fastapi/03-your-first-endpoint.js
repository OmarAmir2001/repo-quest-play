(function () {
  const { ASK, pk } = Quest.shared.fastapi;

  Quest.addGame({
    id: "fastapi-3",
    topic: "fastapi",
    type: "build",
    name: "Your first endpoint",
    goal: "Your function works, but only you can call it. Give it an address, and every app can ask it.",
    story: {
      who: "boss",
      says: "Nour is waiting. Put the function online.",
      text: "minutes() works on your laptop. With ten lines of FastAPI it gets an address, and every phone can ask it. This is the step from a script to a service."
    },
    refresher: [
      [
        "The line with @",
        "It says which address belongs to the function below it.",
        '@app.get("/hello")\ndef hello():\n    return {"text": "Hi"}'
      ],
      [
        "What you return becomes JSON",
        "A dict goes out as text that every language can read.",
        '{"text": "Hi"}',
        "a.json"
      ],
      [
        "uvicorn is the server",
        "It listens for questions and calls your functions. You tell it the file and the variable.",
        "uvicorn file:variable",
        "term"
      ]
    ],
    steps: [
      {
        kind: "order",
        scene: "Every few seconds, a server asks /health to see whether an app is still alive.",
        question: "Build the smallest API that answers /health. One block is a trap",
        file: "a.py",
        name: "main.py",
        hint: "First bring FastAPI in, then make the app. The address stands right above its function.",
        out: '200\n{"status": "ok"}',
        outName: "GET /health",
        concept: ["An endpoint", "@app.get(address) stands right above the function that answers."],
        parts: [
          ["from fastapi import FastAPI", "First bring the tool in.", ""],
          ["app = FastAPI()", "The app. The server looks for this name.", "Python does not know FastAPI yet."],
          [
            '@app.get("/health")',
            "The address. It belongs to the function right below.",
            "There is no <code>app</code> yet that could listen."
          ],
          ["def health():", "The function that answers.", "Which address leads here? Put that above the function."],
          [
            '    return {"status": "ok"}',
            "A dict becomes JSON by itself. Docker will ask this address later, to see if the app is alive.",
            "This belongs inside a function."
          ]
        ],
        extra: [
          [
            '    print({"status": "ok"})',
            "This shows it on the server’s screen. The app that asked gets <code>null</code>."
          ]
        ]
      },

      {
        kind: "fill",
        scene: "Nour’s app asks for /minutes/2.5 and reads the answer.",
        question: "Fill the gaps: which method, and which type?",
        name: "main.py",
        code: '@app.▢("/minutes/{km}")\ndef get_minutes(km: ▢, round_up: bool = False):\n    return {"minutes": km * 4}',
        out: '200\n{"minutes": 10.0}',
        outName: "GET /minutes/2.5",
        hint: "The app only reads something. And a distance can have a point.",
        concept: [
          "Path and query",
          "A name in {curly brackets} comes from the path. Every other simple name comes from the query."
        ],
        holes: [
          [
            ["get", "Nothing is saved or changed, so it is a GET."],
            ["post", "POST is for sending something new. Here somebody only asks."],
            ["read", "HTTP has no method with this name."]
          ],
          [
            [
              "float",
              "A distance can be 2.5. And because <code>round_up</code> is not in the address, FastAPI looks for it after the question mark."
            ],
            ["int", "Then 2.5 km is refused with 422. Rides are rarely exactly 2 km long."],
            [
              "str",
              'Then <code>km</code> is text, and <code>"2.5" * 4</code> is <code>"2.52.52.52.5"</code>. You know this from the first Python game.'
            ]
          ]
        ]
      },

      {
        kind: "type",
        scene: "The code is in main.py, and the variable is called app.",
        question: "Write the command that starts the server with uvicorn",
        label: "$",
        ph: "uvicorn …",
        out: "INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)",
        answer: [
          "uvicorn main:app --reload",
          "uvicorn main:app",
          "python -m uvicorn main:app",
          "python -m uvicorn main:app --reload",
          "uv run uvicorn main:app",
          "uv run uvicorn main:app --reload"
        ],
        near: [
          [
            "main\\.py",
            "uvicorn wants the module, not the file: without <code>.py</code>, then a colon and the variable."
          ],
          ["^python main", "This reads the file and ends at once. Nobody starts a server."],
          ["^uvicorn main$", "Good start. In which variable is the app? Put it behind a colon."],
          ["^uvicorn app(:main)?$", "First the file, then the variable: the other way round."],
          [
            "^fastapi (dev|run)",
            "This works too, if the FastAPI command line is installed. Here use <code>uvicorn</code>, because you need it again in Docker."
          ]
        ],
        no: "It is <code>uvicorn</code>, then the file without .py, a colon, and the variable.",
        hint: "file:variable, without .py",
        why: "<code>main:app</code> means: in main.py, take <code>app</code>. Add <code>--reload</code> while you develop. Then open <code>/docs</code>: FastAPI has written the manual for you.",
        concept: ["uvicorn main:app", "File without .py, colon, name of the variable."]
      },

      {
        kind: "code",
        scene: "Now your function from the Python chapter gets its address: /minutes/3 gives 12 minutes.",
        question: "Write the endpoint for minutes",
        name: "main.py",
        ...pk,
        start: 'from fastapi import FastAPI\n\napp = FastAPI()\n\n# GET /minutes/3 should answer {"minutes": 12}\n',
        must: [
          '<code>GET /minutes/3</code> answers 200 and <code>{"minutes": 12}</code>',
          "<code>GET /minutes/2.5</code> works too",
          "<code>GET /minutes/far</code> is refused with 422"
        ],
        hint: "Three lines: the address with {km}, the function with km and its type, and return with a dict.",
        solution:
          'from fastapi import FastAPI\n\napp = FastAPI()\n\n@app.get("/minutes/{km}")\ndef get_minutes(km: float):\n    return {"minutes": km * 4}',
        check:
          ASK +
          'st, d = ask("GET", "/minutes/3")\nassert st != 404, "404: nobody listens to /minutes/3. Look at the address above your function."\nassert st != 405, "405: the address is right, but it listens to another method. Use get."\nassert st == 200, f"It should answer 200, but it answers {st}."\nassert isinstance(d, dict) and "minutes" in d, f"The answer should be a dict with the key minutes, but it is {d}."\nassert d["minutes"] == 12, f"3 km should be 12 minutes, but the answer is {d[\'minutes\']}. Is km a number, or still text?"\nst, d = ask("GET", "/minutes/2.5")\nassert st == 200, "2.5 is refused. A distance can have a point, so use float."\nassert d["minutes"] == 10, "2.5 km should be 10 minutes."\nst, d = ask("GET", "/minutes/far")\nassert st == 422, f"/minutes/far should be refused with 422, but it answers {st}. Give km a type."',
        why: "This was a real FastAPI, in your browser. One word, <code>float</code>, reads the number and refuses nonsense.",
        concept: ["Types do the work", "km: float reads the number, checks it, and writes the manual at /docs."]
      }
    ]
  });
})();
