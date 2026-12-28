/* What the small window "How to play" shows, for each kind of step.
   One stop: [where, title, text, to]. where and to are selectors. With "to", a hand shows the way from one to the other. */
(function () {
  const Q = window.Quest;

  const READ = ["#src", "Read this first", "The question is about this text."];
  const TOURS = {
    pick: [READ, [".answers", "Click one answer", "You see at once whether it is right, and why."]],
    multi: [
      READ,
      [".answers", "Click all that fit", "More than one can be right. Click again to take one back."],
      ["#check", "Then press Check", "Nothing counts before you press it."]
    ],
    type: [
      READ,
      ["#ans", "Type your answer here", "Spaces at the end do not matter."],
      ["#check", "Press Check", "Or press Enter."]
    ],
    match: [
      [".match .l", "Click one on the left", "It lights up."],
      [".match .l", "Then click its partner", "A line connects the two. Go on until all have one.", ".match .r"]
    ],
    sort: [
      ["#item .big", "One thing at a time", "This is the thing that you have to place."],
      ["#item .big", "Drag it into a group", "Or simply click the group.", ".bin"]
    ],
    order: [
      ["#act .answers", "The blocks are mixed up", "Which one comes first?"],
      ["#act .answer", "Drag it over, or click it", "The blocks land here, one below the other.", "#src"]
    ],
    fill: [
      ["#src .hole.now", "This gap comes first", "Something is missing at the marked place."],
      ["#act .codebit", "Drag a word into it", "Or simply click the word.", "#src .hole.now"]
    ],
    line: [
      ["#log", "This is what happened", "Read it first. It is the best clue."],
      ["#src", "Click the line itself", "Move over the text: every line is a button."]
    ],
    code: [
      ["#act .must", "This must work", "The game checks these points for you."],
      [".ed", "Write your code here", "It is real Python. It runs in your browser."],
      ["#run", "Press Run", "Running is free. Try as often as you like."]
    ],
    docker: [
      ["#tray", "These are your blocks", "Click one to put it into the file."],
      ["#tray .answer", "The file grows from top to bottom", "The arrow moves a block up. The × takes it out.", "#df"],
      ["#build", "Build and run", "Watch the terminal: it says what goes wrong."]
    ],
    live: [
      ["#stage", "This is what should happen", "Look at the picture before you choose."],
      ["#toks .tok", "Drag a block to its place", "Or simply click the block.", "#prog .slot, #prog .drop"],
      ["#run", "Run it", "The picture shows what your program really does."]
    ],
    tune: [
      ["#stage", "Watch the picture", "It follows you at once."],
      ["#k0", "Move the slider", "The number in the code changes with it."],
      ["#check", "Good enough?", "Press here when it looks right."]
    ],
    trace: [
      ["#src", "You play Python", "The marked line runs now."],
      ["#vars", "This is what Python remembers", "Every name has a box with its value."],
      ["#ask", "Go on, or answer", "Sometimes you have to say what comes next."]
    ],
    hunt: [
      ["#row", "Click any one of these", "Then you see on which side you have to go on."],
      ["#score", "You have only a few looks", "Try to rule out as many as possible with each one."]
    ],
    swap: [
      ["#bars", "Compare the two marked bars", "The others wait."],
      ["[data-a]", "Swap or keep", "Small bars belong on the left."]
    ],
    graph: [
      ["#goal", "This is the goal", "Your tree should look exactly like it."],
      ["#toks .tok", "Click a command", "Your tree changes at once. Trying is free.", "#mine"],
      ["#check", "Does it look the same?", "Then press here. Only this can cost trust."]
    ],
    probe: [
      ["#want", "This is the answer you want", "Your question has to make the API say it."],
      [".pickr", "Put your question together", "Choose one of each row."],
      ["#send", "Send it", "Asking is free. Read what comes back."]
    ],
    breakit: [
      ["#act .must, .must", "This is the rule", "The code should always follow it."],
      ["#a0", "Type a value here", "Look for one where the code does something else."],
      ["#try", "Try it", "You see what the code gives back."]
    ]
  };

  const TASK = ["#mission > div", "This is your task", "First the situation, then the question, then what to do."];
  const HINT = ["#hintBtn", "Stuck? Hints are free", "The first one makes you think. The second one shows the place."];
  const TRUST = [
    "#trust",
    "Your trust",
    `A wrong answer costs ${Q.config.trust.cost}. At 0 the boss shows you the door. With ${Q.config.stars.three} or more you get three stars.`
  ];

  /* The stops for the step that is on the screen. What is not there is left out. */
  Q.tourFor = (kind) =>
    [TASK, ...TOURS[kind], HINT, TRUST].filter(([where]) => {
      const e = Q.$(where);
      return e && e.offsetParent !== null;
    });
})();
