(function () {
const TPL = "<style>\n/* Layout: \ud55c \ud654\uba74. \ucd9c\ub801\ub2e4\ub9ac \uadf8\ub9bc\uc774 \ud654\uba74\uc744 \uaf49 \ucc44\uc6b0\uace0, \uadf8\ub9bc \uc18d\uc5d0 \ub3c4\ud2b8 \uc0b0\uc591\u00b7\uc194\ubc29\uc6b8\uc774 \uc228\uc5b4 \uc788\uc74c(#hunt). \uc544\ub798 \uce74\ub4dc\uc5d0 \ucc3e\uc744 \uac83 2\uce78 + \ucc30\uce75 \ubc84\ud2bc. \ub2e4 \ucc3e\uc73c\uba74 \uc0ac\uc9c4(\ud3f4\ub77c\ub85c\uc774\ub4dc)\uc774 \uc704\uc5d0 \ub738 */\n:host { --ink: #1b1b2f; --paper: #fdf6e3; --soft: #5b5b78; --px: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; color-scheme: dark; }\n[hidden] { display: none !important; }\nhtml, body { height: 100%; }\n#app { font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; } .x-body { background: #0b0f1e; color: #fff; overflow: hidden; -webkit-tap-highlight-color: transparent; font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; }\n#app { position: relative; height: 100%; overflow: hidden; background: linear-gradient(#2f7bd8 0 45%, #5a3d28 55% 100%); }\n#pic { position: absolute; background: url(\"bridge/malaga5s.jpg?v=3\") 0 0 / 100% 100% no-repeat; }\n#stage { position: absolute; inset: 0; touch-action: none; }\n#stage canvas { display: block; width: 100%; height: 100%; }\n.card { position: absolute; left: 50%; transform: translateX(-50%); top: 10px; z-index: 3;\n  background: var(--paper); color: var(--ink); border: 3px solid var(--ink); box-shadow: 4px 4px 0 var(--ink); padding: 10px 18px; text-align: center; min-width: 200px; }\n.card b { display: block; font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-weight: 400; font-size: .8rem; }\n.card span { font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-size: .55rem; color: var(--soft); }\n.card { display: flex; align-items: center; gap: 10px; padding: 8px 10px; text-align: left; white-space: nowrap; }\n.slots { display: flex; gap: 4px; }\n.slot { width: 36px; height: 36px; border: 2px solid var(--ink); background: #efe6cc; display: grid; place-items: center; }\n.slot img { width: 26px; height: 26px; object-fit: contain; image-rendering: pixelated; filter: brightness(0); opacity: .28; transition: filter .3s, opacity .3s, transform .3s; }\n.slot.got img { filter: none; opacity: 1; transform: scale(1.12); }\n#stick { position: absolute; left: max(18px, env(safe-area-inset-left, 0px)); bottom: calc(env(safe-area-inset-bottom, 0px) + 18px); z-index: 3; width: 108px; height: 108px; border-radius: 50%; background: rgba(253,246,227,.3); border: 3px solid rgba(27,27,47,.75); touch-action: none; }\n#knob { position: absolute; left: 50%; top: 50%; width: 46px; height: 46px; margin: -23px 0 0 -23px; border-radius: 50%; background: var(--paper); border: 3px solid var(--ink); pointer-events: none; }\n.snap { position: absolute; left: 50%; margin-left: -38px; bottom: calc(env(safe-area-inset-bottom, 0px) + 14px); z-index: 3; width: 76px; height: 60px; display: grid; place-items: center; padding: 0; border: 0; background: none; cursor: pointer; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }\n.snap:disabled { cursor: default; opacity: .5; filter: grayscale(1) drop-shadow(0 3px 0 rgba(0,0,0,.35)); }\n.snap:not(:disabled) { animation: ready 1s steps(2) infinite; }\n.snap:focus-visible, .spot:focus-visible { outline: 3px solid #ffcc33; outline-offset: 2px; }\n@keyframes ready { 50% { transform: translateY(-3px); } }\n#hunt { position: absolute; inset: 0; z-index: 2; pointer-events: none; }\n.spot { position: absolute; transform: translate(-50%, -50%); padding: 0; min-width: 44px; min-height: 44px; border: 0; background: none; cursor: pointer; pointer-events: auto; }\n.spot::after { content: \"\"; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 8px #fff; opacity: 0; pointer-events: none; }\n.spot.hintme::after { animation: ring 1.2s cubic-bezier(.22,1,.36,1) 2; }\n.spot.pop { pointer-events: none; }\n.spot.pop::after { animation: ring .5s cubic-bezier(.22,1,.36,1) 1; }\n@keyframes ring { 0% { opacity: .9; transform: scale(.4); } 100% { opacity: 0; transform: scale(1.6); } }\n.heart { position: absolute; z-index: 4; font-size: 20px; color: #ff5a7a; text-shadow: 0 1px 0 #7a1730; pointer-events: none; animation: heart 1.1s cubic-bezier(.22,1,.36,1) forwards; }\n@keyframes heart { from { opacity: 0; transform: translate(-50%, 0) scale(.5); } 20% { opacity: 1; } to { opacity: 0; transform: translate(-50%, -54px) scale(1.2); } }\n/* the bridge again on its own layer (deck and railings below the far end), so it can sway while the mountain stays still */\n#pic2 { position: absolute; inset: 0; background: url(\"bridge/malaga5s.jpg?v=3\") 0 0 / 100% 100% no-repeat; clip-path: polygon(49.7% 46.5%, 60% 50%, 100% 57%, 100% 100%, 0 100%, 0 57%, 40% 50%); will-change: transform; }\n.patch { position: absolute; opacity: 0; transition: opacity .25s; }\n.patch.on { opacity: 1; }\n.flash { position: absolute; inset: 0; z-index: 6; background: #fff; opacity: 0; pointer-events: none; transition: opacity .5s; }\n.flash.on { opacity: 1; transition: none; }\n.photo { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; background: rgba(8,10,20,.72); padding: 16px; }\n.photo figure { margin: 0; background: #fffdf6; padding: 12px 12px 10px; box-shadow: 0 10px 30px rgba(0,0,0,.5); transform: rotate(-2deg); animation: develop .5s cubic-bezier(.22,1,.36,1); max-width: min(86cqw, 380px); }\n.photo canvas { display: block; width: 100%; height: auto; max-height: 58cqh; object-fit: cover; }\n.photo figcaption { color: var(--ink); font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-size: .8rem; text-align: center; padding-top: 10px; }\n.photo figcaption small { display: block; font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-size: .5rem; color: var(--soft); margin-top: 6px; }\n@keyframes develop { from { transform: rotate(4deg) translateY(40px) scale(.8); opacity: 0; } }\n@media (prefers-reduced-motion: reduce) { .snap:not(:disabled), .spot.hintme img, .photo figure { animation: none; } }\n.hint { position: absolute; left: 0; right: 0; top: 72px; margin: 0; z-index: 3; text-align: center; font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-weight: 700; font-size: .8rem; pointer-events: none; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.8);\n  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); line-height: 1.8; }\n.back { position: absolute; left: 10px; top: 12px; z-index: 4; font: inherit; font-family: \"Galmuri11\", \"Apple SD Gothic Neo\", sans-serif; font-size: .55rem; height: 44px; padding: 0 10px; border: 3px solid var(--ink); background: var(--paper); color: var(--ink); box-shadow: 3px 3px 0 var(--ink); cursor: pointer; }\n.card { left: auto !important; right: 10px; transform: none !important; }\n</style><div id=\"app\">\n  <button class=\"back\" id=\"back\" type=\"button\" aria-label=\"\uc5ec\ud589 \uc9c0\uad6c\ub85c \ub3cc\uc544\uac00\uae30\"><span class=\"lbl\" aria-hidden=\"true\">나가기</span></button>\n  <div id=\"pic\">\n    <img class=\"patch\" id=\"patchIbex\" src=\"bridge/patch_ibex.png?v=2\" alt=\"\" style=\"left:66.687%;top:13.2%;width:10.304%;height:7.74%\">\n    <img class=\"patch\" id=\"patchBag\" src=\"bridge/patch_bag.png?v=2\" alt=\"\" style=\"left:18.318%;top:25.363%;width:11.408%;height:8.984%\">\n    <div id=\"pic2\">\n      <img class=\"patch\" id=\"patchCone\" src=\"bridge/patch_cone.png\" alt=\"\" style=\"left:71.021%;top:81.341%;width:9.2%;height:6.911%\">\n    </div>\n  </div>\n  <div id=\"stage\" aria-label=\"\ub9d0\ub77c\uac00 \ucd9c\ub801\ub2e4\ub9ac. \ub2e4\ub9ac \uc704\ub97c \ub204\ub974\uac70\ub098 \uc190\uac00\ub77d\uc73c\ub85c \ub04c\uba74 \uce90\ub9ad\ud130\uac00 \ub530\ub77c\uc640\uc694.\"></div>\n  <div id=\"hunt\">\n    <button class=\"spot\" id=\"spotIbex\" type=\"button\" aria-label=\"\uc228\uc5b4 \uc788\ub294 \uc0b0\uc591\"></button>\n    <button class=\"spot\" id=\"spotCone\" type=\"button\" aria-label=\"\uc228\uc5b4 \uc788\ub294 \uc194\ubc29\uc6b8\"></button>\n    <button class=\"spot\" id=\"spotBag\" type=\"button\" aria-label=\"\uc228\uc5b4 \uc788\ub294 \ubc14\uac8c\ud2b8\"></button>\n  </div>\n  <p class=\"hint\" id=\"hint\" hidden></p>\n  <div class=\"card\">\n    <div><b>Malaga, Spain</b><span>2026.08</span></div>\n    <div class=\"slots\" aria-label=\"\ucc3e\uc744 \uac83\"><div class=\"slot\" id=\"slotIbex\"><img src=\"bridge/spr_ibex.png\" alt=\"\uc0b0\uc591\"></div><div class=\"slot\" id=\"slotCone\"><img src=\"bridge/spr_cone.png\" alt=\"\uc194\ubc29\uc6b8\"></div><div class=\"slot\" id=\"slotBag\"><img src=\"bridge/spr_bag.png?v=2\" alt=\"\ubc14\uac8c\ud2b8\"></div></div>\n  </div>\n  <button class=\"snap\" id=\"snap\" type=\"button\" hidden aria-label=\"\uc0ac\uc9c4 \ucc0d\uae30\"><img src=\"bridge/camera.png?v=3\" alt=\"\" width=\"86\" height=\"63\"></button>\n  <div class=\"photo\" id=\"photo\" hidden><figure><canvas id=\"shot\"></canvas><figcaption>El Saltillo, Spain<small>AUG 2026 \u00b7 \ub20c\ub7ec\uc11c \ub2eb\uae30</small></figcaption></figure></div>\n  <div class=\"flash\" id=\"flash\"></div>\n</div>\n";
window.startBridge = function (host, onExit) {
"use strict";
const root = host.attachShadow({ mode: "open" }); root.innerHTML = TPL;
const $ = (id) => root.getElementById(id);
$("back").addEventListener("click", () => { const b = $("back"); if (b.classList.contains("spin")) return; window.sfx?.("tap"); b.classList.add("spin");      // the earth turns once, then back to the globe
  setTimeout(() => { b.classList.remove("spin"); onExit(); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420); });
const H = .28;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function shadow() { const s = new THREE.Mesh(new THREE.CircleGeometry(H * .2, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .32, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.scale.y = .6; s.position.y = .002; return s; }
function makeCleanDoll() { return new THREE.Group(); }
const GIRL_ONLY = ["hike"];
const GIRL_OUTFITS = {      // each outfit is its own dressed model (compressed GLB inside JSON)
  hike: { name: "하이킹", file: "hike.json" },
  sport: { name: "운동복", file: "sport.json" },
  fashion: { name: "시티룩", file: "fashion.json" },
  trek: { name: "트레킹", file: "trek.json" },
  box: { name: "무에타이", file: "box.json" },
  beach: { name: "수영복", file: "beach.json" },
  kebaya: { name: "케바야", file: "kebaya.json" }   // v24: complete neon-lime swimwear model
};
const girlOf = (id) => GIRL_OUTFITS[id] ? id : "sport";
const girlCache = {};
const glbBuf = window.glbBuf || ((url) => fetch(url).then(r => r.json()).then(o => b64buf(o.glb)).catch(() => null));
const b64buf = (s) => { const bin = atob(s), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; };
const parseGlb = (buf) => new Promise((res) => new THREE.GLTFLoader().parse(buf, "", res, () => res(null)));
const stripN = (n) => n.replace(/_\d+$/, "");
/* an outfit can be a base model with some groups hidden plus separate garment parts bound to its skeleton */
async function composeOutfit(cfg) {
  const [baseB, partsJ] = await Promise.all([glbBuf(cfg.file), fetch(cfg.parts).then(r => r.json())]); if (!baseB) return null;
  const base = await parseGlb(baseB.slice(0)); if (!base) return null;
  const bones = {};
  base.scene.traverse(o => { if (o.isBone) bones[stripN(o.name)] = bones[stripN(o.name)] || o; if (o.name && cfg.hide.test(o.name)) o.visible = false; });
  base.scene.updateMatrixWorld(true);
  for (const key in partsJ) {
    const part = await parseGlb(b64buf(partsJ[key])); if (!part) continue;
    part.scene.updateMatrixWorld(true);
    const skinned = []; part.scene.traverse(o => { if (o.isSkinnedMesh) skinned.push(o); });
    for (const sm of skinned) {
      const bs = sm.skeleton.bones.map(b => bones[stripN(b.name)]); if (bs.some(x => !x)) continue;
      { // the garments are cut exactly on the body surface: puff them out ~1 cm so skin never pokes through
        const g = sm.geometry, P = g.attributes.position, N = g.attributes.normal;
        if (P && N && !g.userData.puffed) { for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * .012, P.getY(i) + N.getY(i) * .012, P.getZ(i) + N.getZ(i) * .012); P.needsUpdate = true; g.userData.puffed = true; }
      }
      base.scene.attach(sm); sm.updateMatrixWorld(true);
      // rebind against the body's own rest skeleton (the compressed body's bind data differs from the part's)
      const skel = new THREE.Skeleton(bs); skel.calculateInverses(); sm.bind(skel, sm.matrixWorld); sm.frustumCulled = false;
      // garments are cut flush with the body: bias their depth so they always win over the skin underneath
      for (const m of [].concat(sm.material)) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; m.side = THREE.DoubleSide; }
    }
  }
  return { scene: base.scene, animations: base.animations };
}
/* one body for every outfit: the shaped torso + pelvis from the swimwear model (body.json) replace each model's boxy ones */
let bodyBufP = glbBuf("body.json");   // starts downloading at once, alongside the outfit
async function swapBody(g) {
  
  const buf = await bodyBufP; if (!buf) return;
  const body = await parseGlb(buf.slice(0)); if (!body) return;
  const bones = {}; g.scene.traverse(o => { if (o.isBone) bones[stripN(o.name)] = bones[stripN(o.name)] || o; });
  g.scene.traverse(o => { if (o.isMesh && /^(Torso|Pelvis)$/.test(stripN(o.name))) o.visible = false; });
  g.scene.updateMatrixWorld(true); body.scene.updateMatrixWorld(true);
  const sk = []; body.scene.traverse(o => { if (o.isSkinnedMesh) sk.push(o); });
  for (const sm of sk) {
    const bs = sm.skeleton.bones.map(b => bones[stripN(b.name)]); if (bs.some(x => !x)) continue;
    g.scene.attach(sm); sm.updateMatrixWorld(true);
    const skel = new THREE.Skeleton(bs); skel.calculateInverses(); sm.bind(skel, sm.matrixWorld); sm.frustumCulled = false;
  }
}
function loadGirl(id) {
  id = girlOf(id);
  if (!girlCache[id]) girlCache[id] = (async () => {
    try {
      if (!THREE.GLTFLoader) return null;
      const cfg = GIRL_OUTFITS[id];
      if (cfg.parts) return await composeOutfit(cfg);
      const buf = await glbBuf(cfg.file); if (!buf) return null;
      const g = await parseGlb(buf.slice(0));
      if (g && id !== "beach" && id !== "kebaya") await swapBody(g);   // these two already have the shaped body
      return g;
    } catch (e) { return null; }
  })();
  return girlCache[id];
}
const girlReady = Promise.resolve(true);
function makeGirlDoll(outfitId) {
  const root = new THREE.Group(); root.add(shadow());
  const holder = new THREE.Group(); root.add(holder);
  const S = H * 1.12 / 2.5; holder.scale.setScalar(S);
  const touched = new Map();
  let gl = null, mixer = null, acts = {}, cur = null, bones = {}, lastT = null, restHips = null, meshes = {};
  function use(g) {
    if (gl) holder.remove(gl);
    gl = g.scene; holder.add(gl); bones = {}; meshes = {}; touched.clear();
    gl.updateMatrixWorld(true); gl.traverse(o => { if (o.isBone) bones[o.name.replace(/_\d+$/, "")] = bones[o.name.replace(/_\d+$/, "")] || o; if (o.isMesh) { meshes[o.name.replace(/_\d+$/, "")] = o; o.frustumCulled = false; } });
    mixer = new THREE.AnimationMixer(gl); acts = {};
    for (const c of g.animations) acts[c.name] = mixer.clipAction(c);
    restHips = bones.Hips.position.clone(); cur = null; play(acts.Boxing_Guard ? "Boxing_Guard" : "Idle");
  }
  function play(name) { if (cur === name || !acts[name]) return; const a = acts[name]; a.reset().play(); if (cur && acts[cur]) a.crossFadeFrom(acts[cur], .25, false); cur = name; }
  function setOutfit(id) {
    id = girlOf(id); root.userData.outfit = id;
    return loadGirl(id).then(g => { if (g && root.userData.outfit === id) use(g); return g; });
  }
  root.userData.setOutfit = setOutfit;
  root.userData.bone = (n) => bones[n];
  root.userData.outfit = girlOf(outfitId);
  root.userData.pose = (act, k, time) => {
    if (!mixer) return;
    const dt = lastT === null ? 0 : Math.min(.1, time - lastT); lastT = time;
    // three's mixer skips writing a bone when its animated value hasn't changed, so offsets added last frame would
    // pile up (the arm spins away). Undo last frame's offsets first, then let the mixer write.
    for (const [o, v] of touched) { o.quaternion.copy(v.q); o.position.copy(v.p); } touched.clear();
    play(act === "walk" ? (root.userData.run && acts.Run ? "Run" : "Walk") : (acts.Boxing_Guard ? "Boxing_Guard" : "Idle"));   // the boxing model stands in its guard; "나 잡아봐라~" is a run
    mixer.update(dt);
    holder.position.y = 0; holder.scale.setScalar(S);
    const B = bones, upE = (a, b) => Math.min(1, k / a) * (1 - Math.max(0, (k - b) / (1 - b)));
    // turn a bone about the character's own front axis (model +Z), whatever the bone's local axes are
    const zAxis = new THREE.Vector3(), qq = new THREE.Quaternion(), pq = new THREE.Quaternion(), gq = new THREE.Quaternion();
    const keep = (o) => { if (!touched.has(o)) touched.set(o, { q: o.quaternion.clone(), p: o.position.clone() }); };
    const turnZ = (bone, ang) => { if (!ang) return; keep(bone); bone.parent.getWorldQuaternion(pq); gl.getWorldQuaternion(gq);
      zAxis.set(0, 0, 1).applyQuaternion(gq).applyQuaternion(pq.invert()).normalize(); bone.quaternion.premultiply(qq.setFromAxisAngle(zAxis, ang)); };
    // point a bone (toward its child) along a direction given in the character's own space; w = 0..1 blend
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _gq = new THREE.Quaternion(), _id = new THREE.Quaternion();
    const aim = (bone, child, dir, w) => {
      if (!bone || !child || w <= 0) return; keep(bone); gl.updateMatrixWorld(true);
      bone.getWorldPosition(_a); child.getWorldPosition(_b); const cur = _b.sub(_a).normalize();
      gl.getWorldQuaternion(_gq); const tgt = dir.clone().normalize().applyQuaternion(_gq);
      _q.setFromUnitVectors(cur, tgt); _q.copy(_id.clone().slerp(_q, Math.min(1, w)));
      bone.parent.getWorldQuaternion(_pq); const loc = _pq.clone().invert().multiply(_q).multiply(_pq);
      bone.quaternion.premultiply(loc); bone.updateMatrixWorld(true);
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const bump = (a, b, c, d) => (k < a || k > d) ? 0 : k < b ? sm(a, b, k) : k < c ? 1 : 1 - sm(c, d, k);   // rise, hold, fall
    if (act === "pickup") {
      // bend down, reach to the deck with the right hand, stand up and hold it up high
      const down = bump(.05, .3, .45, .62), up = bump(.55, .72, .92, 1.01);
      if (down) {
        [B.Hips].forEach(keep); B.Hips.position.y = restHips.y - .42 * down;
        for (const s of ["L", "R"]) { aim(B["Thigh_" + s], B["Shin_" + s], V(s === "L" ? .1 : -.1, -.35, 1), down); aim(B["Shin_" + s], B["Foot_" + s], V(0, -1, -.25), down); }
        keep(B.Spine); B.Spine.rotateX(.5 * down);
        aim(B.UpperArm_R, B.Forearm_R, V(-.15, -.7, .7), down); aim(B.Forearm_R, B.Hand_R, V(-.05, -.8, .5), down);
      }
      if (up) { aim(B.UpperArm_R, B.Forearm_R, V(-.3, 1, .25), up); aim(B.Forearm_R, B.Hand_R, V(-.15, 1, .3), up); }
    } else if (act === "signature" && root.userData.outfit === "box") {
      // muay thai: left jab → right straight → right knee, from the guard
      const jab = bump(.04, .12, .2, .3), cross = bump(.3, .38, .46, .56), knee = bump(.58, .68, .82, .95);
      if (jab) { aim(B.UpperArm_L, B.Forearm_L, V(.1, .05, 1), jab); aim(B.Forearm_L, B.Hand_L, V(.05, .05, 1), jab); keep(B.Spine); B.Spine.rotateY(-.25 * jab); }
      if (cross) { keep(B.Spine); B.Spine.rotateY(.45 * cross); aim(B.UpperArm_R, B.Forearm_R, V(.15, .05, 1), cross); aim(B.Forearm_R, B.Hand_R, V(.1, .05, 1), cross); }
      if (knee) {
        aim(B.Thigh_R, B.Shin_R, V(-.05, .55, 1), knee); aim(B.Shin_R, B.Foot_R, V(0, -1, -.15), knee);
        keep(B.Spine); B.Spine.rotateX(-.25 * knee);                                       // lean back into the knee
        keep(B.Hips); B.Hips.position.y = restHips.y + .06 * knee;                          // rise onto the standing toes
        aim(B.UpperArm_L, B.Forearm_L, V(.2, .6, .8), knee * .6); aim(B.UpperArm_R, B.Forearm_R, V(-.2, .6, .8), knee * .6);   // pull the head down (clinch)
      }
    } else if (act === "signature") { const u = upE(.15, .85); turnZ(B.UpperArm_R, -1.75 * u); turnZ(B.Forearm_R, (-.55 + Math.sin(time * 12) * .4) * u); }   // other outfits: wave until their move is made
    else if (act === "take") {           // reaches straight for a point (root.userData.reach, in her own space) and brings the hand back up
      const u = bump(.2, .42, .62, 1.01), dir = root.userData.reach || V(-.1, -.6, .75);
      if (u) { keep(B.Spine); B.Spine.rotateX(.3 * u); aim(B.UpperArm_R, B.Forearm_R, dir, u); aim(B.Forearm_R, B.Hand_R, dir, u); }
    }
    else if (act === "feed") {           // holds what is in her left hand out toward a point (root.userData.reach) and keeps it there
      const u = bump(.08, .28, .86, 1.01), dir = root.userData.reach || V(.1, -.5, .8);
      if (u) { keep(B.Spine); B.Spine.rotateX(.18 * u); aim(B.UpperArm_L, B.Forearm_L, dir, u); aim(B.Forearm_L, B.Hand_L, dir, u); }
    }
    else if (act === "yahoo") {          // up on tiptoe, chest and chin lifted to the far ridge, both hands cupped at her mouth, and calls
      const u = bump(.05, .2, .88, 1.01), sh = Math.sin(time * 9) * .03 * u;
      if (u) {
        holder.position.y = H * .07 * u;                                                             // heels off the deck
        for (const s of ["L", "R"]) if (B["Foot_" + s]) { keep(B["Foot_" + s]); B["Foot_" + s].rotateX(.62 * u); }
        keep(B.Spine); B.Spine.rotateX((-.2 + sh) * u);
        const hd = B.Head || B.Neck; if (hd) { keep(hd); hd.rotateX(-.32 * u); }
        aim(B.UpperArm_R, B.Forearm_R, V(-.45, .55, .75), u); aim(B.Forearm_R, B.Hand_R, V(.55, .8, -.15), u);
        aim(B.UpperArm_L, B.Forearm_L, V(.45, .55, .75), u); aim(B.Forearm_L, B.Hand_L, V(-.55, .8, -.15), u); }
    }
    else if (act === "juggle") {         // elbows in, forearms out in front, hands bobbing in turn
      const u = bump(.03, .12, .92, 1.01), bob = Math.sin(time * 11.4) * .22;
      if (u) { aim(B.UpperArm_R, B.Forearm_R, V(-.3, -.9, .25), u); aim(B.Forearm_R, B.Hand_R, V(-.05, .1 + bob, 1), u);
        aim(B.UpperArm_L, B.Forearm_L, V(.3, -.9, .25), u); aim(B.Forearm_L, B.Hand_L, V(.05, .1 - bob, 1), u); }
    }
    else if (act === "bite") {           // brings what is in her left hand up to her mouth
      const u = bump(.1, .35, .7, 1.01), ch = Math.sin(time * 16) * .05 * u;
      if (u) { aim(B.UpperArm_L, B.Forearm_L, V(.55, -.35, .75), u); aim(B.Forearm_L, B.Hand_L, V(-.35, .55 + ch, .75), u); const hd = B.Head || B.Neck; if (hd) { keep(hd); hd.rotateX(.12 * u); } }
    }
    else if (act === "view") {           // hand shading her eyes, looking far out over the mountains
      const u = bump(.12, .3, .85, 1.01);
      if (u) { keep(B.Spine); B.Spine.rotateX(-.12 * u); const hd = B.Head || B.Neck; if (hd) { keep(hd); hd.rotateX(-.2 * u); hd.rotateY(Math.sin(time * 1.6) * .35 * u); }
        aim(B.UpperArm_R, B.Forearm_R, V(-.7, .45, .55), u); aim(B.Forearm_R, B.Hand_R, V(.8, .55, .15), u); }
    }
    else if (act === "stretch") {        // on tiptoe, arms straight up, leaning to one side and then the other
      const u = bump(.05, .2, .88, 1.01), lean = Math.sin(time * 2.4) * .3 * u;
      if (u) { holder.position.y = H * .05 * u; for (const s of ["L", "R"]) if (B["Foot_" + s]) { keep(B["Foot_" + s]); B["Foot_" + s].rotateX(.5 * u); }
        keep(B.Spine); B.Spine.rotateZ(lean);
        aim(B.UpperArm_R, B.Forearm_R, V(-.12 - lean, 1, 0), u); aim(B.Forearm_R, B.Hand_R, V(.1 - lean, 1, 0), u);
        aim(B.UpperArm_L, B.Forearm_L, V(.12 - lean, 1, 0), u); aim(B.Forearm_L, B.Hand_L, V(-.1 - lean, 1, 0), u); }
    }
    else if (act === "shake") {          // bounces on the deck to set the bridge swinging, arms out for balance
      const u = bump(.03, .12, .8, 1.01), hop = Math.abs(Math.sin(time * 9));
      if (u) { holder.position.y = hop * H * .14 * u; keep(B.Spine); B.Spine.rotateZ(Math.sin(time * 9) * .1 * u);
        aim(B.UpperArm_R, B.Forearm_R, V(-1, .15 + hop * .3, .1), u); aim(B.UpperArm_L, B.Forearm_L, V(1, .15 + hop * .3, .1), u); }
    }
    else if (act === "lie") {            // spread-eagled: arms straight out, legs apart (the whole body is laid down on the deck by the scene)
      const u = bump(.08, .3, .8, 1.01);
      if (u) { aim(B.UpperArm_R, B.Forearm_R, V(-1, .2, 0), u); aim(B.Forearm_R, B.Hand_R, V(-1, .25, 0), u); aim(B.UpperArm_L, B.Forearm_L, V(1, .2, 0), u); aim(B.Forearm_L, B.Hand_L, V(1, .25, 0), u);
        aim(B.Thigh_R, B.Shin_R, V(-.42, -1, 0), u); aim(B.Thigh_L, B.Shin_L, V(.42, -1, 0), u); }
    }
    else if (act === "pet") {            // leans over and strokes something beside her, hand going back and forth
      const u = bump(.05, .2, .85, 1.01), s = Math.sin(time * 8) * .2;
      if (u) { keep(B.Spine); B.Spine.rotateX(.42 * u); aim(B.UpperArm_R, B.Forearm_R, V(-.1, -.6, .75 + s), u); aim(B.Forearm_R, B.Hand_R, V(-.05, -.8, .5 + s), u); }
    }
    else if (act === "throw") {          // a big overhand throw: wind the arm back over the shoulder, step and whip it through, follow down
      const back = bump(.05, .3, .4, .52), fwd = bump(.42, .52, .62, .9), fol = bump(.55, .7, .8, 1.01);
      if (back) { keep(B.Spine); B.Spine.rotateY(.45 * back); B.Spine.rotateX(-.18 * back); aim(B.UpperArm_R, B.Forearm_R, V(-.45, .75, -.5), back); aim(B.Forearm_R, B.Hand_R, V(-.2, .95, -.25), back);
        aim(B.UpperArm_L, B.Forearm_L, V(.35, .35, .9), back); aim(B.Forearm_L, B.Hand_L, V(.2, .3, 1), back); }
      if (fwd) { keep(B.Spine); B.Spine.rotateY(-.4 * fwd); B.Spine.rotateX(.22 * fwd); aim(B.UpperArm_R, B.Forearm_R, V(-.05, .55, 1), fwd); aim(B.Forearm_R, B.Hand_R, V(0, .35, 1), fwd); }
      if (fol) { aim(B.UpperArm_R, B.Forearm_R, V(.15, -.4, 1), fol); aim(B.Forearm_R, B.Hand_R, V(.1, -.5, 1), fol); }
    }
    else if (act === "wave") { const u = upE(.15, .85); turnZ(B.UpperArm_R, -1.75 * u); turnZ(B.Forearm_R, (-.55 + Math.sin(time * 12) * .4) * u); }   // arm out to the side, clear of the hair
    else if (act === "flex") { const u = upE(.2, .85); turnZ(B.UpperArm_R, -.95 * u); turnZ(B.UpperArm_L, .95 * u); turnZ(B.Forearm_R, -1.5 * u); turnZ(B.Forearm_L, 1.5 * u); }
    else if (act === "jump") {
      const crouch = k < .25 ? Math.sin(k / .25 * Math.PI) : k > .8 ? Math.sin((k - .8) / .2 * Math.PI) : 0, air = k > .25 && k < .8 ? Math.sin((k - .25) / .55 * Math.PI) : 0;
      holder.position.y = air * H * .45 - crouch * H * .05; turnZ(B.UpperArm_R, -2.1 * air); turnZ(B.UpperArm_L, 2.1 * air);
    } else if (act === "squat") {
      const a = Math.abs(Math.sin(k * Math.PI * 2)) * .9;
      [B.Hips, B.Spine, B.Thigh_L, B.Thigh_R, B.Shin_L, B.Shin_R, B.UpperArm_L, B.UpperArm_R].forEach(keep);
      for (const s of ["L", "R"]) { B["Thigh_" + s].rotateX(-a); B["Shin_" + s].rotateX(2 * a); }
      B.Hips.position.y = restHips.y - 2 * .46 * (1 - Math.cos(a)); B.Spine.rotateX(a * .3);
      for (const s of ["L", "R"]) B["UpperArm_" + s].rotateX(-a * 1.2);
    }
  };
  root.userData.ready = setOutfit(root.userData.outfit);
  girlReady.then(g => { if (g) {} else { const fb = makeCleanDoll(outfitId); root.add(fb); root.userData.pose = fb.userData.pose; root.userData.setOutfit = fb.userData.setOutfit; } });
  return root;
}

/* ================= the bridge scene =================
   The picture is a flat backdrop (CSS cover). A camera is placed so its horizon and vanishing point sit exactly where
   the picture's do, and an invisible floor (y = 0) lines up with the bridge deck. She walks on that floor, so she
   shrinks as she goes deeper, like she is really on the bridge. */
const IMG = { w: 1087, h: 1447, vx: .497, vy: .478, deckL: .226, deckR: .769 }, SHOW = .6, MIDX = .5;   // at least this much of the picture's width stays on screen, so nothing hidden is cropped away   // picture's vanishing point and deck edges at its bottom row
const DECK_W = 1.6;                                    // deck width in metres (world units)
const stage = $("stage");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = THREE.sRGBEncoding;
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight(0xfff2dc, 0x6b5a48, .95));
const sun = new THREE.DirectionalLight(0xfff1d6, .7); sun.position.set(-2, 4, 3); scene.add(sun);
const camera = new THREE.PerspectiveCamera(50, 1, .05, 200);
let camH = 1.6;
function layout() {
  const W = stage.clientWidth, Hh = stage.clientHeight;
  renderer.setSize(W, Hh, false); camera.aspect = W / Hh;
  // where the picture lands on screen (background-size: cover, centred)
  const s = Math.min(Math.max(W / IMG.w, Hh / IMG.h), W / (SHOW * IMG.w)), dw = IMG.w * s, dh = IMG.h * s;
  const ox = Math.max(W - dw, Math.min(0, W / 2 - MIDX * dw)), oy = dh < Hh ? Math.max((Hh - dh) * .6, Math.min(74, Hh - dh)) : (Hh - dh) / 2;   // kept below the place card where there is room: the baguette hides near the picture's top
  const pic = $("pic").style; pic.left = ox + "px"; pic.top = oy + "px"; pic.width = dw + "px"; pic.height = dh + "px";
  const vx = ox + IMG.vx * dw, vy = oy + IMG.vy * dh;
  const f = Hh / (2 * Math.tan(camera.fov * Math.PI / 360));
  // shift the view so the camera's horizon/centre lands on the picture's vanishing point
  camera.setViewOffset(W, Hh, W / 2 - vx, Hh / 2 - vy, W, Hh); camera.updateProjectionMatrix();
  // pick the eye height so the deck's width at the picture's bottom row matches DECK_W
  const bottom = oy + dh, deckPx = (IMG.deckR - IMG.deckL) * dw, below = bottom - vy;
  camH = DECK_W * below / deckPx;
  camera.position.set(0, camH, 0); camera.lookAt(0, camH, -1);
  // deck centre line: x where the deck's middle is at the bottom row, relative to the vanishing point
  deckCx0 = (((IMG.deckL + IMG.deckR) / 2) * dw + ox - vx) * (camH / below);   // world x of the deck centre at the near end
  nearZ = -camH * f / below;                                                     // world z of the picture's bottom row
  cover = { ox, oy, dw, dh, f };
  /* a still picture of her stands exactly where she will appear, until the 3D model has loaded */
  const gh = null; if (gh) { camera.updateMatrixWorld(true); const z0 = nearZ * 1.796, a = new THREE.Vector3(deckCx0 * (z0 / nearZ) + .2, 0, z0), b = a.clone().setY(1.62); a.project(camera); b.project(camera);
    const fx = (a.x + 1) / 2 * W, fy = (1 - a.y) / 2 * Hh, hp = (b.y - a.y) / 2 * Hh; gh.style.left = (fx - .2651 * hp) + "px"; gh.style.top = (fy - 1.0384 * hp) + "px"; gh.style.width = (.5373 * hp) + "px"; gh.style.height = (1.0713 * hp) + "px"; }
  for (const k in SPOTS) { const s = SPOTS[k], el = $(s.el); el.style.left = (ox + s.x * dw) + "px"; el.style.top = (oy + s.y * dh) + "px"; el.style.width = (s.w * dw + 16) + "px"; el.style.height = (s.h * dh + 16) + "px"; }
}
/* where the two dot drawings hide in the picture (fractions of the picture; kept inside the middle so a tall phone doesn't crop them) */
/* the three things are painted into the picture itself; these are where they are (fractions of the picture) */
const SPOTS = { ibex: { el: "spotIbex", slot: "slotIbex", x: .7205, y: .172, w: .075, h: .05 }, cone: { el: "spotCone", slot: "slotCone", x: .76, y: .856, w: .045, h: .03 }, bag: { el: "spotBag", slot: "slotBag", x: .2402, y: .2992, w: .06, h: .04 } };
const PATCH = { ibex: ["patchIbex", .66687, .132, .10304, .0774], cone: ["patchCone", .71021, .81341, .092, .06911], bag: ["patchBag", .18318, .25363, .11408, .08984] };
const TOTAL = 3, HX = 0;      // she stands in the middle of the deck
let cover = null; const found = {};
let deckCx0 = 0, nearZ = -2;
addEventListener("resize", layout); layout();
const deckX = (z) => deckCx0 * (z / nearZ);           // the deck centre narrows toward the vanishing point
const walkRange = () => ({ zNear: nearZ * 1.12, zFar: nearZ * 4.5 });

/* she */
const her = new THREE.Group(); scene.add(her);
let doll = makeGirlDoll("hike"); her.add(doll);
const SCALE = 1.62 / (H * 1.12);                       // about 1.62 m tall
doll.scale.setScalar(SCALE);
function placeHer(z, x) { her.position.set(x !== undefined ? x : deckX(z) + HX, 0, z); }

/* a little block pinecone on the deck */
function makeCone() {
  const g = new THREE.Group(), m1 = new THREE.MeshLambertMaterial({ color: 0x7a4a26 }), m2 = new THREE.MeshLambertMaterial({ color: 0x5b3519 });
  [[.05, .02], [.042, .045], [.034, .068], [.022, .088]].forEach(([w, y], i) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .026, w), i % 2 ? m2 : m1); b.position.y = y; b.rotation.y = i * .4; g.add(b); });
  const st = new THREE.Mesh(new THREE.BoxGeometry(.012, .02, .012), m2); st.position.y = .108; g.add(st);
  g.scale.setScalar(3.4); return g;
}
const cone = new THREE.Group(); scene.add(cone);
const coneFallback = makeCone(); cone.add(coneFallback);
const LOADS = [];
const loadJsonGlb = (url) => { const pr = glbBuf(url).then(buf => new Promise((res) => {
  if (!buf) return res(null); new THREE.GLTFLoader().parse(buf.slice(0), "", res, () => res(null));
})).catch(() => null); LOADS.push(pr.then(() => new Promise(r => setTimeout(r, 0)))); return pr; };
/* the real pinecone model replaces the block one once it has loaded */
loadJsonGlb("bridge/cone.json").then(g => { if (!g) return; cone.remove(coneFallback); g.scene.scale.setScalar(1.5); g.scene.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); cone.add(g.scene); });

