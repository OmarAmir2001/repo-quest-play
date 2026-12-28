(function () {
  const { RIDES } = Quest.shared.python;

  Quest.addGame({
    id: "python-line",
    topic: "python",
    type: "build",
    name: "Teach a line",
    goal: "Your first model has only two numbers. Move them by hand until the line fits, and you know what “training” means.",
    story: {
      who: "boss",
      says: "4 minutes for each km. Says who?",
      text: "Until now, somebody guessed the 4. Today the data decides: ten real rides, and a line that you move until it fits. This is what people mean when they say “train a model”."
    },
    refresher: [
      [
        "A model can be one line",
        "It takes a distance and makes a guess. The number in it is what we want to learn.",
        "def cost(km):\n    return km * 5   # why 5?"
      ],
      [
        "Two numbers fit better",
        "One says how steep the line is. The other says where it starts.",
        "3 * 5 + 2   # 17: 2 is there before you drive"
      ],
      [
        "How wrong is a guess?",
        "Take the distance between guess and truth. The minus sign does not matter.",
        "abs(10 - 12)   # 2\nabs(12 - 10)   # 2"
      ]
    ],
    steps: [
      {
        kind: "tune",
        scene: "Every point is one ride: km to the right, minutes upwards.",
        question: "How many minutes for each km? Move the line close to the points",
        name: "model.py",
        code: "def minutes(km):\n    return km * ▢",
        knobs: [["minutes per km", 0, 10, 0.5, 1]],
        good: [4.5],
        hint: "The red lines are the mistakes. Make them as short as you can, all together.",
        stage: { type: "fit", points: RIDES, limit: 1.9 },
        no: (v, r) =>
          v[0] < 4.5
            ? "The line lies too low. It promises rides that are too short."
            : "The line lies too high. It promises rides that are too long.",
        why: "You just trained a model: you changed a number until the mistakes got small. A computer does the same, only faster.",
        concept: ["Training", "Change the numbers of a model until its mistakes are small."]
      },

      {
        kind: "type",
        scene: "The number 4.5 was learned from the data. Now use it for a ride that nobody drove yet.",
        question: "How many minutes does the model say for 6 km?",
        name: "model.py",
        code: "def minutes(km):\n    return km * 4.5\n\nprint(minutes(6))",
        label: "Minutes",
        ph: "a number",
        out: "27.0",
        answer: ["27.0", "27"],
        near: [
          ["^25$", "25 is the real ride in the picture. What does the <b>line</b> say?"],
          ["^10\\.5$", "Multiply, do not add."]
        ],
        no: "6 times 4.5.",
        hint: "Put 6 where km stands.",
        why: "The real ride with 6 km took 25 minutes. The model is 2 minutes wrong, and that is fine: a model is a good guess, not the truth.",
        concept: ["Prediction", "A model gives a good guess for something it has not seen."]
      },

      {
        kind: "tune",
        scene: "Even a very short ride takes time, because people have to get in and out.",
        question: "Now move two numbers: minutes per km, and minutes at the start",
        name: "model.py",
        code: "def minutes(km):\n    return km * ▢ + ▢",
        knobs: [
          ["minutes per km", 0, 8, 0.5, 1],
          ["minutes to start", 0, 20, 1, 15]
        ],
        good: [4, 2],
        hint: "First the start: where does the line cross the left edge? Then make it steeper.",
        stage: { type: "fit", points: RIDES, limit: 1 },
        no: (v) =>
          v[1] > 5
            ? "The line starts too high. Nobody needs that long to get in."
            : v[0] < 4
              ? "The long rides are still far above the line. Make it steeper."
              : "Close. Try smaller steps with both sliders.",
        why: "Two numbers fit better than one. Real models have thousands or billions of them, but the idea stays: turn them until the mistakes are small.",
        concept: ["Parameters", "The numbers inside a model are called parameters."]
      },

      {
        kind: "code",
        scene: "The boss wants one number: how many minutes is the model wrong on average?",
        question: "Write error(): the average distance between the real and the guessed minutes",
        name: "mae.py",
        start:
          "def error(real, guess):\n    # the average distance between real and guess\n    # error([10, 20], [12, 17]) is 2.5\n    \n\nprint(error([10, 20], [12, 17]))",
        must: ["<code>error([10, 20], [12, 17])</code> gives 2.5", "Too high and too low do not cancel out"],
        hint: "abs() makes −3 into 3. Use zip to go through both lists together.",
        solution:
          "def error(real, guess):\n    return sum(abs(r - g) for r, g in zip(real, guess)) / len(real)\n\nprint(error([10, 20], [12, 17]))",
        check:
          'r = error([10, 20], [12, 17])\nassert r is not None, "Your function gives nothing back. Did you forget return?"\nassert abs(r - 0.5) > 1e-9, "Too high and too low cancel each other out. Use abs(), so that every mistake counts."\nassert abs(r - 5) > 1e-9, "This is the sum. Divide by the number of rides."\nassert abs(r - 2.5) < 1e-9, f"It should be 2.5, but it is {r}."\nr = error([5, 5, 5, 5], [5, 5, 5, 9])\nassert abs(r - 1) < 1e-9, f"For four rides with one mistake of 4 it should be 1, but it is {r}."\nassert error([3], [3]) == 0, "No mistake at all should give 0."\nprint("2.5, 1 and 0: all three are right")',
        why: "This is the <b>mean absolute error</b>, or MAE. It was the number under your sliders the whole time.",
        concept: ["MAE", "The average distance between guess and truth. abs() keeps mistakes from cancelling out."]
      }
    ]
  });
})();
