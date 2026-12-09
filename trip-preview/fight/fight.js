/* 무에타이 한 판 — Phuket. A "청기 백기" reaction game: a call comes up ("잽!", "킥 하지 마!", "잽 말고 니킥!", "막아!"),
   and she has to do exactly that before the bar runs out. Right → she lands it (or blocks his strike); wrong or late → he lands one on her.
   Her: her own muay thai model (handed in by the app, a fresh copy). Him: the fighter, with three faces (calm, fierce, strained). */
window.startFight = function (host, onExit, getGirl) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const GOAL = 15;
root.innerHTML = `<style>
:host { --paper: #fbf8f1; --ink: #2b241e; --ink-soft: #74695d; --line: rgba(43,36,30,.2); --lift: 0 6px 20px rgba(20,12,6,.25); --r: 6px; --accent: #e3a535;
  --red: #d8323c; --blue: #2f55b8; --good: #2a8c5a; --px: "Galmuri11", "Apple SD Gothic Neo", sans-serif; --panel: 168px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[hidden] { display: none !important; }
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: #1a1210 url("bg/phuketmuaythai.jpg") center top / cover no-repeat; -webkit-tap-highlight-color: transparent; }
#stage { position: absolute; left: 0; right: 0; top: 0; bottom: var(--panel); }
#stage canvas { display: block; width: 100%; height: 100%; }
.back { position: absolute; z-index: 4; left: 12px; top: 10px; width: 44px; height: 44px; padding: 4px; border: 0; cursor: pointer;
  background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box; background-origin: content-box; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
.back.spin { animation: gSpin .8s steps(16) 1; }
@keyframes gSpin { to { background-position: -576px 0; } }
.hud { position: absolute; z-index: 3; left: 64px; right: 12px; top: 14px; display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; }
.hp { position: relative; height: 26px; background: rgba(251,248,241,.9); border: 1.5px solid rgba(40,40,40,.8); padding: 3px; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.hp i { display: block; height: 100%; background: var(--accent); transition: width .3s cubic-bezier(.22,1,.36,1); }
.hp.him i { background: var(--blue); margin-left: auto; }
.hp b { position: absolute; top: -17px; font-size: 10px; font-weight: 400; color: #fff; text-shadow: 0 1px 0 #000; }
.hp.me b { left: 0; } .hp.him b { right: 0; }
.score { min-width: 40px; padding: 4px 6px 3px; text-align: center; font-size: 12px; background: var(--ink); color: var(--paper); box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.call { position: absolute; z-index: 3; left: 50%; top: 64px; transform: translateX(-50%); min-width: 170px; padding: 8px 16px 9px; text-align: center; white-space: nowrap;
  background: rgba(255,255,255,.88); border: 1.5px solid rgba(40,40,40,.8); box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.call small { display: block; font-size: 10px; color: var(--ink-soft); margin-bottom: 3px; }
.call b { display: block; font-size: 22px; font-weight: 400; letter-spacing: 1px; }
.call b em { font-style: normal; color: var(--red); }
.call .bar { height: 5px; margin-top: 7px; background: rgba(0,0,0,.12); }
.call .bar i { display: block; height: 100%; width: 100%; background: var(--accent); transform-origin: left; }
.call.pop { animation: pop .22s cubic-bezier(.22,1,.36,1); }
@keyframes pop { from { transform: translateX(-50%) scale(.7); opacity: 0; } }
.fx { position: absolute; z-index: 3; pointer-events: none; font-size: 18px; color: #fff; text-shadow: 0 2px 0 #000, 0 0 6px rgba(0,0,0,.5); white-space: nowrap; transform: translate(-50%, -50%); animation: rise .8s ease-out forwards; }
.fx.good { color: #ffe27a; } .fx.bad { color: #ff8a80; }
@keyframes rise { to { transform: translate(-50%, -150%); opacity: 0; } }
.panel { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; height: var(--panel); background: var(--paper); border-radius: 14px 14px 0 0; box-shadow: 0 -4px 18px rgba(20,12,6,.22);
  padding: 14px 12px calc(12px + env(safe-area-inset-bottom, 0px)); display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: 1fr 1fr; gap: 8px; }
.panel button { border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: #fff; color: var(--ink); font: 14px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.3); touch-action: manipulation; }
.panel button:active, .panel button.hit { transform: translateY(2px); box-shadow: 0 1px 0 rgba(0,0,0,.3); }
.panel button.guard { grid-column: 1 / -1; background: var(--ink); color: var(--paper); }
.panel button.ok { background: #dff3e6; } .panel button.no { background: #fbe0e0; }
.panel button:disabled { opacity: .55; }
.card { position: absolute; z-index: 5; inset: 0; display: grid; place-items: center; background: rgba(8,10,20,.55); padding: 16px; }
.card > div { width: min(86%, 320px); background: var(--paper); padding: 18px 18px 16px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.5); border: 1.5px solid rgba(40,40,40,.8); }
.card h2 { margin: 0 0 8px; font-size: 20px; font-weight: 400; }
.card p { margin: 0 0 6px; font-size: 12px; line-height: 1.6; color: var(--ink-soft); }
.card p b { color: var(--ink); font-weight: 400; }
.card .row { display: flex; gap: 8px; justify-content: center; margin-top: 12px; }
.card button { min-width: 96px; height: 38px; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: var(--ink); color: var(--paper); font: 13px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
#belt { place-items: end center; background: linear-gradient(transparent 55%, rgba(8,10,20,.5)); padding-bottom: 10px; }
#belt > div { padding: 12px 14px 12px; }
#belt svg { width: 150px; height: 61px; margin-bottom: 4px; }
.card svg { display: block; margin: 0 auto 8px; animation: shine 1.6s ease-in-out infinite alternate; }
@keyframes shine { to { filter: drop-shadow(0 0 10px rgba(255,214,90,.9)); } }
.card button.alt { background: #fff; color: var(--ink); }
.wait { position: absolute; z-index: 4; left: 50%; top: 42%; transform: translateX(-50%); padding: 6px 12px 5px; background: var(--paper); font-size: 12px; box-shadow: var(--lift); }
.flash { position: absolute; inset: 0; z-index: 2; background: #fff; opacity: 0; pointer-events: none; }
.flash.on { animation: fl .25s ease-out; }
@keyframes fl { from { opacity: .55; } }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .call.pop, .fx, .flash.on, .back.spin { animation: none; } }
</style>
<div id="app">
  <div id="stage" aria-hidden="true"></div>
  <div class="flash" id="flash"></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"></button>
  <div class="hud"><div class="hp me"><b>성공</b><i id="hpMe" style="width:0%"></i></div><div class="score" id="score">0</div><div class="hp him"><b>상대</b><i id="hpHim" style="width:100%"></i></div></div>
  <div class="call" id="call" hidden><small id="callSub">지시</small><b id="callTxt"></b><div class="bar"><i id="callBar"></i></div></div>
  <p class="wait" id="wait">링에 오르는 중…</p>
  <div class="panel" id="panel">
    <button type="button" data-k="jab">잽</button><button type="button" data-k="cross">크로스</button><button type="button" data-k="kick">앞차기</button><button type="button" data-k="knee">니킥</button>
    <button type="button" data-k="guard" class="guard">막기</button>
  </div>
  <div class="card" id="intro" hidden><div><h2>무에타이 한 판</h2>
    <p>위에 뜨는 말 <b>그대로</b> 빨리 눌러요.</p>
    <p>그 기술로 <b>상대를</b> 때려요.<br><b>"니킥!"</b> → 니킥 · <b>"막아!"</b> → 막기<br><b>"잽 말고 크로스!"</b> → 크로스<br><b>"앞차기 하지 마!"</b> → 아무것도 누르지 않기</p>
    <p>틀리거나 늦으면 상대 펀치·발차기에 <b>넉다운</b>.<br><b>${GOAL}번</b> 연속 성공하면 챔피언 <b>벨트</b>를 빼앗아요.</p>
    <div class="row"><button type="button" id="go">시작</button></div></div></div>
  <div class="card" id="belt" hidden><div><svg viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
    <defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#e8b52e"/><stop offset="1" stop-color="#8a5a10"/></linearGradient></defs>
    <rect x="4" y="30" width="212" height="30" rx="4" fill="#b51f2a" stroke="#3a0d10" stroke-width="2"/><rect x="4" y="36" width="212" height="4" fill="#e8b52e" opacity=".8"/><rect x="4" y="50" width="212" height="4" fill="#e8b52e" opacity=".8"/>
    <rect x="34" y="26" width="26" height="38" rx="3" fill="url(#gd)" stroke="#5a3a08" stroke-width="1.5"/><rect x="160" y="26" width="26" height="38" rx="3" fill="url(#gd)" stroke="#5a3a08" stroke-width="1.5"/>
    <ellipse cx="110" cy="45" rx="40" ry="40" fill="url(#gd)" stroke="#5a3a08" stroke-width="2"/><ellipse cx="110" cy="45" rx="30" ry="30" fill="none" stroke="#8a5a10" stroke-width="1.5"/>
    <path d="M110 24 l6 13 14 2 -10 10 3 14 -13 -7 -13 7 3 -14 -10 -10 14 -2z" fill="#b51f2a" stroke="#5a1010" stroke-width="1"/></svg>
    <h2>챔피언 벨트 획득!</h2><p id="beltP"></p>
    <div class="row"><button type="button" class="alt" id="out2">지구로</button><button type="button" id="again2">한 판 더</button></div></div></div>
  <div class="card" id="result" hidden><div><h2 id="resT"></h2><p id="resP"></p>
    <div class="row"><button type="button" class="alt" id="out">지구로</button><button type="button" id="again">한 판 더</button></div></div></div>
</div>`;
const $ = (id) => root.getElementById(id);
const sfx = (n) => window.sfx?.(n);
let leaving = false;
function exit() { if (leaving) return; leaving = true; const b = $("back"); b.classList.add("spin"); sfx("tap"); stopRound();
  setTimeout(() => { b.classList.remove("spin"); leaving = false; onExit(); }, reduceMotion ? 0 : 420); }