/* the ibex: a little block model with no animation of its own, so its walk and its head are moved here.
   Legs swing from the hips in diagonal pairs; head, horns, ears and neck hang on one pivot that nods and looks around */
const ibex = new THREE.Group(); ibex.visible = false; scene.add(ibex);
let ibexRig = null;
loadJsonGlb("bridge/ibex.json").then(g => {
  if (!g) return;
  const m = g.scene, done = new Set(); m.updateMatrixWorld(true);
  m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false;
    const c = o.geometry.attributes.color, col = new THREE.Color();                 // the file's colours are sRGB; several parts share one colour list, so each list is converted once
    if (c && !done.has(c)) { done.add(c); for (let i = 0; i < c.count; i++) { col.fromBufferAttribute(c, i).convertSRGBToLinear(); c.setXYZ(i, col.r, col.g, col.b); } }
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    o.material = new THREE.MeshLambertMaterial({ vertexColors: true }); });
  const root = m.getObjectByName("Ibex_Root") || m, pivot = (x, y, test) => { const p = new THREE.Group(); p.position.set(x, y, 0); root.add(p); p.updateMatrixWorld(true); root.children.filter(o => o.isMesh && test(o.name)).forEach(o => p.attach(o)); return p; };
  const head = pivot(.42, 1.12, n => /head|muzzle|nose|beard|ear|eye|horn|neck/.test(n)), tail = pivot(-.52, 1.06, n => /tail/.test(n));
  ibexRig = { m, head, tail, legs: [0, 1, 2, 3].map(i => m.getObjectByName("Ibex_Leg_" + i)) };
  m.scale.setScalar(.6); m.rotation.y = -Math.PI / 2;                              // faces +x in the file; feet are at y 0
  ibex.add(m);
});
let ibexGait = 0, ibexWalkAmt = 0;
function ibexAnim(time, dt, walking, fast) {
  if (!ibexRig) return;
  ibexWalkAmt += ((walking ? 1 : 0) - ibexWalkAmt) * Math.min(1, dt * 8); ibexGait += dt * (fast ? 20 : 11) * ibexWalkAmt;
  const s = Math.sin(ibexGait) * .55 * ibexWalkAmt, R = ibexRig;
  R.legs.forEach((l, i) => { if (l) l.rotation.z = (i === 0 || i === 3 ? s : -s); });        // diagonal pairs
  R.m.position.y = Math.abs(Math.sin(ibexGait)) * .03 * ibexWalkAmt;
  const idle = 1 - ibexWalkAmt;
  R.head.rotation.z = Math.sin(time * 1.7) * .1 * idle + Math.sin(ibexGait * 2) * .06 * ibexWalkAmt + Math.max(0, Math.sin(time * .45)) * .18 * idle;   // nods; now and then lifts its head
  R.head.rotation.y = (Math.sin(time * .8) * .4 - .25) * idle;                                       // looks left and right
  R.head.rotation.x = Math.sin(time * 1.1 + 1) * .12 * idle;                                   // a little head tilt
  const joy = Math.max(0, Math.min(1, (time - petT0 - .4) / .3, (petT0 + 2.5 - time) / .3));     // being stroked: chin up, eyes to the sky, tail going like mad
  R.head.rotation.z += .32 * joy; R.head.rotation.x += Math.sin(time * 8) * .1 * joy; R.m.position.y -= .03 * joy;
  R.tail.rotation.y = Math.sin(time * (9 + 12 * joy)) * .5;
  R.m.position.y += Math.abs(Math.sin(time * 9 + 1)) * .09 * shakeAmp; R.m.rotation.x = Math.sin(time * 7.5) * .16 * shakeAmp; R.legs.forEach((l, i) => { if (l) l.rotation.z += Math.sin(time * 18 + i * 1.7) * .3 * shakeAmp; });     // the bridge is swinging: it totters, legs scrabbling
  const nib = Math.max(0, Math.min(1, (time - feedT0 - .7) / .2, (feedT0 + 2.4 - time) / .2));        // nibbling: quick little head bobs
  R.head.rotation.z += (.12 + Math.sin(time * 26) * .09) * nib;                                                 // wag
}
function pet() {
  goTo = null; walk = null; act = "pet"; actT0 = clock.elapsedTime; petT0 = actT0; ibexGo = true;      // it shuffles in close for the stroking
  for (let i = 0; i < 4; i++) setTimeout(() => {
    tmpV.copy(ibex.position); tmpV.y += .75; tmpV.project(camera); const r = renderer.domElement.getBoundingClientRect(), el = document.createElement("div");
    el.className = "heart"; el.textContent = "♥"; el.style.left = ((tmpV.x + 1) / 2 * r.width + (i % 2 ? 12 : -12)) + "px"; el.style.top = ((1 - tmpV.y) / 2 * r.height) + "px";
    $("app").appendChild(el); setTimeout(() => el.remove(), 1200);
  }, 500 + i * 380);
}
let petT0 = -9;
const BAG_FACE = 1; let bagGeo = null, bagPos0 = null, bagCol0 = null, bagBites = 0, feedN = 0;
/* a bite: everything past a ragged line near the top end is pushed back to that line and coloured like crumb */
function biteBag() {
  if (!bagGeo || bagBites >= 4) return; bagBites++;
  const p = bagGeo.attributes.position, c = bagGeo.attributes.color, lim = 2.5 - bagBites * .62;
  for (let i = 0; i < p.count; i++) {
    const x = bagPos0[i * 3], y = bagPos0[i * 3 + 1], z = bagPos0[i * 3 + 2], edge = lim + Math.sin(y * 9 + bagBites) * .16 + Math.cos(z * 11) * .14;
    if (x > edge) { p.setX(i, edge); if (c) c.setXYZ(i, .93, .82, .56); }
  }
  p.needsUpdate = true; if (c) c.needsUpdate = true; bagGeo.computeVertexNormals();
}
const noseAt = (v) => ibexRig ? ibexRig.head.localToWorld(v.set(.62, .1, 0)) : v.copy(ibex.position).setY(.75);
function feed() { goTo = null; walk = null; act = "feed"; actT0 = clock.elapsedTime; petT0 = -9; feedT0 = actT0; feedN = 0; ibexGo = true; }
let feedT0 = -9;
function feedTick(time) {                                // one bite per feeding, once the ibex has its nose at the baguette
  if (feedN || time - feedT0 < 1.5) return; feedN = 1; biteBag();
  const first = !goatFed; goatFed = true; goatSay("메에에에", "(냠!)", 2000, first && found.cone && !goatFetched ? () => goatSay("메에", "(솔방울 던져줘)", 3000) : null);
}
/* the real baguette model replaces the block one once it has loaded (5 units long along x in the file → 60 cm, stood on end like the block one) */
loadJsonGlb("bridge/bag.json").then(g => {
  if (!g) return; const m = g.scene;
  m.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; const c = o.geometry.attributes.color, col = new THREE.Color();
    if (c) for (let i = 0; i < c.count; i++) { col.fromBufferAttribute(c, i).convertSRGBToLinear(); c.setXYZ(i, col.r, col.g, col.b); }
    if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); o.material = new THREE.MeshLambertMaterial({ vertexColors: !!c }); });
  m.scale.setScalar(.12); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-BAG_FACE, 0, 0), new THREE.Vector3(0, 0, BAG_FACE)));   // length → up, scored top → her front
  while (bag.children.length) bag.remove(bag.children[0]); bag.add(m);
  m.traverse(o => { if (o.isMesh) { bagGeo = o.geometry; bagPos0 = o.geometry.attributes.position.array.slice(); bagCol0 = o.geometry.attributes.color ? o.geometry.attributes.color.array.slice() : null; } });
});
/* a found drawing pops out of the picture as the real 3D thing and hops over to the bridge */
const flights = [];
/* a little block baguette (about 60 cm) */
const bag = new THREE.Group(); bag.visible = false; scene.add(bag);
{ const m = (c) => new THREE.MeshLambertMaterial({ color: c }), bx = (w, h, d, c, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m(c)); b.position.y = y; bag.add(b); return b; };
  bx(.09, .5, .09, 0xcc8c3e, 0); bx(.07, .06, .07, 0xb9782f, .28); bx(.07, .06, .07, 0xb9782f, -.28);
  for (let i = -2; i <= 2; i++) { const s = bx(.1, .025, .05, 0xf6e0a6, i * .1); s.position.z = .03; s.rotation.z = .5; } }
