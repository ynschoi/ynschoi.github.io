/* 린자니 1일차 — a side-on climb from Senaru village to Senaru crater camp (2,641 m), as she went.
   The pickup truck takes her from the village to the forest gate; from there she walks.
   Pisang goreng fill her jump energy (a big jump costs some; with none left she only hops). Monkeys go for the pisang goreng:
   touch one and it takes some, land on its head and it runs off (and drops what it took). Tents fill her walk energy and are where she
   starts again after a fall. The last tent is the camp. Her: her own trekking model (a fresh copy from the app). */
window.startRinjani = function (host, onExit, getGirl) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pix = (rows, cols) => { let r = ""; rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x]; if (c === ".") continue; let w = 1; while (row[x + w] === c) w++;
  r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${cols[c]}"/>`; x += w - 1; } });
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
const ICON = {
  pisang: pix(["....oooo....", "..oo####oo..", ".o##+##+##o.", "o#+######+#o", "o####+#####o", ".o##+###+#o.", "..oo####oo..", "....oooo...."], { o: "#7a4a12", "#": "#d99a2b", "+": "#f3c15a" }),
  boot: pix(["..####....", "..####....", "..#++#....", "..####....", "..######..", "..#######.", ".#########", ".oooooooooo"], { "#": "#5a4a3c", "+": "#8b7a68", o: "#2a2018" }),
  left: pix(["....##", "...###", "..####", ".#####", "######", ".#####", "..####", "...###", "....##"], { "#": "currentColor" }),
  right: pix(["##....", "###...", "####..", "#####.", "######", "#####.", "####..", "###...", "##...."], { "#": "currentColor" }),
  up: pix(["....##....", "...####...", "..######..", ".########.", "##########", "...####...", "...####...", "...####..."], { "#": "currentColor" }) };