$("back").addEventListener("click", exit);
$("out").addEventListener("click", () => { sfx("tap"); exit(); });
$("out2").addEventListener("click", () => { sfx("tap"); exit(); });

/* ---------- three ---------- */
const stage = $("stage");
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xfff6ea, 0x6a5a50, 1.1));
const sun = new T.DirectionalLight(0xffffff, .85); sun.position.set(1.5, 4, 5); scene.add(sun);
const camera = new T.PerspectiveCamera(28, 1, .1, 50);
const floorShadow = (x) => { const m = new T.Mesh(new T.CircleGeometry(.4, 24), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .3, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.y = .5; m.position.set(x, .003, 0); scene.add(m); return m; };
const GAP = .72;      // each fighter stands this far from the middle
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const span = Math.max(3.1, 2.75 / camera.aspect);      // both of them side by side, head to toe, with room for the call above
  const dist = (span / 2) / Math.tan(T.MathUtils.degToRad(camera.fov / 2)), cy = span * .4 - .1;
  camera.position.set(0, cy + .25, dist); camera.lookAt(0, cy, 0); camera.updateProjectionMatrix();
}
new ResizeObserver(layout).observe(stage);

const parseGlb = (buf) => new Promise((res) => new T.GLTFLoader().parse(buf, "", res, () => res(null)));
const getBuf = window.glbBuf || ((url) => fetch(url).then(r => r.json()).then(o => { const bin = atob(o.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; }).catch(() => null));
const strip = (n) => n.replace(/_\d+$/, "");
const bonesOf = (sc) => { const B = {}; sc.traverse(o => { if (o.isBone) { const k = strip(o.name); B[k] = B[k] || o; } }); return B; };
/* a clip made for one model, pointed at the same-named bones of another (both share one skeleton layout) */
function retarget(clip, B) {
  const c = clip.clone();
  c.tracks = c.tracks.filter(t => { const i = t.name.lastIndexOf("."), b = B[strip(t.name.slice(0, i))]; if (!b) return false; t.name = b.name + t.name.slice(i); return true; });
  return c;
}
/* one fighter on the mat: yaw (who it faces) → tilt (falling over) → the model */
function fighter(sc, clips, x, yaw, tall) {
  const base = new T.Group(), tilt = new T.Group(), turn = new T.Group(), fit = new T.Group(); base.add(tilt); tilt.add(turn); turn.add(fit); fit.add(sc); turn.rotation.y = yaw;
  sc.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(sc), k = tall / Math.max(.01, bb.max.y - bb.min.y);      // feet on the mat, same height scale for both
  fit.scale.setScalar(k); fit.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k); base.position.x = x; scene.add(base);
  sc.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const mixer = new T.AnimationMixer(sc), A = {}; for (const c of clips) A[c.name] = mixer.clipAction(c);
  const guard = A.Boxing_Guard || A.Idle; guard.play();
  const f = { base, tilt, turn, yaw0: yaw, xHome: x, pose: 0, sc, mixer, A, guard, cur: guard, x0: x, push: 0, fall: 0, shadow: floorShadow(x), dir: Math.sign(-x) };
  mixer.addEventListener("finished", (e) => { if (e.action !== f.cur) return; f.guard.reset().play(); f.guard.crossFadeFrom(e.action, .2, false); f.cur = f.guard; });
  return f;
}
function strike(f, name) {
  const a = f.A[name]; if (!a) return 0;
  a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = 1.25; a.play(); a.crossFadeFrom(f.cur, .1, false); f.cur = a;
  return a.getClip().duration / 1.25;
}

