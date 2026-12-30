"""SAMPLE (never post): the ORIGINAL BLUEPRINT LOOK (ep02 v1: navy grid, line drawings drawn in, orange = danger, cyan = the clever bit,
bottom caption pill) + the locked MUSIC HOOK (pre-drop hook with the failure hitting people from frame 0, drop on the cut to the first
story shot, narrator over quieter music, question alone and held). Owner, 30 Dec 2026 night: "go back to the blueprint sort of style
videos we had originally, and just simply add the music and the little hook at the start."
Timings come from voice/vo.json (beat_voice.py). Usage: python3 render.py stills t1 t2 ... | video out.mp4"""
import sys, os, json, math, subprocess
import cairocffi as cairo
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 3 * BAR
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
    t = "DWG No. 038"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
    return s
BG = bg()
def text(c, s, x, y, size, face=SG, bold=True, rgb=INK, a=1., anchor="l"):
    if a <= 0: return 0
    c.select_font_face(face, 0, 1 if bold else 0); c.set_font_size(size); e = c.text_extents(s)
    if anchor == "c": x -= e[4] / 2
    elif anchor == "r": x -= e[4]
    c.set_source_rgba(*rgb, a); c.move_to(x, y); c.show_text(s); return e[4]
def plen(c):
    L = 0; last = st = None
    for k, p in c.copy_path_flat():
        if k == cairo.PATH_MOVE_TO: last = st = p
        elif k == cairo.PATH_LINE_TO: L += math.dist(last, p); last = p
        elif k == cairo.PATH_CLOSE_PATH and last and st: L += math.dist(last, st); last = st
    return L
def reveal(c, p, rgb=INK, a=1., lw=4):
    if p <= 0: c.new_path(); return
    c.set_line_width(lw); c.set_source_rgba(*rgb, a)
    if p < 1: L = plen(c); c.set_dash([L * p + .01, L + 10])
    c.stroke(); c.set_dash([])
def glow(c, x, y, r, rgb, a):
    if r <= 1 or a <= 0: return
    g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *rgb, a); g.add_color_stop_rgba(.35, *rgb, a * .45); g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
def arrow(c, x1, y1, x2, y2, rgb, a=1., lw=5, head=22):
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.move_to(x1, y1); c.line_to(x2, y2); c.stroke(); g = math.atan2(y2 - y1, x2 - x1)
    c.move_to(x2, y2); c.line_to(x2 - head * math.cos(g - .45), y2 - head * math.sin(g - .45)); c.line_to(x2 - head * math.cos(g + .45), y2 - head * math.sin(g + .45)); c.close_path(); c.fill()
def burst(c, x, y, u, r=90, rgb=ORANGE):
    """spiky impact burst (no words), u = time since the hit"""
    if u < 0 or u > .45: return
    k = 1 - u / .45; R = r * (.6 + .8 * ea(u / .15))
    glow(c, x, y, R * 1.3, rgb, .55 * k); c.set_source_rgba(*rgb, k); c.set_line_width(6)
    for i in range(12):
        a = i / 12 * 2 * math.pi + .2; c.move_to(x + math.cos(a) * R * .45, y + math.sin(a) * R * .45); c.line_to(x + math.cos(a) * R * (1.0 if i % 2 else .75), y + math.sin(a) * R * (1.0 if i % 2 else .75))
    c.stroke()
def stamp(c, s, x, y, rgb, p, size=46, rot=-.06):
    if p <= 0: return
    c.save(); c.translate(x, y); c.rotate(rot); sc = 1.35 - .35 * p; c.scale(sc, sc); c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4] + 60
    c.set_source_rgba(*NAVY, .9 * p); c.rectangle(-w / 2, -size * 1.0, w, size * 1.6); c.fill(); c.set_source_rgba(*rgb, p); c.set_line_width(4); c.rectangle(-w / 2, -size * 1.0, w, size * 1.6); c.stroke()
    text(c, s, 0, size * .3, size, MONO, True, rgb, p, "c"); c.restore()
def label(c, s, x, y, a=1., rgb=DIM, size=24, anchor="l"): text(c, s, x, y, size, MONO, False, rgb, a, anchor)
# ---------- a blueprint figure: outlined tubes (ink edge, navy core), feet at (x, y), height h ----------
def tube(c, pts, w, rgb=INK, a=1.):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
    for lw, col, al in ((w, rgb, a), (w - 7, NAVY, 1.)):
        c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.set_line_width(lw); c.set_source_rgba(*col, al); c.stroke()