root.innerHTML = `<style>
:host { --paper: #fbf8f1; --ink: #2b241e; --ink-soft: #74695d; --accent: #e3a535; --px: "Galmuri11", "Apple SD Gothic Neo", sans-serif; --panel: 150px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[hidden] { display: none !important; }
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: linear-gradient(#bfe0e6 0%, #dcebd9 55%, #b9cfa4 100%); -webkit-tap-highlight-color: transparent; touch-action: none; }
#stage { position: absolute; left: 0; right: 0; top: 0; bottom: var(--panel); }
#stage canvas { display: block; width: 100%; height: 100%; }
.back { position: absolute; z-index: 6; left: 12px; top: calc(12px + env(safe-area-inset-top, 0px)); width: 40px; height: 40px; padding: 2px; border: 0; background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box; background-origin: content-box; cursor: pointer; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
.back.spin { animation: gSpin .8s steps(16) 1; } @keyframes gSpin { to { background-position: -576px 0; } }
.hud { position: absolute; z-index: 5; left: 62px; right: 12px; top: calc(12px + env(safe-area-inset-top, 0px)); display: grid; gap: 5px; pointer-events: none; }
.where { font-size: 11px; color: var(--ink); background: rgba(251,248,241,.85); border: 1.5px solid rgba(40,40,40,.8); padding: 3px 7px 2px; justify-self: start; }
.meter { display: grid; grid-template-columns: 18px 34px 1fr; align-items: center; gap: 5px; font-size: 10px; background: rgba(251,248,241,.85); border: 1.5px solid rgba(40,40,40,.8); padding: 3px 6px; }
.meter svg { width: 18px; height: 14px; } .meter b { font-weight: 400; color: var(--ink); }
.bar { height: 9px; background: rgba(20,16,12,.45); border: 1.5px solid rgba(20,16,12,.85); }
.bar i { display: block; height: 100%; width: 50%; background: #e9b13c; transition: width .15s; }
.bar.walk i { background: #6fc06a; } .bar.low i { background: #e0604f; }
.panel { position: absolute; left: 0; right: 0; bottom: 0; height: var(--panel); padding: 14px 14px calc(14px + env(safe-area-inset-bottom, 0px)); box-sizing: border-box; display: flex; gap: 10px; align-items: stretch; background: #2a2119; border-top: 3px solid #120d09; }
.panel button { flex: 1; border: 2px solid #000; border-radius: 0; background: #e9e1d2; color: #2b241e; box-shadow: 0 5px 0 #000; font: 14px var(--px); cursor: pointer; display: grid; place-items: center; touch-action: none; }
.panel button svg { width: 26px; height: 32px; } .panel button.jump svg { width: 30px; height: 24px; }
.panel button.jump { flex: 1.6; background: #e9b13c; display: flex; flex-direction: column; gap: 4px; }
.panel button.down { transform: translateY(4px); box-shadow: 0 1px 0 #000; }
.panel button:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.fx { position: absolute; z-index: 4; transform: translate(-50%, -100%); white-space: nowrap; font-size: 12px; color: #fff; text-shadow: 0 1px 0 #000, 0 0 3px rgba(0,0,0,.6); pointer-events: none; animation: fxUp 1s ease-out forwards; }
.fx.bad { color: #ffb2a8; } .fx.good { color: #ffe08a; }
@keyframes fxUp { from { opacity: 0; margin-top: 6px; } 15% { opacity: 1; } to { opacity: 0; margin-top: -26px; } }
.card { position: absolute; z-index: 8; inset: 0; display: grid; place-items: center; background: rgba(10,8,6,.5); padding: 16px; }
.card > div { width: min(88%, 320px); background: var(--paper); padding: 16px 16px 14px; text-align: center; border: 2px solid #000; box-shadow: 0 6px 0 #000; }
.card small { display: block; font-size: 10px; letter-spacing: 1px; color: var(--ink-soft); }
.card h2 { margin: 4px 0 6px; font-size: 22px; font-weight: 400; } .card p { margin: 0 0 4px; font-size: 12px; line-height: 1.6; color: var(--ink-soft); } .card p b { color: var(--ink); font-weight: 400; }
.card ul { margin: 8px 0 4px; padding: 0; list-style: none; text-align: left; font-size: 12px; line-height: 1.5; } .card li { display: grid; grid-template-columns: 22px 1fr; gap: 6px; align-items: center; margin: 5px 0; } .card li svg { width: 20px; height: 16px; }
.card .row { display: flex; gap: 8px; justify-content: center; margin-top: 10px; }
.card button { min-width: 96px; height: 38px; border: 2px solid #000; border-radius: 0; background: var(--ink); color: var(--paper); font: 14px var(--px); cursor: pointer; box-shadow: 0 4px 0 #000; }
.card button.alt { background: #fff; color: var(--ink); } .card button:active { transform: translateY(3px); box-shadow: 0 1px 0 #000; }
.wait { position: absolute; z-index: 7; inset: 0; display: grid; place-items: center; font-size: 13px; color: var(--ink-soft); }
@media (prefers-reduced-motion: reduce) { .back.spin, .fx { animation: none; } }
</style>
<div id="app">
  <div id="stage"></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"></button>
  <div class="hud">
    <div class="where" id="where">1일차 · 세나루 마을</div>
    <div class="meter">${ICON.pisang}<b>점프</b><div class="bar" id="jBar"><i></i></div></div>
    <div class="meter">${ICON.boot}<b>걷기</b><div class="bar walk" id="wBar"><i></i></div></div>
  </div>
  <div class="panel">
    <button type="button" data-k="L" aria-label="왼쪽">${ICON.left}</button><button type="button" data-k="R" aria-label="오른쪽">${ICON.right}</button>
    <button type="button" class="jump" data-k="J">${ICON.up}<span>점프</span></button>
  </div>
  <div class="wait" id="wait">불러오는 중…</div>
  <div class="card" id="intro" hidden><div><small>LOMBOK · RINJANI</small><h2>린자니 1일차</h2><p>세나루 마을 → 세나루 캠프 2,641m</p>
    <ul><li>${ICON.right}<span>트럭 타고 숲 입구까지 가요</span></li><li>${ICON.pisang}<span>피상고렝을 먹으면 점프 힘이 차요. 원숭이 조심!</span></li><li>${ICON.boot}<span>텐트에 들어가면 걷기 힘이 차요</span></li></ul>
    <div class="row"><button type="button" id="go">출발</button></div></div></div>
  <div class="card" id="end" hidden><div><small>DAY 1 · 2,641 MDPL</small><h2 id="endT">세나루 캠프 도착</h2><p id="endP"></p>
    <div class="row"><button type="button" class="alt" id="out">지구로</button><button type="button" id="again">다시</button></div></div></div>
</div>`;
const $ = (id) => root.getElementById(id);
const sfx = (n) => window.sfx?.(n);
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let leaving = false;
function exit() { if (leaving) return; leaving = true; const b = $("back"); b.classList.add("spin"); sfx("tap"); input.L = input.R = false;
  setTimeout(() => { b.classList.remove("spin"); leaving = false; onExit(); }, reduceMotion ? 0 : 420); }
$("back").addEventListener("click", exit);
$("out").addEventListener("click", () => { sfx("tap"); exit(); });
$("again").addEventListener("click", () => { sfx("select"); $("end").hidden = true; reset(); });
$("go").addEventListener("click", () => { sfx("select"); $("intro").hidden = true; G.on = true; });