function popOut(key, obj, height, to, then) {
  const s = SPOTS[key], sx = cover.ox + s.x * cover.dw, sy = cover.oy + s.y * cover.dh;
  ndc.set(sx / stage.clientWidth * 2 - 1, -(sy / stage.clientHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const from = ray.ray.at(9, new THREE.Vector3()), k0 = (s.w * cover.dw) * Math.abs(from.z) / (cover.f * height);   // same size on screen as the drawing
  obj.visible = true; obj.position.copy(from); obj.scale.setScalar(k0);
  flights.push({ obj, from, to, k0, t0: clock.elapsedTime, dur: reduceMotion ? .01 : 1.25, then });
}
/* fetchJob: take the pinecone out of her hand (press it and drag) and let go → it flies down the bridge.
   If the ibex is out it runs after it, brings it back in its mouth and drops it at her feet; she picks it up again */
let fetchJob = null;
const conePx = (e) => { const p = cone.getWorldPosition(new THREE.Vector3()).project(camera), r = renderer.domElement.getBoundingClientRect(); return Math.hypot((p.x + 1) / 2 * r.width + r.left - e.clientX, (1 - p.y) / 2 * r.height + r.top - e.clientY); };
function throwCone(upPx, sidePx, at, auto) {
  const alone = ibexMode !== "follow", r = walkRange(), z = Math.max(r.zFar * .97, her.position.z - (alone ? 1 + Math.min(.8, Math.max(0, upPx) / 150) : 2.2 + Math.max(0, upPx) / 45));
  if (alone && at && at.distanceTo(her.position) > 1.8) at = her.position.clone().add(at.clone().sub(her.position).setLength(1.8));        // she walks slowly, so it never goes far when she must fetch it herself
  const to = at && at.distanceTo(her.position) > .5 ? at : new THREE.Vector3(deckX(z) + Math.max(-.5, Math.min(.5, sidePx / 200)), 0, z);   // dropped on the deck → it lands right there, in front of her too
  cone.rotation.set(0, .5, 0); if (!auto) { act = "wave"; actT0 = clock.elapsedTime; }
  flights.push({ obj: cone, from: cone.position.clone(), to, k0: 1, t0: clock.elapsedTime, dur: reduceMotion ? .01 : .9, plain: true, then: () => {
    if (ibexMode === "follow") fetchJob = { stage: "run", auto: !!auto };
    else { coneZ = to.z; cone.position.x = deckX(coneZ) + HX - .12; pickup(); }                      // no ibex yet: she fetches it herself
  } });
}
function find(key) {
  if (!found[key]) window.sfx?.("find");
  if (found[key]) return; found[key] = true; onFound();
  const s = SPOTS[key]; $(s.el).classList.add("pop"); $(s.slot).classList.add("got"); $(PATCH[key][0]).classList.add("on");      // the drawing is wiped from the picture: it is out here now
  const r = walkRange();
  if (key === "ibex") {
    const z = Math.max(r.zFar, her.position.z - .8);
    ibex.rotation.y = 0; ibexSide = her.position.x > deckX(z) ? -1 : 1; popOut("ibex", ibex, 1.06, new THREE.Vector3(her.position.x + ibexSide * .8, 0, z), () => { ibexLanded = true; });
  } else if (key === "bag") {
    popOut("bag", bag, .6, new THREE.Vector3(her.position.x - .45, 1.0, her.position.z + .05), () => { const hand = doll.userData.bone && doll.userData.bone("Hand_L"); if (hand) { hand.attach(bag); bag.position.set(0, 0, 0); } act = "wave"; actT0 = clock.elapsedTime; });
  } else {
    scene.attach(cone); held = false; cone.rotation.set(0, .5, 0);
    coneZ = Math.min(her.position.z + .34, r.zNear);
    popOut("cone", cone, .3, new THREE.Vector3(deckX(coneZ) + HX - .12, 0, coneZ), () => pickup());
  }
  const n = Object.keys(found).length;
  $("hint").textContent = n < TOTAL ? (TOTAL - n) + "개 더 숨어 있어요" : "다 찾았어요. 찰칵을 눌러 사진을 찍어요";
  $("count").textContent = "찾은 것 " + n + " / " + TOTAL;
  if (n === TOTAL) setTimeout(() => { $("snap").hidden = false; }, reduceMotion ? 0 : 3600);      // the camera only shows up once all three are found
  lastFind = clock.elapsedTime;
}
let autoFetch = false, ibexLanded = false, lastFind = 0, ibexMode = "", ibexT0 = 0, ibexSide = -1, ibexGo = false;
for (const k in SPOTS) $(SPOTS[k].el).addEventListener("click", () => find(k));
let coneZ = 0;
cone.visible = false;
let held = false;

/* moving around */
let act = "idle", actT0 = 0, walk = null, onArrive = null;
const clock = new THREE.Clock();
function walkTo(z, then) {
  const r = walkRange(); z = Math.max(r.zFar, Math.min(r.zNear, z));
  walk = { from: her.position.clone(), to: new THREE.Vector3(deckX(z) + HX, 0, z), t0: clock.elapsedTime };
  walk.dur = Math.max(.4, walk.from.distanceTo(walk.to) / 1.1);
  act = "walk"; onArrive = then || null;
}
function pickup() { goTo = null; walkTo(coneZ - .34,   // stand just behind it, so it sits between her and the viewer
 () => { act = "pickup"; actT0 = clock.elapsedTime; }); }

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); let down = null;
/* gestures only: tap the deck and she walks there; drag sideways anywhere and she turns on the spot, as far as you like.
   She never turns by herself, so nothing fights the finger */
let goTo = null;
function floorAt(e) {
  const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
  const p = new THREE.Vector3(); if (!ray.ray.intersectPlane(floor, p) || p.z >= 0) return null;
  const w = walkRange(); p.z = Math.max(w.zFar, Math.min(w.zNear, p.z)); const cx = deckX(p.z); p.x = Math.max(cx - .6, Math.min(cx + .6, p.x)); return p;
}
renderer.domElement.addEventListener("pointerdown", e => { down = { x: e.clientX, y: e.clientY, id: e.pointerId, drag: false }; renderer.domElement.setPointerCapture(e.pointerId);
  if (held && !fetchJob && act !== "pickup" && act !== "juggle" && conePx(e) < 34) down.cone = true; });
renderer.domElement.addEventListener("pointermove", e => { if (!down || e.pointerId !== down.id) return; if (!down.drag && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 14) { down.drag = true; down.px = e.clientX; }
  if (down.cone && !down.grab && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 16 && held) { down.grab = true; held = false; scene.attach(cone); }
  if (down.grab) {                                         // the pinecone goes with the finger
    const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
    const tt = (her.position.z + .25 - ray.ray.origin.z) / ray.ray.direction.z; ray.ray.at(tt, cone.position); cone.position.y = Math.max(.05, cone.position.y); return; }
  if (down.drag && act !== "pickup" && !onArrive) { goTo = null; walk = null; faceFront = false; if (act === "walk") act = "idle"; her.rotation.y += (e.clientX - down.px) * .014; down.px = e.clientX; } });
renderer.domElement.addEventListener("pointercancel", () => { if (down && down.grab) throwCone(0, 0); down = null; });
renderer.domElement.addEventListener("pointerup", e => {
  if (down && down.grab) { const up = down.y - e.clientY, side = e.clientX - down.x; down = null; const p = floorAt(e); throwCone(up, side, p && p.z > walkRange().zFar * .99 ? p : null); return; }
  const wasDrag = !down || down.drag; down = null; if (wasDrag) return;
  const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
  /* a tap on the pinecone in the ibex's mouth: she takes it from its nose */
  if (fetchJob && fetchJob.stage === "hold" && act !== "pickup") { const c = cone.getWorldPosition(new THREE.Vector3()).project(camera); if (Math.hypot((c.x - ndc.x) * r.width / 2, (c.y - ndc.y) * r.height / 2) < 38) { fetchJob = null; goTo = null; walk = null; act = "take"; actT0 = clock.elapsedTime; ibexGo = true; return; } }
  /* a tap on her comes first (the nearest thing under the finger): on the baguette in her hand → feed the ibex; anywhere else on her → her next trick */
  const feet = her.position.clone(), head = feet.clone().setY(1.7), bw = bag.getWorldPosition(new THREE.Vector3());      // her body as a capsule: mesh picking is unreliable on the posed model
  const inHand = bag.parent && bag.parent.isBone, onBag = inHand && ray.ray.distanceSqToSegment(bw.clone().setY(bw.y - .28), bw.clone().setY(bw.y + .32)) < .1 * .1;      // only a tap right on the baguette feeds the ibex; anywhere else on her is her own trick
  if (onBag || ray.ray.distanceSqToSegment(feet, head) < .3 * .3) {
    if (onBag && ibexMode === "follow" && act !== "pickup" && !onArrive) { feed(); return; }
    if (act === "juggle" || act === "pickup" || act === "take") return;      // another tap cuts straight to a new trick (only handing the pinecone over is never cut short)
    petT0 = -9; feedT0 = -9;       // each tap on her does the next thing she can do
    /* her next trick is drawn by lot (never the same twice running); stroking or feeding the ibex come up less often */
    const goat = ibexMode === "follow" && !fetchJob, hasBag = bag.parent && bag.parent.isBone, pool = [["wave", 3], ["lie", 3], ["shake", 3], ["yahoo", 1]];
    if (hasBag && bagBites < 4) pool.push(["bite", 3]); if (goat) pool.push(["pet", 1]); if (goat && hasBag) pool.push(["feed", 1]);
    const opts = pool.filter(o => o[0] !== lastTrick); let r = Math.random() * opts.reduce((s, o) => s + o[1], 0), what = opts[0][0]; for (const o of opts) { if ((r -= o[1]) < 0) { what = o[0]; break; } }
    if (window.__force) what = window.__force;
    lastTrick = what; goTo = null; walk = null;
    if (what === "yahoo") { const cx = deckX(her.position.z), side = her.position.x >= cx ? 1 : -1; act = "idle"; goTo = new THREE.Vector3(cx + side * .58, 0, her.position.z); goTo.then = () => yahoo(side); }      // steps to the nearer railing and calls out
    else if (what === "pet") pet(); else if (what === "feed") feed(); else { act = what; actT0 = clock.elapsedTime; bitten = false; if (what === "shake") shakeT0 = actT0 + .25; }
    return; }
  /* a tap on the ibex: she strokes it */
  if (ibexMode === "follow" && act !== "pickup" && !onArrive) { tmpV.copy(ibex.position); tmpV.y += .45; tmpV.project(camera); if (Math.hypot((tmpV.x - ndc.x) * r.width / 2, (tmpV.y - ndc.y) * r.height / 2) < 42) { pet(); goatTap(); return; } }
  /* the ibex up on the mountain: a tap on it calls it back down */
  if (ibexMode === "top") { tmpV.copy(ibex.position); tmpV.project(camera); if (Math.hypot((tmpV.x - ndc.x) * r.width / 2, (tmpV.y - ndc.y) * r.height / 2) < 42) {   // one big leap straight back to her side, the way it first jumped out of the picture
    const cx = deckX(her.position.z), to = new THREE.Vector3(Math.max(cx - .72, Math.min(cx + .72, her.position.x + ibexSide * .8)), 0, her.position.z + .05);
    ibexMode = "leap"; climb = null; ibex.rotation.y = 0;
    flights.push({ obj: ibex, from: ibex.position.clone(), to, k0: ibex.scale.x, t0: clock.elapsedTime, dur: reduceMotion ? .01 : 1.25, then: () => { ibexMode = "follow"; ibexGo = false; } });
    return; } }
  /* a tap on the mountain (above the horizon, not sky): the ibex scrambles up to that spot */
  if (ibexMode === "follow" && !fetchJob && act !== "feed" && act !== "take" && act !== "pet" && ndc.y > camera.position.clone().setZ(-1).project(camera).y + .02) {
    const spot = rockAt(e.clientX - r.left, e.clientY - r.top);
    if (spot) { climb = { spot, stage: "run", dir: 1 }; ibexMode = "climb"; }
    return; }
  /* (a tap on the railing no longer makes her shout "야호" — it came up far too often; she just walks there. 야호 stays a rare trick when you tap her) */
  const p = floorAt(e); if (p) goTo = p;
});
/* the ibex's trail up the mountain from the far end of the bridge, as fractions of the picture: winding up the gully, then round the knoll at the top */
const ROUTE = [[.466, .425], [.511, .386], [.46, .339], [.494, .296], [.449, .275], [.523, .232], [.477, .21], [.506, .167], [.466, .15], [.4375, .176]];
/* juggling: her pinecone and two more go round in a three-ball cascade, hand to hand */
const SIMPLE = { bite: 2.2, view: 3.6, stretch: 3.8, shake: 2.6, lie: 5, flex: 2, jump: 1.1, squat: 2.2 }; let tapN = 0, bitten = false, shakeT0 = -9, lastTrick = "";
const extraCones = []; let juggleT0 = 0;
function startJuggle() {
  while (extraCones.length < 2) { const c = cone.clone(); c.visible = false; scene.add(c); extraCones.push(c); }
  goTo = null; walk = null; faceFront = true; act = "juggle"; actT0 = juggleT0 = clock.elapsedTime; scene.attach(cone); cone.scale.setScalar(1); cone.rotation.set(0, .5, 0);
}
function juggleTick(time) {
  const hr = doll.userData.bone("Hand_R"), hl = doll.userData.bone("Hand_L"); if (!hr || !hl) return;
  her.updateMatrixWorld(true); const R = hr.getWorldPosition(new THREE.Vector3()), L = hl.getWorldPosition(new THREE.Vector3()), t = time - juggleT0, DUR = 5;
  const show = Math.max(0, Math.min(1, (t - .35) / .25, (DUR - .3 - t) / .25)), fwd = new THREE.Vector3(Math.sin(her.rotation.y), 0, Math.cos(her.rotation.y));
  [cone, extraCones[0], extraCones[1]].forEach((c, i) => {
    const u = Math.max(0, t - .5) / .5 + i * 2 / 3, n = Math.floor(u), f = u - n, a = n % 2 ? L : R, b = n % 2 ? R : L;
    c.position.lerpVectors(a, b, f); c.position.y += Math.sin(Math.PI * f) * .2 - .06; c.position.addScaledVector(fwd, .14); /* a low arc in front of her chest, clear of her face and cap */ c.rotation.z = u * 3; c.visible = i === 0 || show > 0; c.scale.setScalar(i ? show * .55 : 1 - .45 * show);
  });
  if (t >= DUR) { extraCones.forEach(c => { c.visible = false; }); cone.scale.setScalar(1); hr.attach(cone); cone.position.set(0, 0, 0); cone.rotation.set(0, .5, 0); act = "idle"; }
}
let yahooSide = 1, climb = null, rockCv = null, idleAt = 0, idleWait = 4, idleLast = "";
/* is this screen point rock or forest (not sky / cloud)? Sky taps slide down to the first bit of mountain below them */
function rockAt(sx, sy) {
  if (!rockCv && bgImg.complete && bgImg.naturalWidth) { rockCv = document.createElement("canvas"); rockCv.width = 109; rockCv.height = 145; rockCv.getContext("2d", { willReadFrequently: true }).drawImage(bgImg, 0, 0, 109, 145); }
  if (!rockCv) return null;
  const x2 = rockCv.getContext("2d"), fx = (sx - cover.ox) / cover.dw, horizon = cover.oy + IMG.vy * cover.dh; let y = sy;
  if (fx < .02 || fx > .98) return null;
  for (; y < horizon - 12; y += 6) { const fy = (y - cover.oy) / cover.dh; if (fy < 0) continue; const d = x2.getImageData(Math.floor(fx * 109), Math.floor(fy * 145), 1, 1).data;
    if (!(d[2] > d[0] + 12 && d[2] > d[1]) && !(d[0] > 205 && d[1] > 205 && d[2] > 205)) return { x: sx, y, up: (horizon - y) / (horizon - cover.oy) }; }
  return null;
}
function shout(text, wx, wy, wz, size, delay) { setTimeout(() => { const v = new THREE.Vector3(wx, wy, wz).project(camera), r = renderer.domElement.getBoundingClientRect(), el = document.createElement("div");
  el.className = "heart"; el.style.color = "#fff"; el.style.textShadow = "0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000, 0 3px 0 rgba(0,0,0,.45)"; el.style.fontFamily = '"Galmuri11", "Apple SD Gothic Neo", sans-serif'; el.style.fontWeight = "400";      // the same pixel face as every other word in the game el.style.fontSize = size + "px"; el.style.whiteSpace = "nowrap"; el.style.animationDuration = "1.6s";
  el.textContent = text; el.style.left = Math.max(40, Math.min(r.width - 40, (v.x + 1) / 2 * r.width)) + "px"; el.style.top = Math.max(90, (1 - v.y) / 2 * r.height) + "px"; $("app").appendChild(el); setTimeout(() => el.remove(), 1700); }, delay); }
function yahoo(side) {
  yahooSide = side; walk = null; act = "yahoo"; actT0 = clock.elapsedTime; const p = her.position;
  shout("야호~!", p.x, 2.15, p.z, 28, 550);
  shout("야호~", p.x + side * 9, 3.2, p.z - 12, 14, 1700); shout("야호…", p.x + side * 14, 5, p.z - 22, 11, 2500);      // the mountains answer
}

/* intro: she walks onto the bridge and starts looking around */
function intro() {
  /* she has just stepped in from the globe: she walks onto the bridge from the very front, back to us, then turns round and waves */
  const r = walkRange(); her.position.set(deckX(nearZ * .93) + HX, 0, nearZ * .93); her.rotation.y = Math.PI; lastFind = clock.elapsedTime;
  walkTo(r.zNear + (r.zFar - r.zNear) * .2, () => { faceFront = true; act = "wave"; actT0 = clock.elapsedTime; });                    // standing on the bridge, facing us, with a little wave
}
/* the photo: flash, then a print of exactly what is on screen */
const bgImg = new Image(); bgImg.src = "bridge/malaga5s.jpg?v=3";
function snap() {
  const busy = SIMPLE[act] || act === "juggle" || act === "feed" || act === "pet" || act === "take" || act === "yahoo" || act === "pickup";     // caught in the middle of something: the photo shows exactly that
  if (!busy) { act = "wave"; actT0 = clock.elapsedTime; posing = true; }
  setTimeout(() => {
    const W = stage.clientWidth, Hh = stage.clientHeight, pr = renderer.getPixelRatio(), c = $("shot"), x = c.getContext("2d");
    const side = Math.min(W, Hh * .8), cx = (W - side) / 2, cy = Math.max(0, Math.min(Hh - side, Hh * .6 - side * .5));     // a square crop around the bridge
    c.width = c.height = Math.round(side * pr);
    x.scale(pr, pr); x.translate(-cx, -cy);
    if (bgImg.complete && bgImg.naturalWidth) x.drawImage(bgImg, cover.ox, cover.oy, cover.dw, cover.dh);
    for (const k in PATCH) if (found[k]) { const q = PATCH[k], el = $(q[0]); if (el.complete && el.naturalWidth) x.drawImage(el, cover.ox + q[1] * cover.dw, cover.oy + q[2] * cover.dh, q[3] * cover.dw, q[4] * cover.dh); }
    renderer.render(scene, camera); x.drawImage(renderer.domElement, 0, 0, W, Hh);
    $("flash").classList.add("on"); requestAnimationFrame(() => requestAnimationFrame(() => $("flash").classList.remove("on")));
    $("photo").hidden = false; posing = false;
    { const t = document.createElement("canvas"), n = 420; t.width = t.height = n; t.getContext("2d").drawImage(c, 0, 0, n, n);      // a small copy goes into the treasure chest on the globe
      host.dispatchEvent(new CustomEvent("snap", { detail: t.toDataURL("image/jpeg", .82) })); }
  }, reduceMotion || busy ? 60 : 700);
}
let posing = false;
$("snap").addEventListener("click", () => { window.sfx?.("snap"); snap(); });
$("photo").addEventListener("click", () => { $("photo").hidden = true; });

const tmpV = new THREE.Vector3(); let lastTf = "", shakeAmp = 0;
const BAG_TILT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -.18));
let faceFront = true;                                    // she turns back to face us after walking; turning her by hand switches this off until she next walks
/* arrow keys also walk her around the deck */
const keys = {};
addEventListener("keydown", e => { if (e.key.startsWith("Arrow")) { keys[e.key] = true; e.preventDefault(); } });
addEventListener("keyup", e => { keys[e.key] = false; });
let steering = false, lastT = 0;
function tick() {
  if (host.hidden) { requestAnimationFrame(tick); return; }      // back on the globe: the bridge sleeps
  const time = clock.getElapsedTime(), dtS = Math.min(.05, time - lastT); lastT = time;
  let mx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), mz = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
  if (mx || mz) goTo = null;
  else if (goTo) { const dx = goTo.x - her.position.x, dz = goTo.z - her.position.z, d = Math.hypot(dx, dz); if (d < .06) { const f = goTo.then; goTo = null; if (f) { steering = false; f(); } } else { const s = Math.min(1, d / (1.6 * dtS)) * (goTo.slow || 1); mx = dx / d * s; mz = dz / d * s; } }
  const mag = Math.min(1, Math.hypot(mx, mz)), spd = (goTo && goTo.fast) || 1; doll.userData.run = spd > 1.2 && mag > .001;
  if (mag > .001 && act !== "pickup" && !posing && $("photo").hidden) {
    walk = null; onArrive = null; steering = true; act = "walk";
    const r = walkRange(), p = her.position; p.z = Math.max(r.zFar, Math.min(r.zNear, p.z + mz * 1.6 * spd * dtS)); p.x += mx * 1.6 * spd * dtS;
    const cx = deckX(p.z); p.x = Math.max(cx - .6, Math.min(cx + .6, p.x));
    let d = Math.atan2(mx, mz) - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .25;
  } else if (steering) { steering = false; faceFront = true; if (act === "walk") act = "idle"; }
  if (steering) { /* she goes toward the finger or the arrow keys */ } else if (walk) {
    const k = Math.min(1, (time - walk.t0) / walk.dur);
    her.position.lerpVectors(walk.from, walk.to, k);
    const d = walk.to.clone().sub(walk.from); her.rotation.y = Math.atan2(d.x, d.z);
    if (k >= 1) { walk = null; act = "idle"; faceFront = true; const f = onArrive; onArrive = null; f && f(); }
  } else if (posing || (faceFront && (act === "idle" || act === "wave"))) { let d = 0 - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .2; }   // only for the photo does she turn to the lens
  /* she never just stands there: after a few quiet seconds she stretches, looks at the view, waves, hops, flexes or wanders a few steps */
  { const calm = introDone && act === "idle" && !walk && !goTo && !steering && !posing && !onArrive && !fetchJob && $("photo").hidden && !flights.length;
    if (!calm || reduceMotion) idleAt = time;
    else if (time - idleAt > idleWait) { idleAt = time; const hunt = hunting(); idleWait = hunt ? .8 + Math.random() * 1.5 : 1.8 + Math.random() * 2.2;      // while you search she keeps moving about, so the picture stays alive
      const pool = [["stretch", 3], ["view", 2], ["wave", 2], ["jump", 2], ["flex", 1], ["squat", 1], ["stroll", hunt ? 14 : 8], ["dash", hunt ? 4 : 2]].filter(o => o[0] !== idleLast || o[0] === "stroll") ;
      let r = Math.random() * pool.reduce((a, o) => a + o[1], 0), what = pool[0][0]; for (const o of pool) { if ((r -= o[1]) < 0) { what = o[0]; break; } }
      idleLast = what;
      if (what === "dash") runAway(.35 + Math.random() * .35);
      else if (what === "stroll") { const R = walkRange(), zA = R.zNear, zB = R.zNear + (R.zFar - R.zNear) * .6, mid = (zA + zB) / 2;      // out along the bridge and back toward us, not sideways
        const z = her.position.z < mid ? zA + (zB - zA) * (.05 + Math.random() * .25) : zB - (zB - zA) * (.05 + Math.random() * .25);
        goTo = new THREE.Vector3(deckX(z) + (Math.random() - .5) * .25, 0, z); goTo.slow = .55; }
      else { act = what; actT0 = time; } } }
  let k = 0;
  if (act === "pickup") {
    k = (time - actT0) / 2.6; { let d = 0 - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .2; }
    const hand = doll.userData.bone && doll.userData.bone("Hand_R");
    if (!held && k > .45 && hand) { held = true; hand.attach(cone); cone.position.set(0, 0, 0); }   // keeps its size; sits in her hand
    if (k >= 1) { act = "idle"; k = 0; }
  } else if (act === "wave") { k = (time - actT0) / 1.6; if (k >= 1) { act = "idle"; k = 0; } }
  else if (act === "throw") {      // turned to face down the bridge; the pinecone leaves her hand at the top of the swing
    k = (time - actT0) / 1.5; { let d = Math.PI - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .18; }
    if (k > .5 && held) { held = false; scene.attach(cone); window.sfx?.("flip"); throwCone(260, (Math.random() - .5) * 60, null, true); }
    if (k >= 1) { act = "idle"; k = 0; faceFront = true; } }
  else if (act === "pet" || act === "feed") { if (act === "feed") { feedTick(time);
      const arm = doll.userData.bone && doll.userData.bone("UpperArm_L");
      if (arm) doll.userData.reach = noseAt(new THREE.Vector3()).sub(arm.getWorldPosition(new THREE.Vector3())).applyQuaternion(her.quaternion.clone().invert()).normalize(); } k = (time - actT0) / 2.6; let d = Math.atan2(ibex.position.x - her.position.x, ibex.position.z - her.position.z) - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .2; if (k >= 1) { act = "idle"; k = 0; } }
  if (act === "juggle") k = (time - actT0) / 5;
  if (SIMPLE[act]) {
    k = (time - actT0) / SIMPLE[act]; let d = (act === "view" && k < .85 ? Math.PI : 0) - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .14;     // to look at the view she turns her back to us
    if (act === "bite" && !bitten && k > .5) { bitten = true; biteBag(); shout("냠!", her.position.x, 1.95, her.position.z, 18, 0); }
    if (k >= 1) { act = "idle"; k = 0; faceFront = true; }
  }
  /* the bridge swings: the deck layer and everything standing on it sway from the far end, and settle */
  { const s = time - shakeT0, on = s > 0 && s < 7 && !reduceMotion, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
      amp = on ? ss(0, .5, s) * Math.exp(-s * .42) * (1 - ss(5.5, 7, s)) : 0,      // eases in, dies away slowly, and lands on exactly still
      sw = Math.sin(s * 4.4), sk = sw * 3 * amp, ty = (1 - Math.cos(s * 8.8)) * 2.2 * amp;      // a slow side-to-side sway (about 0.7 a second); the deck dips softly at each end of the swing, no hard bounce
    const tf = on ? `skewX(${sk.toFixed(3)}deg) translateY(${ty.toFixed(2)}px)` : ""; shakeAmp = amp;
    if (tf !== lastTf) { lastTf = tf; const p2 = $("pic2"), cv = renderer.domElement; p2.style.transformOrigin = "49.7% 47.8%"; p2.style.transform = tf;
      /* the characters are not squashed with the picture: they just ride the deck sideways, by as much as the planks under her feet move */
      tmpV.copy(her.position).project(camera); const feetY = (1 - tmpV.y) / 2 * stage.clientHeight, vy = cover.oy + IMG.vy * cover.dh;
      cv.style.transform = on ? `translate(${(Math.tan(sk * Math.PI / 180) * (feetY - vy)).toFixed(2)}px, ${ty.toFixed(2)}px)` : ""; } }
  if (act === "yahoo") { k = (time - actT0) / 3; let d = yahooSide * Math.PI / 2 - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .25; if (k >= 1) { act = "idle"; k = 0; faceFront = true; } }
  if (act === "take") {                                   // she reaches to the ibex's nose and takes the pinecone out of its mouth
    k = (time - actT0) / 2.4; let d = Math.atan2(ibex.position.x - her.position.x, ibex.position.z - her.position.z) - her.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.rotation.y += d * .25;
    const hand = doll.userData.bone && doll.userData.bone("Hand_R"), arm = doll.userData.bone && doll.userData.bone("UpperArm_R");
    if (!held && hand && arm) {
      const c = cone.getWorldPosition(new THREE.Vector3());
      doll.userData.reach = c.clone().sub(arm.getWorldPosition(new THREE.Vector3())).applyQuaternion(her.quaternion.clone().invert()).normalize();   // aim the arm at the pinecone itself
      if (k > .44) { if (cone.parent !== scene) scene.attach(cone); cone.position.lerp(hand.getWorldPosition(new THREE.Vector3()), .35); }             // it slips from the mouth into her fingers
      if (k > .56) { held = true; hand.attach(cone); cone.position.set(0, 0, 0); }
    }
    if (k >= 1) { act = "idle"; k = 0; ibexGo = true; doll.userData.reach = null; }
  }
  { const kk = act === "lie" ? Math.max(0, Math.min(1, k)) : 0, u = act === "lie" ? Math.min(sm(.08, .3, kk), 1 - sm(.8, 1, kk)) : 0;      // lying down: she tips back onto the planks, feet toward us, looking at the sky
    doll.rotation.x = -1.2 * u; doll.position.set(0, .1 * u, .62 * u); }      // not quite flat: tipped a little toward us so the star shape reads from the front
  doll.userData.pose(act, Math.max(0, Math.min(1, k)), time);
  if (act === "juggle") juggleTick(time);
  if (bag.parent && bag.parent !== scene && bag.parent.isBone) { her.updateMatrixWorld(true); const pq = bag.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); const want = her.quaternion.clone().multiply(BAG_TILT);
    if (act === "feed") { const ft = time - feedT0, u = Math.max(0, Math.min(1, (ft - .3) / .45, (2.35 - ft) / .3)), dir = noseAt(new THREE.Vector3()).sub(bag.getWorldPosition(new THREE.Vector3())).normalize();
      want.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir).multiply(her.quaternion), u * u * (3 - 2 * u)); }   // its top end goes to the goat's mouth
    bag.position.set(0, 0, 0);
    if (act === "bite") {                                   // the baguette's top end goes right to her mouth, held slanting down to her left hand
      const kk = (time - actT0) / SIMPLE.bite, u = Math.min(sm(.1, .32, kk), 1 - sm(.72, 1, kk)), fwd = new THREE.Vector3(Math.sin(her.rotation.y), 0, Math.cos(her.rotation.y)), side = new THREE.Vector3(fwd.z, 0, -fwd.x);
      const mouth = her.position.clone().addScaledVector(fwd, .2); mouth.y += 1.2 + Math.sin(time * 16) * .012 * u;
      const axis = new THREE.Vector3(0, .5, 0).addScaledVector(fwd, -.55).addScaledVector(side, -.45).normalize(), top = Math.max(.06, .3 - bagBites * .074);
      const centre = mouth.clone().addScaledVector(axis, -top), from = bag.parent.getWorldPosition(new THREE.Vector3());
      want.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis).multiply(her.quaternion), u);
      bag.position.copy(bag.parent.worldToLocal(from.lerp(centre, u)));
    }
    bag.quaternion.copy(pq.multiply(want)); }
  for (let i = flights.length - 1; i >= 0; i--) {
    const fl = flights[i], kk = Math.min(1, (time - fl.t0) / fl.dur), e = kk * kk * (3 - 2 * kk);
    fl.obj.position.lerpVectors(fl.from, fl.to, e); fl.obj.position.y += Math.sin(Math.PI * kk) * (fl.hop === undefined ? .9 : fl.hop);        // a hop on the way
    if (!fl.plain) fl.obj.scale.setScalar((fl.k0 + (1 - fl.k0) * e) * (1 + .5 * Math.sin(Math.PI * Math.min(1, kk * 5))));   // "tok!" as it leaves the picture
    if (kk >= 1) { fl.obj.position.copy(fl.to); if (!fl.plain) fl.obj.scale.setScalar(1); flights.splice(i, 1); fl.then && fl.then(); }
  }
  /* the ibex after it lands: startled hop → bolts to the far end of the bridge → waits there; tap it again and it trots back to her side */
  let ibexWalking = ibex.visible && !ibexLanded, ibexFast = false; const dt2 = Math.min(.05, time - (tick.lt || time));
  if (ibexLanded && ibexMode === "") { ibexMode = "follow"; }
  /* both the ibex and the pinecone found: she throws it far down the bridge and the ibex runs to fetch it (once) */
  if (!autoFetch && found.ibex && found.cone && ibexMode === "follow" && held && act === "idle" && !walk && !goTo && !onArrive && !fetchJob && !flights.length && time - lastFind > 2.2 && $("photo").hidden) {
    autoFetch = true; act = "throw"; actT0 = time; faceFront = false; }
  if (fetchJob && fetchJob.auto && fetchJob.stage === "hold" && time - fetchJob.at > .7 && act !== "pickup" && act !== "take") { fetchJob = null; goTo = null; walk = null; act = "take"; actT0 = time; ibexGo = true; }      // and she takes it back from its mouth
  if (ibexMode === "startle") {
    const k = (time - ibexT0) / .45; ibex.position.y = Math.sin(Math.PI * Math.min(1, k)) * .4; ibex.rotation.y += (Math.PI - ibex.rotation.y) * .25;
    if (k >= 1) { ibex.position.y = 0; ibexMode = "flee"; if (Object.keys(found).length < TOTAL) $("hint").textContent = "산양이 다리 끝으로 도망갔어요. 다시 누르면 돌아와요"; }
  } else if (ibexMode === "follow") {
    /* stays at her side. It only sets off once she is clearly away and keeps going until it is right on its spot,
       so it never dithers between walking and standing (that was the trembling) */
    const cx = deckX(her.position.z), petting = time - petT0 < 2.6;
    if (!petting && time - petT0 < 2.7) ibexGo = true;                                       // steps back to its place afterwards
    // switch sides only when this side has no room AND the other one does (when she is mid-deck neither has: then it just stays put at the rail — flipping every frame was the trembling)
    if (Math.abs(her.position.x + ibexSide * .8 - cx) > .72 && Math.abs(her.position.x - ibexSide * .8 - cx) <= .72) ibexSide = -ibexSide;
    tmpV.set(Math.max(cx - .72, Math.min(cx + .72, her.position.x + ibexSide * (petting ? .5 : act === "take" || act === "feed" ? .92 : .8))), 0, her.position.z + .05);
    if (act === "feed") { const dx = Math.max(cx - .72, Math.min(cx + .72, her.position.x + ibexSide * 1.2)) - her.position.x; tmpV.set(her.position.x + dx, 0, her.position.z + Math.sqrt(Math.max(.01, 1.44 - dx * dx))); }
    let speed = 1.2;      // an easy amble at her side (it only hurries to fetch the pinecone)
    if (fetchJob && fetchJob.stage !== "hold") {
      speed = 5; ibexGo = true;
      if (fetchJob.stage === "run") tmpV.set(cone.position.x, 0, cone.position.z + .35);
      else { tmpV.set(Math.max(cx - .72, Math.min(cx + .72, her.position.x + ibexSide * .92)), 0, her.position.z + .05); speed = 3.2; }      // stops beside her, a nose-length away
    }
    tmpV.sub(ibex.position); const d = tmpV.length();
    if (!ibexGo && d > .45) ibexGo = true;
    if (ibexGo) {
      const step = Math.min(d, speed * dt2); ibexFast = !!fetchJob && fetchJob.stage !== "hold"; if (d > 1e-4) ibex.position.addScaledVector(tmpV, step / d);
      if (d > .2) { let a = Math.atan2(tmpV.x, tmpV.z) - ibex.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); ibex.rotation.y += a * .2; }
      ibexWalking = true; if (d < .03) ibexGo = false;
      if (fetchJob && fetchJob.stage !== "hold" && d < .06) {
        if (fetchJob.stage === "run") { fetchJob.stage = "back"; if (ibexRig) { ibexRig.head.attach(cone); cone.position.set(.62, .1, 0); } }      // in its mouth
        else { fetchJob.stage = "hold"; fetchJob.at = time; goatFetched = true; goatSay("메에에!", "(나 잘했지)", 2600); }                       // it keeps the pinecone in its mouth until she is asked to take it (tap the pinecone)
      }
    } else { const taking = act === "take" || act === "feed"; let a = (taking ? Math.atan2(her.position.x - ibex.position.x, her.position.z - ibex.position.z) : 0) - ibex.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); ibex.rotation.y += a * (taking ? .25 : .08); }   // standing: faces us; holding the pinecone out, it turns its nose to her
  }
  /* to the mountain and back, like a real ibex: it gallops to the far end of the bridge, then goes up the rock in leaps from ledge to ledge —
     a pause to look, a quick bound, sometimes two in a row — zigzagging, never in a straight line */
  let pitch = 0;
  if (climb && (ibexMode === "climb" || ibexMode === "descend")) {
    const W = stage.clientWidth, Hh = stage.clientHeight, zEnd = nearZ * 11, C = climb;
    const at = (p) => { ndc.set(p.x / W * 2 - 1, -(p.y / Hh) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.at(p.d, new THREE.Vector3()); };
    if (C.stage === "run") {
      if (C.dir > 0) tmpV.set(deckX(zEnd), 0, zEnd); else tmpV.set(her.position.x + ibexSide * .8, 0, her.position.z - .6);
      tmpV.sub(ibex.position); const d = tmpV.length(), step = Math.min(d, (7 + Math.abs(ibex.position.z) * 2.2) * dt2) /* the farther down the bridge (tiny, hard to see), the faster it goes */; if (d > 1e-4) ibex.position.addScaledVector(tmpV, step / d);
      let a = Math.atan2(tmpV.x, tmpV.z) - ibex.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); ibex.rotation.y += a * .25; ibexWalking = true; ibexFast = true; ibex.scale.setScalar(1);
      if (d < .05) {
        if (C.dir < 0) { climb = null; ibexMode = "follow"; ibexGo = true; }
        else { const p0 = ibex.position.clone().project(camera), a0 = { x: (p0.x + 1) / 2 * W, y: (1 - p0.y) / 2 * Hh, d: ibex.position.distanceTo(camera.position) };
          C.pts = [a0]; ROUTE.forEach(([fx, fy], q) => C.pts.push({ x: cover.ox + fx * cover.dw, y: cover.oy + fy * cover.dh, d: a0.d + 5 * (q + 1) / ROUTE.length }));   // the drawn trail, bend by bend
          C.stage = "hop"; C.i = 0; C.t0 = time + .35; }
      }
    } else {
      const n = C.pts.length - 1, a = C.pts[C.i], b = C.pts[C.i + C.dir], hopDur = .34, k = Math.max(0, Math.min(1, (time - C.t0) / hopDur)), e = k * k * (3 - 2 * k);
      const p = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - Math.sin(Math.PI * k) * 15, d: a.d + (b.d - a.d) * e };
      ibex.position.copy(at(p)); ibex.scale.setScalar(1 + 2.4 * Math.min(1, (C.i + C.dir * e) / n * 1.5));                 // a little bigger up there, so it can still be seen and tapped
      const right = b.x > a.x, up = C.dir > 0, goal = (right ? 1 : -1) * (Math.PI / 2 + (up ? .45 : -.45)); let da = goal - ibex.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); ibex.rotation.y += da * .3;
      const moving = time > C.t0 && k < 1; ibexWalking = moving; ibexFast = moving; pitch = moving ? (up ? .6 : -.55) : (up ? .25 : -.2);
      if (k >= 1) { C.i += C.dir;
        if (C.i === (up ? n : 0)) { if (up) ibexMode = "top"; else { C.stage = "run"; } }
        else C.t0 = time + (Math.random() < .3 ? .04 : .18 + Math.random() * .5); }                                   // now and then two bounds in a row
    }
  } else if (ibexMode === "top") { let a = 0 - ibex.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); ibex.rotation.y += a * .08; }   // stands up there looking out
  if (ibexRig) ibexRig.m.rotation.z += (pitch - ibexRig.m.rotation.z) * .15;
  ibexAnim(time, dt2, ibexWalking, ibexFast);
  sayTick(time); goatTick(time);
  /* nothing glints: the only help is what she says */
  tick.lt = time;
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}
/* the scene is built ahead of time, out of sight; she only steps in when the bridge is first shown */
let shown = false, dollReady = false, introDone = false;
const runIntro = () => { if (shown && dollReady && !introDone) { introDone = true; intro(); } };
doll.userData.ready.then(() => { dollReady = true; runIntro(); });
requestAnimationFrame(tick);
/* the start card: "숨은그림 찾기" with the three to find, shown in the middle, then it flies up into the tray at the top centre */
{ const st = document.createElement("style"); st.textContent = `
.card { left: 50% !important; right: auto !important; transform: translateX(-50%) !important; }
.card.glow { animation: trayGlow 1s cubic-bezier(.22,1,.36,1) 2; }
.photo figure { position: relative; width: min(86cqw, 360px) !important; max-width: none !important; aspect-ratio: 340 / 412; background: url("ui/polaroid.png?v=5") 0 0 / 100% 100% no-repeat !important; padding: 0 !important; box-shadow: none !important; }      /* the Draw Me a Heart polaroid */
.photo canvas { position: absolute; left: 9.54%; top: 8.84%; width: 80.93% !important; height: 61.58% !important; max-height: none !important; object-fit: cover; }
.photo figcaption { position: absolute; left: 6%; right: 6%; top: 79.5%; padding: 0 !important; font-family: "Galmuri11", "Apple SD Gothic Neo", sans-serif !important; font-size: 11.5px !important; letter-spacing: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #3a2e22 !important; text-transform: uppercase; line-height: 1; }
.photo figcaption small { font-family: "Galmuri11", "Apple SD Gothic Neo", sans-serif !important; font-size: 11px !important; letter-spacing: .5px; color: #8a7a63 !important; margin-top: 9px !important; text-transform: none; }
#app.pre .card, #app.pre .count { opacity: 0; pointer-events: none; }      /* the tray is not there until the start card goes up into it */
.card, .count { transition: opacity .2s; }
.intro .go { display: block; margin-top: 12px; font-size: 11px; color: #2b170c; animation: goBlink .9s steps(2) infinite; }
@keyframes goBlink { 50% { opacity: .25; } }
.snap { left: 50% !important; margin-left: -43px !important; width: 86px !important; height: 86px !important; bottom: 6px !important; place-items: end center !important;      /* the very spot and size of the treasure chest on the globe screen */
  animation: snapIn .45s cubic-bezier(.22,1,.36,1) !important; }
.snap img { width: 100%; height: auto; display: block; }
.hint { top: 96px !important; }
.back { font-size: 11px !important; }
.card span { font-size: 11px !important; }
@keyframes snapIn { from { transform: scale(.2) translateY(40px); opacity: 0; } }
.count { position: absolute; left: 50%; top: 64px; transform: translateX(-50%); z-index: 3; background: rgba(20,20,20,.72); color: #fff; font-family: "Galmuri11", "Apple SD Gothic Neo", sans-serif; -webkit-font-smoothing: none; font-size: 11px; word-spacing: .2em; padding: 3px 8px 4px; white-space: nowrap; pointer-events: none; }
@container (max-width: 440px) { .card > div:first-child { display: none; } .card { min-width: 0 !important; padding: 6px !important; } }      /* on a phone only the three boxes, so the tray clears the back button */
@keyframes trayGlow { 50% { box-shadow: 4px 4px 0 var(--ink), 0 0 0 4px #ffcc33; } }
.intro { position: absolute; left: 50%; top: 40%; z-index: 4; transform: translate(-50%, -50%); background: #f6ead2; border: 3px solid #2b170c; box-shadow: 4px 4px 0 rgba(0,0,0,.4); padding: 14px 18px 16px; text-align: center; white-space: nowrap; color: #2b170c; cursor: pointer;
  font-family: "Galmuri11", "Apple SD Gothic Neo", sans-serif; -webkit-font-smoothing: none; word-spacing: .2em; animation: introIn .35s cubic-bezier(.22,1,.36,1); }
.intro b { display: block; font-weight: 400; font-size: 18px; margin-bottom: 7px; }
.intro small { display: block; font-size: 11px; color: #6b4a2c; margin-bottom: 12px; }
.intro .row { display: flex; gap: 8px; justify-content: center; }
.islot { width: 46px; height: 46px; border: 2px solid #2b170c; background: #efe2c4; display: grid; place-items: center; }
.islot img { width: 34px; height: 34px; object-fit: contain; image-rendering: pixelated; filter: brightness(0); opacity: .3; }
@keyframes introIn { from { opacity: 0; transform: translate(-50%, -40%) scale(.85); } }
@media (prefers-reduced-motion: reduce) { .intro { animation: none; } .card.glow { animation: none; } }
/* ---- the same look as the globe screen: paper, thin ink line, soft shadow, small radius; gold is the one accent ---- */
:host { --paper: rgba(251,248,241,.92); --ink: #2b241e; --ink-soft: #74695d; --line: rgba(43,36,30,.55); --lift: 0 6px 20px rgba(20,12,6,.25); --r: 6px; --accent: #e3a535; --ease: cubic-bezier(.22,1,.36,1); }
.back, .card, .intro { background: var(--paper) !important; color: var(--ink) !important; border: 1px solid var(--line) !important; border-radius: var(--r) !important; box-shadow: var(--lift) !important; -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); }
.back { height: 40px !important; padding: 0 12px !important; font-size: 13px !important; transition: transform .15s var(--ease); }
.intro:active { transform: translate(-50%, -50%) scale(.97); }      /* keep it centred while pressed */
:host { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }      /* a long press must not start a text selection (the iPhone magnifier) */
.card { padding: 6px !important; }
.slot, .islot { border: 1px solid var(--line) !important; border-radius: 4px; background: rgba(43,36,30,.05) !important; }
.intro b { font-weight: 700 !important; font-size: 17px !important; }
.intro small, .intro .go { color: var(--ink-soft) !important; }
.intro .go { animation: none !important; }
.intro b { font-weight: 400 !important; font-size: 17px !important; }      /* the regular pixel face: the bold one smeared into blobs on a phone */
.back { left: 12px !important; top: 10px !important; bottom: auto !important; width: 44px !important; height: 44px !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; -webkit-backdrop-filter: none; backdrop-filter: none;
  padding: 4px !important; background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box !important; background-origin: content-box !important; font-size: 0 !important; color: transparent !important; filter: drop-shadow(0 2px 0 rgba(0,0,0,.4)); }
.back .lbl { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: -2px; font: 11px var(--px, "Galmuri11", "Apple SD Gothic Neo", sans-serif); line-height: 1.3; white-space: nowrap; color: #fff !important; font-size: 11px !important; text-shadow: 0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000; pointer-events: none; }      /* the earth is the way out, and says so */
.back.spin { animation: gSpin .8s steps(16) 1; }      /* back to the globe: the same little turning earth, in the same corner as on the globe screen */
.back { background: none !important; width: auto !important; min-width: 44px; padding: 0 4px !important; display: grid !important; place-items: center; animation: none !important; } .back .lbl { position: static; transform: none; margin: 0; font-size: 14px !important; }      /* the way out is the word alone, no earth */
@keyframes gSpin { to { background-position: -576px 0; } }      /* painted only inside the 36px middle, so the next frame never peeks out */
@media (prefers-reduced-motion: reduce) { .back.spin { animation: none; } }
.count { display: none !important; }
.card.glow { animation: trayGlow 1.2s var(--ease) 1 !important; }
@keyframes trayGlow { 40% { box-shadow: var(--lift), 0 0 0 3px var(--accent); } }
.heart { color: var(--accent) !important; text-shadow: none !important; }
.snap:focus-visible, .spot:focus-visible, .back:focus-visible { outline: 2px solid var(--accent) !important; outline-offset: 2px; }
.photo figcaption { letter-spacing: 0 !important; font-weight: 700; font-size: 13px !important; color: var(--ink) !important; }
.photo figcaption small { letter-spacing: 0 !important; font-weight: 400; font-size: 11px !important; color: var(--ink-soft) !important; }
`; root.appendChild(st); }
{ const c = document.createElement("div"); c.id = "count"; c.className = "count"; c.textContent = "찾은 것 0 / 3"; root.querySelector(".card").after(c); }
/* while you search she teases you, and now and then lets slip a hint about one you have not found yet (Korean, with the English under it) */
const LINES = {
  taunt: [["난 벌써 찾았지롱~", "Found 'em already~"], ["찾았어?", "Found it yet?"]],
  ibex: ["고개를 들어 산을 보라!", "Lift your eyes to the mountain!"],
  cone: ["발밑이 어둡다.", "It's darkest under your feet."],
  bag: ["누가 바위에 뭘 두고 갔나 봐!", "Someone left something on the rocks!"],      // the baguette
  hello: [["안녕\n엘 살티요 다리에 온 걸 환영해", "Hi! Welcome to El Saltillo bridge"], ["여기는 스페인 남부, 말라가야", "This is southern Spain — Malaga"]],      // her greeting, once
  trip: [["8월 말라가, 진짜 더웠어", "Malaga in August was hot!"],
    ["여기서 진짜 산양 만났어!", "I really met an ibex here!"], ["산염소는 진짜 절벽을 기어올라!", "Those goats climb straight up cliffs!"], ["다리가 흔들흔들~", "The bridge is swaying~"], ["유럽 와본 건 이번이 처음이야", "My very first time in Europe!"], ["바람 시원하다~", "What a breeze~"], ["다음엔 이탈리아 가고 싶어", "Italy next, I hope!"]],      // about this trip
  catchme: ["나 잡아봐라~", "Catch me if you can~"],
  stuck: ["힌트 줄까?", "Want a hint?"],
  found: ["역시 빠르군!", "Quick as ever!"],
  record: ["신기록이야!", "That's a record!"],
  done: ["다 찾았다!", "All found!"], photo: ["사진 찍자 하나 둘~", "Let's take a photo, one, two~"] };
