/* The pictures that move when the player's answer runs. Quest.stages.name(element, settings) returns
   {run(ctx)} for "live" steps and {draw(values)} for "tune" steps. */
(function () {
  const Q = window.Quest;

  Q.stageSvg = (element, width, height, inner, label) => {
    element.innerHTML = `<svg class="stage" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${inner}</svg>`;
    return element.firstChild;
  };
})();
