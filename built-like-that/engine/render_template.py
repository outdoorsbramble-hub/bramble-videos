"""Built Like That - Ep 2: Why are manhole covers round?  Blueprint style, 1080x1920 @30.
Structure (different from ep01's history story): title card with the square lid already falling ->
street-section cold open (cable fire blasts the lid into the air) -> lab tests 01 square FAIL / 02 round PASS ->
3 quick bonus reasons -> twist (Reuleaux triangle rolling between calipers) -> verdict -> slogan -> question.
Captions use exact phrase timings from voice/phrases.json (engine/make_voice.py).
Usage: python3 render.py stills | video [keys...]
"""
import sys, os, json, math, subprocess
import cairocffi as cairo

W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255)
DARK = (0.02, 0.05, 0.10)
INK = (0.918, 0.949, 1.0)
DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239)
CYAN = (0.435, 0.827, 1.0)
SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__))
DUR = json.load(open(f"{HERE}/voice/dur.json"))
PH = json.load(open(f"{HERE}/voice/phrases.json"))
LEAD, TAIL = 0.25, 0.65
ORDER = ["i", "h", "s1", "s2", "s3", "s4", "s5", "s6", "s7"]
EXTRA = {"i": 0.35, "h": 0.5, "s7": 1.6}
SCENE_T = {k: LEAD + DUR[k] + TAIL + EXTRA.get(k, 0) for k in ORDER}
HOT = {"round", "blast", "300-pound", "square", "diagonal", "41%", "down", "shaft", "circle", "same", "never",
       "lip", "rolled", "twist", "reuleaux", "reason", "comments", "triangle", "triangles", "corners", "earth"}

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x):
    x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else float(t >= a)
def P(key, i, f=0.0):
    """time (scene clock) of phrase i of line key; f=0 start, f=1 end"""
    a, b, _ = PH[key][i]; return LEAD + a + (b - a) * f

# ---------- background ----------
def make_bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    c.set_source_rgb(*NAVY); c.paint()
    c.set_line_width(1.5)
    for i, step in enumerate((48, 240)):
        c.set_source_rgba(*DIM, 0.09 if i == 0 else 0.16)
        for x in range(0, W + 1, step): c.move_to(x + .5, 0); c.line_to(x + .5, H)
        for y in range(0, H + 1, step): c.move_to(0, y + .5); c.line_to(W, y + .5)
        c.stroke()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(2)
    c.rectangle(36, 36, W - 72, H - 72); c.stroke()
    c.select_font_face(MONO, 0, 0); c.set_font_size(26); c.set_source_rgba(*DIM, 0.95)
    c.move_to(72, 116); c.show_text("BUILT LIKE THAT")
    txt = "DWG No. 002"; e = c.text_extents(txt); c.move_to(W - 72 - e[4], 116); c.show_text(txt)
    c.move_to(72, 132); c.line_to(W - 72, 132); c.set_line_width(1.5); c.stroke()
    return s

# ---------- helpers ----------
def text(c, s, x, y, size, face=SG, bold=True, rgb=INK, a=1.0, anchor="l"):
    if a <= 0: return 0
    c.select_font_face(face, 0, 1 if bold else 0); c.set_font_size(size)
    e = c.text_extents(s)
    if anchor == "c": x -= e[4] / 2
    elif anchor == "r": x -= e[4]
    c.set_source_rgba(*rgb, a); c.move_to(x, y); c.show_text(s)
    return e[4]

def path_len(c):
    p = c.copy_path_flat(); L = 0; last = start = None
    for kind, pts in p:
        if kind == cairo.PATH_MOVE_TO: last = start = pts
        elif kind == cairo.PATH_LINE_TO: L += math.dist(last, pts); last = pts
        elif kind == cairo.PATH_CLOSE_PATH and last and start: L += math.dist(last, start); last = start
    return L

def reveal(c, p, rgb=INK, a=1.0, lw=4):
    if p <= 0: c.new_path(); return
    c.set_line_width(lw); c.set_source_rgba(*rgb, a)
    if p < 1:
        L = path_len(c); c.set_dash([L * p + .01, L + 10])
    c.stroke(); c.set_dash([])

def rrect(c, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    c.close_path()

def glow(c, x, y, r, rgb, a):
    if r <= 1 or a <= 0: return
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *rgb, a); g.add_color_stop_rgba(0.35, *rgb, a * 0.45); g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()

def arrow(c, x1, y1, x2, y2, rgb, a=1.0, lw=4, head=18):
    c.set_source_rgba(*rgb, a); c.set_line_width(lw)
    c.move_to(x1, y1); c.line_to(x2, y2); c.stroke()
    ang = math.atan2(y2 - y1, x2 - x1)
    c.move_to(x2, y2)
    c.line_to(x2 - head * math.cos(ang - .45), y2 - head * math.sin(ang - .45))
    c.line_to(x2 - head * math.cos(ang + .45), y2 - head * math.sin(ang + .45))
    c.close_path(); c.fill()

def mark(c, x, y, ok, a=1.0, s=1.0):
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(12 * s)
    if ok:
        c.set_source_rgba(*CYAN, a); c.move_to(x - 40 * s, y); c.line_to(x - 8 * s, y + 32 * s); c.line_to(x + 44 * s, y - 34 * s)
    else:
        c.set_source_rgba(*ORANGE, a); c.move_to(x - 34 * s, y - 34 * s); c.line_to(x + 34 * s, y + 34 * s)
        c.move_to(x + 34 * s, y - 34 * s); c.line_to(x - 34 * s, y + 34 * s)
    c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)

