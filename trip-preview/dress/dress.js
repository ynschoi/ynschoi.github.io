/* 케바야 꾸미기 — Borobudur. Four kebaya styles (자와 · 순다 · 발리 · 엔침); every garment part, her skin, hair, lips,
   blush, eye shadow and the hair flower can be recoloured. One model per style (same skeleton), loaded on demand.
   Recolouring keeps each part's own shading: the texel's brightness is kept and the hue replaced (or, for batik, the
   whole pattern is hue-shifted so the motif survives). */
window.startDress = function (host, onExit) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- palettes (sRGB). null = "없음" ---------- */
const CLOTH = ["#f4ecd8", "#f6d24a", "#e98a3a", "#c8323c", "#b8337a", "#f0a3b6", "#9b7cc8", "#3c4f9a", "#2a8c82", "#5d8f3e", "#6b4330", "#2a2428"];
const BATIK = ["#6b4330", "#5e2f6e", "#2c3e7a", "#2f6b4f", "#8e2a2a", "#2a2428", "#b07a2a"];
const GOLD = ["#d4a537", "#e8e2d0", "#c0c0c8", "#b87333"];
const HAIR = ["#1e1a1a", "#3b2a24", "#6b4230", "#8a4b2a", "#b98a4a", "#e2c27a", "#d98fb0", "#8e8e96"];
const SKIN = ["#efcbad", "#e9b896", "#d39a6f", "#b07548", "#86542f", "#5c3820"];
const LIP = ["#e67a8c", "#ef7d5a", "#b3202e", "#7e2c4f", "#c98a7a"];
const BLUSH = ["#f48fa6", "#f6a582", "#ef6f73", "#d873a8"];
const SHADOW = ["#c9a24a", "#8a5a3c", "#e08aa6", "#7d4f8f", "#5b8fc9"];
const FLOWER = ["#fbfaf3", "#f6d24a", "#f48fb1", "#d8323c", "#a77cd0"];

/* only the big pieces change colour: top, skirt, shoes (the trims, sash, embroidery and brooch stay as made) */
const SHOE = { k: "shoe", label: "구두", mats: ["Sunda | shoe"], pal: CLOTH };
const STYLES = {
  jawa: { name: "자와", file: "dress/jawa.json", extra: "dress/jawahead.json?v=4", baked: true,      // her Jawa head: paes hair, big eyes and the makeup painted in
    hide: /^(Head_shell_and_ears|Face_expression|Gold_hoop_|Bun_|Lowbun_|Swept_fringe_)/, mirror: /^Jawa_gold_floral/,
    flower: { mats: ["Jawa hairpiece | polished gold filigree", "Jawa hairpiece | golden leaf veins"], hide: /^(Jawa_gold_floral|Jawa_flower_drop)/, pal: GOLD.concat(["#f48fb1", "#d8323c"]) }, parts: [
    { k: "top", label: "상의", mats: ["lace", "sleevelace", "trim"], pal: CLOTH },      // the sash, ties and cuffs follow the top
    { k: "skirt", label: "치마", mats: ["batik"], pal: BATIK, mode: 2 },
    { k: "shoe", label: "구두", mats: ["black"], pal: CLOTH }] },
  sunda: { name: "순다", file: "dress/sunda.json?v=2", extra: "dress/sundahead.json?v=1", baked: true,      // her Sunda head: half-up hair with a jasmine cluster, the makeup painted in
    hide: /^(Head_shell_and_ears|Face_expression|Sunda_halfup)/, flower: { mats: ["Jasmine | ivory petals", "Jasmine | warm white petals"], hide: /^Sunda_jasmine/ }, parts: [
    { k: "top", label: "상의", mats: ["Sunda | ivory"], pal: CLOTH },
    { k: "skirt", label: "치마", mats: ["Sunda | rose pink jasmine batik", "Sunda | rose waist and hem binding"], pal: BATIK, mode: 4 }, SHOE] },
  bali: { name: "발리", file: "dress/bali.json?v=2", extra: ["dress/balihead.json?v=2", "dress/balipusung.json?v=2"], baked: true,      // her Bali head: pusung tagel hair, ruby crown and earrings; jasmine garland, frangipani, forehead jewel; the makeup painted in
    hide: /^(Head_shell_and_ears|Face_expression|Sunda_halfup|Gold_hoop_)/, parts: [
    { k: "top", label: "상의", mats: ["Bali | yellow"], pal: CLOTH },
    { k: "skirt", label: "치마", mats: ["Bali | purple gold leaf batik"], pal: BATIK, mode: 2 }, SHOE],
    flower: { mats: ["Frangipani | yellow ivory gradient", "Jasmine | ivory"], hide: /^Bali_(frangipani|jasmine)/ } },
  encim: { name: "엔침", file: "dress/encim.json?v=2", extra: "dress/encimhead.json?v=3", baked: true, blush: -1, blushOut: 0,      // her Encim head: long side-swept waves, hibiscus hairpiece, pearl drop earrings, the makeup painted in
    hide: /^(Head_shell_and_ears|Face_expression|Sunda_halfup|Gold_hoop_|Encim_(hair_flower|gold_stamen|stamen_tip))/, parts: [
    { k: "top", label: "상의", mats: ["Encim | cream floral embroidery", "Encim | embroidered sleeve cuffs"], pal: CLOTH, mode: 4 },
    { k: "skirt", label: "치마", mats: ["Encim | hibiscus red floral batik and gold hem", "Encim | hibiscus red sarong binding"], pal: BATIK, mode: 4 }, SHOE],     // her own hibiscus-red floral sarong, as made
    flower: { mats: ["Encim jewelry | hibiscus petals"], hide: /^Hairpiece/ } } };
const ORDER = ["jawa", "sunda", "bali", "encim"];
/* her own look: the same on every style */
const LOOK = [
  { k: "skin", label: "피부", mats: ["Skin | warm peach | tonal vertex shades", "Sunda | skin"], pal: SKIN },
  { k: "hair", label: "머리", mats: ["Jawa | dark espresso brown", "Hair | dark espresso brown | tonal vertex shades", "Bali hair | espresso satin", "Encim | dark chocolate satin hair", "hair", "hairlight"], pal: HAIR },
  { k: "lip", label: "립", mats: ["Smile | muted brick rose"], pal: LIP },
  { k: "blush", label: "볼터치", blush: true, pal: [] },      // the Encim cheeks, painted as made, on any style: on or off
  { k: "shadow", label: "아이섀도", decal: "shadow", pal: SHADOW, none: true },
  { k: "flower", label: "머리꽃", flower: true, pal: FLOWER }]      // off, as made, or any colour (a style may bring its own palette)

/* ---------- saved choices ---------- */
let S = (() => { try { return JSON.parse(localStorage.getItem("dress") || "{}"); } catch (e) { return {}; } })();
S.style = STYLES[S.style] ? S.style : "jawa"; S.look = S.look || {}; S.cloth = S.cloth || {};
const save = () => { try { localStorage.setItem("dress", JSON.stringify(S)); } catch (e) {} };
const cloth = (st) => S.cloth[st] = S.cloth[st] || {};
let tab = "cloth";

