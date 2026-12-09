/* 츄러스 가게 — Barcelona. 어떤 츄러스? → 소스는요? → 몇 개? → she holds what was ordered → 나랑 궁합 → a photo with it.
   The churros are built here for now (star-ridged dough on a little curve); a model per kind can replace each later (CHURRO_GLB). */
window.startChurro = function (host, onExit, getGirl) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const KINDS = [
  { k: "porra",   name: "포라 초코 딥",   sub: "굵고 폭신, 초코에 푹",   dough: "#d9973f", coat: "#4a2716", len: .36, flip: true },
  { k: "relleno", name: "초코 필링 츄로", sub: "속에 초콜릿이 가득",     dough: "#d08c3a", coat: null,      len: .3 },
  { k: "custard", name: "커스터드 필링 츄로", sub: "속에 크림이 가득",    dough: "#f0cf6e", coat: null,      len: .3 },
  { k: "lazo",    name: "츄로 데 라소",   sub: "매듭 모양 바르셀로나식", dough: "#e0a24a", coat: null,      len: .32 },
];
const SAUCES = [
  { k: "choco", name: "초콜라떼",     sub: "진한 스페인식 핫초코", col: "#3b1d10" },
  { k: "dulce", name: "둘세 데 레체", sub: "캐러멜 밀크잼",        col: "#b9722e" },
  { k: "berry", name: "딸기",         sub: "새콤달콤",             col: "#d8324a" },
  { k: "white", name: "화이트 초코",  sub: "부드럽고 달콤",        col: "#f3e6cf" },
  { k: "cafe",  name: "카페 콘 레체", sub: "소스 대신 커피 한 잔", col: "#c08a55", drink: true },
];
const COUNTS = [{ n: .5, name: "반 개" }, { n: 1, name: "한 개" }, { n: 2, name: "두 개" }];
const CHURRO_GLB = { porra: "churro/porra.json?v=1", relleno: "churro/relleno.json?v=1", custard: "churro/custard.json?v=1", lazo: "churro/lazo.json?v=1" };      // her own models, one per kind
const getBuf = window.glbBuf || ((url) => fetch(url).then(r => r.json()).then(o => { const bin = atob(o.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; }).catch(() => null));
const glbCache = {};
function churroModel(kind) {      // the model stood on end, its foot at the origin, scaled to the kind's length
  const url = CHURRO_GLB[kind.k]; if (!url) return Promise.resolve(null);
  return glbCache[kind.k] || (glbCache[kind.k] = Promise.resolve(getBuf(url)).then(buf => buf && new Promise(res => new THREE.GLTFLoader().parse(buf, "", res, () => res(null)))).then(g => {
    if (!g) return null; const sc = g.scene, tip = new THREE.Group(), fit = new THREE.Group(); tip.add(sc); tip.rotation.x = kind.flip ? Math.PI / 2 : -Math.PI / 2; fit.add(tip); fit.updateMatrixWorld(true);      // it was made lying along z
    const bb = new THREE.Box3().setFromObject(fit), k = kind.len / Math.max(.001, bb.max.y - bb.min.y);
    fit.scale.setScalar(k); fit.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k);
    sc.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (o.material) { o.material.metalness = 0; o.material.roughness = Math.max(.45, o.material.roughness ?? .7); } } });
    const out = new THREE.Group(); out.add(fit); return out; }).catch(() => null));
}

const CUP_GLB = { cup: "churro/cup.json?v=1", cafe: "churro/cafe.json?v=1" };
function cupModel(k) {      // a cup on its saucer, standing at the origin, about a hand and a half across
  return glbCache[k] || (glbCache[k] = Promise.resolve(getBuf(CUP_GLB[k])).then(buf => buf && new Promise(res => new THREE.GLTFLoader().parse(buf, "", res, () => res(null)))).then(g => {
    if (!g) return null; const sc = g.scene, fit = new THREE.Group(); fit.add(sc); fit.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(fit), sc1 = .13 / Math.max(.001, bb.max.x - bb.min.x);
    fit.scale.setScalar(sc1); fit.position.set(-(bb.min.x + bb.max.x) / 2 * sc1, -bb.min.y * sc1, -(bb.min.z + bb.max.z) / 2 * sc1);
    sc.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    const out = new THREE.Group(); out.add(fit); return out; }).catch(() => null));
}