/* ---------- loading: her (a fresh copy from the app), him (+ his two other faces) ---------- */
let me = null, him = null, faces = {}, ready = null;
const belt = { his: [], her: null, local: null, hisSep: 1, herScale: 1, t: -1 };
const sepOf = (B) => { const a = B.Thigh_L, b = B.Thigh_R, h = B.Hips; if (!a || !b || !h) return 1; h.updateMatrixWorld(true);
  return h.worldToLocal(a.getWorldPosition(new T.Vector3())).distanceTo(h.worldToLocal(b.getWorldPosition(new T.Vector3()))); };
let gleamTex = null;
function gleam() {      // a little studio-light reflection so the gold reads as polished metal
  if (gleamTex) return gleamTex; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#fff8e0"); g.addColorStop(.35, "#c9a25a"); g.addColorStop(.5, "#3a2a18"); g.addColorStop(1, "#1a120c"); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.fillStyle = "rgba(255,255,255,.95)"; for (const [px, w] of [[30, 26], [120, 14], [190, 34]]) x.fillRect(px, 18, w, 22);
  gleamTex = new T.CanvasTexture(c); gleamTex.mapping = T.EquirectangularReflectionMapping; gleamTex.encoding = T.sRGBEncoding; return gleamTex; }
function beltOn(hers) { belt.his.forEach(o => { o.visible = !hers; }); if (belt.her) { belt.her.visible = hers; belt.her.scale.setScalar(hers ? .001 : belt.herScale); } belt.t = hers ? 0 : -1; }
const FACE = /^(Brow|Eye|Smile_|Closed_mouth)/;
function load() {
  return ready || (ready = (async () => {
    const [g, calm, fierce, strain, beltG] = await Promise.all([getGirl(), getBuf("fight/muay_calm.json?v=1").then(b => b && parseGlb(b.slice(0))),
      getBuf("fight/muay_fierce.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/muay_strain.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/belt.json?v=1").then(b => b && parseGlb(b.slice(0)))]);
    if (!g || !calm) return false;
    const hs = calm.scene || calm.scenes[0]; hs.updateMatrixWorld(true);
    const HB = bonesOf(hs);
    faces.calm = []; hs.traverse(o => { if (o.isMesh && FACE.test(o.name)) faces.calm.push(o); });
    for (const [k, e] of [["fierce", fierce], ["strain", strain]]) { faces[k] = []; if (!e) continue;      // the other faces ride on his bones
      const es = e.scene || e.scenes[0]; es.updateMatrixWorld(true); const sk = []; es.traverse(o => { if (o.isSkinnedMesh) sk.push(o); });
      for (const sm of sk) { const bs = sm.skeleton.bones.map(b => HB[strip(b.name)]); if (bs.some(x => !x)) continue;
        hs.attach(sm); sm.updateMatrixWorld(true); const skel = new T.Skeleton(bs); skel.calculateInverses(); sm.bind(skel, sm.matrixWorld); sm.visible = false; faces[k].push(sm); } }
    if (beltG) {      // he is the champion: the belt sits on his hips; a rigid copy waits on hers for when she takes it
      const bs0 = beltG.scene || beltG.scenes[0]; bs0.updateMatrixWorld(true); const sk = []; bs0.traverse(o => { if (o.isSkinnedMesh) sk.push(o); });
      const hHip = HB.Hips, hip = new T.Matrix4().copy(hHip.matrixWorld).invert(), local = [];
      for (const sm of sk) { const bs = sm.skeleton.bones.map(b => HB[strip(b.name)]); if (bs.some(x => !x)) continue;
        for (const m of [].concat(sm.material)) { m.envMap = gleam(); m.envMapIntensity = /Polished|Letter/.test(m.name) ? 1.6 : 1; if (/gold/i.test(m.name)) { m.metalness = Math.max(m.metalness, .85); m.roughness = Math.min(m.roughness, .3); } }
        local.push(new T.Mesh(sm.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(hip, sm.bindMatrix)), sm.material));
        hs.attach(sm); sm.updateMatrixWorld(true); const skel = new T.Skeleton(bs); skel.calculateInverses(); sm.bind(skel, sm.matrixWorld); belt.his.push(sm); }
      belt.local = local; belt.hisSep = sepOf(HB); }
    hs.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (/tan skin/i.test(m.name)) m.color.setRGB(.33, .135, .05); });      // sun-tanned brown
    const gs = g.scene; gs.updateMatrixWorld(true); const GB = bonesOf(gs);
    if (belt.local && GB.Hips) { const grp = new T.Group(); belt.local.forEach(m => grp.add(m.clone())); belt.herScale = sepOf(GB) / belt.hisSep * 1.06; grp.visible = false; GB.Hips.add(grp); belt.her = grp; }
    const herClips = g.animations.filter(c => c.name === "Boxing_Guard" || c.name === "Idle").concat(calm.animations.filter(c => /^MuayThai_/.test(c.name)).map(c => retarget(c, GB)));
    me = fighter(gs, herClips, -GAP, 1.05, 1.62);
    him = fighter(hs, calm.animations, GAP, -1.05, 1.74);
    return true;
  })());
}
function face(k) { for (const n in faces) faces[n].forEach(o => { o.visible = n === k; }); }
let faceUntil = 0;
function faceFor(k, sec) { face(k); faceUntil = clock.elapsedTime + sec; }