/* ---------- markup ---------- */
root.innerHTML = `<style>
:host { --paper: #fbf8f1; --ink: #2b241e; --ink-soft: #74695d; --line: rgba(43,36,30,.2); --lift: 0 6px 20px rgba(20,12,6,.25); --r: 6px; --accent: #e3a535; --ease: cubic-bezier(.22,1,.36,1);
  --px: "Galmuri11", "Apple SD Gothic Neo", sans-serif; --panel: 42%; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[hidden] { display: none !important; }
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: #22150d; -webkit-tap-highlight-color: transparent; }
.room { position: absolute; inset: 0; background: #22150d url("dress/room.jpg?v=1") no-repeat; pointer-events: none; }
.room::after { content: ""; position: absolute; left: 0; right: 0; top: 0; height: var(--fade, 120px); background: linear-gradient(#22150d 35%, rgba(34,21,13,0)); }
.curtain { position: absolute; z-index: 2; top: -1%; bottom: calc(var(--panel) - 16px); width: 52%; pointer-events: none; transition: transform .75s cubic-bezier(.55,.06,.22,1); will-change: transform; filter: drop-shadow(0 0 8px rgba(16,6,4,.55)); }
.curtain img { display: block; width: 100%; height: 100%; object-fit: fill; }
.curtain.l { left: -1%; } .curtain.r { right: -1%; }
#app.open .curtain { transition-duration: 1.1s; } #app.open .curtain.l { transform: translateX(-101%); } #app.open .curtain.r { transform: translateX(101%); }
@media (prefers-reduced-motion: reduce) { .curtain { transition: none; } }
#stage { position: absolute; left: 0; right: 0; top: 0; bottom: calc(var(--panel) - 14px); touch-action: none; cursor: grab; }
#stage canvas { display: block; width: 100%; height: 100%; }
.back { position: absolute; z-index: 3; left: 12px; top: 10px; width: 44px; height: 44px; padding: 4px; border: 0; cursor: pointer;
  background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box; background-origin: content-box; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
.back .lbl { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: -2px; font: 11px var(--px, "Galmuri11", "Apple SD Gothic Neo", sans-serif); line-height: 1.3; white-space: nowrap; color: #fff; text-shadow: 0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000; pointer-events: none; }      /* the earth is the way out, and says so */
.back.spin { animation: gSpin .8s steps(16) 1; }
.back { background: none !important; width: auto !important; min-width: 44px; padding: 0 4px !important; display: grid !important; place-items: center; animation: none !important; } .back .lbl { position: static; transform: none; margin: 0; font-size: 14px !important; }      /* the way out is the word alone, no earth */
@keyframes gSpin { to { background-position: -576px 0; } }
.title { position: absolute; z-index: 3; left: 50%; top: 20px; transform: translateX(-50%); margin: 0; padding: 6px 12px 5px; white-space: nowrap;
  background: var(--paper); border-radius: var(--r); box-shadow: var(--lift); font-size: 12px; font-weight: 400; }
.snap { position: absolute; z-index: 3; right: 10px; bottom: calc(var(--panel) + 2px); width: 64px; height: 50px; padding: 0; border: 0; background: none; cursor: pointer; filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)); }
.wearOut { position: absolute; z-index: 3; right: 12px; top: 16px; height: 30px; padding: 0 10px; border: 0; border-radius: var(--r); background: var(--ink); color: var(--paper); font: 12px var(--px); cursor: pointer; box-shadow: var(--lift); }
.wearOut:active { transform: translateY(1px); }
.snap img { width: 64px; height: auto; image-rendering: pixelated; }
.wait { position: absolute; z-index: 2; left: 50%; top: 40%; transform: translateX(-50%); padding: 6px 12px 5px; background: var(--paper); border-radius: var(--r); font-size: 12px; box-shadow: var(--lift); }
.panel { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; height: var(--panel); display: flex; flex-direction: column; background: var(--paper); border-radius: 14px 14px 0 0; box-shadow: 0 -4px 18px rgba(20,12,6,.22);
  padding: 12px 0 env(safe-area-inset-bottom, 0px); }
.styles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 0 14px; }
.styles button { height: 38px; border: 1px solid var(--line); border-radius: var(--r); background: transparent; color: var(--ink); font: 12px var(--px); cursor: pointer; transition: background .15s, color .15s; }
.styles button[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.tabs { display: flex; gap: 18px; padding: 12px 16px 2px; border-bottom: 1px solid var(--line); }
.tabs button { position: relative; padding: 4px 0 9px; border: 0; background: none; color: var(--ink-soft); font: 12px var(--px); cursor: pointer; }
.tabs button[aria-selected="true"] { color: var(--ink); }
.tabs button[aria-selected="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--accent); }
.rows { flex: 1; overflow-y: auto; padding: 2px 0 16px; overscroll-behavior: contain; }
.row { padding: 10px 0 0; }
.row > span { display: block; padding: 0 16px 6px; font-size: 10px; color: var(--ink-soft); }
.sw { display: flex; gap: 8px; overflow-x: auto; padding: 3px 16px 4px; scrollbar-width: none; }
.sw::-webkit-scrollbar { display: none; }
.sw button { flex: 0 0 auto; position: relative; width: 34px; height: 34px; padding: 0; border: 1px solid rgba(0,0,0,.16); border-radius: var(--r); cursor: pointer; transition: transform .15s var(--ease); }
.sw button:active { transform: scale(.92); }
.sw button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--paper), 0 0 0 4px var(--ink); }
.sw button.orig::after { content: ""; position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: rgba(255,255,255,.9); box-shadow: 0 0 0 1px rgba(0,0,0,.35); }
.sw button.none { background: var(--paper) linear-gradient(135deg, transparent 46%, #c8323c 46% 54%, transparent 54%); }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.flash { position: absolute; inset: 0; z-index: 6; background: #fff; opacity: 0; pointer-events: none; transition: opacity .5s; }
.flash.on { opacity: 1; transition: none; }
.photo { position: absolute; inset: 0; z-index: 5; display: grid; place-items: center; background: rgba(8,10,20,.72); padding: 16px; cursor: pointer; }
.photo figure { margin: 0; background: #fffdf6; padding: 12px 12px 10px; box-shadow: 0 10px 30px rgba(0,0,0,.5); transform: rotate(-2deg); animation: develop .5s var(--ease); width: min(78%, 320px); }
.photo canvas { display: block; width: 100%; height: auto; }
.photo figcaption { padding-top: 10px; text-align: center; font-size: 12px; letter-spacing: 1px; color: #3a2e22; }
.photo figcaption small { display: block; margin-top: 6px; font-size: 10px; color: var(--ink-soft); letter-spacing: 0; }
@keyframes develop { from { transform: rotate(4deg) translateY(40px) scale(.8); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .photo figure, .back.spin { animation: none; } }

/* ---------- one look: a velvet-and-brass dressing room. walnut, brass, curtain red, cream. hard edges ---------- */
:host { --wood: #1a110b; --wood2: #24160d; --brass: #c9a25a; --brass-d: #6f5326; --velvet: #7a1f27; --cream: #f1e4cd; --accent: #c9a25a; --r: 0px; --panel: 35%; }
#app::before { content: ""; position: absolute; z-index: 3; left: 0; right: 0; top: 0; height: 7px; background: linear-gradient(#e6c680 0 2px, var(--brass) 2px 5px, var(--brass-d) 5px); pointer-events: none; }      /* the curtain rail */
.title { top: 18px; padding: 6px 14px 5px; background: var(--wood); color: var(--brass); border: 2px solid var(--brass); border-radius: 0; box-shadow: 0 3px 0 rgba(0,0,0,.55); letter-spacing: 2px; }
.wearOut { top: 16px; right: 10px; height: 32px; padding: 0 10px; background: var(--brass); color: var(--wood); border: 2px solid #000; border-radius: 0; box-shadow: 0 3px 0 #000; }
.wearOut:active { transform: translateY(3px); box-shadow: 0 0 0 #000; }
.wait { background: var(--wood); color: var(--cream); border: 2px solid var(--brass); border-radius: 0; box-shadow: none; }
.panel { background: linear-gradient(var(--wood2), var(--wood)); border-radius: 0; border-top: 3px solid var(--brass); box-shadow: inset 0 3px 0 #000, inset 0 4px 0 rgba(201,162,90,.3); padding-top: 14px; color: var(--cream); }
.styles { gap: 0; padding: 0 12px; }
.styles button { height: 36px; border: 2px solid var(--brass-d); border-left-width: 0; border-radius: 0; color: var(--cream); background: rgba(0,0,0,.25); transition: none; }
.styles button:first-child { border-left-width: 2px; }
.styles button[aria-pressed="true"] { background: var(--velvet); color: var(--cream); border-color: var(--brass); box-shadow: inset 0 -4px 0 rgba(0,0,0,.3), -2px 0 0 var(--brass); }
.tabs { gap: 20px; padding: 12px 14px 0; border-bottom: 2px solid rgba(201,162,90,.25); }
.tabs button { color: rgba(241,228,205,.5); padding-bottom: 8px; } .tabs button[aria-selected="true"] { color: var(--brass); }
.tabs button[aria-selected="true"]::after { bottom: -2px; height: 2px; background: var(--brass); }
.row > span { padding: 0 14px 6px; font-size: 10px; color: var(--brass); letter-spacing: 1px; }
.sw { gap: 7px; padding: 4px 14px 5px; }
.sw button { width: 34px; height: 34px; border: 2px solid #000; border-radius: 0; box-shadow: inset 0 -4px 0 rgba(0,0,0,.22), inset 0 2px 0 rgba(255,255,255,.22); transition: none; }
.sw button:active { transform: translateY(2px); }
.sw button[aria-pressed="true"] { box-shadow: inset 0 -4px 0 rgba(0,0,0,.22), inset 0 2px 0 rgba(255,255,255,.22), 0 0 0 2px var(--wood), 0 0 0 4px var(--brass); }
.sw button.orig::after { width: 6px; height: 6px; border-radius: 0; background: var(--cream); box-shadow: 0 0 0 1px #000; }
.sw button.none { background: #2c1d14 linear-gradient(135deg, transparent 45%, #c8323c 45% 55%, transparent 55%); }
.photo { background: rgba(10,6,4,.8); }

/* clothes, makeup and hair in one list: the name beside its swatches */
.tabs { display: none; }
.styles { margin-bottom: 10px; }
.rows { border-top: 2px solid rgba(201,162,90,.25); padding: 4px 0 14px; }
.row { display: grid; grid-template-columns: 58px 1fr; align-items: center; padding: 6px 0 0; }
.row > span { padding: 0 0 0 14px; font-size: 11px; }
.sw { padding: 4px 14px 5px 2px; }
.sw button { width: 30px; height: 30px; }

/* two columns of three: clothes left, her look right; a few colours each and + for the rest */
.rows { display: grid; grid-template-rows: repeat(3, auto); grid-auto-flow: column; grid-auto-columns: 1fr; gap: 12px 10px; align-content: start; padding: 12px 12px 14px; }
.row { display: block; padding: 0; min-width: 0; }
.row > span { display: block; padding: 0 0 6px; font-size: 11px; }
.sw { padding: 0; gap: 5px; overflow: visible; flex-wrap: nowrap; }
.sw button { width: 28px; height: 28px; }
.sw button.more { background: transparent; border: 2px solid var(--brass); color: var(--brass); font: 16px/1 var(--px); box-shadow: none; }
.pal { position: absolute; z-index: 2; left: 0; right: 0; top: 0; bottom: 0; background: linear-gradient(var(--wood2), var(--wood)); padding: 12px 14px calc(12px + env(safe-area-inset-bottom, 0px)); overflow-y: auto; }
.palHead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; } .palHead b { font-weight: 400; font-size: 14px; color: var(--brass); letter-spacing: 1px; }
.palX { height: 30px; padding: 0 12px; background: var(--brass); color: var(--wood); border: 2px solid #000; box-shadow: 0 3px 0 #000; font: 12px var(--px); cursor: pointer; } .palX:active { transform: translateY(3px); box-shadow: none; }
.sw.grid { flex-wrap: wrap; gap: 9px; } .sw.grid button, .any { width: 38px; height: 38px; }
.any { position: relative; flex: 0 0 auto; border: 2px solid #000; background: conic-gradient(#e33, #ec3, #3c5, #3be, #63e, #e3a, #e33); cursor: pointer; }
.any::after { content: "+"; position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: 18px; text-shadow: 0 0 0 #000, 1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000; pointer-events: none; }
.any input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.palExtra { display: flex; align-items: center; gap: 0; margin-top: 16px; } .palExtra span { font-size: 11px; color: var(--brass); margin-right: 12px; }
.palExtra button { height: 32px; padding: 0 14px; background: rgba(0,0,0,.25); color: var(--cream); border: 2px solid var(--brass-d); font: 12px var(--px); cursor: pointer; } .palExtra button + button { border-left: 0; }
.palExtra button[aria-pressed="true"] { background: var(--velvet); border-color: var(--brass); }
/* the colours are a tailor's sample book: cloth samples with pinked edges hang from a brass rail; the one she wears hangs lower, pinned */
.rows { gap: 8px 18px; padding: 10px 14px 8px; }
.row > span { display: flex; align-items: center; gap: 8px; padding: 0 0 5px; font-size: 11px; letter-spacing: 2px; color: var(--cream); }
.row > span::after { content: ""; flex: 1; height: 1px; background: rgba(201,162,90,.3); }
.sw { gap: 0; height: 38px; align-items: flex-start; border-top: 3px solid var(--brass); box-shadow: 0 -1px 0 #000; }
.sw button { position: relative; flex: 1 1 0; width: auto; min-width: 0; height: 28px; border: 0; border-right: 1px solid rgba(0,0,0,.5); border-radius: 0; box-shadow: inset 0 4px 0 rgba(0,0,0,.28);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 5px), 87.5% 100%, 75% calc(100% - 5px), 62.5% 100%, 50% calc(100% - 5px), 37.5% 100%, 25% calc(100% - 5px), 12.5% 100%, 0 calc(100% - 5px)); }
.sw button:active { transform: none; filter: brightness(.9); }
.sw button[aria-pressed="true"] { height: 36px; box-shadow: inset 0 4px 0 rgba(0,0,0,.28), inset 0 0 0 3px var(--brass); }
.sw button[aria-pressed="true"]::before { content: ""; position: absolute; left: 50%; top: 7px; width: 6px; height: 6px; margin-left: -3px; background: var(--brass); box-shadow: 0 0 0 1px #000; }
.sw button.orig::after { left: auto; right: 4px; top: 8px; margin: 0; width: 4px; height: 4px; }
.palExtra span { color: var(--cream); letter-spacing: 2px; }
.sw button.more { flex: 0 0 30px; height: 28px; clip-path: none; border: 0; background: none; color: var(--brass); font: 18px/26px var(--px); box-shadow: none; }
.sw button.more:active { color: var(--cream); }
.pal { padding: 14px 14px calc(14px + env(safe-area-inset-bottom, 0px)); }
.palHead { margin-bottom: 14px; gap: 10px; } .palHead b { display: flex; flex: 1; align-items: center; gap: 10px; font-size: 13px; letter-spacing: 3px; color: var(--cream); }
.palHead b::after { content: ""; flex: 1; height: 1px; background: rgba(201,162,90,.3); }
.sw.grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px 0; height: auto; border-top: 0; box-shadow: none; }
.sw.grid button { width: auto; height: 42px; border-top: 3px solid var(--brass); }
.sw.grid button[aria-pressed="true"] { height: 50px; margin-bottom: -8px; }
.sw.grid button[aria-pressed="true"]::before { top: 5px; }
.any { grid-column: 1 / -1; width: auto; height: 36px; margin-top: 8px; border: 2px solid var(--brass-d); background: rgba(0,0,0,.25); }
.any::after { content: var(--t-custom, "직접 고르기"); color: var(--cream); font: 12px var(--px); letter-spacing: 1px; text-shadow: none; }
.any:active { background: var(--velvet); border-color: var(--brass); }
</style>
<div id="app">
  <div class="room" id="room"></div>
  <div id="stage" aria-label="케바야를 입은 나. 끌면 돌아가요."></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"><span class="lbl" aria-hidden="true">나가기</span></button>
  <div class="curtain l"><img src="dress/curtain_l.webp?v=1" alt=""></div><div class="curtain r"><img src="dress/curtain_r.webp?v=1" alt=""></div>
  <p class="title">KEBAYA 피팅룸</p>
  <p class="wait" id="wait" hidden style="z-index:3">갈아입는 중…</p>
  <button class="wearOut" id="wearOut" type="button">입고 나가기</button>
  <button class="snap" id="snap" type="button" aria-label="사진 찍기"><img src="bridge/camera.png?v=3" alt=""></button>
  <div class="panel">
    <div class="styles" id="styles" role="group" aria-label="스타일"></div>
    <div class="tabs" role="tablist"><button type="button" role="tab" id="tCloth">옷</button><button type="button" role="tab" id="tLook">화장 · 헤어</button></div>
    <div class="rows" id="rows"></div>
    <div class="pal" id="pal" hidden></div>
  </div>
  <div class="photo" id="photo" hidden><figure><canvas id="shot"></canvas><figcaption>KEBAYA FITTING ROOM<small>SEP 2025 · 눌러서 닫기</small></figcaption></figure></div>
  <div class="flash" id="flash"></div>
</div>`;
const $ = (id) => root.getElementById(id);
$("wearOut").addEventListener("click", () => { window.sfx?.("select"); try { localStorage.setItem("dressWear", "1"); } catch (e) {} onExit(true); });      // this look goes out with her to Borobudur
$("back").addEventListener("click", () => { const b = $("back"); if (b.classList.contains("spin")) return; window.sfx?.("tap"); b.classList.add("spin");
  setTimeout(() => { b.classList.remove("spin"); onExit(); }, reduceMotion ? 0 : 420); });

