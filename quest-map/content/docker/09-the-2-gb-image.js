(function () {
  const { PIP, CMD } = Quest.shared.docker;

  Quest.addGame({
    id: "docker-8",
    topic: "docker",
    type: "review",
    name: "The 2 GB image",
    goal: "The last game. Somebody sent a Dockerfile, an API and a history. Use everything you learned on all four roads.",
    story: {
      who: "boss",
      says: "One last look. Then we go online.",
      text: "This is the last game. Somebody sent a Dockerfile, an API and a history. Use what you learned in all four chapters. After this, your ride app is ready for the world."
    },
    refresher: [
      ["Three questions for a Dockerfile", "What gets in? As whom does it run? What changes often?"],
      ["docker history", "It shows how much each step weighs. Look at the heavy ones first."],
      [
        "A name that never moves",
        "latest means another image after every build. A good name points to one image for ever."
      ]
    ],
    steps: [
      {
        kind: "line",
        scene: "This is Karim’s Dockerfile for the maps service.",
        question: "Which line gives your key to everybody who has the image?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: "FROM python:3.11\nWORKDIR /app\nCOPY . .\nENV API_KEY=maps-invented-key\nRUN pip install -r requirements.txt\nCMD uvicorn main:app --host 0.0.0.0 --port 8000",
        bad: [4],
        hint: "You know this mistake from the Git road. Here it hides in another place.",
        why: "<code>ENV</code> stays in the image, and <code>docker history</code> shows it to everybody. Give it at the start: <code>--env-file</code>.",
        others: {
          3: "This can bring in a <code>.env</code> file, if there is no <code>.dockerignore</code>. But one line says the key openly."
        },
        no: "No key here.",
        concept: ["Keys in images", "Never put a secret in ENV. It stays readable in the image."]
      },

      {
        kind: "pick",
        scene: "docker history shows what each step weighs. Together it is 2 GB.",
        question: "The image has 2 GB. Which change helps most?",
        name: "docker history rides",
        file: "term",
        code: "1.0 GB   FROM python:3.11\n0.7 GB   COPY . .                 # data/ and .git/ are in it\n0.3 GB   RUN pip install -r requirements.txt",
        hint: "Look at the two biggest numbers. Both can almost disappear.",
        concept: ["Big images", "Slim base first, then .dockerignore. That is most of it."],
        opts: [
          [
            "<code>python:3.11-slim</code>, and data/ and .git/ in .dockerignore",
            "This takes away most of the two biggest parts. What is left is about 450 MB."
          ],
          [
            "<code>--no-cache-dir</code> for pip",
            "A good habit, but it saves only a small part of the smallest piece."
          ],
          [
            "Delete data/ with a <code>RUN rm</code> at the end",
            "The files stay in the layer above. The image does not get a single byte smaller."
          ],
          ["Pack the image as a zip", "Then it has to be unpacked again, and it is as big as before."]
        ]
      },

      {
        kind: "line",
        scene: "The app asks for trip 99, which does not exist. It gets a 200.",
        question: "Which line is not honest?",
        log: "GET /trips/99  ->  200 OK",
        name: "main.py",
        code: '@app.get("/trips/{trip_id}")\ndef get_trip(trip_id: int):\n    if trip_id not in TRIPS:\n        return {"error": "not found"}\n    return TRIPS[trip_id]',
        bad: [4],
        hint: "You know this from the FastAPI road: a return always sends 200.",
        why: "It says “not found” in words, and “all good” as a number. <code>raise HTTPException(status_code=404)</code> says it in both.",
        others: { 3: "The check is right. What happens when it is true?", 5: "This is for trips that exist." },
        no: "This line is fine.",
        concept: ["Honest answers", "Not found is 404, not 200."]
      },

      {
        kind: "pick",
        scene: "Something is wrong in production. You must know exactly which code is running.",
        question: "Which name for the image would have helped?",
        mono: 0,
        hint: "Git gives every state of the code a name that never changes.",
        concept: ["Name images after commits", "Tag the image with the commit, then you always know which code runs."],
        opts: [
          [
            "<code>rides:a1b2c3d</code>, the commit",
            "One look at the name, one <code>git switch --detach a1b2c3d</code>, and you see exactly this code."
          ],
          [
            "<code>rides:latest</code>",
            "latest is only the last one that somebody built. It can be another one tomorrow."
          ],
          ["<code>rides:final-v2-new</code>", "And what comes after new? This name does not lead to any code."],
          ["<code>rides:friday</code>", "Friday comes back every week."]
        ]
      },

      {
        kind: "docker",
        scene: "The last job: this file goes online.",
        question: "Put the whole Dockerfile together yourself",
        concept: ["The whole order", "Slim base, folder, user, list, pip, code, switch the user, start."],
        limit: 10,
        want: { maxMB: 400, noSecret: true, nonRoot: true },
        how: "Under 400 MB, no secrets, not as root, second build under 10 seconds.",
        hint: "Say it as a story: a small base, a folder, a user. The list, pip, the code. Switch, start.",
        blocks: [
          "COPY . .",
          CMD,
          "FROM python:3.11",
          "USER app",
          PIP,
          "WORKDIR /app",
          "COPY .env .",
          "FROM python:3.11-slim",
          "RUN useradd -m app",
          "COPY requirements.txt ."
        ],
        solution: [
          "FROM python:3.11-slim",
          "WORKDIR /app",
          "RUN useradd -m app",
          "COPY requirements.txt .",
          PIP,
          "COPY . .",
          "USER app",
          CMD
        ],
        why: "From one function to an app that runs on every machine. That was the whole road. Now do it once with your own project."
      }
    ],
    take: {
      title: "The Dockerfile of the whole road",
      text: "Small, without secrets, not as root, and fast to build again. Put .env, .git/, .venv/ and data/ into .dockerignore.",
      file: "Dockerfile",
      content: `FROM python:3.11-slim\nWORKDIR /app\nRUN useradd -m app\nCOPY requirements.txt .\n${PIP}\nCOPY . .\nUSER app\n${CMD}\n`
    }
  });
})();
