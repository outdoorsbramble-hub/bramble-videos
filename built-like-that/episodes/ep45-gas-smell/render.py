"""ep45 Why does gas smell like rotten eggs? CCTV + GAS VISION (WILDCARD).
3D (f3d/, lowpoly/scene.js): hook 0-3.2 (party WHOOMPH), black, calm hob 3.35-6.0, CCTV part 1 6.0-19.6 (gas vision, no smell), black to 20.0, REPLAY with the stink 42.0-56.0,
empty airing lounge behind the question 56-64. Drawn here (cairo): CCTV HUD (REC, CAM, time-lapse clock, GAS VISION badge), the GAS-IN-THE-AIR meter (NEW tracker: red 5 % IGNITES line,
cyan 1 % YOU SMELL IT line from the second drop), blueprints (20-28 the 1937 archive card, no people; 28-33 the odorant injector; 33-36 one part in a billion; 36-40 the US one-fifth rule;
40-42 UK law), TERMINAL captions typed out with a block cursor (NEW), the 0800 111 999 card, the logo stamp on the slogan, the eggs-or-cabbage question.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im, ImageFilter as _IF
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); RED = (1.0, 0.32, 0.26); WATER = (0.45, 0.72, 0.95); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 3 * BAR; DIP0 = 18 * BAR; DROP2 = 21 * BAR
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
    t = "DWG No. 045"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
# ep45 FILM
YEL = (1.0, 0.86, 0.25); WHT = (1, 1, 1); GREEN = (0.45, 1.0, 0.62); TERM = (0.49, 1.0, 0.69); AMBER = (1.0, 0.72, 0.2); STINK = (0.88, 1.0, 0.3); SEP = (0.98, 0.86, 0.62)
def hs(i, k): return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1
G1 = [(7.85, 0), (12, 1.2), (15.2, 3.0), (18.0, 4.8), (19.9, 5.4)]; G2 = [(42.85, 0), (43.9, 1.0), (47.0, 1.6), (49.5, 1.9), (51.9, 1.5), (54.0, 0.7), (56.5, 0.15), (64, 0.0)]
def tab(A, T):
    if T <= A[0][0]: return A[0][1]
    for i in range(1, len(A)):
        if T <= A[i][0]: u = (T - A[i-1][0]) / (A[i][0] - A[i-1][0]); return mix(A[i-1][1], A[i][1], u)
    return A[-1][1]
def gas(T): return tab(G1, T) if T < 20 else tab(G2, T) if T >= 42 else 0
def title(c, s, T, t0, rgb=CYAN, y=560): label(c, s, 540, y, sg(T, t0, t0 + .3), rgb, 36, "c", True)
# ---------------- CCTV HUD ----------------
CAMS = [(6.0, 1), (11.2, 2), (15.2, 1), (18.0, 2), (42.0, 1), (43.5, 2), (45.5, 1), (49.0, 2), (51.8, 1), (53.8, 2)]
def camno(T):
    n = 1
    for t0, k in CAMS:
        if T >= t0: n = k
    return n
def hud(c, T):
    replay = T >= 40; n = camno(T); name = "KITCHEN" if n == 1 else "LOUNGE"
    c.set_source_rgba(0, 0, 0, .45); c.rectangle(0, 0, W, 118); c.fill()
    if int(T * 2) % 2 == 0: c.new_path(); c.set_source_rgba(1, .2, .2, 1); c.arc(78, 72, 14, 0, 2 * math.pi); c.fill()
    label(c, "REC", 102, 84, 1, WHT, 30, "l", True); label(c, f"CAM {n} \u00b7 {name}", 190, 84, 1, WHT, 30, "l", True)
    tt = 7 * 3600 + 41 * 60 + (T - (35 if replay else 0) - 6.0) * 40; hh, mm, ss = int(tt // 3600), int(tt % 3600 // 60), int(tt % 60)
    label(c, f"{hh:02d}:{mm:02d}:{ss:02d}", 1000, 84, 1, WHT, 30, "r", True)
    label(c, "\u25b6\u25b6 TIME-LAPSE x40", 1000, 150, .8, DIM, 20, "r", True)
    # GAS VISION badge (slams in on the drop)
    u = T - 6.0; k = mix(1.6, 1, ea(u / .2)) if u < .2 else 1
    c.save(); c.translate(86, 152); c.scale(k, k); bc = STINK if replay else GREEN
    c.set_source_rgba(*bc, .95); c.rectangle(0, -26, 270, 40); c.fill(); label(c, "GAS VISION: ON", 14, 6, 1, (0.02, 0.1, 0.06), 24, "l", True); c.restore()
    if replay: 
        c.save(); c.translate(86, 372); c.set_source_rgba(*AMBER, .95); c.rectangle(0, -26, 390, 40); c.fill(); label(c, "REPLAY \u00b7 WITH THE STINK", 14, 6, 1, (0.1, 0.06, 0), 24, "l", True); c.restore()
    if 6.0 <= T < 6.25 or 42.0 <= T < 42.25: c.set_source_rgba(1, 1, 1, .5 * (1 - sg(T, 6.0 if T < 20 else 42.0, (6.0 if T < 20 else 42.0) + .25))); c.paint()
# ---------------- the GAS-IN-THE-AIR meter (NEW tracker) ----------------
def meter(c, T, x0=90, y0=250, w=900, big=False):
    if T < 6.0 or (20.0 <= T < 28.0) or T >= 56.5: return
    a = sg(T, 6.0, 6.3) if T < 20 else 1; g = gas(T); smell_on = T >= 28.0; stink = T >= 42.0
    x1 = x0 + w; X = lambda p: x0 + w * p / 6.0
    c.set_source_rgba(*DARK, .72 * a); c.rectangle(x0 - 20, y0 - 60, w + 40, 130 if not big else 150); c.fill(); c.set_source_rgba(*DIM, .7 * a); c.set_line_width(2); c.rectangle(x0 - 20, y0 - 60, w + 40, 130 if not big else 150); c.stroke()
    label(c, "GAS IN THE AIR", x0, y0 - 24, a, WHT, 26, "l", True); label(c, f"{g:.1f} %", x1, y0 - 24, a, RED if g >= 4.5 else (STINK if stink else GREEN), 30, "r", True)
    c.set_source_rgba(1, 1, 1, .12 * a); c.rectangle(x0, y0, w, 28); c.fill()
    col = mix3(GREEN, RED, cl(g / 5)) if not stink else mix3(STINK, RED, cl(g / 5)); c.set_source_rgba(*col, a); c.rectangle(x0, y0, X(min(g, 6)) - x0, 28); c.fill()
    for p in range(7):
        c.set_source_rgba(*DIM, .6 * a); c.rectangle(X(p) - 1, y0 + 28, 2, 8); c.fill()
        if p in (0, 3, 4, 6): label(c, f"{p}%", X(p), y0 + 58, .6 * a, DIM, 18, "c", True)
    # red line at 5 %
    c.set_source_rgba(*RED, a); c.rectangle(X(5) - 3, y0 - 10, 6, 48); c.fill(); label(c, "CAN IGNITE", X(5), y0 + 58, a, RED, 20, "c", True)
    if g >= 5.0 and T < 20: 
        p = .5 + .5 * math.sin(T * 14); c.set_source_rgba(*RED, .35 * p); c.rectangle(x0 - 20, y0 - 60, w + 40, 130); c.fill()
    if smell_on:
        s = sg(T, 28.0, 28.4) if T < 42 else 1; c.set_source_rgba(*CYAN, a * s); c.rectangle(X(1) - 3, y0 - 10, 6, 48); c.fill(); label(c, "YOU SMELL IT", X(1) + 8, y0 + 58, a * s, CYAN, 20, "l", True)
        if stink and g >= 1.0 and T < 49.5: label(c, "SMELLED AT 1 %", 620, y0 - 24, a * sg(T, 43.9, 44.1), CYAN, 24, "c", True)
# ---------------- blueprint 1: the 1937 archive card (20-28), no people ----------------
def school(c, T):
    a = sg(T, 20.0, 20.5) * (1 - sg(T, 27.55, 27.95)); c.set_source_rgba(.45, .28, .08, .35 * a); c.paint()
    label(c, "ARCHIVE \u00b7 18 MARCH 1937", 540, 470, a, SEP, 36, "c", True); label(c, "NEW LONDON, TEXAS", 540, 520, a * sg(T, 20.4, 20.8), SEP, 28, "c", True)
    # a long school elevation drawn in
    d = sg(T, 20.3, 21.6); X0, X1, Yg = 120, 960, 1120
    c.set_source_rgba(*SEP, a); c.set_line_width(5)
    pts = [(X0, Yg), (X0, 880), (300, 880), (300, 820), (780, 820), (780, 880), (X1, 880), (X1, Yg)]
    L = [0]
    for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
    lim = d * L[-1]; c.move_to(*pts[0])
    for i in range(1, len(pts)):
        if L[i] <= lim: c.line_to(*pts[i])
        else:
            f = (lim - L[i-1]) / (L[i] - L[i-1]); c.line_to(mix(pts[i-1][0], pts[i][0], f), mix(pts[i-1][1], pts[i][1], f)); break
    c.stroke()
    for k in range(10):   # windows
        x = 150 + k * 80; ww = sg(T, 21.0 + .05 * k, 21.3 + .05 * k); c.set_source_rgba(*SEP, a * ww); c.set_line_width(3); c.rectangle(x, 930, 46, 70); c.stroke()
    c.set_source_rgba(*SEP, a); c.set_line_width(4); c.move_to(X0 - 40, Yg); c.line_to(X1 + 40, Yg); c.stroke()
    # the crawlspace under the floor, gas creeping along it
    c.set_source_rgba(*SEP, a * sg(T, 21.6, 22.0)); c.set_dash([12, 8]); c.rectangle(X0, Yg, X1 - X0, 70); c.stroke(); c.set_dash([])
    label(c, "CRAWLSPACE UNDER THE FLOOR", 540, 1235, a * sg(T, 21.8, 22.1), SEP, 22, "c", True)
    gl = sg(T, 22.0, 24.5)
    for i in range(40):
        if hs(i, 1) > gl: continue
        x = X0 + 20 + (X1 - X0 - 40) * ((hs(i, 2) + T * .03) % 1); y = Yg + 15 + 40 * hs(i, 3)
        glow(c, x, y, 40, GREEN, .22 * a)
    label(c, "GAS: NO SMELL", 540, 1290, a * sg(T, 23.0, 23.3), GREEN, 26, "c", True)
    if 25.15 <= T < 25.6:   # one spark (small, no blast)
        u = T - 25.15; glow(c, 840, Yg + 40, 60 * (1 - u / .45), WHT, .9 * (1 - u / .45))
    if T >= 25.6:
        v = sg(T, 25.6, 26.6); c.set_source_rgba(*DARK, .6 * v * a); c.rectangle(0, 700, W, 650); c.fill()
        label(c, "NEARLY 300 PEOPLE DIED", 540, 1030, a * sg(T, 26.2, 26.6), WHT, 44, "c", True)
# ---------------- blueprint 2: the odorant injector (28-33) ----------------
def pipeflow(c, x0, x1, y, T, tint_from=None, a=1.):
    for i in range(26):
        x = x0 + ((i / 26 + T * .18) % 1) * (x1 - x0); col = STINK if (tint_from is not None and x > tint_from) else (0.75, 0.85, 0.95)
        c.new_path(); glow(c, x, y, 22, col, .35 * a); c.set_source_rgba(*col, .9 * a); c.arc(x, y, 7, 0, 2 * math.pi); c.fill()
def injector(c, T):
    title(c, "SO NOW, THEY MAKE IT STINK", T, 28.0, STINK)
    a = sg(T, 28.0, 28.3); Y = 1120; c.set_source_rgba(*INK, a); c.set_line_width(6)
    c.move_to(60, Y - 45); c.line_to(1020, Y - 45); c.move_to(60, Y + 45); c.line_to(1020, Y + 45); c.stroke()
    label(c, "GAS MAIN", 90, Y + 95, a, DIM, 24, "l", True); arrow(c, 860, Y + 95, 990, Y + 95, DIM, a, 4, 18)
    tx, ty = 420, 760; u = sg(T, 28.6, 29.2)
    c.set_source_rgba(*INK, a * u); c.set_line_width(5); c.rectangle(tx - 110, ty - 130, 220, 200); c.stroke(); c.move_to(tx, ty + 70); c.line_to(tx, Y - 45); c.stroke()
    c.set_source_rgba(*STINK, .35 * a * u); c.rectangle(tx - 104, ty - 40, 208, 104); c.fill(); label(c, "ODORANT", tx, ty - 150, a * u, STINK, 28, "c", True)
    for k, t0 in enumerate((30.6, 31.4, 32.2)):
        if T >= t0:
            f = cl((T - t0) / .45); y = mix(ty + 80, Y - 20, f * f); c.new_path(); c.set_source_rgba(*STINK, a * (1 - .5 * (f >= 1))); c.arc(tx, y, 14, 0, 2 * math.pi); c.fill()
    pipeflow(c, 60, 1020, Y, T, tx if T > 30.9 else None, a)
    label(c, "A MERCAPTAN", 740, 820, a * sg(T, 31.0, 31.3), STINK, 40, "c", True); label(c, "(A SULPHUR CHEMICAL)", 740, 870, a * sg(T, 31.2, 31.5), DIM, 24, "c", True)
# ---------------- blueprint 3: one part in a billion (33-36) ----------------
def nose(c, T):
    title(c, "YOUR NOSE", T, 33.0, CYAN)
    a = sg(T, 33.0, 33.3); c.set_source_rgba(*INK, a); c.set_line_width(7)
    c.move_to(760, 640); c.curve_to(760, 760, 700, 860, 640, 960); c.curve_to(610, 1010, 650, 1040, 700, 1030); c.curve_to(730, 1060, 780, 1060, 800, 1040); c.stroke()
    c.move_to(800, 1040); c.curve_to(830, 1080, 840, 1120, 860, 1160); c.stroke()
    # a field of dots: one stink molecule among them
    cnt = 0
    for r in range(14):
        for k in range(12):
            x = 90 + k * 38; y = 700 + r * 38; c.new_path(); c.set_source_rgba(*DIM, .35 * a); c.arc(x, y, 5, 0, 2 * math.pi); c.fill()
    sx, sy = 90 + 7 * 38, 700 + 6 * 38; glow(c, sx, sy, 40, STINK, .8 * a * sg(T, 33.6, 33.9)); c.new_path(); c.set_source_rgba(*STINK, a * sg(T, 33.6, 33.9)); c.arc(sx, sy, 9, 0, 2 * math.pi); c.fill()
    for k in range(3):   # stink waves drifting into the nose
        ph = (T * .8 + k / 3) % 1; c.set_source_rgba(*STINK, a * .8 * math.sin(math.pi * ph)); c.set_line_width(5); c.new_path()
        for j in range(12): xx = 540 + 100 * ph + j * 6; yy = 1000 + 14 * math.sin(j * .9 + T * 6 + k); (c.line_to if j else c.move_to)(xx, yy)
        c.stroke()
    label(c, "1 PART IN 1,000,000,000", 540, 1290, a * sg(T, 34.2, 34.5), CYAN, 40, "c", True)
    stamp(c, "DETECTED", 760, 1180, T - 34.9 if T >= 34.9 else -1, CYAN, 44, -.06)
# ---------------- blueprint 4: the one-fifth rule (36-40) ----------------
def fifth(c, T):
    title(c, "THE US RULE", T, 36.0, CYAN, 470)
    a = sg(T, 36.0, 36.3); X0, X1, Y = 110, 970, 900; X = lambda p: X0 + (X1 - X0) * p / 6
    c.set_source_rgba(1, 1, 1, .12 * a); c.rectangle(X0, Y, X1 - X0, 70); c.fill()
    fillp = 5 * sg(T, 36.3, 38.4); c.set_source_rgba(*mix3(STINK, RED, cl(fillp / 5)), a); c.rectangle(X0, Y, X(fillp) - X0, 70); c.fill()
    for p in range(7): label(c, f"{p}%", X(p), Y + 120, .8 * a, DIM, 24, "c", True)
    c.set_source_rgba(*RED, a); c.rectangle(X(5) - 4, Y - 40, 8, 150); c.fill(); label(c, "CAN IGNITE", X(5), Y - 60, a, RED, 28, "c", True)
    s = sg(T, 37.0, 37.3); c.set_source_rgba(*CYAN, a * s); c.rectangle(X(1) - 4, Y - 40, 8, 150); c.fill(); label(c, "MUST SMELL IT", X(1) + 10, Y - 60, a * s, CYAN, 28, "c", True)
    # bracket: a fifth of the way
    b = sg(T, 37.8, 38.2); c.set_source_rgba(*CYAN, a * b); c.set_line_width(4); c.move_to(X(0), Y + 160); c.line_to(X(0), Y + 180); c.line_to(X(1), Y + 180); c.line_to(X(1), Y + 160); c.stroke()
    c.move_to(X(0), Y + 230); c.line_to(X(0), Y + 250); c.line_to(X(5), Y + 250); c.line_to(X(5), Y + 230); c.stroke()
    label(c, "1/5", X(.5), Y + 215, a * b, CYAN, 30, "c", True); label(c, "THE DANGER LEVEL", X(2.5), Y + 290, a * b, INK, 26, "c", True)
    stamp(c, "1/5", 540, 1330, T - 38.6 if T >= 38.6 else -1, CYAN, 80, -.06)
# ---------------- blueprint 5: UK law (40-42) ----------------
def uklaw(c, T):
    a = sg(T, 40.0, 40.25); title(c, "GREAT BRITAIN", T, 40.0, CYAN, 560)
    c.set_source_rgba(*INK, a); c.set_line_width(5); c.rectangle(210, 700, 660, 520); c.stroke()
    label(c, "GAS SAFETY (MANAGEMENT)", 540, 800, a, INK, 30, "c", True); label(c, "REGULATIONS 1996", 540, 850, a, INK, 30, "c", True)
    for k in range(5): c.set_source_rgba(*DIM, .5 * a); c.rectangle(270, 920 + k * 46, 540 * (.6 + .4 * hs(k, 3)), 14); c.fill()
    label(c, "GAS MUST HAVE A STENCH", 540, 1180, a * sg(T, 40.5, 40.8), STINK, 28, "c", True)
    stamp(c, "THE LAW", 700, 990, T - 40.9 if T >= 40.9 else -1, ORANGE, 54, -.08)
# ---------------- replay extras ----------------
def callcard(c, T):
    if not (52.3 <= T < 56.0): return
    a = sg(T, 52.3, 52.55) * (1 - sg(T, 55.5, 55.9)); k = mix(1.25, 1, ea((T - 52.3) / .2))
    c.save(); c.translate(540, 1215); c.scale(k, k); c.set_source_rgba(*DARK, .88 * a); c.rectangle(-330, -70, 660, 130); c.fill(); c.set_source_rgba(*CYAN, a); c.set_line_width(4); c.rectangle(-330, -70, 660, 130); c.stroke()
    label(c, "UK GAS EMERGENCY", 0, -22, a, DIM, 24, "c", True); label(c, "0800 111 999", 0, 38, a, WHT, 52, "c", True); c.restore()
def steps(c, T):   # ticks for the safety steps
    for t0, s, y in ((49.2, "WINDOWS OPEN", 440), (50.3, "SWITCHES: DON'T", 490), (51.9, "GAS OFF", 540), (52.9, "GET OUT + CALL", 590)):
        if T < t0 or T >= 56.0: continue
        a = sg(T, t0, t0 + .2) * (1 - sg(T, 55.5, 55.9)); c.set_source_rgba(*DARK, .7 * a); c.rectangle(560, y - 34, 440, 46); c.fill()
        tick(c, 590, y - 12, .6, GREEN, a); label(c, s, 625, y, a, WHT, 26, "l", True)
def tick(c, x, y, s, rgb, a):
    if a <= 0: return
    c.new_path(); c.set_source_rgba(*rgb, a); c.set_line_width(12 * s); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x - 24 * s, y); c.line_to(x - 6 * s, y + 20 * s); c.line_to(x + 28 * s, y - 24 * s); c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)
# ---------------- TERMINAL captions (NEW): a security-log line typed out with a block cursor ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1450):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .35 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); plain = [wsplit(w)[1].replace("_", " ").upper() for w in words]
    line = "> " + " ".join(plain); size = 56; c.select_font_face(MONO, 0, 1); c.set_font_size(size); tw = c.text_extents(line)[4]
    if tw > 900: size *= 900 / tw; c.set_font_size(size); tw = c.text_extents(line)[4]
    # characters typed: each word appears across its spoken slot
    ws = l["w"]; n_ch = 2
    for i, p in enumerate(plain):
        t0 = ws[i] if i < len(ws) else l["t1"]; t1 = ws[i + 1] if i + 1 < len(ws) else l["t1"]
        if l["t0"] < .3: n_ch += len(p) + 1; continue
        if T >= t1: n_ch += len(p) + 1
        elif T >= t0: n_ch += max(1, int(math.ceil((len(p) + 1) * cl((T - t0) / max(.05, (t1 - t0) * .35)))))
    x0 = 540 - tw / 2; h = size * 1.5
    c.set_source_rgba(0, 0, 0, .78); c.rectangle(x0 - 26, y - size * 1.05, tw + 52 + size * .6, h); c.fill()
    c.set_source_rgba(*TERM, .5); c.set_line_width(2); c.rectangle(x0 - 26, y - size * 1.05, tw + 52 + size * .6, h); c.stroke()
    x = x0; shown = 0; toks = [("", "> ")] + [(wsplit(w)[0], p + " ") for w, p in zip(words, plain)]
    for k, p in toks:
        if shown >= n_ch: break
        part = p[:max(0, n_ch - shown)]; shown += len(p)
        col = {"r": RED, "c": CYAN, "o": AMBER, "y": YEL}.get(k, TERM); c.set_source_rgba(*col, 1); c.move_to(x, y); c.show_text(part); x += c.text_extents(part)[4] if part.strip() else c.text_extents(part.replace(" ", "i"))[4]
    if int(T * 3) % 2 == 0: c.set_source_rgba(*TERM, .9); c.rectangle(x + 2, y - size * .78, size * .55, size * .95); c.fill()
    c.new_path()
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 600; c.select_font_face(SG, 0, 1); fs = 96
    for l in q:
        c.set_font_size(96); fs = min(fs, 96 * 900 / c.text_extents(" ".join(wsplit(w)[1] for w in l["cap"].split()))[4])
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(fs); tw = c.text_extents(" ".join(plain))[4]
        x = 540 - tw / 2; a = cl((T - l["t0"]) / .15)
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, a); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 128
    for i, (s, col) in enumerate((("EGGS", YEL), ("CABBAGE", GREEN))):
        a = sg(T, q[0]["t0"] + 1.2 + .3 * i, q[0]["t0"] + 1.5 + .3 * i); x = 330 + 420 * i; sc = 1 + .05 * math.sin(T * 5 + i * 2)
        c.save(); c.translate(x, 1040); c.scale(sc, sc); c.set_source_rgba(*col, a); c.rectangle(-170, -62, 340, 110); c.fill(); text(c, s, 0, 18, 52, SG, True, (0.05, 0.08, 0.1), a, "c"); c.restore()
    label(c, "OR SOMETHING WORSE? COMMENT BELOW", 540, 1240, cl((T - q[-1]["t1"]) / .3), CYAN, 30, "c", True)
# ================= THE FILM =================
QST = [l for l in CAPS if l["q"]][0]["t0"] - .05
R3D = [(0, 20.0), (42.0, 99)]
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
        cctv = (6.0 <= T < 19.6) or (42.0 <= T < 56.0)
        if cctv: hud(c, T); meter(c, T); steps(c, T); callcard(c, T)
        if 54.0 <= T: logo(c, T - 55.75, 540, 860, 400)
    elif T < 28.0: school(c, T)
    elif T < 33.0: injector(c, T)
    elif T < 36.0: nose(c, T)
    elif T < 40.0: fifth(c, T)
    else: uklaw(c, T)
    for t0 in (28.0,):
        if t0 <= T < t0 + .2: c.set_source_rgba(1, 1, 1, .8 * (1 - sg(T, t0, t0 + .2))); c.paint()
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