/* ---------- three ---------- */
const stage = $("stage");
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.fog = new T.Fog(0xd6e6d8, 19, 42);
scene.add(new T.HemisphereLight(0xfffbf0, 0x5d6a4a, 1.05));
const sun = new T.DirectionalLight(0xffffff, .75); sun.position.set(2, 5, 6); scene.add(sun);
const camera = new T.PerspectiveCamera(36, 1, .1, 90);
const mats = {}; const mat = (c) => mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c }));
const box = (w, h, d, c, x, y, z, parent) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); (parent || scene).add(m); return m; };
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.magFilter = T.NearestFilter; return t; };
const sign = (w, h, bg, fg, lines, x, y, z, edge) => { const t = canvasTex(w * 64, h * 64, (g, W, H) => { g.fillStyle = edge || "#2a2018"; g.fillRect(0, 0, W, H); g.fillStyle = bg; g.fillRect(4, 4, W - 8, H - 8);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; lines.forEach(([txt, size], i) => { g.font = `${size}px Galmuri11, sans-serif`; g.fillText(txt, W / 2, H * (i + .5) / lines.length); }); });
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); scene.add(m); return m; };

/* ---------- the course: solid boxes she stands on (x0..x1, top y), gaps are falls ---------- */
const solids = [];
const DEPTH = 1.6;
function ground(x0, x1, y, kind) {      // a stretch of trail: grass or road on top, earth below
  const w = x1 - x0, cx = (x0 + x1) / 2, top = kind === "road" ? 0x8c8577 : kind === "rock" ? 0x8e8a80 : 0x6fae4c, dirt = kind === "road" ? 0x6b6155 : 0x7a5134;
  box(w, .14, DEPTH, top, cx, y - .07, 0); box(w, 6, DEPTH, dirt, cx, y - 3.14, 0);
  for (let x = x0 + .3; x < x1 - .2; x += .55 + rnd() * .5) box(.18 + rnd() * .2, .1, .1, kind === "road" ? 0x7a7366 : 0x5e3f28, x, y - .3 - rnd() * 1.4, DEPTH / 2 + .01);      // pebbles in the earth
  solids.push({ x0, x1, y0: y - 6, y1: y });
}
function log(x, y, h) { const m = box(.5, h, DEPTH * .9, 0x6b4a2e, x, y + h / 2, 0); box(.52, .06, DEPTH * .92, 0x4e8a3a, x, y + h - .03, 0); solids.push({ x0: x - .25, x1: x + .25, y0: y, y1: y + h }); return m; }
function rock(x0, x1, y0, y1) { box(x1 - x0, y1 - y0, DEPTH, 0x8e8a80, (x0 + x1) / 2, (y0 + y1) / 2, 0); box(x1 - x0, .08, DEPTH, 0x6fae4c, (x0 + x1) / 2, y1 - .04, 0); solids.push({ x0, x1, y0, y1 }); }
function tree(x, z, h, dark) {
  const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  box(.22 + rnd() * .12, h, .22, dark ? 0x4a3a2a : 0x6b5440, 0, h / 2 - 1, 0, g);
  const leaf = dark ? [0x2f5a2c, 0x3b6e33, 0x27492a] : [0x4f8f3c, 0x5fa548, 0x3f7a33];
  for (let i = 0; i < 3; i++) box(1 + rnd() * .9, .7 + rnd() * .5, 1, leaf[i], (rnd() - .5) * .6, h - 1.1 + i * .45, (rnd() - .5) * .3, g);
  return g; }
function fern(x, y, z) { for (let i = 0; i < 3; i++) { const b = box(.08, .5 + rnd() * .3, .08, 0x5a9a3e, x + (i - 1) * .12, y + .25, z); b.rotation.z = (i - 1) * .5; } }

/* village and road → the truck */
ground(-8, 46, 0, "road");
for (let x = -6; x < 40; x += 3 + rnd() * 2) { const hx = x, hz = -2.2 - rnd() * 1.5, hh = 1.1 + rnd() * .5;      // houses and avocado trees along the road
  if (rnd() < .5) { box(1.6, hh, 1.2, [0xd9c7a6, 0xc98f6b, 0xe3dccb][Math.floor(rnd() * 3)], hx, hh / 2, hz); const roof = box(1.9, .3, 1.5, 0x8a3b2a, hx, hh + .15, hz); roof.rotation.z = .02; }
  else tree(hx, hz, 2.4 + rnd() * 1.4, false); }
box(60, .02, 4, 0x8fbf6a, 19, -.01, -2.4);      // verge
/* Pintu Senaru: the yellow gate where the forest starts */
{ const arch = new T.Mesh(new T.TorusGeometry(1.9, .13, 6, 24, Math.PI), mat(0xe3b62c)); arch.position.set(42.6, .4, -1.3); scene.add(arch);
  box(.24, 2.3, .24, 0xa08a5a, 40.7, 1.15, -1.3); box(.24, 2.3, .24, 0xa08a5a, 44.5, 1.15, -1.3);
  sign(2.6, .42, "#e3b62c", "#3a3020", [["TAMAN NASIONAL GUNUNG RINJANI", 13]], 42.6, 2.45, -1.2);
  sign(1.6, .36, "#e3b62c", "#3a3020", [["PINTU SENARU", 18]], 42.6, 1.85, -1.2); }

