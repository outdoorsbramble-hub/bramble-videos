"""ep44 Why does your kettle switch itself off? THE KETTLE RACE.
3D (f3d/, rendered by lowpoly/scene.js): hook 0-5.2, black, calm kettle 5.35-6.4, the race 6.4-17.07 and 21.33-27.73, B lid open + quiet dip + DROP 2 36.27-46.93,
morning / slogan / question 57.6-end. Drawn here (cairo): the RACE TRACKER (three lanes A/B/C: heat, water, status, finishing order; NEW), pick chips, blueprint cut-ins
(17.07-21.33 the boil-dry switch, 27.73-36.27 the steam path + bimetal disc + jam-jar lid, 46.93-48.2 saved, 48.2-55.0 why steam (mountain), 55.0-57.6 1955),
ink over the 3D lid-open shot, LABEL-TAPE captions (NEW), the logo stamp on the slogan, the A/B/C question.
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
    t = "DWG No. 044"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
# ep44 FILM
YEL = (1.0, 0.82, 0.25); WHT = (1, 1, 1); GREEN = (0.37, 0.88, 0.54)
KCOL = [(0.85, 0.27, 0.23), (0.16, 0.65, 0.63), (0.95, 0.76, 0.19)]; KNAME = ["NORMAL", "LID OPEN", "EMPTY"]
ON = [13.0, 13.27, 13.53]; OFF = [23.75, DROP2, 15.6]; PLACE = {2: "1ST", 0: "2ND", 1: "3RD"}
def hs(i, k): return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1
def title(c, s, T, t0, rgb=CYAN, y=560): label(c, s, 540, y, sg(T, t0, t0 + .3), rgb, 38, "c", True)
def race(i, T):   # mirrors raceState() in scene.js
    on = 1 if ON[i] <= T < OFF[i] else 0; level = 0 if i == 2 else .78; boil = 0; heat = 0
    if i == 2: heat = (cl((T - ON[i]) / 2.0) if T < OFF[i] else math.exp(-(T - OFF[i]) * .6)) if T >= ON[i] else 0
    else:
        boil = (sg(T, 19.0, 21.0) * (1 if T < OFF[i] else math.exp(-(T - OFF[i]) * 1.6))) if T >= ON[i] else 0
        heat = (cl((T - ON[i]) / 6.0) if T < OFF[i] else math.exp(-(T - OFF[i]) * .8)) if T >= ON[i] else 0
    if i == 1: level = .78 - .74 * sg(T, 36.0, 44.6)
    if i == 1 and T >= OFF[1]: level = .04
    return on, level, boil, heat
def chip(c, ch, x, y, r, rgb, a=1., size=None):
    c.new_path(); c.set_source_rgba(*rgb, a); c.arc(x, y, r, 0, 2 * math.pi); c.fill(); c.set_source_rgba(1, 1, 1, .9 * a); c.set_line_width(4); c.arc(x, y, r, 0, 2 * math.pi); c.stroke()
    text(c, ch, x, y + (size or r) * .36, size or r * 1.05, SG, True, WHT, a, "c")
# ---------------- the RACE TRACKER (NEW): three lanes, heat + water + status + finishing order ----------------
def tracker(c, T):
    if T < DROP or T >= 57.6: return
    a = sg(T, DROP, DROP + .25); k = mix(1.2, 1, ea((T - DROP) / .2)) * .76
    c.save(); c.translate(540, 118); c.scale(k, k); c.translate(-540, -150)
    c.set_source_rgba(*DARK, .78 * a); c.rectangle(70, 150, 940, 330); c.fill(); c.set_source_rgba(*DIM, .8 * a); c.set_line_width(3); c.rectangle(70, 150, 940, 330); c.stroke()
    label(c, "THE KETTLE RACE", 100, 198, a, CYAN, 34, "l", True)
    if 13.0 <= T < DROP2 + .5: label(c, "\u25b6\u25b6 TIME-LAPSE", 980, 196, a * (.6 + .4 * (math.sin(T * 6) > 0)), ORANGE, 24, "r", True)
    for i in range(3):
        y = 250 + i * 76; on, lev, boil, heat = race(i, T); rgb = KCOL[i]
        chip(c, "ABC"[i], 125, y, 31, rgb, a, 36); label(c, KNAME[i], 168, y + 11, a, INK, 30, "l", True)
        x0, x1 = 420, 690   # heat bar + water bar
        c.set_source_rgba(1, 1, 1, .12 * a); c.rectangle(x0, y - 22, x1 - x0, 20); c.fill()
        c.set_source_rgba(*mix3(YEL, RED, cl(heat)), a); c.rectangle(x0, y - 22, (x1 - x0) * cl(heat), 20); c.fill()
        c.set_source_rgba(1, 1, 1, .12 * a); c.rectangle(x0, y + 6, x1 - x0, 12); c.fill()
        c.set_source_rgba(*WATER, a); c.rectangle(x0, y + 6, (x1 - x0) * lev / .78, 12); c.fill()
        if i == 0 and T < 17.0: label(c, "HEAT", x0 - 10, y - 6, a * .8, DIM, 18, "r", True); label(c, "WATER", x0 - 10, y + 18, a * .8, DIM, 18, "r", True)
        # status
        if T < ON[i]: st, col = "READY", DIM
        elif T >= OFF[i]: st, col = "OFF: " + PLACE[i], GREEN
        elif i == 1 and T >= OFF[0]: st, col = "STILL BOILING", RED
        elif boil > .5: st, col = "BOILING", RED
        else: st, col = "HEATING", ORANGE
        pulse = 1 if not (st == "STILL BOILING") else .55 + .45 * (math.sin(T * 7) > 0)
        kk = 1 + .25 * math.exp(-(T - OFF[i]) * 8) if T >= OFF[i] else 1
        c.save(); c.translate(985, y + 11); c.scale(kk, kk); label(c, st, 0, 0, a * pulse, col, 31, "r", True); c.restore()
    c.restore()
# ---------------- picks (10.67-12.8) and labels over the wide shot ----------------
def picks(c, T):
    if 10.9 <= T < 12.9:
        a = sg(T, 10.9, 11.1) * (1 - sg(T, 12.7, 12.9))
        for i in range(3): x = 300 + i * 240; s = 1 + .08 * math.sin(T * 8 + i * 2); chip(c, "ABC"[i], x, 1322, 60 * s, KCOL[i], a, 68)
        label(c, "PICK ONE", 540, 1238, a, INK, 36, "c", True)
# ---------------- blueprint kettle section (shared) ----------------
def kettle_section(c, x, y, s, T, a=1., level=.7, boiling=0., steam=0., disc_floor=0., disc_top=None, glow=0., old=False):
    """a cutaway jug kettle, base at (x, y), ~300*s px tall. disc_floor: 0 bowed .. 1 snapped (boil-dry switch); disc_top: steam disc (None = hidden)"""
    c.save(); c.translate(x, y); c.scale(s, s)
    W0, W1, Hh = 150, 128, 300   # half widths at base / top, height
    # water
    if level > 0.01:
        wy = -Hh * .9 * level; c.set_source_rgba(*WATER, .32 * a); c.move_to(-W0 + 14, -22); c.line_to(W0 - 14, -22); c.line_to(W0 - 14 - (W0 - W1) * level * .9, wy); c.line_to(-W0 + 14 + (W0 - W1) * level * .9, wy); c.close_path(); c.fill()
        c.set_source_rgba(*WATER, .9 * a); c.set_line_width(3); c.move_to(-W0 + 18, wy); 
        for k in range(21): c.line_to(-W0 + 18 + (2 * W0 - 36) * k / 20, wy + 4 * math.sin(k * 1.3 + T * 9) * boiling)
        c.stroke()
        for i in range(int(16 * boiling)):   # bubbles
            p = (hs(i, 2) + T * (.8 + .5 * hs(i, 3))) % 1; bx = -W0 + 30 + (2 * W0 - 60) * hs(i, 4); by = -30 + (wy + 30) * p
            c.new_path(); c.set_source_rgba(1, 1, 1, .8 * a); c.set_line_width(2.5); c.arc(bx, by, 5 + 5 * p, 0, 2 * math.pi); c.stroke()
    # body outline
    c.set_source_rgba(*INK, a); c.set_line_width(6 / s)
    c.move_to(-W0, 0); c.line_to(-W1, -Hh); c.line_to(W1, -Hh); c.line_to(W0, 0); c.close_path(); c.stroke()
    c.set_line_width(3 / s); c.set_source_rgba(*DIM, a); c.move_to(-W0 + 14, -22); c.line_to(W0 - 14, -22); c.stroke()   # floor plate
    # lid + spout + handle (handle has the steam channel)
    c.set_source_rgba(*INK, a); c.set_line_width(6 / s)
    c.move_to(-W1 - 4, -Hh - 4); c.line_to(W1 + 4, -Hh - 4); c.stroke(); c.rectangle(-18, -Hh - 26, 36, 18); c.stroke()
    c.move_to(-W1 + 6, -Hh + 30); c.line_to(-W1 - 70, -Hh - 30); c.line_to(-W1 - 60, -Hh - 44); c.line_to(-W1 + 10, -Hh + 4); c.stroke()
    c.move_to(W1, -Hh + 20); c.curve_to(W1 + 120, -Hh + 20, W1 + 150, -40, W0 + 20, -30); c.stroke()
    c.move_to(W1, -Hh + 60); c.curve_to(W1 + 80, -Hh + 60, W1 + 100, -70, W0 + 6, -64); c.stroke()
    # element under the floor
    c.set_source_rgba(*mix3(DIM, ORANGE, glow), a); c.set_line_width(7 / s)
    for k in range(5): c.arc(-90 + k * 45, -11, 14, math.pi, 2 * math.pi); 
    c.stroke(); 
    if glow > .05: glow_(c, 0, -12, 150, ORANGE, .35 * glow * a)
    # boil-dry disc under the floor
    c.set_source_rgba(*(ORANGE if disc_floor > .5 else CYAN), a); c.set_line_width(6 / s); bw = -14 + 28 * (1 if disc_floor > .5 else 0) if disc_floor in (0, 1) else -14 + 28 * disc_floor
    c.move_to(-40, 14); c.curve_to(-15, 14 + bw, 15, 14 + bw, 40, 14); c.stroke()
    # steam disc at the bottom of the handle
    if disc_top is not None:
        dx, dy = W0 + 46, -46; bw = -12 + 24 * disc_top; c.set_source_rgba(*(ORANGE if disc_top > .5 else CYAN), a); c.set_line_width(6 / s); c.move_to(dx - 24, dy); c.curve_to(dx - 8, dy + bw, dx + 8, dy + bw, dx + 24, dy); c.stroke()
    c.restore()
def glow_(c, x, y, r, rgb, a): glow(c, x, y, r, rgb, a)
def tick(c, x, y, s, rgb, a):
    if a <= 0: return
    c.new_path(); c.set_source_rgba(*rgb, a); c.set_line_width(12 * s); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x - 24 * s, y); c.line_to(x - 6 * s, y + 20 * s); c.line_to(x + 28 * s, y - 24 * s); c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)
def cross(c, x, y, s, rgb, a):
    if a <= 0: return
    c.new_path(); c.set_source_rgba(*rgb, a); c.set_line_width(12 * s); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x - 22 * s, y - 22 * s); c.line_to(x + 22 * s, y + 22 * s); c.move_to(x + 22 * s, y - 22 * s); c.line_to(x - 22 * s, y + 22 * s); c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)
def steamdots(c, pts, T, n=18, a=1., rate=.35, r=9):
    """dots flowing along a polyline of screen points"""
    L = [0];
    for p, q in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
    for i in range(n):
        u = ((i / n) + T * rate) % 1 * L[-1]; j = 0
        while j < len(L) - 2 and L[j + 1] < u: j += 1
        f = (u - L[j]) / max(1e-6, L[j + 1] - L[j]); x = mix(pts[j][0], pts[j + 1][0], f); y = mix(pts[j][1], pts[j + 1][1], f)
        c.new_path(); glow(c, x, y, r * 2.4, WHT, .35 * a); c.set_source_rgba(1, 1, 1, .95 * a); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
# ---------------- blueprint A: kettle C's boil-dry switch (17.07-21.33) ----------------
def floorsw(c, T):
    title(c, "KETTLE C: EMPTY", T, 17.07, KCOL[2] and YEL)
    a = sg(T, 17.07, 17.4); flip = sg(T, 19.3, 19.45); g = cl((T - 17.1) / 2.0) * (1 - .8 * sg(T, 20.4, 21.2))
    kettle_section(c, 470, 1150, 1.45, T, a, level=0, glow=g, disc_floor=flip)
    # heat waves with nowhere to go
    for i in range(3):
        x = 380 + i * 90; c.set_source_rgba(*ORANGE, a * g * .9); c.set_line_width(5); c.new_path()
        for k in range(14): yy = 1110 - k * 14; xx = x + 9 * math.sin(k * .8 + T * 8 + i); (c.line_to if k else c.move_to)(xx, yy)
        c.stroke()
    label(c, "NO WATER TO SOAK UP THE HEAT", 540, 635, a * sg(T, 17.5, 17.8), ORANGE, 26, "c", True)
    leader(c, 470, 1172, 760, 1290, "BOIL-DRY SWITCH", a * sg(T, 18.0, 18.3), CYAN, 28, "c")
    # thermometer racing up
    tx, ty0, ty1 = 900, 1180, 820; v = cl((T - 17.2) / 2.1) * (1 - .6 * sg(T, 20.4, 21.2))
    c.set_source_rgba(*INK, a); c.set_line_width(4); c.rectangle(tx - 16, ty1, 32, ty0 - ty1); c.stroke(); c.new_path(); c.arc(tx, ty0 + 22, 30, 0, 2 * math.pi); c.set_source_rgba(*mix3(YEL, RED, v), a); c.fill()
    c.set_source_rgba(*mix3(YEL, RED, v), a); c.rectangle(tx - 9, ty0 - (ty0 - ty1) * v, 18, (ty0 - ty1) * v + 10); c.fill()
    label(c, "TOO HOT", tx, ty1 - 20, a * sg(T, 19.0, 19.2), RED, 24, "c", True)
    if 19.3 <= T < 19.8: burst(c, 470, 1172, T - 19.3, 110, CYAN)
    # the supply line breaking
    if T > 19.45:
        u = sg(T, 19.45, 19.7); c.set_source_rgba(*RED, a); c.set_line_width(6); c.move_to(130, 1240); c.line_to(300 - 40 * u, 1240); c.stroke(); c.move_to(330 + 40 * u, 1240); c.line_to(440, 1240); c.stroke()
        label(c, "POWER", 130, 1225, a, DIM, 22, "l", True)
    stamp(c, "POWER CUT", 540, 1330, T - 20.35 if T >= 20.35 else -1, ORANGE, 70, -.05)
# ---------------- blueprint B: the steam path (27.73-36.27) ----------------
def steampath(c, T):
    title(c, "WHAT FLIPPED THE SWITCH?", T, 27.73)
    a = sg(T, 27.73, 28.05); snap = sg(T, 35.15, 35.27); bend = cl((T - 34.0) / 1.15) * .45 if T < 35.15 else 1.0
    X, Y, S = 430, 1200, 1.3
    kettle_section(c, X, Y, S, T, a, level=.72, boiling=1. if T < 35.3 else .4, disc_top=(bend if T < 35.15 else 1.0) if T > 30.0 else None)
    # steam rises out of the water, into the channel at the top of the handle, down to the disc
    top = (X + 128 * S + 10, Y - 280 * S); mid = (X + (128 + 110) * S, Y - 200 * S); low = (X + (150 + 60) * S, Y - 70 * S); disc = (X + (150 + 46) * S, Y - 46 * S)
    if T > 28.3:
        rise = [(X - 40, Y - 160), (X + 30, Y - 330), (top[0] - 30, top[1] + 10)]
        steamdots(c, rise, T, 10, a * sg(T, 28.3, 28.6), .4, 10)
        label(c, "STEAM", X - 110, Y - 330, a * sg(T, 28.6, 28.9), INK, 40, "c", True)
    if T > 30.5:
        chan = [top, (top[0] + 90, top[1] + 20), mid, low, disc]
        c.set_source_rgba(*CYAN, a * .6); c.set_line_width(4); c.set_dash([10, 8]); c.move_to(*chan[0])
        for p in chan[1:]: c.line_to(*p)
        c.stroke(); c.set_dash([])
        steamdots(c, chan, T, 9, a * sg(T, 30.5, 30.9), .5, 9)
        label(c, "CHANNEL IN THE HANDLE", 840, 880, a * sg(T, 30.7, 31.0), CYAN, 24, "c", True)
    # zoom inset on the disc: two metals bonded, bends, then SNAPS
    if T > 32.2:
        u = sg(T, 32.2, 32.6); ix, iy, r = 800, 1130, 165 * mix(.5, 1, ea(u))
        c.save(); c.new_path(); c.arc(ix, iy, r, 0, 2 * math.pi); c.clip(); c.set_source_rgba(*NAVY, .97); c.paint()
        b = (-40 + 80 * bend) if T < 35.15 else 40
        for k, col in enumerate((ORANGE, CYAN)):
            c.set_source_rgba(*col, u); c.set_line_width(14); c.move_to(ix - 110, iy + k * 14); c.curve_to(ix - 40, iy + k * 14 + b, ix + 40, iy + k * 14 + b, ix + 110, iy + k * 14); c.stroke()
        label(c, "2 METALS, BONDED", ix, iy - 80, u, INK, 22, "c", True)
        label(c, "HEAT BENDS IT", ix, iy + 110, u * sg(T, 34.0, 34.3) * (1 - sg(T, 35.1, 35.2)), ORANGE, 22, "c", True)
        label(c, "SNAP!" if False else "IT SNAPS OVER", ix, iy + 110, u * sg(T, 35.2, 35.3), ORANGE, 24, "c", True)
        c.restore(); c.set_source_rgba(*CYAN, u); c.set_line_width(5); c.new_path(); c.arc(ix, iy, r, 0, 2 * math.pi); c.stroke()
        leader(c, disc[0], disc[1], ix - r + 10, iy + r - 20, "", 0)
        c.set_source_rgba(*CYAN, u); c.set_line_width(3); c.move_to(disc[0] + 10, disc[1]); c.line_to(ix - r * .8, iy + r * .5); c.stroke()
    if 35.15 <= T < 35.7: burst(c, 800, 1140, T - 35.15, 120, ORANGE)
    stamp(c, "SWITCH: OFF", 560, 680, T - 35.35 if T >= 35.35 else -1, GREEN, 48, -.05)
    # jam-jar lid comparison (35.6-)
    if T > 35.6:
        u = sg(T, 35.6, 35.9); jx, jy = 250, 1330; c.set_source_rgba(*INK, u); c.set_line_width(5); c.rectangle(jx - 70, jy - 10, 140, 110); c.stroke()
        pop = sg(T, 36.0, 36.08); c.move_to(jx - 80, jy - 10); c.curve_to(jx - 30, jy - 10 + 14 - 34 * pop, jx + 30, jy - 10 + 14 - 34 * pop, jx + 80, jy - 10); c.stroke()
        label(c, "LIKE A JAM-JAR LID", jx + 110, jy + 60, u, INK, 24, "l", True)
# ---------------- ink over the 3D lid-open shot (36.27-38.4) ----------------
def lidink(c, T):
    if not (36.5 <= T < 38.4): return
    a = sg(T, 36.5, 36.8)
    label(c, "STEAM ESCAPES", 540, 430, a, ORANGE, 38, "c", True)
    label(c, "DISC NEVER FEELS IT", 540, 1250, a * sg(T, 37.2, 37.5), RED, 30, "c", True)
# ---------------- blueprint C: B saved (46.93-48.2) ----------------
def saved(c, T):
    title(c, "KETTLE B: BOILED DRY", T, 46.93, KCOL[1])
    a = sg(T, 46.93, 47.2); flip = sg(T, 47.3, 47.42); g = cl((T - 46.9) / .4) * (1 - .8 * sg(T, 47.6, 48.2))
    kettle_section(c, 540, 1180, 1.45, T, a, level=.03, glow=g, disc_floor=flip)
    if 47.3 <= T < 47.8: burst(c, 540, 1202, T - 47.3, 110, CYAN)
    stamp(c, "SAVED BY SWITCH 2", 540, 760, T - 47.5 if T >= 47.5 else -1, GREEN, 56, -.05)
# ---------------- blueprint D: why steam? (48.2-55.0) ----------------
def therm(c, x, y, h, v, rgb, a):
    c.set_source_rgba(*INK, a); c.set_line_width(4); c.rectangle(x - 12, y - h, 24, h); c.stroke(); c.new_path(); c.arc(x, y + 18, 24, 0, 2 * math.pi); c.set_source_rgba(*rgb, a); c.fill(); c.rectangle(x - 7, y - h * v, 14, h * v + 8); c.fill()
def mountain(c, T):
    title(c, "WHY STEAM?", T, 48.2)
    a = sg(T, 48.2, 48.5)
    # ground: sea level left, mountain right
    c.set_source_rgba(*DIM, a); c.set_line_width(5); c.move_to(80, 1260); c.line_to(420, 1260); c.line_to(700, 880); c.line_to(1000, 1260); c.stroke()
    c.set_source_rgba(*WATER, a * .6); c.set_line_width(4); c.move_to(80, 1275); [c.line_to(80 + k * 17, 1275 + 5 * math.sin(k + T * 3)) for k in range(21)]; c.stroke()
    label(c, "SEA LEVEL", 250, 1320, a, DIM, 24, "c", True); label(c, "UP A MOUNTAIN", 700, 1320, a * sg(T, 49.0, 49.3), DIM, 24, "c", True)
    # kettles (small sections) + their boiling point
    kettle_section(c, 250, 1250, .5, T, a, level=.7, boiling=1.)
    u = sg(T, 49.0, 49.4); kettle_section(c, 700, 870, .5, T, u * a, level=.7, boiling=1.)
    label(c, "BOILS AT 100\u00b0C", 250, 1050, a * sg(T, 48.6, 48.9), INK, 26, "c", True)
    label(c, "BOILS BELOW 100\u00b0C", 700, 680, u * sg(T, 50.2, 50.5), ORANGE, 26, "c", True)
    # a thermometer switch set to 100 would work at the beach but never trip up the mountain
    if T > 51.0:
        v = sg(T, 51.0, 51.3); label(c, "A SWITCH SET TO 100\u00b0C?", 470, 1000, v * (1 - sg(T, 52.5, 52.7)), CYAN, 28, "c", True)
        tick(c, 370, 1070, 1, GREEN, v * (1 - sg(T, 52.5, 52.7))); cross(c, 815, 740, 1, RED, v * (1 - sg(T, 52.5, 52.7)))
        label(c, "NEVER TRIPS", 880, 800, v * (1 - sg(T, 52.5, 52.7)), RED, 22, "c", True)
    # but steam is there whenever it boils
    if T > 52.7:
        v = sg(T, 52.7, 53.0)
        steamdots(c, [(250, 1110), (250, 990)], T, 5, v, .6, 9); steamdots(c, [(700, 730), (700, 620)], T, 5, v, .6, 9)
        tick(c, 340, 1000, 1, GREEN, v); tick(c, 790, 640, 1, GREEN, v)
        stamp(c, "STEAM: EVERY TIME", 540, 1340, T - 53.2 if T >= 53.2 else -1, GREEN, 50, -.04)
# ---------------- blueprint E: 1955 (55.0-57.6) ----------------
def y1955(c, T):
    a = sg(T, 55.0, 55.3); c.set_source_rgba(.5, .32, .1, .3 * a); c.paint()   # sepia wash
    SEP = (0.98, 0.86, 0.62)
    # a generic 1950s kettle: rounded pot, curved spout, arched handle, a bimetal strip at the back
    x, y = 470, 1150; c.set_source_rgba(*SEP, a); c.set_line_width(6)
    c.save(); c.translate(x, y - 150); c.scale(1.15, 1); c.arc(0, 0, 170, math.pi * .05, math.pi * .95); c.restore(); c.stroke()
    c.move_to(x - 160, y - 110); c.curve_to(x - 260, y - 160, x - 280, y - 250, x - 300, y - 300); c.stroke()
    c.move_to(x - 120, y - 280); c.curve_to(x - 80, y - 420, x + 80, y - 420, x + 120, y - 280); c.stroke()
    c.move_to(x - 196, y - 150); c.line_to(x + 196, y - 150); c.stroke(); c.rectangle(x - 190, y - 8, 380, 20); c.stroke()
    # steam to the strip at the back
    strip = (x + 235, y - 160); steamdots(c, [(x + 20, y - 330), (x + 160, y - 330), strip], T, 7, a * sg(T, 55.6, 55.9), .5, 9)
    c.set_source_rgba(*ORANGE, a * sg(T, 55.8, 56.0)); c.set_line_width(12); c.move_to(strip[0] - 10, strip[1] - 40); c.line_to(strip[0] - 10, strip[1] + 60); c.stroke()
    leader(c, strip[0], strip[1], 840, 1280, "BIMETAL STRIP", a * sg(T, 56.0, 56.3), ORANGE, 26, "c")
    label(c, "FIRST KETTLE TO SWITCH ITSELF OFF", 540, 620, a * sg(T, 55.4, 55.7), SEP, 28, "c", True)
    stamp(c, "1955", 330, 1330, T - 56.5 if T >= 56.5 else -1, ORANGE, 90, -.06)
# ---------------- LABEL-TAPE captions (NEW): embossed label-maker tape printed out word by word ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1440):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .3 and not l["q"]]
    if not cur: return
    li = CAPS.index(cur[-1]); l = cur[-1]; words = l["cap"].split(); plain = [wsplit(w)[1].replace("_", " ").upper() for w in words]; size = 70
    c.select_font_face(SG, 0, 1); c.set_font_size(size); sp = 26; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    if tw > 840: size *= 840 / tw; c.set_font_size(size); sp *= 840 / tw; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    first = l["t0"] < .3; n = len(words) if first else sum(1 for i in range(len(words)) if i < len(l["w"]) and T >= l["w"][i])
    if n == 0: return
    c.save(); c.translate(540, y); c.rotate(.02 if li % 2 else -.02)
    x0 = -tw / 2 - 30; wd = sum(ws[:n]) + sp * (n - 1) + 60; h = size * 1.35
    # the tape: black with a subtle sheen, printed out to the current word
    c.set_source_rgba(0, 0, 0, .35); c.rectangle(x0 + 6, -h / 2 + 8, wd, h); c.fill()
    g = cairo.LinearGradient(0, -h / 2, 0, h / 2); g.add_color_stop_rgb(0, .16, .16, .17); g.add_color_stop_rgb(.5, .09, .09, .1); g.add_color_stop_rgb(1, .05, .05, .06)
    c.set_source(g); c.rectangle(x0, -h / 2, wd, h); c.fill()
    c.set_source_rgba(1, 1, 1, .08); c.rectangle(x0, -h / 2 + 4, wd, 3); c.fill()
    x = -tw / 2
    for i in range(n):
        k = wsplit(words[i])[0]; p = plain[i]; ww = ws[i]
        if k:   # coloured tape patch behind key words
            col = YEL if k == "y" else ORANGE if k in ("o", "r") else CYAN; c.set_source_rgba(*col, 1); c.rectangle(x - 10, -h / 2 + 6, ww + 20, h - 12); c.fill()
            tc, hl = (0.08, 0.08, 0.1), (1, 1, 1, .45)
        else: tc, hl = (0.97, 0.97, 0.95), (0, 0, 0, .8)
        c.set_source_rgba(*hl); c.move_to(x + 2, size * .35 + 3); c.show_text(p)       # emboss shadow / highlight
        c.set_source_rgba(*tc, 1); c.move_to(x, size * .35); c.show_text(p)
        x += ww + sp
    c.new_path(); c.restore()
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 560; c.select_font_face(SG, 0, 1); fs = 96
    for l in q:
        c.set_font_size(96); fs = min(fs, 96 * 900 / c.text_extents(" ".join(wsplit(w)[1] for w in l["cap"].split()))[4])
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(fs); tw = c.text_extents(" ".join(plain))[4]
        x = 540 - tw / 2; a = cl((T - l["t0"]) / .15)
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, a); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 128
    for i in range(3):
        a = sg(T, q[0]["t0"] + .6 + .25 * i, q[0]["t0"] + .9 + .25 * i); s = 1 + .06 * math.sin(T * 5 + i * 2)
        chip(c, "ABC"[i], 270 + 270 * i, 1050, 105 * s, KCOL[i], a, 120); label(c, KNAME[i], 270 + 270 * i, 1205, a, INK, 28, "c", True)
    label(c, "COMMENT A, B OR C", 540, 1330, cl((T - q[-1]["t1"]) / .3), CYAN, 34, "c", True)
# ================= THE FILM =================
QST = [l for l in CAPS if l["q"]][0]["t0"] - .05
R3D = [(0, 17.07), (21.33, 27.73), (36.27, 46.93), (57.6, 99)]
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
        picks(c, T); lidink(c, T)
        if 59.73 <= T: logo(c, T - 60.25, 540, 880, 380)
    elif T < 21.33: floorsw(c, T)
    elif T < 36.27: steampath(c, T)
    elif T < 48.2: saved(c, T)
    elif T < 55.0: mountain(c, T)
    else: y1955(c, T)
    tracker(c, T)
    for t0 in (17.07, 27.73, 46.93, 57.6):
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
