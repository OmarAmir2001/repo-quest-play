/* The big pages before a game. Quest.cover(kick, slides, options)
   slide: {title, body, bg, play(stage), alt} shows a scene and text, {title, body, wide: true} only text.
   next: the words on its button. options: {start, at, quick}. start runs when the player begins.
   quick: every slide has the button that begins, because the player knows this. */
(function () {
  const Q = window.Quest,
    { $, $$, esc } = Q;

  Q.cover = (kick, slides, { start, at = 0, quick } = {}) => {
    Q.hush();
    const dialog = document.createElement("dialog"),
      begin = start ? "Start playing" : "Back to the game";
    let index = 0,
      stage = null;
    dialog.className = "cover";
    dialog.setAttribute("aria-label", "Before the game");
    document.body.append(dialog);

    const close = (play) => {
      if (stage) stage.live = false;
      dialog.close();
      dialog.remove();
      if (play && start) start();
    };

    const show = (n) => {
      if (stage) stage.live = false;
      stage = null;
      index = n;
      const slide = slides[n],
        last = n === slides.length - 1,
        begins = quick || last;
      const scene = `<div class="show" style="background:${slide.bg}"><svg viewBox="0 0 640 460" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(slide.alt || "")}"></svg></div>`;
      const other = last
        ? ""
        : quick
          ? `<button type="button" class="btn plain" data-go="${n + 1}">${slide.next}</button>`
          : `<button type="button" class="btn plain" id="coverSkip">${begin}</button>`;
      dialog.classList.toggle("wide", !!slide.wide);
      dialog.innerHTML = `${slide.wide ? "" : scene}<div class="say"><p class="kick">${kick}</p><h1>${slide.title}</h1><div>${slide.body}</div>
        <div class="nav">${n ? `<button type="button" class="btn" data-go="${n - 1}">Back</button>` : ""}<button type="button" class="btn go" id="coverNext">${begins ? begin : slide.next}</button>${other}</div></div>`;
      $$("[data-go]", dialog).forEach((b) => (b.onclick = () => show(+b.dataset.go)));
      if ($("#coverSkip", dialog)) $("#coverSkip", dialog).onclick = () => close(true);
      $("#coverNext", dialog).onclick = () => (begins ? close(true) : show(n + 1));
      $("#coverNext", dialog).focus({ preventScroll: true });
      dialog.scrollTop = 0;
      if (!slide.wide) stage = Q.act($("svg", dialog), slide.play);
    };

    dialog.addEventListener("cancel", (e) => {
      e.preventDefault();
      close(false);
      if (start) location.hash = "";
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" && index < slides.length - 1) show(index + 1);
      if (e.key === "ArrowLeft" && index) show(index - 1);
    });
    dialog.showModal();
    show(at);
  };
})();