/* the forest: up from the gate to the crater rim */
ground(46, 52, 0); ground(52, 62, .35); log(60, .35, .7);
ground(62, 74, .7); ground(75.2, 86, 1.0); rock(86, 88, 1.0, 1.6); ground(88, 104, 1.6);
ground(104, 108, 2.0); ground(108, 112, 2.4); ground(113.2, 126, 2.6); log(123, 2.6, .7);
ground(126, 128, 3.0); ground(128, 140, 3.4); ground(140, 152, 3.5);
const groundAt = (x) => { let y = -9; for (const s of solids) if (x >= s.x0 && x <= s.x1 && s.y1 > y && s.y0 < s.y1 - .5) y = Math.max(y, s.y1); return y; };
for (let x = 44; x < 140; x += .9 + rnd() * .8) { const gy = groundAt(x); tree(x, -1.6 - rnd() * 5, 3.2 + rnd() * 2.8 + Math.max(0, gy), rnd() < .5); }
for (let x = 47; x < 138; x += 2.5 + rnd() * 3) { const gy = groundAt(x); if (gy > -5) fern(x, gy, DEPTH / 2 + .1); }
/* out of the trees at the top: the crater lake below, far off */
{ const lake = canvasTex(256, 96, (g, W, H) => { g.fillStyle = "#7f8f86"; g.beginPath(); g.moveTo(0, 40); g.lineTo(60, 22); g.lineTo(120, 30); g.lineTo(180, 18); g.lineTo(W, 34); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.fillStyle = "#5aa3a8"; g.beginPath(); g.ellipse(W * .52, 66, 92, 18, 0, 0, 7); g.fill(); g.fillStyle = "#5c5550"; g.beginPath(); g.moveTo(108, 70); g.lineTo(130, 50); g.lineTo(150, 70); g.fill(); });
  const m = new T.Mesh(new T.PlaneGeometry(64, 24), new T.MeshBasicMaterial({ map: lake, fog: false, transparent: true })); m.position.set(150, 9, -16); scene.add(m); }
for (let x = 140; x < 152; x += 1.1) box(.1, .25 + rnd() * .2, .1, 0xc9b45a, x, 3.6, .5 + rnd() * .4);      // dry grass at the rim

/* ---------- things on the way ---------- */
const items = [], monkeys = [], tents = [];
function pisang(x, y) { const g = new T.Group(); g.position.set(x, y, 0); scene.add(g);
  const b = box(.42, .16, .22, 0xd99a2b, 0, 0, 0, g); b.rotation.z = .25; box(.3, .06, .23, 0xf3c15a, .02, .07, 0, g).rotation.z = .25; box(.1, .1, .1, 0x7a4a12, -.2, -.05, 0, g);
  items.push({ g, x, y, taken: false }); }
function monkey(x, range) { const y = groundAt(x), g = new T.Group(); g.position.set(x, y, .1); scene.add(g);
  const body = box(.42, .38, .32, 0x6e5f4c, 0, .3, 0, g), head = box(.3, .28, .28, 0x857560, .16, .6, 0, g); box(.16, .14, .05, 0xd9a49a, .25, .57, .15, g);      // grey-brown fur, pink face
  box(.05, .05, .02, 0x1a1410, .2, .64, .17, g); box(.05, .05, .02, 0x1a1410, .29, .64, .17, g);
  const tail = box(.06, .06, .5, 0x5e5040, -.22, .32, -.2, g); tail.rotation.x = .6;
  const legs = [box(.1, .2, .1, 0x5e5040, -.1, .08, .1, g), box(.1, .2, .1, 0x5e5040, .12, .08, .1, g)];
  const loot = box(.3, .1, .16, 0xd99a2b, .3, .4, .14, g); loot.visible = false;
  monkeys.push({ g, body, head, legs, loot, x, home: x, y, range, vx: 0, state: "sit", t: 0, has: 0 }); }
function tent(x, goal) { const y = groundAt(x), g = new T.Group(); g.position.set(x, y, -.2); scene.add(g);
  const t = new T.Mesh(new T.ConeGeometry(.95, 1.05, 4, 1), mat(0xe8643a)); t.rotation.y = Math.PI / 4; t.position.y = .52; t.scale.set(1.25, 1, .8); g.add(t);
  const door = new T.Mesh(new T.PlaneGeometry(.42, .62), new T.MeshBasicMaterial({ color: 0x3a2a22 })); door.position.set(0, .31, .5); g.add(door);
  box(1.8, .04, 1.4, 0x3f6a3a, 0, .02, 0, g);
  tents.push({ g, x, y, goal: !!goal, used: false }); }