/* ---------- three ---------- */
const stage = $("stage");
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.outputEncoding = T.sRGBEncoding; renderer.setClearColor(0, 0);
stage.appendChild(renderer.domElement);
const scene = new T.Scene();
scene.add(new T.HemisphereLight(0xfff6ea, 0x8a7a6a, 1.1));
const sun = new T.DirectionalLight(0xffffff, .8); sun.position.set(2, 4, 5); scene.add(sun);
const camera = new T.PerspectiveCamera(26, 1, .1, 50);
const spot = new T.Mesh(new T.CircleGeometry(.42, 28), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }));
spot.rotation.x = -Math.PI / 2; spot.scale.y = .55; spot.position.y = .003; scene.add(spot);
const holder = new T.Group(); scene.add(holder);
const clock = new T.Clock();
function layout() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  // her whole height between the title above and the panel below, measured on screen (on a phone the title sits below a tall safe area)
  const sr = stage.getBoundingClientRect(), tr = root.querySelector(".title").getBoundingClientRect(), pr = root.querySelector(".panel").getBoundingClientRect();
  const top = Math.min(.45, Math.max(0, tr.bottom - sr.top + 10) / h), bot = Math.min(.3, Math.max(0, sr.bottom - pr.top + 14) / h);
  const fit = 2.45 / Math.max(.3, 1 - top - bot), cy = 1.225 + (top - bot) / 2 * fit;
  const dist = (fit / 2) / Math.tan(T.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect / .42);
  camera.position.set(0, cy, dist); camera.lookAt(0, cy, 0); camera.updateProjectionMatrix();
  // the fitting room: the podium's top sits under her feet, wide enough to show its rim
  camera.updateMatrixWorld(true); const f = new T.Vector3(0, 0, 0).project(camera), fy = (1 - f.y) / 2 * h, hd = new T.Vector3(0, 2.45, 0).project(camera), tall = fy - (1 - hd.y) / 2 * h;
  const sz = Math.max(w * 1.12, tall * 1.5), room = $("room"); roomRect = { x: (w - sz) / 2, y: fy - sz * .685, sz };
  room.style.backgroundSize = `${sz}px ${sz}px`; room.style.backgroundPosition = `${roomRect.x}px ${roomRect.y}px`; room.style.setProperty("--fade", Math.max(40, roomRect.y + sz * .22) + "px");
}
let roomRect = null;
new ResizeObserver(layout).observe(stage); new ResizeObserver(layout).observe(root.querySelector(".panel"));

