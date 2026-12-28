(function () {
  Quest.addGame({
    id: "git-6",
    topic: "git",
    type: "fix",
    name: "Merge conflict",
    goal: "Git stops and shows strange arrows in your file. It looks broken, but it is only a question: which version do you want?",
    story: {
      who: "salma",
      says: "Don’t panic. Git only has a question.",
      text: "You changed the price, and Salma added the tip, in the same line. Git cannot know which one you want. So it writes both into the file and waits for you."
    },
    refresher: [
      ["What a conflict is", "Two people changed the same lines. Git keeps both versions, and you choose."],
      [
        "The signs in the file",
        "Git puts three lines of signs around the two versions. They are no code, and they have to go."
      ],
      ["You may write a third version", "Take one side, the other side, or a new line that keeps both ideas."]
    ],
    steps: [
      {
        kind: "line",
        scene: "This is fare.py after the merge stopped. Your version stands on top.",
        question: "Click the line where your version ends and Salma’s begins",
        name: "fare.py",
        file: "text.txt",
        code: "def fare(km):\n<<<<<<< HEAD\n    return 10 + km * 4\n=======\n    return 10 + km * 3 + tip\n>>>>>>> add-tip",
        bad: [4],
        hint: "Git puts three signs in the file: a begin, a middle and an end.",
        why: "Above the line is your version, below it is hers. Git asks you to decide.",
        others: {
          2: "Here the conflict <b>begins</b>. Your version comes right below.",
          6: "Here it <b>ends</b>. The name behind it is the branch the other version comes from.",
          3: "This is your version. Where does it stop?",
          5: "This is already Salma’s version. Look one line up."
        },
        no: "This line is the same in both versions, so git has no question about it.",
        concept: ["Conflict signs", "<<<<<<< begin, ======= middle, >>>>>>> end. Your side is on top."]
      },

      {
        kind: "code",
        scene: "Your price is 4 for each km. Salma’s version adds the tip.",
        question: "Repair fare(): keep your price of 4 and Salma’s tip",
        name: "fare.py",
        start:
          "def fare(km, tip=0):\n<<<<<<< HEAD\n    return 10 + km * 4\n=======\n    return 10 + km * 3 + tip\n>>>>>>> add-tip\n\nprint(fare(5, tip=2))",
        must: ["The three git signs are gone", "1 km costs 4, your new price", "The tip is added, Salma’s idea"],
        hint: "Delete the three lines with signs. Then write one line that has both ideas in it.",
        solution: "def fare(km, tip=0):\n    return 10 + km * 4 + tip\n\nprint(fare(5, tip=2))",
        check:
          'r = fare(5)\nassert r is not None, "The function gives nothing back. Keep one return line."\nassert r != 25, "This is the old price of 3. Your new price is 4 for each km."\nassert r == 30, f"fare(5) should be 10 + 5 * 4 = 30, but it is {r}."\nr = fare(5, tip=2)\nassert r != 30, "The price is right, but Salma\'s tip got lost."\nassert r == 32, f"fare(5, tip=2) should be 32, but it is {r}."\nprint("30 without a tip, 32 with a tip of 2")',
        why: "Often the answer is not “mine or yours”, but both. If you are not sure what the other change is for, ask the person.",
        concept: ["Solving a conflict", "Read both sides, write what should be true now, delete the three signs."]
      },

      {
        kind: "order",
        scene: "The file is clean, but git is still waiting.",
        question: "How do you finish the merge? Put it in order",
        hint: "First be sure that it works. Then tell git.",
        concept: ["Finishing a merge", "Repair the file, run the tests, git add, git commit."],
        parts: [
          [
            "Search all files for signs that are left, like <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>",
            "There may be more than one conflict.",
            ""
          ],
          [
            "Run the tests",
            "Git checks lines. Only tests show that both changes work together.",
            "If one sign is still in a file, the tests cannot even start. Look for them first."
          ],
          [
            "<code>git add fare.py</code>",
            "This tells git: this file is solved.",
            "With this you tell git that it is solved. Do you know already that it works?"
          ],
          ["<code>git commit</code>", "The merge is finished.", "Git refuses while a file still counts as not solved."]
        ]
      },

      {
        kind: "pick",
        scene: "The merge is done. You do not want this every week.",
        question: "What makes conflicts rare?",
        hint: "A conflict needs two people in the same place, for a long time.",
        concept: ["Fewer conflicts", "Small branches that live one or two days, and a pull from main every morning."],
        opts: [
          [
            "Small branches that get merged after a day or two",
            "The shorter a branch lives, the less can happen on the other side."
          ],
          [
            "One big branch for each person",
            "After three weeks, everything is different everywhere. That gives the worst conflicts."
          ],
          [
            "Everybody works directly on main",
            "Then the conflicts come with every pull, and broken code reaches everybody."
          ],
          [
            "Never change the same file",
            "In a real project this is not possible. And the same file is no problem, the same lines are."
          ]
        ]
      }
    ]
  });
})();
