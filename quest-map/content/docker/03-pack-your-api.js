(function () {
  const { PIP, CMD, GOOD } = Quest.shared.docker;

  Quest.addGame({
    id: "docker-3",
    topic: "docker",
    type: "build",
    name: "Pack your API",
    goal: "Build the Dockerfile from blocks, build it, and run it. Then Karim changes one line, and it has to be ready again in 10 seconds.",
    story: {
      who: "boss",
      says: "The server is ready. Where is your box?",
      text: "Today you pack the API for real. You write the Dockerfile, build it, and run it. Then Karim changes one line, and everything has to be ready again in 10 seconds."
    },
    refresher: [
      [
        "The words of a Dockerfile",
        "FROM chooses the base. COPY brings files in. RUN does something while building. CMD starts the app."
      ],
      ["The order saves time", "What changes often comes late. Then the steps before it can stay as they are."],
      ["0.0.0.0 means everybody", "An app that listens to 127.0.0.1 hears only its own container."]
    ],
    steps: [
      {
        kind: "fill",
        scene: "A Dockerfile is a recipe. Every line starts with a word that says what to do.",
        question: "Which word belongs in each gap?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: '▢ python:3.11-slim\nWORKDIR /app\n▢ requirements.txt .\n▢ pip install -r requirements.txt\nCOPY . .\n▢ ["uvicorn", "main:app", "--host", "0.0.0.0"]',
        hint: "Start from something, bring a file in, do something now, do something later.",
        concept: ["Instructions", "FROM: base. COPY: files in. RUN: do it now. CMD: do it at the start."],
        holes: [
          [
            ["FROM", "Every Dockerfile begins with a base."],
            ["IMPORT", "That is Python. Docker says where you start <b>from</b>."],
            ["USE", "Docker does not know this word."]
          ],
          [
            ["COPY", "Brings the list of packages in. The dot means: into the folder we are in, /app."],
            ["RUN", "RUN starts a command. This is a file you want to bring in."],
            ["WORKDIR", "This goes to a folder. You have done that one line above."]
          ],
          [
            ["RUN", "Runs now, while the image is built. The packages stay in it."],
            ["CMD", "Then pip would run at every start instead of your app. Installing belongs to the build."],
            ["COPY", "pip is a command, not a file."]
          ],
          [
            ["CMD", "Runs when the container starts. There is only one: the last one counts."],
            ["RUN", "Then the server would start while building, and the build would never end."],
            ["START", "Docker does not know this word."]
          ]
        ]
      },

      {
        kind: "docker",
        scene: "You have all the blocks, but not their order.",
        question: "Build it, run it, and make the second build faster than 10 seconds",
        concept: ["Order of the blocks", "requirements.txt first, then pip, then the rest of the code."],
        limit: 10,
        hint: "Start with the base and the folder. Then think: what does pip need before it can work?",
        blocks: ["FROM python:3.11-slim", "WORKDIR /app", "COPY requirements.txt .", PIP, "COPY . .", CMD],
        solution: ["FROM python:3.11-slim", "WORKDIR /app", "COPY requirements.txt .", PIP, "COPY . .", CMD],
        why: "The list of packages goes in first, pip works once, and your code comes last. Now a change costs less than a second instead of 41."
      }
    ],
    take: {
      title: "Keep your Dockerfile",
      text: "Put it beside main.py and requirements.txt. Then run: docker build -t rides . and docker run -p 8000:8000 rides",
      file: "Dockerfile",
      content: GOOD + "\n"
    }
  });
})();