root.innerHTML = `<style>
:host { --paper: #fbf8f1; --ink: #2b241e; --ink-soft: #74695d; --accent: #e3a535; --red: #c8343a; --px: "Galmuri11", "Apple SD Gothic Neo", sans-serif; --panel: 236px; user-select: none; -webkit-user-select: none; }
[hidden] { display: none !important; }
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: #3a2416 url("churro/shop.jpg?v=1") center top / cover no-repeat; -webkit-tap-highlight-color: transparent; }
#app::before { content: ""; position: absolute; inset: 0; background: linear-gradient(rgba(40,20,10,.25), rgba(40,20,10,.05) 40%, rgba(40,20,10,.35)); }
/* the churrería: striped awning, sign, counter */
.awning { position: absolute; z-index: 2; left: 0; right: 0; top: 0; height: 74px;
  background: repeating-linear-gradient(90deg, var(--red) 0 28px, #fff6ea 28px 56px); box-shadow: 0 4px 0 rgba(0,0,0,.18); }
.awning::after { content: ""; position: absolute; left: 0; right: 0; bottom: -13px; height: 14px;
  background: radial-gradient(circle at 14px 0, var(--red) 13px, transparent 14px) 0 0 / 56px 14px repeat-x, radial-gradient(circle at 42px 0, #fff6ea 13px, transparent 14px) 0 0 / 56px 14px repeat-x; }
.sign { position: absolute; z-index: 3; left: 50%; top: 84px; transform: translateX(-50%); padding: 5px 14px 4px; background: #2b1a10; color: #ffd98a; font-size: 14px; letter-spacing: 3px; border: 2px solid #ffd98a; box-shadow: 0 3px 0 rgba(0,0,0,.35); white-space: nowrap; }
#stage { position: absolute; z-index: 2; left: 0; right: 0; top: 70px; bottom: var(--panel); }
#stage canvas { display: block; width: 100%; height: 100%; }
.counter { position: absolute; z-index: 3; left: 0; right: 0; bottom: var(--panel); height: 26px; background: linear-gradient(#8a5a34, #6d4426); border-top: 3px solid #b07a4a; box-shadow: 0 -2px 0 rgba(0,0,0,.2); }
.back { position: absolute; z-index: 6; left: 12px; top: 10px; width: 44px; height: 44px; padding: 4px; border: 0; cursor: pointer;
  background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box; background-origin: content-box; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
.back.spin { animation: gSpin .8s steps(16) 1; }
@keyframes gSpin { to { background-position: -576px 0; } }
/* the clerk's line and the choices */
.panel { position: absolute; z-index: 4; left: 0; right: 0; bottom: 0; height: var(--panel); background: var(--paper); border-radius: 14px 14px 0 0; box-shadow: 0 -4px 18px rgba(20,12,6,.25);
  padding: 14px 14px calc(12px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: 10px; }
.q { font-size: 15px; display: flex; align-items: center; gap: 8px; }
.q i { font-style: normal; font-size: 11px; color: #fff; background: var(--red); padding: 3px 6px 2px; }
.opts { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; align-content: start; }
.opts.three { grid-template-columns: 1fr 1fr 1fr; }
.opts button { min-height: 44px; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: #fff; color: var(--ink); font: 13px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.3);
  display: flex; align-items: center; gap: 8px; padding: 6px 8px; text-align: left; touch-action: manipulation; }
.opts button small { display: block; font-size: 10px; color: var(--ink-soft); margin-top: 2px; }
.opts button .sw { flex: none; width: 18px; height: 18px; border: 1.5px solid rgba(0,0,0,.5); border-radius: 50%; }
.opts button.wide { grid-column: 1 / -1; justify-content: center; background: transparent; box-shadow: none; border-style: dashed; color: var(--ink-soft); min-height: 36px; }
.opts.three button { justify-content: center; font-size: 15px; }
.opts button:active { transform: translateY(2px); box-shadow: 0 1px 0 rgba(0,0,0,.3); }
.order { font-size: 11px; color: var(--ink-soft); min-height: 14px; }
/* 궁합 */
.match { text-align: center; display: flex; flex-direction: column; gap: 6px; flex: 1; justify-content: center; }
.match .pct { font-size: 34px; color: var(--red); line-height: 1; }
.match .pct small { font-size: 14px; color: var(--ink); }
.match p { margin: 0; font-size: 12px; line-height: 1.6; color: var(--ink-soft); }
.match p b { color: var(--ink); font-weight: 400; }
.row { display: flex; gap: 8px; justify-content: center; }
.row button { flex: 1; max-width: 140px; height: 40px; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: var(--ink); color: var(--paper); font: 13px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.row button.alt { background: #fff; color: var(--ink); }
.hearts { position: absolute; z-index: 3; pointer-events: none; font-size: 18px; color: #ff6b81; text-shadow: 0 2px 0 rgba(0,0,0,.3); animation: up 1.4s ease-out forwards; }
@keyframes up { to { transform: translateY(-90px) scale(1.4); opacity: 0; } }
/* the photo */
.flash { position: absolute; inset: 0; z-index: 7; background: #fff; opacity: 0; pointer-events: none; }
.flash.on { animation: fl .35s ease-out; }
@keyframes fl { from { opacity: .9; } }
.photo { position: absolute; z-index: 8; inset: 0; display: grid; place-items: center; background: rgba(10,8,6,.6); padding: 16px; }
.photo > div { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.photo img { width: min(78vw, 300px); box-shadow: 0 12px 30px rgba(0,0,0,.5); transform: rotate(-2deg); animation: drop .5s cubic-bezier(.22,1,.36,1); }
@keyframes drop { from { transform: translateY(-30px) rotate(-8deg); opacity: 0; } }
.photo .hint { font-size: 11px; color: #f3e9da; }
.wait { position: absolute; z-index: 5; left: 50%; top: 42%; transform: translateX(-50%); padding: 6px 12px 5px; background: var(--paper); font-size: 12px; }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .hearts, .photo img, .flash.on, .back.spin { animation: none; } }
/* her own churrería: the storefront is the picture, so no drawn awning, sign or counter; she stands under its sign */
.awning, .sign, .counter { display: none; }
#app::before { background: linear-gradient(rgba(20,10,5,0) 55%, rgba(20,10,5,.45)); }
#stage { top: 25%; }
.q .code { margin-left: auto; padding: 3px 0; border: 0; border-bottom: 1px solid var(--ink-soft); background: none; color: var(--ink-soft); font: 11px var(--px); cursor: pointer; }
.field { flex: 1; display: flex; align-items: center; } .field input, .field textarea { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: #fff; color: var(--ink); font: 14px var(--px); resize: none; }
.field textarea { font-size: 12px; line-height: 1.5; } .hint { margin: 0; font-size: 11px; color: var(--ink-soft); text-align: center; }
.match .twist { font-size: 17px; color: var(--ink); } .match .twist b { color: var(--red); }
.match .duo { text-align: left; align-self: center; font-size: 11px; line-height: 1.7; } .match .duo span { display: inline-block; min-width: 44px; margin-right: 8px; padding: 0 5px; background: var(--ink); color: var(--paper); text-align: center; }
.row button { padding: 0 4px; white-space: nowrap; }
</style>
<div id="app">
  <div class="awning"></div><div class="sign">CHURRERÍA</div>
  <div id="stage" aria-hidden="true"></div><div class="counter"></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"></button>
  <p class="wait" id="wait">가게 문 여는 중…</p>
  <div class="panel" id="panel" aria-live="polite"></div>
  <div class="flash" id="flash"></div>
  <div class="photo" id="photo" hidden><div><img id="photoImg" alt="츄러스를 든 사진"><span class="hint">사진을 길게 눌러도 저장돼요</span>
    <div class="row"><button type="button" class="alt" id="photoX">닫기</button><button type="button" id="photoSave">저장</button></div></div></div>
</div>`;
const $ = (id) => root.getElementById(id);
const sfx = (n) => window.sfx?.(n);
let leaving = false;
function exit() { if (leaving) return; leaving = true; const b = $("back"); b.classList.add("spin"); sfx("tap");
  setTimeout(() => { b.classList.remove("spin"); leaving = false; onExit(); }, reduceMotion ? 0 : 420); }
