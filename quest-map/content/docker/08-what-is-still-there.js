(function () {
  Quest.addGame({
    id: "docker-7",
    topic: "docker",
    type: "predict",
    name: "What is still there?",
    goal: "A container is stopped, removed, started again. What survives? People lose real data here, so practise it.",
    story: {
      who: "karim",
      says: "I started it again, and yesterday’s rides are gone.",
      text: "People lose real data here. Some things survive when a container ends, and some do not. Learn the difference now, with invented rides and not with real ones."
    },
    refresher: [
      [
        "Stopped is not removed",
        "docker stop ends the program, and docker start brings it back. docker rm throws the container away."
      ],
      ["The image never changes", "Every new container begins from the same clean image."],
      [
        "A volume lives outside",
        "It belongs to no container. You give it a name and a place.",
        "docker run -v shop-data:/data shop",
        "term"
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "The app writes a file. You stop the container and start the same one again.",
        question: "Is the file still there?",
        file: "term",
        name: "Terminal",
        code: "$ docker run -d --name app rides\n$ docker exec app touch /app/log.txt\n$ docker stop app\n$ docker start app\n$ docker exec app ls /app",
        out: "log.txt\nmain.py\nrequirements.txt",
        outName: "ls shows",
        mark: "$ docker stop app",
        hint: "Stopping is like switching a laptop off.",
        concept: ["stop and rm", "stop keeps the files of a container. rm removes them for ever."],
        opts: [
          ["Yes", "Stopping is like switching off. The container keeps its files."],
          ["No, everything is gone", "That happens with <code>docker rm</code>, not with <code>docker stop</code>."],
          ["Only if the file is small", "The size does not matter."]
        ]
      },

      {
        kind: "type",
        scene: "The image sets MODEL to v1. The start command says something else.",
        question: "What does the last line print?",
        file: "term",
        name: "Terminal",
        code: "$ cat Dockerfile\nFROM python:3.11-slim\nENV MODEL=v1\n\n$ docker run -e MODEL=v2 rides printenv MODEL",
        label: "It prints",
        ph: "v…",
        out: "v2",
        answer: ["v2"],
        near: [
          ["^v1$", "That is the value in the image. But somebody gives another one at the start."],
          ["MODEL", "Only the value is printed, without the name."]
        ],
        no: "There are two values. Which one comes later?",
        hint: "One value was packed in, the other comes at the start.",
        mark: "-e MODEL=v2",
        why: "The value at the start wins. So the same image can run with v1 for the test and v2 for the customers.",
        concept: ["Settings", "ENV in the Dockerfile is the default. -e at the start wins."]
      },

      {
        kind: "pick",
        scene: "Now you remove the container and start a new one from the same image.",
        question: "Is the file still there?",
        file: "term",
        name: "Terminal",
        code: "$ docker rm -f app\n$ docker run -d --name app rides\n$ docker exec app ls /app",
        out: "main.py\nrequirements.txt",
        outName: "ls shows",
        mark: "$ docker rm -f app",
        hint: "The new one starts from the image. Was the file ever in the image?",
        concept: ["Containers forget", "A new container always starts fresh from the image."],
        opts: [
          [
            "No, the new one starts from the image",
            "The file was in the old container, and it is gone with it. The image never changed."
          ],
          ["Yes, they have the same name", "The name is only a label. It is a new container."],
          ["Yes, the image remembers it", "An image never changes. What happens in a container stays in the container."]
        ]
      },

      {
        kind: "multi",
        scene: "The app wrote two files, one of them into a volume. Then you remove the container.",
        question: "What is still there?",
        file: "term",
        name: "Terminal",
        code: "$ docker run -d --name app -v rides-data:/data rides\n$ docker exec app touch /data/log.txt\n$ docker exec app touch /app/notes.txt\n$ docker rm -f app",
        mark: "-v rides-data:/data",
        hint: "What lives outside the container?",
        concept: ["Volumes", "A volume lives outside the container. Databases and models that must stay belong there."],
        why: "The volume lives outside. Start a new container with the same <code>-v</code>, and it finds the file again.",
        opts: [
          ["/data/log.txt", true, "It is in the volume."],
          ["The image rides", true, "Removing a container never touches the image."],
          ["/app/notes.txt", false, "It was only inside the container, and it is gone with it."],
          ["The container’s log", false, "<code>docker logs app</code> works no more. Save logs somewhere else."]
        ]
      },

      {
        kind: "pick",
        scene: "The image has a CMD that starts uvicorn.",
        question: "What does this line do?",
        file: "term",
        name: "Terminal",
        code: "$ docker run rides python --version",
        out: "Python 3.11.x",
        mark: "python --version",
        hint: "What you write behind the name of the image replaces something.",
        concept: ["Replace the CMD", "docker run image command runs this command instead of the CMD."],
        opts: [
          [
            "Prints the Python version and ends. No server",
            "What stands behind the image name replaces the <code>CMD</code>. Good for a quick look."
          ],
          [
            "Starts the server and prints the version",
            "There is only one main command. Yours takes the place of the CMD."
          ],
          ["Shows the Python version of my laptop", "It runs inside the container, with the Python of the image."]
        ]
      }
    ]
  });
})();