[8, 13, 19, 25, 31].forEach(x => pisang(x, 2.0));
pisang(57, 1.4); pisang(66, 1.8); pisang(79, 2.2); pisang(92, 2.7); pisang(98, 3.1); pisang(117, 3.7); pisang(131, 4.5); pisang(135, 4.5);
monkey(70, 3); monkey(81, 3.5); monkey(100, 3.5); monkey(119, 3); monkey(136, 3.5);
tent(95); tent(147, true);
sign(1.5, .9, "#b8262c", "#f4efe2", [["PELAWANGAN", 13], ["SENARU", 22], ["2641 MDPL", 14]], 149.2, 4.45, -.5, "#f4efe2");
box(.08, 1.1, .08, 0x6b5440, 149.2, 3.8, -.55);

/* the pickup: she rides in the back on the patterned mat from the village to the gate */
const truck = { x: 0, stopAt: 38.2, v: 0, g: new T.Group(), bed: null, cab: null, wheels: [] };
{ const g = truck.g; scene.add(g);
  box(2.0, .34, 1.3, 0x22252a, -.45, .45, 0, g); box(.05, .3, 1.3, 0x22252a, -1.43, .76, 0, g); box(2.0, .3, .05, 0x22252a, -.45, .76, .63, g); box(2.0, .3, .05, 0x22252a, -.45, .76, -.63, g);
  box(1.0, .7, 1.3, 0x22252a, 1.05, .78, 0, g); box(.7, .36, 1.32, 0x9ec3cf, 1.12, 1.0, 0, g); box(.4, .3, 1.3, 0x2c3036, 1.7, .5, 0, g);
  const mt = canvasTex(64, 32, (c, W, H) => { const cols = ["#e8508a", "#f0b23c", "#5bb5d6", "#8a5ad6", "#e86a3c"]; for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) { c.fillStyle = cols[(x * 3 + y * 5 + ((x * y) >> 3)) % 5]; c.fillRect(x, y, 4, 4); } });
  const rug = new T.Mesh(new T.PlaneGeometry(1.86, 1.16), new T.MeshLambertMaterial({ map: mt })); rug.rotation.x = -Math.PI / 2; rug.position.set(-.45, .625, 0); g.add(rug);
  for (const [wx, wz] of [[-1.0, .6], [.95, .6], [-1.0, -.6], [.95, -.6]]) { const w = new T.Mesh(new T.CylinderGeometry(.24, .24, .18, 10), mat(0x15161a)); w.rotation.x = Math.PI / 2; w.position.set(wx, .24, wz); g.add(w); truck.wheels.push(w); }
  truck.bed = { x0: 0, x1: 0, y0: .28, y1: .62, moving: true, pass: true }; truck.cab = { x0: 0, x1: 0, y0: .28, y1: 1.13, moving: true }; truck.tail = { x0: 0, x1: 0, y0: .28, y1: .9, moving: true, pass: true };      // pass: only stood on, never walked into
  solids.push(truck.bed, truck.cab, truck.tail); }
function placeTruck() { const x = truck.x; truck.g.position.x = x; truck.bed.x0 = x - 1.45; truck.bed.x1 = x + .55; truck.cab.x0 = x + .55; truck.cab.x1 = x + 1.9; truck.tail.x0 = x - 1.48; truck.tail.x1 = x - 1.4; }

/* ---------- her ---------- */
let me = null;      // { g, turn, mixer, acts, cur }
async function load() {
  if (me) return true;
  const g = await getGirl(); const sc = g && (g.scene || g.scenes && g.scenes[0]); if (!sc) return false;
  const outer = new T.Group(), turn = new T.Group(); outer.add(turn); turn.add(sc); scene.add(outer);
  sc.updateMatrixWorld(true); const bb = new T.Box3(); sc.traverse(o => { if (o.isBone) bb.expandByPoint(o.getWorldPosition(new T.Vector3())); }); if (bb.isEmpty()) bb.setFromObject(sc);
  const tall = Math.max(.01, bb.max.y - bb.min.y), k = .86 / tall; sc.scale.setScalar(k); sc.position.y = -bb.min.y * k + .02;      // her bones span 0.86: about a body height of 1 with hair and shoes
  sc.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const mixer = new T.AnimationMixer(sc), acts = {}; for (const c of g.animations || []) acts[c.name] = mixer.clipAction(c);
  me = { g: outer, turn, sc, mixer, acts, cur: null }; play("Idle"); return true; }
function play(n, ts) { if (!me) return; const a = me.acts[n] || me.acts.Idle; if (!a) return; a.timeScale = ts || 1; if (me.cur === a) return; a.reset().play(); if (me.cur) me.cur.crossFadeTo(a, .15, false); me.cur = a; }

