(function () {
  const { CMD } = Quest.shared.docker;

  Quest.addGame({
    id: "docker-5",
    topic: "docker",
    type: "fix",
    name: "It will not run",
    goal: "“But the build was green!” Building and running are two things. Read the signs, and find the cause.",
    story: {
      who: "karim",
      says: "But the build was green!",
      text: "Building and running are two different things. A green build only says that the box is packed. Whether the app inside works, you see when you open the lid."
    },
    refresher: [
      [
        "Look before you guess",
        "First see which containers exist, also the ones that stopped.",
        "docker ps -a",
        "term"
      ],
      ["It lives as long as its command", "When the command behind CMD ends, the container ends too."],
      ["One port, one owner", "Two programs cannot use the same port of a computer at the same time."]
    ],
    steps: [
      {
        kind: "pick",
        scene: "The build is green, but the container stops at once.",
        question: "What is missing in the Dockerfile?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: `FROM python:3.11-slim\nWORKDIR /app\nCOPY . .\n${CMD}`,
        hint: "The log below says that a command was not found. Who would have brought it?",
        concept: ["Installed where?", "Packages on your laptop are not in the image. RUN pip install puts them in."],
        opts: [
          [
            "The step that installs the packages",
            'The log says: <code>exec: "uvicorn": executable file not found</code>. The base has Python, but none of your packages.'
          ],
          ["The step that copies the code", "<code>COPY . .</code> does that."],
          [
            "The flag -p",
            "Without <code>-p</code> it would run, but nobody could reach it. This one does not even start."
          ],
          ["The version of Python", "It is there: 3.11."]
        ],
        out: 'docker: Error response from daemon:\nexec: "uvicorn": executable file not found in $PATH',
        outName: "docker run rides"
      },

      {
        kind: "line",
        scene: "It runs, and the port is open. Still the browser gets no answer.",
        question: "Which line is the reason?",
        log: "$ docker ps\nUp 2 minutes   0.0.0.0:8000->8000/tcp   app\n$ curl localhost:8000/health\ncurl: (52) Empty reply from server",
        name: "Dockerfile",
        file: "Dockerfile",
        code: `FROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000"]`,
        bad: [6],
        hint: "The app listens, but to whom? Look for an address that means “only me”.",
        why: "<code>127.0.0.1</code> means: only from inside this container. Use <code>0.0.0.0</code>, and it listens to visitors from outside.",
        others: {
          4: "The packages are there, otherwise it would not run.",
          5: "The code is there, otherwise it would not run."
        },
        no: "This line has done its job: the app runs.",
        concept: ["0.0.0.0", "In a container the app must listen on 0.0.0.0, not on 127.0.0.1."]
      },

      {
        kind: "pick",
        scene: "There is no error at all. But the container stops after one second.",
        question: "Why does it stop?",
        file: "term",
        name: "Terminal",
        code: '$ cat Dockerfile\nFROM python:3.11-slim\nCMD ["python"]\n\n$ docker run -d --name app rides\n$ docker ps -a\nExited (0) 1 second ago   app',
        mark: "Exited (0)",
        hint: "Exit code 0 means: finished without a problem. What was its job?",
        concept: [
          "A container lives as long as its command",
          "When the CMD ends, the container stops. Exit code 0 is no error."
        ],
        opts: [
          [
            "Its only command was finished",
            "Python started, found nothing to do, and ended. Code 0 means all is well. A container lives exactly as long as its command."
          ],
          ["Docker stops containers that nobody uses", "Docker never does that. A server can wait for weeks."],
          ["There was too little memory", "Then the code would be 137, not 0."],
          ["The port is missing", "A missing port does not stop anything."]
        ]
      },

      {
        kind: "type",
        scene: "The container with the name app stopped with an error.",
        question: "Write the command that shows what it wrote",
        label: "$",
        ph: "docker …",
        answer: ["docker logs app", "docker container logs app"],
        near: [
          ["^docker log app$", "Almost: it is <code>logs</code>, with an s."],
          ["^docker logs$", "Of which container? Give its name."],
          ["^docker logs rides$", "rides is the image. The container is called app."],
          ["^docker exec", "You can only go into a container that is running. This one stopped."],
          ["^docker (ps|inspect)", "This shows that it stopped, but not what the app wrote."]
        ],
        no: "<code>docker</code>, the word for a diary, and the name of the container.",
        hint: "It works for stopped containers too, as long as they are not removed.",
        out: "Traceback (most recent call last):\nModuleNotFoundError: No module named 'joblib'",
        outName: "The log",
        why: "The logs stay until you remove the container. And now you know what to do: read the last line, as in the Python game. joblib is missing in requirements.txt.",
        concept: ["docker logs", "Works for stopped containers too. Read the last line first."]
      },

      {
        kind: "pick",
        scene: "You start the same app a second time, and Docker says this.",
        question: "What is in the way?",
        file: "term",
        name: "Terminal",
        code: "$ docker run -d -p 8000:8000 rides\ndocker: Error response from daemon: Bind for 0.0.0.0:8000 failed:\nport is already allocated",
        mark: "port is already allocated",
        hint: "Who could be using port 8000 on your laptop?",
        concept: ["Port in use", "One port, one program. Stop the old container, or choose another port outside."],
        opts: [
          [
            "The first container still uses port 8000",
            "Stop it with <code>docker stop</code>, or open the new one on another port: <code>-p 8001:8000</code>."
          ],
          ["The image is broken", "The same image runs right now. Only the door is taken."],
          ["Port 8000 is not allowed", "It is allowed. But only one program can have it at a time."],
          ["The app listens on 127.0.0.1", "Then it would start, and only not answer."]
        ]
      }
    ]
  });
})();