/* ---------- recolour shader: brightness kept, colour replaced (1) or the whole pattern hue-shifted (2) ---------- */
const DECL = `uniform float uMode; uniform vec3 uTint; uniform float uBase; uniform vec3 uShift; uniform float uHue; uniform vec3 uRef;
vec3 dz_hsv(vec3 c){ vec4 K=vec4(0.,-1./3.,2./3.,-1.); vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)); vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r)); float d=q.x-min(q.w,q.y); float e=1e-6; return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x); }
vec3 dz_rgb(vec3 c){ vec4 K=vec4(1.,2./3.,1./3.,3.); vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www); return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y); }
`;
const BODY = `
if (uMode > .5) { vec3 c = diffuseColor.rgb;
  if (uMode > 3.5) { float l = dot(c, vec3(.2126, .7152, .0722)); float w = 1. - smoothstep(.16, .4, distance(c, uRef));      // a printed or embroidered cloth: only its ground takes the new colour, the flowers stay as made
    diffuseColor.rgb = mix(c, min(uTint * (l / max(uBase, 1e-4)), vec3(1.)), w); }
  else if (uMode > 2.5) { diffuseColor.rgb = min(c * uTint / max(uRef, vec3(.02)), vec3(1.)); }      // a painted face: every pixel moves by skin → new skin, so the makeup edges blend with no halo
  else if (uMode < 1.5) { float l = dot(c, vec3(.2126, .7152, .0722)); diffuseColor.rgb = min(uTint * (l / max(uBase, 1e-4)), vec3(1.)); }
  else { vec3 h = dz_hsv(c); float w = 1. - smoothstep(uHue * 1.35, uHue * 2.2, h.z);      // only the ground colour moves; the lighter motif (gold leaf, cream flowers) stays
    h.x = fract(h.x + uShift.x * w); h.y = clamp(h.y * mix(1., uShift.y, w), 0., 1.); h.z = clamp(h.z * mix(1., uShift.z, w), 0., 1.); diffuseColor.rgb = dz_rgb(h); } }
`;
function rig(m, share) {
  if (m.userData.dz) return m.userData.dz;
  const u = m.userData.dz = share || { uMode: { value: 0 }, uTint: { value: new T.Color() }, uBase: { value: .5 }, uShift: { value: new T.Vector3(0, 1, 1) }, uHue: { value: 0 }, uRef: { value: new T.Color() } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", DECL + "void main() {").replace("#include <map_fragment>", "#include <map_fragment>" + BODY); };
  m.customProgramCacheKey = () => "dress3"; m.needsUpdate = true; return u;
}
/* the mean colour (linear) each material actually shows: read off its texture at its own UVs */
const texCache = new Map();
const lin = (c) => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
function texData(tex) {
  if (texCache.has(tex)) return texCache.get(tex);
  let d = null; try { const im = tex.image, w = Math.min(512, im.width), h = Math.min(512, im.height), c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); d = { w, h, px: x.getImageData(0, 0, w, h).data }; } catch (e) {}
  texCache.set(tex, d); return d;
}
const unq = (a, x) => (a.normalized && Math.abs(x) > 1.0001) ? x / (a.array instanceof Uint16Array ? 65535 : a.array instanceof Uint8Array ? 255 : a.array instanceof Int16Array ? 32767 : 1) : x;
function baseOf(mat, meshes) {
  const d = mat.map && texData(mat.map); if (!d) return mat.color.clone();
  const S3 = [];
  for (const m of meshes) { const uv = m.geometry.attributes.uv; if (!uv) continue; const step = Math.max(1, Math.floor(uv.count / 400));
    for (let i = 0; i < uv.count; i += step) { let u = unq(uv, uv.getX(i)), v = unq(uv, uv.getY(i)); u -= Math.floor(u); v -= Math.floor(v);
      const k = (Math.min(d.h - 1, Math.floor(v * d.h)) * d.w + Math.min(d.w - 1, Math.floor(u * d.w))) * 4; S3.push([lin(d.px[k] / 255), lin(d.px[k + 1] / 255), lin(d.px[k + 2] / 255)]); } }
  if (!S3.length) return mat.color.clone();
  const avg = (L) => new T.Color(L.reduce((s, c) => s + c[0], 0) / L.length, L.reduce((s, c) => s + c[1], 0) / L.length, L.reduce((s, c) => s + c[2], 0) / L.length).multiply(mat.color);
  const out = avg(S3), lm = lum(out);
  out.ground = avg(S3.filter(c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2] <= lm * 1.05).concat([[out.r, out.g, out.b]]));      // the darker ground of a patterned cloth, without its motif
  const bins = {}; for (const c of S3) { const k = (c[0] * 7.99 | 0) * 64 + (c[1] * 7.99 | 0) * 8 + (c[2] * 7.99 | 0); (bins[k] = bins[k] || []).push(c); }
  out.dom = avg(Object.values(bins).sort((a, b) => b.length - a.length)[0]);      // the colour most of the cloth is: its ground, whether the motif is lighter or darker
  return out;
}
/* the colour most of a painted texture shows (its skin), for masking */
function domOf(mat) {
  const d = mat.map && texData(mat.map); if (!d) return null; const H = {};
  for (let i = 0; i < d.px.length; i += 16) { if (d.px[i + 3] < 250) continue; const k = (d.px[i] >> 4) * 256 + (d.px[i + 1] >> 4) * 16 + (d.px[i + 2] >> 4); const b = H[k] = H[k] || [0, 0, 0, 0]; b[0] += d.px[i]; b[1] += d.px[i + 1]; b[2] += d.px[i + 2]; b[3]++; }
  let best = null; for (const k in H) if (!best || H[k][3] > best[3]) best = H[k];
  return new T.Color(lin(best[0] / best[3] / 255), lin(best[1] / best[3] / 255), lin(best[2] / best[3] / 255));
}
const lum = (c) => .2126 * c.r + .7152 * c.g + .0722 * c.b;
const hsvOf = (c) => { const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), d = mx - mn; let h = 0;
  if (d > 1e-6) h = mx === c.r ? ((c.g - c.b) / d) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4; return { h: ((h / 6) + 1) % 1, s: mx ? d / mx : 0, v: mx }; };