const hunting = () => introDone && !$("hunt0") && Object.keys(found).length < TOTAL && $("photo").hidden;
let tauntN = 0, tellN = 0; const hinted = {};
let saidCatch = false, sayAt = 0, sayN = 0, tripN = 0, helloN = 0, sayOff = 0, saidDone = false, saidPhoto = false, huntT0 = 0, lastFindT = 0, asking = false;
const sayEl = document.createElement("div"); sayEl.className = "say"; sayEl.setAttribute("aria-live", "polite"); sayEl.innerHTML = "<b></b><small></small>";
function say(line, ms, ask) { sayEl.firstChild.textContent = line[0]; sayEl.lastChild.textContent = ""; sayEl.lastChild.hidden = true;      // one language only: the line itself follows the chosen language, so no English under it
  if (!sayEl.isConnected) $("app").appendChild(sayEl);
  sayEl.style.width = "max-content"; sayEl.style.width = Math.ceil(Math.min(230, sayEl.offsetWidth + 1)) + "px";      // sized to this line, then held while she says it
  sayEl.classList.add("on"); sayEl.classList.toggle("ask", !!ask); asking = !!ask; sayOff = clock.elapsedTime + ms / 1000; }
/* stuck for a while → "힌트 줄까?"; tap it and one she has not found glints for a moment */
sayEl.addEventListener("click", () => { if (!asking) return; asking = false; sayEl.classList.remove("on", "ask"); window.sfx?.("select");
  const left = ["ibex", "cone", "bag"].filter(k => !found[k]); if (!left.length) return;
  const el = $(SPOTS[left[Math.floor(Math.random() * left.length)]].el); el.classList.remove("hintme"); void el.offsetWidth; el.classList.add("hintme");
  setTimeout(() => el.classList.remove("hintme"), 2600); lastFindT = clock.elapsedTime; });
