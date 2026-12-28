(function () {
  Quest.addGame({
    id: "docker-4",
    topic: "docker",
    type: "connect",
    name: "Flags and files",
    goal: "A container is a closed box. Flags open small doors into it, and one file decides what gets packed.",
    story: {
      who: "nour",
      says: "Your container runs. I still can’t reach it!",
      text: "A container is a closed box, and that is good. With flags you open small doors into it: for the browser, for settings, for files. And one small file decides what gets packed at all."
    },
    refresher: [
      [
        "Flags stand before the name",
        "What stands after the name of the image goes to the app, not to Docker.",
        "docker run -d shop",
        "term"
      ],
      [
        "Outside first, inside second",
        "The left number belongs to the server, the right one to the container.",
        "-p 5000:3000",
        "term"
      ],
      [
        ".dockerignore",
        "What stands in this file never gets into the image. It works much like .gitignore.",
        "notes/\n*.log",
        ".gitignore"
      ]
    ],
    steps: [
      {
        kind: "match",
        scene: "You start the app with docker run. Every flag has one job.",
        question: "What does each flag do?",
        mono: 0,
        concept: ["Flags of docker run", "-p port, -d background, -e setting, -v folder that stays."],
        pairs: [
          [
            "-p 8000:8000",
            "Lets my browser reach the app",
            "p is for port.",
            "Connects a port of your laptop with a port in the container."
          ],
          [
            "-d",
            "Runs in the background, my terminal is free",
            "d is for detached.",
            "It runs on its own, and you see its output with <code>docker logs</code>."
          ],
          [
            "-e MODEL=v2",
            "Gives the app a setting",
            "e is for environment.",
            'Your app reads it with <code>os.environ["MODEL"]</code>.'
          ],
          [
            "-v rides-data:/data",
            "Keeps files, even when the container is gone",
            "v is for volume.",
            "A volume lives outside of the container."
          ]
        ]
      },

      {
        kind: "type",
        scene: "The app listens at 8000 inside the container. Customers come to port 80 of the server.",
        question: "Write the flag that connects the two",
        label: "docker run … rides",
        ph: "-p …",
        answer: ["-p 80:8000", "-p80:8000", "--publish 80:8000"],
        near: [
          ["8000:80$", "The other way round. First comes <b>outside</b>, then inside."],
          ["^80:8000$", "The numbers are right. Put the letter of the flag in front."],
          ["^-p 8000(:8000)?$", "This opens port 8000 outside. The visitors come to port 80."],
          ["^-p 80(:80)?$", "Inside, nobody listens on 80. The app listens on 8000."],
          ["^-P", "The big P lets Docker choose any port. You want port 80."]
        ],
        no: "It is <code>-p</code>, then outside, a colon, and inside.",
        hint: "Outside comes first, inside second.",
        why: "Outside first, inside second: <code>-p outside:inside</code>. Most port problems are these two numbers in the wrong order.",
        concept: ["Ports", "-p outside:inside"]
      },

      {
        kind: "sort",
        scene: "COPY . . takes the whole folder, also what nobody needs.",
        question: "Does this belong in the image, or in .dockerignore?",
        bins: ["Goes into the image", "Goes into .dockerignore"],
        hint: "Does the running app need it? Is it secret? Can it be made again?",
        concept: [".dockerignore", "Keep secrets, .git, .venv and big data out of the image."],
        items: [
          ["main.py", 0, "Without it there is no app."],
          [".git/", 1, "The whole history. The running app never needs it."],
          [".env", 1, "Whoever has the image can read it. Give secrets when you start the container."],
          ["requirements.txt", 0, "pip needs it in the image."],
          [".venv/", 1, "Your own environment, made for your laptop. The image installs its own packages."],
          ["__pycache__/", 1, "Python makes it again by itself."]
        ]
      },

      {
        kind: "pick",
        scene: "The app runs, but something is wrong. You want to read what it wrote.",
        question: "Which command shows it?",
        mono: 0,
        hint: "You want its diary.",
        concept: ["Looking into Docker", "ps: what runs. logs: what it says. exec: go inside. images: what is stored."],
        opts: [
          ["<code>docker logs app</code>", "The first place to look when something is wrong."],
          ["<code>docker ps</code>", "This shows <b>that</b> it runs, not what it says."],
          [
            "<code>docker exec -it app sh</code>",
            "This opens a terminal inside. Good for a second look, when the log is not enough."
          ],
          ["<code>docker images</code>", "This lists what is stored, not what runs."]
        ]
      }
    ]
  });
})();
