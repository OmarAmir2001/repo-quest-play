/* Pieces that several python games use. */
(function () {
  const three = (v, p) => (p < v[0] ? 0 : p < v[1] ? 128 : 255);

  const RIDES = [
    [1, 7],
    [2, 10],
    [3, 15],
    [4, 17],
    [5, 23],
    [6, 25],
    [7, 31],
    [8, 33],
    [9, 38],
    [10, 41]
  ];

  Quest.shared.python = { three, RIDES };
})();
