/* 츄러스 가게 — Barcelona. 어떤 츄러스? → 소스는요? → 몇 개? → she holds what was ordered → 나랑 궁합 → a photo with it.
   The churros are built here for now (star-ridged dough on a little curve); a model per kind can replace each later (CHURRO_GLB). */
window.startChurro = function (host, onExit, getGirl) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const KINDS = [      // what each is like, in a line: bite, taste, where it is from
  { k: "lazo",    name: "츄로 데 라소", es: "Churro de lazo", tags: ["가늘고 바삭", "담백한 맛", "찍어 먹기 좋음"], sub: "가늘고 골이 져서 겉이 과자처럼 바삭해요. 속살은 거의 없고 담백해서 소스에 찍어 먹기 좋아요.",          dough: "#e0a24a", len: .32 },
  { k: "porra",   name: "포라", es: "Porra", tags: ["굵고 폭신 쫄깃", "빵처럼 고소", "하나로도 든든"], sub: "굵고 속에 공기구멍이 많아 폭신하고 쫄깃해요. 튀긴 빵처럼 고소하고 하나만 먹어도 든든해요.", dough: "#d9973f", len: .36, flip: true },
  { k: "relleno", name: "츄로 레예노", es: "Churro relleno", tags: ["속을 꽉 채움", "달고 진한 맛", "안 찍어도 충분"], sub: "바삭한 츄로 속을 초콜릿이나 크림으로 꽉 채웠어요. 따로 안 찍어도 달고 진해요.", dough: "#d08c3a", len: .3 },
];
const COUNTS = [{ n: .5, name: "반 개" }, { n: 1, name: "한 개" }, { n: 2, name: "두 개" }, { n: 3, name: "세 개" }];
const SAUCES = [
  { k: "choco", name: "초콜릿",        sub: "진한 스페인식 핫초코", col: "#3b1d10" },
  { k: "cafe",  name: "라떼",          sub: "카페 콘 레체",         col: "#c08a55", drink: true },
  { k: "white", name: "화이트 초콜릿", short: "화이트", sub: "부드럽고 달콤",        col: "#f3e6cf" },
  { k: "sugar", name: "설탕만",        sub: "소스 없이 그대로",     col: "#ffffff", none: true },
];
const CHURRO_GLB = { porra: "churro/porra.json?v=1", relleno: "churro/relleno.json?v=1", custard: "churro/custard.json?v=1", lazo: "churro/lazo.json?v=1", lazohalf: "churro/lazohalf.json?v=7", porrahalf: "churro/porrahalf.json?v=3", rellenohalf: "churro/rellenohalf.json?v=2" };      // her own models, one per kind
const getBuf = window.glbBuf || ((url) => fetch(url).then(r => r.json()).then(o => { const bin = atob(o.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; }).catch(() => null));
const glbCache = {};
const SUGARED = { lazo: { n: 1500, s: .0011 }, porra: { n: 1700, s: .0012 } };      // the whole loop and the whole porra came without sugar; grains are scattered over their surface here
function sugarOn(sc, { n, s }) {
  sc.updateMatrixWorld(true); const tris = [], e1 = new THREE.Vector3(), e2 = new THREE.Vector3(); let total = 0, seed = 7;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  sc.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, ix = o.geometry.index, m = ix ? ix.count : p.count;
    for (let i = 0; i + 2 < m; i += 3) { const v = [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i + j) : i + j).applyMatrix4(o.matrixWorld)); total += e1.subVectors(v[1], v[0]).cross(e2.subVectors(v[2], v[0])).length() / 2; tris.push(v, total); } });
  if (!total) return; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ roughness: .5 }), n), d = new THREE.Object3D(), nr = new THREE.Vector3(); im.material.color.setRGB(.95, .87, .72); im.name = "Sugar_Crystals";
  for (let k = 0; k < n; k++) { const t = rnd() * total; let lo = 0, hi = tris.length / 2 - 1; while (lo < hi) { const mid = lo + hi >> 1; if (tris[mid * 2 + 1] < t) lo = mid + 1; else hi = mid; }
    const v = tris[lo * 2]; let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; } e1.subVectors(v[1], v[0]); e2.subVectors(v[2], v[0]); nr.crossVectors(e1, e2).normalize();
    d.position.copy(v[0]).addScaledVector(e1, u).addScaledVector(e2, w).addScaledVector(nr, s * .3); d.rotation.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3); d.scale.setScalar(.6 + rnd() * .9); d.updateMatrix(); im.setMatrixAt(k, d.matrix); }
  sc.add(im);
}
function churroModel(kind, key = kind.k) {      // the model stood on end, its foot at the origin, scaled to the kind's length
  const url = CHURRO_GLB[key]; if (!url) return Promise.resolve(null);
  return glbCache[key] || (glbCache[key] = Promise.resolve(getBuf(url)).then(buf => buf && new Promise(res => new THREE.GLTFLoader().parse(buf, "", res, () => res(null)))).then(g => {
    if (!g) return null; const sc = g.scene, tip = new THREE.Group(), fit = new THREE.Group(), dip = []; sc.traverse(o => { if (/Chocolate_Dip/.test(o.name)) dip.push(o); }); dip.forEach(o => o.parent.remove(o)); if (SUGARED[key]) sugarOn(sc, SUGARED[key]); tip.add(sc); tip.rotation.x = kind.flip ? Math.PI / 2 : -Math.PI / 2; fit.add(tip); fit.updateMatrixWorld(true);      // it was made lying along z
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
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: #14100c url("churro/shop.jpg?v=2") center top / cover no-repeat; -webkit-tap-highlight-color: transparent; }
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
.back .lbl { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: -2px; font: 11px var(--px, "Galmuri11", "Apple SD Gothic Neo", sans-serif); line-height: 1.3; white-space: nowrap; color: #fff; text-shadow: 0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000; pointer-events: none; }      /* the earth is the way out, and says so */
.back.spin { animation: gSpin .8s steps(16) 1; }
.back { background: none !important; width: auto !important; min-width: 44px; padding: 0 4px !important; display: grid !important; place-items: center; animation: none !important; } .back .lbl { position: static; transform: none; margin: 0; font-size: 14px !important; }      /* the way out is the word alone, no earth */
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
/* three kinds, each with what it is like; four counts in a row */
.opts.kinds { grid-template-columns: 1fr; gap: 6px; } .opts.kinds button { min-height: 46px; } .opts.kinds button small { font-size: 10.5px; }
.opts.four { grid-template-columns: repeat(4, 1fr); } .opts.four button { justify-content: center; font-size: 14px; padding: 6px 2px; }
.match .pct { font-size: 40px; } .match .duo { font-size: 12px; } .match .duo span { min-width: 40px; }
/* whose churro heart this is: the redder the heart, the better the two orders go together */
.pair { position: absolute; z-index: 3; left: 50%; top: calc(25% - 4px); transform: translateX(-50%); display: flex; align-items: center; gap: 9px; padding: 6px 12px 5px; background: var(--paper); border: 2px solid var(--ink); box-shadow: 0 3px 0 rgba(0,0,0,.45); font-size: 15px; white-space: nowrap; }
.pair[hidden] { display: none; } .pair i { display: block; width: 27px; height: 24px; } .pair svg { width: 100%; height: 100%; display: block; }
.pair button { padding: 0 0 1px; border: 0; border-bottom: 1px dashed var(--ink-soft); background: none; color: var(--ink); font: inherit; cursor: pointer; }
.pair.in i { animation: pairIn .5s steps(5); } @keyframes pairIn { 0% { transform: scale(0); } 60% { transform: scale(1.4); } }
/* ---------- one look: the shop's own menu board. espresso board, amber lamp light, cream lettering; the result is a paper receipt ---------- */
:host { --board: #1b130e; --board2: #271b13; --cream: #f3e3c3; --amber: #f0a63a; --amber-d: #8a5a1e; }
.panel { background: linear-gradient(var(--board2), var(--board)); color: var(--cream); border-radius: 0; border-top: 3px solid var(--amber-d); box-shadow: inset 0 1px 0 #000, inset 0 2px 0 rgba(240,166,58,.35), 0 -6px 18px rgba(0,0,0,.45); gap: 8px; }
.q { font-size: 15px; color: var(--cream); } .q i { background: none; color: var(--amber); border: 1px solid var(--amber-d); padding: 2px 5px 1px; font-size: 10px; letter-spacing: 1px; }
.q .code { color: rgba(243,227,195,.6); border-bottom-color: rgba(243,227,195,.4); }
.order { color: var(--amber); font-size: 11px; letter-spacing: .5px; }
.opts { gap: 0 14px; } .opts.kinds { gap: 0; }
.opts button { min-height: 46px; padding: 6px 2px; background: none; border: 0; border-bottom: 1px dotted rgba(240,166,58,.45); box-shadow: none; color: var(--cream); font-size: 14px; }
.opts button small { color: rgba(243,227,195,.62); font-size: 10.5px; margin-top: 3px; }
.opts button .sw { width: 10px; height: 10px; border-radius: 0; border: 1px solid rgba(0,0,0,.6); box-shadow: 0 0 0 1px rgba(243,227,195,.35); }
.opts button:active { transform: none; box-shadow: none; background: var(--amber); color: var(--board); } .opts button:active small { color: var(--board); }
.opts.four { gap: 8px; margin-top: 6px; } .opts.four button { min-height: 52px; border: 1.5px solid var(--amber-d); font-size: 15px; }
.row button { background: var(--amber); color: var(--board); border: 2px solid #000; box-shadow: 0 3px 0 #000; } .row button.alt { background: none; color: var(--cream); border-color: var(--amber-d); box-shadow: none; }
.row button:active { transform: translateY(3px); box-shadow: none; }
.field input, .field textarea { background: var(--cream); border: 2px solid #000; }
.hint { color: rgba(243,227,195,.6); }
/* the receipt */
.match { position: relative; flex: 0 1 auto; align-self: center; width: min(100%, 300px); margin: auto 0; padding: 10px 14px 12px; background: var(--cream); color: var(--ink); gap: 6px; box-shadow: 0 3px 0 rgba(0,0,0,.5); }
.match::before, .match::after { content: ""; position: absolute; left: 0; right: 0; height: 5px; background: linear-gradient(135deg, var(--cream) 25%, transparent 25%) 0 0 / 8px 8px, linear-gradient(225deg, var(--cream) 25%, transparent 25%) 0 0 / 8px 8px; }
.match::before { top: -5px; transform: scaleY(-1); } .match::after { bottom: -5px; }
.match .pct { font-size: 34px; padding-bottom: 6px; border-bottom: 1px dashed rgba(43,36,30,.45); } .match .pct small { color: var(--ink); }
.match .duo { align-self: stretch; text-align: left; color: var(--ink); font-size: 11.5px; line-height: 1.8; } .match .duo span { background: none; color: var(--ink-soft); min-width: 0; margin-right: 8px; padding: 0; }
.match .duo span::after { content: " …"; }
.pair { background: var(--cream); border: 2px solid #000; box-shadow: 0 3px 0 #000; }
/* ---------- the choices are pictures: a tile per model, its name small underneath ---------- */
.opts.pics, .opts.pics.kinds { grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 6px; } .opts.pics.four, .opts.pics:not(.kinds) { grid-template-columns: repeat(4, 1fr); }
.opts.pics button { min-height: 0; padding: 4px 2px 7px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 2px; border: 1.5px solid var(--amber-d); background: rgba(243,227,195,.07); font-size: 11.5px; line-height: 1.2; text-align: center; }
.opts.pics button img { width: 100%; aspect-ratio: 1; object-fit: contain; opacity: 0; transition: opacity .2s; pointer-events: none; } .opts.pics button img.on { opacity: 1; }
.opts.pics button:active { background: var(--amber); color: var(--board); }
/* ---------- no boxes: the things stand in a row on the counter's shelf, each with its paper tag ---------- */
.opts.pics, .opts.pics.kinds, .opts.pics.four, .opts.pics:not(.kinds) { gap: 0; margin-top: 2px; }
.opts.pics button { padding: 0 0 4px; gap: 0; border: 0; background: none; }
.opts.pics button img { border-bottom: 3px solid var(--amber); box-shadow: 0 5px 0 #4a2c12, 0 12px 10px -4px rgba(0,0,0,.55); filter: drop-shadow(0 3px 2px rgba(0,0,0,.5)); transition: opacity .2s, transform .12s; }
.opts.pics.kinds button img { padding: 0 8px; box-sizing: border-box; }
.opts.pics button span { margin-top: 13px; padding: 3px 7px 2px; background: var(--cream); color: #2b1a0e; font-size: 11px; box-shadow: 0 2px 0 rgba(0,0,0,.45); transform: rotate(-2deg); }
.opts.pics button:nth-child(even) span { transform: rotate(1.5deg); }
.opts.pics button:active { background: none; color: inherit; } .opts.pics button:active img { transform: translateY(-7px); filter: drop-shadow(0 10px 3px rgba(0,0,0,.45)); } .opts.pics button:active span { background: var(--amber); }
@media (prefers-reduced-motion: reduce) { .opts.pics button img { transition: none; } }
/* straight tags, a line under each kind (where it is from, how it bites); the result is headed 궁합 */
.opts.pics button span, .opts.pics button:nth-child(even) span { transform: none; }
.opts.pics button img { opacity: 1; } .opts.pics.kinds button img { aspect-ratio: auto; height: 100px; }
.opts.pics button small { display: block; margin-top: 7px; font-size: 10.5px; line-height: 1.45; color: rgba(243,227,195,.78); } .opts.pics button:active small { color: rgba(243,227,195,.78); }
.match .mt { font-size: 11px; letter-spacing: .12em; color: var(--ink-soft); } .match .say { font-size: 12.5px; line-height: 1.6; color: var(--ink); word-break: keep-all; padding: 2px 4px 0; }
/* the three kinds are a list: its picture, its own name with the korean beside it, and what it is like to eat */
#panel { overflow-y: auto; } .order:empty { display: none; }
.opts.pics.kinds { grid-template-columns: 1fr; gap: 0; margin-top: 0; }
.opts.pics.kinds button { flex-direction: row; align-items: center; gap: 10px; padding: 4px 0; text-align: left; border-bottom: 1px dotted rgba(240,166,58,.4); }
.opts.pics.kinds button:last-child { border-bottom: 0; }
.opts.pics.kinds button img { flex: none; width: 58px; height: 58px; padding: 0; border: 0; box-shadow: none; }
.opts.pics.kinds .tx { flex: 1; min-width: 0; } .opts.pics.kinds .tx b { font-weight: 400; font-size: 14px; color: var(--amber); margin-right: 7px; }
.opts.pics.kinds .tx span { display: inline-block; margin: 0; padding: 0; background: none; box-shadow: none; color: var(--cream); font-size: 11.5px; }
.opts.pics.kinds .tx small { margin-top: 4px; font-size: 10.5px; line-height: 1.5; word-break: keep-all; }
.opts.pics.kinds button:active img { transform: none; } .opts.pics.kinds button:active { background: rgba(240,166,58,.14); } .opts.pics.kinds button:active span { background: none; }

/* the three kinds side by side: a big picture each, its name, and three short lines on what it is like */
.opts.pics.kinds { grid-template-columns: repeat(3, 1fr); gap: 0 6px; margin-top: 2px; }
.opts.pics.kinds button { flex-direction: column; align-items: center; gap: 0; padding: 0 0 4px; text-align: center; border-bottom: 0; }
.opts.pics.kinds button img { width: 100%; height: auto; aspect-ratio: 1; padding: 0; }
.opts.pics.kinds .tx { flex: none; width: 100%; } .opts.pics.kinds .tx b { display: block; margin: 2px 0 0; font-size: 12.5px; white-space: nowrap; }
.opts.pics.kinds .tx span { display: block; margin: 2px 0 5px; font-size: 11px; opacity: .75; }
.opts.pics.kinds .tx small { display: block; margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--cream); opacity: 1; white-space: nowrap; }

/* coming in: the shop alone for a moment, then the counter rises from below */
#panel, #stage { transition: transform .6s cubic-bezier(.22,1,.36,1), opacity .35s; } #app.enter #panel { transform: translateY(105%); } #app.enter #stage { transform: translateY(45%); opacity: 0; }
@media (prefers-reduced-motion: reduce) { #panel, #stage { transition: none; } }
.row.go { margin-bottom: 8px; } .row.go button { max-width: none; }
/* ---------- one system (shared with the muay thai ring). type: 11 meta / 14 words and buttons / 18 titles / 28 the result. one gold, one ink, one cream; buttons have a black edge and a hard shadow ---------- */
:host { --t-s: 11px; --t-m: 14px; --t-l: 18px; --t-xl: 28px; --board: #1d1613; --board2: #1d1613; --cream: #f6ecd6; --amber: #f2b632; --amber-d: #8a6420; --ink: #1d1613; }
.q i, .q .code, .order, .hint, .photo .hint, .opts button small, .opts.pics button span, .opts.pics button small, .opts.pics.kinds .tx span, .opts.pics.kinds .tx small, .match .mt, .match .duo, .field textarea { font-size: var(--t-s); }
.q, .opts button, .opts.three button, .opts.four button, .opts.pics.kinds .tx b, .match .pct small, .match .say, .match p, .row button, .pair, .wait, .field input { font-size: var(--t-m); }
.match .twist, .hearts { font-size: var(--t-l); } .match .pct { font-size: var(--t-xl); }
.q i { border: 0; padding: 0; letter-spacing: 0; } .order, .match .mt { letter-spacing: 0; }
.panel { border-top: 2px solid #000; box-shadow: inset 0 2px 0 rgba(242,182,50,.55), 0 -4px 0 rgba(0,0,0,.35); padding-top: 16px; }
.opts button small, .opts.pics button small, .hint { color: rgba(246,236,214,.8); } .opts.pics.kinds .tx span { opacity: .8; }
.row button { height: 40px; border: 2px solid #000; box-shadow: 0 4px 0 #000; } .row button.alt { background: var(--cream); color: var(--ink); border-color: #000; box-shadow: 0 4px 0 #000; }
.row button:active, .row button.alt:active { transform: translateY(3px); box-shadow: 0 1px 0 #000; }
.match { box-shadow: 0 4px 0 #000; padding: 12px 16px; gap: 8px; } .pair { box-shadow: 0 4px 0 #000; padding: 4px 12px; gap: 8px; }
</style>
<div id="app">
  <div class="awning"></div><div class="sign">CHURRERÍA</div>
  <div id="stage" aria-hidden="true"></div><div class="counter"></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"><span class="lbl" aria-hidden="true">나가기</span></button>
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
  const top = vis ? vis.top : H, bot = vis ? vis.top - (vis.top - vis.bot) * .82 : H * .3;      // from about her waist up to the top of her head, with room for what she holds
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
let giveTk = 0;
async function giveOrder(o) {      // whatever she has chosen so far goes straight into her hands
  const tk = ++giveTk; if (!girl || !o.kind) return clearHands();
  const fill = o.kind.k === "relleno", sauce = o.sauce, half = !!o.count && o.count.n < 1;
  const model = await (half ? halfModel(o.kind, keyOf(o.kind, sauce)) : churroModel(o.kind, keyOf(o.kind, sauce))), cm = sauce && !sauce.none && !fill ? await cupModel(sauce.drink ? "cafe" : "cup") : null; if (tk !== giveTk) return;
  clearHands();
  const grp = new T.Group(), n = Math.ceil(o.count ? o.count.n : 1), len = o.kind.len || .23, fan = n === 3 ? [.42, 0, -.42] : n === 2 ? [.32, -.32] : [0];
  for (let i = 0; i < n; i++) { const c = model ? model.clone(true) : churro(o.kind, len); fillTint(c, o.kind, sauce); sugared(c, sauce);
    c.rotation.z = fan[i]; if (half) c.rotation.x = o.kind.k === "lazo" ? .25 : .6; c.position.x = fan[i] * .125; c.position.z = i * .02; grp.add(c); }
  const big = vis ? (vis.top - vis.bot) / 1.25 : 1.4;      // a churro is about a forearm long next to her
  const wrapR = new T.Group(); wrapR.add(grp); grp.position.y = -len * (half ? .1 : .28); wrapR.scale.setScalar(big); wrapR.rotation.set(.1, .25, .06); scene.add(wrapR); hand.churros = wrapR;
  if (cm) { const cup = cm.clone(true); if (!sauce.drink) tint(cup, /Chocolate/, sauce.col);      // the same cup, filled with the sauce she chose
    const wrapL = new T.Group(); wrapL.add(cup); cup.position.y = .01; cup.rotation.x = .5; wrapL.scale.setScalar(big); scene.add(wrapL); hand.sauce = wrapL; }
  if (!girl.hold) girl.hold = .001;
}

/* ---------- the order, step by step ---------- */
const order = {};
const panel = $("panel");
function step(q, opts, cls, extra) {
  panel.innerHTML = `<div class="q"><i>점원</i><span>${q}</span></div><div class="order" id="ord">${orderLine()}</div><div class="opts pics ${cls || ""}"></div>`;
  const box = panel.querySelector(".opts");
  for (const o of opts) { const b = document.createElement("button"); b.type = "button"; if (o.wide) b.className = "wide";
    b.innerHTML = `<img alt="" draggable="false" src="${PIC(o.pic)}">` + (o.es ? `<div class="tx"><b>${o.es}</b>${tr(o.name) === o.es ? "" : `<span>${o.name}</span>`}${o.tags.map(t => `<small>${t}</small>`).join("")}</div>` : `<span>${o.name}</span>`);
    b.addEventListener("click", () => { sfx("select"); o.go(); }); box.append(b); }
  if (extra) extra(box);
}
const orderLine = () => [order.kind && order.kind.name, order.count && order.count.name, order.sauce && order.sauce.name].filter(Boolean).join(" · ");
/* ---------- 츄러스 궁합. the shop is 영수's: every order is scored against his (고리형 · 초콜릿 · 두 개 = 100). an order can also travel as a short code
   (and a link, where the page has one); whoever gets it is scored against the sender instead ---------- */
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const OWNER = { kind: KINDS[0], sauce: SAUCES[0], count: COUNTS[2], name: "영수" };
const codeOf = (o, name) => [o.kind.k, o.sauce.k, o.count.n].join("-") + (name ? "-" + name : "");
function parseCode(c) {
  const m = String(c || "").trim().match(/([a-z]+)-([a-z]+)-(0?\.5|1|2|3)(?:-(.{1,20}))?$/i); if (!m) return null;
  const kind = KINDS.find(k => k.k === m[1].toLowerCase()), sauce = SAUCES.find(x => x.k === m[2].toLowerCase()), count = COUNTS.find(x => x.n === +m[3]);
  return kind && sauce && count ? { kind, sauce, count, name: (m[4] || "").trim() } : null;
}
let from = null;
try { const q = new URLSearchParams(location.search).get("churro") || (location.hash.match(/churro=([^&]+)/) || [])[1]; if (q) from = parseCode(decodeURIComponent(q)); } catch (e) {}
const other = () => from || OWNER, otherName = () => other().name || "친구";
const myName = { get: () => { try { return localStorage.getItem("churroName") || ""; } catch (e) { return ""; } }, set: (v) => { try { localStorage.setItem("churroName", v); } catch (e) {} } };
/* how close two choices are. the same choice is full marks: 종류 45 + 소스 35 + 개수 20 */
const SIM = { kind: { same: 45, "lazo|porra": 30, "porra|relleno": 18, "lazo|relleno": 10 },
  sauce: { same: 35, "choco|white": 24, "cafe|white": 20, "cafe|choco": 12, "cafe|sugar": 10, "sugar|white": 8, "choco|sugar": 0 },
  count: { same: 20, "1|2": 14, "0.5|1": 12, "2|3": 8, "1|3": 6, "0.5|2": 0, "0.5|3": 0 } };
const sim = (t, a, b) => a === b ? SIM[t].same : SIM[t][[a, b].sort().join("|")] ?? 0;
const matchOf = (a, b) => sim("kind", a.kind.k, b.kind.k) + sim("sauce", a.sauce.k, b.sauce.k) + sim("count", String(a.count.n), String(b.count.n));
const heartCol = (p) => { const k = Math.floor(p / 10) / 10; return `rgb(${Math.round(24 + 198 * k)},${Math.round(24 + 4 * k)},${Math.round(24 + 28 * k)})`; };      // ten steps: black at 0, deep red at 100
const HEART = '<svg viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 0h2v1h-2zM6 0h2v1h-2zM0 1h4v1h-4zM5 1h4v1h-4zM0 2h9v2h-9zM1 4h7v1h-7zM2 5h5v1h-5zM3 6h3v1h-3zM4 7h1v1h-1z"/></svg>';
const pair = document.createElement("div"); pair.className = "pair"; pair.hidden = true; $("app").append(pair);
function showPair(p) {
  pair.hidden = p == null; if (p == null) return;
  pair.innerHTML = `<span>${esc(otherName())}</span><i style="color:${heartCol(p)}">${HEART}</i><button type="button" id="meName" aria-label="내 이름 바꾸기">${esc(myName.get() || "나")}</button>`;
  pair.classList.remove("in"); void pair.offsetWidth; pair.classList.add("in");
  $("meName").addEventListener("click", () => { sfx("tap"); askName(); });
}
/* ---------- the choices are pictures of the models themselves: each is drawn once, off screen, and kept ---------- */
const tScene = new T.Scene(); tScene.add(new T.HemisphereLight(0xfff3e4, 0x6a5040, 1.2)); { const d = new T.DirectionalLight(0xffffff, .9); d.position.set(1, 2, 3); tScene.add(d); }
const tCam = new T.PerspectiveCamera(22, 1, .01, 20), thumbs = {};
const PIC = (k) => `churro/pics/${k}.webp?v=13`;      // the pictures are baked ahead (bake(), below), so nothing has to load to choose
function thumb(make) {
  return Promise.resolve().then(make).then(obj => { if (!obj) return "";
    const S = 384, rt = new T.WebGLRenderTarget(S, S); rt.texture.encoding = T.sRGBEncoding;
    tScene.add(obj); obj.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(obj), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
    const r = Math.max(sz.x, sz.y, sz.z * .6) * .56, dist = r / Math.tan(T.MathUtils.degToRad(11));
    c.y = bb.min.y + r * .9; tCam.position.set(c.x, c.y + dist * .22, c.z + dist); tCam.lookAt(c); tCam.updateProjectionMatrix();
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(tScene, tCam);
    const px = new Uint8Array(S * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, S, S, px); renderer.setRenderTarget(null); rt.dispose(); tScene.remove(obj);
    const cv = document.createElement("canvas"); cv.width = cv.height = S; const x = cv.getContext("2d"), im = x.createImageData(S, S);
    for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); x.putImageData(im, 0, 0); return cv.toDataURL("image/png"); });
}
/* half of one: the model really is cut. everything above the middle is pressed down onto the cut, and the cut is closed with its inside (dough, and the filling where there is one) */
const HALF = { lazo: [{ len: .1, flip: true }, "lazohalf"], porra: [{ len: .18, flip: true }, "porrahalf"], relleno: [{ len: .17 }, "rellenohalf"], custard: [{ len: .17 }, "rellenohalf"] };
const halfModel = (kind, key) => { const h = HALF[key]; return h ? churroModel(h[0], h[1]) : churroModel(kind, key); };      // each half is a model of its own, used as it was made
const tint = (o, re, col) => o.traverse(m => { if (m.isMesh && re.test(m.material.name)) { m.material = m.material.clone(); m.material.color.set(col).convertSRGBToLinear(); if (/cut$/.test(m.material.name)) m.material.color.multiplyScalar(.62); } });      // a cut face looks straight up into the lamps
const keyOf = (kind, sauce) => kind.k === "relleno" ? (!sauce || sauce.k === "choco" ? "relleno" : "custard") : kind.k;
const sugared = (c, sauce) => { const on = !!(sauce && sauce.none); c.traverse(o => { if (/Sugar/.test(o.name)) o.visible = on; }); };      // sugar only when she asks for it; otherwise plain
const fillTint = (c, kind, sauce) => { if (kind.k === "relleno" && sauce && sauce.k !== "choco") tint(c, /Filling/, sauce.none ? "#f2d9a0" : sauce.col); };      // the filling she chose
async function bunch(kind, n, sauce, lean) {      // n of a kind, fanned the way she holds them; under one, a cut half
  const key = keyOf(kind, sauce), model = await (n < 1 ? halfModel(kind, key) : churroModel(kind, key));
  const g = new T.Group(), fan = n === 3 ? [.42, 0, -.42] : n === 2 ? [.32, -.32] : [lean || 0];
  for (let i = 0; i < fan.length; i++) { const c = model ? model.clone(true) : churro(kind, kind.len); fillTint(c, kind, sauce); sugared(c, sauce);
    c.rotation.z = fan[i]; if (n < 1) c.rotation.x = kind.k === "lazo" ? .3 : .75; c.position.x = fan[i] * .125; c.position.z = i * .02; g.add(c); }
  return g;
}
async function kindPic(kind) {      // one of each, leaning; the filled one has a cut half in front so the filling shows
  const g = await bunch(kind, 1, null, -.5); if (kind.k !== "relleno") return g;
  const h = await bunch(kind, .5); h.position.set(-.08, 0, .07); g.add(h); return g;
}
async function bake() {      // every picture the order needs, as data urls (run once when the models change; saved to churro/pics)
  const out = {}, add = async (k, make) => { out[k] = await thumb(make); };
  for (const k of KINDS) { await add("k_" + k.k, () => kindPic(k)); for (const c of COUNTS) await add(`c_${k.k}_${c.n}`, () => bunch(k, c.n)); await add("s_sugar_" + k.k, () => bunch(k, 1, SAUCES[3])); }
  for (const x of SAUCES) { if (!x.none) await add("s_" + x.k, () => cupPic(x)); await add("f_" + x.k, () => bunch(KINDS[2], .5, x)); }
  return out;
}
async function cupPic(s) { const cm = await cupModel(s.drink ? "cafe" : "cup"); if (!cm) return sauceCup(s); const c = cm.clone(true); if (!s.drink) tint(c, /Chocolate/, s.col); c.rotation.x = .55; const g = new T.Group(); g.add(c); return g; }
function askKind() {
  for (const k in order) delete order[k]; clearHands(); if (girl) girl.hold = 0; showPair(null);
  step(from ? `${esc(otherName())}님이 보냈어요. 어떤 츄러스로 드릴까요?` : "어떤 츄러스로 드릴까요?", KINDS.map(k => ({ name: k.name, es: k.es, tags: k.tags, pic: "k_" + k.k, go: () => { order.kind = k; askCount(); } })), "kinds", () => {
    if (from) return; const b = document.createElement("button"); b.type = "button"; b.className = "code"; b.textContent = "받은 코드"; b.addEventListener("click", () => { sfx("tap"); askCode(); }); panel.querySelector(".q").append(b); });
}
function askCount() { step("츄러스 몇 개 드릴까요?", COUNTS.map(c => ({ name: c.name, pic: `c_${order.kind.k}_${c.n}`, go: () => { order.count = c; giveOrder(order); askSauce(); } })), "four"); }
function askSauce() { step(order.kind.k === "relleno" ? "필링은 뭘로 드릴까요?" : "디핑 소스는 뭘로 드릴까요?", SAUCES.map(s => ({ name: s.short || s.name, pic: order.kind.k === "relleno" ? "f_" + s.k : s.none ? "s_sugar_" + order.kind.k : "s_" + s.k, go: () => { order.sauce = s; giveOrder(order); served(); } }))); }
function field(q, html, back, ok, okLabel) {
  panel.innerHTML = `<div class="q"><i>점원</i><span>${q}</span></div><div class="field">${html}</div><div class="row"><button type="button" class="alt" id="fBack">돌아가기</button>${ok ? `<button type="button" id="fOk">${okLabel}</button>` : ""}</div>`;
  $("fBack").addEventListener("click", () => { sfx("tap"); back(); }); if (ok) $("fOk").addEventListener("click", ok);
}
function askCode(bad) {
  field(bad ? "코드를 다시 확인해 주세요" : "받은 코드를 알려주세요", `<input id="codeIn" type="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="예: porra-white-1">`, askKind,
    () => { const f = parseCode($("codeIn").value); if (!f) { sfx("tap"); return askCode(true); } sfx("select"); from = f; askKind(); }, "확인");
}
function askName() {
  field("이름을 알려주세요", `<input id="nameIn" type="text" maxlength="12" autocomplete="off" placeholder="내 이름" value="${esc(myName.get())}">`, () => served(true),
    () => { sfx("select"); myName.set($("nameIn").value.trim().replace(/-/g, " ")); served(true); }, "확인");
}
const tr = (s) => window.i18n ? window.i18n.tr(s) : s;      // text that never reaches the page (the share message, the words painted on the photo)
async function send() {
  const name = myName.get(), code = codeOf(order, name), base = /^https?:$/.test(location.protocol) && !/claude|anthropic|usercontent/.test(location.hostname) ? location.origin + location.pathname : "";
  const url = base ? base + "?churro=" + encodeURIComponent(code) : "", text = (name ? name + ": " : "") + tr("츄러스 궁합 볼래?") + (url ? "" : `\n${tr("코드")}: ${code}`), all = url ? text + "\n" + url : text;
  let how = ""; try { if (navigator.share) { await navigator.share(url ? { text, url } : { text }); how = "보냈어요"; } } catch (e) { how = ""; }
  if (!how) { try { await navigator.clipboard.writeText(all); how = "복사했어요. 친구에게 붙여넣어 보내세요"; } catch (e) { how = "아래 글을 복사해 보내세요"; } }
  field(how, `<textarea id="sendTxt" readonly rows="3">${esc(all)}</textarea>`, () => served(true));
}
/* what the score means, said sideways: which of the three agree (종류, 소스, 양), never the orders themselves */
function sayOf(a, b) {      // a: theirs, b: mine
  const k = a.kind.k === b.kind.k, s = a.sauce.k === b.sauce.k, c = a.count.n === b.count.n;
  if (k && s && c) return "입맛도 양도 똑같네. 주문은 한 번에 끝나겠다.";
  if (k && s) return b.count.n < a.count.n ? "입맛은 같은데 양이 좀 차이 나네. 내 거 뺏어 먹는 건 아니겠지?" : "입맛은 같은데 양이 좀 차이 나네. 남으면 내가 먹을게.";
  if (k && c) return "츄러스랑 양은 같은데 찍어 먹는 게 다르네. 소스는 각자 시키자.";
  if (s && c) return "츄러스만 다르고 나머지는 같네. 한 입씩 바꿔 먹자.";
  if (k) return "고른 츄러스만 같네. 그래도 제일 중요한 게 같다.";
  if (s) return "소스 취향만 같네. 컵은 하나만 시켜도 되겠다.";
  if (c) return "먹는 양만 같네. 서로 뺏어 먹을 일은 없겠다.";
  return "하나도 안 겹치네. 대신 서로 다른 거 맛볼 수 있겠다.";
}
function served(again) {
  if (!again) sfx("find");
  const p = matchOf(other(), order), me = myName.get() || "나"; order.pct = p; order.cap = `${otherName()} ♥ ${me} ${p}점`;
  panel.innerHTML = `<div class="match"><div class="mt">츄러스 궁합</div><div class="pct" style="color:${heartCol(p)}">${p}<small>점</small></div>
    <p class="say">${sayOf(other(), order)}</p></div>
    <div class="row go"><button type="button" id="walk">츄러스 들고 바르셀로나 구경하기</button></div>
    <div class="row"><button type="button" class="alt" id="re">다시</button><button type="button" class="alt" id="shot">사진</button><button type="button" id="send">친구에게 보내기</button></div>`;
  $("re").addEventListener("click", () => { sfx("tap"); askKind(); });
  $("shot").addEventListener("click", photo);
  $("walk").addEventListener("click", () => { sfx("select"); const g = hand.churros && hand.churros.children[0]; onExit(g ? g.clone(true) : null); });      // she leaves with the churros in her hand
  $("send").addEventListener("click", () => { sfx("select"); send(); });
  showPair(p); if (!again && p >= 70) hearts();
}
function hearts() { if (reduceMotion) return; for (let i = 0; i < 6; i++) setTimeout(() => { const e = document.createElement("div"); e.className = "hearts"; e.textContent = "♥";
  e.style.left = (40 + Math.random() * 20) + "%"; e.style.top = (40 + Math.random() * 15) + "%"; $("app").append(e); setTimeout(() => e.remove(), 1500); }, i * 130); }

/* ---------- a photo: the shop, her and the churros, in a polaroid ---------- */
let bgImg = null;
const bgReady = new Promise(r => { const im = new Image(); im.onload = () => { bgImg = im; r(); }; im.onerror = r; im.src = "churro/shop.jpg?v=2"; });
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
  x.fillText(tr(`바르셀로나 · ${order.kind.name}`), c.width / 2, ph + P + 52);
  x.fillStyle = "#c8343a"; x.font = '24px "Galmuri11", sans-serif'; x.fillText(tr(order.cap || ""), c.width / 2, ph + P + 92);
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
  show() { host.hidden = false; $("app").classList.add("enter"); setTimeout(() => $("app").classList.remove("enter"), reduceMotion ? 0 : 1100); layout(); shown = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame);
    $("photo").hidden = true; $("wait").hidden = !!girl; askKind(); setTimeout(() => { for (const k in CHURRO_GLB) getBuf(CHURRO_GLB[k]); }, 1500);
    load().then(ok => { $("wait").hidden = ok; if (!ok) $("wait").textContent = "불러오지 못했어요"; layout(); }); },
  hide() { shown = false; },
  _debug: { order, KINDS, SAUCES, COUNTS, get girl() { return girl; }, pick: (a, b, c) => { order.kind = KINDS[a]; order.sauce = SAUCES[b]; order.count = COUNTS[c]; giveOrder(order); served(); }, photo, matchOf, bake, tryPic: (key, len, rx, flip) => thumb(() => churroModel({ len, flip }, key).then(m => { const g = new T.Group(), c = m.clone(true); c.rotation.x = rx; g.add(c); return g; })), sayOf, parseCode, askKind, hand, scene, set from(c) { from = c ? parseCode(c) : null; }, get from() { return from; } }
};
};