$("back").addEventListener("click", exit);

/* ---------- three: her at the counter ---------- */
const stage = $("stage");
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xfff3e4, 0x6a5040, 1.15));
const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(1.2, 3, 4); scene.add(sun);
const camera = new T.PerspectiveCamera(30, 1, .05, 50);
const H = 1.7;      // her height in this scene
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const top = vis ? vis.top : H, bot = vis ? vis.top - (vis.top - vis.bot) * .72 : H * .4;      // from about her waist up to the top of her head, with room for what she holds
  const span = Math.max((top - bot) * 1.3, (top - bot) * .7 / camera.aspect), cy = (top + bot) / 2 + span * .08;
  const dist = (span / 2) / Math.tan(T.MathUtils.degToRad(camera.fov / 2));
  camera.position.set(0, cy + .05, dist); camera.lookAt(0, cy, 0); camera.updateProjectionMatrix();
}
new ResizeObserver(layout).observe(stage);
const strip = (n) => n.replace(/_\d+$/, "");
/* how tall she really draws (skinned models don't report it): one wide render, then the rows that have her in them */
let vis = null;
function measure() {
  const w = 96, h = 192, span = 6, ly = 2.4, rt = new T.WebGLRenderTarget(w, h), cam = new T.PerspectiveCamera(30, w / h, .05, 80);
  const dist = (span / 2) / Math.tan(T.MathUtils.degToRad(15)); cam.position.set(0, ly, dist); cam.lookAt(0, ly, 0); cam.updateProjectionMatrix();
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(null); rt.dispose();
  let lo = -1, hi = -1; for (let y = 0; y < h; y++) { let any = false; for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 10) { any = true; break; } if (any) { if (lo < 0) lo = y; hi = y; } }
  if (lo < 0) return; const toY = (row) => ly + ((row + .5) / h * 2 - 1) * span / 2; vis = { bot: toY(lo), top: toY(hi) };
}