const linColor = (hex) => new T.Color(hex);      // three r147: Color(hex) is sRGB in, converted only with ColorManagement… do it by hand below
const toLin = (hex) => { const c = new T.Color(hex); return new T.Color(lin(c.r), lin(c.g), lin(c.b)); };

/* ---------- makeup decals: soft pads on the face, riding on her head bone ---------- */
let padTex = null;
function pad() {
  if (padTex) return padTex;
  const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 32, 4, 64, 32, 46); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.55, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.save(); x.scale(1, .62); x.fillStyle = g; x.fillRect(0, 0, 128, 104); x.restore();
  padTex = new T.CanvasTexture(c); padTex.encoding = T.sRGBEncoding; return padTex;
}
/* eye shadow: a soft patch around the eye with the eye itself cut out, so it never covers her eye */
let ringTex = null;
function ring(fw, fh, fy) {
  if (ringTex) return ringTex;
  const W = 128, H = 128, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const g = x.createRadialGradient(W / 2, H * .42, 6, W / 2, H * .42, W * .5); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.7, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "destination-out"; x.fillStyle = "#000";
  x.fillRect(W * (1 - fw) / 2, H * (1 - fh) / 2 + H * fy, W * fw, H * fh);
  ringTex = new T.CanvasTexture(c); ringTex.encoding = T.sRGBEncoding; return ringTex;
}
/* where things are on her face, measured off the model (world units, standing at the origin): every style shares this head */
const FACE = { z: .226, eye: { x: .14, y: 1.93, w: .075, h: .113 }, cheek: { x: .17, y: 1.848, w: .11, h: .056 } };
function makeFace(g, bones) {
  const head = bones.Head; if (!head) return null;
  const hq = head.getWorldQuaternion(new T.Quaternion()).invert(), hs = head.getWorldScale(new T.Vector3());
  const mk = (x, y, w, h, z, op, tex) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex || pad(), transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.position.copy(head.worldToLocal(new T.Vector3(x, y, z))); m.quaternion.copy(hq); m.scale.set(1 / hs.x, 1 / hs.y, 1 / hs.z); m.visible = false; m.renderOrder = 2; head.add(m); return m; };
  const shadow = [], E = FACE.eye;
  for (const sx of [-1, 1]) {
    const sw = E.w * 1.9, sh = E.h * 1.45, up = E.h * .2;      // the patch reaches past the eye mostly upward
    shadow.push(mk(sx * E.x, E.y + up, sw, sh, FACE.z + .001, .8, ring((E.w + .02) / sw, (E.h + .024) / sh, (up - .012) / sh)));      // the hole takes in her brow too
  }
  return { shadow };
}

