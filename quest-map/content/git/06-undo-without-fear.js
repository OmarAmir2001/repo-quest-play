(function () {
  Quest.addGame({
    id: "git-5",
    topic: "git",
    type: "fix",
    name: "Undo without fear",
    goal: "Everybody breaks something. With git you can get back, if you choose the right kind of undo.",
    story: {
      who: "karim",
      says: "I broke it. Please tell me that git can undo this!",
      text: "Everybody breaks something. With git you can nearly always get back, if you choose the right kind of undo. There are several, and they are not equally safe."
    },
    refresher: [
      ["Two questions first", "Is it committed? Do others already have it? The answers choose the command."],
      ["What others have, stays", "You do not remove it from the history. You add a new commit that takes it back."],
      ["Git knows what you committed", "Edits that were never committed exist only in your file."]
    ],
    steps: [
      {
        kind: "match",
        scene: "Four small accidents from last week.",
        question: "Which command repairs which accident?",
        mono: 0,
        concept: [
          "Four kinds of undo",
          "Unstage: restore --staged. Throw edits away: restore. Fix the last message: commit --amend. Undo a shared commit: revert."
        ],
        pairs: [
          [
            "git restore --staged .env",
            "I packed a file that should not go in",
            "Look at the word staged. It is about the box.",
            "Takes it out of the box. The file itself stays as it is."
          ],
          [
            "git restore speed.py",
            "My edits are bad, I want the old file back",
            "It brings a file back to how it was.",
            "Your edits since the last add or commit are gone."
          ],
          [
            "git commit --amend",
            "Typo in the last message, not pushed yet",
            "To amend means to correct something.",
            "Replaces the last commit. Only do it before you push."
          ],
          [
            "git revert c3",
            "A commit that everybody has is wrong",
            "It leaves the history alone and adds something.",
            "Makes a <b>new</b> commit that does the opposite. Safe for everybody."
          ]
        ]
      },

      {
        kind: "pick",
        scene: "You pushed a bug to main an hour ago. Three people already pulled it.",
        question: "How do you take it back?",
        hint: "The others have this commit already. You cannot take it away from their laptops.",
        concept: ["Shared history", "Never change commits that others already have. Add a revert."],
        opts: [
          ["<code>git revert</code> and push", "A new commit undoes the bug. Everybody gets it with a normal pull."],
          [
            "<code>git reset --hard HEAD~1</code> and force push",
            "Now your history and theirs do not fit together. The next pull brings trouble for three people, and the bug may come back."
          ],
          ["Delete the repo and clone again", "The bug is on GitHub, so you would clone it too."],
          ["Write in the chat that nobody should pull", "Three people already have it. And the bug stays."]
        ]
      },

      {
        kind: "type",
        scene: "The commit c3 changed the price to 40. That was wrong, and it is already on GitHub.",
        question: "Write the command that undoes c3 in a safe way",
        file: "term",
        name: "Terminal",
        code: "$ git log --oneline\nd4 (HEAD -> main, origin/main) Update readme\nc3 Change price to 40\nb2 Add tips",
        label: "$",
        ph: "git …",
        out: '[main e5] Revert "Change price to 40"',
        outName: "Git says",
        mark: "c3 Change price to 40",
        answer: ["git revert c3", "git revert --no-edit c3"],
        near: [
          ["^git revert$", "Right command. But which commit? Give its short name."],
          ["^git revert (d4|head|HEAD)$", "This undoes the readme, not the price."],
          ["^git revert (b2|HEAD~2)$", "This undoes the tips. Look for the price in the log."],
          ["reset", "<code>reset</code> goes back in time and drops d4 as well. And c3 is already pushed."],
          ["restore|checkout", "This is about files. You want to undo a whole commit."]
        ],
        no: "<code>git</code>, then the command that adds an opposite commit, then the short name of the commit.",
        hint: "The command that adds the opposite as a new commit is revert.",
        why: "Only the price goes back, d4 stays. And the history shows honestly what happened.",
        concept: ["revert", "git revert <commit> adds a new commit that does the opposite."]
      },

      {
        kind: "pick",
        scene: "You edited speed.py for an hour. Nothing is committed yet.",
        question: "Which command can destroy this work for ever?",
        mono: 0,
        hint: "Which one overwrites the file in your folder?",
        concept: [
          "What git cannot save",
          "Git can bring back almost every commit. It cannot bring back edits that were never committed or added."
        ],
        opts: [
          [
            "<code>git restore speed.py</code>",
            "It overwrites the file in your folder. Edits that were never added are gone, and git has no copy. Commit early, then you are safe."
          ],
          [
            "<code>git restore --staged speed.py</code>",
            "It only takes the file out of the box. Your edits stay in the folder."
          ],
          ["<code>git revert c3</code>", "It adds a commit. Nothing is removed."],
          ["<code>git fetch</code>", "It only downloads what is new and leaves your files alone."]
        ]
      }
    ]
  });
})();
