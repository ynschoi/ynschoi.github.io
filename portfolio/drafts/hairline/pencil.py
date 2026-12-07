import sys
src, out = sys.argv[1], sys.argv[2]
s = open(src).read()
style = r'''<style id="pencil-skin">
/* 연필 질감: Hairline 엔진과 그림은 그대로 두고, 종이·흑연 색과 흔들리는 선만 덧입힌다 */
:root, :root[data-theme] { color-scheme: light; --ground:#f2efe8; --ink:#3d3b38; --muted:#8a867f; --line:#dcd7cc; }
body { background:#f2efe8 url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .33  0 0 0 0 .3  0 0 0 .09 0'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>"); }
.plate { background:transparent; }
[data-hairline][data-hairline] { --hl-plate:#f2efe8; --hl-edge:#4a4743; --hl-mid:#7d7972; --hl-lo:#b3aea5; --hl-hi:#22211f; --hl-sw:1.15; }
[data-hairline] svg { filter:url(#pencil); }
[data-hairline] svg .hi { stroke-width:1.6; }
#theme { display:none; }
</style>'''
defs = '''<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="pencil" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4" result="w1"/>
  <feDisplacementMap in="SourceGraphic" in2="w1" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="a"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="11" result="w2"/>
  <feDisplacementMap in="SourceGraphic" in2="w2" scale="3" xChannelSelector="G" yChannelSelector="R" result="b0"/>
  <feComponentTransfer in="b0" result="b"><feFuncA type="linear" slope="0.45"/></feComponentTransfer>
  <feMerge result="m"><feMergeNode in="b"/><feMergeNode in="a"/></feMerge>
  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="2" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.35" result="grain"/>
  <feComposite in="m" in2="grain" operator="in"/>
</filter></defs></svg>'''
assert '</head>' in s and '<body' in s
s = s.replace('</head>', style + '\n</head>', 1)
i = s.index('>', s.index('<body')) + 1
s = s[:i] + defs + s[i:]
s = s.replace('<title>', '<title>pencil · ', 1)
open(out, 'w').write(s)
