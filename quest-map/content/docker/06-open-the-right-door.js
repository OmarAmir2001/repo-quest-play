(function () {
  Quest.addGame({
    id: "docker-ports",
    topic: "docker",
    type: "fix",
    name: "Open the right door",
    goal: "The container runs, and nobody gets in. Follow one message on its way, and see at which door it stops.",
    story: {
      who: "nour",
      says: "The container runs. My browser says: no answer.",
      text: "A message has to pass two doors: the port of the server, and the app inside the container. Follow it on its way, and see at which door it stops."
    },
    refresher: [
      [
        "Two numbers, two doors",
        "Left is the door of the server. Right is the door of the container.",
        "docker run -p 5000:3000 shop",
        "term"
      ],
      [
        "A door outside is used once",
        "Inside, every container has its own doors. So the same number inside is no problem."
      ],
      ["Who may speak to the app?", "127.0.0.1 means: only myself. 0.0.0.0 means: everybody who gets here."]
    ],
    steps: [
      {
        kind: "live",
        scene: "Customers come to port 80. Your app listens at 8000 inside the container.",
        question: "Connect the two doors",
        name: "Terminal",
        code: "docker run -d -p ▢:▢ rides",
        tokens: ["80", "8000", "8080"],
        hint: "The browser does not know anything about your container. Which number does it use?",
        why: "Outside 80, because browsers use it when nobody says a port. Inside 8000, because your app listens there.",
        concept: ["Ports", "-p outside:inside"],
        slots: [
          [
            "80",
            {
              8000: "Outside, door 8000 is open now. The customers knock at 80.",
              8080: "Outside, door 8080 is open now. The customers knock at 80."
            }
          ],
          [
            "8000",
            {
              80: "It gets in and knocks at 80. In there, nobody listens at 80.",
              8080: "In there, nobody listens at 8080."
            }
          ]
        ],
        stage: { type: "ports", asks: "80", app: "8000", lineP: 0, read: (v) => [v[0] || "?", v[1] || "?", ""] }
      },

      {
        kind: "type",
        scene: "Port 8000 of the server is taken. A second app called other also listens at 8000 inside.",
        question: "Write the flag that opens it at 8001 outside",
        label: "docker run … other",
        ph: "-p …",
        answer: ["-p 8001:8000", "-p8001:8000", "--publish 8001:8000"],
        near: [
          ["8000:8001", "The other way round: outside comes first."],
          ["8001:8001", "Inside, the app still listens at 8000."],
          ["^8001:8000$", "The numbers are right. The letter of the flag is missing."]
        ],
        no: "<code>-p</code>, then outside, a colon, and inside.",
        hint: "Only the number outside has to be free.",
        why: "Inside, every container has its own ports, so two apps can both use 8000. Only outside they must be different.",
        concept: ["Ports", "Inside, every container has its own ports. Outside, each number exists only once."]
      },

      {
        kind: "live",
        scene: "The ports are right, and still nobody gets an answer.",
        question: "To whom must the app listen?",
        name: "Dockerfile and terminal",
        code: 'CMD ["uvicorn", "main:app", "--host", "▢"]\ndocker run -d -p 8000:8000 rides',
        tokens: ["0.0.0.0", "127.0.0.1", "localhost"],
        hint: "Two of the three mean the same: only myself.",
        why: "<code>0.0.0.0</code> means: from everywhere. In a container every visitor comes from outside, also your own browser.",
        concept: ["0.0.0.0", "In a container the app must listen on 0.0.0.0, not on 127.0.0.1."],
        slots: [
          [
            "0.0.0.0",
            {
              "127.0.0.1": "This means: only from inside this container. Even your own browser comes from outside.",
              localhost: "This is only another name for 127.0.0.1: only myself."
            }
          ]
        ],
        stage: {
          type: "ports",
          asks: "8000",
          app: "8000",
          lineP: 1,
          lineH: 0,
          read: (v) => ["8000", "8000", v[0] || "?"]
        }
      },

      {
        kind: "sort",
        scene: "Some mistakes sit in the start command, others in the recipe.",
        question: "Where do you repair this one?",
        plain: 1,
        bins: ["In docker run", "In the Dockerfile"],
        hint: "Is it fixed when you build, or can you choose it at every start?",
        concept: [
          "At the start or in the image",
          "Ports, settings and volumes: docker run. Packages, code and the start command: Dockerfile."
        ],
        items: [
          ["Port 8000 is already used on this server", 0, "Choose another number outside: <code>-p 8001:8000</code>."],
          ["The app listens only to 127.0.0.1", 1, "It stands in the CMD, so change it there and build again."],
          ["The test needs another model", 0, "Give a setting: <code>-e MODEL=v2</code>. The image stays the same."],
          ["A package is missing", 1, "Packages get in while building. Put it into requirements.txt."],
          ["The data is gone after each restart", 0, "Add a volume: <code>-v rides-data:/data</code>."]
        ]
      }
    ]
  });
})();
