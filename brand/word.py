import json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f=instantiateVariableFont(TTFont('packages/blocks/fonts/geist-latin.woff2'),{'wght':600})
u=f['head'].unitsPerEm;g=f.getGlyphSet();c=f.getBestCmap();cap=f['OS/2'].sCapHeight
k=100/cap;x=0;pen=SVGPathPen(g,ntos=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.'))
b=BoundsPen(g)
for ch in 'cRust':
  t=(k,0,0,-k,x,100);g[c[ord(ch)]].draw(TransformPen(pen,t));g[c[ord(ch)]].draw(TransformPen(b,t));x+=(g[c[ord(ch)]].width-.055*u)*k
print(json.dumps(dict(d=pen.getCommands(),b=b.bounds)))
