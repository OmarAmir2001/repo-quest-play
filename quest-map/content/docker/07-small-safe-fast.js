(function () {
  const { PIP, CMD } = Quest.shared.docker;

  Quest.addGame({
    id: "docker-6",
    topic: "docker",
    type: "build",
    name: "Small, safe, fast",
    goal: "The security team looks at your image. It must be under 400 MB, hold no secrets, and not run as root. And still build fast.",
    story: {
      who: "boss",
      says: "The security team said no.",
      text: "The image is too big, it runs as root, and there was a key inside. Three good reasons to build it again. And it still has to be fast when somebody changes one line."
    },
    refresher: [
      ["slim is smaller", "It holds only what Python needs. That is faster to send, and there is less to attack."],
      [
        "Not as root",
        "If somebody breaks into the app, he should not own the whole container.",
        "RUN useradd -m shop\nUSER shop",
        "Dockerfile"
      ],
      ["What is inside can be read", "Everybody who gets the image can look into every layer of it."]
    ],
    steps: [
      {
        kind: "docker",
        scene: "You do not need every block. Three of them break a rule of the security team.",
        question: "Build it again, under stricter rules",
        concept: ["A clean image", "Slim base, no secrets inside, an own user, code last."],
        limit: 10,
        want: { maxMB: 400, noSecret: true, nonRoot: true },
        how: "Under 400 MB, no secrets, not as root, and the second build under 10 seconds. You do not need every block.",
        hint: "Take the small base. Make the user while you are still root, and switch to it only after everything is installed.",
        blocks: [
          "FROM python:3.11",
          "FROM python:3.11-slim",
          "WORKDIR /app",
          "RUN useradd -m app",
          "COPY requirements.txt .",
          PIP,
          "COPY . .",
          "COPY .env .",
          "USER app",
          CMD,
          "USER root"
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
        why: "The small base, no keys inside, and a user who may not do much. If somebody breaks in, he finds almost nothing. With <code>.env</code> in <code>.dockerignore</code>, <code>COPY . .</code> cannot bring it in either."
      },

      {
        kind: "order",
        scene: "The first image builds the packages. Only the result goes into a second, small one.",
        question: "Put the two stages in order",
        file: "Dockerfile",
        hint: "The first image does the heavy work and gets a name. The second one takes only the result.",
        concept: ["Two stages", "Build in a big image, copy only the result into a small one."],
        why: "The compilers stay behind in the first image. Nobody ships them, and nobody can misuse them.",
        parts: [
          ["FROM python:3.11 AS build", "The big base has all tools. Its name is build.", ""],
          ["COPY requirements.txt .", "The list of packages.", "Copy it where? There is no base yet."],
          [
            "RUN pip wheel -r requirements.txt -w /wheels",
            "Prepares all packages as ready files, in the folder /wheels.",
            "pip needs the list first."
          ],
          [
            "FROM python:3.11-slim",
            "A second <code>FROM</code>: a new, small, empty image begins.",
            "The first image is not finished. What should the second one take from it?"
          ],
          [
            "COPY --from=build /wheels /wheels",
            "Takes only the result out of the first image.",
            "In which image are we? You want to copy into the small one."
          ],
          [
            "RUN pip install /wheels/*",
            "Installs the ready files. No compiler needed.",
            "Where do the files come from? In the new image there is nothing yet."
          ]
        ]
      },

      {
        kind: "pick",
        scene: "The app still needs its key for the maps.",
        question: "How does the key get to the app?",
        mono: 0,
        hint: "The image goes to many places. The key should not travel with it.",
        concept: ["Secrets at the start", "Give secrets to the container when it starts, never to the image."],
        opts: [
          [
            "<code>docker run --env-file .env rides</code>",
            "The key goes to this one container, and the image stays clean."
          ],
          [
            "<code>ENV API_KEY=…</code> in the Dockerfile",
            "Everybody who gets the image can read it with <code>docker history</code>."
          ],
          [
            "<code>COPY .env .</code>, and delete it in the next step",
            "Each step stays in the image as a layer. The file is still in the one before."
          ],
          ["Write it into main.py", "Then it is in the image <b>and</b> on GitHub."]
        ]
      }
    ]
  });
})();