/* ---------- the run ---------- */
const P = { w: .34, h: .92 };
const SPEED = 3.1, TIRED = 1.3, GRAV = 30, JUMP = 9.4, HOP = 6.6, JCOST = 10, PISANG = 30, STEAL = 30, WALKDRAIN = 1.55;
let G = null;
const input = { L: false, R: false, J: false, jq: -1 };
function reset() {
  items.forEach(it => { it.taken = false; it.g.visible = true; });
  monkeys.forEach(m => { m.x = m.home; m.vx = 0; m.state = "sit"; m.has = 0; m.loot.visible = false; m.g.visible = true; m.g.scale.setScalar(1); });
  tents.forEach(t => { t.used = false; });
  truck.x = 0; truck.v = 0; placeTruck();
  G = { on: false, done: false, x: -.4, y: .62, vx: 0, vy: 0, face: 1, ground: truck.bed, coyote: 0, jump: 70, walk: 100, inv: 0, inTent: 0, tent: null,
    save: { x: -.4, y: .62, onTruck: true }, t: 0, ate: 0, chased: 0, tired: false, falls: 0 };
  $("end").hidden = true; $("intro").hidden = false; hud(); }
function respawn() {
  const s = G.save; G.falls++; G.x = s.x; G.y = s.y; G.vx = G.vy = 0; G.inv = 1; G.ground = null; G.jump = Math.max(G.jump, 60); G.walk = Math.max(G.walk, 50); G.ride = 0;
  pop("다시 여기서", "bad"); sfx("tap"); buzz(30); }
function overlap(s, x, y) { return x + P.w / 2 > s.x0 && x - P.w / 2 < s.x1 && y + P.h > s.y0 && y < s.y1; }
function step(dt) {
  if (!G) return;
  /* the truck: drives off once she's on, slows to a stop at the gate */
  if (G.on && truck.x < truck.stopAt) { const left = truck.stopAt - truck.x; truck.v = Math.min(3.4, truck.v + dt * 1.6, left * 1.2 + .15); }
  else truck.v = 0;
  const tdx = truck.v * dt; truck.x += tdx; placeTruck(); truck.wheels.forEach(w => { w.rotation.y -= tdx / .24; });
  if (!G.on || G.done) return;
  G.t += dt;
  if (G.inTent > 0) { G.inTent -= dt; G.walk = Math.min(100, G.walk + dt * 120); if (G.inTent <= 0) { if (G.tent.goal) return finish(); pop("걷기 힘 가득!", "good"); } return; }
  const tired = G.walk <= 0, dir = (input.R ? 1 : 0) - (input.L ? 1 : 0), top = tired ? TIRED : SPEED;
  if (dir) G.face = dir;
  G.vx += (dir * top - G.vx) * Math.min(1, dt * (G.ground ? 14 : 9));
  if (tired && !G.tired) { G.tired = true; pop("지쳤어… 텐트까지 천천히", "bad"); } if (!tired) G.tired = false;
  /* jump: buffered a moment, and a moment of grace after stepping off an edge */
  if (input.jq >= 0) input.jq -= dt;
  G.coyote = G.ground ? .1 : Math.max(0, G.coyote - dt);
  if (input.jq >= 0 && G.coyote > 0) { input.jq = -1; G.coyote = 0; G.ground = null;
    if (G.jump >= JCOST) { G.vy = JUMP; G.jump -= JCOST; sfx("tap"); }
    else { G.vy = HOP; pop("피상고렝이 없어서 깡충", "bad"); } }
  /* move across, then up and down, against the solids */
  const onTruck = G.ground === truck.bed || G.ground === truck.cab;
  if (onTruck) G.ride = truck.v; else if (G.ground) G.ride = 0;      // off the bed in a jump she keeps the truck's speed, so she comes down on it again
  const carry = (G.ride || 0) * dt;
  const px = G.x; G.x += G.vx * dt + carry;
  if (!onTruck && G.ground && G.x > 45) G.walk = Math.max(0, G.walk - Math.abs(G.x - px) * WALKDRAIN);
  truck.cab.pass = truck.v === 0 && truck.x >= truck.stopAt;      // parked: she can step down off the front
  for (const s of solids) if (!s.pass && overlap(s, G.x, G.y)) {
    if (s.y1 - G.y <= .42 && G.ground && !s.moving) { G.y = s.y1; continue; }      // a small step up (a root, a bank) is taken in stride
    if (px <= (s.x0 + s.x1) / 2) G.x = s.x0 - P.w / 2 - .001; else G.x = s.x1 + P.w / 2 + .001; G.vx = 0; }
  G.x = Math.max(-7, G.x);
  const py = G.y; G.vy -= GRAV * dt; G.y += G.vy * dt; const was = G.ground; G.ground = null;
  for (const s of solids) { if (!(G.x + P.w / 2 > s.x0 && G.x - P.w / 2 < s.x1)) continue;
    if (G.vy <= 0 && py >= s.y1 - .02 - (s.moving ? .05 : 0) && G.y <= s.y1) { G.y = s.y1; G.vy = 0; G.ground = s; }
    else if (G.vy > 0 && !s.pass && py + P.h <= s.y0 + .01 && G.y + P.h > s.y0) { G.y = s.y0 - P.h; G.vy = 0; } }
  if (!was && G.ground && py - G.y > .02) buzz(8);
  if (G.ground && !G.ground.moving && G.x > 46 && Math.abs(groundAt(G.x - .6) - G.y) < .05 && Math.abs(groundAt(G.x + .6) - G.y) < .05) G.save = { x: G.x, y: G.y };      // after a fall she starts again from the last firm spot
  if (G.y < -4) return respawn();
  if (G.ground && G.x < 45 && truck.x < truck.stopAt && G.ground.y1 < .1) { G.offT = (G.offT || 0) + dt;      // fell off the moving truck: back on it
    if (G.offT > .5) { G.offT = 0; G.x = truck.x - .5; G.y = .62; G.vx = G.vy = 0; G.ride = truck.v; G.ground = null; pop("트럭에 다시 탔어요"); } } else G.offT = 0;
  if (G.x > 45 && !G.forest) { G.forest = true; $("where").textContent = "1일차 · 세나루 숲"; }
  if (G.x > 139 && !G.rim) { G.rim = true; $("where").textContent = "1일차 · 분화구 능선"; }
  G.inv = Math.max(0, G.inv - dt);
  /* pisang goreng */
  for (const it of items) { if (it.taken) continue; it.g.rotation.y += dt * 2; it.g.position.y = it.y + Math.sin(G.t * 3 + it.x) * .05;
    if (Math.abs(it.x - G.x) < .35 + P.w / 2 && it.y > G.y - .1 && it.y < G.y + P.h + .15) { it.taken = true; it.g.visible = false; G.jump = Math.min(100, G.jump + PISANG); G.ate++; pop("피상고렝 냠", "good"); sfx("find"); buzz(15); } }
  /* monkeys */
  for (const m of monkeys) monkeyStep(m, dt);
  /* tents: walk in and she's inside for a moment */
  for (const t of tents) { const inDoor = Math.abs(t.x - G.x) < .3 && Math.abs(G.y - t.y) < .3;
    if (inDoor && !t.used && G.ground) { t.used = true; G.inTent = t.goal ? 1.4 : 1.2; G.tent = t; G.vx = 0; sfx("select"); pop(t.goal ? "세나루 캠프 도착" : "텐트에 쏙", "good"); }
    if (!inDoor && Math.abs(t.x - G.x) > 1.5) t.used = t.goal && t.used; }
  hud(); }
