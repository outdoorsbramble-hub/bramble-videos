"""ep41 Why is the British plug so big? WILDCARD: COUNTDOWN OF SECRETS.
3D (f3d/, rendered by lowpoly/scene.js): hook 0-5.35, calm plug + secret 4 (man pulls it half out, macro) 5.55-13.3, secret 3 macro 17.73-22.8, calm room 31.8-35.47,
the dip (lamp cable warming) 38.0-42.9, exploded plug turntable 50.67-58.27, payoff + question background 58.27-end. Drawn here (cairo): sleeve section (13.3-17.73),
earth pin + shutters section (22.8-31.8), the ring (35.47-38.0), the fuse blowing (43.07-50.67), the SECRETS FOUND 0/4 tracker + secret title slams (NEW), slide-up captions
with a cyan ticker bar (NEW), checklist + logo on the turntable, the 1-2-3-4 question.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im, ImageFilter as _IF
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); RED = (1.0, 0.32, 0.26); WATER = (0.45, 0.72, 0.95); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 3 * BAR; DROP2 = 17 * BAR; QSTART = 60.7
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
    t = "DWG No. 041"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
# ---------------- SECRET 4: the sleeve section (side elevation, plug pulled half out of the socket) ----------------
def sleeves(c, T):
    a = sg(T, 10.1, 10.4); label(c, "SECRET 4 \u00b7 SIDE SECTION", 540, 330, a, CYAN, 34, "c", True)
    # wall + socket (left), contacts inside
    rect(c, 90, 520, 160, 900, INK, a, 5); hatch(c, 90, 520, 160, 900, DIM, a); label(c, "WALL", 170, 500, a, DIM, 24, "c", True)
    rect(c, 250, 600, 60, 740, INK, a, 5, NAVY); label(c, "SOCKET", 280, 1380, a, DIM, 24, "c", True)
    out = 150 * sg(T, 10.2, 11.0)          # how far the plug has come out (px)
    px = 310 + out                          # plug face x
    for y, long, live in ((700, 1, False), (1030, 0, True)):
        L = 330 if long else 270; x0 = px - L
        # contact block in the socket grips the pin tip
        rect(c, 200, y - 36, 50, 72, ORANGE if live else DIM, a, 4, NAVY)
        if live:
            slv = 130                        # the sleeve: the part next to the plug body
            c.set_source_rgba(*INK, a); c.rectangle(x0, y - 22, L - slv, 44); c.fill()
            c.set_source_rgba(*CYAN, a); c.rectangle(px - slv, y - 24, slv, 48); c.fill(); hatch(c, px - slv, y - 24, slv, 48, NAVY, a, 10)
            glow(c, x0 + 30, y, 90, ORANGE, .5 * a * sg(T, 10.5, 10.9))
        else:
            c.set_source_rgba(*INK, a); c.rectangle(x0, y - 26, L, 52); c.fill()
    rect(c, px, 560, 250, 820, INK, a, 6, NAVY); label(c, "PLUG", px + 125, 1430, a, DIM, 26, "c", True)
    # gap marker
    if out > 40:
        u = sg(T, 11.0, 11.3); arrow(c, 312, 1180, px - 6, 1180, ORANGE, u, 4, 16); arrow(c, px - 6, 1180, 316, 1180, ORANGE, u, 4, 16); label(c, "HALF OUT", (312 + px) / 2, 1230, u, ORANGE, 24, "c", True)
    # a finger reaching into the gap touches only the sleeve
    fu = sg(T, 13.2, 13.9); fx = mix(760, px - 60, fu); fy = mix(1250, 1090, fu)
    if fu > 0:
        c.save(); c.set_source_rgba(*INK, a); c.set_line_width(6); c.move_to(fx + 40, fy - 40); c.curve_to(fx + 10, fy - 60, fx - 30, fy - 20, fx - 20, fy + 20); c.curve_to(fx - 10, fy + 50, fx + 60, fy + 60, fx + 300, fy + 260); c.stroke(); c.restore()
        if fu > .95: burst(c, px - 60, 1058, T - 13.85, 70, CYAN, 10)
    leader(c, px - 65, 1030, 660, 880, "BLACK SLEEVE", sg(T, 11.8, 12.1), CYAN, 30)
    leader(c, 340 + out - 270 + 30, 1030, 560, 1290, "STILL LIVE", sg(T, 10.5, 10.8), ORANGE, 30)
    stamp(c, "PLASTIC ONLY", 700, 1290, T - 14.0 if T < 15.4 else -1, CYAN, 76); stamp(c, "SINCE 1984", 700, 1290, T - 15.55, ORANGE, 80)
# ---------------- SECRET 3 + 2: earth pin first, the shutters (front-on section of one outlet) ----------------
def shutters(c, T):
    label(c, "SECRET 3 + 2 \u00b7 INSIDE THE SOCKET", 540, 330, sg(T, 22.8, 23.1), CYAN, 34, "c", True)
    # socket body cut open, seen from the side: holes for earth (top) and live/neutral (bottom); shutter plate slides down
    x0 = 470; rect(c, x0, 520, 360, 940, INK, 1, 5, NAVY); hatch(c, x0, 520, 40, 940, DIM, 1)
    label(c, "SOCKET", x0 + 180, 500, 1, DIM, 26, "c", True)
    yE, yL = 700, 1130
    # plug: comes in 22.9-24.9 (earth touches at ~24.0), fully in 25.6, back out 26.6-27.6
    ins = sg(T, 22.9, 25.6) * (1 - sg(T, 26.6, 27.6))
    face = mix(150, x0, ins)
    rect(c, face - 190, 560, 190, 820, INK, 1, 6, NAVY); label(c, "PLUG", face - 95, 1430, 1, DIM, 26, "c", True)
    eL, lL = 330, 265
    c.set_source_rgba(*INK, 1); c.rectangle(face, yE - 26, eL, 52); c.fill()
    c.set_source_rgba(*INK, 1); c.rectangle(face, yL - 22, lL, 44); c.fill(); c.set_source_rgba(*CYAN, 1); c.rectangle(face, yL - 24, 105, 48); c.fill()
    # shutter: a plate covering the live hole; the earth pin's tip pushes its ramp and slides it down
    tipE = face + eL; push = cl((tipE - (x0 + 60)) / 150)
    sy = mix(yL - 60, yL + 110, push)
    c.set_source_rgba(*(CYAN if push > .9 else ORANGE), 1); c.rectangle(x0 + 40, sy, 34, 120); c.fill()
    c.set_source_rgba(*INK, 1); c.set_line_width(4); c.move_to(x0 + 57, sy); c.line_to(x0 + 57, yE + 40); c.stroke()      # linkage up to the earth hole
    c.move_to(x0 + 40, yE + 40); c.line_to(x0 + 110, yE + 40 - 60 * (1 - push)); c.stroke()                                # ramp the earth pin meets
    label(c, "SHUTTER", x0 + 180, sy + 70, 1, CYAN if push > .9 else ORANGE, 26, "l", True)
    # live pin tip must not pass a closed shutter
    if T < 26.6 and push < .9: c.set_source_rgba(*NAVY, 1); c.rectangle(x0 + 74, yL - 30, 400, 60); c.fill()
    leader(c, face + eL - 20, yE, 880, 600, "EARTH: LONGER", sg(T, 23.0, 23.3) * (1 - sg(T, 26.3, 26.5)), ORANGE, 28, "c")
    if 23.9 < T < 24.6: burst(c, x0 + 60, yE, T - 23.95, 80, CYAN)
    stamp(c, "OPEN", 800, 1250, T - 25.0 if T < 26.5 else -1, CYAN, 86)
    if T > 26.6:
        a = sg(T, 27.4, 27.7); stamp(c, "COVERED", 760, 1250, T - 27.6 if T < 29.2 else -1, ORANGE, 80)
        # something pushed at the live hole is stopped by the shutter
        u = sg(T, 29.4, 30.3); ox = mix(160, x0 + 30, u)
        if u > 0:
            c.set_source_rgba(*DIM, 1); c.set_line_width(14); c.move_to(ox - 260, yL); c.line_to(ox, yL); c.stroke(); c.arc(ox - 280, yL, 30, 0, 2 * math.pi); c.stroke()
            if u > .98: burst(c, x0 + 40, yL, T - 30.3, 80, ORANGE); stamp(c, "BLOCKED", 700, 1380, T - 30.35, ORANGE, 76)
# ---------------- the ring (quiet dip) ----------------
def ring(c, T):
    label(c, "SECRET 1 \u00b7 THE RING", 540, 330, sg(T, 35.5, 35.8), CYAN, 34, "c", True)
    u = sg(T, 35.5, 36.3); cx, cy, rw, rh = 540, 860, 330, 300
    c.set_source_rgba(*INK, 1); c.set_line_width(16); c.rectangle(cx - rw, cy - rh, 2 * rw, 2 * rh); c.stroke()
    c.set_source_rgba(*CYAN, .9); c.set_line_width(8); c.set_dash([30, 22], -T * 160); c.rectangle(cx - rw, cy - rh, 2 * rw, 2 * rh); c.stroke(); c.set_dash([])
    rect(c, cx - 70, cy + rh - 40, 140, 80, INK, 1, 5, NAVY); label(c, "FUSE BOARD", cx, cy + rh + 80, 1, DIM, 24, "c", True)
    for (x, y) in ((cx - rw, cy - 120), (cx - rw, cy + 120), (cx, cy - rh), (cx + rw, cy - 120), (cx + rw, cy + 120)):
        rect(c, x - 40, y - 30, 80, 60, INK, 1, 4, NAVY); c.set_source_rgba(*INK, 1)
        for dx in (-16, 16): c.rectangle(x + dx - 6, y + 4, 12, 8); c.fill()
        c.rectangle(x - 4, y - 18, 8, 14); c.fill()
    # a thin lamp cable off one socket; current grows, it heats
    hot = sg(T, 36.8, 38.0); bx, by = cx + rw + 40, cy + 120
    c.set_source_rgba(*mix3(INK, ORANGE, hot), 1); c.set_line_width(4); c.move_to(bx, by); c.curve_to(bx + 60, by + 140, bx - 40, by + 300, bx + 20, by + 430); c.stroke()
    glow(c, bx + 10, by + 250, 140, ORANGE, .5 * hot); label(c, "THIN LAMP CABLE", bx - 20, by + 500, 1, mix3(DIM, ORANGE, hot), 24, "c", True)
    if T > 36.6:
        k = sg(T, 36.6, 37.0)
        for i in range(3): arrow(c, cx + rw - 80 + i * 0, cy - 40 + i * 50, bx - 10, by - 20 + i * 14, ORANGE, k * .8, 5, 18)
        label(c, "MORE CURRENT", cx + 130, cy + 40, k, ORANGE, 30, "c", True)
# ---------------- SECRET 1: the fuse blows first (second drop) ----------------
def fuse(c, T):
    t = T - DROP2; label(c, "SECRET 1 \u00b7 INSIDE THE PLUG", 540, 330, 1, CYAN, 34, "c", True)
    if t < .25: glow(c, 540, 860, 700, ORANGE, .45 * (1 - t / .25))
    # plug outline, front elevation, cover off: live pin -> fuse -> brown wire -> cable
    rect(c, 240, 480, 600, 820, INK, 1, 6, NAVY); label(c, "PLUG \u00b7 COVER OFF", 540, 460, 1, DIM, 24, "c", True)
    c.set_source_rgba(*INK, 1); c.rectangle(505, 560, 70, 150); c.fill(); label(c, "EARTH", 640, 640, 1, DIM, 24, "l", True)
    for x in (340, 700): c.rectangle(x, 900, 110, 70); c.fill()
    label(c, "LIVE", 395, 1010, 1, ORANGE, 24, "c", True); label(c, "NEUTRAL", 755, 1010, 1, DIM, 24, "c", True)
    # fuse cartridge between the live pin and the live wire
    fx0, fx1, fy = 330, 560, 800; blown = t > .05
    rect(c, fx0, fy - 34, fx1 - fx0, 68, INK, 1, 5, NAVY); c.set_source_rgba(*INK, 1); c.rectangle(fx0 - 20, fy - 40, 24, 80); c.fill(); c.rectangle(fx1 - 4, fy - 40, 24, 80); c.fill()
    c.set_line_width(5)
    if not blown:
        c.set_source_rgba(*ORANGE, 1); c.move_to(fx0, fy); c.line_to(fx1, fy); c.stroke()
    else:
        c.set_source_rgba(*INK, .9); c.move_to(fx0, fy); c.line_to(fx0 + 90, fy + 6); c.stroke(); c.move_to(fx1, fy); c.line_to(fx1 - 90, fy - 6); c.stroke()
        burst(c, (fx0 + fx1) / 2, fy, t - .05, 110, ORANGE, 14)
    label(c, "FUSE", (fx0 + fx1) / 2, fy - 60, 1, ORANGE if not blown else CYAN, 30, "c", True)
    # wires down to the cable, which stays cool
    cold = sg(t, .2, .9)
    c.set_source_rgba(*mix3(ORANGE, CYAN, cold), 1); c.set_line_width(12); c.move_to(fx1 + 20, fy); c.curve_to(640, 900, 560, 1150, 540, 1300); c.line_to(540, 1560); c.stroke()
    c.set_source_rgba(*INK, 1); c.set_line_width(12); c.move_to(755, 970); c.curve_to(720, 1120, 580, 1200, 560, 1300); c.stroke()
    if t < 0:   # (never: before the drop the section is not shown)
        pass
    glow(c, 540, 1450, 160, ORANGE, .5 * (1 - cold)); label(c, "CABLE", 620, 1520, 1, mix3(ORANGE, CYAN, cold), 28, "l", True)
    leader(c, (fx0 + fx1) / 2, fy, 300, 640, "BLOWS FIRST", sg(T, 46.0, 46.3), ORANGE, 30)
    stamp(c, "CABLE SAVED", 540, 1250, T - 48.1 if T < 49.5 else -1, CYAN, 76)
    if T > 49.5: stamp(c, "BS 1363 \u00b7 1947", 540, 1100, T - 49.65, ORANGE, 70, rot=.06)
# ---------------- the countdown tracker + secret title slams (NEW) ----------------
FOUND = [14.0, 20.9, 25.2, 46.0]
def tracker(c, T):
    if T < DROP or T >= 58.27: return
    a = sg(T, DROP, DROP + .3); n = sum(1 for f in FOUND if T >= f)
    x0, y0 = 470, 170; c.set_source_rgba(*NAVY, .82 * a); c.rectangle(x0 - 20, y0 - 2, 530, 60); c.fill(); label(c, "SECRETS FOUND", x0, y0 + 36, a, INK, 24, "l", True)
    for i in range(4):
        x = x0 + 250 + i * 46; on = T >= FOUND[i]; u = sg(T, FOUND[i], FOUND[i] + .15) if on else 0
        c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x - 2, y0 + 8, 38, 38); c.fill()
        c.set_source_rgba(*(CYAN if on else DIM), a); c.set_line_width(3); c.rectangle(x, y0 + 10, 34, 34); c.stroke()
        if on: c.set_source_rgba(*CYAN, a * u); c.rectangle(x + 6, y0 + 16, 22, 22); c.fill(); glow(c, x + 17, y0 + 27, 50 * (1 - u) + 10, CYAN, .6 * (1 - u))
    text(c, f"{n}/4", x0 + 250 + 4 * 46 + 8, y0 + 40, 36, MONO, True, CYAN if n else DIM, a)
SLAMS = [(8.1, "SECRET 4"), (17.95, "SECRET 3"), (23.02, "SECRET 2"), (32.08, "SECRET 1")]
def slam(c, T):
    for t0, s in SLAMS:
        t = T - t0
        if 0 <= t < 1.5:
            a = 1 - sg(t, 1.2, 1.5); k = mix(1.8, 1, ea(t / .12)) if t < .12 else 1
            c.save(); c.translate(540, 470); c.scale(k, k); c.select_font_face("Anton", 0, 0); c.set_font_size(150); w = c.text_extents(s)[4]
            c.move_to(-w / 2, 50); c.text_path(s); c.set_line_width(18); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*DARK, .9 * a); c.stroke_preserve(); c.set_source_rgba(*CYAN, a); c.fill(); c.restore()
            if t < .5: u = t / .5; c.set_source_rgba(*CYAN, (1 - u) * a); c.set_line_width(6 * (1 - u)); c.rectangle(540 - w / 2 - 40 - 60 * u, 470 - 100 - 30 * u, w + 80 + 120 * u, 190 + 60 * u); c.stroke()
# ---------------- slide-up captions with a cyan ticker bar (NEW) ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1470):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .35 and not l["q"]]
    if not cur: return
    l = cur[-1]; u = 1. if l["t0"] < .3 else ea((T - l["t0"] + .05) / .16); words = l["cap"].split(); size = 84; c.select_font_face(SG, 0, 1); c.set_font_size(size)
    plain = [wsplit(w)[1].replace("_", " ") for w in words]; sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4]
    ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    if tw > 880: size *= 880 / tw; c.set_font_size(size); ws = [c.text_extents(p)[4] for p in plain]; sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4]; tw = sum(ws) + sp * (len(ws) - 1)
    x = 540 - tw / 2 + 14; yy = y + 40 * (1 - u)
    c.set_source_rgba(*CYAN, u); c.rectangle(x - 34, yy - size * .78, 10, size * .95); c.fill()
    for w, p, ww in zip(words, plain, ws):
        k = wsplit(w)[0]; col = {"o": ORANGE, "r": ORANGE, "y": ORANGE, "c": CYAN, "g": CYAN}.get(k, INK)
        c.move_to(x, yy); c.text_path(p); c.set_line_width(size * .16); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*DARK, .9 * u); c.stroke_preserve(); c.set_source_rgba(*col, u); c.fill(); x += ww + sp
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 560; c.select_font_face(SG, 0, 1)
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(104); tw = c.text_extents(" ".join(plain))[4]; x = 540 - tw / 2; a = cl((T - l["t0"]) / .15)
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, a); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 132
    a = cl((T - q[-1]["t0"]) / .3)
    for i in range(4):
        x = 540 - 3 * 110 + i * 220; c.set_source_rgba(*NAVY, .9 * a); c.rectangle(x - 80, y + 10, 160, 160); c.fill(); c.set_source_rgba(*CYAN, a); c.set_line_width(5); c.rectangle(x - 80, y + 10, 160, 160); c.stroke()
        text(c, str(4 - i), x, y + 125, 100, MONO, True, CYAN, a, "c")
    label(c, "WHICH ONE? COMMENT THE NUMBER", 540, y + 250, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c")
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
def checklist(c, T):
    a = sg(T, 53.7, 54.0) * (1 - sg(T, 56.2, 56.5))
    if a <= 0: return
    rows = ["4  SLEEVES", "3  LONGER EARTH", "2  SHUTTERS", "1  FUSE"]; x0, y0 = 250, 1000
    c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x0 - 40, y0 - 70, 620, 330); c.fill(); c.set_source_rgba(*CYAN, a); c.set_line_width(4); c.rectangle(x0 - 40, y0 - 70, 620, 330); c.stroke()
    for i, s in enumerate(rows):
        u = sg(T, 53.8 + i * .22, 53.95 + i * .22); text(c, s, x0, y0 + i * 72, 44, MONO, True, INK, a); c.set_source_rgba(*CYAN, a * u); c.set_line_width(8); c.move_to(x0 + 490, y0 + i * 72 - 18); c.line_to(x0 + 506, y0 + i * 72 - 2); c.line_to(x0 + 536, y0 + i * 72 - 38); c.stroke()
# ================= THE FILM =================
R3D = [(0, 5.35), (5.55, 10.1), (17.73, 22.8), (31.8, 35.47), (38.0, 42.9), (50.67, 99)]
def bg3d(c, T):
    i = int(round(T * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .3, .3); c.paint(); return
    im = _Im.open(f).convert('RGB').resize((W, H))
    if T >= QSTART: im = im.resize((W // 8, H // 8)).filter(_IF.GaussianBlur(4)).resize((W, H))
    im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    if any(a <= T < b for a, b in R3D):
        bg3d(c, T)
        if T >= QSTART:
            c.set_source_rgba(*NAVY, .78); c.paint(); question(c, T); return s
        if 50.67 <= T < 53.6: label(c, "BS 1363 \u00b7 SINCE 1947", 540, 330, sg(T, 50.7, 51.0) * (1 - sg(T, 53.3, 53.6)), ORANGE, 38, "c", True)
        checklist(c, T)
        if T < 58.27: logo(c, T - 56.55, 540, 1080, 420)
    elif (5.35 <= T < 5.55) or (42.9 <= T < DROP2):
        c.set_source_rgb(0, 0, 0); c.paint(); caption(c, T); return s
    elif T < 17.73: sleeves(c, T)
    elif T < 31.8: shutters(c, T)
    elif T < 38.0: ring(c, T)
    else: fuse(c, T)
    tracker(c, T); slam(c, T); caption(c, T)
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
