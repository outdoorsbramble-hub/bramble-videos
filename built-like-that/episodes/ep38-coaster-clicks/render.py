"""ep38 Why do roller coasters click? BLUEPRINT LOOK (owner 30 Dec: style trial ep38+ep39) + the locked music hook.
Story shape (new): the hook's cliffhanger is ANSWERED ON THE DROP (the latch slams into a tooth and the train stops dead), then one
UNBROKEN camera move zooms from the train down to a single tooth while a live TEETH counter ticks with the beat, then a two-test log,
a quiet dip into 1910, and a second drop on the patent sheet. Timings come from voice/vo.json.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess
import cairocffi as cairo
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
B8 = BAR / 8; DROP = 4 * BAR; DROP2 = 21 * BAR; QSTART = 57.6
LOGO = cairo.ImageSurface.create_from_png(f"{HERE}/../../brand/avatar_800.png")
TH = math.radians(28)
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ea(x): x = cl(x); return x * x * (3 - 2 * x)
def sg(t, a, b): return ea((t - a) / (b - a))
def mix(a, b, u): return a + (b - a) * u
def frac(x): return x - math.floor(x)
def bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_rgb(*NAVY); c.paint(); c.set_line_width(1.5)
    for i, step in enumerate((48, 240)):
        c.set_source_rgba(*DIM, 0.09 if i == 0 else 0.16)
        for x in range(0, W + 1, step): c.move_to(x + .5, 0); c.line_to(x + .5, H)
        for y in range(0, H + 1, step): c.move_to(0, y + .5); c.line_to(W, y + .5)
        c.stroke()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(2); c.rectangle(36, 36, W - 72, H - 72); c.stroke()
    c.select_font_face(MONO, 0, 0); c.set_font_size(26); c.set_source_rgba(*DIM, 0.95); c.move_to(72, 116); c.show_text("BUILT LIKE THAT")
    t = "DWG No. 038"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
def stamp(c, s, x, y, rgb, p, size=46, rot=-.06):
    if p <= 0: return
    c.save(); c.translate(x, y); c.rotate(rot); sc = 1.35 - .35 * p; c.scale(sc, sc); c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4] + 60
    c.set_source_rgba(*NAVY, .9 * p); c.rectangle(-w / 2, -size * 1.0, w, size * 1.6); c.fill(); c.set_source_rgba(*rgb, p); c.set_line_width(4); c.rectangle(-w / 2, -size * 1.0, w, size * 1.6); c.stroke()
    text(c, s, 0, size * .3, size, MONO, True, rgb, p, "c"); c.restore()
def check(c, x, y, s, rgb, a):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(9); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x - s, y); c.line_to(x - s * .3, y + s * .7); c.line_to(x + s, y - s * .8); c.stroke()
def leader(c, x1, y1, x2, y2, s, a=1., rgb=CYAN, size=28, anchor="l"):
    """label at (x2, y2) with a thin leader line to the dot (x1, y1), all in screen space"""
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(3); c.move_to(x1, y1); c.line_to(x2, y2 + 8); c.stroke(); c.arc(x1, y1, 7, 0, 2 * math.pi); c.fill()
    c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4]; x = x2 - (w if anchor == "r" else w / 2 if anchor == "c" else 0)
    c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x - 12, y2 - size - 6, w + 24, size + 22); c.fill(); text(c, s, x, y2 + 4, size, MONO, True, rgb, a)
def tube(c, pts, w, rgb=INK, a=1., core=NAVY):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    for lw, col, al in ((w, rgb, a), (w - 7, core, 1.)):
        c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.set_line_width(lw); c.set_source_rgba(*col, al); c.stroke()
# ================= the world: track frame, x along the track (+ = up the hill), y down; rail top at y = 0 =================
P, HT, TY = 48, 18, 58            # tooth pitch, tooth height, teeth base line
CHY = 86                          # chain line
def surf(x): return TY - HT * frac(x / P)
def camera(c, cx, cy, z, rot, sx=540, sy=760):
    c.translate(sx, sy); c.scale(z, z); c.rotate(rot); c.translate(-cx, -cy)
def to_screen(c, x, y): return c.user_to_device(x, y)
def track(c, x0, x1, teeth=1., tglow=0., chain=1., chain_off=0., chain_col=DIM, chain_break=None, lw=1.):
    """rails, ties, the toothed anti-rollback strip and the chain, from x0 to x1"""
    c.set_source_rgba(*DIM, .55); c.set_line_width(3 * lw)
    k0 = int(math.floor(x0 / 60))
    for k in range(k0, int(x1 / 60) + 1): c.rectangle(k * 60 - 10, 14, 20, 24); c.stroke()
    c.set_source_rgba(*NAVY, 1); c.rectangle(x0, 0, x1 - x0, 13); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(4 * lw); c.stroke()
    if teeth > 0:
        if tglow > 0:
            c.set_source_rgba(*CYAN, .18 * tglow); c.rectangle(x0, TY - HT - 10, x1 - x0, HT + 20); c.fill()
        c.move_to(x0, surf(x0)); k = math.floor(x0 / P)
        while k * P <= x1:
            xa, xb = max(x0, k * P), min(x1, (k + 1) * P)
            c.line_to(xa, surf(xa + .001)); c.line_to(xb, surf(xb - .001))
            if xb == (k + 1) * P: c.line_to(xb, TY)
            k += 1
        c.line_to(x1, TY + 8); c.line_to(x0, TY + 8); c.close_path()
        c.set_source_rgba(*NAVY, teeth); c.fill_preserve(); c.set_source_rgba(*(mix(DIM[i], CYAN[i], tglow) for i in range(3)), teeth); c.set_line_width((3 + 2 * tglow) * lw); c.stroke()
    if chain > 0:
        c.set_line_width(3 * lw)
        for k in range(int(math.floor((x0 - chain_off) / 22)), int((x1 - chain_off) / 22) + 1):
            xx = k * 22 + chain_off
            if xx < x0 or xx > x1: continue
            yy = CHY; col = chain_col
            if chain_break is not None:
                bx, u = chain_break
                if u > 0 and xx > bx: yy += 26 * math.sin((xx - bx) * .03 - u * 22) * math.exp(-u * 3) * min(1, (xx - bx) / 80); col = ORANGE
                if u > 0 and xx > bx and abs(xx - bx) < 30: continue
            c.set_source_rgba(*col, chain); c.save(); c.translate(xx, yy); c.scale(1, .5); c.arc(0, 0, 13, 0, 2 * math.pi); c.restore(); c.stroke()
def face_parts(c, hc, r, face, scared, smile, lean):
    c.set_source_rgba(*INK, 1); c.set_line_width(4)
    c.move_to(hc[0] + face * r * .95, hc[1] - r * .05); c.line_to(hc[0] + face * r * 1.25, hc[1] + r * .2); c.line_to(hc[0] + face * r * .95, hc[1] + r * .3); c.stroke()
    c.arc(hc[0] + face * r * .55, hc[1] - r * .2, 3.5, 0, 2 * math.pi); c.fill()                               # eye
    by = hc[1] - r * (.45 + .2 * scared); c.move_to(hc[0] + face * r * .3, by); c.line_to(hc[0] + face * r * .8, by - r * .12 * scared); c.stroke()   # brow
    mx, my = hc[0] + face * r * .6, hc[1] + r * .5
    if scared > .3: c.save(); c.translate(mx, my); c.scale(1, 1.3); c.arc(0, 0, r * .2 * scared, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.stroke()
    elif smile > 0: c.arc(mx - face * r * .05, my - r * .15, r * .25, .3, math.pi - .3) if face > 0 else c.arc(mx, my - r * .15, r * .25, .3, math.pi - .3); c.stroke()
    else: c.move_to(mx - r * .15, my); c.line_to(mx + r * .15, my); c.stroke()
def hair(c, hc, r, style, wind, T, col=INK):
    c.set_source_rgba(*col, 1); c.set_line_width(4)
    w = wind
    if style == 0:   # short crop
        c.arc(hc[0], hc[1], r + 3, math.pi * 1.05, math.pi * 1.95); c.stroke()
    elif style == 1:  # ponytail that streams in the wind
        c.arc(hc[0], hc[1], r + 3, math.pi * 1.0, math.pi * 1.9); c.stroke(); bx, by = hc[0] - r * .9, hc[1] - r * .4
        pts = [(bx - 8 * k + w * 14 * k, by + 10 * k - abs(w) * 6 * k + 5 * math.sin(T * 14 + k)) for k in range(6)]
        tube(c, pts, 18, INK, 1)
    elif style == 2:  # long hair
        c.move_to(hc[0] + r * .6, hc[1] - r * .95); c.curve_to(hc[0] - r * 1.4, hc[1] - r * 1.4, hc[0] - r * 1.3 + w * 30, hc[1] + r * .6, hc[0] - r * .9 + w * 50, hc[1] + r * 1.5 + 4 * math.sin(T * 12)); c.stroke()
        c.move_to(hc[0] - r * .2, hc[1] - r * .95); c.curve_to(hc[0] - r * 1.0, hc[1] - r * .6, hc[0] - r * 1.0 + w * 30, hc[1] + r * .5, hc[0] - r * .6 + w * 44, hc[1] + r * 1.3); c.stroke()
    elif style == 3:  # bun
        c.arc(hc[0], hc[1], r + 3, math.pi * 1.0, math.pi * 1.95); c.stroke(); c.arc(hc[0] - r * .55, hc[1] - r * 1.05, r * .38, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*col, 1); c.stroke()
    elif style == 4:  # curls
        for k in range(6):
            a = math.pi * (1.0 + k * .17); c.arc(hc[0] + math.cos(a) * r, hc[1] + math.sin(a) * r, r * .26, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*col, 1); c.stroke()
def cap(c, x, y, ang, rgb=ORANGE):
    c.new_path(); c.save(); c.translate(x, y); c.rotate(ang); c.arc(0, 0, 22, math.pi, 2 * math.pi); c.close_path(); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*rgb, 1); c.set_line_width(4); c.stroke()
    c.move_to(18, -2); c.line_to(44, 4); c.stroke(); c.restore()
def rider(c, x, y, T, i, lean=0., arms=None, scared=0., smile=0., wind=0., recoil=0., capon=False, face=1):
    """seated rider in a car, hip at (x, y) in train frame (y down). lean + = forward (toward +x). arms = ((sh1, el1), (sh2, el2)) angles from hanging, + = forward"""
    s = 1.0; hip = (x, y); nl = 92; neck = (x + math.sin(lean) * nl, y - math.cos(lean) * nl)
    tube(c, [hip, (x + 58, y + 4), (x + 66, y + 52)], 30)                                      # thigh + shin (mostly hidden)
    tube(c, [hip, neck], 50)
    if arms is None: arms = ((1.2, .6), (1.1, .5))
    sh = (neck[0] + math.sin(lean) * -8, neck[1] + 10)
    hd = []
    for k, (a1, a2) in enumerate(arms):
        g1 = a1 + lean; e = (sh[0] + math.sin(g1) * 46, sh[1] + math.cos(g1) * 46); g2 = g1 + a2; hn = (e[0] + math.sin(g2) * 44, e[1] + math.cos(g2) * 44)
        tube(c, [sh, e, hn], 22, INK, 1); hd.append(hn); c.new_path(); c.arc(hn[0], hn[1], 10, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(4); c.stroke()
    hl = lean - .5 * recoil; hc = (neck[0] + math.sin(hl) * 30, neck[1] - math.cos(hl) * 30); r = 24
    c.arc(*hc, r, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(4.5); c.stroke()
    hair(c, hc, r, i % 5, wind, T + i)
    face_parts(c, hc, r, face, scared, smile, lean)
    if capon: cap(c, hc[0] - 2, hc[1] - r + 4, 0)
    if recoil > 0:
        c.set_source_rgba(*ORANGE, recoil); c.set_line_width(4)
        for k in range(3): c.move_to(hc[0] - (40 + k * 10), hc[1] - (22 - k * 18)); c.line_to(hc[0] - (58 + k * 10), hc[1] - (26 - k * 18))
        c.stroke()
    return hc, hd
CARS = (250, 0, -250)                       # car centres relative to the train position (index 0 = front)
ROWS = [(cc + d) for cc in CARS for d in (45, -55)]
def car(c, cx, front=False, dogglow=0., dog_tip=None, cdog=True, num=1):
    """car body side panel + wheels + chain dog + anti-rollback latch, centre at cx (train frame)"""
    for wx in (cx - 78, cx + 78):
        c.arc(wx, -12, 13, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(4); c.stroke()
        c.arc(wx, -12, 4, 0, 2 * math.pi); c.fill()
    # anti-rollback latch: pivot under the rear of the car, tip trailing back onto the teeth
    px, py = cx - 20, -22
    tipx = px - 58; tipy = surf(tipx) if dog_tip is None else dog_tip
    if dogglow > 0: glow(c, (px + tipx) / 2, (py + tipy) / 2, 90, CYAN, .5 * dogglow)
    col = tuple(mix(INK[i], CYAN[i], dogglow) for i in range(3))
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(16); c.set_source_rgba(*col, 1); c.move_to(px, py); c.line_to(tipx, tipy - 2); c.stroke()
    c.set_line_width(9); c.set_source_rgba(*NAVY, 1); c.move_to(px, py); c.line_to(tipx, tipy - 2); c.stroke()
    c.arc(px, py, 9, 0, 2 * math.pi); c.set_source_rgba(*col, 1); c.fill()
    if cdog:   # chain dog: a hook down to the chain at the front of the car
        c.set_source_rgba(*INK, .8); c.set_line_width(6); c.move_to(cx + 60, -22); c.line_to(cx + 60, CHY - 10); c.line_to(cx + 46, CHY - 2); c.stroke()
    # body
    c.new_path()
    x0, x1 = cx - 112, cx + 112
    if front: c.move_to(x0, -26); c.line_to(x1 - 10, -26); c.curve_to(x1 + 40, -30, x1 + 40, -90, x1 + 10, -98); c.line_to(x0, -98); c.close_path()
    else: c.move_to(x0, -26); c.line_to(x1, -26); c.line_to(x1, -94); c.line_to(x0, -94); c.close_path()
    c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(5); c.stroke()
    c.set_source_rgba(*DIM, .7); c.set_line_width(3); c.move_to(x0 + 8, -50); c.line_to(x1 - 4, -50); c.stroke(); c.move_to(x0 + 8, -60); c.line_to(x1 - 8, -60); c.stroke()
    label(c, f"0{num}", cx - 90, -68, .9, DIM, 20)
    return to_screen(c, tipx, tipy)
def lapbar(c, x, y):
    c.set_source_rgba(*ORANGE, .9); c.set_line_width(6); c.move_to(x + 40, y - 38); c.curve_to(x + 82, y - 40, x + 86, y - 10, x + 74, y + 2); c.stroke()
def train(c, tx, T, mood="calm", lean=None, scared=0., wind=0., dogglow=0., tips=None, recoil=None, capon=-1, arm_fn=None, smile=0.):
    """riders first, then the car panels over their legs"""
    c.save(); c.translate(tx, 0)
    heads = []
    for k, rx in enumerate(ROWS if RIDERS else []):
        ln = (lean(k) if callable(lean) else (lean or 0.))
        arms = arm_fn(k, T) if arm_fn else None
        hc, hd = rider(c, rx - 20, -62, T, k + 2, ln, arms, scared, smile, wind, recoil(k) if recoil else 0., capon == k)
        heads.append((c.user_to_device(*hc), c.user_to_device(*hd[0]), c.user_to_device(*hd[1])))
    for k, cc in enumerate(CARS if RIDERS else []):
        lapbar(c, cc + 25, -62); lapbar(c, cc - 75, -62)
    out = []
    for k, cc in enumerate(CARS):
        out.append(car(c, cc, k == 0, dogglow if k == 1 else dogglow * .5, None if tips is None else tips(k), num=k + 1))
    c.restore()
    return heads, out
def streaks(c, x0, x1, T, speed, a=.4, y0=-260, y1=-120, n=7):
    c.set_source_rgba(*DIM, a); c.set_line_width(3)
    for k in range(n):
        yy = y0 + (y1 - y0) * k / max(1, n - 1); off = (T * speed * (1 + .3 * (k % 3)) + k * 157) % (x1 - x0)
        xx = x0 + off; c.move_to(xx, yy); c.line_to(xx + 90 + 40 * (k % 2), yy); c.stroke()
# ---------- station at the bottom of the hill (drawn level) ----------
def station(c, ax, T, react):
    c.save(); c.translate(ax, 0); c.rotate(TH)
    c.set_source_rgba(*INK, 1); c.set_line_width(6); c.rectangle(-520, -6, 470, 40); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.stroke()
    c.set_line_width(5); c.move_to(-540, -330); c.line_to(-40, -330); c.stroke()
    for px in (-500, -280, -70): c.move_to(px, -330); c.line_to(px, -6); c.stroke()
    label(c, "STATION", -470, -350, 1, DIM, 30)
    for k, px in enumerate((-440, -350, -250, -150)):
        rk = sg(T, react[k], react[k] + .3); wob = math.sin(T * 6 + k)
        hip = (px - 40 * rk, -110); ln = -.3 * rk + .05 * wob
        neck = (hip[0] + math.sin(ln) * 90, hip[1] - math.cos(ln) * 90)
        tube(c, [hip, (px - 40 * rk + 18, -6)], 30); tube(c, [hip, (px - 40 * rk - 14 - 20 * rk, -6)], 30)
        tube(c, [hip, neck], 50)
        for sgn, base in ((1, 2.6), (-1, 2.0)):
            a1 = mix(.3 * sgn, base + .3 * math.sin(T * 9 + k), rk); e = (neck[0] + math.sin(a1) * 44, neck[1] + 10 + math.cos(a1) * 44); hn = (e[0] + math.sin(a1 - .3) * 42, e[1] + math.cos(a1 - .3) * 42)
            tube(c, [(neck[0], neck[1] + 10), e, hn], 22)
        hc = (neck[0] + math.sin(ln) * 30, neck[1] - 30); c.arc(*hc, 24, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(4.5); c.stroke()
        hair(c, hc, 24, (k + 1) % 5, 0, T); face_parts(c, hc, 24, 1, rk, 0, 0)
    c.restore()
# ---------- chain loop diagram parts ----------
def gear(c, x, y, r, ang, a=1., rgb=INK):
    c.new_path(); c.set_source_rgba(*rgb, a); c.set_line_width(5); c.arc(x, y, r, 0, 2 * math.pi); c.stroke(); c.arc(x, y, r * .25, 0, 2 * math.pi); c.stroke()
    for k in range(10):
        g = ang + k * math.pi / 5; c.move_to(x + math.cos(g) * r, y + math.sin(g) * r); c.line_to(x + math.cos(g) * (r + 14), y + math.sin(g) * (r + 14))
    c.stroke()
def bolt(c, x, y, s, rgb, a=1.):
    c.set_source_rgba(*rgb, a); c.move_to(x + 6 * s, y - 30 * s); c.line_to(x - 14 * s, y + 4 * s); c.line_to(x, y + 4 * s); c.line_to(x - 6 * s, y + 30 * s); c.line_to(x + 14 * s, y - 6 * s); c.line_to(x, y - 6 * s); c.close_path(); c.fill()
# ---------- caption pill + question + logo ----------
CAPS = VO["lines"]
import re as _re
def wsplit(w):
    m = _re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1440):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .25 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); c.select_font_face(SG, 0, 1); size = 64; c.set_font_size(size)
    plain = [wsplit(w)[1].replace("_", " ") for w in words]; widths = [c.text_extents(w + " ")[4] for w in plain]; tw = sum(widths) - c.text_extents(" ")[4]
    if tw > 900: size *= 900 / tw; c.set_font_size(size); widths = [c.text_extents(w + " ")[4] for w in plain]; tw = sum(widths) - c.text_extents(" ")[4]
    c.set_source_rgba(*DARK, .8); x0 = 540 - tw / 2 - 34
    r = 22; ww = tw + 68; hh = size * 1.55; yy = y - size * 1.08
    c.new_sub_path(); c.arc(x0 + ww - r, yy + r, r, -math.pi / 2, 0); c.arc(x0 + ww - r, yy + hh - r, r, 0, math.pi / 2); c.arc(x0 + r, yy + hh - r, r, math.pi / 2, math.pi); c.arc(x0 + r, yy + r, r, math.pi, 1.5 * math.pi); c.close_path(); c.fill()
    x = 540 - tw / 2
    for w, p, ww_, t0 in zip(words, plain, widths, l["w"]):
        k = wsplit(w)[0]; col = {"o": ORANGE, "r": ORANGE, "c": CYAN, "g": CYAN, "y": ORANGE}.get(k, INK)
        al = .35 + .65 * cl((T - t0) / .08)
        c.set_source_rgba(*col, al); c.move_to(x, y); c.show_text(p); x += ww_
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 700; c.select_font_face(SG, 0, 1)
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(96); tw = c.text_extents(" ".join(plain))[4]; x = 540 - tw / 2
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, cl((T - l["t0"]) / .15)); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 124
    c.set_source_rgba(*DIM, .7 * cl((T - q[0]["t0"]) / .3)); c.set_line_width(3); c.move_to(240, y - 40); c.line_to(840, y - 40); c.stroke()
    label(c, "TELL ME IN THE COMMENTS", 540, y + 24, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c")
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
def W_(c, T): return T  # placeholder for readability
# ---------- helpers for shots ----------
def flail(k, T, amp=1.):
    ph = k * 1.7
    return ((2.0 + .35 * math.sin(T * 9 + ph) * amp, .5 + .3 * math.sin(T * 7 + ph)), (-2.3 + .35 * math.sin(T * 8 + ph + 1) * amp, -.6 + .3 * math.sin(T * 11 + ph)))
def grip(k, T): return ((1.15, .55), (1.05, .5))
def happy(k, T):
    if k in (0, 3): return ((2.1 + .2 * math.sin(T * 4 + k), .45), (-2.4 + .2 * math.sin(T * 4 + k + 1), -.45))
    return grip(k, T)
def tick_marks(c, sx, sy, u, rgb=CYAN):
    """small arcs flicking off the latch tip each time it drops onto a tooth (no words), screen space"""
    if u < 0 or u > .3: return
    k = 1 - u / .3; c.set_source_rgba(*rgb, k); c.set_line_width(4)
    for g in (-2.4, -1.9, -1.2):
        r0, r1 = 18 + 50 * u, 34 + 70 * u; c.move_to(sx + math.cos(g) * r0, sy + math.sin(g) * r0); c.line_to(sx + math.cos(g) * r1, sy + math.sin(g) * r1)
    c.stroke()
def climb_x(T, tb, x0):   # train moving one tooth per eighth note, phase-locked to the bar grid: the latch drops on every 8th
    return x0 + P * (T - tb) / B8
def last_cross(T, tb):    # time since the last 8th-note grid point
    return (T - tb) % B8
# rollback-and-catch motion: train at xa moving up, at ts the chain/power goes, it slows, rolls back and the latch jams at tj
def catch_x(T, xa, v, ts, tj):
    """position of the train: climbs at v until ts, then decelerates, reverses and stops dead at tj on a tooth face"""
    if T <= ts: return xa + v * (T - ts)
    # parabola from (ts, xa, v) back to the face position at tj with zero... we solve x(t)=xa+v u - g u^2/2 hitting xf at tj
    # choose the face: largest multiple of P (for the latch tip) that is passed going back
    return None
def jam_path(xa_tip, v, ts, tj, T):
    """latch-tip x: climbs at v till ts, then x = xa + v u - g u^2/2 reaching the face (the last multiple of P below xa) exactly at tj; after tj held with a tiny bounce"""
    face = math.floor(xa_tip / P) * P + .5
    D = tj - ts; g = 2 * (xa_tip - face + v * D) / (D * D)
    if T <= ts: return xa_tip + v * (T - ts), False
    if T < tj: u = T - ts; return xa_tip + v * u - g * u * u / 2, False
    u = T - tj; return face + 3 * math.sin(u * 40) * math.exp(-u * 9), True
RIDERS = False                   # owner 31 Dec: people only in the 3D shots; blueprint cut-ins show the cars empty (a cutaway)
TIPOFF = -20 - 58                # latch tip relative to the middle car centre (car(): px = cx - 20, tip = px - 58)
# ================= THE FILM =================
R3D = [(0, 7.0), (9.2, 11.1), (52.2, 99)]
from PIL import Image as _Im
def bg3d(c, T):
    i = int(round(T * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .3, .3); c.paint(); return
    im = _Im.open(f).convert('RGB').resize((W, H)); im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    cap_on = True
    if any(a <= T < b for a, b in R3D):
        bg3d(c, T)
        if 55.3 <= T < QSTART:
            lt = 55.3 + math.ceil((55.62 - 55.3) / B8) * B8; logo(c, T - lt, 540, 520, 340)
        if T >= QSTART:
            c.set_source_rgba(*NAVY, .8); c.paint(); question(c, T); return s
        caption(c, T); return s
    if T < 2.75:   # HOOK 1: the chain has just snapped; train lurches back; a cap flies off and hits the rider behind
        tx = 300 - 60 * T - 85 * T * T
        c.save(); camera(c, tx + 30, -70, 1.42, -TH, 540, 800)
        streaks(c, tx - 700, tx + 700, T, -900, .35, -330, -170)
        track(c, tx - 900, tx + 900, chain_break=(420, T + .02), chain_off=0)
        lurch = .35 * math.exp(-T * 4) * math.sin(T * 9) + .12
        def rec(k): return (1 - sg(T, 1.4, 2.4)) * sg(T, .36, .5) if k == 1 else 0.
        heads, tips = train(c, tx, T, lean=lambda k: lurch + .05 * math.sin(T * 6 + k), scared=1., wind=1., arm_fn=flail, recoil=rec, capon=0 if T < .1 else -1)
        hx = heads[1][0]
        if T >= .1:   # the cap flies from the front rider to the face of the rider behind, then bounces away
            c.restore(); c.save()
            f0 = heads[0][0]; u = T - .1
            if u < .26: v = ea(u / .26); cx_, cy_ = mix(f0[0] - 2, hx[0] + 22, v), mix(f0[1] - 20, hx[1] - 4, v) - 40 * math.sin(v * math.pi); ang = -v * 2.5
            else: w = u - .26; cx_, cy_ = hx[0] - 40 - 260 * w, hx[1] - 20 - 300 * w + 600 * w * w; ang = -2.5 - w * 9
            cap(c, cx_, cy_, ang); burst(c, hx[0] + 18, hx[1], T - .36, 80)
        c.restore()
        bx, by = 540 + 0, 0
        label(c, "LIFT HILL  \u00B7  CHAIN BROKEN", 72, 1330, 1, ORANGE)
    elif T < 4.65:  # HOOK 2: close on the riders; a phone flies out of one hand and knocks the next rider's shoulder
        q = T - 2.75; tx = -400 - 380 * q - 90 * q * q
        c.save(); camera(c, tx - 40, -120, 2.05, -TH, 540, 760)
        streaks(c, tx - 400, tx + 400, T, -1600, .45, -300, -60, 9)
        track(c, tx - 500, tx + 500)
        def rec(k): return sg(q, .38, .5) * (1 - sg(q, 1.3, 1.8)) if k == 3 else 0.
        heads, tips = train(c, tx, T, lean=lambda k: .1 + .06 * math.sin(T * 7 + k), scared=1., wind=1., arm_fn=flail, recoil=rec)
        c.restore()
        if q < 1.6:   # the phone
            a0 = heads[2][1]; tgt = heads[3][0]; u = cl(q / .4)
            if q < .4: px_, py_ = mix(a0[0], tgt[0] + 10, u), mix(a0[1], tgt[1] + 70, u) - 120 * math.sin(u * math.pi); ang = q * 12
            else: w = q - .4; px_, py_ = tgt[0] - 30 - 300 * w, tgt[1] + 60 - 200 * w + 700 * w * w; ang = 4.8 + w * 14
            c.save(); c.translate(px_, py_); c.rotate(ang); c.rectangle(-20, -36, 40, 72); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*ORANGE, 1); c.set_line_width(5); c.stroke(); c.restore()
            burst(c, tgt[0] + 10, tgt[1] + 70, q - .4, 70)
        label(c, "CAR 02  \u00B7  ROLLING BACK", 72, 1330, 1, ORANGE)
    elif T < 7.0:   # HOOK 3: wide: the whole hill, the train racing back at the station queue; cut before impact
        q = T - 4.65; tx = -900 - 330 * q - 60 * q * q
        c.save(); camera(c, -1450, -60, .58, -TH, 600, 720)
        track(c, -1900, 900, chain=.8)
        gear(c, -1700, 120, 60, T * 2, .6, DIM)
        station(c, -1920, T, (5.0, 5.35, 5.6, 5.2))
        streaks(c, tx - 300, tx + 900, T, 1400, .4, -300, -120, 5)
        train(c, tx, T, lean=.12, scared=1., wind=1., arm_fn=flail)
        c.restore()
        label(c, "ELEVATION  \u00B7  NOTHING TO STOP IT", 72, 1330, 1, ORANGE)
        c.set_source_rgba(0, 0, 0, sg(T, 6.88, 7.0)); c.paint()
    elif T < DROP:
        c.set_source_rgb(0, 0, 0); c.paint(); cap_on = False
    elif T < 9.2:   # DROP: the latch slams into a tooth and the train stops dead; brightest shot
        q = T - DROP; tip, held = jam_path(4 * P + 20, -420, DROP - .6, DROP + .06, T); tx = tip - TIPOFF
        c.save(); camera(c, tip + 40, -40, 2.6, 0, 540, 800)
        track(c, tip - 400, tip + 500, tglow=.6)
        lurch = .5 * math.exp(-q * 5) * math.sin(q * 14) if q > .06 else -.2
        train(c, tx, T, lean=lambda k: .15 + lurch, scared=1 - sg(q, .5, 1.2), wind=0, arm_fn=lambda k, t: flail(k, t, 1 - sg(q, .3, 1.0)) if q < 1 else grip(k, t), dogglow=1.)
        ts = to_screen(c, tip, surf(tip + 1)); c.restore()
        glow(c, ts[0], ts[1], 380, CYAN, .35 * (1 - sg(q, .1, 1.2)) + .1)
        burst(c, ts[0], ts[1], q - .05, 160, CYAN, 16)
        stamp(c, "CAUGHT", 540, 300, CYAN, sg(q, .45, .6), 58)
        leader(c, ts[0] - 10, ts[1] - 30, 300, 1150, "ANTI-ROLLBACK LATCH", sg(q, .7, .9), CYAN, 28, "c")
    elif T < 11.1:  # every lift hill: calm riders climbing, the latch clicking on every eighth note
        tb = DROP + BAR; tip = climb_x(T, tb, 20 * P); tx = tip - TIPOFF
        c.save(); camera(c, tx, -60, .95, -TH, 540, 820)
        track(c, tx - 800, tx + 800, chain_off=tx % 22)
        heads, tips = train(c, tx, T, lean=.12, smile=1., arm_fn=happy)
        c.restore()
        for (sx, sy) in tips: tick_marks(c, sx, sy, last_cross(T, tb))
        label(c, "LIFT HILL  \u00B7  NORMAL CLIMB", 72, 1330, 1)
    elif T < 12.45:  # it's not the chain: the chain under the train, crossed out
        tb = DROP + BAR; tip = climb_x(T, tb, 20 * P); tx = tip - TIPOFF; q = T - 11.1
        c.save(); camera(c, tx + 40, 20, 1.55, -TH, 540, 760)
        track(c, tx - 600, tx + 600, chain_off=tx % 22, chain_col=ORANGE)
        heads, tips = train(c, tx, T, lean=.12, smile=1., arm_fn=grip)
        a = to_screen(c, tx - 260, CHY); b = to_screen(c, tx + 260, CHY); c.restore()
        c.set_source_rgba(*ORANGE, sg(q, .1, .3)); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND)
        mxx, myy = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2; d = 120 * sg(q, .1, .35)
        c.move_to(mxx - d, myy - d); c.line_to(mxx + d, myy + d); c.move_to(mxx + d, myy - d); c.line_to(mxx - d, myy + d); c.stroke()
        leader(c, a[0] + 60, a[1] - 8, 250, 1180, "CHAIN", sg(q, .2, .4), ORANGE, 34, "c")
    elif T < 15.7:   # the chain is just a loop, like a conveyor: wide diagram of the whole lift
        q = T - 12.45; tx = -700 + 110 * q; off = (T * 110) % 22
        c.save(); camera(c, -500, 40, .42, -TH, 560, 760)
        track(c, -1500, 700, teeth=.6, chain=0)
        # chain loop: top run along the track, return run below, around two gears
        c.set_line_width(5)
        for yy, dirn in ((CHY, 1), (CHY + 170, -1)):
            for k in range(int(-1500 / 22), int(700 / 22)):
                xx = k * 22 + (off if dirn > 0 else -off)
                if -1500 < xx < 700: c.set_source_rgba(*(ORANGE if sg(q, 1.2, 1.6) > 0 and dirn > 0 else DIM), 1); c.save(); c.translate(xx, yy); c.scale(1, .5); c.arc(0, 0, 13, 0, 2 * math.pi); c.restore(); c.stroke()
        gear(c, -1500, CHY + 85, 85, T * 1.3, 1, INK); gear(c, 700, CHY + 85, 85, T * 1.3, 1, INK)
        for k in range(4): arrow(c, -1300 + k * 500, CHY - 40, -1150 + k * 500, CHY - 40, CYAN, sg(q, .4, .8), 14, 50)
        m = to_screen(c, -1500, CHY + 85); g2 = to_screen(c, 700, CHY + 85)
        train(c, tx, T, lean=.12, smile=1., arm_fn=happy)
        c.restore()
        c.set_source_rgba(*INK, 1); c.set_line_width(5); c.rectangle(m[0] - 150, m[1] + 60, 160, 110); c.stroke(); gear(c, m[0] - 70, m[1] + 115, 32, T * 4, 1, INK)
        label(c, "MOTOR", m[0] - 70, m[1] + 210, sg(q, .3, .6), INK, 30, "c", True)
        label(c, "CHAIN LOOP", 600, 430, sg(q, .6, .9), DIM, 34, "c", True)
        stamp(c, "= A CONVEYOR", 620, 500, ORANGE, sg(q, 2.4, 2.6), 40)
    elif T < 30.3:  # ONE UNBROKEN MOVE: highlight the catch, zoom from the train to one tooth, click counter, roll back, jam
        q = T - 15.7
        # latch-tip position
        tb = 15.7 - (15.7 - DROP) % B8           # bar-grid aligned start
        x_a = 60 * P
        if T < 22.05: tip = climb_x(T, tb, x_a)
        x_s = climb_x(22.05, tb, x_a); f_s = math.floor(x_s / P) * P
        slow0 = f_s + P * .1                        # slow motion: one tooth from 22.05 to the drop at 24.7
        if 22.05 <= T < 24.7: tip = mix(x_s, f_s + P, ((T - 22.05) / (24.7 - 22.05)) ** 1.15)
        tb2 = 24.7
        if 24.7 <= T < 27.35: tip = f_s + P + P * (T - tb2) / (2 * B8)    # back to speed: one tooth per beat (quarter note)
        x_r = f_s + P + P * (27.35 - tb2) / (2 * B8)
        held = False
        if T >= 27.35:
            tip, held = jam_path(x_r, P / (2 * B8), 27.35, 28.8, T)
        tx = tip - TIPOFF
        zt = sg(T, 17.8, 22.2); z = mix(1.25, 2.6, zt); rot = mix(-TH, 0, sg(T, 17.8, 21.0))
        cx_ = mix(tx, tip + 30, zt); cy_ = mix(-60, -10, zt)
        c.save(); camera(c, cx_, cy_, z, rot, 540, 760)
        tg = sg(T, 17.8, 18.3) * (1 - .5 * sg(T, 20.0, 20.5))
        track(c, tip - 1200, tip + 1200, tglow=tg, chain_off=tx % 22)
        dg = sg(q, .5, .9) * (1 - .6 * sg(T, 17.8, 18.2)) + sg(T, 19.9, 20.3) * .9
        sc = sg(T, 27.4, 27.8) * (1 - sg(T, 29.4, 30.0))
        train(c, tx, T, lean=.12 + (.25 * math.exp(-(T - 28.8) * 5) * math.sin((T - 28.8) * 14) if T > 28.8 else 0), smile=1 - sc, scared=sc, arm_fn=grip, dogglow=min(1, dg))
        ts = to_screen(c, tip, surf(tip + .01)); face = to_screen(c, math.floor(tip / P) * P + .5, TY - HT / 2)
        rp = to_screen(c, tip - 30, TY - 4); c.restore()
        # labels
        if T < 17.8: leader(c, ts[0] - 4, ts[1] - 40, 540, 300, "SAFETY CATCH", sg(q, .9, 1.1), CYAN, 36, "c")
        leader(c, ts[0] + 150, ts[1] + 10, 760, 1200, "METAL TEETH", sg(T, 18.6, 18.9) * (1 - sg(T, 19.8, 20.0)), CYAN, 32, "c")
        leader(c, ts[0] - 50, ts[1] - 80, 300, 1230, "THE LATCH", sg(T, 20.8, 21.1) * (1 - sg(T, 21.9, 22.1)), CYAN, 34, "c")
        if 22.05 <= T < 24.7:
            label(c, "SLOW MOTION", 540, 1250, sg(T, 22.1, 22.3), DIM, 34, "c", True)
            arrow(c, rp[0] - 20, rp[1] - 70, rp[0] + 110, rp[1] - 120, CYAN, sg(T, 22.3, 22.6), 6, 24)
        if 24.7 <= T < 25.2: burst(c, ts[0], ts[1], T - 24.7, 120, CYAN, 14)
        if 25.2 <= T < 27.35: tick_marks(c, ts[0], ts[1], (T - tb2) % (2 * B8))
        # live counter: teeth passed since the slow-mo
        n = 0 if T < 24.7 else 1 + int((min(T, 27.35) - tb2) / (2 * B8))
        if T >= 24.6:
            a = sg(T, 24.6, 24.8) * (1 - sg(T, 29.9, 30.2))
            c.set_source_rgba(*NAVY, .85 * a); c.rectangle(380, 1130, 320, 170); c.fill(); label(c, "TEETH CLICKED", 540, 1165, a, DIM, 28, "c", True); text(c, f"{n:03d}", 540, 1272, 100, MONO, True, CYAN, a, "c")
            c.set_source_rgba(*CYAN, a * .7); c.set_line_width(3); c.rectangle(380, 1130, 320, 170); c.stroke()
        if 27.35 <= T < 28.8: arrow(c, rp[0] + 80, rp[1] - 140, rp[0] - 90, rp[1] - 140, ORANGE, sg(T, 27.4, 27.6), 8, 30)
        if T >= 28.8:
            burst(c, face[0], face[1], T - 28.8, 150, ORANGE, 14); glow(c, face[0], face[1], 260, CYAN, .4 * sg(T, 28.95, 29.25))
            stamp(c, "JAMMED", 540, 240, CYAN, sg(T, 28.9, 29.05), 56)
        label(c, "DETAIL A  \u00B7  ANTI-ROLLBACK", 72, 1330, 1)
    elif T < 32.9:  # TEST 01: the chain snaps -> caught
        tb = 30.3; tip, held = jam_path(80 * P + 30, P / (2 * B8), 31.61, 32.14, T); tx = tip - TIPOFF
        c.save(); camera(c, tx + 20, -40, 1.25, -TH, 540, 820)
        cb = (tx + 120, T - 31.61) if T > 31.61 else None
        track(c, tx - 700, tx + 700, chain_off=(tx % 22) if T < 31.61 else 0, chain_break=cb)
        sc = sg(T, 31.66, 31.86) * (1 - sg(T, 32.45, 32.9))
        heads, tips = train(c, tx, T, lean=.12 + (.3 * math.exp(-(T - 32.14) * 5) * math.sin((T - 32.14) * 14) if T > 32.14 else 0), smile=1 - sc, scared=sc, arm_fn=grip, dogglow=sg(T, 32.05, 32.15))
        cbs = to_screen(c, tx + 120, CHY); c.restore()
        if T > 31.61: burst(c, cbs[0], cbs[1], T - 31.61, 110)
        for (sx, sy) in tips[1:2]: burst(c, sx, sy, T - 32.14, 120, CYAN)
        stamp(c, "TEST 01  \u00B7  CHAIN SNAPS", 540, 280, ORANGE, sg(T, 30.35, 30.5), 40)
        stamp(c, "CAUGHT", 540, 430, CYAN, sg(T, 32.15, 32.3), 52); check(c, 760, 425, 30, CYAN, sg(T, 32.25, 32.4))
    elif T < 36.1:  # TEST 02: the power fails -> caught
        tip, held = jam_path(-14 * P + 34, P / (2 * B8), 34.05, 34.92, T); tx = tip - TIPOFF
        c.save(); camera(c, -1050, -20, .62, -TH, 560, 800)
        moving = T < 34.05
        track(c, -1700, 500, chain_off=((min(T, 34.05) * 110) % 22))
        gear(c, -1600, CHY + 85, 85, min(T, 34.05) * 1.3, 1, INK)
        m = to_screen(c, -1600, CHY + 85)
        sc = sg(T, 34.1, 34.3) * (1 - sg(T, 35.3, 36.0))
        heads, tips = train(c, tx, T, lean=.12 + (.3 * math.exp(-(T - 34.92) * 5) * math.sin((T - 34.92) * 14) if T > 34.92 else 0), smile=1 - sc, scared=sc, arm_fn=grip, dogglow=sg(T, 34.85, 34.95))
        c.restore()
        c.set_source_rgba(*INK, 1); c.set_line_width(5); c.rectangle(m[0] - 80, m[1] + 50, 180, 120); c.stroke(); gear(c, m[0] + 10, m[1] + 110, 34, min(T, 34.05) * 4, 1, INK)
        label(c, "MOTOR", m[0] + 10, m[1] + 210, 1, INK, 28, "c", True)
        pw = 1 - sg(T, 34.0, 34.1); bolt(c, m[0] + 170, m[1] + 100, 1.6, CYAN if pw > .5 else ORANGE, 1)
        if pw < .5:
            c.set_source_rgba(*ORANGE, 1); c.set_line_width(8); c.move_to(m[0] + 130, m[1] + 60); c.line_to(m[0] + 210, m[1] + 140); c.move_to(m[0] + 210, m[1] + 60); c.line_to(m[0] + 130, m[1] + 140); c.stroke()
        for (sx, sy) in tips[1:2]: burst(c, sx, sy, T - 34.92, 100, CYAN)
        stamp(c, "TEST 02  \u00B7  POWER FAILS", 540, 280, ORANGE, sg(T, 32.95, 33.1), 40)
        stamp(c, "CAUGHT", 540, 430, CYAN, sg(T, 34.95, 35.1), 52); check(c, 760, 425, 30, CYAN, sg(T, 35.05, 35.2))
    elif T < DROP2:  # QUIET DIP: dim; an old wooden lift hill draws itself in, slowly; who thought of this?
        q = T - 36.1; a = .55
        c.save(); c.translate(540, 820); c.scale(1 + .03 * q, 1 + .03 * q); c.translate(-540, -820)
        p = sg(q, 0, 3.2); c.set_source_rgba(*DIM, a); c.set_line_width(3)
        n = 14
        for k in range(n):
            if k / n > p: break
            x = 160 + k * 55; y0 = 1200; y1 = 1200 - k * 46 - 60
            c.move_to(x, y0); c.line_to(x, y1); c.stroke()
            if k: c.move_to(x - 55, y0); c.line_to(x, y1); c.move_to(x - 55, y1 + 46); c.line_to(x, y0 - 10); c.stroke()
        c.set_source_rgba(*INK, a); c.set_line_width(5); c.move_to(160, 1140); c.line_to(160 + 55 * (n - 1) * p, 1140 - 46 * (n - 1) * p - 0); c.stroke()
        c.restore()
        text(c, "1910?", 540, 520, 150, MONO, True, DIM, .35 * sg(q, 1.2, 2.2), "c")
        c.set_source_rgba(0, 0, 0, sg(T, DROP2 - .3, DROP2 - .05) * .9); c.paint()
    elif T < 46.0:  # SECOND DROP: the 1910 patent sheet; then inside it the chain breaks and the catch holds
        q = T - DROP2
        sx0, sy0, sw, sh = 110, 250, 860, 1000
        c.set_source_rgba(*INK, 1); c.set_line_width(4); c.rectangle(sx0, sy0, sw, sh); c.stroke(); c.set_line_width(2); c.rectangle(sx0 + 14, sy0 + 14, sw - 28, sh - 28); c.stroke()
        label(c, "THE 1910 IDEA  \u00B7  LIFT-HILL SAFETY CATCH", 540, sy0 + 62, 1, DIM, 26, "c", True)
        glow(c, 540, 700, 500, CYAN, .18 * (1 - sg(q, 0, 1.5)) + .05)
        # inside: a small train on a lift; chain breaks at 'broke' (45.04), the latch catches
        c.save(); c.rectangle(sx0 + 20, sy0 + 90, sw - 40, sh - 200); c.clip()
        brk = 45.0
        tip, held = jam_path(30 * P + 30, P / (2 * B8), brk, brk + .55, T); tx = tip - TIPOFF
        if q < 3.2: tx = tx + 0
        camera(c, tx + 40, -40, .9, -TH, 540, 760)
        cb = (tx + 120, T - brk) if T > brk else None
        track(c, tx - 900, tx + 900, chain_off=(tx % 22) if T < brk else 0, chain_break=cb, tglow=sg(T, 43.5, 43.9))
        heads, tips = train(c, tx, T, lean=.12, smile=1., arm_fn=grip, dogglow=sg(T, 43.4, 43.8))
        c.restore()
        if T > brk + .55: burst(c, tips[1][0], tips[1][1], T - brk - .55, 120, CYAN)
        stamp(c, "1910", 300, sy0 + sh - 60, ORANGE, sg(q, .2, .35), 62)
        label(c, "J. A. MILLER", 760, sy0 + sh - 50, sg(q, 1.5, 1.8), INK, 36, "c", True)
    elif T < 48.98:  # over 100 coaster parts: a sheet of patent tiles fills up, counter climbs
        q = T - 46.0; n = int(min(100, 100 * sg(T, 46.2, 48.4) ** 1.2))
        for k in range(104):
            if k >= n: break
            col, row = k % 8, k // 8; x = 150 + col * 100; y = 320 + row * 66
            c.set_source_rgba(*(CYAN if k % 13 == 0 else DIM), .9); c.set_line_width(3); c.rectangle(x, y, 80, 52); c.stroke()
            kind = k % 4
            if kind == 0: c.arc(x + 40, y + 26, 16, 0, 2 * math.pi); c.stroke()
            elif kind == 1:
                c.move_to(x + 10, y + 40)
                for j in range(4): c.line_to(x + 10 + j * 16 + 16, y + 16); c.line_to(x + 10 + j * 16 + 16, y + 40)
                c.stroke()
            elif kind == 2: c.move_to(x + 12, y + 40); c.line_to(x + 40, y + 12); c.line_to(x + 68, y + 40); c.stroke()
            else: c.rectangle(x + 16, y + 18, 48, 18); c.stroke()
        c.set_source_rgba(*NAVY, .9); c.rectangle(270, 1180, 540, 120); c.fill()
        text(c, f"{n}" + ("+" if n >= 100 else ""), 540, 1275, 110, MONO, True, ORANGE, 1, "c")
        label(c, "COASTER PATENTS", 540, 1180 - 14, 1, DIM, 28, "c", True)
    elif T < 52.2:  # wheels under the rail: section through the track (rail in the middle, three wheels around it)
        q = T - 48.98; lift = 10 * math.sin(max(0, T - 51.1) * 18) * math.exp(-max(0, T - 51.1) * 4) if T > 51.1 else 0
        cx_, cy_ = 560, 820; dy = -lift; R = 62; r = 52
        c.save(); c.translate(cx_, cy_); c.scale(1.25, 1.25); c.translate(-cx_, -cy_ - 20)
        c.set_source_rgba(*DIM, .8); c.set_line_width(26); c.move_to(cx_ + 20, cy_ + 30); c.line_to(cx_ + 260, cy_ + 360); c.stroke()      # spine / support
        c.set_source_rgba(*NAVY, 1); c.set_line_width(16); c.move_to(cx_ + 20, cy_ + 30); c.line_to(cx_ + 260, cy_ + 360); c.stroke()
        c.new_path(); c.arc(cx_, cy_, R, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(7); c.stroke()
        c.save(); c.arc(cx_, cy_, R - 4, 0, 2 * math.pi); c.clip(); c.set_source_rgba(*DIM, .5); c.set_line_width(3)
        for k in range(-8, 9): c.move_to(cx_ + k * 16 - 80, cy_ + 80); c.line_to(cx_ + k * 16 + 80, cy_ - 80)
        c.stroke(); c.restore()
        wheels = ((cx_, cy_ - R - r - 4, "ROAD WHEEL", 0), (cx_ - R - r - 4, cy_, "SIDE WHEEL", 1), (cx_, cy_ + R + r + 4, "UPSTOP WHEEL", 2))
        # the wheel carrier (part of the car), C-shape around the rail on the outside
        c.set_source_rgba(*INK, 1); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(cx_ + 40, cy_ - R - r - 4 + dy); c.line_to(cx_ - R - r - 4, cy_ - R - r - 4 + dy); c.line_to(cx_ - R - r - 4, cy_ + R + r + 4 + dy); c.line_to(cx_ - 10, cy_ + R + r + 4 + dy); c.stroke()
        c.move_to(cx_ - R - r - 4, cy_ - R - r - 4 + dy); c.line_to(cx_ - R - r - 4, cy_ - 330 + dy); c.line_to(cx_ - 60, cy_ - 330 + dy); c.stroke()
        label(c, "TO THE CAR", cx_ - 30, cy_ - 350 + dy, 1, DIM, 24, "l", True)
        for (wx, wy, nm, k) in wheels:
            hl = sg(T, 49.6, 49.9) if k == 2 else 0
            if hl: glow(c, wx, wy + dy, 170, CYAN, .5 * hl)
            col = tuple(mix(INK[i], CYAN[i], hl) for i in range(3))
            c.new_path(); c.arc(wx, wy + dy, r, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*col, 1); c.set_line_width(7); c.stroke()
            c.arc(wx, wy + dy, 11, 0, 2 * math.pi); c.fill()
        la = lambda k: sg(q, .2 + .35 * k, .45 + .35 * k)
        leader(c, cx_ + 40, cy_ - R - r - 4 + dy, 760, 560, "ROAD WHEEL", la(0), DIM, 28, "c")
        leader(c, cx_ - R - r - 4, cy_ + dy + 40, 330, 1160, "SIDE WHEEL", la(1), DIM, 28, "c")
        leader(c, cx_ + 40, cy_ + R + r + 4 + dy, 700, 1130, "UPSTOP WHEEL \u00B7 1919", max(la(2), sg(T, 49.6, 49.9)), CYAN, 28, "c")
        leader(c, cx_ + R, cy_, 830, 830, "RAIL", la(0), INK, 28, "c")
        arrow(c, 300, 560, 300, 380, ORANGE, sg(T, 50.9, 51.1) * (1 - sg(T, 51.9, 52.1)), 10, 34)
        label(c, "TRIES TO LIFT", 300, 345, sg(T, 51.0, 51.2) * (1 - sg(T, 51.9, 52.1)), ORANGE, 26, "c", True)
        if T > 51.15: burst(c, cx_, cy_ + R + 4, T - 51.15, 90, CYAN)
        c.restore()
    elif T < 55.3:   # next time you hear it: calm, happy riders climbing, clicks on every eighth
        tb = 52.2 - (52.2 - DROP) % B8; tip = climb_x(T, tb, 120 * P); tx = tip - TIPOFF
        c.save(); camera(c, tx - 60, -90, 1.05, -TH, 540, 840)
        track(c, tx - 800, tx + 800, chain_off=tx % 22)
        heads, tips = train(c, tx, T, lean=.12, smile=1., arm_fn=happy, dogglow=.5 * sg(T, 53.6, 54.2))
        c.restore()
        for (sx, sy) in tips: tick_marks(c, sx, sy, last_cross(T, tb))
        label(c, "LIFT HILL  \u00B7  HELD ALL THE WAY UP", 72, 1330, 1, CYAN)
    elif T < QSTART:  # slogan + logo stamp, landing on a click
        tb = 55.3 - (55.3 - DROP) % B8; tip = climb_x(T, tb, 160 * P); tx = tip - TIPOFF
        c.save(); camera(c, tx - 100, -60, .6, -TH, 540, 1000)
        track(c, tx - 1200, tx + 1200, chain_off=tx % 22)
        heads, tips = train(c, tx, T, lean=.12, smile=1., arm_fn=happy)
        c.restore()
        for (sx, sy) in tips: tick_marks(c, sx, sy, last_cross(T, tb))
        lt = tb + math.ceil((55.62 - tb) / B8) * B8
        logo(c, T - lt, 540, 480, 330)
    else:            # QUESTION alone, held
        q = T - QSTART; tip = climb_x(T, QSTART, 200 * P); tx = tip - TIPOFF
        c.save(); camera(c, tx - 100, -60, .6, -TH, 540, 1100); track(c, tx - 1200, tx + 1200, chain_off=tx % 22); train(c, tx, T, lean=.12, smile=1., arm_fn=grip); c.restore()
        c.set_source_rgba(*NAVY, .78); c.paint(); question(c, T); cap_on = False
    if cap_on and T < QSTART: caption(c, T)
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
