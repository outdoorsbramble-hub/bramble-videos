import math, cairocffi as cairo
from render import NAVY, INK, DIM, ORANGE, CYAN, SG, MONO, text, rrect
from brand import grid
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 800, 800); c = cairo.Context(s)
grid(c, 800, 800, s1=40, s2=200)
cx, cy, w, h, r = 400, 400, 470, 600, 175
rrect(c, cx - w/2, cy - h/2, w, h, r); c.set_source_rgb(*CYAN); c.set_line_width(26); c.stroke()
rrect(c, cx - w/2 + 40, cy - h/2 + 40, w - 80, h - 80, r - 38); c.set_source_rgba(*CYAN, .5); c.set_line_width(8); c.stroke()
for word, y, col in (("BUILT", 330, INK), ("LIKE", 452, INK), ("THAT", 574, ORANGE)):
    c.select_font_face(SG, 0, 1); size = 124
    c.set_font_size(size); e = c.text_extents(word)
    sc = min(1.0, 330 / e[4]); c.set_font_size(size * sc); e = c.text_extents(word)
    c.set_source_rgb(*col); c.move_to(cx - e[4] / 2 - e[0], y); c.show_text(word)
s.write_to_png("out/avatar_800.png")