/* a soft sky-and-sun picture for shiny metal to mirror (equirectangular, so any renderer can use it) */
let shineTex = null;
function shine() {
  if (shineTex) return shineTex;
  const W = 256, H = 128, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fff4d6"); g.addColorStop(.45, "#e0bf78"); g.addColorStop(.55, "#5e4020"); g.addColorStop(1, "#1e140a");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const [cx, cy, r] of [[64, 34, 22], [180, 28, 16], [120, 52, 10]]) { const s = x.createRadialGradient(cx, cy, 0, cx, cy, r); s.addColorStop(0, "rgba(255,255,255,1)"); s.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = s; x.fillRect(cx - r, cy - r, r * 2, r * 2); }
  shineTex = new T.CanvasTexture(c); shineTex.mapping = T.EquirectangularReflectionMapping; shineTex.encoding = T.sRGBEncoding; return shineTex;
}

/* ---------- one model per style ---------- */
const parseGlb = (buf) => new Promise((res) => new T.GLTFLoader().parse(buf, "", res, () => res(null)));
const getBuf = window.glbBuf || ((url) => fetch(url).then(r => r.json()).then(o => { const bin = atob(o.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return u8.buffer; }).catch(() => null));
const cache = {}, BLUSH_FILE = "dress/blush.json?v=5";
function loadStyle(id, fresh) {
  if (fresh) return build(id);
  return cache[id] || (cache[id] = build(id));
}
function build(id) {
  return (async () => {
    const st = STYLES[id], buf = await getBuf(st.file); if (!buf) return null;
    const g = await parseGlb(buf.slice(0)); if (!g) return null;
    const sc = g.scene || g.scenes[0]; sc.updateMatrixWorld(true);
    const bones = {}; sc.traverse(o => { if (o.isBone) bones[o.name.replace(/_\d+$/, "")] = bones[o.name.replace(/_\d+$/, "")] || o; });
    if (st.hide) { const off = []; sc.traverse(o => { if (o.isMesh && st.hide.test(o.name)) off.push(o); }); off.forEach(o => o.parent.remove(o)); }      // the head this style swaps out
    for (const ex of [].concat(st.extra || [], BLUSH_FILE)) {      // parts in their own file (the frangipani, a style's head, the blush layer): bind them to this body's bones
      const eb = await getBuf(ex), e = eb && await parseGlb(eb.slice(0));
      if (e) { const es = e.scene || e.scenes[0]; es.updateMatrixWorld(true); const sk = [], rigid = []; es.traverse(o => { if (o.isSkinnedMesh) sk.push(o); else if (o.isMesh) rigid.push(o); });
        if (bones.Head) for (const o of rigid) { sc.add(o); bones.Head.attach(o); }      // a part made without a skin (the pusung tagel hair, crown, earrings) rides on her head bone
        for (const sm of sk) { const bs = sm.skeleton.bones.map(b => bones[b.name.replace(/_\d+$/, "")]); if (bs.some(x => !x)) continue;
          sc.attach(sm); sm.updateMatrixWorld(true); const skel = new T.Skeleton(bs); skel.calculateInverses(); sm.bind(skel, sm.matrixWorld); } } }
    if (st.mirror) { const src = []; sc.traverse(o => { if (o.isSkinnedMesh && st.mirror.test(o.name)) src.push(o); });      // the same piece on the other side of her head
      for (const o of src) { const g2 = o.geometry.clone(); g2.scale(-1, 1, 1);
        if (g2.index) { const a = g2.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } }
        const m = new T.SkinnedMesh(g2, o.material); m.name = o.name + "_mirror"; m.frustumCulled = false; o.parent.add(m); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.updateMatrixWorld(true); m.bind(o.skeleton, o.bindMatrix); } }
    const byMat = {}; sc.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; for (const m of [].concat(o.material)) { const b = byMat[m.name] = byMat[m.name] || { mat: m, meshes: [], twins: new Set() }; if (m !== b.mat) b.twins.add(m); else b.meshes.push(o); } });
    for (const k in byMat) if (/^Bali crown \| polished/.test(k)) { const m = byMat[k].mat; m.metalness = 1; m.roughness = .2; m.color.setRGB(1, .7, .16); m.envMap = shine(); m.envMapIntensity = 2; m.needsUpdate = true; }      // the crown and earrings: polished gold that catches the light
    for (const k in byMat) if (/^Bali \| sash/.test(k) || k === "trim") { const m = byMat[k].mat; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; }      // the sash always wins over the top it lies on
    const info = {};      // material name → { mat, base (linear), u }
    for (const k in byMat) { const { mat, meshes } = byMat[k]; info[k] = { mat, base: baseOf(mat, meshes), u: rig(mat) }; byMat[k].twins.forEach(m => rig(m, info[k].u)); }      // a same-named material in an added part (the Jawa head's skin) moves with it
    for (const k in info) if (/baked|reference makeup/i.test(k)) { const r = domOf(info[k].mat); if (r) { info[k].base = r; info[k].masked = true; } }
    if (info["Blush | baked wide"]) info["Blush | baked wide"].base = new T.Color(.9003, .4518, .2002);      // the Encim skin under the painted cheeks (its own texture is mostly see-through)
    for (const k in info) if (/baked|reference makeup/i.test(k)) LOOK[0].mats.includes(k) || LOOK[0].mats.push(k);      // the painted face follows the skin colour
    const face = st.baked ? null : makeFace(sc, bones);
    const blushNodes = []; sc.traverse(o => { if (o.isMesh && /^Encim_blush/.test(o.name)) { blushNodes.push(o); o.renderOrder = 2; o.visible = false;
      const out = (st.blushOut ?? .006) / new T.Vector3().setFromMatrixScale(o.bindMatrix).x;      // other heads sit a little proud of the Encim face it was made on: lift it clear
      if (out > 0) { const g2 = o.geometry = o.geometry.clone(), P = g2.attributes.position, N = g2.attributes.normal;
        for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) + N.getX(i) * out, P.getY(i) + N.getY(i) * out, P.getZ(i) + N.getZ(i) * out); P.needsUpdate = true; }
      const m = o.material; m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -4; } });
    const mixer = new T.AnimationMixer(sc), idle = g.animations.find(a => a.name === "Idle"); if (idle) mixer.clipAction(idle).play();
    return { scene: sc, info, face, mixer, blushNodes, flowerNodes: (() => { const out = []; if (st.flower) sc.traverse(o => { if (o.isMesh && (st.flower.hide.test(o.name) || st.flower.hide.test(o.parent && o.parent.name || ""))) out.push(o); }); return out; })() };
  })();
}