def stamp(c, s, x, y, rgb, p, size=62, rot=-0.1, face=MONO):
    if p <= 0: return
    c.save(); c.translate(x, y); c.rotate(rot); sc = 1.35 - 0.35 * p; c.scale(sc, sc)
    c.select_font_face(face, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4] + 70
    c.set_source_rgba(*NAVY, 0.88 * p); rrect(c, -w / 2, -size * 1.05, w, size * 1.75, 12); c.fill()
    c.set_source_rgba(*rgb, p); c.set_line_width(5); rrect(c, -w / 2, -size * 1.05, w, size * 1.75, 12); c.stroke()
    text(c, s, 0, size * 0.33, size, face, True, rgb, p, "c"); c.restore()

def shaft_hole(c, shape, cx, cy, r):
    """looking down an open shaft: dark fill + receding outlines. shape 'sq' (r = half side) or 'ci' (r = radius)"""
    def outline(rr):
        if shape == "sq": c.rectangle(cx - rr, cy - rr, 2 * rr, 2 * rr)
        else: c.new_sub_path(); c.arc(cx, cy, rr, 0, 2 * math.pi)
    g = cairo.RadialGradient(cx, cy, 0, cx, cy, r * 1.4)
    g.add_color_stop_rgba(0, 0, 0, 0, 1); g.add_color_stop_rgba(1, *DARK, 1)
    outline(r); c.set_source(g); c.fill()
    for k in range(1, 5):
        outline(r * (1 - k * 0.17)); c.set_source_rgba(*DIM, 0.22 - k * 0.04); c.set_line_width(2); c.stroke()
    outline(r); c.set_source_rgba(*DIM, 0.9); c.set_line_width(4); c.stroke()

def lid_square(c, cx, cy, half, rot=0.0, flip=0.0, drop=0.0, rgb=INK, a=1.0):
    """square lid seen from above: rot in-plane (rad), flip 0..1 tips it edge-on along its local x axis
    (squashes local y), drop 0..1 shrinks it into the shaft"""
    if a <= 0: return
    sc = 1 - 0.85 * drop
    c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc * max(0.06, math.cos(flip * math.pi / 2)))
    c.rectangle(-half, -half, 2 * half, 2 * half)
    c.set_source_rgba(*NAVY, a); c.fill_preserve(); c.restore()
    c.set_source_rgba(*rgb, max(a, 0.9) * (1 - 0.5 * drop)); c.set_line_width(5); c.stroke()
    c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc * max(0.06, math.cos(flip * math.pi / 2)))
    q = half * 0.72; c.rectangle(-q, -q, 2 * q, 2 * q)
    for k in (-1, 0, 1): c.move_to(-q, k * q / 2); c.line_to(q, k * q / 2)
    c.restore(); c.set_source_rgba(*rgb, 0.4 * a * (1 - 0.8 * flip)); c.set_line_width(3); c.stroke()

def lid_round(c, cx, cy, R, tilt_ang=0.0, flip=0.0, rgb=INK, a=1.0, fill=True):
    """round lid from above; flip tips it (ellipse) with major axis along tilt_ang"""
    if a <= 0: return
    c.save(); c.translate(cx, cy); c.rotate(tilt_ang); c.scale(1, max(0.06, math.cos(flip * math.pi / 2)))
    c.arc(0, 0, R, 0, 2 * math.pi); c.restore()
    if fill: c.set_source_rgba(*NAVY, a); c.fill_preserve()
    c.set_source_rgba(*rgb, a); c.set_line_width(5); c.stroke()
    c.save(); c.translate(cx, cy); c.rotate(tilt_ang); c.scale(1, max(0.06, math.cos(flip * math.pi / 2)))
    for k in (0.72, 0.45):
        c.new_sub_path(); c.arc(0, 0, R * k, 0, 2 * math.pi)
    c.restore(); c.set_source_rgba(*rgb, 0.4 * a * (1 - 0.7 * flip)); c.set_line_width(3); c.stroke()

def reuleaux_pts(cx, cy, s, rot, n=60):
    """boundary points of a Reuleaux triangle, side s, centred at its centroid"""
    R = s / math.sqrt(3); V = [(cx + R * math.cos(rot + math.pi / 2 + k * 2 * math.pi / 3),
                                 cy - R * math.sin(rot + math.pi / 2 + k * 2 * math.pi / 3)) for k in range(3)]
    pts = []
    for k in range(3):
        o = V[k]; a1 = V[(k + 1) % 3]; a2 = V[(k + 2) % 3]
        t1 = math.atan2(a1[1] - o[1], a1[0] - o[0]); t2 = math.atan2(a2[1] - o[1], a2[0] - o[0])
        d = (t2 - t1 + math.pi) % (2 * math.pi) - math.pi
        for j in range(n + 1):
            tt = t1 + d * j / n; pts.append((o[0] + s * math.cos(tt), o[1] + s * math.sin(tt)))
    return pts, V

def poly(c, pts):
    c.new_path(); c.move_to(*pts[0])
    for p in pts[1:]: c.line_to(*p)
    c.close_path()

# ---------- captions (exact phrase timing) ----------
def chunks(key):
    res = []
    for a, b, ph in PH[key]:
        words = ph.split(); out = []; cur = []
        for w in words:
            cur.append(w)
            if len(" ".join(cur)) >= 15: out.append(cur); cur = []
        if cur:
            if out and len(" ".join(cur)) < 6: out[-1] += cur
            else: out.append(cur)
        tot = sum(len(" ".join(x)) + 2 for x in out); acc = 0
        for ch in out:
            l = len(" ".join(ch)) + 2
            res.append((LEAD + a + (b - a) * acc / tot, LEAD + a + (b - a) * (acc + l) / tot, ch)); acc += l
    # hold each chunk until the next one starts (no flicker in pauses)
    return [(s, res[i + 1][0] if i + 1 < len(res) else e + 0.4, ch) for i, (s, e, ch) in enumerate(res)]

CH = {k: chunks(k) for k in ORDER}