let girl = null, ready = null;
function load() {
  return ready || (ready = (async () => {
    const g = await getGirl(); if (!g) return false;
    const sc = g.scene; sc.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(sc), k = H / Math.max(.01, bb.max.y - bb.min.y), fit = new T.Group(); fit.add(sc);
    fit.scale.setScalar(k); fit.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k);
    const turn = new T.Group(); turn.add(fit); turn.rotation.y = -.18; scene.add(turn);
    sc.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    const B = {}; sc.traverse(o => { if (o.isBone) { const n = strip(o.name); B[n] = B[n] || o; } });
    const mixer = new T.AnimationMixer(sc), idle = g.animations.find(c => c.name === "Idle") || g.animations[0]; if (idle) mixer.clipAction(idle).play();
    girl = { sc, B, mixer, turn, k, hold: 0, rest: {} }; mixer.update(0); for (const n in HOLD) if (B[n]) girl.rest[n] = B[n].quaternion.clone(); measure();
    return true;
  })());
}
/* her arms, eased in once she has something to hold: right hand up with the churros, left with the sauce cup */
const HOLD = { UpperArm_R: [-.6, .25, -.1], Forearm_R: [-1.45, .2, 0], UpperArm_L: [-.5, -.25, .08], Forearm_L: [-1.3, -.15, 0] };
const tmpQ = new T.Quaternion(), tmpE = new T.Euler();
function holdPose() {      // the holding arms ease to a fixed pose built on how she stood when she came in, whatever her idle is doing
  if (!girl || !girl.hold) return; const a = girl.hold, e = 1 - Math.pow(1 - a, 3);
  for (const n in HOLD) { const b = girl.B[n], r = girl.rest[n]; if (!b || !r) continue; const [x, y, z] = HOLD[n]; if (!hand.sauce && /_L$/.test(n)) continue;
    tmpQ.setFromEuler(tmpE.set(x, y, z, "YZX")).multiply(r); b.quaternion.slerp(tmpQ, a >= 1 ? 1 : Math.min(1, e + .15)); }
}