/* "나 잡아봐라~": she runs off along the bridge (share = how far out, 0…1 of the walkable deck), looks back, and comes running back */
function runAway(share, call) {
  if (posing || fetchJob || act === "pickup") return;
  const R = walkRange(), far = R.zNear + (R.zFar - R.zNear) * share, back = R.zNear + (R.zFar - R.zNear) * (.05 + Math.random() * .2);
  walk = null; onArrive = null; act = "idle";
  goTo = new THREE.Vector3(deckX(far) + (Math.random() - .5) * .4, 0, far); goTo.fast = 1.7;
  const home = () => { if (goTo || posing) return; goTo = new THREE.Vector3(deckX(back) + (Math.random() - .5) * .3, 0, back); goTo.fast = 1.5; goTo.then = () => { faceFront = true; act = "wave"; actT0 = clock.elapsedTime; }; };
  goTo.then = () => {      // out there (the first time only) she skips to the railing and calls "야호~" to the mountains, then comes running back
    if (!call) { act = "jump"; actT0 = clock.elapsedTime; faceFront = true; setTimeout(home, 900); return; }
    const z = her.position.z, cx = deckX(z), side = Math.random() < .5 ? -1 : 1;
    goTo = new THREE.Vector3(cx + side * .58, 0, z); goTo.then = () => { yahoo(side); setTimeout(home, 3200); }; };
}
function onFound() {      // called from find(): every find gets a "역시 빠르군!"
  const t = clock.elapsedTime, n = Object.keys(found).length, quick = t - (lastFindT || huntT0) < 6; lastFindT = t; void quick;
  if (n === TOTAL) { if (t - huntT0 < 25) say(LINES.record, 2400); return; }      // then "사진 찍자" right after
  say(LINES.found, 2400); sayAt = t + 6; }