def caption(c, key, t):
    for a, b, ch in CH[key]:
        if a <= t < b:
            pop = 0.86 + 0.14 * ease((t - a) / 0.12)
            c.select_font_face(SG, 0, 1); size = 70 * pop; c.set_font_size(size)
            sp = c.text_extents(" ")[4]
            widths = [c.text_extents(w)[4] for w in ch]; tw = sum(widths) + sp * (len(ch) - 1)
            x = W / 2 - tw / 2; y = 1450
            c.set_source_rgba(0.02, 0.06, 0.12, 0.85); rrect(c, x - 30, y - size * 0.95, tw + 60, size * 1.35, 18); c.fill()
            for w, ww in zip(ch, widths):
                hot = w.lower().strip(".,?:!'\"") in HOT
                c.set_source_rgb(*(ORANGE if hot else INK)); c.move_to(x, y); c.show_text(w); x += ww + sp
            return

# ---------- scenes ----------
def intro(c, t, T):
    for ln, y, col, sz in (("Why are", 300, INK, 116), ("manhole covers", 430, INK, 116), ("round?", 590, ORANGE, 150)):
        text(c, ln, W / 2, y, sz, rgb=col, anchor="c")
    # left: square lid already tipping into its own hole (frame 0 = thumbnail)
    lx, rx, cy, hs = 285, 795, 930, 150
    shaft_hole(c, "sq", lx, cy, hs)
    k = seg(t, 0.2, 1.3)
    fl = 0.62 + 0.38 * k; dr = seg(t, 0.9, 2.2) * 0.8
    glow(c, lx, cy, 150, ORANGE, 0.45 + 0.3 * k)
    lid_square(c, lx, cy, hs * 1.06, -math.pi / 4, fl, dr, INK)
    c.set_dash([14, 10]); c.set_source_rgba(*ORANGE, 0.9); c.set_line_width(3)
    c.move_to(lx - hs, cy + hs); c.line_to(lx + hs, cy - hs); c.stroke(); c.set_dash([])
    # right: round lid sitting safely
    shaft_hole(c, "ci", rx, cy, hs)
    lid_round(c, rx, cy, hs * 1.08, 0, 0, CYAN)
    mark(c, lx, 1170, False); mark(c, rx, 1170, True)
    c.save(); c.translate(W / 2, 1300); c.rotate(-0.04)
    c.set_source_rgba(*NAVY, 0.9); rrect(c, -340, -46, 680, 74, 10); c.fill()
    c.set_source_rgb(*ORANGE); c.set_line_width(4); rrect(c, -340, -46, 680, 74, 10); c.stroke()
    text(c, "WHY IS IT BUILT LIKE THAT?", 0, 6, 38, MONO, True, ORANGE, 1, "c"); c.restore()

def hook(c, t, T):
    gy, sx0, sx1, sb = 880, 400, 680, 1310           # ground line, shaft walls, shaft bottom
    tb = P("h", 1, 0.42)                                # the word "blast"
    shake = (10 * math.sin(t * 70) * (1 - seg(t, tb, tb + 0.6))) if t > tb else 0
    c.save(); c.translate(shake, 0)
    # earth hatch + road
    c.set_source_rgba(*DIM, 0.12)
    c.rectangle(60, gy, sx0 - 60, sb - gy); c.rectangle(sx1, gy, W - 60 - sx1, sb - gy); c.fill()
    c.set_source_rgba(*DIM, 0.25); c.set_line_width(2)
    for x in range(60, W - 60, 36):
        if sx0 - 30 < x < sx1: continue
        c.move_to(x, gy + 20); c.line_to(x + 28, gy + 48)
    c.stroke()
    c.set_source_rgba(*INK, 1); c.set_line_width(6); c.move_to(60, gy); c.line_to(sx0 - 20, gy); c.move_to(sx1 + 20, gy); c.line_to(W - 60, gy); c.stroke()
    text(c, "STREET", 80, gy - 20, 26, MONO, True, DIM)
    # shaft
    c.set_source_rgb(*DARK); c.rectangle(sx0, gy, sx1 - sx0, sb - gy); c.fill()
    c.set_source_rgba(*INK, 0.9); c.set_line_width(5)
    c.move_to(sx0, gy); c.line_to(sx0, sb); c.move_to(sx1, gy); c.line_to(sx1, sb); c.stroke()
    # cable duct through the shaft bottom
    heat = seg(t, 0.0, tb)
    for j, yy in enumerate((1230, 1255, 1280)):
        c.set_source_rgba(*(ORANGE if j == 1 else DIM), 0.9); c.set_line_width(9)
        c.move_to(100, yy); c.line_to(W - 100, yy); c.stroke()
    fl = 0.75 + 0.25 * math.sin(t * 23) * math.sin(t * 7)
    glow(c, 540, 1255, 60 + 90 * heat * fl, ORANGE, 0.5 + 0.45 * heat)
    text(c, "BURNING CABLE INSULATION", W / 2, 1335, 26, MONO, True, ORANGE, seg(t, 0.2, 0.6), "c")
    # gas puffs rising
    for k in range(9):
        ph = (t * 0.55 + k / 9) % 1
        if t > tb + 0.3: break
        py = 1230 - ph * (1230 - gy - 30); px = 540 + 60 * math.sin(k * 2.3 + t * 2)
        c.set_source_rgba(*DIM, 0.35 * (1 - ph)); c.arc(px, py, 18 + 30 * ph, 0, 2 * math.pi); c.fill()
    # the lid
    if t < tb:
        jig = 3 * heat * math.sin(t * 40)
        c.set_source_rgb(*NAVY); c.rectangle(sx0 - 22, gy - 26 + jig, sx1 - sx0 + 44, 26); c.fill()
        c.set_source_rgb(*INK); c.set_line_width(5); c.rectangle(sx0 - 22, gy - 26 + jig, sx1 - sx0 + 44, 26); c.stroke()
    else:
        up = seg(t, tb, tb + 0.55); fall = seg(t, P("h", 2, 0.0), P("h", 3, 0.5))
        y = gy - 13 - 620 * up + 470 * fall; x = 540 + 80 * up - 60 * fall
        ang = (t - tb) * 4.2 if fall < 1 else (P("h", 3, 0.5) - tb) * 4.2
        c.save(); c.translate(x, y); c.rotate(ang)
        c.set_source_rgb(*NAVY); c.rectangle(-150, -13, 300, 26); c.fill()
        c.set_source_rgb(*INK); c.set_line_width(5); c.rectangle(-150, -13, 300, 26); c.stroke(); c.restore()
        if fall > 0 and fall < 1:
            for j in range(4):
                c.set_source_rgba(*DIM, 0.6); c.set_line_width(3); c.move_to(x - 90 + j * 60, y - 70); c.line_to(x - 90 + j * 60, y - 150); c.stroke()
        # blast flash + flames
        fb = 1 - seg(t, tb, tb + 0.9)
        glow(c, 540, gy - 20, 380 * (0.4 + fb), ORANGE, 0.9 * fb)
        for k in range(9):
            a = -math.pi / 2 + (k - 4) * 0.16; L = 300 * fb * (0.6 + 0.4 * ((k * 37) % 5) / 5)
            arrow(c, 540 + 40 * math.cos(a), gy - 20 + 40 * math.sin(a), 540 + L * math.cos(a), gy - 20 + L * math.sin(a), ORANGE, fb, 6, 0.1)
        lab = seg(t, tb + 0.3, tb + 0.7) * (1 - seg(t, P("h", 2, 0), P("h", 2, 0.4)))
        text(c, "UP TO 300 LB", 100, 520, 64, MONO, True, ORANGE, lab)
        text(c, "OF CAST IRON", 100, 575, 34, MONO, True, DIM, lab)
        q = seg(t, P("h", 3, 0.5), P("h", 3, 0.9))
        if q:
            text(c, "?", W / 2 + 230, 700, 220, SG, True, ORANGE, q, "c")
    c.restore()

