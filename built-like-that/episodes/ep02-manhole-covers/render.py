"""Built Like That - Ep 2 (v2, owner feedback): Why are manhole covers round?  Blueprint style, 1080x1920 @30.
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
ORDER = ["h", "s1", "s2", "s3", "s4", "s5", "s6", "s7"]
EXTRA = {"h": 0.5, "s2": 0.3, "s7": 1.8}
SCENE_T = {k: LEAD + DUR[k] + TAIL + EXTRA.get(k, 0) for k in ORDER}
HOT = {"round", "square", "300", "drops", "hole", "diagonal", "41%", "fly", "blast", "crashing", "circle", "same", "never",
       "lip", "roll", "twist", "reuleaux", "reason", "comments", "triangle", "corners", "earth", "crash", "stops", "bonus"}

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

# ---------- scenes (ep02 v2: crash first, then "THAT's why") ----------
def lid3d(c, cx, cy, L, tilt, spin=0.0, rgb=INK, a=1.0, shape="sq", thick=18, roll=0.0):
    """pseudo-3D lid: square (or round) plate of side L tilted by `tilt` rad about the screen x axis, seen from slightly
    above. tilt 0 = lying flat, pi/2 = standing on edge."""
    def proj(x, z):
        x2 = x * math.cos(spin) - z * math.sin(spin); z2 = x * math.sin(spin) + z * math.cos(spin)
        yv = z2 * math.sin(tilt); zd = z2 * math.cos(tilt)
        px, py = x2 + zd * 0.25, -yv - zd * 0.34
        return cx + px * math.cos(roll) - py * math.sin(roll), cy + px * math.sin(roll) + py * math.cos(roll)
    if shape == "sq":
        pts = [proj(-L / 2, -L / 2), proj(L / 2, -L / 2), proj(L / 2, L / 2), proj(-L / 2, L / 2)]
    else:
        pts = [proj(L / 2 * math.cos(q), L / 2 * math.sin(q)) for q in [k * math.pi / 24 for k in range(48)]]
    for off, col, al in ((thick, DIM, 0.6), (0, rgb, 1.0)):
        poly(c, [(x, y + off) for x, y in pts]); c.set_source_rgba(*NAVY, a); c.fill_preserve()
        c.set_source_rgba(*col, a * al); c.set_line_width(5); c.stroke()
    if shape == "sq":  # tread lines
        for k in (-1, 0, 1):
            p1 = proj(-L * 0.36, k * L / 6); p2 = proj(L * 0.36, k * L / 6)
            c.move_to(*p1); c.line_to(*p2)
        c.set_source_rgba(*rgb, 0.35 * a); c.set_line_width(3); c.stroke()

def opening3d(c, cx, cy, L, shape="sq"):
    if shape == "sq":
        pts = [(cx - L / 2 - L * 0.125, cy - L * 0.17), (cx + L / 2 - L * 0.125, cy - L * 0.17),
               (cx + L / 2 + L * 0.125, cy + L * 0.17), (cx - L / 2 + L * 0.125, cy + L * 0.17)]
    else:
        pts = [(cx + L / 2 * math.cos(q) + 0.25 * L / 2 * math.sin(q), cy + 0.34 * L / 2 * math.sin(q)) for q in [k * math.pi / 24 for k in range(48)]]
    poly(c, pts); c.set_source_rgb(0, 0, 0); c.fill_preserve(); c.set_source_rgba(*INK, 1); c.set_line_width(5); c.stroke()

def h(c, t, T):
    # title, visible at frame 0
    text(c, "Why are manhole", W / 2, 250, 96, rgb=INK, anchor="c")
    text(c, "covers round?", W / 2, 370, 120, rgb=ORANGE, anchor="c")
    gy, x0, x1, bot = 760, 360, 720, 1330
    # earth + cut-away shaft
    c.set_source_rgba(*DIM, 0.12); c.rectangle(70, gy, x0 - 70, bot - gy); c.rectangle(x1, gy, W - 70 - x1, bot - gy); c.fill()
    c.set_source_rgba(*DIM, 0.25); c.set_line_width(2)
    for y in range(gy + 30, bot, 40):
        c.move_to(90, y); c.line_to(120, y + 22); c.move_to(W - 130, y); c.line_to(W - 100, y + 22)
    c.stroke()
    c.set_source_rgb(*DARK); c.rectangle(x0, gy, x1 - x0, bot - gy); c.fill()
    c.set_source_rgba(*INK, 1); c.set_line_width(6)
    c.move_to(70, gy); c.line_to(x0, gy); c.line_to(x0, bot); c.line_to(x1, bot); c.line_to(x1, gy); c.line_to(W - 70, gy); c.stroke()
    for k in range(1, 9):  # depth rungs
        y = gy + k * 62; c.set_source_rgba(*DIM, 0.3); c.set_line_width(3); c.move_to(x0 + 20, y); c.line_to(x0 + 70, y); c.stroke()
    text(c, "SHAFT", x1 + 24, gy + 300, 26, MONO, True, DIM, 1)
    # the lid: crashes once by 1.5 s (shock), rewinds, then the narrated replay crashes again
    tt = P("h", 3, 0); tf = P("h", 4, 0.1); hit = P("h", 4, 0.78)
    hitA = 1.45; rw0 = P("h", 1, 0); rw1 = rw0 + 0.45
    if t < hitA:
        turn = seg(t, 0.15, 0.6); fall = clamp((t - 0.6) / (hitA - 0.6)) ** 2; crashed = False
    elif t < rw0:
        crashed = True; u = t - hitA
    elif t < rw1:  # rewind: lid flies back up to the rim
        r = seg(t, rw0, rw1); turn = 1 - r; fall = 1 - r; crashed = False
    else:
        turn = seg(t, tt, P("h", 3, 1.0)); fall = clamp((t - tf) / (hit - tf)) ** 2; crashed = t >= hit; u = t - hit
    if not crashed:
        wob = 0.18 * math.sin(t * 9) * (1 - turn)
        tilt = 0.35 + wob + 1.15 * turn
        y = gy - 30 + (bot - 200 - (gy - 30)) * fall; x = W / 2 + 70 * (1 - turn)
        glow(c, x, gy, 120 + 30 * math.sin(t * 8), ORANGE, 0.45)
        lid3d(c, x, y, 330, tilt, 0.25 * turn, roll=(-0.42 + 0.06 * math.sin(t * 9)) * (1 - turn))
        if fall > 0.05 and not (rw0 <= t < rw1):
            for j in range(5):
                c.set_source_rgba(*ORANGE, 0.7); c.set_line_width(4)
                c.move_to(x - 120 + j * 60, y - 190); c.line_to(x - 120 + j * 60, y - 190 - 160 * fall); c.stroke()
    else:
        c.save(); c.translate(W / 2, bot - 14); c.rotate(0.12)
        c.set_source_rgb(*NAVY); c.rectangle(-170, -14, 340, 24); c.fill()
        c.set_source_rgb(*INK); c.set_line_width(5); c.rectangle(-170, -14, 340, 24); c.stroke(); c.restore()
        glow(c, W / 2, bot - 20, 260 * (1 - seg(u, 0, 1.2)) + 1, ORANGE, 0.9 * (1 - seg(u, 0, 1.2)))
        for k in range(7):  # dust clouds
            q = k / 6 * math.pi; r = 60 + 150 * seg(u, 0, 1.0)
            c.set_source_rgba(*DIM, 0.2 * (1 - seg(u, 0.3, 1.4))); c.arc(W / 2 + r * math.cos(q) * 0.9, bot - 30 - r * math.sin(q) * 0.5, 40, 0, 2 * math.pi); c.fill()
        stamp(c, "CRASH!", W / 2, 1060, ORANGE, seg(u, 0, 0.2), 96, -0.1, SG)
    if rw0 <= t < hit:
        text(c, "◀◀ REPLAY" if t < rw1 else "REPLAY", W - 90, 570, 36, MONO, True, CYAN, 0.6 + 0.4 * math.sin(t * 6), "r")
    burst(c, W / 2, bot - 20, t, hitA, n=30, spread=520)
    burst(c, W / 2, bot - 20, t, hit, n=30, spread=520)
    lb = seg(t, P("h", 2, 0), P("h", 2, 0.4))
    if lb:
        stamp(c, "300 LB IRON", 250, 560, ORANGE, lb, 40, -0.08)
    if t < 0.6 or (rw1 <= t < tt):  # danger arrows on the teetering lid
        al = 0.5 + 0.5 * math.sin(t * 10)
        arrow(c, 860, 600, 760, 690, ORANGE, al, 6, 22); text(c, "!", 890, 600, 90, SG, True, ORANGE, al, "c")

def s1(c, t, T):
    cx, cy, hs = W / 2, 780, 190; L = hs * 1.08
    stamp(c, "WAIT, HOW?", W / 2, 300, ORANGE, seg(t, 0.0, 0.25), 70, -0.06, SG)
    shaft_hole(c, "sq", cx, cy, hs)
    rot = (-math.pi / 4) * seg(t, P("s1", 3, 0), P("s1", 3, 0.6))
    fl = seg(t, P("s1", 3, 0.5), P("s1", 4, 0.3))
    dr = seg(t, P("s1", 4, 0.4), P("s1", 4, 0.95))
    dg = seg(t, P("s1", 2, 0.1), P("s1", 2, 0.4))
    see = 1 - 0.65 * dg * (1 - seg(t, P("s1", 3, 0), P("s1", 3, 0.2)))
    if dr < 1:
        glow(c, cx, cy, 120 + 160 * dr, ORANGE, 0.7 * dr)
        lid_square(c, cx, cy + 30 * math.sin(t * 6) * (1 - seg(t, 0, 0.8)) * 0, L * (1 + 0.06 * fl), rot, fl, dr, INK, seg(t, 0, 0.3) * see)
    if dg:
        c.move_to(cx - hs, cy + hs); c.line_to(cx + hs, cy - hs); c.set_dash([18, 10], -t * 40); reveal(c, dg, ORANGE, 1, 6); c.set_dash([])
        text(c, "DIAGONAL 1.41×", cx + hs, cy - hs - 36, 44, MONO, True, ORANGE, dg, "r")
        c.set_source_rgba(*CYAN, dg); c.set_line_width(5)
        c.move_to(cx - hs, cy + hs + 44); c.line_to(cx + hs, cy + hs + 44); c.stroke()
        text(c, "SIDE 1×", cx, cy + hs + 100, 44, MONO, True, CYAN, dg, "c")
        # the side length swung onto the diagonal: shows it fits
        sw = seg(t, P("s1", 2, 0.55), P("s1", 2, 0.95)) * (1 - seg(t, P("s1", 3, 0), P("s1", 3, 0.3)))
        if sw:
            q = -math.pi / 4 * sw; ln = 2 * hs * 1.08
            c.set_source_rgba(*CYAN, sw); c.set_line_width(8); c.set_line_cap(cairo.LINE_CAP_ROUND)
            c.move_to(cx - ln / 2 * math.cos(q), cy - ln / 2 * math.sin(q)); c.line_to(cx + ln / 2 * math.cos(q), cy + ln / 2 * math.sin(q)); c.stroke()
            c.set_line_cap(cairo.LINE_CAP_BUTT)
    if fl > 0.6 and dr < 0.4:
        text(c, "IT FITS!", cx, cy - hs - 110, 70, SG, True, ORANGE, seg(t, P("s1", 4, 0.0), P("s1", 4, 0.3)), "c")
    burst(c, cx, cy, t, P("s1", 4, 0.95), n=18, spread=300, rgb=DIM)

def s2(c, t, T):
    gy, sx0, sx1, sb = 880, 400, 680, 1310
    tb = P("s2", 0, 0.55)
    c.set_source_rgba(*DIM, 0.12); c.rectangle(60, gy, sx0 - 60, sb - gy); c.rectangle(sx1, gy, W - 60 - sx1, sb - gy); c.fill()
    c.set_source_rgba(*INK, 1); c.set_line_width(6); c.move_to(60, gy); c.line_to(sx0 - 20, gy); c.move_to(sx1 + 20, gy); c.line_to(W - 60, gy); c.stroke()
    text(c, "CITY STREET", 80, gy - 20, 26, MONO, True, DIM)
    c.set_source_rgb(*DARK); c.rectangle(sx0, gy, sx1 - sx0, sb - gy); c.fill()
    c.set_source_rgba(*INK, 0.9); c.set_line_width(5)
    c.move_to(sx0, gy); c.line_to(sx0, sb); c.move_to(sx1, gy); c.line_to(sx1, sb); c.stroke()
    for j, yy in enumerate((1230, 1255, 1280)):
        c.set_source_rgba(*(ORANGE if j == 1 else DIM), 0.9); c.set_line_width(9); c.move_to(100, yy); c.line_to(W - 100, yy); c.stroke()
    fl = 0.75 + 0.25 * math.sin(t * 23) * math.sin(t * 7)
    glow(c, 540, 1255, 110 * fl, ORANGE, 0.85)
    text(c, "BURNING CABLES", W / 2, 1335, 28, MONO, True, ORANGE, seg(t, P("s2", 2, 0), P("s2", 2, 0.2)), "c")
    for k in range(9):
        ph = (t * 0.9 + k / 9) % 1
        py = 1230 - ph * (1230 - gy - 30); px = 540 + 60 * math.sin(k * 2.3 + t * 2)
        c.set_source_rgba(*DIM, 0.35 * (1 - ph)); c.arc(px, py, 18 + 30 * ph, 0, 2 * math.pi); c.fill()
    if t < tb:
        jig = 8 * seg(t, 0, tb) * math.sin(t * 50)
        c.set_source_rgb(*NAVY); c.rectangle(sx0 - 22, gy - 26 + jig, sx1 - sx0 + 44, 26); c.fill()
        c.set_source_rgb(*INK); c.set_line_width(5); c.rectangle(sx0 - 22, gy - 26 + jig, sx1 - sx0 + 44, 26); c.stroke()
    else:
        up = seg(t, tb, tb + 0.5); fall = clamp((t - P("s2", 3, 0.2)) / (T - P("s2", 3, 0.2))) ** 1.6
        y = gy - 13 - 640 * up + 560 * fall; x = 540 + 90 * up - 90 * fall
        ang = (t - tb) * 5.0
        c.save(); c.translate(x, y); c.rotate(ang)
        c.set_source_rgb(*NAVY); c.rectangle(-150, -13, 300, 26); c.fill()
        c.set_source_rgb(*INK); c.set_line_width(5); c.rectangle(-150, -13, 300, 26); c.stroke(); c.restore()
        if fall > 0:
            for j in range(4):
                c.set_source_rgba(*DIM, 0.6); c.set_line_width(3); c.move_to(x - 90 + j * 60, y - 70); c.line_to(x - 90 + j * 60, y - 70 - 200 * fall); c.stroke()
        fb = 1 - seg(t, tb, tb + 1.0)
        glow(c, 540, gy - 20, 420 * (0.4 + fb), ORANGE, 0.95 * fb)
        for k in range(11):
            a = -math.pi / 2 + (k - 5) * 0.15; L = 340 * fb * (0.6 + 0.4 * ((k * 37) % 5) / 5)
            arrow(c, 540 + 40 * math.cos(a), gy - 20 + 40 * math.sin(a), 540 + L * math.cos(a), gy - 20 + L * math.sin(a), ORANGE, fb, 6, 0.1)
        stamp(c, "BOOM!", 260, 520, ORANGE, seg(t, tb, tb + 0.2) * (1 - seg(t, P("s2", 1, 0.5), P("s2", 2, 0))), 90, -0.12, SG)
        q = seg(t, P("s2", 3, 0.3), P("s2", 3, 0.8))
        if q: text(c, "?", W - 170, 640, 220, SG, True, ORANGE, q, "c")
    burst(c, 540, gy - 10, t, tb, n=28, spread=560)

def s3(c, t, T):
    cx, cy, Rh = W / 2, 640, 170; Rl = Rh * 1.1
    land = 0.45
    shaft_hole(c, "ci", cx, cy, Rh)
    flipping = P("s3", 4, 0) <= t < P("s3", 6, 0)
    dropping = P("s3", 6, 0) <= t < P("s3", 7, 0)
    if t < land:  # comes crashing back down from above (bigger = closer to camera)
        sc = 1 + 1.4 * (1 - t / land) ** 2
        lid_round(c, cx, cy, Rl * sc, 0, 0, CYAN, 1)
    elif dropping:
        u = clamp((t - P("s3", 6, 0)) / (P("s3", 6, 1) - P("s3", 6, 0)))
        lid_round(c, cx, cy, Rl * (1 + 0.6 * (1 - u) ** 2), 0, 0, CYAN, 1)
    elif not flipping:
        spin = seg(t, P("s3", 4, 0), P("s3", 4, 1)) * 0
        lid_round(c, cx, cy, Rl, 0, 0, CYAN, 1)
    if t >= land:
        stamp(c, "CLANG!", W / 2, 300, CYAN, seg(t, land, land + 0.15) * (1 - seg(t, P("s3", 1, 0), P("s3", 1, 0.2))), 80, -0.08, SG)
    burst(c, cx, cy + Rl * 0.6, t, land, n=16, spread=300, rgb=CYAN, seed=3)
    cal = seg(t, P("s3", 1, 0), P("s3", 1, 0.2)) * (1 - seg(t, P("s3", 2, 0.6), P("s3", 3, 0)))
    if cal:
        th = (t - P("s3", 1, 0)) * 2.0
        ux, uy = math.cos(th), math.sin(th); px, py = -uy, ux
        for s in (-1, 1):
            bx, by = cx + s * Rl * ux, cy + s * Rl * uy
            c.set_source_rgba(*ORANGE, cal); c.set_line_width(5)
            c.move_to(bx - 230 * px, by - 230 * py); c.line_to(bx + 230 * px, by + 230 * py); c.stroke()
        arrow(c, cx, cy, cx + Rl * ux, cy + Rl * uy, ORANGE, cal, 3, 14); arrow(c, cx, cy, cx - Rl * ux, cy - Rl * uy, ORANGE, cal, 3, 14)
        text(c, "SAME WIDTH, EVERY WAY", W / 2, 920, 40, MONO, True, ORANGE, cal, "c")
    lp = seg(t, P("s3", 2, 0), P("s3", 2, 0.4)) * (1 - seg(t, P("s3", 4, 0), P("s3", 4, 0.3)))
    if lp:
        gy, x0, x1 = 1040, 360, 720
        c.set_source_rgba(*DIM, 0.12 * lp); c.rectangle(90, gy, x0 - 90, 260); c.rectangle(x1, gy, W - 90 - x1, 260); c.fill()
        c.set_source_rgba(*INK, lp); c.set_line_width(5)
        c.move_to(90, gy); c.line_to(x0 - 30, gy); c.line_to(x0 - 30, gy + 26); c.line_to(x0, gy + 26); c.line_to(x0, gy + 260)
        c.move_to(W - 90, gy); c.line_to(x1 + 30, gy); c.line_to(x1 + 30, gy + 26); c.line_to(x1, gy + 26); c.line_to(x1, gy + 260); c.stroke()
        drop = seg(t, P("s3", 2, 0), P("s3", 2, 0.5))
        c.set_source_rgba(*CYAN, lp); c.rectangle(x0 - 26, gy - 80 * (1 - drop), x1 - x0 + 52, 24); c.fill()
        ll = seg(t, P("s3", 2, 0.5), P("s3", 2, 0.9)) * lp
        for x in (x0 - 15, x1 + 15): glow(c, x, gy + 26, 45, ORANGE, 0.9 * ll)
        text(c, "LIP", x0 - 40, gy + 110, 40, MONO, True, ORANGE, ll, "r")
        text(c, "HOLE JUST SMALLER THAN LID", W / 2, gy - 110, 32, MONO, True, DIM, seg(t, P("s3", 3, 0), P("s3", 3, 0.4)) * lp, "c")
    if flipping:
        k = (t - P("s3", 4, 0))
        if t < P("s3", 5, 0):  # spin it
            lid_round(c, cx, cy, Rl, 0, 0, CYAN, 1)
            for j in range(3):
                q = k * 7 + j * 2.09
                arrow(c, cx + (Rl + 40) * math.cos(q), cy + (Rl + 40) * math.sin(q), cx + (Rl + 40) * math.cos(q + 0.5), cy + (Rl + 40) * math.sin(q + 0.5), ORANGE, 1, 6, 20)
        else:  # flip it: however it tips, wider than the hole
            ang = k * 2.6; fl = 0.6 + 0.35 * math.sin(k * 5)
            lid_round(c, cx, cy, Rl, ang, fl, CYAN, 1, fill=False)
            for s in (-1, 1):
                ex, ey = cx + s * Rl * math.cos(ang), cy + s * Rl * math.sin(ang)
                glow(c, ex, ey, 45, ORANGE, 0.9); c.set_source_rgb(*ORANGE); c.arc(ex, ey, 9, 0, 2 * math.pi); c.fill()
            text(c, "STUCK ON THE RIM", W / 2, 920, 40, MONO, True, ORANGE, 1, "c")
    for lab, i in (("SPIN IT", 4), ("FLIP IT", 5), ("DROP IT", 6)):
        on = seg(t, P("s3", i, 0), P("s3", i, 0) + 0.12)
        if on: text(c, lab, 120 + (i - 4) * 300, 1140, 44, SG, True, INK if t < P("s3", i + 1, 0) else DIM, on, "l")
    stamp(c, "CAN'T FALL IN", W / 2, 1270, CYAN, seg(t, P("s3", 7, 0.1), P("s3", 7, 0.5)), 64, -0.08)

def s4(c, t, T):
    hdr = seg(t, 0, 0.4)
    stamp(c, "BONUS!", 250, 290, ORANGE, seg(t, 0, 0.2), 64, -0.08, SG)
    beats = [(P("s4", 0, 0.6), P("s4", 2, 0)), (P("s4", 2, 0), P("s4", 3, 0)), (P("s4", 3, 0), T + 1)]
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

def s5(c, t, T):
    tw = seg(t, 0.0, 0.2) * (1 - seg(t, P("s5", 1, 0), P("s5", 1, 0.3)))
    if tw:
        c.save(); c.translate(W / 2, 720); c.rotate(0.08 * math.sin(t * 12)); c.scale(1 + 0.08 * math.sin(t * 9), 1 + 0.08 * math.sin(t * 9))
        text(c, "PLOT", 0, -80, 130, SG, True, INK, tw, "c"); text(c, "TWIST!", 0, 90, 190, SG, True, ORANGE, tw, "c"); c.restore()
    cx, cy, s = W / 2, 760, 380
    ci = seg(t, P("s5", 1, 0.1), P("s5", 1, 0.4)) * (1 - seg(t, P("s5", 2, 0), P("s5", 2, 0.3)))
    if ci:
        c.new_path(); c.arc(cx, cy, s / 2, 0, 2 * math.pi); reveal(c, ci, CYAN, ci, 6)
        text(c, "ONLY THIS?", W / 2, cy + s / 2 + 90, 44, MONO, True, DIM, ci, "c")
    bld = seg(t, P("s5", 2, 0), P("s5", 2, 0.45))
    if bld:
        roll = t - P("s5", 2, 0.45) if t > P("s5", 2, 0.45) else 0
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
        cal = seg(t, P("s5", 2, 0.45), P("s5", 2, 0.7))
        if cal:
            for yy in (y1, y1 + s):
                c.set_source_rgba(*CYAN, cal); c.set_line_width(5); c.move_to(110, yy); c.line_to(W - 110, yy); c.stroke()
            # contact points
            for yy, sel in ((y1, min), (y1 + s, max)):
                p = sel(P2, key=lambda q: q[1]); glow(c, p[0], p[1], 40, CYAN, 0.9 * cal)
            x = 150; arrow(c, x, cy, x, y1 + 6, CYAN, cal, 4, 16); arrow(c, x, cy, x, y1 + s - 6, CYAN, cal, 4, 16)
            text(c, "SAME WIDTH", W - 120, y1 - 26, 36, MONO, True, CYAN, cal, "r")
    nm = seg(t, P("s5", 3, 0.1), P("s5", 3, 0.5)) * (1 - seg(t, P("s5", 4, 0), P("s5", 4, 0.2)))
    stamp(c, "REULEAUX TRIANGLE", W / 2, 1240, ORANGE, nm, 50, -0.06)
    em = seg(t, P("s5", 4, 0), P("s5", 4, 0.3))
    if em:
        c.set_source_rgba(*NAVY, 0.85 * em); c.rectangle(60, 1150, W - 120, 180); c.fill()
        c.new_path(); c.arc(240, 1240, 60, 0, 2 * math.pi); c.set_source_rgba(*CYAN, em); c.set_line_width(6); c.stroke()
        mark(c, 240, 1240, True, em, 0.6)
        text(c, "CIRCLES: EASIER TO MAKE", 340, 1256, 44, SG, True, INK, em)

def s6(c, t, T):
    # callback: the crash we opened with vs the round lid that stops it
    lx, rx, cy, hs = 285, 795, 760, 150
    shaft_hole(c, "sq", lx, cy, hs); shaft_hole(c, "ci", rx, cy, hs)
    ta = P("s6", 0, 0.1); tb = P("s6", 0, 0.85)
    k = seg(t, ta, ta + 0.4); dr = seg(t, ta + 0.4, tb)
    if dr < 1: lid_square(c, lx, cy, hs * 1.06, -math.pi / 4 * k, k, dr, INK)
    glow(c, lx, cy, 160, ORANGE, 0.8 * seg(t, tb - 0.2, tb) * (1 - seg(t, tb + 0.4, tb + 1.4)))
    burst(c, lx, cy, t, tb, n=16, spread=260)
    tl = P("s6", 1, 0.0); land = tl + 0.4
    if t < tl: pass
    elif t < land:
        lid_round(c, rx, cy, hs * 1.08 * (1 + 1.2 * (1 - (t - tl) / 0.4) ** 2), 0, 0, CYAN, 1)
    else:
        lid_round(c, rx, cy, hs * 1.08, 0, 0, CYAN, 1)
        glow(c, rx, cy + hs, 120 * (1 - seg(t, land, land + 0.8)) + 1, CYAN, 0.8)
    mark(c, lx, 1000, False, seg(t, tb, tb + 0.2)); mark(c, rx, 1000, True, seg(t, land, land + 0.2))
    text(c, "REMEMBER THIS?", W / 2, 400, 64, SG, True, ORANGE, seg(t, 0, 0.2) * (1 - seg(t, tl, tl + 0.3)), "c")
    text(c, "THIS STOPS IT.", W / 2, 400, 64, SG, True, CYAN, seg(t, land, land + 0.2), "c")
    stamp(c, "BUILT LIKE THAT", W / 2, 1210, ORANGE, seg(t, P("s6", 2, 0.4), P("s6", 2, 0.75)), 66, -0.08, SG)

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

SCENES = {"h": h, "s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5, "s6": s6, "s7": s7}
BG = make_bg()

# ---------- camera, impacts, sources (engine v3, owner feedback 2026-12-15: more animation, more shock) ----------
# KICKS: (scene key, scene time or ("ph", phrase index, fraction), strength 0..1) -> punch-zoom + shake + flash.
# Put one on EVERY failure/impact beat. Every scene also gets a slow push-in and drift so nothing is ever static.
KICKS = [("h", 1.45, 1.0), ("h", ("ph", 4, 0.78), 1.0), ("s1", ("ph", 4, 0.95), 0.6), ("s2", ("ph", 0, 0.55), 1.0), ("s3", 0.45, 0.6),
         ("s3", ("ph", 7, 0.0), 0.3), ("s6", ("ph", 0, 0.85), 0.6), ("s6", ("ph", 1, 0.21), 0.4)]
# SRC: on-screen source tag at the bottom while a fact is spoken: (scene key, phrase index, "SOURCE: ...").
# Short publisher names only; full links go in the YouTube description. Shown from that phrase to the next tag/scene end.
SRC = [("h", 2, "SOURCES: Wikipedia · HowStuffWorks"), ("h", 4, "SOURCES: Live Science · Mental Floss"),
       ("s1", 2, "SOURCES: Live Science · Science News"), ("s2", 1, "SOURCES: HowStuffWorks · THE CITY (NYC)"),
       ("s3", 1, "SOURCES: Science News · Mental Floss"), ("s4", 1, "SOURCES: Wikipedia · Mental Floss"),
       ("s5", 1, "SOURCES: Science News · Wikipedia"), ("s5", 4, "SOURCES: Live Science · Mental Floss")]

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