/* ---------- the calls ---------- */
const MOVES = { jab: { label: "잽", clip: "MuayThai_Jab", dmg: 8 }, cross: { label: "크로스", clip: "MuayThai_Cross", dmg: 10 },
  kick: { label: "앞차기", clip: "MuayThai_Front_Kick", dmg: 14 }, knee: { label: "니킥", clip: "MuayThai_Knee", dmg: 12 } };
const ATK = Object.keys(MOVES);
const pickOf = (a, not) => { const L = a.filter(x => x !== not); return L[Math.floor(Math.random() * L.length)]; };
function nextCall(n) {
  const r = Math.random(), tricky = Math.min(.55, .12 + n * .04);
  if (r < .2) return { want: "guard", html: "막아!", sub: "상대가 들어와요" };
  if (r < .2 + tricky / 2) { const k = pickOf(ATK); return { want: null, html: `${MOVES[k].label} <em>하지 마!</em>`, sub: "가만히" }; }
  if (r < .2 + tricky) { const a = pickOf(ATK), b = pickOf(ATK, a); return { want: b, html: `${MOVES[a].label} <em>말고</em> ${MOVES[b].label}!`, sub: "지시" }; }
  const k = pickOf(ATK); return { want: k, html: `${MOVES[k].label}!`, sub: "지시" };
}