def s1(c, t, T):
    cx, cy, hs = W / 2, 760, 190; L = hs * 1.08
    text(c, "TEST 01", 90, 250, 34, MONO, True, DIM, seg(t, 0, 0.3))
    text(c, "SQUARE LID", 90, 320, 64, SG, True, INK, seg(t, P("s1", 1, 0), P("s1", 1, 0.5)))
    shaft_hole(c, "sq", cx, cy, hs)
    rot = (-math.pi / 4) * seg(t, P("s1", 3, 0), P("s1", 3, 1))
    fl = seg(t, P("s1", 4, 0), P("s1", 4, 0.7))
    dr = seg(t, P("s1", 5, 0), P("s1", 5, 0.9))
    lift = 1 + 0.05 * seg(t, P("s1", 3, 0), P("s1", 3, 0.3))
    if dr < 1:
        glow(c, cx, cy, 120 + 120 * dr, ORANGE, 0.6 * dr)
        lid_square(c, cx, cy, L * lift, rot, fl, dr, INK, seg(t, 0.1, 0.6) * (1 - 0.7 * seg(t, P("s1", 2, 0), P("s1", 2, 0.2)) * (1 - seg(t, P("s1", 3, 0), P("s1", 3, 0.3)))))
    # diagonal vs side
    dg = seg(t, P("s1", 2, 0.1), P("s1", 2, 0.5)) * (1 - seg(t, P("s1", 5, 0.5), P("s1", 5, 1)) * 0.6)
    if dg:
        c.move_to(cx - hs, cy + hs); c.line_to(cx + hs, cy - hs); c.set_dash([18, 10]); reveal(c, dg, ORANGE, 1, 5); c.set_dash([])
        text(c, "DIAGONAL  1.41×", cx + 30, cy - hs - 40, 36, MONO, True, ORANGE, dg)
        c.set_source_rgba(*CYAN, dg); c.set_line_width(4)
        c.move_to(cx - hs, cy + hs + 40); c.line_to(cx + hs, cy + hs + 40); c.stroke()
        for x in (cx - hs, cx + hs): c.move_to(x, cy + hs + 28); c.line_to(x, cy + hs + 52)
        c.stroke()
        text(c, "SIDE  1×", cx, cy + hs + 90, 36, MONO, True, CYAN, dg, "c")
    if fl > 0.6 and dr < 0.3:
        text(c, "FITS!", cx - hs - 10, cy - hs - 40, 44, MONO, True, ORANGE, seg(t, P("s1", 4, 0.6), P("s1", 4, 0.9)), "r")
    if dr > 0:
        for j in range(4):
            yy = cy + 40 + ((t * 300 + j * 40) % 160)
            c.set_source_rgba(*ORANGE, 0.8 * (1 - dr * 0.5)); c.set_line_width(5); c.move_to(cx + hs + 50, yy); c.line_to(cx + hs + 50, yy + 26); c.stroke()
    stamp(c, "FAIL", cx, 1180, ORANGE, seg(t, P("s1", 5, 0.6), P("s1", 5, 1.0) + 0.15), 80, -0.12)

