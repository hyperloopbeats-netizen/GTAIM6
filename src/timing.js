/* =================================================================
   TIMING: how a frame's time is cut into simulation steps.
   Plain functions, tested in tests/timing.test.js.
   ================================================================= */
/* a frame of `seconds` runs as n equal steps of at most `step`; past max steps the game slows down instead of
   freezing, so a long stall (a hidden tab, a hitch) never runs dozens of steps at once */
function splitFrame(seconds, step = 1 / 30, max = 4) {
  const t = Math.min(Math.max(seconds, 0), step * max);
  const n = Math.max(1, Math.ceil(t / step - 1e-9));
  return [n, t / n];
}
/* how many pieces a move of `distance` metres is cut into so that no piece is longer than `piece`, up to `max` */
function substeps(distance, piece = .8, max = 4) {
  return Math.min(max, Math.max(1, Math.ceil(distance / piece - 1e-9)));
}
