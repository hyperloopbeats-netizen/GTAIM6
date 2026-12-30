/* ================================================================================
   MIXER: music and the radio go quieter while someone speaks, so story lines are easy
   to follow, and come back up when the line is gone
   ================================================================================ */
{
  let duck = 1;
  /* music level from 0 to 1, before the player's own volume settings */
  const musicLevel = () => duck;
  function apply() {
    const m = musicLevel(), a = Audio_.ctx, mo = Audio_.musicOut;
    if (a && mo) mo.gain.setTargetAtTime(Audio_.on ? .6 * m : 0, a.currentTime, .12);
    if (music.ac && music.master) music.master.gain.setTargetAtTime(m, music.ac.currentTime, .12);
  }
  const _tickMix = tick;
  tick = dt => {
    _tickMix(dt);
    const want = sayT > 0 ? .35 : 1;                  // a subtitle is showing: someone is speaking
    const next = want < duck ? Math.max(want, duck - dt * 4) : Math.min(want, duck + dt * 1.2);
    if (next !== duck) { duck = next; apply(); }
  };
}
