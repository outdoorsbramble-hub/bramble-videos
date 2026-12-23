import math, random, cairocffi as cairo, numpy as np, cv2
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, NAVY, NAVY2, BLUE, tape
from chars2 import *
from world2 import rand_person
from brand_helpers import glow, magnifier

def mystery(c, cx, cy, s):
    c.save(); c.translate(cx, cy); c.scale(s, s)
    rrect(c, -150, 60, 300, 260, 120); c.set_source_rgb(*hx('#1b1f2e')); c.fill()
    c.arc(0, -40, 115, 0, 6.3); c.fill()
    text(c, "?", 0, -30, 190, YEL, outline=INK, olw=14)
    c.restore()

# ---------- profile 800x800 ----------
S = cairo.ImageSurface(cairo.FORMAT_RGB24, 800, 800); c = cairo.Context(S)
g = cairo.RadialGradient(400, 380, 50, 400, 400, 560)
g.add_color_stop_rgb(0, *NAVY2); g.add_color_stop_rgb(1, *NAVY); c.set_source(g); c.paint()
glow(c, 110, 120, 520, RED, 0.55); glow(c, 690, 120, 520, BLUE, 0.55)
def inner_p():
    c.set_source_rgb(*hx('#f4e4c1')); c.paint()
    for i in range(0, 800, 46):
        c.move_to(0, i); c.line_to(800, i)
    c.set_source_rgba(0, 0, 0, 0.08); c.set_line_width(4); c.stroke()
    mystery(c, 375, 380, 1.05)
magnifier(c, 375, 360, 255, inner_p)
S.write_to_png('Spot the Suspects - profile picture.png')

# ---------- banner 2560x1440 ----------
W, H = 2560, 1440
S = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(S)
g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(0.5, *NAVY2); g.add_color_stop_rgb(1, *NAVY)
c.set_source(g); c.paint()
glow(c, 300, 720, 1100, RED, 0.45); glow(c, 2260, 720, 1100, BLUE, 0.45)
rng = random.Random(8)
# dim crowd behind
c.push_group()
for i in range(45):
    draw_person(c, rng.uniform(-50, W + 50), 980 + rng.uniform(0, 160), rng.uniform(0.9, 1.2), dict(rand_person(rng), noshadow=True), 0.0)
pat = c.pop_group(); c.set_source_rgba(0.03, 0.06, 0.13, 0.55); c.mask(pat)
# colourful crowds left and right of the title
spots_l = [(70, 935, 1.55), (190, 945, 1.65), (320, 935, 1.5), (440, 950, 1.6)]
spots_r = [(2120, 945, 1.6), (2250, 935, 1.5), (2370, 950, 1.65), (2495, 935, 1.55)]
people = {}
for k, (x, fy, s) in enumerate(spots_l + spots_r):
    f = rand_person(rng, kid=False)
    people[k] = (x, fy, s, f)
    if k != 5:
        draw_person(c, x, fy, s, f, 1.0 + k)
# the "suspect" under the magnifier
x, fy, s, f = people[5]
def inner_b():
    c.set_source_rgb(*hx('#f4e4c1')); c.paint()
    draw_person(c, x, fy, s, dict(f, eyes='shifty', brows='sly', mouth='smirk'), 1.4)
magnifier(c, x, fy - 250, 150, inner_b, ang=2.3)
tape(c, W / 2, 470, -0.025, 0, label="POLICE LINE  •  DO NOT CROSS  •  ")
tape(c, W / 2, 975, 0.02, 300, label="SPOT THE SUSPECTS  •  NEW CHALLENGES  •  ")
text(c, "SPOT THE SUSPECTS", W / 2, 655, 124, YEL, outline=INK, olw=20)
rrect(c, W / 2 - 480, 750, 960, 104, 52); fill_stroke(c, RED, 6)
text(c, "Can you find them in time?", W / 2, 802, 56, WHITE)
S.write_to_png('Spot the Suspects - banner.png')
a = cv2.imread('Spot the Suspects - banner.png'); p = a.copy()
cv2.rectangle(p, (507, 508), (2053, 931), (0, 255, 255), 4)
cv2.imwrite('banner_preview.jpg', cv2.resize(p, (1280, 720)))
b = cv2.imread('Spot the Suspects - profile picture.png'); m = np.zeros_like(b); cv2.circle(m, (400, 400), 400, (255, 255, 255), -1)
cv2.imwrite('pfp_preview.jpg', cv2.resize(np.where(m > 0, b, 255), (400, 400)))
