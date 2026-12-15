"""Built Like That - Ep 3 v2 (owner: ep02-v1 style + bigger hook + more 3D): Why are big bridges so thick?
NEW: a real 3D engine (Cam / DL / bridge3d / piece3d / wind3d / water3d): perspective camera paths, painter-sorted
faces, steady framing (no shake/flash). Hook = driver's-eye view down the twisting road, which tears away at 1.2 s.
Structure (distinct from ep01 history story / ep02 lab test + replay): live-timeline story with a clock and
calendar, oblique 3D bridge that bounces then twists, cross-section X-ray views, wind particles + vortices,
a "textbooks are wrong" twist (flutter, not resonance), the 1950 fix, wind tunnel, split-screen callback.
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
LEAD, TAIL = 0.15, 0.40
ORDER = ["h", "q", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
EXTRA = {"h": 0.2, "s5": 0.2, "s8": 1.1}
SCENE_T = {k: LEAD + DUR[k] + TAIL + EXTRA.get(k, 0) for k in ORDER}
HOT = {"car", "ribbon", "tearing", "months", "road", "thick", "this", "twisting", "apart", "galloping", "gertie", "bounced", "thin", "25", "8", "solid", "40", "storm", "slipped", "twisting", "up", "down", "resonance", "wrong", "flutter", "harder", "itself", "600", "33", "open", "wind", "tunnel", "steady", "reason", "comments", "yes", "no", "fell", "twist"}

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
    txt = "DWG No. 003"; e = c.text_extents(txt); c.move_to(W - 72 - e[4], 116); c.show_text(txt)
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

# ---------- ep03 helpers: oblique bridge, wind, sections, clock ----------
TXA, TXB, XE0, XE1 = 280, 800, 80, 1000     # towers, deck ends
ZX, ZY, WV = 70, -50, 140                     # far-side offset (flat deck), vertical half-extent when twisted
CUT = (483, 597)                             # the ~600 ft piece that fell (about 21% of the 2,800 ft main span)
OMEGA = 3.4                                  # schematic twist speed (rad/s)

def twist_at(x, tw):
    u = (x - TXA) / (TXB - TXA)
    return tw * math.sin(2 * math.pi * u) if 0 <= u <= 1 else 0.0

def bounce_at(x, t, bo):
    u = (x - TXA) / (TXB - TXA)
    if 0 <= u <= 1: return bo * math.sin(3 * math.pi * u) * math.sin(t * 5.0)
    return bo * 0.25 * math.sin(math.pi * (x - XE0) / (TXA - XE0) if x < TXA else math.pi * (XE1 - x) / (XE1 - TXB)) * -math.sin(t * 5.0)

def edge(x, s, th, yo, DY):
    """deck edge point. s=-1 near side, +1 far side"""
    return (x + s * ZX / 2 * math.cos(th), DY + yo + s * (ZY / 2 * math.cos(th) - WV * math.sin(th)))

def water(c, t, y):
    c.set_source_rgba(*DIM, 0.10); c.rectangle(40, y, W - 80, 1380 - y); c.fill()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(3)
    for row in range(4):
        yy = y + 12 + row * 46
        c.move_to(40, yy)
        for x in range(40, W - 39, 20): c.line_to(x, yy + 6 * math.sin(x * 0.03 + t * 2.2 + row))
        c.stroke(); c.set_source_rgba(*DIM, 0.35 - row * 0.07)

def bridge(c, t, DY=930, tw=0.0, bo=0.0, snap=None, cut=None, fall=None, deck="girder", rgb=INK, a=1.0):
    """oblique bridge. tw = twist amplitude (rad) applied with sin(OMEGA t); bo = bounce amplitude (px).
    snap = (x0, x1): hangers broken there. cut = (x0, x1): that deck piece is gone; fall = (t_break, theta_frozen)
    draws it falling. deck 'girder' (1940, thin solid) or 'truss' (1950, deep open)."""
    tnow = math.cos(t * OMEGA) * tw   # cos: already twisted at frame 0 (thumbnail)
    g = 16 if deck == "girder" else 54
    xs = list(range(XE0, XE1 + 1, 10))
    st = [(twist_at(x, tnow), bounce_at(x, t, bo)) for x in xs]
    def gone(x): return cut is not None and cut[0] < x < cut[1]
    def cable(x, s):
        top = DY - 290
        if TXA <= x <= TXB:
            m = (TXA + TXB) / 2; y = DY - 45 - (DY - 45 - top) * ((x - m) / ((TXB - TXA) / 2)) ** 2
        elif x < TXA: y = DY - 10 + (top - DY + 10) * ((x - XE0) / (TXA - XE0)) ** 1.25
        else: y = DY - 10 + (top - DY + 10) * ((XE1 - x) / (XE1 - TXB)) ** 1.25
        return x + s * ZX / 2, y + s * ZY / 2
    def tower(x, s, col, al):
        bx, by = x + s * ZX / 2, DY + s * ZY / 2
        c.set_source_rgba(*col, al * a); c.set_line_width(10 if s < 0 else 7)
        c.move_to(bx, by + 150); c.line_to(bx, DY - 300 + s * ZY / 2); c.stroke()
    def hangers(s, col, al):
        c.set_source_rgba(*col, al * a); c.set_line_width(2)
        for i, x in enumerate(xs):
            if not (TXA < x < TXB) or i % 3: continue
            cx_, cy_ = cable(x, s); th, yo = st[i]; ex, ey = edge(x, s, th, yo, DY)
            if snap and snap[0] < x < snap[1]:
                sw = 0.3 * math.sin(t * 7 + x)
                c.move_to(cx_, cy_); c.line_to(cx_ + 40 * math.sin(sw), cy_ + 40 * math.cos(sw))
            else:
                c.move_to(cx_, cy_); c.line_to(ex, ey)
        c.stroke()
    def cable_line(s, col, al, lw):
        c.set_source_rgba(*col, al * a); c.set_line_width(lw)
        for k, x in enumerate(range(XE0, XE1 + 1, 8)):
            (c.move_to if k == 0 else c.line_to)(*cable(x, s))
        c.stroke()
    # far side first
    for x in (TXA, TXB): tower(x, 1, DIM, 0.8)
    cable_line(1, DIM, 0.8, 4); hangers(1, DIM, 0.6)
    # deck strip, in runs split by the missing piece
    runs, cur = [], []
    for i, x in enumerate(xs):
        if gone(x):
            if cur: runs.append(cur); cur = []
        else: cur.append(i)
    if cur: runs.append(cur)
    for run in runs:
        near = [edge(xs[i], -1, *st[i], DY) for i in run]; far = [edge(xs[i], 1, *st[i], DY) for i in run]
        poly(c, near + far[::-1]); c.set_source_rgba(*NAVY, 0.96 * a); c.fill_preserve()
        c.set_source_rgba(*rgb, 0.9 * a); c.set_line_width(3); c.stroke()
        face = [(x, y + g * math.cos(st[i][0])) for (x, y), i in zip(near, run)]
        poly(c, near + face[::-1]); c.set_source_rgba(*NAVY, a); c.fill_preserve()
        c.set_source_rgba(*rgb, a); c.set_line_width(4); c.stroke()
        if deck == "truss":  # open lattice on the near face
            c.set_source_rgba(*rgb, 0.7 * a); c.set_line_width(2)
            for j in range(0, len(near) - 2, 2):
                (x1, y1), (x2, y2) = near[j], face[j + 2] if j % 4 == 0 else face[j]
                c.move_to(x1, y1); c.line_to(*(face[j + 2] if j % 4 == 0 else near[j + 2]))
                c.move_to(*face[j]); c.line_to(*near[j + 2])
            c.stroke()
    # falling piece
    if fall is not None and cut is not None:
        tb, thf = fall; u = t - tb
        if 0 <= u < 1.6:
            dy = 900 * u * u; rot = 0.5 * u
            ids = [i for i, x in enumerate(xs) if cut[0] < x < cut[1]]
            mx = (cut[0] + cut[1]) / 2
            pts_n = [edge(xs[i], -1, twist_at(xs[i], thf), 0, DY) for i in ids]
            pts_f = [edge(xs[i], 1, twist_at(xs[i], thf), 0, DY) for i in ids]
            def tr(p):
                x, y = p[0] - mx, p[1] - DY
                return mx + x * math.cos(rot) - y * math.sin(rot), DY + dy + x * math.sin(rot) + y * math.cos(rot)
            if DY + dy < DY + 160:
                poly(c, [tr(p) for p in pts_n + pts_f[::-1]]); c.set_source_rgba(*NAVY, a); c.fill_preserve()
                c.set_source_rgba(*ORANGE, a); c.set_line_width(5); c.stroke()
    # near side
    for x in (TXA, TXB): tower(x, -1, rgb, 1.0)
    hangers(-1, rgb, 0.85); cable_line(-1, rgb, 1.0, 6)
    # tower cross-beams
    for x in (TXA, TXB):
        for yy in (DY - 290, DY - 180):
            c.set_source_rgba(*rgb, 0.8 * a); c.set_line_width(5)
            c.move_to(x - ZX / 2, yy - ZY / 2); c.line_to(x + ZX / 2, yy + ZY / 2); c.stroke()

def splash(c, x, y, t, t0, n=26, rgb=CYAN):
    u = t - t0
    if u < 0 or u > 1.5: return
    for i in range(n):
        a = -math.pi * (0.1 + 0.8 * ((i * 0.618) % 1)); v = 260 + 260 * ((i * 7) % 5) / 5
        px = x + math.cos(a) * v * u; py = y + math.sin(a) * v * u + 700 * u * u
        if py > y + 10: continue
        c.set_source_rgba(*rgb, clamp(1 - u / 1.5)); c.arc(px, py, 5 + i % 4 * 2, 0, 2 * math.pi); c.fill()
    for k in range(3):
        r = 40 + 260 * u * (1 + k * 0.4)
        c.save(); c.translate(x, y + 6); c.scale(1, 0.18); c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*rgb, 0.7 * clamp(1 - u / 1.5)); c.set_line_width(3); c.stroke()

def wind(c, t, y0, y1, n=40, speed=520, obst=None, a=0.55, through=False):
    """wind dashes moving right. obst=(cx, cy, rx, ry): flow bends around it (unless through)."""
    for i in range(n):
        f = (i * 0.618034) % 1; L = 40 + 50 * ((i * 3) % 4) / 3
        x = ((f * 1.37 + i * 0.29) % 1) * (W + 300) - 150 + t * speed * (0.8 + 0.4 * ((i * 5) % 3) / 2)
        x = (x % (W + 300)) - 150
        y = y0 + ((i * 0.4142) % 1) * (y1 - y0) + 6 * math.sin(t * 3 + i)
        pts = []
        for k in range(6):
            xx = x - L * k / 5; yy = y
            if obst and not through:
                ox, oy, rx, ry = obst; d = (xx - ox) / rx
                if abs(d) < 1.6 and abs(y - oy) < ry * 2.6:
                    sgn = 1 if y >= oy else -1
                    yy = y + sgn * ry * 0.9 * math.exp(-d * d * 1.5) * (1 - abs(y - oy) / (ry * 2.6))
            pts.append((xx, yy))
        c.set_source_rgba(*DIM, a); c.set_line_width(3); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)

def vortex(c, x, y, r, ang, rgb=ORANGE, a=1.0):
    c.set_source_rgba(*rgb, a); c.set_line_width(4)
    for k in range(40):
        q = ang + k * 0.25; rr = r * k / 40
        (c.move_to if k == 0 else c.line_to)(x + rr * math.cos(q), y + rr * math.sin(q))
    c.stroke()

def section(c, cx, cy, kind, hp, rot, rgb, a=1.0, wp=480):
    """deck cross-section seen end-on. 'girder' = 1940 solid plate girders; 'truss' = 1950 open truss + grates"""
    if a <= 0: return
    c.save(); c.translate(cx, cy); c.rotate(rot)
    top = -hp / 2
    if kind == "girder":
        for s in (-1, 1):
            c.rectangle(s * wp / 2 - 9, top, 18, hp); c.set_source_rgba(*rgb, a); c.fill()
        c.rectangle(-wp / 2, top + 16, wp, 16); c.set_source_rgba(*rgb, 0.85 * a); c.fill()
    else:
        for s in (-1, 1):
            x0 = s * wp / 2 - 22
            c.set_source_rgba(*rgb, a); c.set_line_width(5); c.rectangle(x0, top, 44, hp); c.stroke()
            c.set_line_width(3); n = max(2, int(hp / 60))
            for k in range(n):
                y1 = top + hp * k / n; y2 = top + hp * (k + 1) / n
                c.move_to(x0, y1); c.line_to(x0 + 44, y2); c.move_to(x0 + 44, y1); c.line_to(x0, y2)
            c.stroke()
        c.set_source_rgba(*rgb, 0.85 * a)
        segs = [(-wp / 2 + 22, -118), (-90, -14), (14, 90), (118, wp / 2 - 22)]  # 3 grate slots
        for x1, x2 in segs: c.rectangle(x1, top + 4, x2 - x1, 16)
        c.fill()
        c.set_source_rgba(*rgb, 0.6 * a); c.set_line_width(2)
        for x1, x2 in ((-118, -90), (-14, 14), (90, 118)):
            for xx in range(int(x1) + 4, int(x2), 8): c.move_to(xx, top + 4); c.line_to(xx, top + 20)
        c.stroke()
        c.set_source_rgba(*rgb, 0.5 * a); c.set_line_width(3)   # bottom lateral bracing
        c.move_to(-wp / 2 + 22, top + hp); c.line_to(wp / 2 - 22, top + hp); c.stroke()
    c.restore()

def dim_v(c, x, y0, y1, label, rgb, a=1.0, side="r"):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(3)
    c.move_to(x, y0); c.line_to(x, y1); c.move_to(x - 16, y0); c.line_to(x + 16, y0); c.move_to(x - 16, y1); c.line_to(x + 16, y1); c.stroke()
    text(c, label, x + (24 if side == "r" else -24), (y0 + y1) / 2 + 14, 40, MONO, True, rgb, a, "l" if side == "r" else "r")

def clock(c, x, y, r, hours, a=1.0, label=None, rgb=INK):
    if a <= 0: return
    c.set_source_rgba(*NAVY, 0.9 * a); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
    c.set_source_rgba(*rgb, a); c.set_line_width(5); c.arc(x, y, r, 0, 2 * math.pi); c.stroke()
    for k in range(12):
        q = k * math.pi / 6; c.set_line_width(4 if k % 3 == 0 else 2)
        c.move_to(x + r * 0.8 * math.cos(q), y + r * 0.8 * math.sin(q)); c.line_to(x + r * 0.92 * math.cos(q), y + r * 0.92 * math.sin(q)); c.stroke()
    mq = (hours % 1) * 2 * math.pi - math.pi / 2; hq = (hours % 12) / 12 * 2 * math.pi - math.pi / 2
    c.set_line_cap(cairo.LINE_CAP_ROUND)
    c.set_source_rgba(*rgb, a); c.set_line_width(8); c.move_to(x, y); c.line_to(x + r * 0.5 * math.cos(hq), y + r * 0.5 * math.sin(hq)); c.stroke()
    c.set_source_rgba(*ORANGE, a); c.set_line_width(5); c.move_to(x, y); c.line_to(x + r * 0.78 * math.cos(mq), y + r * 0.78 * math.sin(mq)); c.stroke()
    c.set_line_cap(cairo.LINE_CAP_BUTT)
    if label: text(c, label, x, y + r + 50, 38, MONO, True, rgb, a, "c")

def calendar(c, x, y, mon, day, year, a=1.0, rot=-0.05):
    if a <= 0: return
    c.save(); c.translate(x, y); c.rotate(rot)
    c.set_source_rgba(*INK, 0.95 * a); rrect(c, -95, -90, 190, 190, 14); c.fill()
    c.set_source_rgba(*ORANGE, a); rrect(c, -95, -90, 190, 52, 14); c.fill(); c.rectangle(-95, -60, 190, 22); c.fill()
    text(c, mon, 0, -50, 36, MONO, True, NAVY, a, "c")
    text(c, day, 0, 50, 86, SG, True, NAVY, a, "c")
    text(c, year, 0, 88, 26, MONO, True, NAVY, a, "c")
    c.restore()

# ---------- 3D engine (ep03 v2: real perspective camera, painter-sorted faces, steady v1-style framing) ----------
def v_sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
def v_dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def v_cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def v_norm(a):
    l = math.sqrt(v_dot(a, a)) or 1.0; return (a[0] / l, a[1] / l, a[2] / l)
def v_lerp(a, b, u): return tuple(x + (y - x) * u for x, y in zip(a, b))

class Cam:
    """pinhole camera: eye E looking at T, focal length f (px), image centre (cx, cy). World: x along the span, y up, z across."""
    def __init__(s, E, T, f=1150, cx=W / 2, cy=880):
        s.E, s.f, s.cx, s.cy = E, f, cx, cy
        s.F = v_norm(v_sub(T, E)); s.R = v_norm(v_cross(s.F, (0, 1, 0))); s.U = v_cross(s.R, s.F)
    def p(s, q):
        d = v_sub(q, s.E); z = v_dot(d, s.F)
        if z < 0.8: return None
        return (s.cx + s.f * v_dot(d, s.R) / z, s.cy - s.f * v_dot(d, s.U) / z, z)

def cam_path(keys, t):
    """keys: [(time, E, T, f)], smooth (eased) interpolation between keyframes"""
    if t <= keys[0][0]: k = keys[0]; return Cam(k[1], k[2], k[3])
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            u = ease((t - a[0]) / (b[0] - a[0]))
            return Cam(v_lerp(a[1], b[1], u), v_lerp(a[2], b[2], u), a[3] + (b[3] - a[3]) * u)
    k = keys[-1]; return Cam(k[1], k[2], k[3])

class DL:
    """display list: polygons and line segments in world space, projected and drawn far-to-near"""
    def __init__(s, cam): s.cam, s.items = cam, []
    def poly(s, pts, stroke=INK, a=1.0, lw=2.4, fill=NAVY, fa=0.97): s.items.append((pts, stroke, a, lw, fill, fa, True))
    def line(s, p1, p2, stroke=INK, a=1.0, lw=2.4): s.items.append(((p1, p2), stroke, a, lw, None, 0, False))
    def draw(s, c, fog_far=900):
        out = []
        for pts, stroke, a, lw, fill, fa, closed in s.items:
            pp = [s.cam.p(q) for q in pts]
            if any(p is None for p in pp): continue
            out.append((sum(p[2] for p in pp) / len(pp), pp, stroke, a, lw, fill, fa, closed))
        out.sort(key=lambda o: -o[0])
        for z, pp, stroke, a, lw, fill, fa, closed in out:
            fog = clamp(1.3 - z / fog_far, 0.3, 1.0)
            c.new_path(); c.move_to(pp[0][0], pp[0][1])
            for q in pp[1:]: c.line_to(q[0], q[1])
            if closed:
                c.close_path()
                if fill is not None and fa > 0: c.set_source_rgba(*fill, fa * a); c.fill_preserve()
            c.set_source_rgba(*stroke, a * fog); c.set_line_width(clamp(lw * 160 / z, 0.8, 9)); c.stroke()

BW, DECK_Y, TOP_Y = 9.0, 19.5, 42.0     # model units = feet / 10 (2,800 ft main span = 280); deck width exaggerated
DECKF = (0.13, 0.29, 0.50)              # road surface fill (lighter than the navy faces so the ribbon reads)
OM = 2 * math.pi / 2.6                  # schematic twist cycle
D1940, D1950 = 8 / 39 * BW, 33 / 39 * BW  # girder/truss depth in proportion to the deck width
CUT3 = (-30, 30)                        # the ~600 ft piece that fell (centre of the 2,800 ft main span)

def ycable(x):
    ax = abs(x)
    if ax <= 140: return TOP_Y - (TOP_Y - DECK_Y - 2.0) * (1 - (x / 140) ** 2)
    return DECK_Y + 0.5 + (TOP_Y - DECK_Y - 0.5) * ((250 - ax) / 110) ** 1.5

def deck_pose(x, t, tw, bo):
    u = (x + 140) / 280
    if 0 <= u <= 1:
        return tw * math.sin(2 * math.pi * u) * math.cos(OM * t), bo * math.sin(3 * math.pi * u) * math.sin(4.5 * t)
    return 0.0, -bo * 0.3 * math.sin(math.pi * (250 - abs(x)) / 110) * math.sin(4.5 * t)

def dpt(x, s, th, yo, down=0.0):
    """point on the deck: s = -1..1 across the width, down = distance below the road along the deck's own 'down'"""
    return (x, DECK_Y + yo + s * BW / 2 * math.sin(th) - down * math.cos(th), s * BW / 2 * math.cos(th) + down * math.sin(th))

