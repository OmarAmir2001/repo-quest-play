(function () {
  Quest.addGame({
    id: "git-tree",
    topic: "git",
    type: "build",
    name: "Grow the tree",
    goal: "The git commands get easy once you see what they do. Click, watch the tree grow, and reach the goal.",
    story: {
      who: "salma",
      says: "Show me on the whiteboard what this command does.",
      text: "Commands are hard to remember when you only type them. Here you see them: every click changes the tree. After ten minutes you see this picture in your head whenever you type git."
    },
    refresher: [
      [
        "How to read the tree",
        "A circle is a commit, and time runs from left to right. A label shows where a branch stands. The arrow shows where you are."
      ],
      ["switch moves only you", "The tree does not grow. But the next commit grows from the place where you stand."],
      ["merge and revert add a circle", "merge joins two lines. revert takes back what an old commit did."]
    ],
    steps: [
      {
        kind: "graph",
        scene: "Two ideas should grow at the same time and not disturb each other.",
        question: "Grow the tree: each idea on its own branch",
        tokens: ["git commit", "git switch -c tip", "git switch -c price", "git switch main"],
        solution: ["git switch -c tip", "git commit", "git switch main", "git switch -c price", "git commit"],
        hint: "Both branches start from the same point. Where do you have to stand before you make the second one?",
        why: "A new branch starts where you stand. Without going back to main, the second idea would grow on top of the first.",
        concept: ["Where a branch starts", "switch -c starts from the commit you are on. Go to main first."]
      },

      {
        kind: "type",
        scene: "The arrow stands at the branch tip.",
        question: "Write the command that brings you back to main",
        label: "$",
        ph: "git …",
        answer: ["git switch main", "git checkout main"],
        near: [
          ["-c", "<code>-c</code> creates a new branch. main exists already."],
          ["^git main$", "Between them is a word for: change to."],
          ["^git merge", "This brings work together. You only want to change the place."]
        ],
        no: "<code>git</code>, then the word for changing place, then the name.",
        hint: "The same word as for making a branch, only without the option.",
        why: "Your folder changes with it: you see the files as they are in main.",
        concept: ["switch", "git switch name goes to a branch that exists."]
      },

      {
        kind: "graph",
        scene: "The branch tip is finished. Meanwhile main has moved on as well.",
        question: "Bring tip into main",
        before: ["git switch -c tip", "git commit"],
        tokens: ["git commit", "git switch main", "git switch tip", "git merge tip", "git merge main"],
        solution: ["git switch main", "git commit", "git merge tip"],
        hint: "Which branch has two lines going in? Stand there when you merge.",
        why: "You stand on main and pull tip in. The other way round, tip would get the work of main, and main would know nothing.",
        concept: ["Merge", "Stand on the branch that should get the work, then merge the other one."]
      },

      {
        kind: "pick",
        scene: "You merged the wrong branch, and it is already pushed.",
        question: "How do you take it back for everybody?",
        mono: 0,
        hint: "The others already have this point. You cannot take it out of their history.",
        concept: ["Shared history", "Never change commits that others already have. Add a revert."],
        opts: [
          [
            "<code>git revert</code>: a new point that does the opposite",
            "The history only grows. Everybody gets the repair with a normal pull."
          ],
          [
            "<code>git reset --hard</code>: remove the point",
            "On your laptop it is gone, on all others it is still there. The next pull brings it back, or a big mess."
          ],
          ["Delete main and make a new one", "All branches of your team hang on it."]
        ]
      }
    ]
  });
})();
