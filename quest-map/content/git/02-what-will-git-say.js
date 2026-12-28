(function () {
  Quest.addGame({
    id: "git-2",
    topic: "git",
    type: "predict",
    name: "What will git say?",
    goal: "Git does exactly what you tell it, not what you mean. Say what happens before you press Enter.",
    story: {
      who: "karim",
      says: "But I added it! Why is it not in the commit?",
      text: "Git does exactly what you tell it, not what you mean. Karim learns that the hard way today. Say what git will do before you press Enter, and it never surprises you again."
    },
    refresher: [
      [
        "Git knows a file, or it does not",
        "Before the first git add, a file is a stranger to git. git status shows you which is which."
      ],
      ["git add takes a photo", "It packs the file as it is at this moment."],
      [
        ".gitignore",
        "Files that git should not look at. It works only for files that git does not know yet.",
        "*.log     # all files that end in .log\ntmp/      # everything in this folder",
        ".gitignore"
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "notes.md is new. Git has never seen it before.",
        question: "What does git status call notes.md?",
        file: "term",
        name: "Terminal",
        code: '$ echo "ideas" > notes.md\n$ git status',
        out: "Untracked files:\n        notes.md",
        outName: "Git says",
        hint: "Git has never seen this file before. Nobody told git to watch it.",
        concept: ["Untracked", "A new file is untracked until the first git add."],
        opts: [
          ["Untracked", "Git sees the file, but does not follow it. That starts with <code>git add</code>."],
          ["Modified", "Modified means: git knows the file, and it is different now. Git does not know this one."],
          ["Staged", "Nobody packed it into the box yet."],
          ["Nothing, git does not see it", "Git does see it, and tells you. Only ignored files are not shown."]
        ]
      },

      {
        kind: "multi",
        scene: "The .gitignore of your project has two lines.",
        question: "Which files does git leave out?",
        name: ".gitignore",
        file: ".gitignore",
        code: "*.csv\ndata/",
        hint: "A star stands for any name. A slash at the end means: this folder, with everything in it.",
        concept: [".gitignore rules", "*.csv: all files that end so, in every folder. data/: the whole folder."],
        why: "<code>*.csv</code> works in every folder. <code>data/</code> hides everything inside, whatever the type.",
        mono: 1,
        opts: [
          ["rides.csv", true, "Ends with .csv."],
          ["notebooks/old.csv", true, "The rule works in every folder, not only at the top."],
          ["data/readme.md", true, "Everything in data/ is hidden, also text files."],
          ["data.py", false, "This is a file named data, not the folder <code>data/</code>."],
          ["rides.csv.md", false, "It ends with .md. The rule wants .csv at the very end."]
        ]
      },

      {
        kind: "pick",
        scene: "You edit speed.py, add it, and edit it once more. Then you commit.",
        question: "What is in the commit?",
        file: "term",
        name: "Terminal",
        code: '# first edit in speed.py\n$ git add speed.py\n# second edit in speed.py\n$ git commit -m "Fix speed"',
        out: "Changes not staged for commit:\n        modified:   speed.py",
        outName: "git status afterwards",
        mark: "$ git add speed.py",
        hint: "git add takes a photo of the file at that moment.",
        concept: ["add takes a photo", "git add stores the file as it is now. Later edits need another git add."],
        opts: [
          [
            "Only the first edit",
            "<code>git add</code> takes a photo. What you change afterwards is not in the photo."
          ],
          ["Both edits", "The second edit came after the photo. Git shows it as “not staged”."],
          ["Only the second edit", "The second edit was never added. The first one was."],
          ["Nothing, git shows an error", "There is something in the box, so git makes the commit without a word."]
        ]
      },

      {
        kind: "type",
        scene:
          ".env holds your keys. It was committed last week. Now it stands in .gitignore, but git still follows it.",
        question: "Write the command: git forgets .env, and the file stays on your laptop",
        label: "$",
        ph: "git …",
        answer: ["git rm --cached .env", "git rm --cached ./.env", "git rm .env --cached"],
        near: [
          ["^git rm \\.env$", "This deletes the file from your laptop as well. One option keeps it there."],
          ["restore|reset", "This takes it out of the next commit, but git goes on following the file."],
          ["^rm ", "This deletes the file and tells git nothing."],
          ["ignore", "It is already in .gitignore. The rule works only for files that git does not know yet."]
        ],
        no: "It is <code>git rm</code> with an option that means: only in git’s memory.",
        hint: "The option is called --cached.",
        out: "rm '.env'",
        outName: "Git says",
        why: "<code>.gitignore</code> works only for files that git does not follow yet. And change the key, because it stays in the old commits.",
        concept: [
          "Ignoring too late",
          ".gitignore works only for files that git does not follow yet. Use git rm --cached to stop following one."
        ]
      }
    ]
  });
})();
