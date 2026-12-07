/**
 * Cake: the portfolio's platform as a round cake cut in four slices, one per
 * field. A slice is as wide and as tall as the field's share of the fourteen
 * projects, and carries one dot per project. The pointer picks a slice; it
 * slides out from the cake and its neighbours ease apart, staggered by
 * distance. The slider is how far the picked slice slides, in world units.
 */
const {
  Cam, clamp, facing, fillet, fit, prism, proj, unproj, circ, open, ringAt, run, tween, tset, tval, tdone,
  flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const CATS = [["finance", 3], ["travel", 2], ["body", 4], ["play", 5]], TOT = 14;
const R = 66, GAP = 1.8, NUDGE = 4, PR = 76, PB = 5, A0 = 1.05;
const height = (n) => 6 + n * 6.2;

/** A pie slice from the centre, its corners rounded, as ring samples {u, v, nu, nv}. */
function slice(a0, a1, r, inset) {
  const k = Math.max(6, Math.round((a1 - a0) / 0.08)), pts = [[0, 0]];
  for (let i = 0; i <= k; i++) { const a = a0 + ((a1 - a0) * i) / k; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const rad = pts.map((_, i) => (i === 0 ? 4 : i === 1 || i === pts.length - 1 ? 3 : 0.001));
  const f = fillet(pts, rad, 3).filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-3);
  const n = f.length, out = [];
  let area = 0;
  for (let i = 0; i < n; i++) { const p = f[i], q = f[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const s = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const p = f[(i - 1 + n) % n], c = f[i], q = f[(i + 1) % n];
    let nx = s * ((c[1] - p[1]) + (q[1] - c[1])), ny = -s * ((c[0] - p[0]) + (q[0] - c[0]));
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    out.push({ u: c[0] - nx * inset, v: c[1] - ny * inset, nu: nx, nv: ny });
  }
  return out;
}
const shift = (ring, dx, dy) => ring.map((q) => ({ u: q.u + dx, v: q.v + dy, nu: q.nu, nv: q.nv }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let OUT = value;
  const C = Cam(45, 0.5, 1.64);
  fit(C, [[-PR, -PR, -PB], [PR, PR, -PB], [PR, -PR, -PB], [-PR, PR, -PB], [0, 0, height(5)], [PR + 18, PR + 18, 0]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, circ(PR, 64), circ(PR - 2.2, 64), -PB, 0));

  let a = A0;
  const sl = CATS.map(([name, n], i) => {
    const w = (n / TOT) * Math.PI * 2, a0 = a, a1 = a + w, mid = a + w / 2; a = a1;
    const s = { i, name, n, h: height(n), mid, a0, a1, ring: slice(a0, a1, R, 0), inner: slice(a0, a1, R, 1.6), o: tween(GAP), drawn: NaN };
    s.depth = Math.cos(mid) * R * 0.5 + Math.sin(mid) * R * 0.5;
    return s;
  });
  // back to front: the slice whose middle lies farthest from the viewer first
  sl.slice().sort((p, q) => p.depth - q.depth).forEach((s) => {
    s.el = solid(g);
    s.layers = [0.34, 0.62].map(() => mk("path", { class: "nf lo" }, s.el.g));   // the cream between the sponge layers
    s.dots = [];
    for (let k = 0; k < s.n; k++) s.dots.push(flatDot(s.el.g, C, 1.15, "dot off"));
  });
  const TOP = sl.reduce((p, q) => (q.h > p.h ? q : p));

  function draw(s, o) {
    if (o === s.drawn) return; s.drawn = o;
    const dx = Math.cos(s.mid) * o, dy = Math.sin(s.mid) * o;
    const ring = shift(s.ring, dx, dy);
    put(s.el, prism(P, front, ring, shift(s.inner, dx, dy), 0, s.h));
    const side = run(ring, front);
    s.layers.forEach((el, k) => el.setAttribute("d", open(ringAt(P, side, s.h * [0.34, 0.62][k]))));
    const spread = (s.a1 - s.a0) * 0.62;
    s.dots.forEach((el, k) => {
      const t = s.n === 1 ? 0.5 : k / (s.n - 1), an = s.mid - spread / 2 + spread * t;
      place(el, P(Math.cos(an) * R * 0.74 + dx, Math.sin(an) * R * 0.74 + dy, s.h));
    });
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const s of sl) { draw(s, tval(s.o, now)); if (!tdone(s.o, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  // hit: each slice's REST top, at its own height; the highest slice that holds the point wins
  function hit([sx, sy]) {
    let best = -1, bh = -1;
    for (const s of sl) {
      const [x, y] = unproj(C, sx, sy, s.h), px = x - Math.cos(s.mid) * GAP, py = y - Math.sin(s.mid) * GAP;
      let an = Math.atan2(py, px); while (an < s.a0) an += Math.PI * 2;
      if (Math.hypot(px, py) <= R + 2 && an <= s.a1 && s.h > bh) { best = s.i; bh = s.h; }
    }
    return best;
  }

  let act = -2;
  function setActive(i) {
    if (i === act) return;
    const now = performance.now(), from = i >= 0 ? i : act; act = i;
    for (const s of sl) {
      const d = from < 0 ? 0 : Math.min(Math.abs(s.i - from), 4 - Math.abs(s.i - from));
      tset(s.o, i < 0 ? GAP : s.i === i ? GAP + OUT : d === 1 ? GAP + NUDGE : GAP, now, d * 45);
      const lit = i < 0 ? s === TOP : s.i === i;
      s.el.sil.classList.toggle("hi", i >= 0 && s.i === i);
      s.dots.forEach((el) => { el.setAttribute("class", lit ? "dot" : "dot off"); });
    }
    read.textContent = i < 0 ? "rest" : `${sl[i].name} ${sl[i].n}`;
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { OUT = v; const i = act; act = -2; setActive(i); }, destroy: bag.dispose };
}

hairline({
  name: "cake",
  means: "Fourteen projects as a cake in four slices: the slice under the pointer slides out, as tall as its share.",
  rules: [1, 2, 5, 10],
  range: [8, 16, 24],
  tour: [[249, 121], [147, 132], [217, 77], null],
  mount,
});