def figure(c, x, y, h=420, walk=0., lean=0., armL=(.3, .2), armR=(-.3, .2), face=1, rgb=INK, a=1., bag=None, recoil=0.):
    """walk = phase (rad) of a stride; lean = torso tilt (rad, + = back); arm = (shoulder angle, elbow bend) from hanging down; face = 1 right, -1 left"""
    s = h / 420.; hip = (x, y - 205 * s); st = 60 * s * math.sin(walk); lift = 18 * s * max(0, math.sin(walk + 1.6))
    for sgn in (1, -1):
        ph = walk + (0 if sgn > 0 else math.pi); fx = x + sgn * 0 + 46 * s * math.sin(ph) * (1 if walk else 0); kx = (hip[0] + fx) / 2 + 14 * s * face
        tube(c, [hip, (kx, y - 105 * s - (12 * s * max(0, math.sin(ph + 1.6)))), (fx, y - (14 * s * max(0, math.sin(ph + 1.6))))], 36 * s, rgb, a)
    tl = lean * face; neck = (hip[0] - math.sin(tl) * 170 * s, hip[1] - math.cos(tl) * 170 * s)
    tube(c, [hip, neck], 66 * s, rgb, a)
    sh = (neck[0], neck[1] + 16 * s)
    for (ang, bend), sgn in ((armL, -1), (armR, 1)):
        g1 = ang * face + tl; e = (sh[0] + math.sin(g1) * 82 * s, sh[1] + math.cos(g1) * 82 * s); g2 = g1 + bend * face; hnd = (e[0] + math.sin(g2) * 78 * s, e[1] + math.cos(g2) * 78 * s)
        tube(c, [sh, e, hnd], 28 * s, rgb, a)
        if bag and sgn == bag[0]:
            bx, by = hnd[0] + bag[1][0] * s, hnd[1] + bag[1][1] * s; c.set_source_rgba(*NAVY, 1); c.rectangle(bx - 38 * s, by, 76 * s, 62 * s); c.fill_preserve(); c.set_source_rgba(*ORANGE, a); c.set_line_width(4); c.stroke()
            c.move_to(hnd[0], hnd[1]); c.line_to(bx - 20 * s, by); c.move_to(hnd[0], hnd[1]); c.line_to(bx + 20 * s, by); c.stroke()
    hc = (neck[0] - math.sin(tl) * 46 * s, neck[1] - math.cos(tl) * 46 * s); c.arc(*hc, 40 * s, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*rgb, a); c.set_line_width(4.5); c.stroke()
    # nose tick shows which way they face; brow line shows alarm
    c.move_to(hc[0] + face * 38 * s, hc[1] - 2 * s); c.line_to(hc[0] + face * 50 * s, hc[1] + 8 * s); c.line_to(hc[0] + face * 38 * s, hc[1] + 12 * s); c.stroke()
    if recoil > 0:
        c.set_source_rgba(*ORANGE, a * recoil); c.set_line_width(4)
        for k in range(3): c.move_to(hc[0] - face * (60 + k * 16) * s, hc[1] - (30 - k * 22) * s); c.line_to(hc[0] - face * (84 + k * 16) * s, hc[1] - (36 - k * 22) * s)
        c.stroke()
    return hc, sh
