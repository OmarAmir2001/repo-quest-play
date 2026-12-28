(function () {
  Quest.addGame({
    id: "git-7",
    topic: "git",
    type: "review",
    name: "Should this go in?",
    goal: "You are the last pair of eyes before main. Look at real pull requests, and decide.",
    story: {
      who: "boss",
      says: "If you approve it, you own it.",
      text: "Today you are the last pair of eyes before main. Some pull requests are fine. One of them could cost the company a lot of money."
    },
    refresher: [
      ["Reading needs attention", "Nobody reads hundreds of lines well. A review is only as good as the time it gets."],
      [
        "GitHub does not forget",
        "What was public once, others may have copied. To remove the line does not take it back."
      ],
      [
        "What belongs in a repo",
        "Things that people wrote: code, tests, text. Not passwords, not huge data, not what a computer can make again."
      ]
    ],
    steps: [
      {
        kind: "pick",
        scene: "A pull request has 48 files: a bug fix, a new page, and new names everywhere. The tests are green.",
        question: "What do you say?",
        hint: "Can you really check 48 files with three different ideas in them?",
        concept: ["Small pull requests", "One idea for each pull request. Then somebody can really read it."],
        opts: [
          [
            "“Could you split it into three? Then the fix can go in today.”",
            "One idea each: easy to read, easy to undo. And the urgent part does not wait for the rest."
          ],
          [
            "Approve it, the tests are green",
            "Tests check what somebody thought of. And later you cannot undo the fix without losing the page."
          ],
          ["Close it without a word", "There is good work in it. Say what you need."],
          [
            "Read all 48 files, however long it takes",
            "After some hundred lines people begin to miss mistakes. Splitting costs less than your evening."
          ]
        ]
      },

      {
        kind: "line",
        scene: "Lines with a + are new. After the merge everybody can read them.",
        question: "Which line must never reach GitHub?",
        name: "What the pull request changes",
        file: "x.diff",
        code: '+ import requests\n+ URL = "https://maps.example.com/v1"\n+ API_KEY = "maps-7f3a-invented-key"\n+ def distance(a, b):\n+     return requests.get(URL, params={"key": API_KEY}).json()',
        bad: [3],
        hint: "Which line would let a stranger use your account?",
        why: 'Whoever sees this line can use the account, and the company pays. Keys belong in the environment: <code>os.environ["MAPS_KEY"]</code>.',
        others: { 2: "An address is not a secret.", 5: "It uses the key, but the key itself does not stand here." },
        no: "Nothing secret here.",
        concept: ["Keys in code", "Read keys from the environment. Never write them in a file that git follows."]
      },

      {
        kind: "pick",
        scene: "Too late: the key is already on GitHub.",
        question: "What do you do first?",
        hint: "Think of somebody who copied the key one minute ago.",
        concept: ["A leaked key", "Make the key useless first. Then clean the code."],
        opts: [
          [
            "Make the key invalid and get a new one",
            "The old key is worth nothing now, wherever somebody copied it. After that, clean the code."
          ],
          ["Delete the line and push again", "The key is still in the old commit, where everybody can read it."],
          ["Make the repo private", "Programs look through public repos all day. The key may already be copied."],
          ["Delete the repo", "Copies and forks can still exist, and the key still works."]
        ]
      },

      {
        kind: "multi",
        scene: "The next pull request brings these six files or folders.",
        question: "Which ones should come out again?",
        mono: 1,
        hint: "Out goes what is secret, what is huge, and what a computer can make again.",
        concept: [
          "What belongs in a repo",
          "In: code, tests, settings, readme. Out: secrets, big data, models, environments."
        ],
        why: "Code, tests and the readme stay. Secrets, big files and things that can be made again go out.",
        opts: [
          [".env", true, "Holds keys. Give the team an .env.example without values."],
          ["data/rides.parquet (900 MB)", true, "GitHub refuses files over 100 MB. Use DVC or a storage bucket."],
          [".venv/", true, "Thousands of files that pip can make again. The list of packages is enough."],
          ["tests/test_speed.py", false, "Tests belong right beside the code."],
          ["requirements.txt", false, "Without it nobody can install what the project needs."],
          ["README.md", false, "The first thing everybody reads."]
        ]
      },

      {
        kind: "pick",
        scene: "The last one for today: two files, and the tests are green.",
        question: "What do you decide?",
        name: "Refuse trips with 0 minutes  (2 files, tests are green)",
        file: "x.diff",
        code: '@@ src/speed.py\n+     if minutes <= 0:\n+         raise ValueError("minutes must be above 0")\n@@ tests/test_speed.py\n+ def test_zero_minutes():\n+     with pytest.raises(ValueError):\n+         speed(5, 0)',
        hint: "One idea, a clear title, a test. Is anything missing?",
        concept: ["Saying yes quickly", "A small, tested, clear change should not wait for days."],
        opts: [
          [
            "Approve and merge",
            "One idea, a clear title, and a test that proves it. This is how a pull request should look."
          ],
          ["Ask for changes: too small", "Small is good. You needed one minute to understand it."],
          ["Ask for changes: where is the key?", "There is no key in it, and none is needed."],
          ["Wait until more changes come together", "Then it becomes one of those with 48 files."]
        ]
      }
    ]
  });
})();