/* the top of her head (cap included), found once from the posed model and kept in the head bone's own frame, so it follows her head at any size */
let topLocal = null;
function headTop(hd) {
  if (topLocal) return topLocal;
  doll.updateMatrixWorld(true); const v = new THREE.Vector3(), top = new THREE.Vector3(0, -Infinity, 0);
  const onHead = (b) => { for (let x = b; x; x = x.parent) if (x === hd) return true; return false; };      // only the head and what hangs on it (cap, hair), never a raised hand
  doll.traverse(o => { if (!o.isMesh || !o.visible) return; const pos = o.geometry.attributes.position; if (!pos) return;
    const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, whole = !o.isSkinnedMesh && onHead(o);
    if (!o.isSkinnedMesh && !whole) return;
    const headish = o.isSkinnedMesh ? o.skeleton.bones.map(onHead) : null;
    for (let i = 0; i < pos.count; i++) {
      if (headish) { let best = 0, bw = -1; const ws = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)], is = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)]; for (let k = 0; k < 4; k++) if (ws[k] > bw) { bw = ws[k]; best = is[k]; } if (!headish[best]) continue; }
      v.fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y > top.y) top.copy(v); } });
  if (!isFinite(top.y)) return new THREE.Vector3();
  const h = hd.getWorldPosition(new THREE.Vector3()); top.x = h.x; top.z = h.z;      // straight above the head bone
  return (topLocal = hd.worldToLocal(top));
}
/* the ibex talks too: "메에" with what it means underneath. Tap it → 메에~, then it asks for the baguette;
   fed → 메에에에 (냠!), then it asks for the pinecone; back with the pinecone → 메에에! (나 잘했지) */
