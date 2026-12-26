"""Turns the word CIRULLA into plain shapes. As text, Safari cuts the gold off where a flourish hangs past its letter's own space."""
import io,sys,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont('node_modules/@fontsource/cinzel-decorative/files/cinzel-decorative-latin-900-normal.woff2'); f.flavor=None; b=io.BytesIO(); f.save(b)
font=hb.Font(hb.Face(b.getvalue())); buf=hb.Buffer(); buf.add_str('CIRULLA'); buf.guess_segment_properties(); hb.shape(font,buf)
gs=f.getGlyphSet(); names=f.getGlyphOrder(); size=66; k=size/f['head'].unitsPerEm; total=sum(p.x_advance for p in buf.glyph_positions)*k; x=180-total/2; pen=SVGPathPen(gs,lambda v:f'{v:.1f}'.rstrip('0').rstrip('.'))
for g,p in zip(buf.glyph_infos,buf.glyph_positions):
    n=names[g.codepoint]; bp=BoundsPen(gs); gs[n].draw(bp); adv=p.x_advance*k; print(f'{n:12} from {x:6.1f} space {adv:5.1f}  ink {bp.bounds[0]*k:5.1f} to {bp.bounds[2]*k:5.1f}  y {-bp.bounds[3]*k:.1f}..{-bp.bounds[1]*k:.1f}',file=sys.stderr)
    gs[n].draw(TransformPen(pen,(k,0,0,-k,x+p.x_offset*k,82-p.y_offset*k))); x+=adv
h=f['hhea']; print(f'word {180-total/2:.1f}..{180+total/2:.1f}; line box {82-h.ascent*k:.1f}..{82-h.descent*k:.1f}',file=sys.stderr)
print(pen.getCommands())
