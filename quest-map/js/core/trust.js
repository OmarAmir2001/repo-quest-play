/* The trust score of one game. It remembers which concepts went wrong. At 0 the boss shows the door. */
(function () {
  const Q = window.Quest,
    cfg = Q.config;

  Q.Trust = class {
    constructor(element, gameId) {
      this.value = cfg.trust.start;
      this.element = element;
      this.gameId = gameId;
      this.gaps = new Map(); // concept name -> [name, one sentence, how often]
      this.draw();
    }

    lose(points, concept) {
      if (this.out) return;
      if (concept) {
        const [name, text] = concept,
          before = this.gaps.get(name);
        this.gaps.set(name, [name, text, before ? before[2] + 1 : 1]);
      }
      this.value = Math.max(0, this.value - points);
      if (!this.value) this.fire();
      this.draw();
      this.element.classList.remove("bump");
      void this.element.offsetWidth; // starts the animation again
      this.element.classList.add("bump");
    }

    fire() {
      this.out = true;
      const wall = document.createElement("div"); // nobody clicks on until the boss is there
      wall.className = "veil top";
      document.body.append(wall);
      setTimeout(() => {
        wall.remove();
        Q.fired(
          this.gameId,
          [...this.gaps.values()].sort((a, b) => b[2] - a[2])
        );
      }, 900);
    }

    draw() {
      this.element.innerHTML = `<span>${cfg.trust.word}</span><b>${this.value}</b>`;
    }
  };
})();