const goatEl = document.createElement("div"); goatEl.className = "say goat"; goatEl.setAttribute("aria-live", "polite"); goatEl.innerHTML = "<b></b><small></small>";
let goatOff = 0, goatNext = null, goatFed = false, goatFetched = false;
function goatSay(main, sub, ms, then) {
  if (!goatEl.isConnected) $("app").appendChild(goatEl);
  goatEl.firstChild.textContent = main; goatEl.lastChild.textContent = sub || ""; goatEl.lastChild.hidden = !sub;
  goatEl.style.width = "max-content"; goatEl.style.width = Math.ceil(Math.min(200, goatEl.offsetWidth + 1)) + "px";
  goatEl.classList.add("on"); goatOff = clock.elapsedTime + ms / 1000; goatNext = then || null; }
const goatWants = () => !goatFed ? ["메에", "(바게뜨 줘)"] : !goatFetched && found.cone ? ["메에", "(솔방울 던져줘)"] : null;
function goatTap() { goatSay("메에~", "", 1500, () => { const w = goatWants(); if (w) goatSay(w[0], w[1], 3000); }); }
function goatTick(time) {
  if (!goatEl.classList.contains("on")) return;
  if (time > goatOff || ibexMode !== "follow" && ibexMode !== "leap") { goatEl.classList.remove("on"); const f = goatNext; goatNext = null; if (f && ibexMode === "follow") f(); return; }
  const p = (ibexRig ? ibexRig.head.localToWorld(tmpV.set(.1, .55, 0)) : tmpV.copy(ibex.position).setY(1.1)).project(camera), r = renderer.domElement.getBoundingClientRect();
  const x = (p.x + 1) / 2 * r.width, y = (1 - p.y) / 2 * r.height, hw = goatEl.offsetWidth / 2 + 4;
  goatEl.style.left = Math.max(hw, Math.min(r.width - hw, x)) + "px"; goatEl.style.top = Math.max(150, y - 6) + "px"; }