/* ---------- a round ---------- */
let G = null;      // { n, hpMe, hpHim, score, combo, call, t0, limit, busy }
const timers = new Set();
const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
function stopRound() { timers.forEach(clearTimeout); timers.clear(); if (G) G.call = null; $("call").hidden = true; }
function hud() { $("hpMe").style.width = Math.min(100, G.ok / GOAL * 100) + "%"; $("hpHim").style.width = Math.max(0, 100 - G.ok / GOAL * 100) + "%"; $("score").textContent = G.ok + "/" + GOAL; }
function start() {
  stopRound(); $("intro").hidden = $("result").hidden = $("belt").hidden = true;
  for (const f of [me, him]) { f.fall = 0; f.push = 0; f.pose = 0; f.tilt.rotation.set(0, 0, 0); f.turn.rotation.y = f.yaw0; f.x0 = f.xHome; }
  G = { n: 0, ok: 0, call: null, busy: false }; hud(); face("calm"); beltOn(false);
  later(700, ask);
}
function ask() {
  if (!G || G.over) return;
  const c = nextCall(G.n++); G.call = c; G.t0 = clock.elapsedTime; G.limit = Math.max(1, 2.2 - G.n * .08); G.busy = false;
  $("callTxt").innerHTML = c.html; $("callSub").textContent = c.sub; const box = $("call"); box.hidden = false; box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
  if (c.want === "guard") faceFor("fierce", G.limit + .4);
  sfx("tap");
}
function press(k, btn) {
  if (!G || !G.call || G.busy || G.over) return;
  const c = G.call; G.busy = true; G.call = null; $("call").hidden = true;
  const ok = c.want === k; mark(btn, ok);
  if (!ok) { pop(me, c.want === null ? "하지 말랬잖아!" : "그 기술이 아니야!", "bad"); return lose(); }
  if (k === "guard") blocked(); else land(k);
}
function timeout() {
  const c = G.call; G.busy = true; G.call = null; $("call").hidden = true;
  if (c.want === null) { pop(me, "참았다!", "good"); sfx("select"); return good(0); }
  pop(me, "늦었어!", "bad"); lose();
}
function mark(btn, ok) { if (!btn) return; btn.classList.add(ok ? "ok" : "no"); setTimeout(() => btn.classList.remove("ok", "no"), 300); }
function good(wait) { G.ok += 1; hud(); if (G.ok >= GOAL) return later(wait, win); later(wait + 450, ask); }
function land(k) {      // she does exactly what was called, it lands
  const d = strike(me, MOVES[k].clip); sfx("select");
  later(d * 450, () => { hit(him, "퍽!"); faceFor("strain", .7); good(d * 550); });
}
function blocked() {      // he comes in, she covers up in time
  const k = pickOf(ATK), d = strike(him, MOVES[k].clip); faceFor("fierce", d + .2);
  later(d * 450, () => { pop(me, "막았다!", "good"); me.push = .05; sfx("select"); good(d * 550); });
}
function lose() {      // one wrong move and he finishes it
  G.over = true; const k = pickOf(ATK), d = strike(him, MOVES[k].clip); faceFor("fierce", 9);
  later(d * 450, () => { hit(me, "K.O"); me.fall = .001; faceUntil = Infinity;
    later(1300, () => { $("resT").textContent = "K.O… 졌다"; $("resP").innerHTML = `${G.ok} / ${GOAL} 성공<br>지시를 끝까지 읽고 그 기술만!`; $("result").hidden = false; sfx("tap"); }); });
}
function win() {
  G.over = true; stopRound(); him.fall = .001; face("strain"); faceUntil = Infinity;
  later(900, () => { beltOn(true); me.pose = .001; pop(me, "챔피언!", "good"); sfx("select"); });      // the belt comes off him and onto her
  let n = 1; try { n = (+localStorage.getItem("fightBelts") || 0) + 1; localStorage.setItem("fightBelts", String(n)); } catch (e) {}
  later(3200, () => { $("beltP").innerHTML = `${GOAL}번 연속 성공! 무에타이 마스터` + (n > 1 ? `<br>벨트 <b>${n}</b>개째` : ""); $("belt").hidden = false; sfx("select"); });
}
function hit(f, txt) { f.push = .14; pop(f, txt, f === me ? "bad" : "good"); const fl = $("flash"); fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); shake = .25; sfx("snap"); }
/* a little word floating up from a fighter's head */
function pop(f, txt, cls) {
  const p = new T.Vector3(); f.base.getWorldPosition(p); p.y += 2.5; p.project(camera);
  const el = document.createElement("div"); el.className = "fx " + (cls || ""); el.textContent = txt;
  el.style.left = ((p.x + 1) / 2 * stage.clientWidth) + "px"; el.style.top = ((1 - p.y) / 2 * stage.clientHeight) + "px"; $("app").append(el); setTimeout(() => el.remove(), 850);
}
root.querySelectorAll(".panel button").forEach(b => b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(b.dataset.k, b); }));
$("go").addEventListener("click", () => { sfx("select"); start(); });
$("again").addEventListener("click", () => { sfx("select"); start(); });
$("again2").addEventListener("click", () => { sfx("select"); start(); });