def water3d(c, cam, t, a=1.0):
    for zz in range(-260, 261, 26):
        pts = [cam.p((x, 0.25 * math.sin(x * 0.08 + zz * 0.3 + t * 2), zz)) for x in range(-420, 421, 30)]
        pts = [p for p in pts if p]
        if len(pts) < 2: continue
        fog = clamp(1.2 - sum(p[2] for p in pts) / len(pts) / 700, 0.08, 0.6)
        c.set_source_rgba(*DIM, fog * a); c.set_line_width(1.6); c.move_to(pts[0][0], pts[0][1])
        for p in pts[1:]: c.line_to(p[0], p[1])
        c.stroke()

def chunk_tf(k, u):
    """transform of falling deck chunk k (0..2) u seconds after the break"""
    g = 22 * (1 + 0.12 * k); drop = 0.5 * g * u * u
    phi = (0.35 + 0.25 * k) * u * (1 if k % 2 else -1); pitch = (k - 1) * 0.25 * u; cxk = CUT3[0] + 20 * k + 10
    def tf(p):
        x, y, z = p[0] - cxk, p[1] - DECK_Y, p[2]
        y, z = y * math.cos(phi) - z * math.sin(phi), y * math.sin(phi) + z * math.cos(phi)
        x, y = x * math.cos(pitch) - y * math.sin(pitch), x * math.sin(pitch) + y * math.cos(pitch)
        return (x + cxk, y + DECK_Y - drop, z)
    return tf

