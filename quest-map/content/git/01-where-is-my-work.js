(function () {
  Quest.addGame({
    id: "git-1",
    topic: "git",
    type: "connect",
    name: "Where is my work?",
    goal: "Your work lives in four places on its way to your team. Know the places, and the commands explain themselves.",
    story: {
      who: "salma",
      says: "Your function lives only on your laptop? And if it falls?",
      text: "minutes() works, but nobody else has it. Git remembers every version, and GitHub keeps a copy for the team. First you need to know where your work is at any moment."
    },
    refresher: [
      [
        "A commit is a saved moment",
        "It keeps your files as they are, with a message and a short name such as a1b2c3d."
      ],
      [
        "Saving has two steps",
        "First you choose what goes in. Then you save it with a message.",
        'git add notes.md\ngit commit -m "Add notes"',
        "term"
      ],
      ["Most of git needs no internet", "The history is on your laptop. Only a few commands talk to GitHub."]
    ],
    steps: [
      {
        kind: "match",
        scene: "Your file passes four places on its way to the team.",
        question: "Which place is which?",
        concept: ["Four places", "Working folder, staging area, your repo, GitHub. Each command moves work one step."],
        pairs: [
          [
            "Working folder",
            "The files that you edit right now",
            "It is what you see in your editor.",
            "The files as they are at this moment, saved in git or not."
          ],
          [
            "Staging area",
            "What goes into the next commit",
            "Like a box that you pack before you close it.",
            "You pack the box with <code>git add</code>. Only what is in it gets into the commit."
          ],
          [
            "Your repo",
            "The history on your laptop",
            "It holds all commits, but only on one machine.",
            "Every commit is stored here. It works without internet."
          ],
          [
            "GitHub",
            "The copy that your team can see",
            "It is not on your laptop.",
            "The shared copy. Nobody sees your commits before you push."
          ]
        ]
      },

      {
        kind: "order",
        scene: "You repaired speed.py. Your team should get the change through GitHub.",
        question: "What happens first, and what comes next?",
        hint: "It always goes the same way: folder, box, history, team.",
        concept: ["The daily way", "Edit, git add, git commit, git push."],
        parts: [
          ["You edit speed.py and save it", "First there has to be a change.", ""],
          [
            "<code>git add speed.py</code>",
            "Pack the change into the box for the next commit.",
            "There is nothing to add yet. What makes the change?"
          ],
          [
            '<code>git commit -m "Fix speed"</code>',
            "Close the box and write on it what is inside.",
            "The box is still empty. What do you want to commit?"
          ],
          [
            "<code>git push</code>",
            "Send the finished commits to GitHub.",
            "Push sends commits, not loose files. Is there a new commit yet?"
          ]
        ]
      },

      {
        kind: "graph",
        scene: "Every circle is a commit. The label with the arrow shows the branch you are on.",
        question: "Click git commands until your tree looks like the goal",
        tokens: ["git commit", "git switch -c idea", "git switch main"],
        solution: ["git commit", "git switch -c idea", "git commit"],
        hint: "How many points are in the first row, before the second colour begins?",
        why: "A commit adds a point. <code>switch -c</code> only makes a new name, and the next commit grows from there. That is all a branch is.",
        concept: [
          "Commits and branches",
          "A commit is a point in the history. A branch is a name on a point, and it moves with you."
        ]
      },

      {
        kind: "sort",
        scene: "You sit on a train without internet.",
        question: "Does this command work there?",
        bins: ["Works without internet", "Needs internet"],
        hint: "Does the command talk to GitHub, or only to your own laptop?",
        concept: [
          "Offline and online",
          "Only clone, fetch, pull and push talk to GitHub. Everything else happens on your laptop."
        ],
        items: [
          ["git commit", 0, "A commit is stored on your laptop."],
          ["git push", 1, "Push sends your commits to GitHub."],
          ["git log", 0, "The whole history is already on your laptop."],
          ["git pull", 1, "Pull brings new commits from GitHub."],
          ["git switch main", 0, "Your branches are on your laptop."],
          ["git fetch", 1, "Fetch asks GitHub what is new."]
        ]
      },

      {
        kind: "type",
        scene:
          "You come back from lunch and forgot where you stopped. One command lists the files you changed and the files you packed.",
        question: "Which git command is it?",
        label: "$",
        ph: "git …",
        answer: ["git status", "git status -s", "git status --short"],
        out: "Changes to be committed:\n        modified:   speed.py\nChanges not staged for commit:\n        modified:   README.md",
        outName: "Git says",
        near: [
          [
            "^git (diff|log|show)",
            "This one is useful too, but it shows lines or old commits. You want the short overview."
          ],
          ["^status$", "Every git command begins with <code>git</code>."],
          ["^git add", "This changes something. First only look."]
        ],
        no: "<code>git</code>, then the word for: how are things?",
        hint: "It is the word people use for “how are things right now”.",
        why: "It changes nothing, so use it all day. Its friends: <code>git diff</code> shows the lines, <code>git log</code> shows the history.",
        concept: ["Commands that only look", "git status, git diff and git log change nothing. Use them all the time."]
      }
    ]
  });
})();