/* ---------- apply the saved choices to a loaded model ---------- */
function paint(M, mats, mode, hex) {
  const list = mats.map(n => M.info[n]).filter(Boolean); if (!list.length) return;
  const b0 = list[0].base;
  for (const it of list) {
    const u = it.u;
    if (hex == null) { u.uMode.value = 0; continue; }
    const t = toLin(hex);
    if (it.masked) { u.uMode.value = 3; u.uTint.value.copy(t); u.uBase.value = Math.max(.02, lum(it.base)); u.uRef.value.copy(it.base); continue; }
    if (mode === 4) { const g = it.base.dom || it.base; u.uMode.value = 4; u.uTint.value.copy(t); u.uRef.value.copy(g); u.uBase.value = Math.max(.02, lum(g)); }
    else if (mode === 2) { const a = hsvOf(b0.ground || b0), z = hsvOf(t); u.uMode.value = 2; u.uHue.value = a.v; u.uShift.value.set(z.h - a.h, a.s > .05 ? Math.min(3, z.s / a.s) : 1, a.v > .01 ? Math.min(4, z.v / a.v) : 1); }
    else { u.uMode.value = 1; u.uTint.value.copy(t); u.uBase.value = Math.max(.02, lum(b0)); }
  }
}
const hexOf = (pal, v) => typeof v === "string" ? v : v >= 0 ? pal[v] : null;      // a choice is a palette index, or any colour she picked herself
function applyAll(M, id) {
  const st = STYLES[id], c = cloth(id);
  for (const p of st.parts) { const i = c[p.k] ?? p.def ?? -1; paint(M, p.mats, p.mode || 1, hexOf(p.pal, i)); }
  for (const p of LOOK) {
    const i = S.look[p.k] ?? -1;
    if (p.mats) paint(M, p.mats, 1, hexOf(p.pal, i));
    else if (p.decal && M.face) { for (const m of M.face[p.decal]) { m.visible = i >= 0; if (i >= 0) m.material.color.set(p.pal[i]); } }
    else if (p.blush) { const bi = c.blush ?? st.blush ?? -2; M.blushNodes.forEach(o => { o.visible = bi !== -2; });
      const bl = M.info["Blush | baked wide"], own = M.info[Object.keys(M.info).find(k => M.info[k].masked && !/^Blush/.test(k)) || "Skin | warm peach | tonal vertex shades"];
      if (bl && own && (S.look.skin ?? -1) < 0) { const u = bl.u; u.uMode.value = 3; u.uTint.value.copy(own.base); u.uRef.value.copy(bl.base); } }      // made on the Encim face: moved onto this face's own skin
    else if (p.flower && st.flower) { const fi = c.flower ?? -1, pal = st.flower.pal || p.pal;      // -2 = none, -1 = as made, n = colour
      M.flowerNodes.forEach(o => { o.visible = fi !== -2; }); paint(M, st.flower.mats, 1, hexOf(pal, fi)); }
  }
}

/* ---------- the panel ---------- */
/* six things to colour, two columns of three: clothes on the left, her own look on the right.
   Each shows a few suggested colours; + opens the whole palette (and any colour she likes). */