CAR_X = 22.0  # the car left on the bridge (a real one went into the water with the span; no one was in it but a dog)

def car3d(dl, t, tw, bo, tbr=None, a=1.0):
    """the abandoned car: slides toward the low side as the road tilts, then goes down with its chunk of road"""
    def pose_at(tt):
        th, yo = deck_pose(CAR_X, tt, tw, bo)
        sl = clamp(0.25 - 0.55 * math.sin(th) * clamp(tt / 1.2), -0.72, 0.72)
        return th, yo, sl
    broken = tbr is not None and t >= tbr
    th, yo, sl = pose_at(tbr if broken else t)
    def box(x0, x1, s0, s1, h0, h1):
        b = [dpt(x0, s0, th, yo, -h0), dpt(x1, s0, th, yo, -h0), dpt(x1, s1, th, yo, -h0), dpt(x0, s1, th, yo, -h0)]
        tp = [dpt(x0, s0, th, yo, -h1), dpt(x1, s0, th, yo, -h1), dpt(x1, s1, th, yo, -h1), dpt(x0, s1, th, yo, -h1)]
        return b, tp
    parts = [box(CAR_X - 4.0, CAR_X + 4.0, sl - 0.3, sl + 0.3, 0.05, 1.6), box(CAR_X - 2.2, CAR_X + 1.6, sl - 0.26, sl + 0.26, 1.6, 2.8)]  # car x2, like the deck width
    if broken:
        u = t - tbr; k = int((CAR_X - CUT3[0]) / 20); tf = chunk_tf(k, u)
        c0 = tf(dpt(CAR_X, sl, th, yo, -1.4)); spin = 2.2 * u
        def tf2(p):
            q = tf(p); x, y, z = q[0] - c0[0], q[1] - c0[1], q[2] - c0[2]
            y, z = y * math.cos(spin) - z * math.sin(spin), y * math.sin(spin) + z * math.cos(spin)
            return (x + c0[0], y + c0[1] - 3 * u * u, z + c0[2])
        parts = [([tf2(p) for p in b], [tf2(p) for p in tp]) for b, tp in parts]
        if max(p[1] for b, tp in parts for p in b + tp) < -0.5: return
    for b, tp in parts:
        for i in range(4):
            dl.poly([b[i], b[(i + 1) % 4], tp[(i + 1) % 4], tp[i]], CYAN, a, 3.0, (0.10, 0.20, 0.30), 1)
        dl.poly(tp, CYAN, a, 3.0, (0.16, 0.34, 0.46), 1)

