(function () {
  const { PIP, CMD, GOOD, CACHE } = Quest.shared.docker;

  Quest.addGame({
    id: "docker-2",
    topic: "docker",
    type: "predict",
    name: "What gets built again?",
    goal: "Karim’s build takes a minute, Salma’s takes a second. The difference is one line. Find out why.",
    story: {
      who: "karim",
      says: "I changed one word, and I wait a minute. Again.",
      text: "Karim’s build takes a minute, and Salma’s takes a second. The packages are the same. The difference is where one line stands. Find out why, and you save hours every month."
    },
    refresher: [
      ["Every line is a layer", "Docker keeps the result of each step and uses it again, if it can."],
      [
        "A chain of steps",
        "Each step stands on the one before it. If one of them is new, everything on top of it is made again."
      ],
      ["COPY looks at the files", "It counts as new only when one of the files it copies has changed."]
    ],
    steps: [
      {
        kind: "line",
        scene: "You change one line in main.py and build again.",
        question: "Which step is the first that runs again?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: GOOD,
        bad: [5],
        hint: "Go from top to bottom. Which step is the first that touches main.py?",
        concept: CACHE,
        why: "Everything above is the same as before, so Docker takes it from the cache. pip does not run again.",
        others: {
          3: "It copies only <code>requirements.txt</code>, and that did not change.",
          4: "pip runs again only if something <b>above</b> it changed. Nothing did.",
          6: "This one is done again too, but it is not the first."
        },
        no: "Nothing changed here, so it comes from the cache."
      },

      {
        kind: "pick",
        scene: "Somebody wrote it shorter. Now one line in main.py changes.",
        question: "Does pip install everything again?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: `FROM python:3.11-slim\nWORKDIR /app\nCOPY . .\n${PIP}\n${CMD}`,
        out: " CACHED [1/4] FROM python:3.11-slim\n CACHED [2/4] WORKDIR /app\n => [3/4] COPY . .                 0.3 s\n => [4/4] RUN pip install          41 s",
        outName: "docker build",
        mark: "COPY . .",
        hint: "COPY . . copies everything, also main.py. What stands below it?",
        concept: CACHE,
        opts: [
          [
            "Yes, every time",
            "<code>COPY . .</code> now stands above pip. One changed letter anywhere, and everything is installed again."
          ],
          [
            "No, the packages did not change",
            "You know that. But Docker looks only at the order: the step above changed, so this one runs again."
          ],
          ["Only the first time", "It happens with every change, all day long."]
        ]
      },

      {
        kind: "line",
        scene: "This time you add a package to requirements.txt.",
        question: "Which step is the first that runs again now?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: GOOD,
        bad: [3],
        hint: "Which step is the first that touches requirements.txt?",
        concept: CACHE,
        why: "This file changed, so this step and <b>all</b> steps below run again, pip too. That is right: there is a new package.",
        others: {
          4: "pip runs again, yes. But one step before it already changed.",
          5: "This one runs again too. But go further up."
        },
        no: "This step does not know requirements.txt."
      },

      {
        kind: "type",
        scene: "You change nothing at all, and you build again.",
        question: "How many of the 6 steps does Docker really run?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: GOOD,
        label: "Number of steps",
        ph: "0 to 6",
        answer: ["0", "zero", "none"],
        near: [
          ["^6$", "Only with <code>--no-cache</code>. Normally Docker keeps the work from last time."],
          ["^[1-5]$", "Which step would have something new? Look for a change."]
        ],
        no: "Docker works only from the first change on. Where is the first change?",
        hint: "Nothing changed. So what is there to do?",
        out: " CACHED [2/6] WORKDIR /app\n CACHED [3/6] COPY requirements.txt .\n CACHED [4/6] RUN pip install\n CACHED [5/6] COPY . .",
        outName: "docker build",
        why: "Every step says CACHED, and it is over in about a second.",
        concept: CACHE
      },

      {
        kind: "multi",
        scene: "Somebody changes requirements.txt in the good Dockerfile.",
        question: "Which steps run again?",
        name: "Dockerfile",
        file: "Dockerfile",
        code: GOOD,
        mono: 1,
        hint: "The first step that changed, and everything that comes after it.",
        concept: CACHE,
        why: "The first changed step and everything below it. So: put things that rarely change at the top.",
        opts: [
          ["COPY requirements.txt .", true, "This is the file that changed."],
          ["RUN pip install …", true, "It comes after the change."],
          ["COPY . .", true, "It comes after the change too, even if your code is the same."],
          ["WORKDIR /app", false, "It stands above the change."],
          ["FROM python:3.11-slim", false, "The base stays the same."]
        ]
      }
    ]
  });
})();
