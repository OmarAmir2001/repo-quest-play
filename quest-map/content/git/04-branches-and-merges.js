(function () {
  Quest.addGame({
    id: "git-4",
    topic: "git",
    type: "predict",
    name: "Branches and merges",
    goal: "Branches feel dangerous until you can say what happens next. You cannot break anything here, so guess.",
    story: {
      who: "karim",
      says: "I switched the branch, and my file is gone!",
      text: "The file is not gone. It only feels like that for a minute. Branches stop being scary when you can say what happens next. You cannot break anything here, so guess."
    },
    refresher: [
      ["A branch is a name on a commit", "With every new commit, the name moves one step on."],
      ["HEAD is where you are", "It means the commit that you see in your folder right now."],
      ["A merge joins two lines", "Git looks at what changed on both sides since they split, and puts it together."]
    ],
    steps: [
      {
        kind: "pick",
        scene: "You commit tip.py on a branch. Then you go back to main.",
        question: "Where is tip.py now?",
        file: "term",
        name: "Terminal",
        code: '$ git switch -c add-tip\n$ touch tip.py\n$ git add tip.py\n$ git commit -m "Add tips"\n$ git switch main\n$ ls',
        out: "speed.py",
        mark: "$ git switch main",
        hint: "The folder always shows the branch that you are on.",
        concept: [
          "The folder follows the branch",
          "When you switch, git changes the files in your folder. Nothing is lost, it is in the other branch."
        ],
        opts: [
          [
            "Not in the folder. It waits in the branch add-tip",
            "Git changes the folder to look like main. Go back to <code>add-tip</code>, and the file is there again."
          ],
          [
            "Still in the folder",
            "It would stay if you had <b>not</b> committed it. But it belongs to the other branch now."
          ],
          ["Deleted for ever", "A commit does not get lost that easily. It is in the other branch."],
          ["Git refuses to switch", "Git refuses only if you would lose changes. Yours are saved in a commit."]
        ]
      },

      {
        kind: "graph",
        scene: "main has a new commit, and add-tip has one too. Neither of them knows the other.",
        question: "Bring add-tip into main",
        before: ["git switch -c add-tip", "git commit", "git switch main", "git commit"],
        tokens: ["git commit", "git switch add-tip", "git switch main", "git merge add-tip", "git merge main"],
        solution: ["git merge add-tip"],
        hint: "Look at the small arrow: you stand on main. The goal has one point with two lines going in.",
        why: "Both sides had something new, so git makes a merge commit with two parents. If main had stood still, git would only have moved the name <code>main</code> forward. That is called fast-forward.",
        concept: ["Merge", "Stand on the branch that should get the work, then merge the other one."]
      },

      {
        kind: "pick",
        scene: "You changed line 5 of speed.py. Salma changed line 90 of the same file.",
        question: "You merge the two. What happens?",
        hint: "Git compares places in the file, not whole files.",
        concept: [
          "When conflicts happen",
          "Only when both sides changed the same lines, or lines right beside each other."
        ],
        opts: [
          [
            "Git takes both changes by itself",
            "They are far apart, so git can put both in. Still run the tests: git checks lines, not whether they make sense together."
          ],
          ["A conflict, because it is the same file", "The same file is no problem. The same <b>lines</b> are."],
          ["Salma’s change wins, because it is newer", "Git never decides by time. It keeps both, or it asks you."],
          ["Your change wins, because you merge", "Git never throws one side away without telling you."]
        ]
      },

      {
        kind: "type",
        scene: "HEAD~1 means: one commit before the current one.",
        question: "Which commit is HEAD~1 here?",
        file: "term",
        name: "Terminal",
        code: "$ git log --oneline\nd4 (HEAD -> main) Refuse 0 km\nc3 Test the tip\nb2 Add tips\na1 Add speed",
        label: "The short name of the commit",
        ph: "a1, b2, c3 or d4",
        answer: ["c3"],
        near: [
          ["^d4$", "d4 is <code>HEAD</code> itself. Go one step back."],
          ["^b2$", "That is two steps back: <code>HEAD~2</code>."],
          ["^a1$", "That is the first commit, three steps back."]
        ],
        no: "The newest commit is on top, and it is <code>HEAD</code>. Go one line down.",
        hint: "The log shows the newest on top.",
        mark: "d4 (HEAD -> main)",
        why: "The log goes from new to old. One step back from d4 is c3.",
        concept: ["HEAD", "HEAD is the commit you are on. HEAD~1 is the one before it."]
      },

      {
        kind: "pick",
        scene: "add-tip is merged into main. You clean up and delete the branch.",
        question: "What happens to its commits?",
        file: "term",
        name: "Terminal",
        code: "$ git branch -d add-tip",
        out: "Deleted branch add-tip (was c3).",
        outName: "Git says",
        hint: "A branch is only a name that points to a commit.",
        concept: ["A branch is a name", "Deleting a merged branch removes the name. The commits are part of main."],
        opts: [
          [
            "They stay, they are part of main now",
            "A branch is only a label. Take it off after the merge, and the list stays tidy."
          ],
          ["They are deleted too", "The commits belong to the history of main now. Only the label is gone."],
          ["They move to the staging area", "The staging area holds only what goes into the next commit."]
        ]
      }
    ]
  });
})();
