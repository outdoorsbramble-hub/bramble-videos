import math, cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, NAVY, NAVY2, BLUE, PAPER, tape
from chars2 import *

def glow(c, x, y, r, col, a):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    c.arc(x, y, r, 0, 6.3); c.set_source(g); c.fill()

def magnifier(c, cx, cy, r, inner, ang=0.78):
    hx_, hy_ = cx + r * math.cos(ang), cy + r * math.sin(ang)
    c.save(); c.translate(hx_, hy_); c.rotate(ang)
    rrect(c, 0, -r * 0.14, r * 0.95, r * 0.28, r * 0.12); fill_stroke(c, hx('#5a3825'), 8)
    c.restore()
    c.save(); c.arc(cx, cy, r, 0, 6.3); c.clip()
    inner()
    g = cairo.RadialGradient(cx - r * 0.4, cy - r * 0.45, 0, cx - r * 0.4, cy - r * 0.45, r * 0.9)
    g.add_color_stop_rgba(0, 1, 1, 1, 0.35); g.add_color_stop_rgba(1, 1, 1, 1, 0)
    c.arc(cx, cy, r, 0, 6.3); c.set_source(g); c.fill()
    c.restore()
    c.arc(cx, cy, r, 0, 6.3); c.set_line_width(r * 0.16); c.set_source_rgb(*INK); c.stroke()
    c.arc(cx, cy, r, 0, 6.3); c.set_line_width(r * 0.11); c.set_source_rgb(*YEL); c.stroke()