function sayTick(time) {
  if (!sayEl.isConnected) $("app").appendChild(sayEl);
  const n = Object.keys(found).length;
  if (n === TOTAL && !saidDone && $("photo").hidden && time > sayOff + .3) { saidDone = true; say(LINES.done, 2400); }
  else if (n === TOTAL && saidDone && !saidPhoto && $("photo").hidden && time > sayOff + .3) { saidPhoto = true; say(LINES.photo, 3200); }      // 다 찾았다! → 사진 찍자 하나 둘~
  if (!hunting()) { if (n < TOTAL) { sayAt = 0; huntT0 = 0; }
    else if ($("photo").hidden && time > sayOff + 14 && tripN < LINES.trip.length) say(LINES.trip[tripN++], 3400); }      // each trip line once      // hunt over: now and then she just talks about the trip
  else if (!huntT0) { huntT0 = lastFindT = time; sayAt = time + (helloN ? 4 : 1.2); }      // a moment after the hunt starts
  else if (!asking && time - lastFindT > 100 && time > sayOff + .5) say(LINES.stuck, 6000, true);      // nothing found for 100 s
  else if (helloN === 0 && time > sayAt && time > sayOff + .6) { if (act === "idle" && !walk && !goTo) { act = "wave"; actT0 = time; faceFront = true; }      // 1. she waves hello
    say(LINES.hello[0], 3400); helloN = 1; sayAt = time; }
  else if (!saidCatch && helloN === 1 && time > sayAt && time > sayOff + .5) { saidCatch = true; say(LINES.catchme, 2800); runAway(.8, true); sayAt = time + 3; }      // 2. off she runs
  else if (helloN === 1 && saidCatch && time > sayAt && time > sayOff + .5) { say(LINES.hello[1], 3400); helloN = 2; sayAt = time + 4; }      // 3. then where we are
  else if (helloN >= 2 && tellN < 3 && time > sayAt && time > sayOff + .6) {      // 4. what to look for: the two she remembers, "what was the other one?", "oh, the baguette!" (anything already found is left out)
    let line = null, gap = 3.2;
    while (!line && tellN < 3) { const k = tellN++;
      if (k === 0) line = !found.ibex && !found.cone ? ["산양하고 솔방울 찾으면 돼", "Find the ibex and the pinecone"] : !found.ibex ? ["산양 찾으면 돼", "Find the ibex"] : !found.cone ? ["솔방울 찾으면 돼", "Find the pinecone"] : null;
      else if (k === 1) { line = found.bag ? null : ["다른 하나는 뭐였더라?", "What was the other one?"]; gap = 2.2; }
      else { line = found.bag ? null : ["아 바게트!", "Oh, the baguette!"]; gap = 7 + Math.random() * 3; } }
    if (line) { say(line, tellN === 2 ? 2400 : 3000); sayAt = time + gap; } }
  else if (helloN >= 2 && time > sayAt && time > sayOff + 1) { const left = ["ibex", "cone", "bag"].filter(k => !found[k] && !hinted[k]);
    const pick = [() => tauntN < LINES.taunt.length && LINES.taunt[tauntN++], () => tripN < LINES.trip.length && LINES.trip[tripN++], () => { if (!left.length) return null; const k = left[Math.floor(Math.random() * left.length)]; hinted[k] = 1; return LINES[k]; }];
    let line = null; for (let i = 0; i < 3 && !line; i++) line = pick[(sayN + i) % 3]();      // tease → the trip → a hint, in turn; every line only once
    sayN++; if (line) say(line, 3400); sayAt = time + 7 + Math.random() * 3; }
  if (sayEl.classList.contains("on")) {
    if (time > sayOff || !$("photo").hidden) { sayEl.classList.remove("on", "ask"); if (asking) { asking = false; lastFindT = time - 85; } }      // unanswered: ask again 15 s later
    const hd = doll.userData.bone("Head"), p = (hd ? hd.localToWorld(headTop(hd).clone()) : her.position.clone().setY(1.9)).project(camera), r = renderer.domElement.getBoundingClientRect();
    const x = (p.x + 1) / 2 * r.width, y = (1 - p.y) / 2 * r.height; const hw = sayEl.offsetWidth / 2 + 4; sayEl.style.left = Math.max(hw, Math.min(r.width - hw, x)) + "px"; sayEl.style.top = Math.max(150, y - 10) + "px"; }      // a steady gap above the top of her cap, near or far
}
{ const st = document.createElement("style"); st.textContent = `
.say { position: absolute; z-index: 4; transform: translate(-50%, calc(-100% + 4px)); opacity: 0; pointer-events: none; width: max-content; max-width: 230px; box-sizing: border-box; padding: 7px 10px 6px; text-align: center; background: var(--paper); color: var(--ink); border: 1px solid var(--line); border-radius: var(--r); box-shadow: var(--lift); font-family: "Galmuri11", "Apple SD Gothic Neo", sans-serif; transition: opacity .25s var(--ease), transform .3s var(--ease); }
.say.on { opacity: 1; transform: translate(-50%, -100%); }
.say.ask { pointer-events: auto; cursor: pointer; border-color: var(--accent); }
.say.ask b::after { content: " ▶"; color: var(--accent); }
.say::after { content: ""; position: absolute; left: 50%; top: 100%; width: 8px; height: 6px; margin-left: -4px; background: var(--paper); clip-path: polygon(0 0, 100% 0, 50% 100%); }
.say.goat { background: rgba(116, 86, 60, .78); color: #fff; border: 1.5px dashed rgba(255, 255, 255, .75); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px); }      /* the ibex speaks in its own brown */
.say.goat::after { display: none; }      /* no tail: a plain box with a dashed edge */
.say.goat small { color: rgba(255, 255, 255, .85); }
.say b { display: block; font-weight: 400; font-size: 12px; line-height: 1.35; word-break: keep-all; white-space: pre-line; }
.say small { display: block; margin-top: 2px; font-size: 11px; color: var(--ink-soft); }
@media (prefers-reduced-motion: reduce) { .say { transition: none; } }
`; root.appendChild(st); }
function taunt() {
  if (Object.keys(found).length) return; $("hunt0")?.remove(); $("app").classList.add("pre");
  setTimeout(() => {
    const el = document.createElement("div"); el.id = "hunt0"; el.className = "intro"; 
    el.innerHTML = `<b>숨은그림 찾기</b><small>이 그림 속에 셋이 숨어 있어요</small><div class="row">${["ibex", "cone", "bag"].map(k => `<div class="islot"><img src="bridge/spr_${k}.png${k === "bag" ? "?v=2" : ""}" alt=""></div>`).join("")}</div><span class="go">눌러서 시작 ▶</span>`;
    el.setAttribute("role", "button"); el.tabIndex = 0; el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fly(); } });
    $("app").appendChild(el);
    let gone = false; const fly = () => { if (gone) return; gone = true; window.sfx?.("select");
      const card = root.querySelector(".card"), c = card.getBoundingClientRect(), r = el.getBoundingClientRect();
      const dx = (c.left + c.width / 2) - (r.left + r.width / 2), dy = (c.top + c.height / 2) - (r.top + r.height / 2);
      el.style.transition = "transform .55s cubic-bezier(.5,0,.6,1), opacity .5s ease-in .1s"; el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.3)`; el.style.opacity = "0";
      setTimeout(() => { el.remove(); $("app").classList.remove("pre"); card.classList.remove("glow"); void card.offsetWidth; card.classList.add("glow"); }, 560); };
    el.addEventListener("click", fly);      // it stays until tapped
  }, 900);
}
return {
  _debug: { find, goatTap, feed, get fetchJob() { return fetchJob; } },
  show(o) { host.hidden = false; layout(); shown = true; runIntro(); if (o && o.taunt) taunt(); },
  /* everything loaded and drawn once (shaders compiled, textures uploaded), so the first real visit is instant */
  warm() { const pic = bgImg.decode ? bgImg.decode().catch(() => {}) : Promise.resolve();
    return Promise.all([doll.userData.ready, pic, ...LOADS].map(p => Promise.resolve(p).catch(() => {}))).then(() => { layout(); try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch (e) {} }); }
};
};
})();
