/**
 * Pegs: the portfolio's platform as a round dais ringed by fourteen pegs, one
 * per project, in four groups with a gap between fields. The pointer is put
 * on the ground, and each peg rises with its nearness to it, on its own
 * spring, so a hand moving round the ring lifts one field after another. At
 * rest each field's pegs stand as tall as its share, and nearness only lifts. A 3-dot mark rides the
 * peg under the pointer, or the tallest at rest. The slider is the radius.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, circ, spring, stepS,
  flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const CATS = [["finance", 3], ["travel", 2], ["body", 4], ["play", 5]];
const RR = 58, FOOT = 10, HMAX = 58, LIFT = 32, PR = 74, PB = 5, HUB = 26, HUBH = 7, SLOT = 0.36, A0 = 0.5;
const falloff = (u) => (u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let RAD = value, over = null;
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[-PR, -PR, -PB], [PR, PR, -PB], [PR, -PR, -PB], [-PR, PR, -PB], [0, 0, HMAX - 6]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, circ(PR, 64), circ(PR - 2.2, 64), -PB, 0));

  // fourteen slots round the ring, with one empty slot between fields
  const pegs = [];
  let slot = 0;
  CATS.forEach(([name, n], ci) => {
    for (let k = 0; k < n; k++, slot++) {
      const a = A0 + slot * SLOT, x = Math.cos(a) * RR, y = Math.sin(a) * RR;
      const h0 = 8 + n * 3.4 + 2.2 * Math.sin((k + 1) / (n + 1) * Math.PI);   // a field's pegs rise to its middle
      const [ring, inner] = rings(x - FOOT / 2, y - FOOT / 2, x + FOOT / 2, y + FOOT / 2, 3, 1);
      pegs.push({ name, k: k + 1, n, x, y, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), drawn: NaN, key: x + y });
    }
    slot++;
  });
  // the dais the figure stands on, at the middle; painted in depth order with the pegs
  const hub = { key: 0, hub: true };
  const items = pegs.concat([hub]).sort((p, q) => p.key - q.key);
  for (const it of items) {
    it.el = solid(g);
    if (it.hub) put(it.el, prism(P, front, circ(HUB, 48), circ(HUB - 1.6, 48), 0, HUBH));
  }

  const mark = mk("g", {}, g), md = [];
  for (let k = 0; k < 3; k++) md.push(flatDot(mark, C, 0.75, k === 1 ? "dot" : "dot m"));
  const peak = pegs.reduce((p, q) => (q.h0 > p.h0 ? q : p));
  let mc = null, want = peak;

  function drawPeg(p) {
    const h = Math.max(0.6, p.sp.x);
    if (h === p.drawn) return; p.drawn = h;
    put(p.el, prism(P, front, p.ring, p.inner, 0, h));
  }
  function drawMark() {
    if (want !== mc) { mc = want; mc.el.g.after(mark); pegs.forEach((p) => p.el.sil.classList.toggle("hi", over !== null && p === mc)); }
    const h = Math.max(0.6, mc.sp.x);
    md.forEach((el, k) => place(el, P(mc.x + (k - 1) * 2.2, mc.y - (k - 1) * 2.2, h)));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const p of pegs) { if (stepS(p.sp, dt)) m = true; drawPeg(p); }
    drawMark();
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    let best = null, bd = 1e9;
    for (const p of pegs) {
      if (!over) { p.sp.t = p.h0; continue; }
      const d = Math.hypot(p.x - over[0], p.y - over[1]);
      p.sp.t = clamp(p.h0 + LIFT * (falloff(d / RAD) - 0.094) / 0.906, 0, HMAX);   // the rest heights stay; nearness adds on top
      if (d < bd) { bd = d; best = p; }
    }
    if (over && best && bd < RAD) { want = best; read.textContent = `${best.name} ${best.k}/${best.n}`; }
    else { want = peak; read.textContent = "rest"; if (over) for (const p of pegs) p.sp.t = p.h0; }
    mc = null; B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { RAD = v; if (over) retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "pegs",
  means: "Fourteen projects as pegs round a dais, grouped by field: the pegs near the pointer rise.",
  rules: [1, 3, 5, 9],
  range: [24, 40, 60],
  tour: [[193, 206], [294, 161], [166, 115], null],
  mount,
});