const REC = { top: [-1, 0, 3, 5], skirt: [-1, 2, 3, 4], shoe: [-1, 0, 11, 3], skin: [-1, 0, 2, 3], hair: [-1, 0, 2, 4], flower: [-1, 0, 2, 3] };
const srgbHex = (c) => "#" + new T.Color(Math.pow(c.r, 1 / 2.2), Math.pow(c.g, 1 / 2.2), Math.pow(c.b, 1 / 2.2)).getHexString();
let palOpen = null;
function cells() {
  const st = STYLES[S.style], M = models[S.style], c = cloth(S.style), out = [];
  const origBg = (mats, ground) => { const it = M && mats && M.info[mats.find(n => M.info[n])]; return it ? srgbHex(ground === 4 && it.base.dom || ground === 2 && it.base.ground || it.base) : "#ddd"; };
  for (const k of ["top", "skirt", "shoe"]) { const p = st.parts.find(x => x.k === k); if (!p) continue;
    out.push({ k, label: p.label, pal: p.pal, cur: c[k] ?? p.def ?? -1, set: (v) => { c[k] = v; }, origBg: origBg(p.mats, p.mode) }); }
  for (const k of ["skin", "hair"]) { const p = LOOK.find(x => x.k === k); out.push({ k, label: p.label, pal: p.pal, cur: S.look[k] ?? -1, set: (v) => { S.look[k] = v; }, origBg: origBg(p.mats) }); }
  if (st.flower) { const p = LOOK.find(x => x.flower); out.push({ k: "flower", label: "장식", pal: st.flower.pal || p.pal, cur: c.flower ?? -1, set: (v) => { c.flower = v; }, origBg: origBg(st.flower.mats), none: true }); }
  return out;
}
function chip(cell, v, big) {
  const b = document.createElement("button"); b.type = "button";
  if (v === -2) { b.className = "none"; b.setAttribute("aria-label", "없음"); }
  else if (v === -1) { b.className = "orig"; b.style.background = cell.origBg; b.setAttribute("aria-label", "원래 색"); }
  else { const hex = hexOf(cell.pal, v); b.style.background = hex; b.setAttribute("aria-label", hex); }
  b.setAttribute("aria-pressed", String(cell.cur === v));
  b.addEventListener("click", () => { window.sfx?.("tap"); cell.set(v); save(); refresh(); });
  return b;
}
function drawPanel() {
  const rows = $("rows"); rows.replaceChildren();
  const all = cells();
  for (const cell of all) {
    const r = document.createElement("div"); r.className = "row"; const s = document.createElement("span"); s.textContent = cell.label; r.append(s);
    const sw = document.createElement("div"); sw.className = "sw"; r.append(sw);
    const rec = (REC[cell.k] || [-1, 0, 1, 2]).filter(v => v < cell.pal.length).slice(0, 4);
    if (!rec.includes(cell.cur)) rec[rec.length - 1] = cell.cur;      // whatever she is wearing is always among them
    for (const v of rec) sw.append(chip(cell, v));
    const more = document.createElement("button"); more.type = "button"; more.className = "more"; more.textContent = "+"; more.setAttribute("aria-label", cell.label + " 팔레트 열기");
    more.addEventListener("click", () => { window.sfx?.("tap"); palOpen = cell.k; drawPanel(); }); sw.append(more);
    rows.append(r);
  }
  // the whole palette for one of them
  const pal = $("pal"), cell = all.find(x => x.k === palOpen); pal.hidden = !cell; if (!cell) { palOpen = null; return; }
  pal.replaceChildren();
  const head = document.createElement("div"); head.className = "palHead"; head.innerHTML = `<b>${cell.label}</b>`;
  const x = document.createElement("button"); x.type = "button"; x.className = "palX"; x.textContent = "완료"; x.addEventListener("click", () => { window.sfx?.("tap"); palOpen = null; drawPanel(); }); head.append(x); pal.append(head);
  const grid = document.createElement("div"); grid.className = "sw grid"; pal.append(grid);
  if (cell.none) grid.append(chip(cell, -2));
  grid.append(chip(cell, -1)); cell.pal.forEach((h, i) => grid.append(chip(cell, i)));
  if (typeof cell.cur === "string") grid.append(chip(cell, cell.cur));
  const any = document.createElement("label"); any.className = "any"; any.setAttribute("aria-label", "직접 고르기"); const inp = document.createElement("input"); inp.type = "color"; inp.value = typeof cell.cur === "string" ? cell.cur : (hexOf(cell.pal, cell.cur) || "#c8323c");
  inp.addEventListener("input", () => { cell.set(inp.value); cell.cur = inp.value; save(); if (cur) applyAll(cur, S.style); }); inp.addEventListener("change", () => refresh()); any.append(inp); grid.append(any);
  if (cell.k === "skin") {      // her cheeks go with her skin
    const st = STYLES[S.style], c = cloth(S.style), on = (c.blush ?? st.blush ?? -2) !== -2, bl = document.createElement("div"); bl.className = "palExtra"; bl.innerHTML = "<span>볼터치</span>";
    for (const [txt, v] of [["없음", -2], ["있음", -1]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = txt; b.setAttribute("aria-pressed", String(on === (v === -1)));
      b.addEventListener("click", () => { window.sfx?.("tap"); c.blush = v; save(); refresh(); }); bl.append(b); }
    pal.append(bl);
  }
}
function drawStyles() {
  const box = $("styles"); box.replaceChildren();
  for (const id of ORDER) { const b = document.createElement("button"); b.type = "button"; b.textContent = STYLES[id].name; b.setAttribute("aria-pressed", String(S.style === id));
    b.addEventListener("click", () => { if (S.style === id) return; window.sfx?.("select"); S.style = id; save(); drawStyles(); wear(id, true); }); box.append(b); }
}
$("tCloth").addEventListener("click", () => { tab = "cloth"; drawPanel(); });
$("tLook").addEventListener("click", () => { tab = "look"; drawPanel(); });
const models = {};
let cur = null, twirl = 0;
function refresh() { if (cur) { for (const p of LOOK) if (p.decal && (S.look[p.k] ?? -2) === -2) S.look[p.k] = -2; applyAll(cur, S.style); } drawPanel(); }
/* the curtain: it draws across, she changes behind it, it opens again */
const app = $("app");
const wait = (ms) => new Promise(r => setTimeout(r, reduceMotion ? 0 : ms));
let wearing = 0;
async function wear(id, spin) {
  const my = ++wearing, was = app.classList.contains("open");
  app.classList.remove("open"); if (was) window.sfx?.("tap");
  if (!models[id]) setTimeout(() => { if (my === wearing && !app.classList.contains("open")) $("wait").hidden = false; }, 900);      // only if it is taking a while
  const [M] = await Promise.all([loadStyle(id), was ? wait(800) : wait(0)]);
  if (my !== wearing) return;
  $("wait").hidden = true; drawPanel();
  if (!M || S.style !== id) { app.classList.add("open"); return; }
  models[id] = M; if (cur && cur.scene.parent) holder.remove(cur.scene); cur = M; holder.add(M.scene); layout();
  if (!(S.look.shadow >= -2)) S.look.shadow = -2;
  applyAll(M, id); drawPanel(); rotY = 0; vel = 0;
  await wait(was ? 250 : 450); if (my !== wearing) return;
  $("wait").hidden = true; app.classList.add("open"); window.sfx?.("select"); if (spin && !reduceMotion) setTimeout(() => { if (my === wearing) twirl = 1; }, 500);
}

/* ---------- turn her by dragging ---------- */
let rotY = 0, vel = 0, drag = null;
stage.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, r: rotY }; stage.setPointerCapture(e.pointerId); stage.style.cursor = "grabbing"; });
stage.addEventListener("pointermove", (e) => { if (!drag) return; const nr = drag.r + (e.clientX - drag.x) * .012; vel = nr - rotY; rotY = nr; });
const endDrag = () => { drag = null; stage.style.cursor = ""; };
stage.addEventListener("pointerup", endDrag); stage.addEventListener("pointercancel", endDrag);

/* ---------- photo ---------- */
const bgImg = new Image(); bgImg.src = "dress/room.jpg?v=1";
$("snap").addEventListener("click", () => {
  window.sfx?.("snap");
  const app = $("app"), W = app.clientWidth, Hh = app.clientHeight, sw = stage.clientWidth, sh = stage.clientHeight, side = Math.min(sw, sh), sx = (sw - side) / 2, sy = (sh - side) / 2;
  const c = $("shot"), pr = 2, x = c.getContext("2d"); c.width = c.height = Math.round(side * pr); x.setTransform(pr, 0, 0, pr, -sx * pr, -sy * pr);
  x.fillStyle = "#22150d"; x.fillRect(0, 0, W, Hh);
  if (bgImg.complete && bgImg.naturalWidth && roomRect) x.drawImage(bgImg, roomRect.x, roomRect.y, roomRect.sz, roomRect.sz);
  renderer.render(scene, camera); x.drawImage(renderer.domElement, 0, 0, sw, sh);
  $("flash").classList.add("on"); requestAnimationFrame(() => requestAnimationFrame(() => $("flash").classList.remove("on")));
  $("photo").hidden = false;
  const t = document.createElement("canvas"), n = 420; t.width = t.height = n; t.getContext("2d").drawImage(c, 0, 0, n, n);      // a small copy goes into the treasure chest
  host.dispatchEvent(new CustomEvent("snap", { detail: t.toDataURL("image/jpeg", .82) }));
});
$("photo").addEventListener("click", () => { $("photo").hidden = true; });

/* ---------- loop ---------- */
let shown = false, raf = 0;
function frame() {
  raf = shown ? requestAnimationFrame(frame) : 0;
  const dt = Math.min(.05, clock.getDelta());
  if (cur) cur.mixer.update(dt);
  if (!drag) { rotY += vel; vel *= .92; if (Math.abs(vel) < 1e-4) { vel = 0; rotY += (Math.round(rotY / (Math.PI * 2)) * Math.PI * 2 - rotY) * .04; } }      // she eases back to face you
  if (twirl > 0) { twirl = Math.max(0, twirl - dt / .7); }
  holder.rotation.y = rotY + (1 - Math.pow(1 - twirl, 3)) * Math.PI * 2 * (twirl > 0 ? 1 : 0);
  renderer.render(scene, camera);
}
drawStyles(); drawPanel();
return {
  warm() { return loadStyle(S.style); },
  async look() { const M = await loadStyle(S.style, true); if (!M) return null; applyAll(M, S.style); M.mixer.stopAllAction(); return M.scene; },      // a fresh copy of her as dressed now, for the scene outside
  show() { host.hidden = false; layout(); app.classList.remove("open"); if (!cur) wear(S.style); else { applyAll(cur, S.style); setTimeout(() => app.classList.add("open"), reduceMotion ? 0 : 350); } shown = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame); },
  hide() { shown = false; $("photo").hidden = true; },
  _debug: { get cur() { return cur; }, S, STYLES, models, setRot(a) { rotY = a; vel = 0; drag = { x: 0, r: a }; } }
};
};