def s2(c, t, T):
    cx, cy, Rh = W / 2, 640, 170; Rl = Rh * 1.1
    text(c, "TEST 02", 90, 250, 34, MONO, True, DIM, seg(t, 0, 0.3))
    text(c, "ROUND LID", 90, 320, 64, SG, True, CYAN, seg(t, P("s2", 1, 0), P("s2", 1, 0.5)))
    shaft_hole(c, "ci", cx, cy, Rh)
    flipping = seg(t, P("s2", 5, 0), P("s2", 5, 0.4))
    # caliper: two parallel lines rotating round the lid, gap always the same
    cal = seg(t, P("s2", 2, 0), P("s2", 2, 0.25)) * (1 - seg(t, P("s2", 3, 0.6), P("s2", 4, 0)))
    if not flipping:
        lid_round(c, cx, cy, Rl, 0, 0, CYAN, seg(t, 0.1, 0.5))
    if cal:
        th = (t - P("s2", 2, 0)) * 1.6
        ux, uy = math.cos(th), math.sin(th); px, py = -uy, ux
        for s in (-1, 1):
            bx, by = cx + s * Rl * ux, cy + s * Rl * uy
            c.set_source_rgba(*ORANGE, cal); c.set_line_width(5)
            c.move_to(bx - 230 * px, by - 230 * py); c.line_to(bx + 230 * px, by + 230 * py); c.stroke()
        arrow(c, cx, cy, cx + Rl * ux, cy + Rl * uy, ORANGE, cal, 3, 14); arrow(c, cx, cy, cx - Rl * ux, cy - Rl * uy, ORANGE, cal, 3, 14)
        text(c, "WIDTH = SAME", W / 2, 920, 40, MONO, True, ORANGE, cal, "c")
    # section view: the lip
    lp = seg(t, P("s2", 3, 0), P("s2", 3, 0.5)) * (1 - seg(t, P("s2", 5, 0), P("s2", 5, 0.3)))
    if lp:
        gy, x0, x1 = 1040, 360, 720
        c.set_source_rgba(*DIM, 0.12 * lp); c.rectangle(90, gy, x0 - 90, 260); c.rectangle(x1, gy, W - 90 - x1, 260); c.fill()
        c.set_source_rgba(*INK, lp); c.set_line_width(5)
        c.move_to(90, gy); c.line_to(x0 - 30, gy); c.line_to(x0 - 30, gy + 26); c.line_to(x0, gy + 26); c.line_to(x0, gy + 260)
        c.move_to(W - 90, gy); c.line_to(x1 + 30, gy); c.line_to(x1 + 30, gy + 26); c.line_to(x1, gy + 26); c.line_to(x1, gy + 260); c.stroke()
        c.set_source_rgba(*CYAN, lp); c.rectangle(x0 - 26, gy, x1 - x0 + 52, 24); c.fill()
        ll = seg(t, P("s2", 3, 0.5), P("s2", 3, 0.9)) * lp
        for x in (x0 - 15, x1 + 15):
            glow(c, x, gy + 26, 40, ORANGE, 0.8 * ll)
        text(c, "LIP", x0 - 30, gy + 110, 34, MONO, True, ORANGE, ll, "r")
        sm = seg(t, P("s2", 4, 0), P("s2", 4, 0.5)) * lp
        text(c, "HOLE SLIGHTLY SMALLER THAN LID", W / 2, gy - 70, 30, MONO, True, DIM, sm, "c")
        text(c, "SECTION", 100, gy - 20, 24, MONO, False, DIM, lp)
    # flip test: however it tips, the lid is wider than the hole
    if flipping:
        k = (t - P("s2", 5, 0)) * 1.3
        ang = k * 1.9; fl = 0.6 + 0.35 * math.sin(k * 3.1)
        lid_round(c, cx, cy, Rl, ang, fl, CYAN, 1, fill=False)
        for s in (-1, 1):
            ex, ey = cx + s * Rl * math.cos(ang), cy + s * Rl * math.sin(ang)
            glow(c, ex, ey, 45, ORANGE, 0.9); c.set_source_rgb(*ORANGE); c.arc(ex, ey, 9, 0, 2 * math.pi); c.fill()
        text(c, "STUCK ON THE RIM", W / 2, 920, 40, MONO, True, ORANGE, flipping, "c")
    stamp(c, "PASS", cx, 1160, CYAN, seg(t, P("s2", 6, 0.3), P("s2", 6, 0.9)), 80, -0.12)