# ---------- the lift doorway (front elevation): opening x0..x1, top y0, floor y1; open 0 (shut) .. 1 (fully open) ----------
def doorway(c, open_, cx=540, w=560, y0=360, y1=1260, beams=0., broken=-1, glowing=0., lw=5, a=1.):
    x0, x1 = cx - w / 2, cx + w / 2
    c.set_source_rgba(*DARK, .85 * a); c.rectangle(x0, y0, w, y1 - y0); c.fill()                          # car interior, dark
    for k in range(1, 4): c.set_source_rgba(*DIM, .12 * a); c.set_line_width(2); c.rectangle(x0 + k * 28, y0 + k * 22, w - k * 56, y1 - y0 - k * 22); c.stroke()
    c.set_source_rgba(*INK, a); c.set_line_width(lw + 3); c.rectangle(x0 - 40, y0 - 40, w + 80, y1 - y0 + 40); c.stroke()   # architrave
    c.set_line_width(2); c.set_source_rgba(*DIM, .6 * a); c.rectangle(x0 - 52, y0 - 52, w + 104, y1 - y0 + 52); c.stroke()
    # floor indicator above
    c.set_source_rgba(*DIM, .8 * a); c.rectangle(cx - 70, y0 - 130, 140, 60); c.stroke(); label(c, "\u25B2  3", cx, y0 - 88, a, CYAN, 30, "c")
    gap = (w / 2) * open_
    for side in (-1, 1):                                                                                       # two panels
        px = cx - w / 2 if side < 0 else cx + gap
        pw = w / 2 - gap if side < 0 else w / 2 - gap
        if side < 0: rx = x0 - (w / 2) * open_; c.rectangle(rx, y0, w / 2, y1 - y0)
        else: rx = cx + gap; c.rectangle(rx, y0, w / 2, y1 - y0)
        c.save(); c.rectangle(x0, y0, w, y1 - y0); c.clip()
        c.set_source_rgba(*NAVY, a); c.fill_preserve(); c.set_source_rgba(*INK, a); c.set_line_width(lw); c.stroke()
        for k in range(5): c.set_source_rgba(*DIM, .25 * a); c.set_line_width(2); c.move_to(rx + 30, y0 + 60 + k * 170); c.line_to(rx + w / 2 - 30, y0 + 60 + k * 170); c.stroke()
        # leading edge (where the sensor strip sits)
        ex = rx + w / 2 if side < 0 else rx; c.set_source_rgba(*(CYAN if glowing > 0 else DIM), (.5 + .5 * glowing) * a); c.set_line_width(8 if glowing > 0 else 4); c.move_to(ex - 6 * side * -1, y0 + 20); c.line_to(ex - 6 * side * -1, y1 - 20); c.stroke()
        c.restore()
    c.set_source_rgba(*INK, a); c.set_line_width(lw); c.move_to(60, y1); c.line_to(W - 60, y1); c.stroke()                # floor line
    for i in range(0, W, 36): c.set_source_rgba(*DIM, .3 * a); c.set_line_width(2); c.move_to(60 + i, y1); c.line_to(60 + i - 24, y1 + 24); c.stroke()
    # light curtain between the leading edges
    lx, rx2 = cx - gap, cx + gap
    if beams > 0 and gap > 4:
        n = 22
        for i in range(n):
            u = cl(beams * n - i)
            if u <= 0: continue
            yy = y1 - 40 - i * (y1 - y0 - 80) / (n - 1); col = ORANGE if i == broken else CYAN; al = (1 if i == broken else .75) * a
            c.set_source_rgba(*col, al); c.set_line_width(5 if i == broken else 3); c.set_dash([16, 10] if i != broken else [])
            c.move_to(lx, yy); c.line_to(mix(lx, rx2, u), yy); c.stroke(); c.set_dash([])
            glow(c, lx, yy, 16, col, .7 * al); glow(c, rx2, yy, 16, col, .5 * al * (u >= 1))
    return x0, x1, y0, y1