/* ---------- churros, made here ---------- */
function starShape(r, n = 8) {
  const s = new T.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, rr = i % 2 ? r * .72 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s;
}
function churro(kind, len) {
  const g = new T.Group(), r = kind.fat ? .03 : .022;
  const path = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0), new T.Vector3(.012, len * .5, .004), new T.Vector3(0, len, 0)]);
  const geo = new T.ExtrudeGeometry(starShape(r), { steps: 28, bevelEnabled: false, extrudePath: path });
  const m = new T.MeshStandardMaterial({ color: kind.dough, roughness: .75 }); g.add(new T.Mesh(geo, m));
  for (const y of [0, len]) { const cap = new T.Mesh(new T.CircleGeometry(r, 16), new T.MeshStandardMaterial({ color: kind.fat ? "#f6e3a6" : "#e8b56a", roughness: .8 })); cap.position.y = y; cap.rotation.x = y ? -Math.PI / 2 : Math.PI / 2; g.add(cap); }
  if (kind.coat) { const cpath = new T.CatmullRomCurve3([new T.Vector3(.006, len * .52, .002), new T.Vector3(.008, len * .76, .002), new T.Vector3(0, len + .002, 0)]);
    g.add(new T.Mesh(new T.ExtrudeGeometry(starShape(r * 1.12), { steps: 16, bevelEnabled: false, extrudePath: cpath }), new T.MeshStandardMaterial({ color: kind.coat, roughness: .35 }))); }
  if (kind.dots) { const dm = new T.MeshStandardMaterial({ color: kind.dots, roughness: .9 }), dg = new T.BoxGeometry(.006, .006, .006);
    for (let i = 0; i < 70; i++) { const y = Math.random() * len, a = Math.random() * 6.28, d = new T.Mesh(dg, dm); d.position.set(Math.cos(a) * r * .95, y, Math.sin(a) * r * .95); d.rotation.set(a, y * 9, 0); g.add(d); } }
  return g;
}
function sauceCup(s) {
  const g = new T.Group();
  const cup = new T.Mesh(new T.CylinderGeometry(.05, .038, .07, 20, 1, true), new T.MeshStandardMaterial({ color: "#fffaf2", roughness: .9, side: T.DoubleSide })); g.add(cup);
  const band = new T.Mesh(new T.CylinderGeometry(.0505, .046, .022, 20, 1, true), new T.MeshStandardMaterial({ color: "#c8343a", roughness: .8, side: T.DoubleSide })); band.position.y = -.006; g.add(band);
  const top = new T.Mesh(new T.CircleGeometry(.047, 20), new T.MeshStandardMaterial({ color: s.col, roughness: .25 })); top.rotation.x = -Math.PI / 2; top.position.y = .026; g.add(top);
  return g;
}
const hand = { churros: null, sauce: null };
const hp = new T.Vector3();
function follow() {      // the props stay upright, held at her fists (just in front of them, toward the camera)
  if (!girl) return; girl.sc.updateMatrixWorld(true);
  for (const [k, b, dx] of [["churros", "Hand_R", 0], ["sauce", "Hand_L", 0]]) { const o = hand[k], bone = girl.B[b]; if (!o || !bone) continue;
    bone.getWorldPosition(hp); o.position.set(hp.x + dx, hp.y - .02, hp.z + .12); o.visible = girl.hold > .5; }
}
function clearHands() { for (const k of ["churros", "sauce"]) if (hand[k]) { hand[k].parent && hand[k].parent.remove(hand[k]); hand[k] = null; } }
async function giveOrder(o) {
  clearHands(); if (!girl) return;
  const model = await churroModel(o.kind); if (order.kind !== o.kind || order.count !== o.count) return;      // she changed her mind while it loaded
  clearHands();
  const grp = new T.Group(), n = Math.ceil(o.count.n), len = o.kind.len || .23;      // half an order still gets a whole one
  for (let i = 0; i < n; i++) { const c = model ? model.clone(true) : churro(o.kind, len);
    c.rotation.z = n > 1 ? (i ? -.32 : .32) : 0; c.position.x = n > 1 ? (i ? -.04 : .04) : 0; c.position.z = i * .02; grp.add(c); }
  const big = vis ? (vis.top - vis.bot) / 1.25 : 1.4;      // a churro is about a forearm long next to her
  const wrapR = new T.Group(); wrapR.add(grp); grp.position.y = -len * .28; wrapR.scale.setScalar(big); wrapR.rotation.set(.1, .25, .06); scene.add(wrapR); hand.churros = wrapR;
  const cm = await cupModel(o.sauce.drink ? "cafe" : "cup"); if (order.kind !== o.kind || order.sauce !== o.sauce) return;
  let cup = cm ? cm.clone(true) : sauceCup(o.sauce);
  if (cm && !o.sauce.drink) cup.traverse(m => { if (m.isMesh && /Chocolate/.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set(o.sauce.col); } });      // the same cup, filled with the sauce she chose
  const wrapL = new T.Group(); wrapL.add(cup); cup.position.y = .01; cup.rotation.x = cm ? .5 : 0; wrapL.scale.setScalar(big); scene.add(wrapL); hand.sauce = wrapL;
  girl.hold = .001;
}