def s3(c, t, T):
    hdr = seg(t, 0, 0.4)
    text(c, "BONUS", 90, 250, 34, MONO, True, DIM, hdr)
    text(c, "3 MORE REASONS", 90, 320, 64, SG, True, INK, hdr)
    beats = [(P("s3", 0, 0.35), P("s3", 3, 0)), (P("s3", 3, 0), P("s3", 4, 0)), (P("s3", 4, 0), T + 1)]
    for i, (a, b) in enumerate(beats):  # progress pips
        on = t >= a
        c.set_source_rgba(*(ORANGE if a <= t < b else DIM), 1 if on else 0.35)
        c.new_path(); c.arc(800 + i * 60, 300, 16, 0, 2 * math.pi); c.fill() if on else (c.set_line_width(3), c.stroke())
    # 1: roll it
    a, b = beats[0]; v = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.2, b))
    if v:
        gy = 1000; R = 170; x = 250 + 580 * seg(t, a, b - 0.2)
        c.set_source_rgba(*INK, v); c.set_line_width(5); c.move_to(70, gy); c.line_to(W - 70, gy); c.stroke()
        ang = (x - 250) / R
        c.set_source_rgba(*NAVY, v); c.arc(x, gy - R, R, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(*CYAN, v); c.set_line_width(6); c.arc(x, gy - R, R, 0, 2 * math.pi); c.stroke()
        for k in range(8):
            q = ang + k * math.pi / 4
            c.set_source_rgba(*CYAN, 0.6 * v); c.set_line_width(4)
            c.move_to(x + 40 * math.cos(q), gy - R + 40 * math.sin(q)); c.line_to(x + (R - 20) * math.cos(q), gy - R + (R - 20) * math.sin(q)); c.stroke()
        for j in range(3):
            c.set_source_rgba(*DIM, 0.6 * v); c.set_line_width(4); c.move_to(x - R - 30 - j * 40, gy - 60 - j * 70); c.line_to(x - R - 110 - j * 40, gy - 60 - j * 70); c.stroke()
        text(c, "ROLL IT · DON'T LIFT IT", W / 2, 1120, 40, MONO, True, CYAN, v, "c")
    # 2: no corners to line up
    a, b = beats[1]; v = seg(t, a, a + 0.3) * (1 - seg(t, b - 0.2, b))
    if v:
        for cx, shp in ((290, "sq"), (790, "ci")):
            cy = 780; shaft_hole(c, shp, cx, cy, 130)
            k = (t - a) * 2.2; drop = seg((k % 1.6), 0, 0.8)
            ang = k * 2.4
            if shp == "sq":
                lid_square(c, cx, cy - 160 * (1 - drop), 140, 0.45 * math.sin(k * 2.0), 0, 0, INK, v)
                if drop > 0.7:
                    glow(c, cx - 130, cy - 130, 50, ORANGE, 0.8 * v); glow(c, cx + 130, cy + 130, 50, ORANGE, 0.8 * v)
                text(c, "MUST LINE UP", cx, 1000, 32, MONO, True, ORANGE, v, "c")
            else:
                c.save(); c.translate(cx, cy - 160 * (1 - drop)); c.rotate(ang); c.translate(-cx, -(cy - 160 * (1 - drop)))
                lid_round(c, cx, cy - 160 * (1 - drop), 142, 0, 0, CYAN, v); c.restore()
                text(c, "ANY ANGLE", cx, 1000, 32, MONO, True, CYAN, v, "c")
        mark(c, 290, 1100, False, v, 0.8); mark(c, 790, 1100, True, v, 0.8)
    # 3: round shaft vs earth pressure
    a, b = beats[2]; v = seg(t, a, a + 0.3)
    if v:
        cx, cy, R = W / 2, 790, 180
        c.set_source_rgba(*DIM, 0.12 * v); c.arc(cx, cy, R + 170, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(*DARK, v); c.arc(cx, cy, R, 0, 2 * math.pi); c.fill()
        c.set_source_rgba(*CYAN, v); c.set_line_width(14); c.arc(cx, cy, R, 0, 2 * math.pi); c.stroke()
        pu = 0.5 + 0.5 * math.sin(t * 5)
        for k in range(12):
            q = k * math.pi / 6; r1 = R + 150 - 18 * pu; r2 = R + 30
            arrow(c, cx + r1 * math.cos(q), cy + r1 * math.sin(q), cx + r2 * math.cos(q), cy + r2 * math.sin(q), ORANGE, v, 5, 18)
        text(c, "EARTH", cx + R + 110, cy - R - 120, 30, MONO, True, DIM, v, "c")
        text(c, "PRESSURE SPREAD EVENLY", W / 2, 1120, 38, MONO, True, CYAN, seg(t, a + 1.2, a + 1.6), "c")
        text(c, "THE SHAFT · FROM ABOVE", W / 2, 410, 26, MONO, False, DIM, v, "c")

def s4(c, t, T):
    tw = seg(t, 0.0, 0.35) * (1 - seg(t, P("s4", 1, 0), P("s4", 1, 0.3)))
    if tw:
        text(c, "PLOT", W / 2, 640, 130, SG, True, INK, tw, "c")
        text(c, "TWIST", W / 2, 800, 190, SG, True, ORANGE, tw, "c")
    cx, cy, s = W / 2, 760, 380
    ci = seg(t, P("s4", 1, 0.1), P("s4", 1, 0.4)) * (1 - seg(t, P("s4", 2, 0), P("s4", 2, 0.3)))
    if ci:
        c.arc(cx, cy, s / 2, 0, 2 * math.pi); reveal(c, ci, CYAN, ci, 6)
        text(c, "ONLY THIS?", W / 2, cy + s / 2 + 90, 44, MONO, True, DIM, ci, "c")
    bld = seg(t, P("s4", 2, 0), P("s4", 2, 0.45))
    if bld:
        roll = t - P("s4", 2, 0.45) if t > P("s4", 2, 0.45) else 0
        rot = roll * 0.9
        pts, V = reuleaux_pts(0, 0, s, rot)
        ys = [p[1] for p in pts]; top, bot = min(ys), max(ys)
        ox = cx - (sum(p[0] for p in V) / 3) * 0; oy = 0
        # keep it between two fixed lines at y = y1 and y1 + s
        y1 = cy - s / 2; dy = y1 - top
        P2 = [(p[0] + cx, p[1] + dy) for p in pts]
        poly(c, P2)
        if bld >= 1:
            c.set_source_rgba(*NAVY, 1); c.fill_preserve()
        reveal(c, bld, ORANGE, 1, 6)
        if bld < 1:  # compass construction marks
            for vx, vy in V:
                c.set_source_rgba(*DIM, 0.8); c.arc(vx + cx, vy + dy, 8, 0, 2 * math.pi); c.fill()
        cal = seg(t, P("s4", 2, 0.45), P("s4", 2, 0.7))
        if cal:
            for yy in (y1, y1 + s):
                c.set_source_rgba(*CYAN, cal); c.set_line_width(5); c.move_to(110, yy); c.line_to(W - 110, yy); c.stroke()
            # contact points
            for yy, sel in ((y1, min), (y1 + s, max)):
                p = sel(P2, key=lambda q: q[1]); glow(c, p[0], p[1], 40, CYAN, 0.9 * cal)
            x = 150; arrow(c, x, cy, x, y1 + 6, CYAN, cal, 4, 16); arrow(c, x, cy, x, y1 + s - 6, CYAN, cal, 4, 16)
            text(c, "SAME WIDTH", W - 120, y1 - 26, 36, MONO, True, CYAN, cal, "r")
    nm = seg(t, P("s4", 4, 0.2), P("s4", 4, 0.7))
    stamp(c, "REULEAUX TRIANGLE", W / 2, 1240, ORANGE, nm, 50, -0.06)

def s5(c, t, T):
    xs = (200, 540, 880); cy = 760; R = 120
    labels = (("FALLS IN", False), ("CAN'T FALL", True), ("CAN'T FALL", True))
    for i, x in enumerate(xs):
        v = seg(t, 0.1 + i * 0.25, 0.5 + i * 0.25)
        hl = seg(t, P("s5", 1, 0), P("s5", 1, 0.4))
        dimf = 1 - 0.6 * hl if i != 1 else 1
        col = INK if i == 0 else CYAN
        c.new_path()
        if i == 0: c.rectangle(x - R * 0.88, cy - R * 0.88, 2 * R * 0.88, 2 * R * 0.88)
        elif i == 1: c.arc(x, cy, R, 0, 2 * math.pi)
        else: poly(c, reuleaux_pts(x, cy + 8, R * 1.95, 0)[0])
        c.set_source_rgba(*NAVY, v); c.fill_preserve(); c.set_source_rgba(*col, v * dimf); c.set_line_width(6); c.stroke()
        mark(c, x, cy + 210, labels[i][1], v * dimf, 0.75)
        text(c, labels[i][0], x, cy + 300, 28, MONO, True, CYAN if labels[i][1] else ORANGE, v * dimf, "c")
    hl = seg(t, P("s5", 1, 0), P("s5", 1, 0.4))
    if hl:
        c.set_source_rgba(*ORANGE, hl); c.set_line_width(5); rrect(c, 540 - 170, cy - 180, 340, 540, 24); c.stroke()
        text(c, "EASIER TO MAKE", W / 2, 420, 54, SG, True, INK, seg(t, P("s5", 1, 0.3), P("s5", 1, 0.7)), "c")
        text(c, "EASY TO ROLL", W / 2, 490, 54, SG, True, INK, seg(t, P("s5", 2, 0.2), P("s5", 2, 0.6)), "c")
    text(c, "WHY NOT TRIANGLES?", W / 2, 420, 50, SG, True, ORANGE, seg(t, 0.1, 0.4) * (1 - hl), "c")

def s6(c, t, T):
    fade = seg(t, 0, 0.4); z = 1.25 - 0.25 * seg(t, 0, T)
    c.save(); c.translate(W / 2, 760); c.scale(z, z)
    # paving slabs, top view
    c.set_source_rgba(*DIM, 0.25 * fade); c.set_line_width(2)
    for k in range(-3, 4):
        c.move_to(k * 160, -420); c.line_to(k * 160, 420); c.move_to(-480, k * 140); c.line_to(480, k * 140)
    c.stroke()
    c.set_source_rgba(*NAVY, fade); c.arc(0, 0, 230, 0, 2 * math.pi); c.fill()
    lid_round(c, 0, 0, 220, 0, 0, CYAN, fade)
    for k in range(16):
        q = k * math.pi / 8
        c.set_source_rgba(*CYAN, 0.35 * fade); c.set_line_width(3); c.move_to(100 * math.cos(q), 100 * math.sin(q)); c.line_to(158 * math.cos(q), 158 * math.sin(q)); c.stroke()
    c.restore()
    st = seg(t, P("s6", 1, 0.45), P("s6", 1, 0.85))
    stamp(c, "BUILT LIKE THAT", W / 2, 1210, ORANGE, st, 62, -0.08, SG)

def s7(c, t, T):
    fade = seg(t, 0, .4)
    c.save(); c.translate(W / 2, 300); c.rotate(-0.06)
    c.set_source_rgba(*ORANGE, fade); c.set_line_width(4); rrect(c, -260, -48, 520, 84, 10); c.stroke()
    text(c, "BUILT LIKE THAT", 0, 12, 50, SG, True, ORANGE, fade, "c"); c.restore()
    xs = (220, 540, 860); cy = 620; R = 100
    for i, x in enumerate(xs):
        v = seg(t, P("s7", min(i, 1), 0.0 if i < 2 else 0.6) - 0.05, P("s7", min(i, 1), 0.0 if i < 2 else 0.6) + 0.3)
        bob = 8 * math.sin(t * 3 + i)
        c.new_path()
        if i == 0: c.rectangle(x - R * 0.85, cy - R * 0.85 + bob, 2 * R * 0.85, 2 * R * 0.85)
        elif i == 1: c.arc(x, cy + bob, R, 0, 2 * math.pi)
        else: poly(c, reuleaux_pts(x, cy + 8 + bob, R * 1.95, 0)[0])
        c.set_source_rgba(*(INK, CYAN, ORANGE)[i], v); c.set_line_width(6); c.stroke()
    text(c, "?", W / 2, 1020 + 10 * math.sin(t * 3), 300, SG, True, ORANGE, seg(t, P("s7", 2, 0), P("s7", 2, 0.5)), "c")
    cm = seg(t, P("s7", 3, 0), P("s7", 3, 0.4))
    if cm:
        bx, by = W / 2 - 180, 1100
        c.set_source_rgba(*INK, cm); c.set_line_width(4); rrect(c, bx, by, 64, 48, 10); c.stroke()
        c.move_to(bx + 14, by + 48); c.line_to(bx + 10, by + 64); c.line_to(bx + 30, by + 48); c.stroke()
        text(c, "COMMENT BELOW", bx + 90, by + 38, 40, MONO, True, INK, cm)
    nx = seg(t, LEAD + DUR["s7"] + 0.3, LEAD + DUR["s7"] + 0.7)
    if nx:
        text(c, "NEXT:", W / 2, 1250, 34, MONO, True, DIM, nx, "c")
        text(c, "THE BRIDGE THAT TWISTED ITSELF APART", W / 2, 1300, 34, MONO, True, ORANGE, nx, "c")

SCENES = {"i": intro, "h": hook, "s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5, "s6": s6, "s7": s7}
BG = make_bg()

# ---------- camera, impacts, sources (engine v3, owner feedback 2026-12-15: more animation, more shock) ----------
# KICKS: (scene key, scene time or ("ph", phrase index, fraction), strength 0..1) -> punch-zoom + shake + flash.
# Put one on EVERY failure/impact beat. Every scene also gets a slow push-in and drift so nothing is ever static.
KICKS = [("h", ("ph", 1, 0.42), 1.0), ("s1", ("ph", 5, 0.95), 0.7), ("s1", ("ph", 5, 0.6), 0.4), ("s2", ("ph", 6, 0.3), 0.35)]
# SRC: on-screen source tag at the bottom while a fact is spoken: (scene key, phrase index, "SOURCE: ...").
# Short publisher names only; full links go in the YouTube description. Shown from that phrase to the next tag/scene end.
SRC = [("h", 1, "SOURCES: HowStuffWorks · THE CITY (NYC)"), ("s1", 2, "SOURCES: Live Science · Mental Floss"),
       ("s2", 3, "SOURCES: Mental Floss · Science News"), ("s3", 1, "SOURCES: Wikipedia · Mental Floss"),
       ("s4", 2, "SOURCES: Science News · Wikipedia"), ("s5", 1, "SOURCES: Live Science · Mental Floss")]

def _kt(key, at): return P(key, at[1], at[2]) if isinstance(at, tuple) else at

def camera(key, t, T):
    sc = 1.0 + 0.05 * clamp(t / max(T, 0.1))                      # slow push-in
    dx = 10 * math.sin(t * 0.7 + len(key)); dy = 8 * math.sin(t * 0.55 + 1.3 * len(key))
    rot = 0.004 * math.sin(t * 0.5 + len(key)); flash = 0.0
    for k, at, st in KICKS:
        if k != key: continue
        u = t - _kt(k, at)
        if 0 <= u < 0.9:
            d = math.exp(-u * 6)
            sc += 0.09 * st * d; dx += 26 * st * d * math.sin(u * 75); dy += 22 * st * d * math.cos(u * 61)
            rot += 0.02 * st * d * math.sin(u * 50); flash = max(flash, 0.55 * st * math.exp(-u * 14))
    return sc, dx, dy, rot, flash

def burst(c, x, y, t, t0, n=22, spread=420, rgb=ORANGE, seed=1):
    """debris/sparks flying out from (x, y) starting at t0, with gravity"""
    u = t - t0
    if u < 0 or u > 1.6: return
    for i in range(n):
        a = (i * 2.399 + seed) % (2 * math.pi); v = spread * (0.45 + 0.55 * ((i * 7 + seed) % 11) / 10)
        px = x + math.cos(a) * v * u; py = y + math.sin(a) * v * u * 0.8 + 600 * u * u
        sz = 5 + (i % 4) * 3; al = clamp(1 - u / 1.6)
        c.save(); c.translate(px, py); c.rotate(u * (5 + i % 5)); c.set_source_rgba(*rgb, al)
        c.rectangle(-sz / 2, -sz / 2, sz, sz); c.fill(); c.restore()

def source_tag(c, key, t):
    tags = [(i, s) for k, i, s in SRC if k == key]
    for j, (i, s) in enumerate(tags):
        a = P(key, i, 0); b = P(key, tags[j + 1][0], 0) if j + 1 < len(tags) else SCENE_T[key]
        if a <= t < b:
            al = seg(t, a, a + 0.25) * (1 - seg(t, b - 0.25, b))
            c.select_font_face(MONO, 0, 1); c.set_font_size(28); w = c.text_extents(s)[4]
            x, y = 72, 1530  # bottom-left, above the Shorts title/description overlay
            c.set_source_rgba(0.02, 0.06, 0.12, 0.8 * al); rrect(c, x - 14, y - 33, w + 28, 46, 8); c.fill()
            c.set_source_rgba(*DIM, al); c.move_to(x, y); c.show_text(s)

def frame(key, t):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    c.set_source_rgb(*NAVY); c.paint()
    sc, dx, dy, rot, flash = camera(key, t, SCENE_T[key])
    c.save(); c.translate(W / 2 + dx, H / 2 + dy); c.rotate(rot); c.scale(sc, sc); c.translate(-W / 2, -H / 2)
    c.set_source_surface(BG); c.paint()
    SCENES[key](c, t, SCENE_T[key])
    c.restore()
    if flash > 0: c.set_source_rgba(1, 0.85, 0.7, flash); c.paint()
    caption(c, key, t)
    source_tag(c, key, t)
    return s

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/stills", exist_ok=True)
        picks = sys.argv[2:] or ["i:0", "i:1.4", "h:1.5", "h:3.6", "h:4.6", "h:8.8", "s1:3.5", "s1:7.6", "s1:9.6", "s2:3", "s2:5.5", "s2:9.5",
                                 "s3:2.5", "s3:5.3", "s3:8", "s4:0.6", "s4:2.5", "s4:6", "s4:9.4", "s5:1", "s5:4.5", "s6:4", "s7:3", "s7:6"]
        for pk in picks:
            k, tt = pk.split(":"); tt = min(float(tt), SCENE_T[k] - .05)
            frame(k, tt).write_to_png(f"{HERE}/stills/{k}_{tt:05.2f}.png")
        print({k: round(v, 2) for k, v in SCENE_T.items()}, round(sum(SCENE_T.values()), 2))
    else:
        os.makedirs(f"{HERE}/scenes", exist_ok=True)
        keys = sys.argv[2:] or ORDER
        for k in keys:
            n = int(round(SCENE_T[k] * FPS)); tmp = f"{HERE}/scenes/{k}.tmp.mp4"
            p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
                                  "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                                  "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
            for i in range(n):
                f = frame(k, i / FPS); f.flush(); p.stdin.write(bytes(f.get_data()))
            p.stdin.close()
            if p.wait() == 0: os.replace(tmp, f"{HERE}/scenes/{k}.mp4")
            print(k, n, "frames", flush=True)
