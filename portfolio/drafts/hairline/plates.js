/**
 * Plates: the portfolio's platform as a stack of four round plates, one per
 * field, each as thick as the field's share of the fourteen projects, with
 * one dot per project along its front edge. The pointer picks a plate; it
 * slides out of the stack to the side like a drawer, and the plates
 * next to it follow a little, staggered by distance. The slider is how far
 * the picked plate slides, in world units.
 */
const {
  Cam, facing, fit, prism, proj, unproj, circ, tween, tset, tval, tdone,
  mk, place, pointer, put, register, disposer, solid,
} = HL;

const CATS = [["play", 5], ["body", 4], ["finance", 3], ["travel", 2]];   // bottom to top
const R = 60, GAP = 2.4, NUDGE = 4, DIR = [Math.SQRT1_2, -Math.SQRT1_2], REST = [0, -3.5, 2.5, -1.5];   // slides to the right; at rest the plates sit a little off true
const thick = (n) => 5 + n * 2.4;
const shift = (ring, d) => ring.map((q) => ({ u: q.u + DIR[0] * d, v: q.v + DIR[1] * d, nu: q.nu, nv: q.nv }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let OUT = value;
  const ring = circ(R, 64), inner = circ(R - 1.8, 64);
  let z = 0;
  const pl = CATS.map(([name, n], i) => { const p = { i, name, n, z0: z, z1: z + thick(n), o: tween(REST[i]), drawn: NaN }; z = p.z1 + GAP; return p; });
  const ZT = pl[pl.length - 1].z1;

  const C = Cam(45, 0.5, 1.62);
  fit(C, [[-R, -R, 0], [R, R, 0], [R, -R, 0], [-R, R, 0], [-R, -R, ZT], [R + 26, -R - 26, 0], [R + 26, -R - 26, ZT], [-R - 4, R + 4, 0]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // a short stem the stack stands on, so the bottom plate is not lying on nothing
  put(solid(g), prism(P, front, circ(R * 0.42, 48), circ(R * 0.42 - 1.4, 48), -6, 0));
  for (const p of pl) {
    p.el = solid(g);
    p.dots = [];
    for (let k = 0; k < p.n; k++) p.dots.push(mk("circle", { r: 1.25, class: "dot off" }, p.el.g));
  }
  const TOPP = pl[0];

  function draw(p, o) {
    if (o === p.drawn) return; p.drawn = o;
    put(p.el, prism(P, front, shift(ring, o), shift(inner, o), p.z0, p.z1));
    const zm = (p.z0 + p.z1) / 2, span = 0.16 * (p.n - 1);
    p.dots.forEach((el, k) => {
      const a = Math.PI / 4 - span / 2 + (p.n === 1 ? 0 : (span * k) / (p.n - 1));
      place(el, P(Math.cos(a) * R + DIR[0] * o, Math.sin(a) * R + DIR[1] * o, zm));
    });
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const p of pl) { draw(p, tval(p.o, now)); if (!tdone(p.o, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  // hit, on the REST stack: the top plate's lid first, then the side bands of
  // each plate along its front rim, which never move
  const fr = ring.filter(front);
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, ZT);
    if (Math.hypot(x, y) <= R) return pl.length - 1;
    let near = null, dx = 1e9;
    for (const q of fr) { const s = P(q.u, q.v, 0); const d = Math.abs(s[0] - sx); if (d < dx) { dx = d; near = q; } }
    if (!near || dx > 4) return -1;
    for (let i = pl.length - 1; i >= 0; i--) {
      const top = P(near.u, near.v, pl[i].z1 + GAP / 2)[1], bot = P(near.u, near.v, pl[i].z0 - (i ? GAP / 2 : 0))[1];
      if (sy >= top && sy <= bot) return i;
    }
    return -1;
  }

  let act = -2;
  function setActive(i) {
    if (i === act) return;
    const now = performance.now(), from = i >= 0 ? i : act; act = i;
    for (const p of pl) {
      const d = from < 0 ? 0 : Math.abs(p.i - from);
      tset(p.o, REST[p.i] + (i < 0 ? 0 : p.i === i ? OUT : d === 1 ? NUDGE : 0), now, d * 45);
      p.el.sil.classList.toggle("hi", p.i === i);
      const lit = i < 0 ? p === TOPP : p.i === i;
      p.dots.forEach((el) => el.setAttribute("class", lit ? "dot" : "dot off"));
    }
    read.textContent = i < 0 ? "rest" : `${pl[i].name} ${pl[i].n}`;
    B.wake();
  }
  setActive(-1);

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { OUT = v; const i = act; act = -2; setActive(i); }, destroy: bag.dispose };
}

hairline({
  name: "plates",
  means: "Fourteen projects as a stack of four plates, each as thick as its share: the one under the pointer slides out.",
  rules: [1, 2, 6, 10],
  range: [10, 20, 30],
  tour: [[175, 123], [175, 198], [175, 245], null],
  mount,
});