function monkeyStep(m, dt) {
  if (m.state === "gone") return;
  const dx = G.x - m.x, near = Math.abs(dx) < 3.6 && Math.abs(G.y - m.y) < 1.2;
  if (m.state === "flee") { m.x += m.vx * dt; m.t += dt; m.g.position.y = m.y + Math.abs(Math.sin(m.t * 14)) * .12; if (m.t > 1.2) { m.state = "gone"; m.g.visible = false; } m.g.position.x = m.x; return; }
  if (m.state === "sit") { m.t += dt; m.head.rotation.z = Math.sin(m.t * 2) * .1; if (near && !m.has) { m.state = "run"; pop("끼끼!", "bad"); } }
  if (m.state === "run") { const want = Math.sign(dx) * 2.3; m.vx = want; m.x = Math.max(m.home - m.range, Math.min(m.home + m.range, m.x + m.vx * dt)); m.t += dt;
    m.legs[0].rotation.z = Math.sin(m.t * 16) * .6; m.legs[1].rotation.z = -Math.sin(m.t * 16) * .6; if (!near) m.state = "sit"; }
  if (m.state === "away") { m.t += dt; if (m.t > .8) m.state = "sit"; }
  m.y = groundAt(m.x); m.g.position.set(m.x, m.y, .1); m.g.rotation.y = (m.vx || dx) < 0 ? Math.PI : 0;
  /* touching her: from above it runs off; from the side it takes pisang goreng */
  const hit = Math.abs(dx) < .42 && G.y < m.y + .75 && G.y + P.h > m.y;
  if (!hit) return;
  if (G.vy < 0 && G.y > m.y + .35) { G.vy = 7.5; m.state = "flee"; m.vx = Math.sign(-dx || 1) * 4; m.t = 0; G.chased++; sfx("find"); buzz([15, 30, 15]);
    if (m.has) { G.jump = Math.min(100, G.jump + m.has); pop("피상고렝 되찾았다", "good"); m.has = 0; m.loot.visible = false; } else pop("훠이!", "good"); return; }
  if (G.inv > 0) return;
  G.inv = 1.3; G.vx = -Math.sign(dx || 1) * -6; G.vy = 5; G.ground = null;
  const took = Math.min(G.jump, STEAL); if (took > 0) { G.jump -= took; m.has += took; m.loot.visible = true; pop("원숭이가 피상고렝을 채갔어요", "bad"); } else pop("끼끼!", "bad");
  m.state = "away"; m.t = 0; sfx("tap"); buzz([40, 30, 40]); }