/* ---------- the order, step by step ---------- */
const order = {};
const panel = $("panel");
function step(q, opts, cls, extra) {
  panel.innerHTML = `<div class="q"><i>점원</i><span>${q}</span></div><div class="order" id="ord">${orderLine()}</div><div class="opts ${cls || ""}"></div>`;
  const box = panel.querySelector(".opts");
  for (const o of opts) { const b = document.createElement("button"); b.type = "button"; if (o.wide) b.className = "wide";
    b.innerHTML = (o.col ? `<span class="sw" style="background:${o.col}"></span>` : "") + `<span>${o.name}${o.sub ? `<small>${o.sub}</small>` : ""}</span>`;
    b.addEventListener("click", () => { sfx("select"); o.go(); }); box.append(b); }
  if (extra) extra(box);
}
const orderLine = () => [order.kind && order.kind.name, order.sauce && order.sauce.name, order.count && order.count.name].filter(Boolean).join(" · ");
function askKind() {
  for (const k in order) delete order[k]; clearHands(); if (girl) girl.hold = 0;
  step(from ? `${esc(fromName())}님이 츄러스를 보냈어요! 뭘로 드릴까요?` : "어떤 츄러스로 드릴까요?", KINDS.map(k => ({ name: k.name, sub: k.sub, col: k.coat || k.dough, go: () => { order.kind = k; askSauce(); } }))
    .concat([{ name: "아니 괜찮아요", wide: true, go: exit }]), "", (box) => {
      if (from) return; const b = document.createElement("button"); b.type = "button"; b.className = "code"; b.textContent = "받은 코드가 있어요"; b.addEventListener("click", () => { sfx("tap"); askCode(); }); panel.querySelector(".q").append(b); });
}
/* ---------- 츄러스 궁합: an order travels as a short code (and a link, where the page has one); whoever gets it orders too, and the two orders are matched ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const codeOf = (o, name) => [o.kind.k, o.sauce.k, o.count.n].join("-") + (name ? "-" + name : "");
function parseCode(c) {
  const m = String(c || "").trim().match(/([a-z]+)-([a-z]+)-(0?\.5|1|2)(?:-(.{1,20}))?$/i); if (!m) return null;
  const kind = KINDS.find(k => k.k === m[1].toLowerCase()), sauce = SAUCES.find(x => x.k === m[2].toLowerCase()), count = COUNTS.find(x => x.n === +m[3]);
  return kind && sauce && count ? { kind, sauce, count, name: (m[4] || "").trim() } : null;
}
let from = null;
try { const q = new URLSearchParams(location.search).get("churro") || (location.hash.match(/churro=([^&]+)/) || [])[1]; if (q) from = parseCode(decodeURIComponent(q)); } catch (e) {}
const fromName = () => (from && from.name) || "친구";
const myName = { get: () => { try { return localStorage.getItem("churroName") || ""; } catch (e) { return ""; } }, set: (v) => { try { localStorage.setItem("churroName", v); } catch (e) {} } };
const PAIRS = [["choco", "white"], ["dulce", "cafe"], ["choco", "cafe"], ["berry", "white"], ["relleno", "custard"], ["porra", "lazo"]];
const pairs = (a, b) => PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
function matchOf(a, b) {      // the same two orders always give the same answer, whoever sent first
  let p = 52; const why = [];
  if (a.kind === b.kind) { p += 22; why.push(`둘 다 ${a.kind.name}! 취향이 똑같아요`); } else if (pairs(a.kind.k, b.kind.k)) { p += 16; why.push("하나씩 나눠 먹기 딱 좋은 조합"); } else { p += 8; why.push("서로 다른 걸 골라서 한 입씩 바꿔 먹어요"); }
  if (a.sauce === b.sauce) { p += 14; why.push(`${a.sauce.name}에서 마음이 통했어요`); } else if (pairs(a.sauce.k, b.sauce.k)) { p += 11; why.push(`${a.sauce.name}와 ${b.sauce.name}, 같이 두면 더 맛있어요`); } else p += 5;
  p += a.count === b.count ? 6 : a.count.n + b.count.n === 2.5 ? 4 : 2;
  let h = 7; for (const c of [codeOf(a), codeOf(b)].sort().join("|")) h = (h * 31 + c.charCodeAt(0)) % 997;
  p = Math.min(99, p + h % 6);
  const tier = p >= 90 ? "천생연분 츄러스 짝꿍" : p >= 80 ? "같이 줄 서도 즐거운 사이" : p >= 70 ? "달콤하게 잘 맞는 사이" : "달라서 더 재미있는 사이";
  return { p, tier, why: why.slice(0, 2) };
}
function askCode(bad) {
  panel.innerHTML = `<div class="q"><i>점원</i><span>${bad ? "코드를 다시 확인해 주세요" : "받은 코드를 알려주세요"}</span></div>
    <div class="field"><input id="codeIn" type="text" inputmode="latin" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="예: porra-choco-1"></div>
    <div class="row"><button type="button" class="alt" id="cBack">돌아가기</button><button type="button" id="cOk">확인</button></div>`;
  $("cBack").addEventListener("click", () => { sfx("tap"); askKind(); });
  $("cOk").addEventListener("click", () => { const f = parseCode($("codeIn").value); if (!f) { sfx("tap"); return askCode(true); } sfx("select"); from = f; askKind(); });
}
function askSend() {
  panel.innerHTML = `<div class="q"><i>점원</i><span>누가 보내는 걸로 할까요?</span></div>
    <div class="field"><input id="nameIn" type="text" maxlength="12" autocomplete="off" placeholder="내 이름 (안 써도 돼요)" value="${esc(myName.get())}"></div>
    <div class="row"><button type="button" class="alt" id="sBack">돌아가기</button><button type="button" id="sGo">보내기</button></div>`;
  $("sBack").addEventListener("click", () => { sfx("tap"); served(true); });
  $("sGo").addEventListener("click", async () => {
    sfx("select"); const name = $("nameIn").value.trim().replace(/-/g, " "); myName.set(name);
    const code = codeOf(order, name), base = /^https?:$/.test(location.protocol) && !/claude|anthropic|usercontent/.test(location.hostname) ? location.origin + location.pathname : "";
    const url = base ? base + "?churro=" + encodeURIComponent(code) : "", text = `${name || "내"}${name ? "님이" : "가"} 츄러스를 골랐어요. 나랑 츄러스 궁합 볼래?` + (url ? "" : `\n코드: ${code}`);
    let how = ""; try { if (navigator.share) { await navigator.share(url ? { text, url } : { text }); how = "보냈어요!"; } } catch (e) { how = ""; }
    if (!how) { try { await navigator.clipboard.writeText(url ? text + "\n" + url : text); how = "복사했어요! 친구에게 붙여넣어 보내세요"; } catch (e) { how = "아래 글을 길게 눌러 복사해 보내세요"; } }
    panel.innerHTML = `<div class="q"><i>점원</i><span>${how}</span></div><div class="field"><textarea id="sendTxt" readonly rows="3">${esc(url ? text + "\n" + url : text)}</textarea></div>
      <p class="hint">친구가 츄러스를 고르면 둘의 궁합이 나와요</p><div class="row"><button type="button" class="alt" id="sDone">돌아가기</button></div>`;
    $("sDone").addEventListener("click", () => { sfx("tap"); served(true); });
  });
}
function askSauce() { step("소스는요?", SAUCES.map(s => ({ name: s.name, sub: s.sub, col: s.col, wide: s.wide, go: () => { order.sauce = s; askCount(); } }))); }
function askCount() { step("몇 개 주문하세요?", COUNTS.map(c => ({ name: c.name, go: () => { order.count = c; served(); } })), "three"); }
/* 나랑 궁합: the same order always gives the same answer */
const LINES = {
  porra: ["통 크게 즐기는 사람!", "단 거 앞에서 솔직한 타입이에요"], relleno: ["반전 매력을 좋아하는 사람", "겉보다 속이 중요한 거 알아요"],
  custard: ["부드러운 게 최고인 사람", "달콤한 크림 같은 하루를 좋아해요"],
  lazo: ["정석을 아는 낭만파", "골목 산책에 딱 맞는 짝꿍이에요"] };
