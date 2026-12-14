/* Motion for the second meeting deck (deck/v2/), written 13 December 2026.

   A small tween runner in the manner of the boards of the transformer decks (course/classes/c09-attn-mango/slides/board/),
   without GSAP: every motion uses the "smooth" rate function of 3Blue1Brown's manim, a sigmoid that starts and ends at
   rest. The treemap of slide 1 (parts/tree.md) and the dot matrix of slide 2 (parts/skills.md) use it.

   Motion.add(delay, duration, fn, ease)   fn(p) is called with p going 0 -> 1 (eased); duration 0 calls fn(1) once.
   Motion.stop()                           drops every tween that has not finished; the caller then sets the end state.
   Motion.STILL                            true in headless Chrome (theme/cdp.py), with ?still or ?print-pdf: no motion.

   Every read of window.Motion returns a runner of its own (14 December 2026). Each slide reads it once
   (const M = window.Motion), so Motion.stop() on one slide drops only that slide's tweens. Before this, all slides
   shared one runner, and a slide that set its first state on page load (Motion.stop) cancelled the opening motion of
   the slide on screen: reloading the deck on slide 2 left its block at width 0.
*/
(function () {
  if (window.__motionRunner) return;
  const sig = (x) => 1 / (1 + Math.exp(-x));
  const ERR = sig(-5);
  const smooth = (t) => Math.min(1, Math.max(0, (sig(10 * (t - 0.5)) - ERR) / (1 - 2 * ERR)));
  const outCubic = (t) => 1 - Math.pow(1 - t, 3);
  const STILL = /[?&](still|print-pdf)\b/.test(location.search) ||
    (!/[?&]motion\b/.test(location.search) && (navigator.webdriver === true || /HeadlessChrome/.test(navigator.userAgent)));
  function runner() {
  let list = [], raf = 0;
  function tick(now) {
    raf = 0;
    const keep = [];
    for (const w of list) {
      if (w.at == null) w.at = now + w.delay;
      const u = w.dur > 0 ? (now - w.at) / w.dur : (now >= w.at ? 1 : -1);
      if (u < 0) { keep.push(w); continue; }
      w.fn(w.ease(Math.min(1, u)));
      if (u < 1) keep.push(w);
    }
    // a tween added by a callback during this frame is pushed onto the array being walked, so the loop reached it
    list = keep;
    if (list.length) raf = requestAnimationFrame(tick);
  }
  function add(delay, dur, fn, ease) {
    list.push({ delay: delay * 1000, dur: dur * 1000, fn, ease: ease || smooth, at: null });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stop() { list = []; if (raf) cancelAnimationFrame(raf); raf = 0; }
  return { add, stop, smooth, outCubic, lerp, mixHex, fmt, STILL };
  }
  const lerp = (a, b, p) => a + (b - a) * p;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function mixHex(a, b, p) {
    if (a === b || !a || !b || a[0] !== '#' || b[0] !== '#') return p < 0.5 ? a : b;
    const x = rgb(a), y = rgb(b);
    return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], p))).join(',') + ')';
  }
  const fmt = (v) => Math.round(v).toLocaleString('en-US');
  window.__motionRunner = runner;
  Object.defineProperty(window, 'Motion', { get: runner, configurable: true });
})();
