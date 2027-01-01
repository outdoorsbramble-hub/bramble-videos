"""ep43 Why does your smoke alarm chirp at 3 a.m.? ONE NIGHT, ONE SHOT.
3D (f3d/, rendered by lowpoly/scene.js): hook 0-5.4, black, calm alarm 5.55-6.8, the one-shot night time-lapse 6.8-38.53 (dip from 31.73), the chirp + his eyes 38.53-41.0,
morning payoff 55.0-60.9, question background 60.9-end. Drawn here (cairo): the NIGHT TRACKER (clock + HOUSE and BATTERY bars racing to a WARNING LINE, NEW), the blueprint
battery inset over the 3D (NEW), the blueprint section 41.0-55.0 (enough for a real fire? / the whole night graph / dead or missing batteries), karaoke captions (NEW),
logo beside the new alarm, the clock-face question.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im, ImageFilter as _IF
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); RED = (1.0, 0.32, 0.26); WATER = (0.45, 0.72, 0.95); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 3 * BAR; DIP0 = 14 * BAR; DROP2 = 17 * BAR; MORN = 55.0
LOGO = cairo.ImageSurface.create_from_png(f"{HERE}/../../brand/avatar_800.png")
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ea(x): x = cl(x); return x * x * (3 - 2 * x)
def sg(t, a, b): return ea((t - a) / (b - a))
def mix(a, b, u): return a + (b - a) * u
def bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_rgb(*NAVY); c.paint(); c.set_line_width(1.5)
    for i, step in enumerate((48, 240)):
        c.set_source_rgba(*DIM, 0.09 if i == 0 else 0.16)
        for x in range(0, W + 1, step): c.move_to(x + .5, 0); c.line_to(x + .5, H)
        for y in range(0, H + 1, step): c.move_to(0, y + .5); c.line_to(W, y + .5)
        c.stroke()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(2); c.rectangle(36, 36, W - 72, H - 72); c.stroke()
    c.select_font_face(MONO, 0, 0); c.set_font_size(26); c.set_source_rgba(*DIM, 0.95); c.move_to(72, 116); c.show_text("BUILT LIKE THAT")
    t = "DWG No. 043"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
    return s
BG = bg()
def text(c, s, x, y, size, face=SG, bold=True, rgb=INK, a=1., anchor="l"):
    if a <= 0: return 0
    c.select_font_face(face, 0, 1 if bold else 0); c.set_font_size(size); e = c.text_extents(s)
    if anchor == "c": x -= e[4] / 2
    elif anchor == "r": x -= e[4]
    c.set_source_rgba(*rgb, a); c.move_to(x, y); c.show_text(s); c.new_path(); return e[4]
def label(c, s, x, y, a=1., rgb=DIM, size=26, anchor="l", bold=False): text(c, s, x, y, size, MONO, bold, rgb, a, anchor)
def glow(c, x, y, r, rgb, a):
    if r <= 1 or a <= 0: return
    c.new_path(); g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *rgb, a); g.add_color_stop_rgba(.35, *rgb, a * .45); g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
def arrow(c, x1, y1, x2, y2, rgb, a=1., lw=5, head=22):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.move_to(x1, y1); c.line_to(x2, y2); c.stroke(); g = math.atan2(y2 - y1, x2 - x1)
    c.move_to(x2, y2); c.line_to(x2 - head * math.cos(g - .45), y2 - head * math.sin(g - .45)); c.line_to(x2 - head * math.cos(g + .45), y2 - head * math.sin(g + .45)); c.close_path(); c.fill()
def burst(c, x, y, u, r=90, rgb=ORANGE, n=12):
    if u < 0 or u > .45: return
    k = 1 - u / .45; R = r * (.6 + .8 * ea(u / .15))
    glow(c, x, y, R * 1.3, rgb, .55 * k); c.set_source_rgba(*rgb, k); c.set_line_width(6)
    for i in range(n):
        a = i / n * 2 * math.pi + .2; c.move_to(x + math.cos(a) * R * .45, y + math.sin(a) * R * .45); c.line_to(x + math.cos(a) * R * (1.0 if i % 2 else .75), y + math.sin(a) * R * (1.0 if i % 2 else .75))
    c.stroke()
def leader(c, x1, y1, x2, y2, s, a=1., rgb=CYAN, size=28, anchor="l"):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(3); c.move_to(x1, y1); c.line_to(x2, y2 + 8); c.stroke(); c.arc(x1, y1, 7, 0, 2 * math.pi); c.fill()
    c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4]; x = x2 - (w if anchor == "r" else w / 2 if anchor == "c" else 0)
    c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x - 12, y2 - size - 6, w + 24, size + 22); c.fill(); text(c, s, x, y2 + 4, size, MONO, True, rgb, a)
def stamp(c, s, x, y, t, rgb=ORANGE, size=110, rot=-.1):
    if t < 0: return
    k = mix(2.2, 1, ea(t / .14)) if t < .14 else 1 + .03 * math.exp(-(t - .14) * 8) * math.sin((t - .14) * 40)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4] + 70
    a = cl(t / .05); c.set_source_rgba(*NAVY, .8 * a); c.rectangle(-w / 2, -size * .86, w, size * 1.36); c.fill()
    c.set_source_rgba(*rgb, a); c.set_line_width(10); c.rectangle(-w / 2, -size * .86, w, size * 1.36); c.stroke(); text(c, s, 0, size * .16, size, MONO, True, rgb, a, "c"); c.restore()
    if .12 < t < .6:
        u = (t - .12) / .48; c.set_source_rgba(*rgb, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, 230 + u * 220, 0, 2 * math.pi); c.stroke()
def mix3(a, b, u): return tuple(mix(a[i], b[i], u) for i in range(3))
def hatch(c, x, y, w, h, rgb, a=1., step=14):
    c.save(); c.rectangle(x, y, w, h); c.clip(); c.set_source_rgba(*rgb, .55 * a); c.set_line_width(3)
    for k in range(-int(h), int(w) + int(h), step): c.move_to(x + k, y + h); c.line_to(x + k + h, y)
    c.stroke(); c.restore()
def rect(c, x, y, w, h, rgb=INK, a=1., lw=5, fill=None):
    if fill: c.set_source_rgba(*fill, a); c.rectangle(x, y, w, h); c.fill()
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.rectangle(x, y, w, h); c.stroke()

def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
# =====================================================================================================================
# ep43 FILM
YEL = (1.0, 0.82, 0.25); WHT = (1, 1, 1); GREEN = (0.37, 0.88, 0.54)
def hs(i, k): return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1
def mix3(a, b, u): return tuple(mix(a[i], b[i], u) for i in range(3))
def title(c, s, T, t0, rgb=CYAN): label(c, s, 540, 330, sg(T, t0, t0 + .3), rgb, 34, "c", True)
CK = [(6.8, 58), (13.4, 120), (29.2, 240), (35.0, 299), (DROP2, 300)]
def clockmin(T):
    if T <= CK[0][0]: return CK[0][1]
    for (a, m0), (b, m1) in zip(CK, CK[1:]):
        if T <= b: return mix(m0, m1, (T - a) / (b - a))
    return 300
def warmth(m): return 1 - .85 * ea((m - 118) / 172)                 # 1 warm .. 0.15 cold at 02:50
def batt(m): return .60 - .25 * cl((m - 58) / 242) ** 1.6           # crosses the 0.35 line exactly at 03:00
LINE = .35
def clockstr(T):
    m = clockmin(T); h = (22 + int(m // 60)) % 24; mm = int(m % 60)
    if T > 35.0 and T < DROP2: return "02:59"
    return f"{h:02d}:{mm:02d}"
# ---------------- the NIGHT TRACKER (NEW): clock + HOUSE + BATTERY racing to the warning line ----------------
def tracker(c, T):
    if T < DROP or T >= 41.0: return
    a = sg(T, DROP, DROP + .2); m = clockmin(T); k = mix(1.25, 1, ea((T - DROP) / .18)); red = T >= DROP2
    c.save(); c.translate(540, 160); c.scale(k, k); c.translate(-540, -160)
    c.set_source_rgba(*DARK, .72 * a); c.rectangle(110, 150, 860, 330); c.fill()
    c.set_source_rgba(*(RED if red else DIM), .8 * a); c.set_line_width(3); c.rectangle(110, 150, 860, 330); c.stroke()
    s = "03:00" if red else clockstr(T); text(c, s, 540, 285, 124, MONO, True, RED if red else INK, a, "c")
    if T > 35.0 and T < DROP2 and int(T * 2) % 2 == 0: text(c, ":", 540, 275, 124, MONO, True, DARK, 0, "c")
    # bars
    for i, (name, v, lo, hi) in enumerate((("HOUSE", warmth(m), "COLD", "WARM"), ("BATTERY", batt(m) if not red else .33, "", ""))):
        y = 330 + i * 72; x0, x1 = 330, 930
        label(c, name, 310, y + 30, a, DIM, 28, "r", True)
        c.set_source_rgba(1, 1, 1, .12 * a); c.rectangle(x0, y, x1 - x0, 38); c.fill()
        col = mix3(CYAN, ORANGE, v) if i == 0 else ((RED if (red and int(T * 6) % 2 == 0) else ORANGE) if v <= LINE + .005 else mix3(ORANGE, GREEN, cl((v - LINE) / .22)))
        c.set_source_rgba(*col, a); c.rectangle(x0, y, (x1 - x0) * v, 38); c.fill()
        if i == 0: label(c, hi if v > .5 else lo, x0 + (x1 - x0) * v - 12, y + 29, a * .9, DARK, 22, "r", True)
        if i == 1:   # the dashed WARNING LINE
            xl = x0 + (x1 - x0) * LINE; pulse = .5 + .5 * math.sin(T * 9) if 21.9 < T < 25.2 else 0
            c.set_source_rgba(*RED, a); c.set_line_width(5 + 4 * pulse); c.set_dash([10, 8])
            c.move_to(xl, y - 16); c.line_to(xl, y + 54); c.stroke(); c.set_dash([])
            label(c, "LOW BATTERY" if red else "WARNING LINE", xl + 10, y + 72, a * (1 if red else sg(T, 21.9, 22.3)), RED, 22 if not red else 26, "l", True)
    c.restore()
# ---------------- blueprint inset over the night (NEW): inside the battery ----------------
def inset(c, T):
    if T < 16.5 or T >= 23.8: return
    a = sg(T, 16.5, 16.9) * (1 - sg(T, 23.4, 23.8)); x, y, r = 760, 1120, 215 * mix(.6, 1, ea((T - 16.5) / .3))
    c.save(); c.arc(x, y, r, 0, 2 * math.pi); c.clip(); c.set_source_rgba(*NAVY, .96 * a); c.paint()
    c.set_source_rgba(*DIM, .12 * a); c.set_line_width(1.5)
    for k in range(-5, 6): c.move_to(x + k * 40, y - r); c.line_to(x + k * 40, y + r); c.move_to(x - r, y + k * 40); c.line_to(x + r, y + k * 40)
    c.stroke()
    bx0, bx1, by0, by1 = x - 150, x + 130, y - 60, y + 60
    rect(c, bx0, by0, bx1 - bx0, by1 - by0, INK, a, 5, NAVY); rect(c, bx1, y - 24, 22, 48, INK, a, 5, NAVY)
    text(c, "+", bx1 + 34, y + 12, 34, MONO, True, INK, a); text(c, "\u2013", bx0 - 34, y + 12, 34, MONO, True, INK, a)
    m = clockmin(T); sp = mix(1.0, .22, cl((m - 120) / 60))
    for i in range(26):   # charge carriers drifting across; slower as it gets cold
        p = (hs(i, 3) + (T - 16.5) * .35 * sp * (.7 + .6 * hs(i, 4))) % 1; px = mix(bx0 + 14, bx1 - 14, p); py = by0 + 14 + hs(i, 5) * (by1 - by0 - 28)
        c.set_source_rgba(*mix3(ORANGE, CYAN, 1 - sp), a); c.arc(px, py, 7, 0, 2 * math.pi); c.fill()
    label(c, "INSIDE THE BATTERY", x, y - 110, a, DIM, 22, "c", True)
    label(c, "COLD = SLOWER", x, y + 100, a * sg(T, 17.0, 17.3), CYAN, 24, "c", True)
    if T > 18.8: label(c, "RESISTANCE \u2191", x, y + 136, a * sg(T, 18.8, 19.1), ORANGE, 24, "c", True)
    if T > 20.6: label(c, "VOLTAGE \u2193", x, y + 172, a * sg(T, 20.6, 20.9), ORANGE, 26, "c", True)
    c.restore(); c.set_source_rgba(*CYAN, a); c.set_line_width(5); c.arc(x, y, r, 0, 2 * math.pi); c.stroke()
# ---------------- blueprint A: enough for a real fire? ----------------
def alarmdraw(c, x, y, s, a=1., open_=False):
    ell = lambda rx, ry, rgb, lw: (c.save(), c.translate(x, y), c.scale(rx, ry), c.arc(0, 0, 1, 0, 2 * math.pi), c.restore(), c.set_source_rgba(*rgb, a), c.set_line_width(lw), c.stroke())
    c.save(); c.translate(x, y); c.scale(s, s); c.arc(0, 0, 200, 0, 2 * math.pi); c.set_source_rgba(*NAVY, a); c.fill_preserve(); c.set_source_rgba(*INK, a); c.set_line_width(6 / s); c.stroke()
    for k in (170, 150): c.arc(0, 0, k, 0, 2 * math.pi); c.set_source_rgba(*DIM, a * .6); c.set_line_width(3 / s); c.stroke()
    c.arc(0, 0, 60, 0, 2 * math.pi); c.set_source_rgba(*INK, a); c.set_line_width(4 / s); c.stroke(); c.restore()
def realfire(c, T):
    title(c, "CHIRP  vs  A REAL ALARM", T, 41.0); a = sg(T, 41.0, 41.4)
    alarmdraw(c, 540, 560, .6, a); label(c, "SMOKE ALARM", 540, 715, a, DIM, 24, "c", True)
    for i, (name, need, t0, rgb) in enumerate((("CHIRP: ONE TINY BLIP", .12, 41.6, CYAN), ("REAL ALARM: LOUD + LONG", .8, 42.6, ORANGE))):
        y = 830 + i * 140; u = sg(T, t0, t0 + .5)
        label(c, name, 150, y - 14, u, rgb, 28, "l", True); c.set_source_rgba(1, 1, 1, .12 * u); c.rectangle(150, y, 780, 46); c.fill()
        c.set_source_rgba(*rgb, u); c.rectangle(150, y, 780 * need * u, 46); c.fill()
    # what the cold battery can give at 3 a.m.
    v = sg(T, 43.4, 44.0); xb = 150 + 780 * .33
    if v > 0:
        c.set_source_rgba(*RED, v); c.set_line_width(6); c.set_dash([12, 8]); c.move_to(xb, 790); c.line_to(xb, 1060); c.stroke(); c.set_dash([])
        label(c, "COLD BATTERY AT 3 A.M.", xb + 14, 1100, v, RED, 24, "l", True)
    stamp(c, "MIGHT NOT BE ENOUGH", 540, 1230, T - 44.6 if T >= 44.6 else -1, ORANGE, 56, -.05)
# ---------------- blueprint B: the whole night ----------------
def night(c, T):
    title(c, "THE WHOLE NIGHT", T, 45.8); a = sg(T, 45.8, 46.1)
    x0, x1, y0, y1 = 130, 960, 480, 1090
    c.set_source_rgba(*DIM, a); c.set_line_width(3); c.move_to(x0, y0); c.line_to(x0, y1); c.line_to(x1, y1); c.stroke()
    hours = ["23", "00", "01", "02", "03", "04", "05", "06", "07", "08"]
    for i, hh in enumerate(hours):
        x = mix(x0, x1, i / 9); label(c, hh, x, y1 + 40, a, DIM, 22, "c", True)
    c.set_source_rgba(*DIM, .25 * a); c.rectangle(mix(x0, x1, 3 / 9), y0, mix(x0, x1, 7 / 9) - mix(x0, x1, 3 / 9), y1 - y0); c.fill()
    label(c, "COLDEST: 2-6 A.M.", mix(x0, x1, 5 / 9), y0 - 14, a, CYAN, 24, "c", True)
    yl = mix(y1, y0, .35); c.set_source_rgba(*RED, a); c.set_line_width(4); c.set_dash([12, 8]); c.move_to(x0, yl); c.line_to(x1, yl); c.stroke(); c.set_dash([])
    label(c, "WARNING LINE", x1, yl - 12, a, RED, 22, "r", True)
    def bv(h):   # battery 'strength' through the night: sags with the cold, recovers when it warms
        cold = math.exp(-((h - 4.5) / 2.0) ** 2); return .52 - .24 * cold
    u = sg(T, 46.0, 48.4); n = int(120 * u)
    if n > 1:
        c.set_source_rgba(*INK, a); c.set_line_width(6)
        for j in range(n + 1):
            h = 9 * j / 120; x = mix(x0, x1, h / 9); y = mix(y1, y0, bv(h))
            (c.move_to if j == 0 else c.line_to)(x, y)
        c.stroke(); hnow = 9 * n / 120; v = bv(hnow); xx, yy = mix(x0, x1, hnow / 9), mix(y1, y0, v)
        c.set_source_rgba(*(RED if v < .35 else GREEN), a); c.arc(xx, yy, 14, 0, 2 * math.pi); c.fill()
    label(c, "BATTERY", x0 + 14, mix(y1, y0, .56) - 16, a, INK, 24, "l", True)
    if T > 46.9: label(c, "CHIRPS", mix(x0, x1, 4.6 / 9), mix(y1, y0, .22), sg(T, 46.9, 47.2), RED, 28, "c", True)
    if T > 47.8: label(c, "WARMS UP: IT CAN STOP", mix(x0, x1, 7.6 / 9), mix(y1, y0, .6), sg(T, 47.8, 48.1), GREEN, 24, "c", True)
    stamp(c, "NOT AN ALL-CLEAR", 540, 1250, T - 48.8 if T >= 48.8 else -1, ORANGE, 62, -.05)
# ---------------- blueprint C: dead or missing batteries ----------------
def missing(c, T):
    title(c, "IN REAL FIRES", T, 50.2, ORANGE); a = sg(T, 50.2, 50.6)
    for i, (x, tag, t0) in enumerate(((300, "DEAD", 50.6), (780, "MISSING", 51.3))):
        u = sg(T, t0, t0 + .4); alarmdraw(c, x, 700, .95, u)
        bx, by = x - 110, 650
        if tag == "DEAD": rect(c, bx, by, 220, 100, INK, u, 5, NAVY); c.set_source_rgba(*RED, u); c.rectangle(bx + 10, by + 10, 24, 80); c.fill(); text(c, "0%", x + 30, by + 66, 40, MONO, True, RED, u, "c")
        else:
            c.set_source_rgba(*DIM, u); c.set_line_width(4); c.set_dash([10, 8]); c.rectangle(bx, by, 220, 100); c.stroke(); c.set_dash([]); text(c, "?", x, by + 72, 64, MONO, True, RED, u, "c")
        label(c, tag + " BATTERY", x, 960, u, RED, 30, "c", True)
    stamp(c, "A MAIN REASON", 540, 1150, T - 52.3 if T >= 52.3 else -1, ORANGE, 74, -.05)
    label(c, "ALARMS DON'T SOUND", 540, 1290, sg(T, 52.6, 52.9), INK, 34, "c", True)
# ---------------- karaoke captions (NEW): the whole line dim, words light up as he says them, cyan underline ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1460):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .3 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); plain = [wsplit(w)[1].replace("_", " ") for w in words]; size = 80
    c.select_font_face(SG, 0, 1); c.set_font_size(size); sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4] + 6; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    if tw > 860: size *= 860 / tw; c.set_font_size(size); sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4] + 6; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    g = cairo.LinearGradient(0, y - 130, 0, y + 80); g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(.5, 0, 0, 0, .55); g.add_color_stop_rgba(1, 0, 0, 0, 0); c.set_source(g); c.rectangle(0, y - 130, W, 210); c.fill()
    x = 540 - tw / 2; first = l["t0"] < .3; curw = None
    for i, (w, p, ww) in enumerate(zip(words, plain, ws)):
        k = wsplit(w)[0]; said = first or (i < len(l["w"]) and T >= l["w"][i])
        col = (ORANGE if k in ("o", "r", "y") else CYAN if k in ("c", "g") else WHT) if said else DIM
        c.set_source_rgba(0, 0, 0, .6); c.move_to(x + 3, y + 4); c.show_text(p)
        c.set_source_rgba(*col, 1 if said else .5); c.move_to(x, y); c.show_text(p)
        if said: curw = (x, ww)
        x += ww + sp
    if curw and not first: c.set_source_rgba(*CYAN, 1); c.rectangle(curw[0], y + 16, curw[1], 8); c.fill()
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 540; c.select_font_face(SG, 0, 1); fs = 92
    for l in q:
        c.set_font_size(92); fs = min(fs, 92 * 900 / c.text_extents(" ".join(wsplit(w)[1] for w in l["cap"].split()))[4])
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(fs); tw = c.text_extents(" ".join(plain))[4]
        x = 540 - tw / 2; a = cl((T - l["t0"]) / .15)
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, a); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 124
    a = cl((T - q[0]["t0"]) / .3); cx, cy, r = 540, y + 250, 190   # a clock face with spinning hands
    c.new_path(); c.set_source_rgba(*NAVY, .9 * a); c.arc(cx, cy, r, 0, 2 * math.pi); c.fill_preserve(); c.set_source_rgba(*CYAN, a); c.set_line_width(7); c.stroke()
    for k in range(12):
        an = k / 12 * 2 * math.pi; c.set_line_width(6 if k % 3 == 0 else 3); c.move_to(cx + math.sin(an) * r * .8, cy - math.cos(an) * r * .8); c.line_to(cx + math.sin(an) * r * .92, cy - math.cos(an) * r * .92); c.stroke()
    hm = (T - q[0]["t0"]) * 2.2; c.set_source_rgba(*INK, a); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.move_to(cx, cy); c.line_to(cx + math.sin(hm / 12) * r * .5, cy - math.cos(hm / 12) * r * .5); c.stroke(); c.set_line_width(6); c.move_to(cx, cy); c.line_to(cx + math.sin(hm) * r * .75, cy - math.cos(hm) * r * .75); c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)
    text(c, "?", cx + 70, cy + 80, 90, MONO, True, ORANGE, a * (.6 + .4 * (math.sin(T * 5) > 0)), "c")
    label(c, "COMMENT THE TIME", 540, cy + r + 70, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c", True)
# ================= THE FILM =================
QST = [l for l in CAPS if l["q"]][0]["t0"] - .05
R3D = [(0, 41.0), (MORN, 99)]
def bg3d(c, T, blur=False):
    i = int(round(T * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .3, .3); c.paint(); return
    im = _Im.open(f).convert('RGB').resize((W, H))
    if blur: im = im.resize((W // 8, H // 8)).filter(_IF.GaussianBlur(4)).resize((W, H))
    im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    if any(a <= T < b for a, b in R3D):
        bg3d(c, T, T >= QST)
        if T >= QST:
            c.set_source_rgba(*NAVY, .72); c.paint(); question(c, T); return s
        tracker(c, T); inset(c, T)
        if T >= MORN: logo(c, T - 57.2, 250, 760, 330)
    elif T < 45.8: realfire(c, T)
    elif T < 50.2: night(c, T)
    else: missing(c, T)
    if 41.0 <= T < 41.25: c.set_source_rgba(1, .3, .2, 1 - sg(T, 41.0, 41.25)); c.paint()
    if MORN <= T < MORN + .25: c.set_source_rgba(1, .95, .85, 1 - sg(T, MORN, MORN + .25)); c.paint()
    caption(c, T)
    return s
def write(s, fh): fh.write(bytes(s.get_data()))
if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/st", exist_ok=True)
        for t in sys.argv[2:]: frame(float(t)).write_to_png(f"{HERE}/st/{float(t):05.2f}.png")
    else:
        out = sys.argv[2]; a = float(sys.argv[3]) if len(sys.argv) > 3 else 0; b = float(sys.argv[4]) if len(sys.argv) > 4 else DUR
        n0, n1 = int(round(a * FPS)), int(round(b * FPS))
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                              "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(n0, n1): write(frame(i / FPS), p.stdin)
        p.stdin.close(); p.wait(); print("done", out)
