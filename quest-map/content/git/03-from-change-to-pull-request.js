(function () {
  Quest.addGame({
    id: "git-3",
    topic: "git",
    type: "build",
    name: "From change to pull request",
    goal: "This is how work gets into a team project, every day, in every company. Build the way once, slowly.",
    story: {
      who: "salma",
      says: "Nobody writes to main. Not even the boss.",
      text: "main is the version that customers use. So every change takes the same road: a branch, a commit, a push, and a pull request that somebody reads. You will do this every working day."
    },
    refresher: [
      [
        "A branch is your own line",
        "You can try things there, and main stays as it is.",
        "git switch main      # go to a branch\ngit switch -c idea   # make a new one and go",
        "term"
      ],
      ["Start from the newest main", "Get what the others did before you begin. Then you build on the right thing."],
      [
        "The message is for later",
        "Somebody reads it in half a year, without you beside them. Say what the change does."
      ]
    ],
    steps: [
      {
        kind: "type",
        scene: "You want to repair speed.py without touching main.",
        question: "Write one command: make the branch fix-speed and go to it",
        label: "$",
        ph: "git …",
        answer: ["git switch -c fix-speed", "git checkout -b fix-speed", "git switch --create fix-speed"],
        near: [
          [
            "^git branch fix-speed$",
            "This makes the branch, but you stay where you are. The next commit would land on the old branch."
          ],
          [
            "^git (switch|checkout) fix-speed$",
            "This goes to a branch that already exists. It is new, so git needs one more letter: <b>c</b> for create."
          ],
          [
            "^git (switch -c|checkout -b) (?!fix-speed$)",
            "The command is right. Check the name: <code>fix-speed</code>."
          ]
        ],
        no: "It starts with <code>git switch</code>, then a small option that means create, then the name.",
        hint: "git switch goes to a branch. With -c it creates the branch first.",
        why: "<code>-c</code> means create. The older way, <code>git checkout -b</code>, does the same. Now main stays clean while you work.",
        concept: ["Branches", "git switch -c name makes a branch and goes to it."]
      },

      {
        kind: "order",
        scene: "Your main is two days old. At the end your repair is on GitHub, in its own branch.",
        question: "Put the whole way in order",
        file: "term",
        name: "Terminal",
        hint: "Begin with a fresh main. Only then branch off.",
        concept: ["The way to a pull request", "Update main, branch, change, add, commit, push."],
        why: "Now GitHub shows a button: Compare & pull request. The team can look at it before it gets into main.",
        parts: [
          ["$ git switch main", "Start from the shared branch.", ""],
          [
            "$ git pull",
            "Get what the others did since yesterday.",
            "You are still on yesterday’s branch. Go to the right place first."
          ],
          [
            "$ git switch -c fix-speed",
            "A branch of your own, from the newest main.",
            "Is your main fresh? If you branch from an old one, you will fight with conflicts later."
          ],
          [
            "# edit speed.py, run the tests",
            "Now do the work, and check it.",
            "Not on main! Make a place for this work first."
          ],
          [
            "$ git add speed.py",
            "Pack only the file that belongs to this change.",
            "Nothing is changed yet, so there is nothing to add."
          ],
          [
            '$ git commit -m "Fix speed for short trips"',
            "One change, one commit, one clear sentence.",
            "The box is empty. What should be in this commit?"
          ],
          [
            "$ git push -u origin fix-speed",
            "<code>-u</code> remembers the connection. Next time <code>git push</code> is enough.",
            "There is no new commit yet. Push would send nothing."
          ]
        ]
      },

      {
        kind: "pick",
        scene: "In half a year somebody looks for this change and reads only the messages.",
        question: "Which message helps?",
        mono: 0,
        hint: "Finish this sentence: “This commit will …”",
        concept: ["Commit messages", "Say what changes and why, in one short line."],
        opts: [
          [
            "<code>Refuse trips with 0 minutes</code>",
            "You know what it does without opening it. It completes the sentence “This commit will …”"
          ],
          ["<code>update</code>", "Every commit is an update. Which one?"],
          [
            "<code>fixed the bug Salma told me about</code>",
            "In half a year nobody knows which bug that was. Name the bug."
          ],
          ["<code>changes in speed.py</code>", "Git already shows which file. Say <b>what</b> changed, not where."]
        ]
      },

      {
        kind: "type",
        scene: "You changed five files, but only src/speed.py belongs to this repair.",
        question: "Write the command that packs only this file",
        label: "$",
        ph: "git …",
        answer: ["git add src/speed.py", "git add ./src/speed.py"],
        near: [
          [
            "^git add (\\.|-A|--all|\\*)$",
            "This packs all five files. The review gets long, and nobody knows what belongs to the fix."
          ],
          ["^git add speed\\.py$", "Almost. The file is in the folder <code>src</code>, so say so."],
          ["^git add src/?$", "This packs everything in <code>src</code>. Name the one file."],
          ["^git commit", "First pack the box, then close it."]
        ],
        no: "<code>git add</code>, then the path to the file.",
        hint: "Name the file with its folder.",
        why: "Small commits are easy to read and easy to undo. <code>git add .</code> is fast, but it is how keys and big files get in.",
        concept: ["Add on purpose", "Name the files that belong to this change."]
      }
    ]
  });
})();