def bridge3d(dl, t, tw=0.0, bo=0.0, depth=D1940, truss=False, rgb=INK, a=1.0, tbr=None, cars=False, x0=-250, x1=250, car=False):
    """the whole bridge in 3D. tbr: time the centre piece breaks (falls afterwards)."""
    broken = tbr is not None and t >= tbr
    step = 5
    for xa in range(x0, x1, step):
        xb = xa + step; xm = (xa + xb) / 2
        if broken and CUT3[0] < xm < CUT3[1]:
            u = t - tbr; k = int((xm - CUT3[0]) / 20)
            tha, yoa = deck_pose(xa, tbr, tw, bo); thb, yob = deck_pose(xb, tbr, tw, bo)
            tf = chunk_tf(k, u)
            corners = [tf(dpt(xa, -1, tha, yoa)), tf(dpt(xb, -1, thb, yob)), tf(dpt(xb, 1, thb, yob)), tf(dpt(xa, 1, tha, yoa))]
            if max(p[1] for p in corners) < -0.5: continue
            dl.poly(corners, ORANGE, a, 3)
            for s in (-1, 1):
                dl.poly([tf(dpt(xa, s, tha, yoa)), tf(dpt(xb, s, thb, yob)), tf(dpt(xb, s, thb, yob, depth)), tf(dpt(xa, s, tha, yoa, depth))], ORANGE, a, 2.4)
            continue
        tha, yoa = deck_pose(xa, t, tw, bo); thb, yob = deck_pose(xb, t, tw, bo)
        top = [dpt(xa, -1, tha, yoa), dpt(xb, -1, thb, yob), dpt(xb, 1, thb, yob), dpt(xa, 1, tha, yoa)]
        k = clamp(abs(tha) / 0.75) * (0.0 if truss else 0.85)        # stress map: twisting deck glows orange
        mix = lambda p, q_: tuple(u + (v - u) * k for u, v in zip(p, q_))
        dl.poly(top, mix(rgb, ORANGE), a, 2.2, mix(DECKF, (0.55, 0.27, 0.12)), 1)
        if (xa // step) % 2 == 0:
            dl.line(dpt(xa + 0.8, 0, tha, yoa, -0.02), dpt(xb - 0.8, 0, thb, yob, -0.02), ORANGE if not truss else CYAN, 0.7 * a, 1.6)
        for s in (-1, 1):
            side = [dpt(xa, s, tha, yoa), dpt(xb, s, thb, yob), dpt(xb, s, thb, yob, depth), dpt(xa, s, tha, yoa, depth)]
            if truss:
                dl.poly(side, rgb, a, 1.6, NAVY, 0.25)
                dl.line(side[0], side[2], rgb, 0.8 * a, 1.4)
            else:
                dl.poly(side, rgb, a, 2.4)
        dl.poly([dpt(xa, -1, tha, yoa, depth), dpt(xb, -1, thb, yob, depth), dpt(xb, 1, thb, yob, depth), dpt(xa, 1, tha, yoa, depth)], rgb, 0.6 * a, 1.6)
    # cables + hangers
    for s in (-1, 1):
        zc = s * BW / 2
        for xa in range(-250, 250, 5):
            dl.line((xa, ycable(xa), zc), (xa + 5, ycable(xa + 5), zc), rgb, a, 3.2)
        for x in range(-245, 246, 10):
            if abs(abs(x) - 140) < 4: continue
            th, yo = deck_pose(x, t, tw, bo)
            top = (x, ycable(x), zc)
            if broken and CUT3[0] - 4 < x < CUT3[1] + 4:
                sw = 0.5 * math.sin(t * 5 + x)
                dl.line(top, (x + 3 * math.sin(sw), top[1] - 5, zc + 2 * math.cos(sw)), rgb, 0.8 * a, 1.4)
            else:
                dl.line(top, dpt(x, s, th, yo), rgb, 0.8 * a, 1.4)
    # towers, cross-beams, piers
    for tx in (-140, 140):
        for s in (-1, 1):
            z = s * (BW / 2 + 0.4); hw = 0.9
            for zz in (z - 0.6, z + 0.6):
                dl.poly([(tx - hw, 0, zz), (tx + hw, 0, zz), (tx + hw, TOP_Y + 2, zz), (tx - hw, TOP_Y + 2, zz)], rgb, a, 2.4)
            for xx in (tx - hw, tx + hw):
                dl.poly([(xx, 0, z - 0.6), (xx, 0, z + 0.6), (xx, TOP_Y + 2, z + 0.6), (xx, TOP_Y + 2, z - 0.6)], rgb, a, 2.4)
        for yb in (TOP_Y + 0.5, 31.0, 15.5):
            z0, z1 = -BW / 2 - 0.4, BW / 2 + 0.4
            for xx in (tx - 0.7, tx + 0.7):
                dl.poly([(xx, yb, z0), (xx, yb, z1), (xx, yb + 1.3, z1), (xx, yb + 1.3, z0)], rgb, a, 2.0)
    if car: car3d(dl, t, tw, bo, tbr, a)
    if cars:
        for k in range(3):
            xc = -230 + ((k * 160 + t * 18) % 460); s = -0.45 if k % 2 else 0.45
            th, yo = deck_pose(xc, t, tw, bo)
            b = [dpt(xc - 2, s - 0.18, th, yo, -0.05), dpt(xc + 2, s - 0.18, th, yo, -0.05), dpt(xc + 2, s + 0.18, th, yo, -0.05), dpt(xc - 2, s + 0.18, th, yo, -0.05)]
            up = (0, 1.1 * math.cos(th), -1.1 * math.sin(th))
            tp = [(p[0] + up[0], p[1] + up[1], p[2] + up[2]) for p in b]
            for i in range(4):
                dl.poly([b[i], b[(i + 1) % 4], tp[(i + 1) % 4], tp[i]], CYAN, a, 1.4, NAVY, 1)
            dl.poly(tp, CYAN, a, 1.4, CYAN, 0.9)

def wind3d(dl, t, n=50, a=0.5, speed=60, ylo=6, yhi=44):
    for i in range(n):
        f = (i * 0.618034) % 1
        x = -230 + f * 460; y = ylo + ((i * 0.4142) % 1) * (yhi - ylo)
        z = ((i * 0.7548 + t * speed / 160) % 1) * 160 - 80
        dl.line((x, y, z - 7), (x, y, z), DIM, a, 1.6)

def splash3d(c, cam, x, t, t0, size=1.0):
    p = cam.p((x, 0, 0))
    if p is None: return
    sc = clamp(size * 260 / p[2], 0.15, 2.0)
    u = t - t0
    if u < 0 or u > 1.6: return
    for i in range(26):
        ang = -math.pi * (0.1 + 0.8 * ((i * 0.618) % 1)); v = (260 + 260 * ((i * 7) % 5) / 5) * sc
        px = p[0] + math.cos(ang) * v * u; py = p[1] + math.sin(ang) * v * u + 700 * sc * u * u
        if py > p[1] + 10: continue
        c.set_source_rgba(*CYAN, clamp(1 - u / 1.6)); c.arc(px, py, (5 + i % 4 * 2) * max(sc, 0.4), 0, 2 * math.pi); c.fill()
    for k in range(3):
        r = (40 + 260 * u * (1 + k * 0.4)) * sc
        c.save(); c.translate(p[0], p[1] + 4); c.scale(1, 0.2); c.new_path(); c.arc(0, 0, r, 0, 2 * math.pi); c.restore()
        c.set_source_rgba(*CYAN, 0.7 * clamp(1 - u / 1.6)); c.set_line_width(3); c.stroke()

def fall_hit(k):  # time after the break when chunk k reaches the water
    return math.sqrt(2 * DECK_Y / (22 * (1 + 0.12 * k)))

def piece3d(dl, t, kind, depth, rgb, a=1.0, x0=-14, x1=14, width=BW):
    """an extruded deck slice for the cut-away scenes (true proportions: 39 ft deck width = `width`)"""
    hw = width / 2
    if kind == "girder":
        for s in (-1, 1):
            z = s * hw
            for zz in (z - 0.12, z + 0.12):
                dl.poly([(x0, 0, zz), (x1, 0, zz), (x1, -depth, zz), (x0, -depth, zz)], rgb, a, 2.4)
            dl.poly([(x0, 0, z - 0.12), (x0, 0, z + 0.12), (x0, -depth, z + 0.12), (x0, -depth, z - 0.12)], rgb, a, 2.4, rgb, 0.9)
        dl.poly([(x0, -0.15, -hw), (x1, -0.15, -hw), (x1, -0.15, hw), (x0, -0.15, hw)], rgb, a, 2.2)
        dl.poly([(x0, -0.15, -hw), (x0, -0.45, -hw), (x0, -0.45, hw), (x0, -0.15, hw)], rgb, a, 2.2, rgb, 0.9)
    else:
        n = int((x1 - x0) / 2)
        for s in (-1, 1):
            z = s * hw
            dl.line((x0, 0, z), (x1, 0, z), rgb, a, 3); dl.line((x0, -depth, z), (x1, -depth, z), rgb, a, 3)
            for i in range(n + 1):
                x = x0 + (x1 - x0) * i / n
                dl.line((x, 0, z), (x, -depth, z), rgb, 0.8 * a, 1.6)
                if i < n:
                    xn = x0 + (x1 - x0) * (i + 1) / n
                    dl.line((x, 0, z) if i % 2 else (x, -depth, z), (xn, -depth, z) if i % 2 else (xn, 0, z), rgb, 0.8 * a, 1.6)
        for i in range(n + 1):
            x = x0 + (x1 - x0) * i / n
            dl.line((x, -depth, -hw), (x, -depth, hw), rgb, 0.5 * a, 1.4)
        for za, zb in ((-hw, -hw * 0.55), (-hw * 0.4, -hw * 0.05), (hw * 0.05, hw * 0.4), (hw * 0.55, hw)):  # road panels between 3 grate slots
            dl.poly([(x0, -0.15, za), (x1, -0.15, za), (x1, -0.15, zb), (x0, -0.15, zb)], rgb, a, 2.0)

# ---------- scenes ----------
def label3d(c, cam, q, s, size, rgb, a, anchor="c", dy=0):
    p = cam.p(q)
    if p and a > 0: text(c, s, p[0], p[1] + dy, size, MONO, True, rgb, a, anchor)

def h(c, t, T):
    # HOOK: driver's-eye view down the twisting road; the road ahead tears away at 1.2 s; crane up to the wreck
    tbr = 1.2
    cam = cam_path([(0, (38, 23, 1), (-50, 16, 0), 900), (2.2, (38, 23, 1), (-50, 14, 0), 900),
                    (T, (-200, 75, -45), (0, 14, -28), 1000)], t)
    water3d(c, cam, t)
    dl = DL(cam); bridge3d(dl, t, 0.78, 0, tbr=tbr, car=True); wind3d(dl, t, 30, 0.35)
    dl.draw(c, 700)
    for k in range(3): splash3d(c, cam, CUT3[0] + 20 * k + 10, t, tbr + fall_hit(k))
    splash3d(c, cam, CAR_X, t, tbr + fall_hit(2) - 0.05, 1.8)
    if t < tbr + 0.1:  # point out the car left on the road
        p = cam.p((CAR_X, DECK_Y + 2.5, 0))
        if p:
            al = seg(t, 0.15, 0.35)
            arrow(c, p[0] + 170, p[1] - 170, p[0] + 40, p[1] - 40, CYAN, al, 6, 22)
            text(c, "A CAR LEFT ON THE BRIDGE", min(p[0] + 150, 680), p[1] - 190, 38, MONO, True, CYAN, al, "c")
    if t < tbr:  # stress hot spots where the twist is worst
        for x in (-70,):
            p = cam.p((x, DECK_Y, 0))
            if p: glow(c, p[0], p[1], 90 + 25 * math.sin(t * 9), ORANGE, 0.55)
    else:
        p = cam.p((0, DECK_Y, 0))
        if p: glow(c, p[0], p[1], 260 * (1 - seg(t, tbr, tbr + 1.0)) + 1, ORANGE, 0.85 * (1 - seg(t, tbr, tbr + 1.0)))
    # title = the thumbnail (visible from frame 0)
    c.set_source_rgba(*NAVY, 0.75); c.rectangle(40, 150, W - 80, 290); c.fill()
    text(c, "Why are big bridges", W / 2, 250, 92, rgb=INK, anchor="c")
    text(c, "so THICK?", W / 2, 385, 140, rgb=ORANGE, anchor="c")
    stamp(c, "IT'S TEARING APART!", W / 2, 560, ORANGE, seg(t, tbr + 0.05, tbr + 0.25) * (1 - seg(t, P("h", 1, 0), P("h", 1, 0.2))), 54, -0.05, SG)
    stamp(c, "4 MONTHS OLD", W / 2, 560, CYAN, seg(t, P("h", 2, 0), P("h", 2, 0.25)), 54, -0.05)

def q(c, t, T):
    cam = cam_path([(0, (-200, 75, -45), (0, 14, -28), 1000), (T, (-150, 95, -90), (0, 12, -35), 1000)], t)
    water3d(c, cam, t)
    dl = DL(cam); bridge3d(dl, t, 0.35, 0, tbr=-99.0); dl.draw(c)
    c.set_source_rgba(*NAVY, 0.75); c.rectangle(40, 180, W - 80, 220); c.fill()
    text(c, "Why are big bridges", W / 2, 270, 80, rgb=INK, anchor="c", a=seg(t, 0, 0.2))
    text(c, "so THICK?", W / 2, 380, 110, rgb=ORANGE, anchor="c", a=seg(t, 0, 0.2))
    calendar(c, 210, 1180, "NOV", "7", "1940", seg(t, P("q", 2, 0), P("q", 2, 0.3)))
    lb = seg(t, P("q", 1, 0), P("q", 1, 0.4))
    if lb:
        text(c, "TACOMA NARROWS BRIDGE", 340, 1170, 38, MONO, True, INK, lb)
        text(c, "WASHINGTON, USA", 340, 1220, 34, MONO, True, DIM, lb)

def s1(c, t, T):
    cam = cam_path([(0, (-230, 70, -60), (-10, 15, -30), 1000), (T, (-190, 60, -80), (-10, 15, -35), 1000)], t)
    water3d(c, cam, t)
    bo = 0.6 + 1.6 * seg(t, P("s1", 2, 0), P("s1", 2, 0.5))
    dl = DL(cam); bridge3d(dl, t, 0, bo, cars=True); dl.draw(c)
    calendar(c, 210, 380, "JUL", "1", "1940", seg(t, 0, 0.3))
    stamp(c, "OPEN!", 520, 360, CYAN, seg(t, P("s1", 0, 0.5), P("s1", 0, 0.7)), 60, -0.1, SG)
    gg = seg(t, P("s1", 1, 0.5), P("s1", 1, 0.8))
    if gg: text(c, "GALLOPING GERTIE", W / 2, 560, 74, SG, True, ORANGE, gg, "c")
    if t > P("s1", 2, 0):
        for x in (-95, 0, 95):
            th, yo = deck_pose(x, t, 0, bo); p = cam.p((x, DECK_Y + yo + 4, -BW / 2))
            if p:
                up = math.cos(4.5 * t) * math.sin(3 * math.pi * (x + 140) / 280)
                arrow(c, p[0], p[1] + 30 * up, p[0], p[1] - 50 * up, ORANGE, 0.9, 5, 18)

def s2(c, t, T):
    t1 = P("s2", 1, 0); tsq = P("s2", 2, 0)
    cam = cam_path([(0, (-40, 30, -60), (-30, 18, 0), 900), (t1 - 0.01, (-30, 23, -38), (-25, 19, 0), 900), (t1, (-30, 9, -30), (-2, -2.0, 0), 1250), (T, (-27, 5, -33), (-2, -2.0, 0), 1250)], t)
    if t < t1:
        water3d(c, cam, t); dl = DL(cam); bridge3d(dl, t, 0, 0.3); dl.draw(c)
        p = cam.p((-25, DECK_Y, 0))
        if p:
            c.set_source_rgba(*ORANGE, 1); c.set_line_width(6); c.arc(p[0], p[1], 120 + 15 * math.sin(t * 6), 0, 2 * math.pi); c.stroke()
        stamp(c, "THIS THIN?!", W / 2, 560, ORANGE, seg(t, 0.1, 0.3), 72, -0.06, SG)
        return
    # cut-away slice of the deck, true proportions: 39 ft wide, 25 ft truss plan vs 8 ft solid girders
    sc = 1.0
    dl = DL(cam)
    sq = seg(t, tsq, tsq + 0.7)
    if sq < 1: piece3d(dl, t, "truss", 25 / 39 * BW, CYAN, 1 - 0.8 * sq)
    else: piece3d(dl, t, "truss", 25 / 39 * BW, CYAN, 0.18)
    if t >= tsq:
        piece3d(dl, t, "girder", (25 - 17 * sq) / 39 * BW, ORANGE, 1)
    dl.draw(c, 300)
    text(c, "CUT-AWAY: THE DECK", W / 2, 330, 40, MONO, True, DIM, 1, "c")
    if sq < 1:
        text(c, "THE PLAN · 25 FT TRUSS", W / 2, 1180, 46, SG, True, CYAN, seg(t, t1 + 0.3, t1 + 0.7) * (1 - sq), "c")
    if sq >= 1:
        text(c, "WHAT THEY BUILT · 8 FT", W / 2, 1180, 46, SG, True, ORANGE, 1, "c")
        text(c, "SOLID STEEL GIRDERS", W / 2, 1240, 34, MONO, True, ORANGE, seg(t, P("s2", 3, 0), P("s2", 3, 0.3)), "c")
    # depth bars measured on the near girder end
    for d, col, al in ((25 / 39 * BW, CYAN, seg(t, t1 + 0.3, t1 + 0.7) * (1 - sq)), (8 / 39 * BW, ORANGE, seg(t, P("s2", 3, 0), P("s2", 3, 0.3)))):
        pa, pb = cam.p((-14, 0, -BW / 2 - 1.2)), cam.p((-14, -d, -BW / 2 - 1.2))
        if pa and pb and al:
            c.set_source_rgba(*col, al); c.set_line_width(4); c.move_to(pa[0], pa[1]); c.line_to(pb[0], pb[1]); c.stroke()
            for pp in (pa, pb): c.move_to(pp[0] - 16, pp[1]); c.line_to(pp[0] + 16, pp[1]); c.stroke()

def s3(c, t, T):
    tsl = P("s3", 4, 0.55)
    cam = cam_path([(0, (220, 75, -50), (0, 15, -28), 1000), (T, (180, 65, -75), (0, 15, -32), 1000)], t)
    water3d(c, cam, t)
    tw = 0.7 * seg(t, tsl, tsl + 1.4); bo = 1.8 * (1 - seg(t, tsl, tsl + 0.9))
    wv = seg(t, P("s3", 1, 0), P("s3", 1, 0.4))
    dl = DL(cam); bridge3d(dl, t, tw, bo); wind3d(dl, t, 60, 0.2 + 0.4 * wv, 50 + 50 * wv); dl.draw(c)
    calendar(c, 200, 370, "NOV", "7", "1940", seg(t, 0, 0.3))
    hrs = 9.5 + 0.6 * seg(t, 0.3, P("s3", 3, 0.6))
    clock(c, 860, 360, 92, hrs, seg(t, 0, 0.3), "AFTER 10 AM" if t >= P("s3", 3, 0.3) else None)
    stamp(c, "~40 MPH WIND", W / 2, 600, DIM, wv * (1 - seg(t, P("s3", 3, 0), P("s3", 3, 0.2))), 54, -0.05)
    p = cam.p((0, DECK_Y + 2, -BW / 2))
    if p and t >= tsl - 0.3:
        k = seg(t, tsl - 0.3, tsl)
        glow(c, p[0], p[1], 70 * k + 25 * math.sin(t * 10) * k, ORANGE, 0.9 * (1 - seg(t, tsl + 2, tsl + 3)))
        stamp(c, "CABLE BAND SLIPS", W / 2, 600, ORANGE, k * (1 - seg(t, P("s3", 5, 0), P("s3", 5, 0.2))), 46, -0.05)
        if t >= P("s3", 5, 0):
            stamp(c, "BOUNCE → TWIST", W / 2, 600, ORANGE, seg(t, P("s3", 5, 0.2), P("s3", 5, 0.5)) * (1 - seg(t, P("s3", 6, 0), P("s3", 6, 0.2))), 50, -0.05)
    for i in range(2):
        v = seg(t, P("s3", 6 + i, 0), P("s3", 6 + i, 0.3))
        if v:
            x = -70 if i == 0 else 70
            th, _ = deck_pose(x, t, tw, 0)
            for s in (-1, 1):
                e = dpt(x, s, th, 0); sg = 1 if s * th >= 0 else -1
                pe = cam.p(e); pn = cam.p((e[0], e[1] + 5 * sg, e[2]))
                if pe and pn: arrow(c, pe[0], pe[1], pn[0], pn[1], ORANGE if sg > 0 else CYAN, v, 6, 20)
            text(c, "ONE SIDE UP" if i == 0 else "OTHER SIDE DOWN", W / 2, 560 + i * 66, 50, SG, True, ORANGE if i == 0 else CYAN, v, "c")

def s4(c, t, T):
    # the "wind test" diagram (clean v1-style 2D lab view)
    cx, cy = 540, 860
    amp = 0.12 + 0.5 * seg(t, P("s4", 3, 0), T)
    th = amp * math.sin(t * 4.2)
    text(c, "WIND TEST · DECK END-ON", W / 2, 470, 34, MONO, True, DIM, seg(t, 0, 0.3), "c")
    wind(c, t, 560, 1180, n=40, obst=(cx, cy, 320, 70), a=0.45)
    for k in range(4):
        ph = (t * 0.7 + k / 4) % 1
        x = cx + 340 + ph * 420; y = cy + (-90 if k % 2 else 90) + 20 * math.sin(t * 4.2)
        vortex(c, x, y, 50 + 40 * ph, -t * 8 * (1 if k % 2 else -1), ORANGE, 0.8 * (1 - ph) * seg(t, 0.2, 0.6))
    section(c, cx, cy, "girder", 123, th, ORANGE, 1, 600)
    if t > P("s4", 3, 0):
        r = 330; q0 = math.pi / 2; d = th * 2.2
        c.set_source_rgba(*CYAN, 0.9); c.set_line_width(7); c.new_path()
        c.arc(cx, cy, r, q0, q0 + d) if d > 0 else c.arc_negative(cx, cy, r, q0, q0 + d); c.stroke()
    rz = seg(t, P("s4", 0, 0.3), P("s4", 0, 0.6))
    stamp(c, "RESONANCE?", W / 2, 360, INK, rz * (1 - seg(t, P("s4", 2, 0), P("s4", 2, 0.2))), 64, -0.05)
    wr = seg(t, P("s4", 1, 0), P("s4", 1, 0.15)) * (1 - seg(t, P("s4", 2, 0), P("s4", 2, 0.2)))
    if wr: mark(c, W / 2, 340, False, wr, 2.2)
    stamp(c, "FLUTTER", W / 2, 360, ORANGE, seg(t, P("s4", 2, 0), P("s4", 2, 0.25)), 80, -0.05, SG)
    mt = seg(t, P("s4", 3, 0), P("s4", 3, 0.3))
    if mt:
        x0, y0, wbar = 200, 1260, 680
        c.set_source_rgba(*DIM, mt); c.set_line_width(3); rrect(c, x0, y0, wbar, 34, 10); c.stroke()
        c.set_source_rgba(*ORANGE, mt); rrect(c, x0 + 4, y0 + 4, (wbar - 8) * clamp(amp / 0.62), 26, 8); c.fill()
        text(c, "TWIST", x0 - 16, y0 + 28, 32, MONO, True, DIM, mt, "r")
    fi = seg(t, P("s4", 5, 0), P("s4", 5, 0.3))
    if fi: text(c, "TWIST → MORE WIND PUSH → BIGGER TWIST", W / 2, 1210, 34, MONO, True, ORANGE, fi, "c")

def s5(c, t, T):
    tbr = P("s5", 1, 0.05)
    cam = cam_path([(0, (-80, 5, -45), (5, 20, 0), 800), (T, (-70, 4, -55), (5, 16, 0), 800)], t)
    water3d(c, cam, t)
    dl = DL(cam); bridge3d(dl, t, 0.7 if t < tbr else 0.7 * (1 - seg(t, tbr, tbr + 3)), 0, tbr=tbr, car=True); dl.draw(c, 600)
    for k in range(3): splash3d(c, cam, CUT3[0] + 20 * k + 10, t, tbr + fall_hit(k), 1.3)
    clock(c, 860, 360, 92, 11 + 2 / 60, 1, None, ORANGE)
    stamp(c, "11:02 AM", 270, 360, ORANGE, seg(t, 0.05, 0.25), 66, -0.06, SG)
    dv = seg(t, tbr + 0.6, tbr + 0.9)
    pa, pb = cam.p((CUT3[0], DECK_Y + 6, -BW / 2)), cam.p((CUT3[1], DECK_Y + 6, -BW / 2))
    if dv and pa and pb:
        c.set_source_rgba(*ORANGE, dv); c.set_line_width(4); c.move_to(pa[0], pa[1]); c.line_to(pb[0], pb[1]); c.stroke()
        for pp in (pa, pb): c.move_to(pp[0], pp[1] - 16); c.line_to(pp[0], pp[1] + 16); c.stroke()
        text(c, "≈600 FT", (pa[0] + pb[0]) / 2, min(pa[1], pb[1]) - 24, 44, MONO, True, ORANGE, dv, "c")
    text(c, "A CAR LEFT ON IT WENT DOWN TOO", W / 2, 1190, 40, MONO, True, CYAN, seg(t, P("s5", 2, 0), P("s5", 2, 0.3)) * (1 - seg(t, P("s5", 3, 0), P("s5", 3, 0.2))), "c")
    text(c, "NO PEOPLE DIED", W / 2, 1250, 50, SG, True, INK, seg(t, P("s5", 3, 0), P("s5", 3, 0.3)), "c")

def s6(c, t, T):
    tt0 = P("s6", 3, 0)
    if t < tt0 + 0.3:
        a1 = 1 - seg(t, tt0, tt0 + 0.3)
        cam = cam_path([(0, (-30, 9, -30), (-2, -3.0, 0), 1100), (tt0, (-26, 4, -34), (-2, -3.5, 0), 1100)], t)
        dl = DL(cam)
        d = (8 + 25 * seg(t, 0.2, P("s6", 0, 0.8))) / 39 * BW
        piece3d(dl, t, "truss", d, CYAN, a1)
        gr = seg(t, P("s6", 1, 0), P("s6", 1, 0.3))
        for i in range(24):  # wind streaming THROUGH the open truss
            z = ((i * 0.37 + t * 0.6) % 1) * 30 - 15; x = -12 + (i * 0.618 % 1) * 24; y = -0.4 - (i * 0.414 % 1) * (d - 0.4)
            dl.line((x, y, z - 2.5), (x, y, z), DIM, 0.6 * a1, 1.6)
        dl.draw(c, 300)
        stamp(c, "1950: THE FIX", W / 2, 330, CYAN, seg(t, 0, 0.25) * a1, 60, -0.05, SG)
        pa, pb = cam.p((-14, 0, -BW / 2 - 1.2)), cam.p((-14, -d, -BW / 2 - 1.2))
        al = seg(t, P("s6", 0, 0.6), P("s6", 0, 0.9)) * a1
        if pa and pb and al:
            c.set_source_rgba(*CYAN, al); c.set_line_width(4); c.move_to(pa[0], pa[1]); c.line_to(pb[0], pb[1]); c.stroke()
            text(c, "33 FT", pb[0] - 20, (pa[1] + pb[1]) / 2, 48, MONO, True, CYAN, al, "r")
        if gr:
            for zz in (-0.47, 0.0, 0.47):
                p = cam.p((0, 0.3, zz * BW / 2))
                if p: glow(c, p[0], p[1], 40, CYAN, 0.8 * gr * a1)
            text(c, "OPEN GRATES", W / 2, 470, 40, MONO, True, CYAN, gr * a1, "c")
        sa = seg(t, P("s6", 2, 0), P("s6", 2, 0.3)) * a1
        if sa:
            x, y = W / 2, 1180; pp = 10 * math.sin(t * 8)
            c.set_source_rgba(*INK, sa); c.set_line_width(5); rrect(c, x - 140, y - 22, 150, 44, 8); c.stroke()
            c.move_to(x + 10, y); c.line_to(x + 90 + pp, y); c.stroke(); c.rectangle(x + 90 + pp, y - 26, 12, 52); c.fill()
            text(c, "SHOCK ABSORBERS", W / 2, y + 90, 36, MONO, True, INK, sa, "c")
    a2 = seg(t, tt0, tt0 + 0.3)
    if a2:  # wind tunnel with a 3D scale model inside
        x0, y0, x1, y1 = 100, 600, 980, 1100
        c.set_source_rgba(*INK, a2); c.set_line_width(5); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.stroke()
        c.save(); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.clip()
        cam = Cam((-120 + 30 * (t - tt0) / max(T - tt0, 1), 60, -260), (0, 18, 0), 520, 560, 860)
        dl = DL(cam); bridge3d(dl, t, 0.03, 0, D1950, True, CYAN, a2); wind3d(dl, t, 50, 0.5 * a2, 120); dl.draw(c)
        c.restore()
        for k in range(4):
            qq = t * 14 + k * math.pi / 2
            c.save(); c.translate(x0 + 70, (y0 + y1) / 2); c.rotate(qq); c.scale(1, 0.35)
            c.arc(80, 0, 80, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*DIM, 0.8 * a2); c.fill()
        text(c, "SCALE MODEL", 600, 1060, 30, MONO, True, CYAN, a2, "c")
        stamp(c, "WIND TUNNEL TEST", W / 2, 420, ORANGE, seg(t, tt0 + 0.1, tt0 + 0.35), 56, -0.05)
        stamp(c, "REQUIRED", W / 2, 1220, CYAN, seg(t, P("s6", 3, 0.5), P("s6", 3, 0.8)), 64, -0.08, SG)

def s7(c, t, T):
    hd = seg(t, 0, 0.2) * (1 - seg(t, P("s7", 4, 0), P("s7", 4, 0.2)))
    text(c, "REMEMBER THAT TWIST?", W / 2, 300, 60, SG, True, ORANGE, hd, "c")
    text(c, "SAME WIND", W / 2, 380, 40, MONO, True, DIM, seg(t, P("s7", 1, 0), P("s7", 1, 0.3)) * hd, "c")
    orb = t * 6
    for i, (cy, kind) in enumerate(((680, "girder"), (1110, "truss"))):
        E = (-45 + orb, 48, -175); cam = Cam(E, (0, 18, 0), 560, W / 2, cy)
        dl = DL(cam)
        if kind == "girder": bridge3d(dl, t, 0.7, 0, D1940, False, ORANGE)
        else: bridge3d(dl, t, 0.0, 0, D1950, True, CYAN, seg(t, P("s7", 2, 0), P("s7", 2, 0.3)) if t < P("s7", 2, 0.3) else 1)
        wind3d(dl, t, 26, 0.3); dl.draw(c)
    for lab, y, col, al in (("1940 · 8 FT SOLID", 860, ORANGE, 1), ("1950 · 33 FT OPEN", 1290, CYAN, seg(t, P("s7", 2, 0), P("s7", 2, 0.3)))):
        c.select_font_face(MONO, 0, 1); c.set_font_size(32); w = c.text_extents(lab)[4]
        c.set_source_rgba(0.02, 0.06, 0.12, 0.85 * al); rrect(c, 76, y - 32, w + 28, 46, 8); c.fill()
        text(c, lab, 90, y, 32, MONO, True, col, al)
    mark(c, 950, 850, False, seg(t, P("s7", 3, 0), P("s7", 3, 0.2)), 0.8)
    mark(c, 950, 1280, True, seg(t, P("s7", 3, 0), P("s7", 3, 0.2)), 0.8)
    stamp(c, "BUILT LIKE THAT", W / 2, 330, ORANGE, seg(t, P("s7", 5, 0.4), P("s7", 5, 0.75)), 66, -0.08, SG)

def s8(c, t, T):
    fade = seg(t, 0, .4)
    c.save(); c.translate(W / 2, 300); c.rotate(-0.06)
    c.set_source_rgba(*ORANGE, fade); c.set_line_width(4); rrect(c, -260, -48, 520, 84, 10); c.stroke()
    text(c, "BUILT LIKE THAT", 0, 12, 50, SG, True, ORANGE, fade, "c"); c.restore()
    ang = t * 0.35
    cam = Cam((-60 + 40 * math.sin(ang), 55, -200), (0, 20, 0), 560, W / 2, 560)
    dl = DL(cam); bridge3d(dl, t, 0, 0.8, D1950, True, CYAN, fade); dl.draw(c)
    text(c, "?", W / 2, 960 + 10 * math.sin(t * 3), 260, SG, True, ORANGE, seg(t, 0.1, 0.5), "c")
    yn = seg(t, P("s8", 1, 0), P("s8", 1, 0.3))
    for i, (lab, col) in enumerate((("YES", CYAN), ("NO", ORANGE))):
        x = 330 + i * 420; pop = 1 + 0.06 * math.sin(t * 6 + i * 3)
        c.save(); c.translate(x, 1090); c.scale(pop, pop)
        c.set_source_rgba(*col, yn); c.set_line_width(6); rrect(c, -130, -55, 260, 100, 20); c.stroke()
        text(c, lab, 0, 22, 64, SG, True, col, yn, "c"); c.restore()
    cm = seg(t, P("s8", 2, 0), P("s8", 2, 0.4))
    if cm:
        bx, by = W / 2 - 180, 1180
        c.set_source_rgba(*INK, cm); c.set_line_width(4); rrect(c, bx, by, 64, 48, 10); c.stroke()
        c.move_to(bx + 14, by + 48); c.line_to(bx + 10, by + 64); c.line_to(bx + 30, by + 48); c.stroke()
        text(c, "COMMENT BELOW", bx + 90, by + 38, 40, MONO, True, INK, cm)
    nx = seg(t, LEAD + DUR["s8"] + 0.3, LEAD + DUR["s8"] + 0.7)
    if nx:
        text(c, "NEXT:", W / 2, 1300, 34, MONO, True, DIM, nx, "c")
        text(c, "THE RAILS THAT BENT IN THE SUN", W / 2, 1350, 38, MONO, True, ORANGE, nx, "c")

SCENES = {"h": h, "q": q, "s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5, "s6": s6, "s7": s7, "s8": s8}
BG = make_bg()

# KICKS drive the sound effects only (v1 style since owner feedback after ep03: no shake, flash or punch-zoom)
KICKS = [("h", 1.2, 1.0), ("h", 1.2 + 0.94, 0.8), ("s2", ("ph", 2, 0.4), 0.5), ("s3", ("ph", 4, 0.55), 0.6),
         ("s4", ("ph", 1, 0.0), 0.5), ("s5", ("ph", 1, 0.05), 0.7), ("s5", ("ph", 1, 0.05 + 0.94 / 2.74), 1.0), ("s7", ("ph", 3, 0.0), 0.3)]
SRC = [("h", 2, "SOURCES: APS News · Wikipedia"), ("q", 2, "SOURCES: WSDOT · Live Science"), ("s1", 0, "SOURCES: APS News · Wikipedia"),
       ("s2", 1, "SOURCES: APS News · Wikipedia"), ("s3", 1, "SOURCES: Live Science · Wikipedia"),
       ("s3", 3, "SOURCES: APS News · Live Science · WSDOT"), ("s4", 0, "SOURCES: APS News · Wikipedia"),
       ("s5", 0, "SOURCES: WSDOT · APS News · Live Science"), ("s6", 0, "SOURCES: WSDOT · APS News"),
       ("s6", 3, "SOURCES: Live Science · Wikipedia")]

def _kt(key, at): return P(key, at[1], at[2]) if isinstance(at, tuple) else at

def camera(key, t, T):
    """v1 style (owner, after ep03): steady framing. Only a very slow push-in; KICKS are used for sound only."""
    return 1.0 + 0.015 * clamp(t / max(T, 0.1)), 0.0, 0.0, 0.0, 0.0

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
        picks = sys.argv[2:] or ["h:0", "h:0.6", "h:1.2", "h:1.6", "h:2.4", "h:5", "q:2", "s1:4", "s2:1", "s2:4", "s2:7.5", "s3:2", "s3:9.5", "s4:5", "s5:1", "s5:3.5", "s6:2", "s6:5", "s6:10", "s7:5", "s8:3"]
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
