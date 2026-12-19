/* 무에타이 리듬 — Phuket. Notes scroll in on a muay thai drum-and-ching beat; tap them on the beat and she throws the move they spell:
   A 잽 · B 크로스 · A B 원투 · A‿A 훅 · B B B 엘보 · C 앞차기 · C‿C 돌려차기 · D 니킥 · E 막기 (when he comes in).
   Miss a note and he answers with a punch or a kick and she goes down; three downs is a K.O. Put him down and she takes his belt.
   Her: her own muay thai model (a fresh copy from the app). Him: the champion, with three faces (calm, fierce, strained). */
window.startFight = function (host, onExit, getGirl) {
"use strict";
const T = THREE;
const root = host.attachShadow({ mode: "open" });
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* pixel sprites, drawn on a 12 by 12 grid like the rest of the gym: # is the body, o its shading */
const pix = (rows) => { let r = ""; rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = row[x]; if (c === ".") continue; let w = 1; while (row[x + w] === c) w++;
  r += `<rect x="${x}" y="${y}" width="${w}" height="1"${c === "o" ? ' fill-opacity=".45"' : ""}/>`; x += w - 1; } });
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${r}</svg>`; };
const ICON = {
  h: pix(["...######...", "..########..", ".##########.", ".##########.", "############", "##o#########", "##o#########", "##oo########", ".###ooo####.", "..########..", "..oooooooo..", "..########.."]),
  f: pix(["..####......", "..####......", "..oooo......", "..####......", "..oooo......", "..####......", "..#####.....", "..#######...", "..#########.", "..##########", "..##########", ".ooooooooooo"]),
  e: pix([".##########.", "############", "#####oo#####", "#####oo#####", "##oooooooo##", "##oooooooo##", "#####oo#####", ".####oo####.", ".####oo####.", "..########..", "...######...", ".....##....."]) };
root.innerHTML = `<style>
:host { --paper: #fbf8f1; --ink: #2b241e; --ink-soft: #74695d; --lift: 0 6px 20px rgba(20,12,6,.25); --accent: #e3a535;
  --hand: #e0604f; --foot: #3b6fd1; --red: #d8323c; --blue: #2f55b8; --px: "Galmuri11", "Apple SD Gothic Neo", sans-serif; --panel: 176px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
[hidden] { display: none !important; }
#app { position: absolute; inset: 0; overflow: hidden; font-family: var(--px); color: var(--ink); background: #1a1210 url("bg/phuketmuaythai.jpg") center top / cover no-repeat; -webkit-tap-highlight-color: transparent; }
#stage { position: absolute; left: 0; right: 0; top: 0; bottom: var(--panel); }
#stage canvas { display: block; width: 100%; height: 100%; }
.back { position: absolute; z-index: 4; left: 12px; top: 10px; width: 44px; height: 44px; padding: 4px; border: 0; cursor: pointer;
  background: url("ui/globe_spin.png?v=1") 0 0 / 576px 36px no-repeat content-box; background-origin: content-box; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
.back .lbl { position: absolute; left: 50%; top: 100%; transform: translateX(-50%); margin-top: -2px; font: 11px var(--px, "Galmuri11", "Apple SD Gothic Neo", sans-serif); line-height: 1.3; white-space: nowrap; color: #fff; text-shadow: 0 1px 0 #000, 1px 0 0 #000, -1px 0 0 #000, 0 -1px 0 #000; pointer-events: none; }      /* the earth is the way out, and says so */
.back.spin { animation: gSpin .8s steps(16) 1; }
.back { background: none !important; width: auto !important; min-width: 44px; padding: 0 4px !important; display: grid !important; place-items: center; animation: none !important; } .back .lbl { position: static; transform: none; margin: 0; font-size: 14px !important; }      /* the way out is the word alone, no earth */
@keyframes gSpin { to { background-position: -576px 0; } }
.hud { position: absolute; z-index: 3; left: 64px; right: 12px; top: 14px; display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; }
.hearts { height: 26px; display: flex; gap: 3px; align-items: center; padding: 0 6px; background: rgba(251,248,241,.9); border: 1.5px solid rgba(40,40,40,.8); box-shadow: 0 3px 0 rgba(0,0,0,.35); font-size: 15px; color: var(--red); position: relative; }
.hearts i { font-style: normal; } .hearts i.off { color: rgba(0,0,0,.18); }
.hp { position: relative; height: 26px; background: rgba(251,248,241,.9); border: 1.5px solid rgba(40,40,40,.8); padding: 3px; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.hp i { display: block; height: 100%; background: var(--blue); margin-left: auto; transition: width .3s cubic-bezier(.22,1,.36,1); }
.hud b { position: absolute; top: -17px; font-size: 10px; font-weight: 400; color: #fff; text-shadow: 0 1px 0 #000; }
.hearts b { left: 0; } .hp b { right: 0; }
@keyframes bump { 0% { transform: scale(1.5); } }
.combo.bump { animation: bump .18s ease-out; }
.combo { min-width: 44px; padding: 4px 6px 3px; text-align: center; font-size: 12px; background: var(--ink); color: var(--paper); box-shadow: 0 3px 0 rgba(0,0,0,.35); }
/* the note lane */
.lane { position: absolute; z-index: 3; left: 0; right: 0; top: 56px; bottom: var(--panel); overflow: hidden; pointer-events: none; }
.lane .col { position: absolute; top: 0; bottom: 0; width: 56px; background: linear-gradient(rgba(251,248,241,0), rgba(251,248,241,.28) 50%, rgba(251,248,241,.6)); } .lane .col.l { left: 10px; } .lane .col.r { right: 10px; }

.lane .ring { position: absolute; left: 38px; bottom: 34px; width: 44px; height: 44px; margin: 0 0 -22px -22px; background: rgba(251,248,241,.9); border: 3px solid var(--ink); border-radius: 50%; box-sizing: border-box; }
.lane .ring.f { left: auto; right: 38px; margin: 0 -22px -22px 0; }
.lane .ring { scale: var(--bop, 1); transition: box-shadow .25s, background .25s; }
.lane .ring.flash { transition: none; box-shadow: 0 0 0 9px rgba(255,211,77,.5), 0 0 26px #ffd34d; background: #ffd34d !important; }
.tname { position: absolute; left: 0; top: 0; transform: translateX(-50%); padding: 3px 10px 2px; background: rgba(43,36,30,.82); color: #ffe27a; font-size: 14px; white-space: nowrap; letter-spacing: 1px; transition: opacity .15s; }
.fvbar { position: absolute; z-index: 3; left: 64px; right: 12px; top: 44px; height: 7px; background: rgba(20,12,6,.55); border: 1px solid rgba(0,0,0,.6); } .fvbar i { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #ffb300, #ffe27a); transition: width .15s; }
#app.fever .fvbar i { background: linear-gradient(90deg, #ff5a36, #ffd34d, #ff5a36); background-size: 200% 100%; animation: fvRun .6s linear infinite; }
@keyframes fvRun { to { background-position: -200% 0; } }
#app.fever::after { content: ""; position: absolute; inset: 0; z-index: 2; pointer-events: none; box-shadow: inset 0 0 50px 10px rgba(255,170,30,.4); animation: fvGlow .42s ease-in-out infinite alternate; }
@keyframes fvGlow { to { box-shadow: inset 0 0 70px 18px rgba(255,90,40,.45); } }
#app.fever .lane .col { background: linear-gradient(rgba(255,211,77,0), rgba(255,211,77,.35) 50%, rgba(255,190,60,.7)); }
.shout { position: absolute; z-index: 4; left: 50%; top: 30%; transform: translate(-50%, -50%); font-size: 44px; color: #ffe27a; white-space: nowrap; pointer-events: none; text-shadow: 0 4px 0 #7a2b00, 0 0 18px rgba(255,120,20,.8); animation: shout .95s cubic-bezier(.22,1,.36,1) forwards; }
@keyframes shout { 0% { scale: .3; opacity: 0; rotate: -8deg; } 18% { scale: 1.25; opacity: 1; rotate: 3deg; } 32% { scale: 1; rotate: -2deg; } 80% { opacity: 1; } 100% { opacity: 0; scale: 1.1; } }
.lane .ring.flash { background: rgba(227,165,53,.45); }
.note { position: absolute; left: 0; top: 0; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.4);
  border: 2px solid rgba(0,0,0,.55); box-sizing: border-box; will-change: transform; }
.note.h { background: var(--hand); } .note.f { background: var(--foot); } .note.e { height: 22px; margin: -11px 0 0 0; border-radius: 11px; background: rgba(43,36,30,.82); color: var(--paper); font-size: 11px; letter-spacing: 3px; grid-auto-flow: column; gap: 6px; justify-content: center; } .note.e svg { width: 14px; height: 14px; }
.note.hit { animation: nHit .25s ease-out forwards; } .note.miss { opacity: .25; filter: grayscale(1); }
@keyframes nHit { to { scale: 1.6; opacity: 0; } }
.bar { display: none; position: absolute; top: 6px; bottom: 6px; width: 1px; background: rgba(43,36,30,.25); }
.tie { position: absolute; left: 0; top: 0; width: 4px; margin-left: -2px; background: rgba(251,248,241,.75); border-radius: 2px; }
.judge { position: absolute; z-index: 3; left: 50%; transform: translateX(-50%); top: 62px; font-size: 20px; color: #fff; text-shadow: 0 1px 0 #000, 0 0 4px rgba(0,0,0,.6); pointer-events: none; }
.judge.p { color: #ffe27a; } .judge.g { color: #bfe8ff; } .judge.m { color: #ff8a80; }
.move { position: absolute; z-index: 3; left: 50%; top: 90px; transform: translateX(-50%); font-size: 30px; color: #fff; white-space: nowrap; pointer-events: none;
  text-shadow: 0 3px 0 #000, 0 0 10px rgba(0,0,0,.5); letter-spacing: 1px; }
.move.on { animation: mv .9s cubic-bezier(.22,1,.36,1) forwards; }
.move.bad { color: #ff8a80; }
@keyframes mv { 0% { transform: translateX(-50%) scale(.5); opacity: 0; } 15% { transform: translateX(-50%) scale(1.15); opacity: 1; } 30% { transform: translateX(-50%) scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(-14px); } }
.count { position: absolute; z-index: 3; left: 50%; top: 42%; transform: translate(-50%, -50%); font-size: 46px; color: #fff; text-shadow: 0 4px 0 #000; pointer-events: none; }
.spark { position: absolute; z-index: 3; width: 70px; height: 70px; margin: -35px 0 0 -35px; pointer-events: none;
  background: radial-gradient(circle, #fff 0 14%, #ffe27a 15% 26%, transparent 27%), conic-gradient(from 0deg, #ffd34d 0 4%, transparent 4% 12%, #fff 12% 15%, transparent 15% 25%, #ffd34d 25% 29%, transparent 29% 37%, #fff 37% 40%, transparent 40% 50%, #ffd34d 50% 54%, transparent 54% 62%, #fff 62% 65%, transparent 65% 75%, #ffd34d 75% 79%, transparent 79% 87%, #fff 87% 90%, transparent 90%);
  -webkit-mask: radial-gradient(circle, #000 0 48%, transparent 50%); mask: radial-gradient(circle, #000 0 48%, transparent 50%); animation: sp .38s ease-out forwards; }
.spark.blk { filter: hue-rotate(170deg) saturate(.6); }
@keyframes sp { 0% { transform: scale(.3) rotate(0); opacity: 1; } 60% { opacity: 1; } 100% { transform: scale(1.35) rotate(25deg); opacity: 0; } }
.fx { position: absolute; z-index: 3; pointer-events: none; font-size: 18px; color: #fff; text-shadow: 0 2px 0 #000, 0 0 6px rgba(0,0,0,.5); white-space: nowrap; transform: translate(-50%, -50%); animation: rise .8s ease-out forwards; }
.fx.good { color: #ffe27a; } .fx.bad { color: #ff8a80; }
@keyframes rise { to { transform: translate(-50%, -150%); opacity: 0; } }
/* pads: A B / C D, with E (guard) to the right */
.panel { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; height: var(--panel); background: var(--paper); border-radius: 14px 14px 0 0; box-shadow: 0 -4px 18px rgba(20,12,6,.22);
  padding: 12px 12px calc(12px + env(safe-area-inset-bottom, 0px)); display: grid; grid-template-columns: 1fr .8fr 1fr; grid-template-rows: 1fr 1fr; gap: 8px; }
.panel button svg { width: 34px; height: 34px; display: block; pointer-events: none; } .panel button.r svg, .note.r svg { transform: scaleX(-1); }
.panel button[data-k=A] { grid-column: 1; grid-row: 1; } .panel button[data-k=C] { grid-column: 1; grid-row: 2; } .panel button[data-k=B] { grid-column: 3; grid-row: 1; } .panel button[data-k=D] { grid-column: 3; grid-row: 2; }
.panel button[data-k] { border-radius: 14px; grid-auto-flow: column; gap: 6px; }
.note svg { width: 20px; height: 20px; display: block; position: relative; } .note u { position: absolute; right: -4px; bottom: -5px; min-width: 15px; height: 15px; border-radius: 8px; background: #fff; color: var(--ink); font-size: 9px; line-height: 15px; text-align: center; text-decoration: none; text-shadow: none; border: 1px solid rgba(0,0,0,.5); }
.note.hold u { right: auto; left: 22px; }
.panel button { position: relative; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: #fff; color: var(--ink); font: 22px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.3); touch-action: manipulation; display: grid; place-items: center; align-content: center; gap: 2px; }
.panel button small { font-size: 11px; color: var(--ink-soft); }
.panel button[data-k=A], .panel button[data-k=B] { color: var(--hand); } .panel button[data-k=C], .panel button[data-k=D] { color: var(--foot); }
.panel button[data-k=E] { grid-column: 2; grid-row: 1 / 3; grid-auto-flow: row !important; background: var(--ink); color: var(--paper); } .panel button[data-k=E] small { color: rgba(251,248,241,.7); }
.panel button { transition: transform .05s, box-shadow .05s, background .12s; overflow: hidden; }
.panel button.down { transform: translateY(4px) scale(.96); box-shadow: 0 0 0 rgba(0,0,0,.3); }
.panel button[data-k=A].down, .panel button[data-k=B].down { background: #ffd9d0; } .panel button[data-k=C].down, .panel button[data-k=D].down { background: #d6e2ff; } .panel button[data-k=E].down { background: #574a3f; }
.panel button.good { animation: good .28s ease-out; }
@keyframes good { 0% { box-shadow: inset 0 0 0 4px #ffd34d, 0 0 0 rgba(0,0,0,.3); } 100% { box-shadow: inset 0 0 0 0 #ffd34d, 0 3px 0 rgba(0,0,0,.3); } }
.panel button i.rip { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; background: rgba(255,255,255,.75); pointer-events: none; animation: rip .35s ease-out forwards; }
.panel button[data-k=E] i.rip { background: rgba(255,255,255,.35); }
@keyframes rip { to { transform: scale(9); opacity: 0; } }
.note.hold { border-radius: 20px; align-items: end; padding-bottom: 8px; }
.note.hold b { position: absolute; inset: 0; border-radius: 18px; background: rgba(255,255,255,.28); }
.note.holding { box-shadow: 0 0 0 3px #ffd34d, 0 0 14px #ffd34d; }
.card { position: absolute; z-index: 5; inset: 0; display: grid; place-items: center; background: rgba(8,10,20,.55); padding: 16px; }
.card > div { width: min(88%, 330px); background: var(--paper); padding: 16px 16px 14px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,.5); border: 1.5px solid rgba(40,40,40,.8); }
.card h2 { margin: 0 0 8px; font-size: 20px; font-weight: 400; }
.card p { margin: 0 0 6px; font-size: 12px; line-height: 1.6; color: var(--ink-soft); }
.card p b { color: var(--ink); font-weight: 400; }
.keys { display: grid; grid-template-columns: auto 1fr auto 1fr; gap: 3px 8px; margin: 8px 0 10px; font-size: 12px; text-align: left; align-items: center; }
.keys span { color: var(--ink-soft); }
.k { display: inline-block; min-width: 16px; padding: 1px 3px; text-align: center; color: #fff; font-size: 11px; margin-right: 1px; border-radius: 50%; }
.k.h { background: var(--hand); } .k.f { background: var(--foot); } .k.e { background: var(--ink); }
.card .row { display: flex; gap: 8px; justify-content: center; margin-top: 10px; }
.card button { min-width: 96px; height: 38px; border: 1.5px solid rgba(40,40,40,.8); border-radius: 0; background: var(--ink); color: var(--paper); font: 13px var(--px); cursor: pointer; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.card button.alt { background: #fff; color: var(--ink); }
#belt { place-items: end center; background: linear-gradient(transparent 55%, rgba(8,10,20,.5)); padding-bottom: 10px; }
#belt > div { padding: 12px 14px 12px; }
#belt svg { width: 150px; height: 61px; margin-bottom: 4px; }
.card svg { display: block; margin: 0 auto 8px; animation: shine 1.6s ease-in-out infinite alternate; }
@keyframes shine { to { filter: drop-shadow(0 0 10px rgba(255,214,90,.9)); } }
.wait { position: absolute; z-index: 4; left: 50%; top: 42%; transform: translateX(-50%); padding: 6px 12px 5px; background: var(--paper); font-size: 12px; box-shadow: var(--lift); }
.flash { position: absolute; inset: 0; z-index: 2; background: #fff; opacity: 0; pointer-events: none; }
.flash.on { animation: fl .25s ease-out; } .flash.red { background: #ff3b30; }
@keyframes fl { from { opacity: .5; } }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .fx, .flash.on, .back.spin, .move.on, .note.hit { animation: none; } }

/* ---------- one look: ring-side arcade. ink, paper, red corner, blue corner, gold. hard edges, no blur ---------- */
:host { --ink: #1d1613; --paper: #f6ecd6; --hand: #d8323c; --foot: #2f55b8; --red: #d8323c; --blue: #2f55b8; --gold: #f2b632; --panel: 168px;
  --edge: 0 2px 0 #000, 2px 0 0 #000, -2px 0 0 #000, 0 -2px 0 #000; }
.hearts, .hp, .combo { background: var(--ink); border: 2px solid #000; box-shadow: none; height: 26px; box-sizing: border-box; }
.hearts { color: var(--red); font-size: 14px; } .hearts i.off { color: rgba(246,236,214,.16); }
.combo { color: var(--paper); font-size: 14px; line-height: 22px; padding: 0 6px; }
.hp { padding: 3px; } .hud b { color: var(--paper); text-shadow: var(--edge); font-size: 11px; top: -15px; }
.fvbar { height: 6px; top: 42px; background: #000; border: 0; } .fvbar i { background: var(--gold); }
#app.fever .fvbar i { background: repeating-linear-gradient(90deg, var(--gold) 0 8px, #fff 8px 16px); background-size: 16px 100%; animation: fvStripe .3s linear infinite; }
@keyframes fvStripe { to { background-position: -16px 0; } }
#app.fever::after { box-shadow: inset 0 0 0 5px var(--gold); animation: fvHard .42s steps(1) infinite; }
@keyframes fvHard { 50% { box-shadow: inset 0 0 0 5px var(--red); } }
.lane .col { width: 56px; box-sizing: border-box; background: rgba(20,12,6,.42); border: solid rgba(0,0,0,.55); border-width: 0 2px; }
#app.fever .lane .col { background: rgba(242,182,50,.38); }
.lane .ring { width: 46px; height: 46px; margin: 0 0 -23px -23px; border-radius: 8px; background: rgba(20,12,6,.35); border: 3px solid var(--paper); box-shadow: 0 0 0 2px #000, inset 0 0 0 2px #000; }
.lane .ring.f { margin: 0 -23px -23px 0; }
.lane .ring.flash { background: var(--gold) !important; box-shadow: 0 0 0 2px #000, 0 0 0 7px var(--gold); }
.note { border-radius: 8px; border: 2px solid #000; box-shadow: inset 0 -4px 0 rgba(0,0,0,.28); text-shadow: none; }
.note svg { width: 24px; height: 24px; }
.note.e { border-radius: 4px; background: var(--gold); color: var(--ink); border: 2px solid #000; font-size: 11px; } .note.e svg { width: 14px; height: 14px; }
.note.hold { border-radius: 8px; } .note.hold b { border-radius: 6px; } .note.holding { box-shadow: 0 0 0 3px var(--gold), 0 0 0 5px #000; }
.note.miss { opacity: .3; }
.tie { background: rgba(246,236,214,.85); }
.tname { background: var(--ink); border: 2px solid var(--gold); color: var(--gold); font-size: 11px; padding: 3px 8px 2px; }
.judge { font-size: 14px; top: 60px; text-shadow: var(--edge); } .judge.p { color: var(--gold); } .judge.g { color: var(--paper); } .judge.m { color: #ff8a80; }
.move { font-size: 28px; top: 80px; text-shadow: var(--edge), 0 5px 0 #000; letter-spacing: 0; }
.count { font-size: 44px; text-shadow: var(--edge), 0 6px 0 #000; }
.fx { font-size: 14px; text-shadow: var(--edge); } .fx.good { color: var(--gold); }
.shout { color: var(--gold); text-shadow: var(--edge), 0 6px 0 #000; }
.flash.on { animation: fl2 .2s ease-out; } @keyframes fl2 { from { opacity: .28; } }
.wait { background: var(--ink); color: var(--paper); border: 2px solid #000; box-shadow: none; }
.card { background: rgba(10,6,4,.6); } .card > div { background: var(--paper); border: 2px solid #000; box-shadow: 0 6px 0 #000; }
.card h2 { font-size: 28px; } .card p { font-size: 11px; } .card button { font-size: 14px; border: 2px solid #000; box-shadow: 0 4px 0 #000; } .card button:active { transform: translateY(3px); box-shadow: 0 1px 0 #000; }
/* pads: chunky keys the colour of their notes */
.panel { background: var(--ink); border-radius: 0; border-top: 3px solid var(--gold); box-shadow: none; padding: 10px 10px calc(12px + env(safe-area-inset-bottom, 0px)); gap: 8px; grid-template-columns: 1fr .7fr 1fr; }
.panel button[data-k] { grid-auto-flow: row !important; gap: 1px; border: 2px solid #000; border-radius: 8px; color: #fff; font-size: 11px; box-shadow: inset 0 -7px 0 rgba(0,0,0,.3), inset 0 2px 0 rgba(255,255,255,.25); padding-bottom: 6px; transition: transform .04s; }
.panel button[data-k=A], .panel button[data-k=B] { background: var(--hand); color: #fff; } .panel button[data-k=C], .panel button[data-k=D] { background: var(--foot); color: #fff; }
.panel button[data-k=E] { background: var(--gold); color: var(--ink); }
.panel button svg { width: 38px; height: 38px; order: 0; } .panel button small { order: 1; font-size: 11px; color: rgba(255,255,255,.9); } .panel button[data-k=E] small { color: var(--ink); }
.panel button[data-k].down { transform: translateY(5px); box-shadow: inset 0 -2px 0 rgba(0,0,0,.3), inset 0 2px 0 rgba(255,255,255,.25); padding-bottom: 1px; }
.panel button[data-k=A].down, .panel button[data-k=B].down { background: #f0535c; } .panel button[data-k=C].down, .panel button[data-k=D].down { background: #4a73de; } .panel button[data-k=E].down { background: #ffd363; }
.panel button.good { animation: good2 .22s steps(2); } @keyframes good2 { 0% { outline: 4px solid #fff; outline-offset: -4px; } 100% { outline: 0 solid #fff; } }
.panel button i.rip { background: rgba(255,255,255,.5); }

/* keys: stepped pixel corners, the sprite large and alone */
.panel { --step: polygon(0 6px, 3px 6px, 3px 3px, 6px 3px, 6px 0, calc(100% - 6px) 0, calc(100% - 6px) 3px, calc(100% - 3px) 3px, calc(100% - 3px) 6px, 100% 6px, 100% calc(100% - 6px), calc(100% - 3px) calc(100% - 6px), calc(100% - 3px) calc(100% - 3px), calc(100% - 6px) calc(100% - 3px), calc(100% - 6px) 100%, 6px 100%, 6px calc(100% - 3px), 3px calc(100% - 3px), 3px calc(100% - 6px), 0 calc(100% - 6px));
  background: #000 repeating-linear-gradient(135deg, #1d1613 0 6px, #241b17 6px 12px); }
.panel button[data-k] { border: 0; border-radius: 0; clip-path: var(--step); padding: 0 0 8px; box-shadow: inset 0 -9px 0 rgba(0,0,0,.32), inset 0 3px 0 rgba(255,255,255,.3), inset 3px 0 0 rgba(255,255,255,.12), inset -3px 0 0 rgba(0,0,0,.18); }
.panel button[data-k] svg { width: 48px; height: 48px; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.35)); }
.panel button[data-k=E] svg { width: 44px; height: 44px; filter: drop-shadow(3px 3px 0 rgba(0,0,0,.2)); }
.panel button[data-k].down { transform: translateY(4px); padding-bottom: 0; box-shadow: inset 0 -3px 0 rgba(0,0,0,.32), inset 0 3px 0 rgba(0,0,0,.25); }
.panel button.good { animation: good3 .2s steps(2); } @keyframes good3 { 0% { filter: brightness(1.8); } 100% { filter: none; } }
.note { border-radius: 0; clip-path: polygon(0 4px, 4px 4px, 4px 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px)); border: 0; box-shadow: inset 0 -5px 0 rgba(0,0,0,.3), inset 0 3px 0 rgba(255,255,255,.3); }
.note svg { width: 26px; height: 26px; } .note.e { clip-path: none; border: 2px solid #000; box-shadow: inset 0 -3px 0 rgba(0,0,0,.2); }
.note.hold, .note.hold b { border-radius: 0; } .note.holding { box-shadow: inset 0 0 0 4px var(--gold); }
.lane .ring { border-radius: 0; }

/* what is coming: the technique's name and its keys, in one fixed place */
.next { position: absolute; z-index: 3; left: 50%; top: 56px; transform: translateX(-50%); display: flex; align-items: center; gap: 4px; height: 28px; padding: 0 8px; background: var(--ink); border: 2px solid #000; box-shadow: 0 3px 0 rgba(0,0,0,.5); white-space: nowrap; }
.next b { font-weight: 400; font-size: 14px; color: var(--paper); margin-right: 4px; }
.next i { display: grid; place-items: center; width: 20px; height: 20px; color: #fff; } .next i.h { background: var(--hand); } .next i.f { background: var(--foot); } .next i svg { width: 14px; height: 14px; display: block; } .next i.r svg { transform: scaleX(-1); }
.next em { font-style: normal; font-size: 11px; color: var(--gold); }
.judge { top: 92px; } .move { top: 110px; }
.note.e { height: 26px; margin-top: -13px; letter-spacing: 4px; box-shadow: inset 0 -4px 0 rgba(0,0,0,.22), 0 0 0 2px var(--gold); }
.rush { position: absolute; z-index: 4; left: 50%; top: 96px; transform: translateX(-50%); display: grid; justify-items: center; gap: 4px; pointer-events: none; white-space: nowrap; }
.rush[hidden] { display: none; }
.rush b { font-weight: 400; font-size: 34px; color: var(--gold); text-shadow: var(--edge), 0 5px 0 #000; animation: rushB .22s steps(2) infinite; }
.rush span { font-size: 22px; color: var(--paper); text-shadow: var(--edge); } .rush span.bump { animation: rushN .12s steps(3); }
.rush i { display: block; width: 180px; height: 10px; background: #000; border: 2px solid #000; } .rush u { display: block; height: 100%; background: var(--gold); }
@keyframes rushB { 50% { transform: translateY(-3px); } } @keyframes rushN { from { transform: scale(1.5); } }
#app.rushing .panel button:not([data-k=E]) { filter: brightness(1.25); }
.hearts i { font-size: 13px; margin-right: -1px; }
.stages { display: grid; gap: 8px; margin-top: 12px; }
.stage small { display: block; font-size: 9px; letter-spacing: 1px; opacity: .65; } .stage b { display: block; margin: 4px 0 3px; } .stage span { display: block; } .card .stage { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; width: 100%; min-width: 0; height: auto; min-height: 68px; padding: 8px 12px; text-align: left; background: var(--paper); color: var(--ink); }
.stage b { font-weight: 400; font-size: 16px; } .stage span { font-size: 11px; opacity: .8; } .stage em { font-style: normal; font-size: 11px; color: var(--red); }
.stage:nth-child(2) { background: var(--gold); } .stage:nth-child(3) { background: var(--ink); color: var(--paper); } .stage:nth-child(3) em { color: var(--gold); }
.stage.won em { color: inherit; opacity: .7; } .card .stage.shut { opacity: .45; cursor: default; }
#belt h2 { color: var(--red); font-size: 24px; } #result h2 { color: var(--ink); }

/* the walk-on: lamps off, the lanes and pads away, a name under each face */
.dark { position: absolute; inset: 0; z-index: 2; background: #05040a; opacity: 0; pointer-events: none; transition: opacity .3s; } .dark.on { opacity: .88; transition: none; }
.plate { position: absolute; z-index: 5; left: 50%; bottom: calc(var(--panel) + 40px); transform: translate(-50%, 8px); padding: 6px 18px; background: var(--ink); color: var(--paper); border: 2px solid var(--gold, #e3a535); font-size: 18px; letter-spacing: 2px; opacity: 0; transition: opacity .2s, transform .2s; pointer-events: none; white-space: nowrap; }
.plate.on { opacity: 1; transform: translate(-50%, 0); }
/* training camp: the gym boss says a word before the test */
.coach { position: absolute; z-index: 5; left: 16px; right: 16px; top: 22%; display: grid; grid-template-columns: 56px 1fr; gap: 0 12px; align-items: center; padding: 10px 14px 10px 10px; background: rgba(34,26,22,.92); border: 1.5px dashed rgba(226,182,84,.85); border-radius: 6px; box-shadow: 0 3px 0 rgba(0,0,0,.35); pointer-events: none; transition: opacity .3s; }      /* not her: dark, gold dashed edge, a face at the side */
.coach i { grid-row: 1 / 3; width: 56px; height: 56px; border-radius: 4px; border: 1.5px solid #e2b654; background: #b8322a url("fight/coach.png?v=1") center / cover no-repeat; }
.coach small { display: block; font-size: 11px; color: #e2b654; letter-spacing: 1px; margin-bottom: 2px; } .coach b { display: block; font-weight: 400; font-size: 14px; line-height: 1.45; color: #fff; } .coach b span { display: block; white-space: nowrap; }      /* the app's dialog size; one sentence a line, never broken midway */
.coach.off { opacity: 0; }
/* drills: on her own, the HUD away, what to press at the top */
.drill { position: absolute; z-index: 4; left: 64px; right: 12px; top: 10px; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 2px 8px; padding: 6px 10px; background: rgba(251,248,241,.94); border: 1.5px solid rgba(40,40,40,.8); box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.drill small, .drill b, .drill span { grid-column: 1; } .drill small { font-size: 10px; color: var(--ink-soft); } .drill b { font-weight: 400; font-size: 16px; } .drill span { font-size: 11px; color: var(--red); letter-spacing: 1px; white-space: nowrap; }
#app.drilling .next { top: 92px; }
#app.drilling .move { top: 31%; font-size: 36px; color: #ffe27a; }      /* on her own the name of each move lands big over her head, clear of the panel at the top */
#loot { position: absolute; z-index: 6; left: 0; right: 0; top: 0; padding: calc(10px + env(safe-area-inset-top, 0px)) 12px 14px; text-align: center; background: linear-gradient(rgba(8,10,20,.78) 70%, transparent); color: #fff; font: 12px var(--px); }
#loot > b { display: block; font-weight: 400; letter-spacing: .5px; margin-bottom: 8px; } #loot p { margin: 8px 0 0; font-size: 11px; opacity: .8; } #loot p b { font-weight: 400; }
#lootRow { display: flex; gap: 8px; justify-content: center; }
.lt { position: relative; flex: 0 1 104px; min-width: 0; padding: 6px 4px 6px; border: 2px solid #000; border-radius: 0; background: var(--paper); color: var(--ink); font: 11px var(--px); box-shadow: 0 4px 0 #000; cursor: pointer; animation: ltIn .35s both; }
.lt:nth-child(2) { animation-delay: .12s; } .lt:nth-child(3) { animation-delay: .24s; }
.lt img, .lt i { display: block; width: 64px; height: 64px; margin: 0 auto 4px; object-fit: contain; } .lt i { background: rgba(0,0,0,.08); }
.lt span { display: block; line-height: 1.3; min-height: 2.6em; } .lt em { display: inline-block; margin-top: 4px; padding: 2px 8px; font-style: normal; font-size: 10px; background: var(--red); color: #fff; }
.lt.on { box-shadow: 0 1px 0 #000; transform: translateY(3px); } .lt.on em { background: var(--ink); } .lt:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
@keyframes ltIn { from { opacity: 0; transform: translateY(-14px); } }
#app.looting .hud, #app.looting .fvbar, #app.looting .next, #app.looting .back { visibility: hidden; }
@media (prefers-reduced-motion: reduce) { .lt { animation: none; } }
.drill button { grid-column: 2; grid-row: 1 / 4; height: 32px; padding: 0 10px; border: 1.5px solid rgba(40,40,40,.8); background: #fff; color: var(--ink); font: 12px var(--px); cursor: pointer; box-shadow: 0 2px 0 rgba(0,0,0,.3); }
#app.drilling .hud, #app.drilling .fvbar { visibility: hidden; }
.panel button.cue { outline: 3px dashed #fff; outline-offset: -9px; animation: cue .7s ease-in-out infinite alternate; }
@keyframes cue { to { outline-color: rgba(255,255,255,.25); } }
#app.entering .lane, #app.entering .hud, #app.entering .judge, #app.entering .move { opacity: 0; } #app.entering .panel { opacity: .35; }
/* ---------- one system (shared with the churro shop). type: 11 meta / 14 words and buttons / 18 titles / 28 a result; 36 and 44 are shouts over the ring.
   paper cards with a black edge and a hard shadow are ours; anyone else who talks gets the dark box with their face in a square ---------- */
:host { --t-s: 11px; --t-m: 14px; --t-l: 18px; --t-xl: 28px; }
.hud b, .drill small, .drill span, .drill button, .next em, .tname, .lt, .lt em, #loot p, .card p, .stage span, .stage em { font-size: var(--t-s); }
.combo, .judge, .fx, .next b, .wait, .card button, .drill b, #loot, #loot > b, .hearts { font-size: var(--t-m); }
.plate, .rush span, .stage b { font-size: var(--t-l); }
.card h2, #belt h2, .move { font-size: var(--t-xl); }
.rush b, #app.drilling .move { font-size: 36px; }
.card p { line-height: 1.6; } #loot > b { letter-spacing: 0; }
/* the talker's box: sits just over the pads like a dialogue line, solid so the words read on any hall */
.coach { top: auto; bottom: calc(var(--panel) + 12px); left: 12px; right: 12px; grid-template-columns: 64px 1fr; gap: 0 12px; padding: 8px 12px 8px 8px; background: #1d1613; border: 2px solid #000; border-radius: 0; box-shadow: 0 4px 0 #000, inset 0 0 0 2px rgba(242,182,50,.55); }
.coach i { width: 64px; height: 64px; border-radius: 0; border: 2px solid var(--gold); box-sizing: border-box; }
.coach small { font-size: var(--t-s); color: var(--gold); letter-spacing: 0; margin-bottom: 4px; } .coach b { font-size: var(--t-m); line-height: 1.5; color: #fff; }
/* the test panel is a paper card like the rest */
.drill { background: var(--paper); border: 2px solid #000; box-shadow: 0 4px 0 #000; padding: 8px 12px; gap: 4px 8px; } .drill span { letter-spacing: 0; } .drill small { color: #5b4f44; }
/* the stage list: three rows of the same paper. the one to fight next is gold, a won one says so, a shut one is dim */
#intro h2 { font-size: var(--t-l); margin-bottom: 4px; letter-spacing: 1px; } #intro p { margin: 0; }
.stages { gap: 8px; margin-top: 12px; }
.card .stage, .stage:nth-child(2), .stage:nth-child(3) { min-height: 56px; padding: 8px 12px; background: #fff; color: var(--ink); border: 2px solid #000; box-shadow: 0 3px 0 #000; }
.stage b { margin: 0 0 4px; } .stage span { opacity: 1; color: #5b4f44; }
.stage em, .stage:nth-child(3) em, .stage.won em { color: #5b4f44; opacity: 1; }
.card .stage.go { background: var(--gold); } .stage.go em { padding: 4px 8px; background: var(--ink); color: var(--paper); } .stage.go span { color: var(--ink); }
.card .stage.shut { opacity: .5; box-shadow: none; }
/* the prizes: one dark band right down to the record line, so that line reads */
#loot { background: rgba(16,12,10,.88); border-bottom: 2px solid #000; padding-bottom: 12px; } #loot p { opacity: 1; color: var(--paper); margin-top: 12px; } .lt em { padding: 2px 8px; }
/* the bout is over: the bars, the lanes and what comes next step away */
#app.done .hud, #app.done .fvbar, #app.done .next, #app.done .lane, #app.done .judge, #app.done .move { visibility: hidden; }
.card svg { animation: none; }
.card button { height: 40px; background: var(--gold); color: var(--ink); } .card button.alt { background: var(--paper); }
#loot { padding-top: 12px; } .card h2 { color: var(--ink); }
</style>
<div id="app">
  <div id="stage" aria-hidden="true"></div>
  <div class="flash" id="flash"></div><div class="dark" id="dark"></div><div class="plate" id="plate"></div>
  <button class="back" id="back" type="button" aria-label="여행 지구로 돌아가기"><span class="lbl" aria-hidden="true">나가기</span></button>
  <div class="hud"><div class="hearts" id="hearts"><b>나</b></div><div class="combo" id="combo">0</div><div class="hp"><b id="foe">챔피언</b><i id="hpHim" style="width:100%"></i></div></div>
  <div class="fvbar" aria-hidden="true"><i id="fv"></i></div>
  <div class="lane" id="lane" aria-hidden="true"><div class="col l"></div><div class="col r"></div><div class="ring" id="ring"></div><div class="ring f" id="ringF"></div></div>
  <div class="next" id="next" hidden></div>
  <div class="drill" id="drill" hidden><small id="drillI"></small><b id="drillS"></b><span id="drillN"></span><button type="button" id="drillSkip">건너뛰기</button></div>
  <div class="rush" id="rush" hidden><b>연타!!</b><span id="rushN">0 HIT</span><i><u id="rushT"></u></i></div>
  <div class="judge" id="judge"></div>
  <div class="move" id="move"></div>
  <div class="coach" id="coach" hidden><i></i><small>관장</small><b><span>기본기는 갖추고 왔겠지?</span><span>바로 테스트 들어간다.</span></b></div>
  <div class="count" id="count" hidden></div>
  <p class="wait" id="wait">링에 오르는 중…</p>
  <div class="panel" id="panel">
    <button type="button" data-k="A" aria-label="왼손">${ICON.h}</button><button type="button" data-k="B" class="r" aria-label="오른손">${ICON.h}</button><button type="button" data-k="E" aria-label="가드">${ICON.e}</button>
    <button type="button" data-k="C" aria-label="왼발">${ICON.f}</button><button type="button" data-k="D" class="r" aria-label="오른발">${ICON.f}</button>
  </div>
  <div class="card" id="intro" hidden><div><h2>ROAD TO CHAMPION</h2>
    <p>박자에 맞춰 눌러요. 긴 노트는 꾹!</p>
    <div class="stages" id="stages"></div></div></div></div>
  <div class="card" id="belt" hidden><div><svg id="beltSvg" viewBox="0 0 220 90" width="220" height="90" aria-hidden="true">
    <defs><linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#e8b52e"/><stop offset="1" stop-color="#8a5a10"/></linearGradient></defs>
    <rect x="4" y="30" width="212" height="30" rx="4" fill="#b51f2a" stroke="#3a0d10" stroke-width="2"/><rect x="4" y="36" width="212" height="4" fill="#e8b52e" opacity=".8"/><rect x="4" y="50" width="212" height="4" fill="#e8b52e" opacity=".8"/>
    <rect x="34" y="26" width="26" height="38" rx="3" fill="url(#gd)" stroke="#5a3a08" stroke-width="1.5"/><rect x="160" y="26" width="26" height="38" rx="3" fill="url(#gd)" stroke="#5a3a08" stroke-width="1.5"/>
    <ellipse cx="110" cy="45" rx="40" ry="40" fill="url(#gd)" stroke="#5a3a08" stroke-width="2"/><ellipse cx="110" cy="45" rx="30" ry="30" fill="none" stroke="#8a5a10" stroke-width="1.5"/>
    <path d="M110 24 l6 13 14 2 -10 10 3 14 -13 -7 -13 7 3 -14 -10 -10 14 -2z" fill="#b51f2a" stroke="#5a1010" stroke-width="1"/></svg>
    <h2 id="beltH">챔피언 벨트 획득!</h2><p id="beltP"></p>
    <div class="row"><button type="button" class="alt" id="out2">지구로</button><button type="button" id="again2">한 판 더</button></div></div></div>
  <div id="loot" hidden><b>획득 · 눌러서 착용</b><div id="lootRow"></div><p id="lootP"></p></div>
  <div class="card" id="result" hidden><div><h2 id="resT"></h2><p id="resP"></p>
    <div class="row"><button type="button" class="alt" id="out">지구로</button><button type="button" id="again">다시 도전</button></div></div></div>
</div>`;
const $ = (id) => root.getElementById(id);
const sfx = (n) => window.sfx?.(n);
let leaving = false;
function exit() { if (leaving) return; leaving = true; const b = $("back"); b.classList.add("spin"); sfx("tap"); stopRound();
  setTimeout(() => { b.classList.remove("spin"); leaving = false; onExit(); }, reduceMotion ? 0 : 420); }
$("back").addEventListener("click", exit);
$("out").addEventListener("click", () => { sfx("tap"); exit(); });
$("app").addEventListener("pointerdown", () => { if (ent && ent.t > .4) start(true); });      // a tap skips the walk-on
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
const GAP = .44;      // each fighter stands this far from the middle
function layout() {
  $("lane").style.bottom = $("panel").offsetHeight + "px";      // the lanes end right on top of the pads
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const span = Math.max(2.9, 2.15 / camera.aspect);      // both of them side by side, head to toe, with room for the call above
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
/* the lowest point a fighter really draws at (skinned models don't report it): a front view of it alone, then the lowest row with it in */
function lowest(f) {
  const w = 64, h = 256, rt = new T.WebGLRenderTarget(w, h), cam = new T.OrthographicCamera(-1, 1, 3, -1, .1, 50); cam.position.set(f.base.position.x, 0, 10); cam.lookAt(f.base.position.x, 0, 0);
  const others = scene.children.filter(o => o !== f.base && o.visible && !o.isLight); others.forEach(o => { o.visible = false; });
  scene.updateMatrixWorld(true); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam);
  const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, px); renderer.setRenderTarget(null); rt.dispose(); others.forEach(o => { o.visible = true; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 10) return -1 + (y + .5) / h * 4;
  return null;
}
/* one fighter on the mat: yaw (who it faces) → tilt (falling over) → the model */
function fighter(sc, clips, x, yaw, tall) {
  const base = new T.Group(), tilt = new T.Group(), turn = new T.Group(), fit = new T.Group(); base.add(tilt); tilt.add(turn); turn.add(fit); fit.add(sc); turn.rotation.y = yaw;
  sc.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(sc), k = tall / Math.max(.01, bb.max.y - bb.min.y);      // feet on the mat, same height scale for both
  fit.scale.setScalar(k); fit.position.set(-(bb.min.x + bb.max.x) / 2 * k, -bb.min.y * k, -(bb.min.z + bb.max.z) / 2 * k); base.position.x = x; scene.add(base);
  sc.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  const mixer = new T.AnimationMixer(sc), A = {}; for (const c of clips) A[c.name] = mixer.clipAction(c);
  const guard = A.Boxing_Guard || A.Idle; guard.play();
  const f = { base, tilt, turn, yaw0: yaw, xHome: x, pose: 0, down: 0, ln: -1, hop: -1, lnD: 1, B: bonesOf(sc), sc, mixer, A, guard, cur: guard, x0: x, push: 0, fall: 0, shadow: floorShadow(x), dir: Math.sign(-x) };
  mixer.addEventListener("finished", (e) => { if (e.action !== f.cur) return; if (f.turnTo != null) f.turnTo = SOLO_YAW; f.guard.reset().play(); f.guard.crossFadeFrom(e.action, .2, false); f.cur = f.guard; });
  return f;
}
function attack(f, name, ts) { const d = strike(f, name, ts); if (d) { f.ln = 0; f.lnD = d; } return d; }      // a strike with a step in, so it reaches the other one
const SOLO_YAW = .55, SOLO_CROSS = -.5;
function strike(f, name, ts = 1.25) {
  const a = f.A[name]; if (!a) return 0;
  a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = ts; a.play(); a.crossFadeFrom(f.cur, .08, false); f.cur = a;
  if (f === me && G && G.solo) f.turnTo = name === "MuayThai_Cross" ? SOLO_CROSS : SOLO_YAW;      // on her own: she turns the other way for the cross, so it goes out across the screen instead of at us
  return a.getClip().duration / ts;
}

/* ---------- loading: her (a fresh copy from the app), him (+ his two other faces) ---------- */
let me = null, him = null, faces = {}, ready = null;
const foes = { base: null, pro: null };      // the championship has an opponent of its own (fight/muay_pro.json): the strongest one, with his own mongkhon and belt
function pickFoe() { const f = stageKey === "hard" && foes.pro ? foes.pro : foes.base; for (const o of [foes.base, foes.pro]) if (o) { o.base.visible = o === f; o.shadow.visible = o === f; } if (f) him = f; }
const belt = { pro: [], his: [], her: null, local: null, hisSep: 1, herScale: 1, t: -1 };
const sepOf = (B) => { const a = B.Thigh_L, b = B.Thigh_R, h = B.Hips; if (!a || !b || !h) return 1; h.updateMatrixWorld(true);
  return h.worldToLocal(a.getWorldPosition(new T.Vector3())).distanceTo(h.worldToLocal(b.getWorldPosition(new T.Vector3()))); };
const gear = { mongkol: [], thai: [], camo: [], medal: null, tiger: [], top: [], shirt: [] };
const WON = { get: () => { try { return JSON.parse(localStorage.getItem("fightWon") || "{}"); } catch (e) { return {}; } }, set: (k) => { const w = WON.get(); w[k] = (w[k] || 0) + 1; try { localStorage.setItem("fightWon", JSON.stringify(w)); } catch (e) {} return w[k]; } };
const held = new Set();      // prizes just won and not put on yet: they wait in the tiles at the top
function dress(extra) {      // she wears what she has won
  const w = Object.assign(WON.get(), extra || {});
  gear.mongkol.forEach(o => { o.visible = !!w.easy && !held.has("mongkol"); }); const tig = !!w.med && gear.tiger.length > 0 && !held.has("tiger"), thai = !!w.easy && gear.thai.length > 0 && !tig && !held.has("thai"), top = !!w.med && gear.top.length > 0 && !held.has("top");
  gear.tiger.forEach(o => { o.visible = tig; }); gear.thai.forEach(o => { o.visible = thai; }); gear.camo.forEach(o => { o.visible = !tig && !thai; }); gear.top.forEach(o => { o.visible = top; }); gear.shirt.forEach(o => { o.visible = !top; }); if (gear.medal) gear.medal.visible = !!w.med && !held.has("medal");
}
const LOOT = { easy: [["thai", "무에타이 쇼츠", "Hips", 1.15], ["mongkol", "몽콘", "Head", .75]], med: [["medal", "금메달", "Spine", .3], ["tiger", "타이거 쇼츠", "Hips", 1.15], ["top", "레오파드 탑", "Spine", .85]], hard: [["belt", "챔피언 벨트", "Hips", .8]] };
/* a small picture of one prize: that piece alone, as it sits on her, seen from her front */
function thumb(key, bone, k) {
  try { const objs = new Set(); const take = (o) => o && o.traverse(c => objs.add(c)); if (key === "belt") take(belt.her); else if (key === "medal") take(gear.medal); else gear[key].forEach(take);
    if (!objs.size || !me.B[bone]) return null; const S = 256, rt = new T.WebGLRenderTarget(S, S); rt.texture.encoding = T.sRGBEncoding;
    const was = []; scene.traverse(o => { if (o.isMesh || o.isSprite || o.isLine || o.isPoints) { was.push([o, o.visible]); o.visible = objs.has(o); } }); const up = []; objs.forEach(o => { for (let q = o; q && q !== scene; q = q.parent) if (!q.visible && !q.isMesh) { up.push(q); q.visible = true; } });
    const bs = key === "belt" && belt.her ? belt.her.scale.x : 0; if (bs) belt.her.scale.setScalar(belt.herScale);
    scene.updateMatrixWorld(true); const at = me.B[bone].getWorldPosition(new T.Vector3()); if (key === "medal" || key === "belt") { const bx = new T.Box3().setFromObject(key === "medal" ? gear.medal : belt.her); if (!bx.isEmpty()) bx.getCenter(at); }
    const head = me.B.Head.getWorldPosition(new T.Vector3()), tall = Math.max(.5, head.y - me.base.position.y), q = me.turn.getWorldQuaternion(new T.Quaternion());
    const cam = new T.PerspectiveCamera(30, 1, .05, 50); cam.position.copy(at).add(new T.Vector3(.25, .12, 1).normalize().applyQuaternion(q).multiplyScalar(tall * k * 1.7)); cam.lookAt(at);      // from a step further back, so nothing falls outside; it is cropped to the piece below
    const px = new Uint8Array(S * S * 4), col = renderer.getClearColor(new T.Color()), al = renderer.getClearAlpha(); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, px); renderer.setRenderTarget(null); renderer.setClearColor(col, al); rt.dispose();
    was.forEach(([o, v]) => { o.visible = v; }); up.forEach(o => { o.visible = false; }); if (bs) belt.her.scale.setScalar(bs);
    const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"), im = x.createImageData(S, S); let x0 = S, x1 = -1, y0 = S, y1 = -1;
    for (let y = 0; y < S; y++) { const r = (S - 1 - y) * S * 4; im.data.set(px.subarray(r, r + S * 4), y * S * 4); for (let i = 0; i < S; i++) if (px[r + i * 4 + 3] > 20) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    if (x1 < 0) return null; x.putImageData(im, 0, 0);
    /* the piece alone, in the middle of the tile, as big as fits with a little room round it */
    const O = 128, out = document.createElement("canvas"); out.width = out.height = O; const w = x1 - x0 + 1, h = y1 - y0 + 1, f = O * .86 / Math.max(w, h);
    const ox = out.getContext("2d"); ox.imageSmoothingQuality = "high"; ox.drawImage(c, x0, y0, w, h, (O - w * f) / 2, (O - h * f) / 2, w * f, h * f); return out.toDataURL(); } catch (e) { return null; }
}
let gleamTex = null;
function gleam() {      // a little studio-light reflection so the gold reads as polished metal
  if (gleamTex) return gleamTex; const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#fff8e0"); g.addColorStop(.35, "#c9a25a"); g.addColorStop(.5, "#3a2a18"); g.addColorStop(1, "#1a120c"); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.fillStyle = "rgba(255,255,255,.95)"; for (const [px, w] of [[30, 26], [120, 14], [190, 34]]) x.fillRect(px, 18, w, 22);
  gleamTex = new T.CanvasTexture(c); gleamTex.mapping = T.EquirectangularReflectionMapping; gleamTex.encoding = T.sRGBEncoding; return gleamTex; }
function beltOn(hers) { belt.his.forEach(o => { o.visible = !hers && stageKey === "hard" && him === foes.base; }); belt.pro.forEach(o => { o.visible = !hers; }); if (belt.her) { belt.her.visible = hers; belt.her.scale.setScalar(hers ? .001 : belt.herScale); } belt.t = hers ? 0 : -1; }
const FACE = /^(Brow|Eye|Smile_|Closed_mouth)/;
function load() {
  return ready || (ready = (async () => {
    const [g, calm, fierce, strain, beltG, prizeG, tigerG, topG, hfG, proG] = await Promise.all([getGirl(), getBuf("fight/muay_calm.json?v=1").then(b => b && parseGlb(b.slice(0))),
      getBuf("fight/muay_fierce.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/muay_strain.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/belt.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/prize.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/tiger.json?v=1").then(b => b && parseGlb(b.slice(0))), getBuf("fight/redtop.json?v=1").then(b => b && parseGlb(b.slice(0))), Promise.resolve(null), getBuf("fight/muay_pro.json?v=1").then(b => b && parseGlb(b.slice(0)))]);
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
    /* her prizes are her own (fight/prize.json, made on her body): mongkol and prajiad, thai shorts and a medal, and a belt of her own. the soft ones ride her bones as they were skinned; the belt and the medal sit rigid on her hips and chest */
    if (prizeG) { const ps = prizeG.scene || prizeG.scenes[0]; ps.updateMatrixWorld(true); const soft = [], hard = []; ps.traverse(o => { if (o.isSkinnedMesh) soft.push(o); else if (o.isMesh) hard.push(o); });
      const nameOf = (o) => o.name + "|" + (o.parent ? o.parent.name : ""), rig = soft[0] && soft[0].skeleton;
      for (const o of soft.concat(hard)) for (const m of [].concat(o.material)) if (/gold/i.test(m.name)) { m.envMap = gleam(); m.envMapIntensity = 1.4; }
      for (const sm of soft) { const bs = sm.skeleton.bones.map(b => GB[strip(b.name)]); if (bs.some(x => !x)) continue; const w = sm.matrixWorld.clone(), key = nameOf(sm);
        gs.add(sm); w.decompose(sm.position, sm.quaternion, sm.scale); sm.bind(new T.Skeleton(bs, sm.skeleton.boneInverses.map(m => m.clone())), sm.bindMatrix); sm.frustumCulled = false; sm.visible = false;
        (/Mongkol|Prajiad/.test(key) ? gear.mongkol : gear.thai).push(sm); }
      const bindOf = (name) => { if (!rig) return null; const i = rig.bones.findIndex(b => strip(b.name) === name); return i < 0 ? null : new T.Matrix4().copy(rig.boneInverses[i]).invert(); };      // where that bone stands in the pose the prizes were made in
      const onBone = (list, bone, bind) => { if (!list.length || !bone || !bind) return null; const box = new T.Box3(); list.forEach(o => box.expandByObject(o)); const c = box.getCenter(new T.Vector3()), grp = new T.Group();
        new T.Matrix4().copy(bind).invert().multiply(new T.Matrix4().makeTranslation(c.x, c.y, c.z)).decompose(grp.position, grp.quaternion, grp.scale);
        for (const o of list) { const w = new T.Matrix4().makeTranslation(-c.x, -c.y, -c.z).multiply(o.matrixWorld); grp.add(o); w.decompose(o.position, o.quaternion, o.scale); }
        grp.visible = false; bone.add(grp); return grp; };
      const isMedal = (o) => /^(Ribbon_|Gold_Medal|Medal_)/.test(o.name) || /^(Ribbon_|Gold_Medal|Medal_)/.test(o.parent ? o.parent.name : "");
      gear.medal = onBone(hard.filter(isMedal), GB.Spine, bindOf("Spine"));
      const mine = onBone(hard.filter(o => !isMedal(o)), GB.Hips, bindOf("Hips")); if (mine) { if (belt.her) belt.her.parent.remove(belt.her); belt.her = mine; belt.herScale = 1; }
      gs.traverse(o => { if (o.isMesh && /^Shorts_/.test(o.name) && !gear.thai.includes(o)) gear.camo.push(o); }); }
    /* fight night's prizes, made on her body too: tiger shorts and a gold leopard top. they ride her bones as skinned, and what she wore before steps aside */
    gs.traverse(o => { if (o.isMesh && /^Top_/.test(o.name)) gear.shirt.push(o); });
    for (const [pg, list] of [[tigerG, gear.tiger], [topG, gear.top]]) { if (!pg) continue; const ps = pg.scene || pg.scenes[0]; ps.updateMatrixWorld(true); const soft = []; ps.traverse(o => { if (o.isSkinnedMesh) soft.push(o); });
      for (const sm of soft) { const bs = sm.skeleton.bones.map(b => GB[strip(b.name)]); if (bs.some(x => !x)) continue; const w = sm.matrixWorld.clone();
        for (const m of [].concat(sm.material)) if (/gold/i.test(m.name)) { m.envMap = gleam(); m.envMapIntensity = 1.2; }
        gs.add(sm); w.decompose(sm.position, sm.quaternion, sm.scale); sm.bind(new T.Skeleton(bs, sm.skeleton.boneInverses.map(m => m.clone())), sm.bindMatrix); sm.frustumCulled = false; sm.visible = false; list.push(sm); } }
    /* the belt and the medal came off the prize model's skeleton, which stands differently from hers: the medal sank to her waist behind the belt and both leaned to her left.
       measure her own body (her top included) and set them on it: the belt level and centred round her waist, the medal on the front of her chest */
    if (gear.medal || belt.her) { gs.updateMatrixWorld(true); const inv = new T.Matrix4().copy(gs.matrixWorld).invert(), skip = new Set();
      if (gear.medal) gear.medal.traverse(o => skip.add(o)); if (belt.her) belt.her.traverse(o => skip.add(o));
      const ARM = /Shoulder|Arm|Hand|Finger|Thumb|Index|Middle|Ring|Pinky|Glove/i, pts = [], v = new T.Vector3();      // her body only: the arms (gloves up in her guard) would put the medal out in front of her fists
      gs.traverse(o => { if (!o.isMesh || skip.has(o) || gear.mongkol.includes(o) || gear.thai.includes(o)) return; const pos = o.geometry.attributes.position; if (!pos) return;
        if (!o.isSkinnedMesh) { for (let q = o; q; q = q.parent) if (ARM.test(q.name)) return; }
        const si = o.isSkinnedMesh && o.geometry.attributes.skinIndex, sw = o.isSkinnedMesh && o.geometry.attributes.skinWeight;
        for (let i = 0; i < pos.count; i += 1) { if (si) { let bi = 0, bw = -1; for (let j = 0; j < 4; j++) { const w = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)][j]; if (w > bw) { bw = w; bi = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)][j]; } } const bone = o.skeleton.bones[bi]; if (bone && ARM.test(bone.name)) continue; }
          v.fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push(v.x, v.y, v.z); } });
      const band = (y0, y1, wx) => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < pts.length; i += 3) { const x = pts[i], y = pts[i + 1], z = pts[i + 2]; if (y < y0 || y > y1 || Math.abs(x) > wx) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return x0 < x1 ? { x: (x0 + x1) / 2, z0, z1, w: x1 - x0 } : null; };
      const gq = gs.getWorldQuaternion(new T.Quaternion());
      const setAt = (grp, local, k = 1, kz = 1) => { const bone = grp.parent, ws = grp.getWorldScale(new T.Vector3()).multiplyScalar(k); ws.z *= kz; bone.updateMatrixWorld(true);
        new T.Matrix4().copy(bone.matrixWorld).invert().multiply(new T.Matrix4().compose(gs.localToWorld(local.clone()), gq, ws)).decompose(grp.position, grp.quaternion, grp.scale); };
      const boxIn = (grp) => { const s0 = grp.visible; grp.visible = true; const bx = new T.Box3().setFromObject(grp); grp.visible = s0; return new T.Box3(gs.worldToLocal(bx.min.clone()), gs.worldToLocal(bx.max.clone())); };
      let waist = null;
      if (belt.her) { const bb = boxIn(belt.her), y = (bb.min.y + bb.max.y) / 2, hh = (bb.max.y - bb.min.y) / 2; waist = band(y - hh * .5, y + hh * .5, .5); if (waist) setAt(belt.her, new T.Vector3(waist.x, y, (waist.z0 + waist.z1) / 2)); }
      if (gear.medal) { let ty0 = Infinity, ty1 = -Infinity; for (const o of gear.top) { const pos = o.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); ty0 = Math.min(ty0, v.y); ty1 = Math.max(ty1, v.y); } }
        const neck = gs.worldToLocal(GB.Neck ? GB.Neck.getWorldPosition(new T.Vector3()) : new T.Vector3()), hip = gs.worldToLocal(GB.Hips.getWorldPosition(new T.Vector3()));
        const mb = boxIn(gear.medal), md = mb.max.z - mb.min.z, mh = (mb.max.y - mb.min.y) / 2, topY = ty0 < ty1 ? ty1 : hip.y + (neck.y - hip.y) * .85, topH = ty0 < ty1 ? ty1 - ty0 : (neck.y - hip.y) * .5;
        const MEDAL_K = Math.max(2.4, topH * .62 / (2 * mh)), y = topY + .01 - mh * MEDAL_K, MEDAL_KZ = .5, chest = band(y - mh * MEDAL_K, y + mh * MEDAL_K, .25); if (chest) setAt(gear.medal, new T.Vector3(waist ? waist.x : chest.x, y, chest.z1 + .008 - md * MEDAL_K * MEDAL_KZ / 2), MEDAL_K, MEDAL_KZ); } }      // the ribbon loops back round her neck: the disc sits on her chest, the loop goes in behind it (flattened so it never comes out of her back)      // and a little bigger, so it reads at a glance
    /* her four faces (fight/herface.json): determined by default, fighting as she strikes, satisfied when a combination lands, happy when she wins. they ride her head as skinned; the face she came with steps aside */
    if (hfG) { const ps = hfG.scene || hfG.scenes[0]; ps.updateMatrixWorld(true); const soft = []; ps.traverse(o => { if (o.isSkinnedMesh) soft.push(o); });
      for (const sm of soft) { const bs = sm.skeleton.bones.map(b => GB[strip(b.name)]), k = (/Face_expression_([A-Za-z]+)/.exec(sm.name + "|" + (sm.parent ? sm.parent.name : "")) || [])[1]; if (!k || bs.some(x => !x)) continue; const w = sm.matrixWorld.clone();
        gs.add(sm); w.decompose(sm.position, sm.quaternion, sm.scale); sm.bind(new T.Skeleton(bs, sm.skeleton.boneInverses.map(m => m.clone())), sm.bindMatrix); sm.frustumCulled = false; sm.visible = false; (herFaces[k] || (herFaces[k] = [])).push(sm); }
      if (herFaces.Determined) gs.traverse(o => { if (o.isMesh && /^Face_expression/.test(o.name) && !Object.values(herFaces).some(l => l.includes(o))) o.visible = false; }); }
    const herGuard = g.animations.find(c => c.name === "Boxing_Guard");
    const herClips = g.animations.filter(c => c.name === "Boxing_Guard" || c.name === "Idle").concat(calm.animations.filter(c => /^MuayThai_/.test(c.name)).map(c => retarget(c, GB)), herGuard ? extraMoves(herGuard, GB) : []);
    me = fighter(gs, herClips, -GAP, 1.3, 1.4);
    const hisGuard = calm.animations.find(c => c.name === "Boxing_Guard");
    him = fighter(hs, calm.animations.concat(hisGuard ? extraMoves(hisGuard, HB) : []), GAP, -1.3, 1.74);
    foes.base = him;
    if (proG) { const ps = proG.scene || proG.scenes[0]; ps.updateMatrixWorld(true); const PB = bonesOf(ps), pg = proG.animations.find(c => c.name === "Boxing_Guard");
      if (pg) { foes.pro = fighter(ps, proG.animations.concat(extraMoves(pg, PB)), GAP, -1.3, 1.74); { const span = (B) => { const u = new T.Vector3(), v = new T.Vector3(); (B.Head || B.Neck || B.Spine).getWorldPosition(u); B.Foot_L.getWorldPosition(v); return Math.abs(u.y - v.y); };      // sized by his bones against the other one's, so both stand the same height whatever their meshes measure
          const fb = foes.base.turn.children[0], fp = foes.pro.turn.children[0]; fb.updateMatrixWorld(true); fp.updateMatrixWorld(true); const k = fp.scale.x * span(foes.base.B) / Math.max(1e-4, span(PB)), hp = new T.Vector3(); fp.scale.setScalar(k); fp.position.set(0, 0, 0); fp.updateMatrixWorld(true);
          PB.Hips.getWorldPosition(hp); fp.worldToLocal(hp); const hw = new T.Vector3(); PB.Hips.getWorldPosition(hw); const pw = new T.Vector3(); foes.pro.turn.getWorldPosition(pw); const loc = foes.pro.turn.worldToLocal(hw.clone()); fp.position.set(-loc.x, 0, -loc.z); }
        ps.traverse(o => { if (o.isMesh && (/^Champion_belt/.test(o.name) || /^Champion_belt/.test(o.parent ? o.parent.name : ""))) belt.pro.push(o); }); } }
    pickFoe();
    for (const f of [me, foes.base, foes.pro]) { if (!f) continue; f.mixer.update(0); const lo = lowest(f); if (lo !== null) f.turn.children[0].position.y -= lo; }      // feet flat on the mat
    return true;
  })());
}
const herFaces = {}; let herUntil = 0;
function herFace(k) { if (!herFaces[k]) k = "Determined"; for (const n in herFaces) herFaces[n].forEach(o => { o.visible = n === k; }); }
function herFaceFor(k, sec) { herFace(k); herUntil = clock.elapsedTime + sec; }
function face(k) { for (const n in faces) faces[n].forEach(o => { o.visible = n === k; }); }
let faceUntil = 0;
function faceFor(k, sec) { face(k); faceUntil = clock.elapsedTime + sec; }

/* ---------- moves the model didn't come with, built on top of her guard (bones rest at identity; she faces +Z, her left is +X) ---------- */
function makeMove(name, dur, guardClip, B, keys) {
  const base = {}; for (const t of guardClip.tracks) if (t.name.endsWith(".quaternion")) base[strip(t.name.slice(0, t.name.lastIndexOf(".")))] = new T.Quaternion().fromArray(t.values, 0);
  const tracks = [];
  for (const bone of new Set(Object.keys(base).concat(Object.keys(keys)))) {
    const b = B[bone]; if (!b) continue; const q0 = base[bone] || new T.Quaternion(), K = keys[bone] || [[0, [0, 0, 0]], [dur, [0, 0, 0]]];
    const times = [], vals = [];
    for (const [t, [x, y, z]] of K) { const q = new T.Quaternion().setFromEuler(new T.Euler(x, y, z, "YZX")).multiply(q0); times.push(t); vals.push(q.x, q.y, q.z, q.w); }
    tracks.push(new T.QuaternionKeyframeTrack(b.name + ".quaternion", times, vals));
  }
  return new T.AnimationClip(name, dur, tracks);
}
function extraMoves(guardClip, B) {
  const z = [0, 0, 0];
  return [
    makeMove("Hook", .7, guardClip, B, {      // left hook: elbow up to the shoulder, glove bent in, swung across with the turn of the body
      Spine: [[0, z], [.12, [0, .3, 0]], [.3, [0, -.55, 0]], [.55, [0, -.25, 0]], [.7, z]],
      UpperArm_L: [[0, z], [.12, [0, .3, 1.45]], [.3, [0, -.9, 1.45]], [.55, [0, -.4, .8]], [.7, z]],
      Forearm_L: [[0, z], [.12, [0, 1.1, 0]], [.3, [0, 1.1, 0]], [.55, [0, .5, 0]], [.7, z]],
    }),
    makeMove("Elbow", .62, guardClip, B, {      // lead elbow: arm folded tight, elbow lifted high and slashed down across, the body driving in behind it
      Spine: [[0, z], [.1, [-.1, .35, 0]], [.28, [.35, -.75, 0]], [.48, [.2, -.3, 0]], [.62, z]],
      UpperArm_L: [[0, z], [.1, [-.3, .3, 1.5]], [.28, [-.9, -.9, 1.7]], [.48, [-.4, -.4, 1]], [.62, z]],
      Forearm_L: [[0, z], [.1, [0, 1.6, 0]], [.28, [0, 1.6, 0]], [.48, [0, .9, 0]], [.62, z]],
      Thigh_L: [[0, z], [.28, [-.35, 0, 0]], [.62, z]], Shin_L: [[0, z], [.28, [.35, 0, 0]], [.62, z]],
    }),
    makeMove("Uppercut", .66, guardClip, B, {      // uppercut: a deep dip at the knees, then the whole body springs up behind the glove
      Spine: [[0, z], [.14, [.45, -.5, 0]], [.3, [-.4, .95, 0]], [.5, [-.15, .4, 0]], [.66, z]],
      UpperArm_R: [[0, z], [.14, [.9, 0, -.2]], [.3, [-1.9, .3, -.5]], [.5, [-1.1, .1, -.2]], [.66, z]],
      Forearm_R: [[0, z], [.14, [0, -.8, 0]], [.3, [0, -1.2, 0]], [.5, [0, -.9, 0]], [.66, z]],
      UpperArm_L: [[0, z], [.3, [.5, 0, .3]], [.66, z]],
      Thigh_L: [[0, z], [.14, [-.6, 0, 0]], [.3, z], [.66, z]], Shin_L: [[0, z], [.14, [1, 0, 0]], [.3, z], [.66, z]],
      Thigh_R: [[0, z], [.14, [-.6, 0, 0]], [.3, z], [.66, z]], Shin_R: [[0, z], [.14, [1, 0, 0]], [.3, z], [.66, z]],
    }),
    makeMove("FlyKnee", .7, guardClip, B, {      // flying knee: both arms pull down, the right knee drives up and through
      Spine: [[0, z], [.12, [.2, 0, 0]], [.31, [-.3, 0, 0]], [.5, [-.1, 0, 0]], [.7, z]],
      Thigh_R: [[0, z], [.12, [.2, 0, 0]], [.31, [-1.7, 0, 0]], [.5, [-1.1, 0, 0]], [.7, z]],
      Shin_R: [[0, z], [.12, [.6, 0, 0]], [.31, [2.1, 0, 0]], [.5, [1.4, 0, 0]], [.7, z]],
      Thigh_L: [[0, z], [.31, [.45, 0, 0]], [.7, z]], Shin_L: [[0, z], [.31, [.7, 0, 0]], [.7, z]],
      UpperArm_L: [[0, z], [.12, [-.9, 0, 0]], [.31, [.3, 0, 0]], [.7, z]], UpperArm_R: [[0, z], [.12, [-.9, 0, 0]], [.31, [.3, 0, 0]], [.7, z]],
    }),
    makeMove("Block", .55, guardClip, B, {      // covering up: gloves tight to the face, chin down, leaning away
      Spine: [[0, z], [.07, [-.22, 0, 0]], [.32, [-.22, 0, 0]], [.55, z]],
      Neck: [[0, z], [.07, [.25, 0, 0]], [.32, [.25, 0, 0]], [.55, z]],
      UpperArm_L: [[0, z], [.07, [-.55, 0, -.15]], [.32, [-.55, 0, -.15]], [.55, z]],
      UpperArm_R: [[0, z], [.07, [-.55, 0, .15]], [.32, [-.55, 0, .15]], [.55, z]],
    }),
    makeMove("Hit", .45, guardClip, B, {      // taking one: head snaps back, body folds away
      Spine: [[0, z], [.06, [-.4, 0, .12]], [.2, [-.3, 0, .08]], [.45, z]],
      Neck: [[0, z], [.06, [-.45, .25, 0]], [.2, [-.3, .15, 0]], [.45, z]],
    }),
    makeMove("Roundhouse", 1.0, guardClip, B, {      // left roundhouse: chamber, pivot on the standing foot, the shin swings through
      Hips: [[0, z], [.16, [0, .2, 0]], [.42, [0, -1.1, 0]], [.72, [0, -.5, 0]], [1, z]],
      Spine: [[0, z], [.16, z], [.42, [0, 0, -.4]], [.72, [0, 0, -.15]], [1, z]],
      Thigh_L: [[0, z], [.16, [-.4, 0, .75]], [.42, [-.1, 0, 1.4]], [.72, [-.3, 0, .6]], [1, z]],
      Shin_L: [[0, z], [.16, [1.5, 0, 0]], [.42, [.1, 0, 0]], [.72, [.9, 0, 0]], [1, z]],
      UpperArm_R: [[0, z], [.42, [.6, 0, -.5]], [1, z]],
    }),
  ];
}

/* ---------- the patterns: letters on the beat → a move ---------- */
const STAGE = {
  easy: { name: "Training Camp", crowd: 0, foe: "스파링 상대", prize: "쇼츠와 몽콘",  hp: 520, lives: 6, lvl: 2, bpm: 104, top: 126 },      // what 미디엄 used to be
  med:  { name: "Fight Night", crowd: 1, foe: "프로 선수", prize: "금메달, 타이거 쇼츠, 레오파드 탑",  hp: 700, lives: 5, lvl: 3, bpm: 108, top: 136 },      // a little past the old 하드
  hard: { name: "Championship", crowd: 2, foe: "챔피언", prize: "챔피언 벨트",  hp: 880, lives: 5, lvl: 3, bpm: 114, top: 148 } };      // off-beats, odd rhythms, hand and foot together, and less room either side of a note
let stageKey = "easy";
const setBg = (k) => { stage.style.background = `#14100e url("fight/bg_${k}.webp?v=1") center bottom / cover no-repeat`; };      // each stage has its own hall: the gym, the arena, the gilded one
setBg(stageKey); setTimeout(() => { for (const k of ["med", "hard"]) new Image().src = `fight/bg_${k}.webp?v=1`; }, 2500);
const BEATS = { jab: 2, cross: 2, teep: 2, knee: 2, guard: 2, onetwo: 2, round: 3, hook: 3, upper: 3, elbow: 2, fknee: 2, otk: 2, rush4: 3, kick4: 3, mix: 3, storm: 4, off: 2, synco: 3, trip: 2, hk: 2, hk2: 2, dchord: 3, dot: 3, fake: 2, gcross: 2, holdtap: 3, zig: 3 };
const PAT = {
  jab:    { label: "잽",         notes: [["A", 0]],            dmg: 7,  clip: "MuayThai_Jab" },
  cross:  { label: "크로스",     notes: [["B", 0]],            dmg: 9,  clip: "MuayThai_Cross" },
  teep:   { label: "앞차기",     notes: [["C", 0]],            dmg: 10, clip: "MuayThai_Front_Kick" },
  knee:   { label: "니킥",       notes: [["D", 0]],            dmg: 12, clip: "MuayThai_Knee" },
  guard:  { label: "막았다!",    notes: [["E", 0]],            guard: true },
  onetwo: { label: "원투",       notes: [["A", 0], ["B", .5]], dmg: 14, clip: "MuayThai_Jab", then: "MuayThai_Cross" },
  hook:   { label: "훅",         notes: [["A", 0], ["A", 1]],  dmg: 14, clip: "Hook" },
  upper:  { label: "어퍼컷",     notes: [["B", 0], ["B", 1]],  dmg: 16, clip: "Uppercut", hop: .16 },
  elbow:  { label: "엘보",       notes: [["A", 0], ["B", 0]],  dmg: 20, clip: "Elbow", chord: true },      // both hands at once
  fknee:  { label: "플라잉 니킥", notes: [["C", 0], ["D", 0]],  dmg: 24, clip: "FlyKnee", chord: true, hop: .38 },      // both feet at once
  otk:    { label: "원투 니킥",   notes: [["A", 0], ["B", .5], ["D", 1]],                       dmg: 16, clip: "MuayThai_Knee" },      // strings: every note is a hit of its own, the last one throws the finisher
  rush4:  { label: "4연타",       notes: [["A", 0], ["B", .5], ["A", 1], ["B", 1.5]],           dmg: 18, clip: "Hook" },
  kick4:  { label: "연속 킥",     notes: [["C", 0], ["D", .5], ["C", 1], ["D", 1.5]],           dmg: 22, clip: "MuayThai_Knee" },
  mix:    { label: "손발 콤보",   notes: [["A", 0], ["C", .5], ["B", 1], ["D", 1.5]],           dmg: 22, clip: "Roundhouse" },
  storm:  { label: "폭풍 연타",   notes: [["A", 0], ["B", .5], ["A", 1], ["B", 1.5], ["A", 2], ["B", 2.5]], dmg: 28, clip: "Elbow" },
  round:  { label: "돌려차기",   notes: [["C", 0, 1.5]],       dmg: 20, clip: "Roundhouse" },
  /* the harder ones. off the beat: */
  off:    { label: "엇박 크로스", notes: [["B", .5]],                                           dmg: 12, clip: "MuayThai_Cross" },
  synco:  { label: "엇박 원투",   notes: [["A", .5], ["B", 1.5]],                               dmg: 18, clip: "MuayThai_Jab", then: "MuayThai_Cross" },
  trip:   { label: "속사",        notes: [["A", 0], ["B", .25], ["A", .5]],                     dmg: 20, clip: "Hook" },      // three inside half a beat
  /* odd rhythms: */
  dot:    { label: "변칙 콤보",   notes: [["A", 0], ["B", .75], ["D", 1.5]],                    dmg: 22, clip: "MuayThai_Knee" },
  fake:   { label: "페이크",      notes: [["A", 0], ["A", .5], ["B", .75]],                     dmg: 20, clip: "Uppercut", hop: .16 },
  zig:    { label: "지그재그",    notes: [["A", 0], ["D", .5], ["B", 1], ["C", 1.25], ["A", 1.75]], dmg: 26, clip: "Roundhouse" },
  gcross: { label: "막고 크로스", notes: [["E", 0], ["B", .5]],                                 dmg: 18, clip: "MuayThai_Cross" },
  /* two at once, a hand and a foot: */
  hk:     { label: "크로스 킥",   notes: [["B", 0], ["C", 0]],                                  dmg: 24, clip: "Roundhouse", chord: true },
  hk2:    { label: "잽 니킥",     notes: [["A", 0], ["D", 0]],                                  dmg: 24, clip: "MuayThai_Knee", chord: true },
  dchord: { label: "더블 엘보",   notes: [["A", 0], ["B", 0], ["A", 1], ["B", 1]],              dmg: 30, clip: "Elbow", chord: true },
  holdtap: { label: "차면서 훅",  notes: [["C", 0, 1.5], ["B", .75]],                           dmg: 28, clip: "Roundhouse" },      // the left foot stays down while the right hand goes      // left foot held for a beat and a half
};
const POOLS = [["jab", "cross", "teep", "knee", "guard", "onetwo", "otk"], ["jab", "cross", "teep", "knee", "guard", "onetwo", "otk", "hook", "elbow", "upper", "rush4", "rush4", "kick4", "guard"], ["cross", "knee", "guard", "onetwo", "hook", "upper", "elbow", "fknee", "round", "rush4", "kick4", "mix", "mix", "storm", "storm", "guard", "off", "synco", "hk", "gcross"],
  ["onetwo", "hook", "upper", "elbow", "fknee", "round", "rush4", "kick4", "mix", "storm", "guard", "off", "off", "synco", "synco", "trip", "trip", "dot", "dot", "fake", "fake", "zig", "zig", "gcross", "hk", "hk", "hk2", "hk2", "dchord", "dchord", "holdtap", "holdtap"]];
const KIND = { A: "h", B: "h", C: "f", D: "f", E: "e" };
const WIN_P = .085, WIN_G = .21, PX = 300, SIDE = { A: -1, C: -1, B: 1, D: 1, E: 0 };      // seconds either side for 퍼펙트 / 굿; lane speed in px per second

/* ---------- sound: glong drum + ching cymbals, on the same clock as the notes ---------- */
let ac = null, out = null;
function audio() {
  try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .3; out.connect(ac.destination); } if (ac.state === "suspended") ac.resume(); } catch (e) { ac = null; }
  return ac;
}
const now = () => performance.now() / 1000;      // the game runs on the page clock; sounds are placed on the audio clock at the same moment
const at = (t) => Math.max(ac.currentTime, t + ac.currentTime - now());
function osc(t, f, d, v, type = "sine", f2) { if (!ac) return; t = at(t); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, freq, v, q = 1) { if (!ac) return; t = at(t); const n = Math.ceil(ac.sampleRate * d), buf = ac.createBuffer(1, n, ac.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.value = v; s.buffer = buf; s.connect(f); f.connect(g); g.connect(out); s.start(t); }
const SND = {
  glong: (t, v = 1) => { osc(t, 150, .32, .9 * v, "sine", 55); hiss(t, .04, 900, .25 * v); },
  thon:  (t) => { osc(t, 320, .12, .35, "triangle", 180); },
  ching: (t) => { osc(t, 2637, .5, .07, "sine"); osc(t, 3951, .35, .05, "sine"); hiss(t, .3, 7000, .12, 2); },
  chap:  (t) => { osc(t, 2637, .05, .06, "sine"); hiss(t, .05, 6000, .1, 2); },
  hit:   (t) => { osc(t, 120, .12, .8, "sine", 50); hiss(t, .08, 1200, .7, .8); },
  blk:   (t) => { hiss(t, .06, 2400, .6, 1.5); osc(t, 420, .06, .25, "square", 300); },
  boom:  (t) => { osc(t, 90, .4, 1, "sine", 35); hiss(t, .2, 500, .8, .7); },
};
const PI = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
function pipe(t, f, d, v = .075) {      // pi chawa: a nasal reed with a scoop up to the note and a quick vibrato
  if (!ac) return; t = at(t);
  const o = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), bp = ac.createBiquadFilter(), g = ac.createGain();
  o.type = "sawtooth"; o2.type = "square"; o2.detune.value = 9; bp.type = "bandpass"; bp.frequency.value = 1900; bp.Q.value = 1.6;
  for (const x of [o, o2]) { x.frequency.setValueAtTime(f * .93, t); x.frequency.exponentialRampToValueAtTime(f, t + .035); lg.connect(x.frequency); x.connect(bp); }
  lfo.frequency.value = 6.5; lg.gain.value = f * .014; lfo.connect(lg);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d);
  bp.connect(g); g.connect(out); for (const x of [o, o2, lfo]) { x.start(t); x.stop(t + d + .02); }
}
function sarama(t, spb) {      // one beat of the tune: it wanders up and down the scale, sometimes trilling
  const step = () => { G.pi = Math.max(0, Math.min(PI.length - 1, (G.pi ?? 3) + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); return PI[G.pi]; };
  const r = Math.random();
  if (r < .4) { pipe(t, step(), spb * .5); pipe(t + spb / 2, step(), spb * .5); }
  else if (r < .65) pipe(t, step(), spb * .98);
  else if (r < .88) { const a = step(), b = PI[Math.min(PI.length - 1, G.pi + 1)]; for (let i = 0; i < 4; i++) pipe(t + i * spb / 4, i % 2 ? b : a, spb / 4); }
}
const play = (k, t) => { if (ac) SND[k](t ?? now()); };

/* ---------- a round ---------- */
let G = null;
const lane = $("lane");
const timers = new Set();
const later = (ms, fn) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
function stopRound() { timers.forEach(clearTimeout); timers.clear(); if (G) { G.over = true; G.bars.forEach(b => b.els.forEach(e => e.remove())); } $("count").hidden = true; $("drill").hidden = true; $("coach").hidden = true; $("loot").hidden = true; held.clear(); $("app").classList.remove("drilling", "looting", "done"); root.querySelectorAll(".panel button.cue").forEach(b => b.classList.remove("cue")); }
function hud() {
  $("hpHim").style.width = Math.max(0, G.hp / G.hpMax * 100) + "%"; const cb = $("combo"); if (cb.textContent !== String(G.combo)) { cb.textContent = G.combo; cb.classList.remove("bump"); void cb.offsetWidth; if (G.combo) cb.classList.add("bump"); }
  root.querySelectorAll("#hearts i").forEach((e, i) => e.classList.toggle("off", i >= G.lives));
}
/* the walk-on (fight night, championship): the hall is dark, both walk out, the lamps come on, the camera goes to each face in turn, then back for the bell. a tap skips it */
let ent = null; const entC = { pos: new T.Vector3(), look: new T.Vector3() }, entV = new T.Vector3();
function entrance(sg) {
  for (const f of [me, him]) f.x0 = f.xHome - f.dir * 1.7;
  $("app").classList.add("entering"); $("dark").classList.add("on"); ent = { t: 0, t0: now(), lit: false, who: "", sg, home: { pos: camera.position.clone(), look: new T.Vector3(0, camera.position.y - .25, 0) } };
  entC.pos.copy(ent.home.pos); entC.look.copy(ent.home.look);
}
function entStep(dt) {
  const e = ent; e.t = now() - e.t0; const t = e.t, k = Math.min(1, t / 1.5), ease = 1 - Math.pow(1 - k, 2);
  for (const f of [me, him]) { f.x0 = f.xHome - f.dir * 1.7 * (1 - ease); f.base.position.y = k < 1 ? Math.abs(Math.sin(t * 9)) * .03 : 0; }
  if (t > 1.5 && !e.lit) { e.lit = true; $("dark").classList.remove("on"); const fl = $("flash"); fl.classList.remove("red", "on"); void fl.offsetWidth; fl.classList.add("on"); cheer(e.sg.crowd); buzz(30); }
  const who = t > 1.9 && t < 3.2 ? me : t >= 3.2 && t < 4.5 ? him : null, tp = e.home.pos, tl = e.home.look;
  for (const f of [me, him]) { const want = f === who ? -f.dir * .4 : f.yaw0; f.turn.rotation.y += (want - f.turn.rotation.y) * Math.min(1, dt * 7); }
  if (who) { const hb = who.B.Head || who.B.Neck; who.sc.updateMatrixWorld(true); hb.getWorldPosition(entV); entV.y += .04; entC.look.lerp(entV, Math.min(1, dt * 6)); entC.pos.lerp(entV.clone().add(new T.Vector3(0, .05, 2.3)), Math.min(1, dt * 6));
    const name = who === me ? "나" : e.sg.foe; if (e.who !== name) { e.who = name; const p = $("plate"); p.textContent = name; p.classList.add("on"); } }
  else { entC.look.lerp(tl, Math.min(1, dt * 5)); entC.pos.lerp(tp, Math.min(1, dt * 5)); if (e.who) { e.who = ""; $("plate").classList.remove("on"); } }
  camera.position.copy(entC.pos); camera.lookAt(entC.look);
  if (t > 5.2) start(true);
}
const DRILL = [
  { key: "jab", say: "잽 · 왼손", n: 2 }, { key: "cross", say: "크로스 · 오른손", n: 2 }, { key: "teep", say: "앞차기 · 왼발", n: 2 }, { key: "knee", say: "니킥 · 오른발", n: 2 },
  { key: "guard", say: "가드 · 가운데", n: 2 }, { key: "onetwo", say: "원투 · 왼손 다음 오른손", n: 2 }, { key: "elbow", say: "엘보 · 두 손 같이", n: 2 }, { key: "round", say: "돌려차기 · 왼발 꾹", n: 2 } ];
function drillShow() {
  const d = G.drill, q = G.test, st = d && DRILL[d.i]; $("drillSkip").hidden = !d;
  if (q) { $("drillI").textContent = "테스트 · " + Math.min(q.marks.length + 1, q.n) + " / " + q.n + " · " + q.need + "개 맞히면 통과"; $("drillS").textContent = q.n + "개 기술을 뽐내보자"; $("drillN").textContent = q.marks + "○".repeat(q.n - q.marks.length); }
  else { $("drillI").textContent = "동작 익히기 · " + Math.min(d.i + 1, DRILL.length) + " / " + DRILL.length; $("drillS").textContent = st ? st.say : "준비 끝"; $("drillN").textContent = st ? "●".repeat(d.n) + "○".repeat(st.n - d.n) : ""; }
  const ks = st ? PAT[st.key].notes.map(n => n[0]) : []; root.querySelectorAll(".panel button[data-k]").forEach(b => b.classList.toggle("cue", ks.includes(b.dataset.k))); }      // in the drills the pads to press are ringed; not in the test
const TEST = ["jab", "cross", "teep", "knee", "guard", "onetwo", "elbow", "round", "otk"];      // the test walks through nine moves, one each, in this order
function testMark(ok) {
  const q = G.test; if (!q || q.marks.length >= q.n) return; q.marks += ok ? "●" : "✕"; if (ok) q.ok += 1; drillShow();
  if (q.marks.length >= q.n) later(800, testEnd);
}
function testEnd() {
  if (!G || G.over || !G.test) return; const q = G.test;
  if (q.ok >= q.need) { $("drill").hidden = true; return win(); }
  G.over = true; G.bars.forEach(b => b.els.forEach(e => e.remove())); $("drill").hidden = true;
  later(400, () => { $("resT").textContent = "조금만 더"; $("resP").innerHTML = `테스트 <b>${q.ok}</b> / ${q.n} · ${q.need}개 이상이면 통과`; $("result").hidden = false; sfx("tap"); });
}
function drillOk(bar) {
  const d = G.drill, s = DRILL[d.i]; if (!s || bar.key !== s.key) return; d.n += 1; drillShow(); buzz(12); if (d.n < s.n) return;
  d.i += 1; d.n = 0; SND.ching(now()); buzz(30);
  G.bars.forEach(b => { if (b !== bar && b.state === "wait" && b.notes.length && b.notes.every(n => !n.st)) { b.state = "skip"; b.notes.forEach(n => { n.st = -2; }); b.els.forEach(e => e.remove()); } });      // the ones already falling for the move just learnt go
  drillShow();
  if (d.i >= DRILL.length) { later(900, () => { if (G && G.drill) moveText("이제 테스트"); }); later(2200, () => { if (G && G.drill) start(true); }); }
}
function start(skipIn) {
  stopRound(); $("intro").hidden = $("result").hidden = $("belt").hidden = true; audio(); pickFoe(); ent = null; $("app").classList.remove("entering"); $("dark").classList.remove("on"); $("plate").classList.remove("on"); layout();
  for (const f of [me, him]) { f.fall = 0; f.down = 0; f.ln = -1; f.hop = -1; f.base.position.y = 0; f.push = 0; f.pose = 0; f.show = 0; f.tilt.rotation.set(0, 0, 0); f.turn.rotation.y = f.yaw0; f.turnTo = null; f.front = null; f.x0 = f.xHome;
    if (f.fightGuard) { f.guard = f.fightGuard; f.fightGuard = null; f.guard.reset().play(); f.guard.crossFadeFrom(f.cur, .2, false); f.cur = f.guard; } }
  const sg = STAGE[stageKey];
  setBg(stageKey); $("foe").textContent = sg.foe;
  if (!skipIn && sg.crowd && !reduceMotion) { face("calm"); beltOn(false); dress(); return entrance(sg); }      // the two bigger stages open with a walk-on
  const t0 = now() + .4, solo = stageKey === "easy", drill = false;      // training camp: straight to the test (the slow move-by-move drills were dropped; DRILL is kept in case they come back)
  G = { sg, hpMax: sg.hp, livesMax: sg.lives, hp: sg.hp, lives: sg.lives, combo: 0, best: 0, done: 0, bars: [], next: t0, beat: 0, bpm: sg.bpm, over: false, t0, bt: [], fv: 0, fever: 0 };
  $("app").classList.remove("fever", "rushing"); $("rush").hidden = true; gauge();
  $("hearts").innerHTML = "<b>나</b>" + "<i>♥</i>".repeat(G.livesMax);
  hud(); face("calm"); herFace("Determined"); herUntil = 0; beltOn(false); dress();
  $("app").classList.toggle("drilling", solo); $("drill").hidden = !solo || !skipIn;      // the first time in, the panel waits for the boss to finish
  if (solo) { G.solo = true; him.base.visible = him.shadow.visible = false; me.turn.rotation.y = SOLO_YAW; me.turnTo = SOLO_YAW; me.x0 = 0;      // on her own: in the middle, facing out
    if (drill) { G.drill = { i: 0, n: 0 }; G.bpm = 92; } else { G.test = { n: TEST.length, need: 7, made: 0, ok: 0, marks: "" }; G.bpm = 100; }
    drillShow(); }
  if (solo && !skipIn) { G.next += COACH_S; const c = $("coach"); c.hidden = false; c.classList.remove("off"); later((COACH_S - .4) * 1000, () => c.classList.add("off")); later(COACH_S * 1000, () => { c.hidden = true; if (G && !G.over) $("drill").hidden = false; }); }      // the first time in, the boss has a word; a retry goes straight in
  addBar(true);      // a bar to count in
}
const COACH_S = 2.8;
/* slots are made a little ahead: two or three beats each (four to count in, or after she goes down), the pattern on their first beats */
function addBar(countIn) {
  const spb = 60 / G.bpm, bar = { t: G.next, spb, notes: [], els: [], pat: null, state: "wait", beats: countIn ? 4 : 2 };
  if (!countIn && !G.rest && G.rushQ) { G.rushQ = false; bar.rush = true; bar.beats = 8; }      // he is reeling: eight beats with no notes at all, just hit him as fast as she can
  else if (!countIn && !G.rest && !(G.drill && !DRILL[G.drill.i]) && !(G.test && G.test.made >= G.test.n)) {
    const up = G.sg.lvl > 2 ? 2 : G.sg.lvl > 1 ? 1 : 0, lvl = Math.min(G.sg.lvl, G.done < 3 - up ? Math.min(1, G.sg.lvl - 1) : G.done < 7 - up * 2 ? 1 : G.done < 11 - up * 3 ? 2 : 3), pool = POOLS[lvl];      // each stage warms up on the one below it, the harder ones for less long
    let key = pool[Math.floor(Math.random() * pool.length)]; if (key === G.lastKey && Math.random() < .6) key = pool[Math.floor(Math.random() * pool.length)];
    if (G.force) key = G.force;      // test: one technique over and over
    if (G.drill) key = DRILL[G.drill.i].key;
    else if (G.test) { key = TEST[G.test.made % TEST.length]; G.test.made += 1; }
    G.lastKey = key; bar.pat = PAT[key]; bar.key = key; bar.beats = BEATS[key] + (G.drill ? 2 : G.test ? 1 : 0);
    bar.notes = bar.pat.notes.map(([L, b, h]) => ({ L, t: bar.t + b * spb, st: 0, end: h ? bar.t + (b + h) * spb : 0 }));
    let prev = null;
    for (const n of bar.notes) { const e = document.createElement("div"); e.className = "note " + KIND[n.L] + (n.L === "B" || n.L === "D" ? " r" : ""); e.innerHTML = ICON[KIND[n.L]] + (n.L === "E" ? "가드" : ""); lane.append(e); n.el = e; bar.els.push(e);
      if (n.end) { e.classList.add("hold"); e.style.height = (40 + (n.end - n.t) * PX) + "px"; const f = document.createElement("b"); e.prepend(f); n.fill = f; }
      if (prev && n.t - prev.t > spb * .75) { const tie = document.createElement("div"); tie.className = "tie"; lane.append(tie); bar.els.push(tie); bar.tie = { el: tie, a: prev, b: n }; }      // a long beat between: drawn as a little tie
      prev = n; }
    if (bar.pat.guard) bar.atk = bar.notes[0].t;
    if (bar.notes.length > 1 || bar.notes[0].end) bar.tech = true;      // a technique: its name and keys show in the "next" plaque, never falling (only the guard bar falls through the middle)
  }
  if (G.rest) { bar.beats = 4; G.rest = false; }
  const line = document.createElement("div"); line.className = "bar"; lane.append(line); bar.els.push(line); bar.line = line;
  for (let i = 0; i < bar.beats; i++) { const t = bar.t + i * spb, k = G.beat + i; (k % 2 ? SND.thon : SND.glong)(t, k % 4 ? .7 : 1); (k % 2 ? SND.ching : SND.chap)(t); SND.chap(t + spb / 2); sarama(t, spb); G.bt.push(t); }      // glong on 1 and 3, ching on 2 and 4
  if (countIn) bar.count = true;
  G.bars.push(bar); G.next = bar.t + bar.beats * spb; G.beat += bar.beats;
}
function padDown(L) { const b = root.querySelector(`.panel button[data-k=${L}]`); if (!b) return; b.classList.add("down");
  const r = document.createElement("i"); r.className = "rip"; b.append(r); setTimeout(() => r.remove(), 360);
  try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
function padUp(L) { const b = root.querySelector(`.panel button[data-k=${L}]`); if (b) b.classList.remove("down"); }
function padGood(L) { const b = root.querySelector(`.panel button[data-k=${L}]`); if (!b) return; b.classList.remove("good"); void b.offsetWidth; b.classList.add("good"); }
/* every press throws something right away; on a note it lands, off the beat he just takes it on his gloves */
const QUICK = { A: "MuayThai_Jab", B: "MuayThai_Cross", C: "MuayThai_Front_Kick", D: "MuayThai_Knee" }, NOTE_DMG = { A: 6, B: 7, C: 8, D: 9 }, LEAD = .07;
function snap(f, name, ts = 1.45) {      // the strike starts just short of contact, so it lands with the press
  const a = f.A[name]; if (!a) return; strike(f, name, ts); a.time = Math.max(0, a.getClip().duration * .44 - LEAD * ts); f.ln = .3; f.lnD = .32; f.lnA = .2;
}
function press(L, auto) {
  if (auto) { padDown(L); setTimeout(() => padUp(L), 90); }
  if (!G || G.over || me.fall) return;
  const t = now(); let best = null;
  for (const bar of G.bars) for (const n of bar.notes) if (!n.st && n.L === L && Math.abs(n.t - t) < WIN_G && (!best || Math.abs(n.t - t) < Math.abs(best.n.t - t))) best = { n, bar };
  if (!best) { if (G.rush && t < G.rush.end) return rushHit(L);
    let near = null, other = false;      // nothing to hit: say whether it was the timing or the button, so the rule can be felt
    for (const bar of G.bars) for (const n of bar.notes) { if (n.st) continue; const d = t - n.t; if (n.L === L) { if (Math.abs(d) < .55 && (near === null || Math.abs(d) < Math.abs(near))) near = d; } else if (Math.abs(d) < WIN_G) other = true; }
    if (near !== null) judge(near < 0 ? "너무 빨라" : "너무 늦어", "m"); else if (other) judge("다른 버튼", "m");
    return swing(L); }
  const { n, bar } = best, off = t - n.t, perfect = Math.abs(off) < WIN_P;
  judge(perfect ? "퍼펙트" : off < 0 ? "굿 · 빠름" : "굿 · 늦음", perfect ? "p" : "g"); ring(L); padGood(L); buzz(perfect ? 22 : 12);
  if (n.end) { n.st = 3; n.el.classList.add("holding"); charge(n); strike(me, "Block", .9); return; }      // a long note: she coils up while it is held
  noteDone(n, bar, perfect);
}
/* 연타 찬스: every press is a hit. the more she lands, the harder the last one */
function rushOn(bar) { bar.on = true; G.rush = { t0: now(), end: bar.t + (bar.beats - 1.5) * bar.spb, n: 0 }; $("app").classList.add("rushing"); $("rush").hidden = false; $("rushN").textContent = "0 HIT"; shout("연타 찬스!"); cheer(); faceFor("strain", 4); strike(him, "Hit", .7); }
function rushHit(L) {
  const r = G.rush; r.n += 1; buzz(8); const k = QUICK[L] ? L : r.n % 2 ? "A" : "B"; padGood(L); ring(k);
  snap(me, QUICK[k], 2); me.lnA = .12;
  G.hp = Math.max(1, G.hp - 3); G.combo += 1; G.best = Math.max(G.best, G.combo); hud();
  spark(me, him); him.push = .06; if (r.n % 2) strike(him, "Hit", 1.6); shake = Math.max(shake, .14); freeze = .025;
  hiss(now(), .06, 1200 + r.n * 40, .5, .8); osc(now(), 150 + Math.min(r.n, 30) * 14, .07, .3, "square", 90);
  const el = $("rushN"); el.textContent = r.n + " HIT"; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
}
function rushOff() {
  const r = G.rush; G.rush = null; $("app").classList.remove("rushing"); $("rush").hidden = true; if (!r.n) return;
  moveText(r.n + " HIT 피니시!"); snap(me, "Elbow", 1.15); me.lnA = .4; me.lnD = .5; me.ln = .22; later(LEAD * 1000 + 30, () => impact(8 + Math.min(40, r.n * 2), true, true));
}
function swing(L) {
  if (L === "E") { strike(me, "Block", 1.6); osc(now(), 300, .05, .2, "triangle", 200); return; }
  snap(me, QUICK[L]); herFaceFor("Fighting", .45); hiss(now(), .09, 1800, .35, .7);
  later(LEAD * 1000, () => { if (!G || G.over || G.solo) return; spark(me, him, true); him.push = .04; osc(now(), 240, .05, .3, "triangle", 150); });
}
function impact(dm, perfect, big) {
  if (!G || G.over) return;
  if (G.solo) { hiss(now(), .09, 1800, .3, .7); return; }      // nobody there: the air whistles
  if (G.fever) dm = Math.round(dm * 1.5);
  const h0 = G.hp; G.hp -= dm; for (const f of [2 / 3, 1 / 3]) if (h0 > G.hpMax * f && G.hp <= G.hpMax * f && G.hp > 0) G.rushQ = true;
  hud(); hit(him, "-" + dm); strike(him, "Hit", 1.1); faceFor("strain", .5); play(big ? "boom" : "hit"); if (perfect) SND.ching(now());
  if (big) { shake = .45; freeze = .15; try { navigator.vibrate && navigator.vibrate([20, 30, 40]); } catch (e) {} }
  if (G.hp <= 0) { freeze = .55; shake = .6; shout("K.O!!"); cheer(); win(); }
}
function noteDone(n, bar, perfect) {
  n.st = 1; n.el.classList.add("hit"); G.combo += 1; G.best = Math.max(G.best, G.combo); hud();
  osc(now(), PI[G.combo % PI.length] / 2, .1, .22, "triangle");      // each hit rings a step up the tune's own scale
  if (!G.fever && !G.solo) { G.fv = Math.min(1, G.fv + (perfect ? .075 : .05)); if (G.fv >= 1) feverOn(); gauge(); }
  if (G.combo % 10 === 0 && !G.solo) { shout(G.combo + " 콤보!"); cheer(); }
  if (G.combo % 15 === 0 && G.lives < G.livesMax) { G.lives += 1; hud(); pop(me, "♥+1", "good"); }      // a long run earns a heart back
  const last = bar.notes.every(x => x.st === 1), fin = last && (bar.notes.length > 1 || !!n.end);      // the note that finishes a combo throws the combo's own move
  if (n.L === "E") strike(me, "Block", 1.4);
  else if (!fin && !bar.pat.chord) { snap(me, QUICK[n.L]); later(LEAD * 1000, () => impact(NOTE_DMG[n.L] + (perfect ? 2 : 0), perfect)); }
  if (last) landed(bar, fin);
}
function release(L) {
  if (!G || G.over) return;
  for (const bar of G.bars) for (const n of bar.notes) if (n.st === 3 && n.L === L) {
    if (now() >= n.end - .22) { padGood(L); noteDone(n, bar, true); } else { n.st = -1; n.el.classList.remove("holding"); n.el.classList.add("miss"); miss(n, bar, "너무 빨리 뗐어!"); } }
}
/* fever: a full gauge sets the gym alight for a while: harder hits, louder drums */
function gauge() { $("fv").style.width = (G.fever ? 100 : G.fv * 100) + "%"; }
function feverOn() { G.fever = now() + 9; $("app").classList.add("fever"); shout("피버!!"); cheer(); gauge(); }
function feverOff() { G.fever = 0; G.fv = 0; $("app").classList.remove("fever"); gauge(); }
function shout(txt) { const el = document.createElement("div"); el.className = "shout"; el.textContent = txt; $("app").append(el); setTimeout(() => el.remove(), 1000); }
function cheer(c) { if (!ac) return; const t = now(), lv = (c !== undefined ? c : G ? G.sg.crowd : 1) + 1; if (lv < 2) return;      // nobody watches in the gym; the title fight has the loudest crowd
  if (lv > 2) { hiss(t, 1.8, 1000, .6, .3); hiss(t + .1, 1.5, 3200, .35, .5); } hiss(t, 1.1, 1400, .5, .4); hiss(t + .05, .9, 2600, .3, .6); for (let i = 0; i < 3; i++) osc(t + i * .07, PI[3 + i * 2], .25, .12, "triangle"); }
function charge(n) { if (!ac) return; const t = now(), d = Math.max(.1, n.end - t); osc(t, 220, d, .12, "sawtooth", 660); }      // a rising hum while it is held
function tick() { if (ac) osc(now(), 900, .04, .08, "square"); }
function ring(L) { const rs = L === "E" ? [$("ring"), $("ringF")] : [$(SIDE[L] > 0 ? "ringF" : "ring")]; for (const r of rs) flashRing(r); }
function flashRing(r) { r.classList.add("flash"); setTimeout(() => r.classList.remove("flash"), 90); }
/* a tick in the hand: the vibration api where there is one; on iphones, flipping a hidden switch gives the system's own tick */
const hapSw = document.createElement("label"); hapSw.innerHTML = '<input type="checkbox" switch>'; hapSw.style.cssText = "position:absolute;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none"; $("app").append(hapSw);
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); else hapSw.click(); } catch (e) {} }
function judge(txt, cls) { const j = $("judge"); j.textContent = txt; j.className = "judge " + cls; clearTimeout(judge.t); judge.t = setTimeout(() => { j.textContent = ""; }, 650); }
function moveText(txt, bad) { const m = $("move"); m.textContent = txt; m.className = "move" + (bad ? " bad" : ""); void m.offsetWidth; m.classList.add("on"); }
function miss(n, bar, why) {
  if (n && !n.st) { n.st = -1; n.el.classList.add("miss"); }      // only the note that was missed is lost; the rest of the bar can still be hit
  G.combo = 0; hud(); judge(why || "놓침", "m");
  if (G.solo) { if (G.test && bar.key && bar.state === "wait") { bar.state = "fail"; testMark(false); } return; }      // on her own: no hearts lost; in the test it counts as a miss
  if (bar.state !== "wait") return; bar.state = "fail"; if (!G.fever) { G.fv = Math.max(0, G.fv - .2); gauge(); }
  if (bar.pat && bar.pat.guard) { later(Math.max(0, (bar.atk - now()) * 1000), () => { if (G && !G.over) ouch(); }); return; }      // his strike was already coming
  counter(.05);
}
function landed(bar, fin) {
  bar.state = "ok"; G.done += 1; const p = bar.pat;
  if (G.solo) { moveText(p.label + "!"); if (fin) snap(me, p.then || p.clip, 1.15); return G.drill ? drillOk(bar) : testMark(true); }
  if (p.guard) { moveText("막았다!"); later(Math.max(0, (bar.atk - now()) * 1000), () => { me.push = .08; play("blk"); spark(him, me, true); freeze = .06; shake = .12; }); return; }
  moveText(p.label + "!"); herFaceFor("Satisfied", .9);
  if (fin) { snap(me, p.then || p.clip, 1.15); me.lnA = .4; me.lnD = .5; me.ln = .22; if (p.hop) { me.hop = .15; me.hopA = p.hop; } later(LEAD * 1000 + 30, () => impact(p.dmg, true, true)); }
}
/* he answers a missed note: a punch or a kick that lands */
function counter(delay) {
  const k = ["MuayThai_Jab", "MuayThai_Cross", "MuayThai_Front_Kick", "MuayThai_Knee", "Roundhouse", "Hook"][Math.floor(Math.random() * 6)];
  later(delay * 1000, () => { if (!G || G.over) return; snap(him, k, 1.35); faceFor("fierce", .6);
    later(LEAD * 1000, () => { if (!G || G.over) return; ouch(); }); });
}
function ouch() {
  G.lives -= 1; hud(); buzz([45, 40, 45]); hit(me, G.lives > 0 ? "아얏!" : "K.O", true); play(G.lives > 0 ? "hit" : "boom"); if (G.lives <= 0) { moveText("K.O", true); lose(); }
}
const knockdown = ouch;
function lose() {
  G.over = true; $("app").classList.remove("fever", "rushing"); $("rush").hidden = true; me.fall = .001; faceUntil = Infinity; face("calm"); herFace("Determined"); herUntil = Infinity;
  later(1500, () => { $("resT").textContent = "K.O… 졌다"; $("resP").innerHTML = `상대 남은 체력 <b>${Math.round(Math.max(0, G.hp) / G.hpMax * 100)}%</b> · 최고 콤보 <b>${G.best}</b><br>노트를 놓치면 한 대 맞아요`; $("result").hidden = false; sfx("tap"); });
}
/* the bout is won: she turns to face us, drops the guard and stands. me.front is that heading; the prize spin turns round it */
function standFront() {
  const p = me.base.getWorldPosition(new T.Vector3()), c = camera.position; me.front = Math.atan2(c.x - p.x, c.z - p.z); me.pose = .001; me.show = 0;
  const idle = me.A.Idle; if (idle && me.guard !== idle) { me.fightGuard = me.guard; me.guard = idle; idle.reset().play(); idle.crossFadeFrom(me.cur, .35, false); me.cur = idle; }
}
function win() {
  G.over = true; $("app").classList.add("done"); $("app").classList.remove("fever", "rushing"); $("rush").hidden = true; G.bars.forEach(b => b.els.forEach(e => e.remove())); him.fall = .001; face("strain"); faceUntil = Infinity; herFace("Happy"); herUntil = Infinity; play("boom");
  standFront();      // she drops her guard, turns to us and stands: the prizes go on her like that
  const hard = stageKey === "hard", n = WON.set(stageKey), sg = G.sg; if (hard) { try { localStorage.setItem("fightBelts", String(n)); } catch (e) {} }
  buzz(90); const keys = Object.keys(STAGE), nextK = keys[keys.indexOf(stageKey) + 1], stats = (G.test ? `${sg.name} 통과 · 테스트 <b>${G.test.ok}</b> / ${G.test.n}` : `${sg.name} 클리어 · 최고 콤보 <b>${G.best}</b> · 맞은 횟수 <b>${G.livesMax - G.lives}</b>`) + (n > 1 ? ` · <span>${n}번째 우승</span>` : "");
  const card = (h, p, belt, btns) => { $("beltSvg").style.display = belt ? "" : "none"; $("beltH").textContent = h; $("beltP").innerHTML = p; const row = $("belt").querySelector(".row"); row.replaceChildren();
    for (const [txt, go, alt] of btns) { const b = document.createElement("button"); b.type = "button"; if (alt) b.className = "alt"; b.textContent = txt; b.addEventListener("click", go); row.append(b); } $("belt").hidden = false; sfx("select"); };
  const next = () => card(nextK ? `다음 상대 · ${STAGE[nextK].foe}` : "챔피언 등극", nextK ? `무대 · ${STAGE[nextK].name}` : stats, hard, [["지구로", () => { sfx("tap"); exit(); }, true], nextK ? ["다음 단계로", () => { sfx("select"); stageKey = nextK; start(); }] : ["처음으로", () => { sfx("select"); menu(); }]]);
  /* the prizes come up as tiles along the top. a tap puts that one on her: she opens her arms and turns once to show it. the next card comes after the last one */
  const items = LOOT[stageKey].filter(([k]) => k === "belt" ? !!belt.her : k === "medal" ? !!gear.medal : gear[k].length > 0), first = n === 1;
  if (!items.length) return later(1800, next);
  if (first) { items.forEach(([k]) => held.add(k)); dress(); }
  later(1800, () => { const row = $("lootRow"); row.replaceChildren(); $("lootP").innerHTML = stats; let left = items.length, seq = 0;
    for (const [k, name, bone, dist] of items) { const b = document.createElement("button"); b.type = "button"; b.className = "lt"; const src = thumb(k, bone, dist);
      b.innerHTML = `${src ? `<img alt="" src="${src}">` : `<i></i>`}<span>${name}</span><em>획득</em>`;
      b.addEventListener("click", () => { if (!me || !G || G.sg !== sg) return; const fresh = !b.classList.contains("on"); b.classList.add("on"); b.querySelector("em").textContent = "착용";
        held.delete(k); if (k === "belt") beltOn(true); else dress(); if (!me.show) me.armQ = null; me.show = .001; pop(me, name, "good"); buzz(30); sfx("find");
        if (fresh) left -= 1; if (!left) { const id = ++seq; later(2300, () => { if (id !== seq || !G || G.sg !== sg) return; $("loot").hidden = true; $("app").classList.remove("looting"); next(); }); } });
      row.append(b); }
    $("loot").hidden = false; $("app").classList.add("looting"); sfx("select"); });
}
function hit(f, txt, bad) { spark(f === me ? him : me, f); freeze = .09; if (f === me && !me.fall) strike(me, "Hit", 1); f.push = .14; pop(f, txt, bad || f === me ? "bad" : "good"); const fl = $("flash"); fl.classList.toggle("red", f === me); fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); shake = .25; }
/* where it landed: the attacker's fist, elbow, knee or foot nearest the other one's head and body */
const LIMBS = ["Hand_L", "Hand_R", "Forearm_L", "Forearm_R", "Foot_L", "Foot_R", "Shin_L", "Shin_R"];
const vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3(), qA = new T.Quaternion(), eA = new T.Euler();
const ARMS = [["UpperArm_L", 1.1], ["UpperArm_R", -1.1], ["Forearm_L", 0], ["Forearm_R", 0]];      // arms out to the sides, elbows straight
function spark(att, def, blocked) {
  att.sc.updateMatrixWorld(true); def.sc.updateMatrixWorld(true);
  const tgt = (def.B.Spine || def.B.Hips).getWorldPosition(vB); let best = null, bd = 1e9;
  for (const n of LIMBS) { const b = att.B[n]; if (!b) continue; b.getWorldPosition(vA); const d = vA.distanceTo(tgt); if (d < bd) { bd = d; best = vA.clone(); } }
  if (!best) return; best.lerp(tgt, .35); best.project(camera);
  const el = document.createElement("div"); el.className = "spark" + (blocked ? " blk" : "");
  el.style.left = ((best.x + 1) / 2 * stage.clientWidth) + "px"; el.style.top = ((1 - best.y) / 2 * stage.clientHeight) + "px"; $("app").append(el); setTimeout(() => el.remove(), 420);
}
/* a little word floating up from a fighter's head */
function pop(f, txt, cls) {
  const p = new T.Vector3(); f.base.getWorldPosition(p); p.y += 2.5; p.project(camera);
  const el = document.createElement("div"); el.className = "fx " + (cls || ""); el.textContent = txt;
  el.style.left = ((p.x + 1) / 2 * stage.clientWidth) + "px"; el.style.top = ((1 - p.y) / 2 * stage.clientHeight) + "px"; $("app").append(el); setTimeout(() => el.remove(), 850);
}
root.querySelectorAll(".panel button").forEach(b => { const L = b.dataset.k;
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} padDown(L); press(L); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => { if (!b.classList.contains("down")) return; padUp(L); release(L); });
  b.addEventListener("contextmenu", (e) => e.preventDefault()); });
const KEYS = { a: "A", b: "B", c: "C", d: "D", e: "E", f: "A", j: "B", v: "C", n: "D", " ": "E" };
addEventListener("keydown", (e) => { if (!shown || e.repeat) return; const L = KEYS[e.key.toLowerCase()]; if (!L) return; e.preventDefault(); padDown(L); press(L); });
addEventListener("keyup", (e) => { if (!shown) return; const L = KEYS[e.key.toLowerCase()]; if (!L) return; padUp(L); release(L); });
function menu() {      // pick a stage: each has its own prize
  stopRound(); $("result").hidden = $("belt").hidden = true; const w = WON.get(), box = $("stages"); box.replaceChildren();
  let open = true; for (const k in STAGE) { const sg = STAGE[k], b = document.createElement("button"), can = open; open = !!w[k]; b.type = "button"; b.className = "stage" + (w[k] ? " won" : "") + (can ? "" : " shut"); b.disabled = !can;      // each stage opens once the one before it is won
    const go = can && !w[k]; if (go) b.classList.add("go");
    b.innerHTML = `<div><b>${sg.name}</b><span>${k === "easy" && !w[k] ? "연습 · 테스트" : "보상 · " + sg.prize}</span></div><em>${!can ? "잠김" : w[k] ? "완료" : "도전"}</em>`; b.addEventListener("click", () => { sfx("select"); stageKey = k; start(); }); box.append(b); }
  $("intro").hidden = false; if (me) { beltOn(false); dress(); }
}
$("again").addEventListener("click", () => { sfx("select"); start(true); });      // a retry goes straight to the bell
$("drillSkip").addEventListener("click", (e) => { e.stopPropagation(); sfx("select"); start(true); });
$("again2").addEventListener("click", () => { sfx("select"); menu(); });

/* ---------- the chart, every frame ---------- */
function chart() {
  if (!G || G.over) return;
  const t = now();
  while (G.next < t + 3) { if (!G.solo && G.done && G.done % 4 === 0 && G.bpmAt !== G.done) { G.bpmAt = G.done; G.bpm = Math.min(G.sg.top, G.bpm + 4); } addBar(false); }      // speeds up as she goes
  const W = lane.clientWidth; let nextBar = null;
  while (G.bt.length && G.bt[0] <= t) { G.bt.shift(); bop = 1; if (G.fever) { SND.glong(t, .8); SND.chap(t + .12); SND.chap(t + .24); } }      // every beat the whole ring bounces
  if (G.fever && t > G.fever) feverOff();
  for (const bar of G.bars) {
    const H = lane.clientHeight, HY = H - 34, X = (n) => SIDE[n.L] < 0 ? 38 : SIDE[n.L] > 0 ? W - 38 : 76, Y = (tt) => HY - Math.max(-.25, tt - t) * PX;      // left-side notes fall down the left lane, right-side ones down the right
    for (const n of bar.notes) { if (n.st === -2) continue;
      if (n.st === 3) { const h = 40 + Math.max(0, n.end - t) * PX; n.el.style.height = h + "px"; n.el.style.translate = `${X(n)}px ${HY - (h - 40)}px`;
        if (t >= n.end) { n.el.classList.remove("holding"); padGood(n.L); noteDone(n, bar, true); } continue; }      // held: its tail runs down into the ring
      if (n.st !== 1) { const y = Y(n.t); if (n.L === "E") { n.el.style.width = (W - 152) + "px"; n.el.style.translate = `76px ${y}px`; }      // the guard is a bar right across, between the lanes
        else n.el.style.translate = `${X(n)}px ${n.end ? y - (n.end - n.t) * PX : y}px`; }
      if (G.auto && !n.st && t > n.t - .05 && Math.random() < (G.autoP ?? 1)) press(n.L, true);      // test autoplay
      if (!n.st && t > n.t + WIN_G) miss(n, bar); }
    if (bar.rush) { if (!bar.on && t >= bar.t - .1) rushOn(bar);
      if (G.rush && bar.on) { $("rushT").style.width = Math.max(0, (G.rush.end - t) / (G.rush.end - G.rush.t0) * 100) + "%"; if (G.auto && t - (G.rush.last || 0) > .11) { G.rush.last = t; press(G.rush.n % 2 ? "B" : "A", true); } if (t >= G.rush.end) rushOff(); } }
    if (bar.tie) { const ya = Y(bar.tie.a.t), yb = Y(bar.tie.b.t); bar.tie.el.style.translate = `${X(bar.tie.a)}px ${Math.min(ya, yb)}px`; bar.tie.el.style.height = Math.abs(ya - yb) + "px"; }
    if (bar.tech && !nextBar && bar.state === "wait" && bar.notes[0].t - t < 2.6) nextBar = bar;
    if (bar.atk && !bar.atkGo && !G.solo) { if (!bar.atkK) bar.atkK = ["MuayThai_Jab", "MuayThai_Cross", "MuayThai_Front_Kick", "Hook", "MuayThai_Knee", "Roundhouse"][Math.floor(Math.random() * 6)];
      const dd = him.A[bar.atkK] ? him.A[bar.atkK].getClip().duration / 1.35 : .5;
      if (t > bar.atk - dd * .44) { bar.atkGo = true; attack(him, bar.atkK, 1.35); faceFor("fierce", dd + .3); } }      // he comes in so his strike meets her on the beat
    if (bar.count) { const i = Math.floor((t - bar.t) / bar.spb); const c = $("count"); if (i >= 0 && i < 4) { c.hidden = false; c.textContent = ["3", "2", "1", G.solo ? "시작!" : "파이트!"][i]; } else if (i >= 4) { c.hidden = true; bar.count = false; } }
  }
  if (nextBar !== G.nextBar) { G.nextBar = nextBar; const el = $("next"); el.hidden = !nextBar;
    if (nextBar) { const p = nextBar.pat, ns = p.notes; el.innerHTML = `<b>${p.label}</b>` + ns.map((n, i) => `${i ? `<em>${ns[i][1] === ns[i - 1][1] ? "+" : "›"}</em>` : ""}<i class="${KIND[n[0]]}${SIDE[n[0]] > 0 ? " r" : ""}">${ICON[KIND[n[0]]]}</i>${n[2] ? "<em>꾹</em>" : ""}`).join(""); } }
  G.bars = G.bars.filter(bar => { if (bar.t + bar.beats * bar.spb < t - 1) { bar.els.forEach(e => e.remove()); return false; } return true; });
  if (W) {}
}

/* ---------- loop ---------- */
const clock = new T.Clock();
let shown = false, raf = 0, shake = 0, freeze = 0, bop = 0;
function frame() {
  raf = shown ? requestAnimationFrame(frame) : 0;
  const dt = Math.min(.05, clock.getDelta()), t = clock.elapsedTime;
  chart();
  if (faceUntil && t > faceUntil) { face("calm"); faceUntil = 0; }
  if (herUntil && t > herUntil) { herFace("Determined"); herUntil = 0; }
  for (const f of [me, him]) { if (!f) continue;
    f.mixer.update(freeze > 0 ? 0 : dt);
    f.push *= Math.pow(.02, dt); let ln = 0; if (f.ln >= 0) { f.ln += dt / f.lnD; ln = Math.sin(Math.PI * Math.min(1, f.ln * 1.15)) * (f.lnA || .2); if (f.ln >= 1) f.ln = -1; }
    f.base.position.x = f.x0 - f.dir * f.push + f.dir * Math.max(0, ln);
    if (G && G.solo && f === me && !G.over && f.turnTo != null && !f.show && !f.pose) f.turn.rotation.y += (f.turnTo - f.turn.rotation.y) * Math.min(1, dt * 16);
    if (G && G.solo && f === me && !G.over) { f.base.position.x = f.x0; f.base.position.z = Math.max(0, ln) * .5; } else f.base.position.z = 0;      // drilling: the step goes towards us
    if (f.hop >= 0) { f.hop += dt / .42; f.base.position.y = Math.sin(Math.PI * Math.min(1, f.hop)) * (f.hopA || .38); if (f.hop >= 1) { f.hop = -1; f.base.position.y = 0; } }      // off the mat for the flying knee      // knocked back a step, then back in
    if (f.show) { f.show = Math.min(1, f.show + dt / 1.7); const u = f.show, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, open = Math.min(1, u / .15) * Math.min(1, (1 - u) / .15), a = open * open * (3 - 2 * open);      // showing a prize: arms open, once round
      f.turn.rotation.y = (f.front ?? f.yaw0) + e * Math.PI * 2;
      if (!f.armQ) f.armQ = ARMS.map(([nm]) => f.B[nm] && f.B[nm].quaternion.clone());      // where her arms were: standing at ease no clip holds them, so they are put back by hand
      ARMS.forEach(([nm, z], i) => { const b = f.B[nm]; if (b && f.armQ[i]) b.quaternion.copy(f.armQ[i]).slerp(qA.setFromEuler(eA.set(0, 0, z)), a); });
      if (u >= 1) { f.show = 0; f.turn.rotation.y = f.front ?? f.yaw0; ARMS.forEach(([nm], i) => { const b = f.B[nm]; if (b && f.armQ[i]) b.quaternion.copy(f.armQ[i]); }); f.armQ = null; } }
    if (f.pose && !f.show) { const k = Math.min(1, dt * 5); f.turn.rotation.y += ((f.front ?? .25) - f.turn.rotation.y) * k; f.x0 += (-.15 - f.x0) * k; }      // the winner steps to the middle and turns to us, and stays so
    if (f.fall) { f.fall = Math.min(1, f.fall + dt / .6); const e = 1 - Math.pow(1 - f.fall, 3); f.tilt.rotation.set(-1.4 * e, 0, .25 * f.dir * e); }      // flat on the mat, back into the ring
    else if (f.down) { f.down = Math.min(1, f.down + dt / 1.9); const u = f.down, a = u < .2 ? 1 - Math.pow(1 - u / .2, 3) : u < .6 ? 1 : 1 - (u - .6) / .4 * ((u - .6) / .4) * (3 - 2 * (u - .6) / .4);
      f.tilt.rotation.set(-1.2 * a, 0, .2 * f.dir * a); if (u >= 1) { f.down = 0; f.tilt.rotation.set(0, 0, 0); } }      // down, a beat on the mat, back up
    f.shadow.position.x = f.base.position.x; }
  if (belt.t >= 0 && belt.her) { belt.t = Math.min(1, belt.t + dt / .7); const u = belt.t, e = u < 1 ? 1 + Math.sin(u * Math.PI * 2.5) * (1 - u) * .35 : 1; belt.her.scale.setScalar(belt.herScale * Math.min(1, u * 2.2) * e); if (u >= 1) belt.t = -1; }      // it pops on; it no longer spins (turning it threw it off her waist)
  if (ent) entStep(dt);
  freeze = Math.max(0, freeze - dt); shake = Math.max(0, shake - dt); const s = shake * .06;
  bop = Math.max(0, bop - dt * 5); camera.zoom = 1 + bop * (G && G.fever ? .035 : .018); camera.updateProjectionMatrix(); $("lane").style.setProperty("--bop", (1 + bop * .12).toFixed(3));
  const cx = ent ? camera.position.x : 0; camera.position.x = cx + (Math.random() - .5) * s; renderer.render(scene, camera); camera.position.x = cx;
}
return {
  show() { host.hidden = false; layout(); shown = true; clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame);
    $("wait").hidden = !!me; $("intro").hidden = true; $("result").hidden = true; $("belt").hidden = true;
    load().then(ok => { $("wait").hidden = true; if (!ok) { $("wait").hidden = false; $("wait").textContent = "불러오지 못했어요"; return; } layout(); face("calm"); herFace("Determined"); if (!G || G.over) menu(); }); },
  hide() { shown = false; stopRound(); G = null; try { ac && ac.suspend(); } catch (e) {} },
  _debug: { get belt() { return belt; }, strike, snap, get G() { return G; }, get me() { return me; }, get him() { return him; }, press, start, face, herFace, herFaces, win, lose, dress, menu, gear, set stage(v) { stageKey = v; }, knockdown, now, get camera() { return camera; } }
};
};
