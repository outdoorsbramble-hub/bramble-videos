"""ep40 Why won't your washing machine door open? HYBRID #3: TELESTRATOR REPLAY.
3D (f3d/, rendered by lowpoly/scene.js with the telestrator ink baked in): hook 0-6.9 s, rewind + slow-motion replay 7.47-18.67 s, the wait/click/payoff 37.33-55.4 s,
question background 55.4 s-end. Drawn here (cairo): the heated bimetal door-lock cutaway (18.67-32.7), the 'water still inside' beat (32.7-37.33), the
picture-in-picture of the strip cooling during the wait, karaoke captions (NEW: the whole line sits dim and each word lights up as he says it), logo, question.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im, ImageFilter as _IF
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); RED = (1.0, 0.32, 0.26); WATER = (0.45, 0.72, 0.95); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 4 * BAR; CUT = 10 * BAR; DIP = 20 * BAR; DROP2 = 23 * BAR; QSTART = 55.4; BLACK = 6.9; WATERB = 32.7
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
    t = "DWG No. 040"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
# ---------------- the door lock, drawn as a section (housing at x 300-900, y 560-1160) ----------------
def coil(c, x0, x1, y, hot):
    c.set_line_width(6); c.set_source_rgba(*mix3(DIM, ORANGE, hot), 1); c.move_to(x0, y)
    n = 14
    for k in range(n + 1): c.line_to(mix(x0, x1, k / n), y + (18 if k % 2 else -18))
    c.stroke()
    if hot > 0: glow(c, (x0 + x1) / 2, y, 200, ORANGE, .45 * hot)
def mix3(a, b, u): return tuple(mix(a[i], b[i], u) for i in range(3))
def strip(c, x0, x1, y, bend, sc=1.):
    """bimetal strip fixed at x1 (right), free end at x0 (left); bend 0..1 lifts the free end. Top layer orange (grows more), bottom cyan."""
    pts = []
    for k in range(41):
        u = k / 40; x = mix(x1, x0, u); pts.append((x, y - bend * 120 * sc * u * u))
    for off, col in ((-9 * sc, ORANGE), (9 * sc, CYAN)):
        c.set_source_rgba(*col, 1); c.set_line_width(16 * sc); c.move_to(pts[0][0], pts[0][1] + off)
        for p in pts[1:]: c.line_to(p[0], p[1] + off)
        c.stroke()
    c.set_source_rgba(*INK, 1); c.rectangle(x1 - 6, y - 40 * sc, 40 * sc, 80 * sc); c.fill()   # fixed clamp
    return pts[-1]
def lock(c, T, heat=None, bend=None, hook=None, pin=None, sw=None, power=None):
    x0, y0 = 300, 560
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*INK, 1); c.set_line_width(5); c.rectangle(x0, y0, 620, 600); c.stroke()
    label(c, "LOCK HOUSING", x0 + 610, y0 - 18, 1, DIM, 24, "r", True)
    # the door edge with its hook coming in from the left
    hx = mix(-260, 0, hook) if hook is not None else 0
    c.set_source_rgba(*INK, 1); c.set_line_width(5); c.rectangle(60 + hx, 520, 90, 680); c.stroke(); label(c, "DOOR", 105 + hx, 500, 1, DIM, 24, "c", True)
    c.set_line_width(14); c.move_to(150 + hx, 760); c.line_to(560 + hx, 760); c.line_to(560 + hx, 690); c.stroke()      # the hook: a bar with a tip
    c.set_line_width(5); c.set_source_rgba(*NAVY, 1); c.rectangle(468 + hx, 744, 44, 32); c.fill(); c.set_source_rgba(*INK, 1); c.rectangle(468 + hx, 744, 44, 32); c.stroke()   # hole in the hook
    # heater coil under the strip
    coil(c, 470, 820, 1050, heat or 0); label(c, "HEATER", 645, 1110, 1, mix3(DIM, ORANGE, heat or 0), 26, "c", True)
    # bimetal strip fixed on the right, its free end under the pin
    end = strip(c, 490, 860, 960, bend or 0)
    # locking pin: rides on the strip's free end, goes up through the hook hole
    py = end[1] - 30
    c.set_source_rgba(*(ORANGE if (pin or 0) > .5 else INK), 1); c.rectangle(476, py - 130, 28, 130); c.fill()
    # switch: a contact pushed by the top of the pin; closes when the pin is up
    up = cl((960 - end[1]) / 120); swc = up if sw is None else sw
    c.set_source_rgba(*INK, 1); c.set_line_width(6); c.move_to(600, 620); c.line_to(860, 620); c.stroke()
    c.move_to(600, mix(700, 632, swc)); c.line_to(760, mix(680, 632, swc)); c.stroke(); c.arc(600, mix(700, 632, swc), 8, 0, 2 * math.pi); c.fill()
    return end, up
def machine(c, x, y, s, lvl, lock_on, T, drain=0.):
    """front view of a washing machine (line drawing) with the water level inside the drum"""
    c.save(); c.translate(x, y); c.scale(s, s); c.set_line_width(5 / s); c.set_source_rgba(*INK, 1)
    c.rectangle(-260, -360, 520, 720); c.stroke(); c.move_to(-260, -250); c.line_to(260, -250); c.stroke()
    c.rectangle(-220, -320, 140, 40); c.stroke(); c.arc(150, -300, 26, 0, 2 * math.pi); c.stroke()
    c.arc(0, 40, 200, 0, 2 * math.pi); c.stroke(); c.arc(0, 40, 160, 0, 2 * math.pi); c.stroke()
    if lvl > 0:
        c.save(); c.arc(0, 40, 158, 0, 2 * math.pi); c.clip(); wy = 198 - lvl * 300
        c.set_source_rgba(*WATER, .75); c.move_to(-170, wy)
        for k in range(21): c.line_to(-170 + k * 17, wy + 7 * math.sin(k * .9 + T * 6))
        c.line_to(170, 210); c.line_to(-170, 210); c.close_path(); c.fill(); c.restore()
    c.set_source_rgba(*(ORANGE if lock_on else CYAN), 1); c.rectangle(196, 10, 26, 60); c.fill()
    if drain > 0:
        c.set_source_rgba(*WATER, .9); c.set_line_width(14 / s); c.set_dash([26, 18], -T * 120); c.move_to(0, 240); c.line_to(0, 330); c.line_to(300, 330); c.stroke(); c.set_dash([])
    c.restore()
# ---------------- karaoke captions (NEW this episode) ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1450):
    """(ep40) condensed UPPERCASE word-by-word build: each word lands as he says it (pop + settle), key words in colour; no pill, no preview"""
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .3 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); size = 96; c.select_font_face("Anton", 0, 0); c.set_font_size(size)
    plain = [wsplit(w)[1].replace("_", " ").upper() for w in words]; sp = size * .28
    widths = [c.text_extents(p)[4] for p in plain]; tw = sum(widths) + sp * (len(plain) - 1)
    if tw > 900: size *= 900 / tw; c.set_font_size(size); widths = [c.text_extents(p)[4] for p in plain]; sp = size * .28; tw = sum(widths) + sp * (len(plain) - 1)
    x = 540 - tw / 2
    for w, p, ww, t0 in zip(words, plain, widths, l["w"]):
        k = wsplit(w)[0]; u = cl((T - t0) / .1)
        if u <= 0: x += ww + sp; continue
        col = {"o": ORANGE, "r": ORANGE, "y": ORANGE, "c": CYAN, "g": CYAN}.get(k, INK)
        c.save(); c.translate(x + ww / 2, y + 14 * (1 - u)); k2 = 1 + .18 * (1 - u) ** 2; c.scale(k2, k2)
        c.move_to(-ww / 2, 0); c.text_path(p); c.set_line_width(size * .15); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*DARK, .95 * u); c.stroke_preserve()
        c.set_source_rgba(*col, u); c.fill(); c.restore(); x += ww + sp
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 600; c.select_font_face(SG, 0, 1)
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(100); tw = c.text_extents(" ".join(plain))[4]; x = 540 - tw / 2
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, cl((T - l["t0"]) / .15)); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 128
    c.set_source_rgba(*DIM, .7 * cl((T - q[0]["t0"]) / .3)); c.set_line_width(3); c.move_to(240, y - 40); c.line_to(840, y - 40); c.stroke()
    label(c, "TELL ME IN THE COMMENTS", 540, y + 24, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c")
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
def pip(c, T):
    """picture-in-picture during the wait: the strip cooling and straightening, the pin dropping on the click"""
    x0, y0, w, h = 80, 230, 440, 330; a = sg(T, DIP + .1, DIP + .5)
    if a <= 0: return
    c.save(); c.set_source_rgba(*NAVY, .92 * a); c.rectangle(x0, y0, w, h); c.fill(); c.set_source_rgba(*CYAN, a); c.set_line_width(4); c.rectangle(x0, y0, w, h); c.stroke()
    c.rectangle(x0, y0, w, h); c.clip()
    cool = sg(T, DIP + .3, DROP2 - .1); bend = 1 - cool
    glow(c, x0 + 230, y0 + 230, 170, ORANGE, .55 * (1 - cool))
    end = strip(c, x0 + 90, x0 + 360, y0 + 240, bend, .55)
    py = end[1] - 16; c.set_source_rgba(*(ORANGE if bend > .3 else INK), a); c.rectangle(x0 + 82, py - 110, 16, 110); c.fill()
    c.set_source_rgba(*INK, a); c.set_line_width(8); c.move_to(x0 + 20, y0 + 95); c.line_to(x0 + 150, y0 + 95); c.stroke()
    c.restore()
    label(c, "COOLING..." if T < DROP2 else "UNLOCKED", x0 + w / 2, y0 + h + 44, a, ORANGE if T < DROP2 else CYAN, 34, "c", True)
    if T >= DROP2: burst(c, x0 + 90, y0 + 100, T - DROP2, 90, CYAN)
# ================= THE FILM =================
R3D = [(0, BLACK), (DROP, CUT), (DIP, 99)]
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
            c.set_source_rgba(*NAVY, .8); c.paint(); question(c, T); return s
        if DIP <= T < DROP2 + .5: pip(c, T)
        if 52.0 <= T: logo(c, T - 52.4, 540, 560, 340)
        caption(c, T); return s
    if T < DROP:                                    # black before the drop
        c.set_source_rgb(0, 0, 0); c.paint(); return s
    if T < WATERB:    # THE LOCK: heater -> strip of two metals -> bends -> pin through the hook -> switch -> power
        label(c, "DOOR LOCK \u00b7 SECTION", 540, 250, sg(T, CUT, CUT + .3), CYAN, 34, "c", True)
        if T < CUT + .25: glow(c, 540, 860, 700, CYAN, .3 * (1 - (T - CUT) / .25))
        hook = sg(T, 19.0, 19.7); heat = sg(T, 20.0, 20.6) if T < 31 else 1; bend = sg(T, 24.6, 25.5)
        lock(c, T, heat=heat, bend=bend, hook=hook, pin=sg(T, 26.6, 26.9))
        leader(c, 560, 760, 690, 430, "DOOR HOOK", sg(T, 19.4, 19.7) * (1 - sg(T, 22.6, 22.8)), INK, 30)
        if T > 21.2: leader(c, 700, 950, 860, 860 if T < 24.4 else 1250, "STRIP OF 2 METALS", sg(T, 21.4, 21.7) * (1 - sg(T, 22.55, 22.75)) + sg(T, 25.3, 25.6) * (1 - sg(T, 25.9, 26.1)), ORANGE, 28, "c")
        if 22.7 < T < 24.7:     # one metal grows more than the other: arrows along the two layers
            u = sg(T, 22.8, 23.3); arrow(c, 660, 915, 660 - 120 * u, 915, ORANGE, u, 6, 20); arrow(c, 690, 915, 690 + 120 * u, 915, ORANGE, u, 6, 20)
            u2 = sg(T, 23.4, 23.8); arrow(c, 660, 1000, 660 - 50 * u2, 1000, CYAN, u2, 6, 16); arrow(c, 690, 1000, 690 + 50 * u2, 1000, CYAN, u2, 6, 16)
            label(c, "GROWS MORE", 675, 880, u, ORANGE, 26, "c", True); label(c, "GROWS LESS", 675, 1050, u2, CYAN, 26, "c", True)
        if 25.9 < T: leader(c, 504, 640, 230, 430, "LOCKING PIN", sg(T, 26.0, 26.3) * (1 - sg(T, 29.2, 29.4)), ORANGE, 30)
        stamp(c, "LOCKED", 600, 1250, T - 28.4, ORANGE, 96)
        if T > 29.3:   # the switch closes -> power to the motor
            a = sg(T, 29.3, 29.6); leader(c, 700, 628, 330, 470, "SWITCH", a, CYAN, 30)
            u = sg(T, 30.8, 31.4); c.set_source_rgba(*CYAN, a); c.set_line_width(6); c.set_dash([18, 12], -T * 90 * u); c.move_to(860, 620); c.line_to(960, 620); c.line_to(960, 420); c.line_to(790, 420); c.stroke(); c.set_dash([])
            c.set_source_rgba(*CYAN, u); c.set_line_width(5); c.arc(740, 420, 48, 0, 2 * math.pi); c.stroke(); text(c, "M", 740, 438, 48, MONO, True, CYAN, u, "c")
            if u > .5:
                for k in range(3): r0 = T * 6 + k * 2.09; c.set_source_rgba(*CYAN, u); c.set_line_width(5); c.arc(740, 420, 66, r0, r0 + 1.1); c.stroke()
            label(c, "DRUM MOTOR", 740, 340, u, CYAN, 28, "c", True)
    else:             # WATER STILL INSIDE? locked until it drains
        label(c, "WATER STILL INSIDE?", 540, 250, sg(T, WATERB, WATERB + .3), CYAN, 34, "c", True)
        lvl = .55 * (1 - sg(T, 34.6, 36.4)); machine(c, 540, 880, 1.15, lvl, lvl > .02, T, drain=sg(T, 34.4, 34.7) * (1 - sg(T, 36.6, 37.0)))
        if T < 36.5: leader(c, 540 + 240, 880 + 46, 880, 540, "LOCKED", sg(T, 33.6, 33.9), ORANGE, 30)
        else: leader(c, 540 + 240, 880 + 46, 880, 540, "DRAINED", sg(T, 36.5, 36.8), CYAN, 30)
        if T > 34.4: label(c, "DRAIN", 900, 1310, sg(T, 34.4, 34.7), WATER, 28, "c", True)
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