/* ---------- loop ---------- */
const clock = new T.Clock();
let shown = false, raf = 0, shake = 0;
function frame() {
  raf = shown ? requestAnimationFrame(frame) : 0;
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  if (G && G.call && !G.busy) { const left = 1 - (t - G.t0) / G.limit; $("callBar").style.transform = `scaleX(${Math.max(0, left)})`; if (left <= 0) timeout(); }
  if (faceUntil && t > faceUntil) { face("calm"); faceUntil = 0; }
  for (const f of [me, him]) { if (!f) continue;
    f.mixer.update(dt);
    f.push *= Math.pow(.02, dt); f.base.position.x = f.x0 - f.dir * f.push;      // knocked back a step, then she steps back in
    if (f.pose) { f.pose = Math.min(1, f.pose + dt / .8); const e = 1 - Math.pow(1 - f.pose, 3); f.turn.rotation.y = f.yaw0 + (.25 - f.yaw0) * e; f.x0 = f.xHome + (-.15 - f.xHome) * e; }      // the new champion steps up and shows the belt
    if (f.fall) { f.fall = Math.min(1, f.fall + dt / .6); const e = 1 - Math.pow(1 - f.fall, 3); f.tilt.rotation.z = 1.4 * f.dir * e; }      // over backwards, away from the other one
    f.shadow.position.x = f.base.position.x; }
  if (belt.t >= 0 && belt.her) { belt.t = Math.min(1, belt.t + dt / .7); const u = belt.t, e = u < 1 ? 1 + Math.sin(u * Math.PI * 2.5) * (1 - u) * .35 : 1; belt.her.scale.setScalar(belt.herScale * Math.min(1, u * 2.2) * e); belt.her.rotation.y = (1 - u) * 6.28; if (u >= 1) belt.t = -1; }
  shake = Math.max(0, shake - dt); const s = shake * .06;
  camera.position.x = (Math.random() - .5) * s; renderer.render(scene, camera); camera.position.x = 0;
}
return {
  show() { host.hidden = false; layout(); shown = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame);
    $("wait").hidden = !!me; $("intro").hidden = true; $("result").hidden = true; $("belt").hidden = true;
    load().then(ok => { $("wait").hidden = true; if (!ok) { $("wait").hidden = false; $("wait").textContent = "불러오지 못했어요"; return; } layout(); face("calm"); if (!G || G.over || !G.call) $("intro").hidden = false; }); },
  hide() { shown = false; stopRound(); G = null; },
  _debug: { get G() { return G; }, get me() { return me; }, get him() { return him; }, press, start, face, lose, win, get camera() { return camera; } }
};
};