# ---------- caption pill (bottom, the original style) ----------
CAPS = VO["lines"]
def caption(c, T, y=1440):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .25 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); c.select_font_face(SG, 0, 1); size = 64; c.set_font_size(size)
    plain = [w.split(":")[-1].replace("_", " ") for w in words]; widths = [c.text_extents(w + " ")[4] for w in plain]; tw = sum(widths) - c.text_extents(" ")[4]
    if tw > 900: size *= 900 / tw; c.set_font_size(size); widths = [c.text_extents(w + " ")[4] for w in plain]; tw = sum(widths) - c.text_extents(" ")[4]
    c.set_source_rgba(*DARK, .78); x0 = 540 - tw / 2 - 34
    r = 22; ww = tw + 68; hh = size * 1.55; yy = y - size * 1.08
    c.new_sub_path(); c.arc(x0 + ww - r, yy + r, r, -math.pi / 2, 0); c.arc(x0 + ww - r, yy + hh - r, r, 0, math.pi / 2); c.arc(x0 + r, yy + hh - r, r, math.pi / 2, math.pi); c.arc(x0 + r, yy + r, r, math.pi, 1.5 * math.pi); c.close_path(); c.fill()
    x = 540 - tw / 2
    for w, p, ww_, t0 in zip(words, plain, widths, l["w"]):
        k = w.split(":")[0] if ":" in w else ""; col = {"o": ORANGE, "r": ORANGE, "c": CYAN, "g": CYAN, "y": ORANGE}.get(k, INK)
        al = .35 + .65 * cl((T - t0) / .08)
        c.set_source_rgba(*col, al); c.move_to(x, y); c.show_text(p); x += ww_
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 760; c.select_font_face(SG, 0, 1)
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [w.split(":")[-1] for w in words]; c.set_font_size(92); tw = c.text_extents(" ".join(plain))[4]; x = 540 - tw / 2
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, cl((T - l["t0"]) / .15)); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 118
    c.set_source_rgba(*DIM, .7 * cl((T - q[0]["t0"]) / .3)); c.set_line_width(3); c.move_to(240, y - 40); c.line_to(840, y - 40); c.stroke()
    label(c, "TELL ME IN THE COMMENTS", 540, y + 20, cl((T - q[-1]["t1"]) / .3), CYAN, 30, "c")
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
# ---------- plan view (top-down) of the doorway with a person caught ----------
def plan(c, T, close, squeeze=0., cx=540, cy=780):
    c.save(); c.translate(cx, cy); c.scale(1.35, 1.35); c.translate(-cx, -cy)
    c.set_source_rgba(*INK, 1); c.set_line_width(6)
    for s in (-1, 1): c.rectangle(cx + s * 360 - (60 if s > 0 else 0) - (0 if s > 0 else 0), cy - 40, 60, 80); c.stroke()
    c.set_source_rgba(*DIM, .5); c.set_line_width(2)
    for s in (-1, 1):
        for k in range(6): c.move_to(cx + s * 300 + s * k * 12, cy - 40); c.line_to(cx + s * 300 + s * k * 12 + s * 30, cy + 40)
    c.stroke()
    gap = mix(260, 70, close)
    for s in (-1, 1):
        x = cx - gap - 240 if s < 0 else cx + gap; c.rectangle(x, cy - 18, 240, 36); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*ORANGE, 1); c.set_line_width(5); c.stroke()
        arrow(c, cx + s * (gap + 220), cy - 70, cx + s * (gap + 30), cy - 70, ORANGE, 1, 6)
    # the person from above: shoulders ellipse + head
    c.save(); c.translate(cx, cy); c.scale(1 - .25 * squeeze, 1); c.scale(1, .5); c.arc(0, 0, 120, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(5); c.stroke()
    c.arc(cx, cy, 52, 0, 2 * math.pi); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.stroke()
    c.restore(); label(c, "PLAN  \u00B7  NO SENSOR", cx, cy + 260, 1, DIM, 28, "c")
# ================= THE FILM =================
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    if T < 2.6:   # HOOK 1: doors already closing on him; they hit his shoulder and bag at 0.3 s; everyone moving
        hit = .3; o = mix(.42, .16, cl(T / hit)) if T < hit else .16 + .015 * math.sin((T - hit) * 30) * math.exp(-(T - hit) * 5)
        x0, x1, y0, y1 = doorway(c, o)
        rec = sg(T, hit, hit + .25); fx = mix(700, 705, rec)
        figure(c, fx - 30 * rec, 1260, 470, walk=T * 7 * (1 - rec), lean=-.15 + .45 * rec, armL=(2.4 - 1.6 * rec, -.4), armR=(-.6, .5), face=-1, recoil=rec * (1 - sg(T, 1.6, 2.4)),
               bag=None if T > hit else (1, (0, 20)))
        if T > hit:   # the bag falls
            u = T - hit; bx, by = 640 - 60 * u, min(1200, 900 + 600 * u * u); c.save(); c.translate(bx, by); c.rotate(u * 3); c.rectangle(-38, -31, 76, 62); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*ORANGE, 1); c.set_line_width(4); c.stroke(); c.restore()
        figure(c, 260 + 40 * math.sin(T * 2), 1260, 430, walk=T * 6 + 1, lean=-.25, armL=(2.2 + .3 * math.sin(T * 9), -.3), armR=(1.6, -.4), face=1, recoil=.6)
        burst(c, 560, 720, T - hit, 110); label(c, "ELEVATION  \u00B7  DOORS CLOSING", 72, 1330, 1)
        arrow(c, 300, 300, 450, 300, ORANGE, sg(T, 0, .2)); arrow(c, 780, 300, 630, 300, ORANGE, sg(T, 0, .2))
    elif T < 4.88:  # HOOK 2: plan view, the doors clamp on a person
        q = T - 2.6; cls = sg(q, 0, .4); plan(c, T, cls, squeeze=sg(q, .3, .5))
        burst(c, 540 - 130, 760, T - 3.0, 80); burst(c, 540 + 130, 760, T - 3.05, 80); label(c, "TEST 01  \u00B7  NOTHING STOPS THEM", 540, 1180, sg(q, .4, .7), ORANGE, 30, "c")
    elif T < 6.95:  # HOOK 3: every single time: a suitcase, a briefcase, a hand
        q = T - 4.88; k = min(2, int(q / .62)); u = q - k * .62; o = .5 * (1 - sg(u, 0, .22)) + .02
        doorway(c, o, a=1 - sg(T, 6.55, 6.95))
        if k == 0: c.rectangle(500, 1000, 80, 260); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*ORANGE, 1); c.set_line_width(5); c.stroke()
        if k == 1: c.rectangle(485, 980, 110, 80); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*ORANGE, 1); c.stroke()
        if k == 2: tube(c, [(800, 700), (620, 740), (545, 745)], 30); 
        burst(c, 540, [1100, 1020, 740][k], u - .2, 90)
        figure(c, 820, 1260, 440, walk=T * 7, lean=-.2, armL=(2.0, -.2), armR=(1.2, .2), face=-1, recoil=.5, a=1 - sg(T, 6.55, 6.95))
        label(c, ["01  SUITCASE", "02  BRIEFCASE", "03  HAND"][k], 72, 1330, 1, ORANGE)
        c.set_source_rgba(0, 0, 0, sg(T, 6.6, 6.95)); c.paint()
    elif T < DROP:
        c.set_source_rgb(0, 0, 0); c.paint()
    elif T < 9.56:  # DROP: the light curtain draws in (bright, new drawing)
        q = T - DROP; doorway(c, .5, w=720, beams=sg(q, .0, 1.4), glowing=sg(q, 0, .15))
        stamp(c, "IR LIGHT CURTAIN", 540, 250, CYAN, sg(q, .05, .3)); label(c, "ELEVATION  \u00B7  DOORS OPEN", 72, 1330, 1)
        for s_ in (-1, 1): glow(c, 540 + s_ * 180, 800, 300, CYAN, .3 * (1 - sg(q, .2, 1.2)) + .12)
    elif T < 12.12:  # dozens of beams: detail of the two edges
        q = T - 9.56; doorway(c, .62, beams=1, glowing=1, w=900, y0=300, y1=1300)
        label(c, "EMITTERS", 120, 300, sg(q, .2, .5), CYAN, 28); label(c, "RECEIVERS", 960, 300, sg(q, .4, .7), CYAN, 28, "r")
        arrow(c, 160, 320, 300, 420, CYAN, sg(q, .2, .5), 4); arrow(c, 920, 320, 780, 420, CYAN, sg(q, .4, .7), 4)
    elif T < 13.28:  # break just one: a hand enters, one beam turns orange
        q = T - 12.12; hx = mix(1000, 600, sg(q, 0, .5)); br = 11 if q > .45 else -1
        doorway(c, .5, beams=1, broken=br, glowing=1); tube(c, [(1080, 760), (hx + 80, 745), (hx, 742)], 34); burst(c, hx, 742, q - .45, 60, CYAN)
        label(c, "BEAM 12  \u00B7  BROKEN", 540, 1330, sg(q, .45, .6), ORANGE, 30, "c")
    elif T < 15.32:  # the doors spring back open, he steps in
        q = T - 13.28; o = mix(.5, 1.0, sg(q, 0, .35)); doorway(c, o, beams=1, glowing=1)
        for s_ in (-1, 1): arrow(c, 540 + s_ * 120, 300, 540 + s_ * 300, 300, CYAN, sg(q, 0, .2) * (1 - sg(q, 1.2, 1.6)), 6)
        figure(c, mix(900, 600, sg(q, .4, 2.0)), 1260, 460, walk=q * 6, lean=0, armL=(.2, .2), armR=(-.2, .2), face=-1, bag=(1, (0, 20)))
    elif T < 17.62:  # slogan + logo, calm wide
        q = T - 15.32; doorway(c, 1.0, beams=1, glowing=.6); figure(c, 560, 1260, 440, walk=0, armL=(.2, .2), armR=(-.2, .2), face=1); logo(c, q - .35, 540, 1060, 300)
    else:  # QUESTION alone, held
        q = T - 17.62; doorway(c, 1.0, beams=1, glowing=.4, a=.35); c.set_source_rgba(*NAVY, .55); c.paint(); question(c, T)
    if T < 17.62: caption(c, T)
    return s
def write(s, fh): fh.write(bytes(s.get_data()))
if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/st", exist_ok=True)
        for t in sys.argv[2:]: frame(float(t)).write_to_png(f"{HERE}/st/{float(t):05.2f}.png")
    else:
        out = sys.argv[2]; n = int(round(DUR * FPS))
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{HERE}/voice/mix.wav",
                              "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", out], stdin=subprocess.PIPE)
        for i in range(n): write(frame(i / FPS), p.stdin)
        p.stdin.close(); p.wait(); print("done", out)
