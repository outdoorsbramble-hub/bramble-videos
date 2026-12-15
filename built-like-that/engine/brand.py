"""Built Like That channel art: avatar 800x800, banner 2560x1440 (safe area 1546x423)."""
import math, cairocffi as cairo
from render import NAVY, INK, DIM, ORANGE, CYAN, SG, MONO, text, rrect, glow, window, arrow

def grid(c, w, h, a1=.09, a2=.16, s1=48, s2=240):
    c.set_source_rgb(*NAVY); c.paint(); c.set_line_width(1.5)
    for a, st in ((a1, s1), (a2, s2)):
        c.set_source_rgba(*DIM, a)
        for x in range(0, w + 1, st): c.move_to(x + .5, 0); c.line_to(x + .5, h)
        for y in range(0, h + 1, st): c.move_to(0, y + .5); c.line_to(w, y + .5)
        c.stroke()

def mark(c, cx, cy, s):
    """rounded window with a radius callout: the channel's idea in one icon"""
    w, h, r = 300 * s, 400 * s, 120 * s
    rrect(c, cx - w / 2, cy - h / 2, w, h, r); c.set_source_rgb(*CYAN); c.set_line_width(26 * s); c.stroke()
    rrect(c, cx - w / 2 + 48 * s, cy - h / 2 + 48 * s, w - 96 * s, h - 96 * s, r - 44 * s)
    c.set_source_rgba(*CYAN, .55); c.set_line_width(10 * s); c.stroke()
    ox, oy = cx + w / 2 - r, cy - h / 2 + r           # centre of the top-right corner arc
    a = -math.pi / 4; ex, ey = ox + (r + 70 * s) * math.cos(a), oy + (r + 70 * s) * math.sin(a)
    c.set_source_rgb(*ORANGE); c.arc(ox, oy, 12 * s, 0, 2 * math.pi); c.fill()
    arrow(c, ox, oy, ox + r * math.cos(a) - 6 * s, oy + r * math.sin(a) + 6 * s, ORANGE, 1, 10 * s, 38 * s)
    c.set_line_width(10 * s); c.move_to(ox + (r + 14 * s) * math.cos(a), oy + (r + 14 * s) * math.sin(a)); c.line_to(ex, ey); c.stroke()
    text(c, "R", ex + 8 * s, ey - 6 * s, 84 * s, SG, True, ORANGE)

# ---------- avatar ----------
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 800, 800); c = cairo.Context(s)
grid(c, 800, 800, s1=40, s2=200)
mark(c, 370, 450, 1.1)
s.write_to_png("out/avatar_800.png")

# ---------- banner ----------
BW, BH = 2560, 1440
s = cairo.ImageSurface(cairo.FORMAT_ARGB32, BW, BH); c = cairo.Context(s)
grid(c, BW, BH)
# faint drawings outside the safe area (seen only on wide screens)
c.set_source_rgba(*DIM, .35); c.set_line_width(3)
c.arc(260, 720, 150, 0, 2 * math.pi); c.stroke(); c.arc(260, 720, 120, 0, 2 * math.pi); c.stroke()
for k in range(-3, 4): c.move_to(160, 720 + k * 30); c.line_to(360, 720 + k * 30)
c.stroke()
c.move_to(2160, 820); c.line_to(2460, 820); c.stroke()
c.move_to(2220, 820); c.line_to(2250, 640); c.line_to(2370, 640); c.line_to(2400, 820); c.stroke()
text(c, "FIG. 2", 260, 920, 26, MONO, False, DIM, .5, "c"); text(c, "FIG. 3", 2310, 880, 26, MONO, False, DIM, .5, "c")
# safe area: x 507..2053, y 508..931
sx0, sy0 = 507, 508
c.set_source_rgba(*DIM, .55); c.set_line_width(2); c.rectangle(sx0 + 10, sy0 + 10, 1526, 403); c.stroke()
mark(c, sx0 + 190, 720, 0.78)
text(c, "BUILT LIKE THAT", sx0 + 380, 740, 130, SG, True, INK)
text(c, "THE ENGINEERING BEHIND EVERYDAY THINGS", sx0 + 386, 812, 40, MONO, True, DIM)
c.save(); c.translate(sx0 + 1200, 585); c.rotate(-0.04)
c.set_source_rgb(*ORANGE); c.set_line_width(4); rrect(c, -170, -42, 340, 70, 10); c.stroke()
text(c, "NEW EVERY DAY", 0, 6, 36, MONO, True, ORANGE, 1, "c"); c.restore()
s.write_to_png("out/banner_2560x1440.png")
print("ok")