function finish() { G.done = true; input.L = input.R = false; padUps();
  const sec = Math.round(G.t), mm = Math.floor(sec / 60), ss = sec % 60;
  $("endP").innerHTML = `<span>피상고렝 ${G.ate}개</span> · <span>원숭이 ${G.chased}마리 쫓아냄</span> · <span>${mm}:${String(ss).padStart(2, "0")}</span>`;
  $("end").hidden = false; sfx("select"); buzz(60);
  try { const best = +localStorage.getItem("rinjaniDay1") || 0; if (!best || G.t < best) localStorage.setItem("rinjaniDay1", String(Math.round(G.t))); } catch (e) {} }
function hud() { if (!G) return; const j = $("jBar"), w = $("wBar"); j.firstChild.style.width = G.jump + "%"; w.firstChild.style.width = G.walk + "%"; j.classList.toggle("low", G.jump < JCOST); w.classList.toggle("low", G.walk < 25); }
function pop(txt, cls) { if (!me) return; const p = new T.Vector3(G.x, G.y + P.h + .35, 0).project(camera); const el = document.createElement("div"); el.className = "fx " + (cls || ""); el.textContent = txt;
  el.style.left = ((p.x + 1) / 2 * stage.clientWidth) + "px"; el.style.top = ((1 - p.y) / 2 * stage.clientHeight) + "px"; $("app").append(el); setTimeout(() => el.remove(), 1000); }

/* ---------- controls: hold ◀ ▶, tap 점프 (arrow keys and space too) ---------- */
const pads = [...root.querySelectorAll(".panel button")];
function padUps() { pads.forEach(b => b.classList.remove("down")); }
pads.forEach(b => { const k = b.dataset.k;
  const down = (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("down"); if (k === "J") input.jq = .14; else input[k] = true; };
  const up = () => { b.classList.remove("down"); if (k !== "J") input[k] = false; };
  b.addEventListener("pointerdown", down); for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up); b.addEventListener("contextmenu", (e) => e.preventDefault()); });
const KEYS = { ArrowLeft: "L", a: "L", ArrowRight: "R", d: "R", ArrowUp: "J", " ": "J", w: "J" };
addEventListener("keydown", (e) => { if (!shown) return; const k = KEYS[e.key]; if (!k) return; e.preventDefault(); if (k === "J") { if (!e.repeat) input.jq = .14; } else input[k] = true; });
addEventListener("keyup", (e) => { if (!shown) return; const k = KEYS[e.key]; if (k && k !== "J") input[k] = false; });

/* ---------- frame ---------- */
const clock = new T.Clock(); let shown = false, raf = 0, camX = 0, camY = 1.6;
function layout() { const w = stage.clientWidth || 1, h = stage.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener("resize", () => { if (shown) layout(); });
function frame() {
  raf = shown ? requestAnimationFrame(frame) : 0; if (!shown) return;
  const dt = Math.min(.033, clock.getDelta());
  step(dt);
  if (me && G) {
    const inT = G.inTent > 0, s = inT ? Math.max(0, Math.min(1, (G.inTent - .2) / .3)) : 1;      // into the tent: she shrinks through the door and comes back out
    me.g.position.set(G.x, G.y, inT ? -.25 : 0); me.g.scale.setScalar(.15 + .85 * s); me.g.visible = s > .05 || !inT;
    me.turn.rotation.y = G.face > 0 ? Math.PI / 2 - .45 : -Math.PI / 2 + .45;      // side-on, turned a little toward us
    me.g.visible = me.g.visible && !(G.inv > 0 && Math.floor(G.inv * 12) % 2 && G.inv < 1.2);
    const moving = Math.abs(G.vx) > .3;
    if (!G.ground) { play("Run", 1); if (me.cur) me.cur.timeScale = .15; }
    else if (moving) play(G.walk <= 0 ? "Walk" : "Run", G.walk <= 0 ? .8 : Math.max(.6, Math.abs(G.vx) / SPEED * 1.05));
    else play("Idle");
    me.mixer.update(dt);
    camX += (G.x + 1.2 * G.face - camX) * Math.min(1, dt * 3); camY += (G.y + 2 - camY) * Math.min(1, dt * 2.5);
  }
  camera.position.set(camX, camY + .6, 16); camera.lookAt(camX, camY, 0);
  renderer.render(scene, camera);
}
reset(); $("intro").hidden = true;
return {
  show() { host.hidden = false; shown = true; layout(); clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame);
    $("wait").hidden = !!me;
    load().then(ok => { if (!ok) { $("wait").textContent = "불러오지 못했어요"; return; } $("wait").hidden = true; layout(); if (!G || G.done || !G.on) { reset(); camX = G.x + 1.2; camY = G.y + 2; } }); },
  hide() { shown = false; input.L = input.R = false; padUps(); },
  _debug: { solids, groundAt, get G() { return G; }, get me() { return me; }, input, reset, finish, step, items, monkeys, tents, truck, get camera() { return camera; } }
};
};
