/* The signs that look the same everywhere. */
(function () {
  const Q = window.Quest;

  // Cubi, the helper who asks the questions in the hints
  Q.CUBI =
    '<svg class="cubi" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 36 12v17L20 38 4 29V12Z" fill="#f5a623" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/><path d="M4 12l16 9 16-9M20 21v17" fill="none" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/><circle cx="11" cy="24" r="2.6" fill="#08142e"/><circle cx="28.5" cy="24" r="2.6" fill="#08142e"/><path d="M20 3 36 12 20 21 4 12Z" fill="#33cec0" stroke="#08142e" stroke-width="2" stroke-linejoin="round"/></svg>';

  const SIGNS = {
    connect: '<circle cx="6" cy="7" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M9 9.5l6 5"/>',
    predict: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    build: '<path d="M3 13h8v8H3ZM13 13h8v8h-8ZM8 3h8v8H8Z"/>',
    fix: '<path d="M14.5 9.5 4 20M20 7.5a5 5 0 0 1-6.7 4.2M12.3 10.7A5 5 0 0 1 16.5 4l-1 3.5 1.5 1.5L20.5 8"/>',
    review: '<path d="M3 4h18v12H11l-5 4v-4H3Z"/><path d="M8 10l3 3 5-5.5"/>',
    sun: '<path d="M2 19h20M6 19a6 6 0 0 1 12 0M12 5v4M4.5 9.5l2 2M19.5 9.5l-2 2"/>'
  };
  Q.sign = (name) =>
    `<svg class="sign" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGNS[name]}</svg>`;

  const STAR = "M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8Z";
  Q.starRow = (n) =>
    `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<svg viewBox="0 0 20 20" class="${i <= n ? "on" : ""}"><path d="${STAR}"/></svg>`).join("")}</span>`;
})();