function served(again) {
  if (!again) { giveOrder(order); sfx("find"); }
  const L = LINES[order.kind.k], line = (o) => `${o.kind.name} · ${o.sauce.name} · ${o.count.name}`;
  if (from) {      // someone sent theirs: the two orders, matched
    const m = matchOf(from, order); order.pct = m.p; order.cap = `${fromName()} ♥ 나 츄러스 궁합 ${m.p}%`;
    panel.innerHTML = `<div class="match"><div class="pct">${m.p}<small>%</small></div><p><b>${esc(fromName())} ♥ 나</b> · ${m.tier}</p>
      <p class="duo"><span>${esc(fromName())}</span>${line(from)}<br><span>나</span>${line(order)}</p><p>${m.why.join(". ")}.</p></div>
      <div class="row"><button type="button" class="alt" id="re">다시</button><button type="button" class="alt" id="shot">사진</button><button type="button" id="send">나도 보내기</button></div>`;
  } else {      // on her own: it was a test all along
    order.pct = 0; order.cap = "누구랑 잘 맞을까? 츄러스 궁합 테스트";
    panel.innerHTML = `<div class="match"><div class="q" style="justify-content:center"><i>점원</i><span>나왔습니다! 그런데 사실…</span></div>
      <p class="twist">이건 <b>츄러스 궁합 테스트</b>였어요</p><p>${L[0]}. ${L[1]}.<br>친구에게 보내면, 친구가 고른 츄러스와 궁합이 나와요.</p></div>
      <div class="row"><button type="button" class="alt" id="re">다시</button><button type="button" class="alt" id="shot">사진</button><button type="button" id="send">친구에게 보내기</button></div>`;
  }
  $("re").addEventListener("click", () => { sfx("tap"); askKind(); });
  $("shot").addEventListener("click", photo);
  $("send").addEventListener("click", () => { sfx("select"); askSend(); });
  if (!again) hearts();
}
function hearts() { if (reduceMotion) return; for (let i = 0; i < 6; i++) setTimeout(() => { const e = document.createElement("div"); e.className = "hearts"; e.textContent = "♥";
  e.style.left = (40 + Math.random() * 20) + "%"; e.style.top = (40 + Math.random() * 15) + "%"; $("app").append(e); setTimeout(() => e.remove(), 1500); }, i * 130); }

