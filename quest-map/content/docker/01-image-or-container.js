(function () {
  Quest.addGame({
    id: "docker-1",
    topic: "docker",
    type: "connect",
    name: "Image or container?",
    goal: "Four words that everybody mixes up. Get them straight, and Docker is only half as strange.",
    story: {
      who: "salma",
      says: "It runs on your laptop. But the server has no Python!",
      text: "Your API works only where everything is installed. Docker packs Python, the packages and your code into one box that runs anywhere. First, get four words straight that everybody mixes up."
    },
    refresher: [
      [
        "Why Docker?",
        "The same box runs on your laptop, on Karim’s and on the server. Nobody installs anything by hand."
      ],
      [
        "First build, then run",
        "Building makes the box once. Running starts it, as often as you like.",
        "docker build -t name .\ndocker run name",
        "term"
      ],
      [
        "A container is closed",
        "Nothing gets in from outside, unless you open a port.",
        "docker run -p outside:inside name",
        "term"
      ]
    ],
    steps: [
      {
        kind: "match",
        scene: "Docker works a little like a kitchen that sells packed food.",
        question: "Which word means what?",
        concept: [
          "Four words",
          "Dockerfile: recipe. Image: the packed result. Container: a running copy. Registry: the shop."
        ],
        pairs: [
          [
            "Dockerfile",
            "The recipe, a text file with steps",
            "You can open it in an editor.",
            "The recipe. You write it, and git keeps it."
          ],
          [
            "Image",
            "The packed meal, finished and closed",
            "It comes out when you follow the recipe.",
            "Packed and closed: Python, packages and code. It never changes."
          ],
          [
            "Container",
            "One plate of it, being eaten right now",
            "It is the only one of the four that is running.",
            "A running copy of the image. You can start ten from the same image."
          ],
          [
            "Registry",
            "The shop where others get the meal",
            "Images are kept there for everybody.",
            "Docker Hub is one. You push images there, others pull them."
          ]
        ]
      },

      {
        kind: "sort",
        scene: "Some lines work while the image is built, others when a container starts.",
        question: "When does this one work?",
        bins: ["docker build", "docker run"],
        hint: "Building happens once. Starting happens every time.",
        concept: ["RUN and CMD", "RUN works while building. CMD works when the container starts."],
        items: [
          ["RUN pip install fastapi", 0, "Installed once, while building. Every container has it already."],
          ['CMD ["uvicorn", "main:app"]', 1, "CMD is only a note in the image: do this when you start."],
          ["COPY . .", 0, "Files go in while building. What you change later is not in the image."],
          ["-p 8000:8000", 1, "A port is opened when the container starts."],
          ["-e MODEL=v2", 1, "A value you give to this one container, when it starts."]
        ]
      },

      {
        kind: "order",
        scene: "You start with a Dockerfile. At the end, nothing is left running.",
        question: "Put the commands in order",
        hint: "You cannot run what is not built, and you cannot remove what is still running.",
        concept: ["The life of a container", "build, run, stop, rm."],
        parts: [
          [
            "<code>docker build -t rides .</code>",
            "Make the image from the Dockerfile in this folder. Its name is rides.",
            ""
          ],
          [
            "<code>docker run -d --name app rides</code>",
            "Start a container from the image.",
            "There is no image called rides yet."
          ],
          [
            "<code>docker logs app</code>",
            "Look whether it started well.",
            "Nothing is running that could write a log."
          ],
          [
            "<code>docker stop app</code>",
            "Stop it politely.",
            "It has to run before you can stop it. And have you looked at its log?"
          ],
          [
            "<code>docker rm app</code>",
            "Clean up. The image stays, you can start a new one at any time.",
            "Docker does not remove a container that is still running."
          ]
        ]
      },

      {
        kind: "live",
        scene: "The app listens at 8000 inside the container. The browser knocks at 8080 outside.",
        question: "Open the door, so that the browser reaches the app",
        name: "Terminal",
        code: "docker run -p ▢:▢ rides",
        tokens: ["8000", "8080"],
        hint: "Read the number under the browser, and the number in the app. The first door is outside.",
        why: "Outside first, inside second. The browser knocks at 8080, Docker passes it on to 8000, and there the app listens.",
        concept: ["Ports", "-p outside:inside"],
        slots: [
          ["8080", { 8000: "Outside only door 8000 is open now, but the browser knocks at 8080." }],
          ["8000", { 8080: "It gets in, but knocks at 8080. The app listens at 8000." }]
        ],
        stage: { type: "ports", asks: "8080", app: "8000", lineP: 0, read: (v) => [v[0] || "?", v[1] || "?", ""] }
      },

      {
        kind: "pick",
        scene: "The app is a success. One hundred copies of it should run at the same time.",
        question: "What do you need for that?",
        hint: "Can you eat the same recipe twice?",
        concept: ["One image, many containers", "Build once, start as often as you like."],
        opts: [
          [
            "One image, and as many containers as needed",
            "Build once. Each container is a copy that runs on its own, and it starts in about a second."
          ],
          [
            "One hundred images",
            "All of them would be the same. The image is the packed meal, and it can be served again and again."
          ],
          ["One hundred Dockerfiles", "One recipe is enough. Otherwise you repair the same mistake a hundred times."]
        ]
      }
    ]
  });
})();