/* ---------- a photo: the shop, her and the churros, in a polaroid ---------- */
let bgImg = null;
const bgReady = new Promise(r => { const im = new Image(); im.onload = () => { bgImg = im; r(); }; im.onerror = r; im.src = "churro/shop.jpg?v=1"; });
let photoURL = "";
async function photo() {
  sfx("tap"); const fl = $("flash"); fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on");
  await bgReady; renderer.render(scene, camera);
  const src = renderer.domElement, W = 600, P = 34, ph = 600, c = document.createElement("canvas"); c.width = W + P * 2; c.height = ph + P + 120;
  const x = c.getContext("2d"); x.fillStyle = "#fbf8f1"; x.fillRect(0, 0, c.width, c.height);
  x.save(); x.beginPath(); x.rect(P, P, W, ph); x.clip();
  if (bgImg) { const r = Math.max(W / bgImg.width, ph / bgImg.height); x.drawImage(bgImg, P + (W - bgImg.width * r) / 2, P, bgImg.width * r, bgImg.height * r); }
  x.fillStyle = "rgba(255,240,220,.12)"; x.fillRect(P, P, W, ph);
  const r2 = Math.max(W / src.width, ph / src.height); x.drawImage(src, P + (W - src.width * r2) / 2, P + (ph - src.height * r2) / 2, src.width * r2, src.height * r2);
  x.restore();
  x.fillStyle = "#2b241e"; x.font = '30px "Galmuri11", sans-serif'; x.textAlign = "center";
  x.fillText(`바르셀로나 · ${order.kind.name} 츄러스`, c.width / 2, ph + P + 52);
  x.fillStyle = "#c8343a"; x.font = '24px "Galmuri11", sans-serif'; x.fillText(order.cap || "", c.width / 2, ph + P + 92);
  photoURL = c.toDataURL("image/jpeg", .9); $("photoImg").src = photoURL;
  setTimeout(() => { $("photo").hidden = false; sfx("find"); }, reduceMotion ? 0 : 260);
}
$("photoX").addEventListener("click", () => { sfx("tap"); $("photo").hidden = true; });
$("photoSave").addEventListener("click", () => { sfx("select"); const a = document.createElement("a"); a.href = photoURL; a.download = "barcelona_churros.jpg"; document.body.append(a); a.click(); a.remove(); });

/* ---------- loop ---------- */
const clock = new T.Clock();
let shown = false, raf = 0;
function frame() {
  raf = shown ? requestAnimationFrame(frame) : 0;
  const dt = Math.min(.05, clock.getDelta());
  if (girl) { girl.mixer.update(dt); if (girl.hold && girl.hold < 1) girl.hold = Math.min(1, girl.hold + dt / .5); holdPose(); follow(); }
  renderer.render(scene, camera);
}
return {
  show() { host.hidden = false; layout(); shown = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame);
    $("photo").hidden = true; $("wait").hidden = !!girl; askKind();
    load().then(ok => { $("wait").hidden = ok; if (!ok) $("wait").textContent = "불러오지 못했어요"; layout(); }); },
  hide() { shown = false; },
  _debug: { order, KINDS, SAUCES, COUNTS, get girl() { return girl; }, pick: (a, b, c) => { order.kind = KINDS[a]; order.sauce = SAUCES[b]; order.count = COUNTS[c]; served(); }, photo, matchOf, parseCode, askSend, askKind, set from(c) { from = c ? parseCode(c) : null; }, get from() { return from; } }
};
};
