"""Built Like That - Ep 3: Why are big bridges so thick? (Tacoma Narrows, 1940).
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
LEAD, TAIL = 0.25, 0.65
ORDER = ["h", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
EXTRA = {"h": 0.4, "s3": 0.2, "s5": 0.5, "s8": 1.8}
SCENE_T = {k: LEAD + DUR[k] + TAIL + EXTRA.get(k, 0) for k in ORDER}
HOT = {"thick", "this", "twisting", "apart", "galloping", "gertie", "bounced", "thin", "25", "8", "solid", "40", "storm", "slipped", "twisting", "up", "down", "resonance", "wrong", "flutter", "harder", "itself", "600", "33", "open", "wind", "tunnel", "steady", "reason", "comments", "yes", "no", "fell", "twist"}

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

# ---------- scenes ----------
def h(c, t, T):
    DY = 930
    tbr = P("h", 5, 0.45)                      # the centre span breaks on "apart!"
    tw = 0.55 + 0.2 * seg(t, 0, tbr)
    thf = math.cos(tbr * OMEGA) * tw
    wind(c, t, 600, 1080, n=26, a=0.4)
    water(c, t, DY + 150)
    broke = t >= tbr
    bridge(c, t, DY, tw if not broke else tw * 0.6, 0, snap=(430, 650) if t >= 1.45 else None,
           cut=CUT if broke else None, fall=(tbr, thf))
    burst(c, 540, DY - 120, t, 1.45, n=26, spread=420)   # hangers snap at 1.45 s
    splash(c, 540, DY + 150, t, tbr + 0.42)
    if t < 1.45:  # stress glow at the twisting quarter points
        for x in (410, 670): glow(c, x, DY, 70 + 20 * math.sin(t * 9), ORANGE, 0.55)
    text(c, "Why are big bridges", W / 2, 250, 92, rgb=INK, anchor="c")
    text(c, "so THICK?", W / 2, 385, 140, rgb=ORANGE, anchor="c")
    stamp(c, "SNAP!", 820, 560, ORANGE, seg(t, 1.45, 1.6) * (1 - seg(t, P("h", 2, 0), P("h", 2, 0.2))), 64, 0.1, SG)
    calendar(c, 200, 600, "NOV", "7", "1940", seg(t, P("h", 2, 0), P("h", 2, 0.25)))
    stamp(c, "BRAND NEW", 800, 600, CYAN, seg(t, P("h", 4, 0), P("h", 4, 0.3)) * (1 - seg(t, tbr, tbr + 0.2)), 46, 0.08)
    stamp(c, "COLLAPSE!", W / 2, 640, ORANGE, seg(t, tbr + 0.1, tbr + 0.3), 80, -0.08, SG)
    text(c, "WIND →", 90, 1230, 36, MONO, True, DIM, 0.9)

def s1(c, t, T):
    DY = 960
    water(c, t, DY + 150)
    bo = 14 + 30 * seg(t, P("s1", 2, 0), P("s1", 2, 0.5))
    bridge(c, t, DY, 0, bo)
    for k in range(3):  # cars riding the waves
        x = (180 + k * 300 + t * 110) % 920 + 80
        yo = bounce_at(x, t, bo); y = DY + yo - 22
        c.set_source_rgba(*CYAN, 1); rrect(c, x - 26, y - 14, 52, 22, 6); c.fill()
        c.set_source_rgba(*NAVY, 1); c.arc(x - 14, y + 9, 6, 0, 2 * math.pi); c.arc(x + 14, y + 9, 6, 0, 2 * math.pi); c.fill()
    calendar(c, 210, 380, "JUL", "1", "1940", seg(t, 0, 0.3))
    stamp(c, "OPEN!", 520, 360, CYAN, seg(t, P("s1", 0, 0.5), P("s1", 0, 0.7)), 60, -0.1, SG)
    gg = seg(t, P("s1", 1, 0.5), P("s1", 1, 0.8))
    if gg:
        c.save(); c.translate(W / 2, 560); c.rotate(0.06 * math.sin(t * 5))
        text(c, "GALLOPING GERTIE", 0, 0, 74, SG, True, ORANGE, gg, "c"); c.restore()
    if t > P("s1", 2, 0):
        for k in range(3):
            q = (t * 1.4 + k / 3) % 1
            arrow(c, 300 + k * 240, DY + 40 - 90 * q, 300 + k * 240, DY - 60 - 90 * q, ORANGE, 0.9 * (1 - q), 5, 18)
    text(c, "WIND →", 90, 1230, 36, MONO, True, DIM, seg(t, P("s1", 2, 0.3), P("s1", 2, 0.6)))
    wind(c, t, 640, 1080, n=18, a=0.35 * seg(t, P("s1", 2, 0), P("s1", 2, 0.4)))

def s2(c, t, T):
    t1 = P("s2", 1, 0)
    if t < t1 + 0.2:  # zoom into the thin deck
        z = seg(t, 0.2, t1 + 0.2); a = 1 - seg(t, t1, t1 + 0.2)
        c.save(); c.translate(540, 900); s_ = 1 + 1.6 * z; c.scale(s_, s_); c.translate(-540, -900)
        bridge(c, t, 900, 0, 6, a=a); c.restore()
        r = 120 + 30 * math.sin(t * 6)
        c.set_source_rgba(*ORANGE, a); c.set_line_width(6); c.arc(540, 900, r, 0, 2 * math.pi); c.stroke()
        stamp(c, "THIS THIN?!", 540, 560, ORANGE, a * seg(t, 0.1, 0.3), 72, -0.06, SG)
    cx, cy = 540, 820
    sv = seg(t, t1, t1 + 0.3)
    if sv:
        wind(c, t, 560, 1080, n=24, obst=(cx, cy, 260, 150), a=0.3 * sv)
        text(c, "CROSS-SECTION", W / 2, 330, 40, MONO, True, DIM, sv, "c")
        sq = seg(t, P("s2", 3, 0), P("s2", 3, 0.6))          # truss squashed to girder
        hp = 308 - (308 - 98) * sq
        if sq < 1:
            section(c, cx, cy, "truss", 308, 0, CYAN, sv * (1 - sq) * 0.9 + 0.1 * sv)
            dim_v(c, 830, cy - 154, cy + 154, "25 FT", CYAN, seg(t, t1 + 0.4, t1 + 0.8) * (1 - sq))
            text(c, "THE PLAN", W / 2, 1130, 52, SG, True, CYAN, sv * (1 - sq), "c")
        if t >= P("s2", 3, 0):
            section(c, cx, cy, "girder", hp, 0.04 * math.sin(t * 20) * (1 - sq), ORANGE, 1)
            if sq >= 1:
                section(c, cx, cy, "truss", 308, 0, CYAN, 0.18)
                dim_v(c, 830, cy - 49, cy + 49, "8 FT", ORANGE, seg(t, P("s2", 4, 0), P("s2", 4, 0.3)))
                text(c, "WHAT THEY BUILT", W / 2, 1130, 52, SG, True, ORANGE, 1, "c")
                text(c, "SOLID STEEL PLATE", W / 2, cy + 130, 32, MONO, True, ORANGE, seg(t, P("s2", 3, 0.5), P("s2", 3, 0.8)), "c")
        q = seg(t, P("s2", 2, 0), P("s2", 2, 0.3)) * (1 - seg(t, P("s2", 3, 0), P("s2", 3, 0.2)))
        if q: text(c, "?", 900, 600, 200, SG, True, ORANGE, q, "c")

def s3(c, t, T):
    DY = 980
    tsl = P("s3", 6, 0.55)                     # cable band slips
    tw = 0.62 * seg(t, tsl, tsl + 1.2)
    bo = 26 * (1 - seg(t, tsl, tsl + 0.8))
    wv = seg(t, P("s3", 2, 0), P("s3", 2, 0.4))
    wind(c, t, 620, 1120, n=36, a=0.15 + 0.45 * wv, speed=480 + 300 * wv)
    water(c, t, DY + 150)
    bridge(c, t, DY, tw, bo)
    calendar(c, 200, 370, "NOV", "7", "1940", seg(t, 0.4, 0.7))
    hrs = 9.4 + 0.7 * seg(t, 0.3, P("s3", 5, 0.6))
    clock(c, 860, 360, 92, hrs, seg(t, 0, 0.3), "AFTER 10 AM" if t >= P("s3", 5, 0.4) else None)
    stamp(c, "~40 MPH WIND", W / 2 - 20, 580, DIM, wv * (1 - seg(t, P("s3", 5, 0), P("s3", 5, 0.2))), 54, -0.05)
    ns = seg(t, P("s3", 4, 0), P("s3", 4, 0.3)) * (1 - seg(t, P("s3", 5, 0), P("s3", 5, 0.2)))
    if ns: text(c, "NOT EVEN A STORM", W / 2, 680, 46, MONO, True, ORANGE, ns, "c")
    if t >= tsl - 0.3:  # the mid-span cable band
        k = seg(t, tsl - 0.3, tsl)
        glow(c, 540 - ZX / 2, DY - 45 - ZY / 2, 90 * k + 30 * math.sin(t * 10) * k, ORANGE, 0.9 * (1 - seg(t, tsl + 1.5, tsl + 2.5)))
        lab = seg(t, tsl - 0.3, tsl) * (1 - seg(t, P("s3", 8, 0), P("s3", 8, 0.2)))
        stamp(c, "CABLE BAND SLIPS", W / 2, 570, ORANGE, lab, 46, -0.05)
    burst(c, 540 - ZX / 2, DY - 45, t, tsl, n=18, spread=300)
    if t >= P("s3", 7, 0):
        stamp(c, "BOUNCE → TWIST", W / 2, 570, ORANGE, seg(t, P("s3", 7, 0.3), P("s3", 7, 0.6)) * (1 - seg(t, P("s3", 8, 0), P("s3", 8, 0.2))), 50, -0.05)
    for i, (lab, up) in enumerate((("UP", True), ("DOWN", False))):
        v = seg(t, P("s3", 8 + i, 0), P("s3", 8 + i, 0.3))
        if v:
            x = 410 if i == 0 else 670
            ph = math.sin(t * OMEGA) * (1 if i == 0 else -1)
            arrow(c, x, DY - 60 * ph + (40 if ph > 0 else -40), x, DY - 60 * ph - (110 if ph > 0 else -110) * 1, ORANGE, v, 8, 26)
            text(c, "ONE SIDE UP" if i == 0 else "OTHER SIDE DOWN", W / 2, 540 + i * 66, 50, SG, True, ORANGE if i == 0 else CYAN, v, "c")

def s4(c, t, T):
    cx, cy = 540, 860
    amp = 0.12 + 0.5 * seg(t, P("s4", 4, 0), T)
    th = amp * math.sin(t * 4.2)
    wind(c, t, 560, 1180, n=40, obst=(cx, cy, 320, 70), a=0.45)
    for k in range(4):  # vortices shed behind the deck, alternating above/below
        ph = (t * 0.7 + k / 4) % 1
        x = cx + 340 + ph * 420; y = cy + (-90 if k % 2 else 90) + 20 * math.sin(t * 4.2)
        vortex(c, x, y, 50 + 40 * ph, -t * 8 * (1 if k % 2 else -1), ORANGE, 0.8 * (1 - ph) * seg(t, 0.2, 0.6))
    section(c, cx, cy, "girder", 123, th, ORANGE, 1, 600)
    # growing twist arcs
    if t > P("s4", 4, 0):
        r = 330; q0 = math.pi / 2; d = th * 2.2
        c.set_source_rgba(*CYAN, 0.9); c.set_line_width(7); c.new_path()
        c.arc(cx, cy, r, q0, q0 + d) if d > 0 else c.arc_negative(cx, cy, r, q0, q0 + d); c.stroke()
        ex, ey = cx + r * math.cos(q0 + d), cy + r * math.sin(q0 + d)
        glow(c, ex, ey, 40, CYAN, 0.8)
    rz = seg(t, P("s4", 1, 0), P("s4", 1, 0.3))
    stamp(c, "RESONANCE?", W / 2, 360, INK, rz * (1 - seg(t, P("s4", 3, 0), P("s4", 3, 0.2))), 64, -0.05)
    wr = seg(t, P("s4", 2, 0), P("s4", 2, 0.15)) * (1 - seg(t, P("s4", 3, 0), P("s4", 3, 0.2)))
    if wr: mark(c, W / 2, 340, False, wr, 2.2)
    stamp(c, "FLUTTER", W / 2, 360, ORANGE, seg(t, P("s4", 3, 0), P("s4", 3, 0.25)), 80, -0.05, SG)
    mt = seg(t, P("s4", 4, 0), P("s4", 4, 0.3))
    if mt:  # amplitude meter
        x0, y0, wbar = 200, 1260, 680
        c.set_source_rgba(*DIM, mt); c.set_line_width(3); rrect(c, x0, y0, wbar, 34, 10); c.stroke()
        f = clamp(abs(amp) / 0.62)
        c.set_source_rgba(*ORANGE, mt); rrect(c, x0 + 4, y0 + 4, (wbar - 8) * f, 26, 8); c.fill()
        text(c, "TWIST", x0 - 16, y0 + 28, 32, MONO, True, DIM, mt, "r")
    fi = seg(t, P("s4", 6, 0), P("s4", 6, 0.3))
    if fi:
        text(c, "TWIST → WIND PUSH → BIGGER TWIST", W / 2, 1220, 38, MONO, True, ORANGE, fi, "c")

def s5(c, t, T):
    DY = 930
    tbr = P("s5", 1, 0.1)
    tw = 0.7
    thf = math.cos(tbr * OMEGA) * tw
    broke = t >= tbr
    wind(c, t, 620, 1080, n=24, a=0.35)
    water(c, t, DY + 150)
    bridge(c, t, DY, tw if not broke else 0.4 * (1 - seg(t, tbr, tbr + 3)) + 0.1, 0,
           snap=(470, 610) if broke else None, cut=CUT if broke else None, fall=(tbr, thf))
    splash(c, 540, DY + 150, t, tbr + 0.42)
    clock(c, 860, 360, 92, 11 + 2 / 60, 1, None, ORANGE)
    stamp(c, "11:02", 260, 360, ORANGE, seg(t, 0.05, 0.25), 70, -0.06, SG)
    dv = seg(t, tbr + 0.5, tbr + 0.8)
    if dv:
        c.set_source_rgba(*ORANGE, dv); c.set_line_width(3)
        c.move_to(CUT[0], DY - 220); c.line_to(CUT[1], DY - 220); c.move_to(CUT[0], DY - 236); c.line_to(CUT[0], DY - 204)
        c.move_to(CUT[1], DY - 236); c.line_to(CUT[1], DY - 204); c.stroke()
        text(c, "≈600 FT", 540, DY - 250, 44, MONO, True, ORANGE, dv, "c")
    text(c, "NO PEOPLE DIED", W / 2, 560, 52, SG, True, INK, seg(t, P("s5", 2, 0), P("s5", 2, 0.3)), "c")

def s6(c, t, T):
    tt0 = P("s6", 3, 0)
    a1 = 1 - seg(t, tt0, tt0 + 0.3)
    cx, cy = 540, 820
    if a1 > 0:
        stamp(c, "1950: THE FIX", W / 2, 320, CYAN, seg(t, 0, 0.25) * a1, 60, -0.05, SG)
        gr = seg(t, P("s6", 1, 0), P("s6", 1, 0.3))
        wind(c, t, 560, 1100, n=36, obst=(cx, cy, 260, 120), a=0.45 * a1, through=gr > 0.5)
        hp = 98 + (406 - 98) * seg(t, 0.3, P("s6", 0, 0.8))
        section(c, cx, cy, "girder", 98, 0, ORANGE, 0.25 * a1 * (1 - seg(t, 0.3, 0.8)))
        section(c, cx, cy, "truss", hp, 0.02 * math.sin(t * 3), CYAN, a1)
        dim_v(c, 830, cy - hp / 2, cy + hp / 2, "33 FT", CYAN, seg(t, P("s6", 0, 0.6), P("s6", 0, 0.9)) * a1)
        if gr:
            for x in (-104, 0, 104):
                glow(c, cx + x, cy - hp / 2 + 12, 40, CYAN, 0.8 * gr * a1)
                arrow(c, cx + x, cy - hp / 2 - 90, cx + x, cy - hp / 2 + 60, CYAN, gr * a1, 5, 16)
            text(c, "OPEN GRATES", W / 2, cy - hp / 2 - 110, 40, MONO, True, CYAN, gr * a1, "c")
        sa = seg(t, P("s6", 2, 0), P("s6", 2, 0.3)) * a1
        if sa:  # shock absorber icon
            x, y = W / 2, 1180; p = 10 * math.sin(t * 8)
            c.set_source_rgba(*INK, sa); c.set_line_width(5); rrect(c, x - 140, y - 22, 150, 44, 8); c.stroke()
            c.move_to(x + 10, y); c.line_to(x + 90 + p, y); c.stroke(); c.rectangle(x + 90 + p, y - 26, 12, 52); c.fill()
            text(c, "SHOCK ABSORBERS", W / 2, y + 90, 36, MONO, True, INK, sa, "c")
    a2 = seg(t, tt0, tt0 + 0.3)
    if a2:  # wind tunnel
        x0, y0, x1, y1 = 120, 640, 960, 1060
        c.set_source_rgba(*INK, a2); c.set_line_width(5); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.stroke()
        for k in range(4):  # fan
            q = t * 14 + k * math.pi / 2
            c.save(); c.translate(x0 + 70, (y0 + y1) / 2); c.rotate(q); c.scale(1, 0.35)
            c.arc(80, 0, 80, 0, 2 * math.pi); c.restore(); c.set_source_rgba(*DIM, 0.8 * a2); c.fill()
        c.set_source_rgba(*INK, a2); c.arc(x0 + 70, (y0 + y1) / 2, 18, 0, 2 * math.pi); c.fill()
        c.save(); c.rectangle(x0, y0, x1 - x0, y1 - y0); c.clip()
        wind(c, t, y0 + 30, y1 - 30, n=30, obst=(620, 850, 150, 40), a=0.6 * a2, speed=700)
        c.restore()
        c.save(); c.translate(620, 850); c.scale(0.45, 0.45); c.translate(-540, -930)
        bridge(c, t, 930, 0.03, 0, deck="truss", rgb=CYAN, a=a2); c.restore()
        text(c, "SCALE MODEL", 620, 1010, 30, MONO, True, CYAN, a2, "c")
        stamp(c, "WIND TUNNEL TEST", W / 2, 400, ORANGE, seg(t, tt0 + 0.1, tt0 + 0.35), 56, -0.05)
        stamp(c, "REQUIRED", W / 2, 1200, CYAN, seg(t, P("s6", 4, 0.3), P("s6", 4, 0.6)), 64, -0.08, SG)

def s7(c, t, T):
    hd = seg(t, 0, 0.2) * (1 - seg(t, P("s7", 4, 0), P("s7", 4, 0.2)))
    text(c, "REMEMBER THAT TWIST?", W / 2, 300, 60, SG, True, ORANGE, hd, "c")
    text(c, "SAME WIND", W / 2, 380, 40, MONO, True, DIM, seg(t, P("s7", 1, 0), P("s7", 1, 0.3)) * hd, "c")
    wind(c, t, 430, 1280, n=40, a=0.35)
    for i, (y, kind) in enumerate(((640, "girder"), (1080, "truss"))):
        c.save(); c.translate(540, y); c.scale(0.8, 0.8); c.translate(-540, -930)
        if kind == "girder": bridge(c, t, 930, 0.6, 0, rgb=ORANGE)
        else: bridge(c, t, 930, 0.0, 0, deck="truss", rgb=CYAN, a=seg(t, P("s7", 2, 0), P("s7", 2, 0.3)) if t < P("s7", 2, 0.3) else 1)
        c.restore()
    for lab, y, col, al in (("1940 · 8 FT SOLID", 790, ORANGE, 1), ("1950 · 33 FT OPEN", 1240, CYAN, seg(t, P("s7", 2, 0), P("s7", 2, 0.3)))):
        c.select_font_face(MONO, 0, 1); c.set_font_size(32); w = c.text_extents(lab)[4]
        c.set_source_rgba(0.02, 0.06, 0.12, 0.85 * al); rrect(c, 76, y - 32, w + 28, 46, 8); c.fill()
        text(c, lab, 90, y, 32, MONO, True, col, al)
    mark(c, 960, 760, False, seg(t, P("s7", 3, 0), P("s7", 3, 0.2)), 0.8)
    mark(c, 960, 1200, True, seg(t, P("s7", 3, 0), P("s7", 3, 0.2)), 0.8)
    stamp(c, "BUILT LIKE THAT", W / 2, 330, ORANGE, seg(t, P("s7", 5, 0.4), P("s7", 5, 0.75)), 66, -0.08, SG)

def s8(c, t, T):
    fade = seg(t, 0, .4)
    c.save(); c.translate(W / 2, 300); c.rotate(-0.06)
    c.set_source_rgba(*ORANGE, fade); c.set_line_width(4); rrect(c, -260, -48, 520, 84, 10); c.stroke()
    text(c, "BUILT LIKE THAT", 0, 12, 50, SG, True, ORANGE, fade, "c"); c.restore()
    c.save(); c.translate(540, 560); c.scale(0.6, 0.6); c.translate(-540, -930)
    bridge(c, t, 930, 0, 16, a=fade); c.restore()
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

SCENES = {"h": h, "s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5, "s6": s6, "s7": s7, "s8": s8}
BG = make_bg()

KICKS = [("h", 1.45, 1.0), ("h", ("ph", 5, 0.45), 0.6), ("h", ("ph", 5, 0.45 + 0.42 / 0.9), 1.0), ("s1", ("ph", 0, 0.6), 0.3),
         ("s2", ("ph", 3, 0.6), 0.7), ("s3", ("ph", 6, 0.55), 0.7), ("s4", ("ph", 2, 0.0), 0.6), ("s5", ("ph", 1, 0.1), 0.6), ("s5", ("ph", 1, 0.1 + 0.42 / 2.17), 1.0),
         ("s6", 0.05, 0.3), ("s7", ("ph", 3, 0.0), 0.3)]
SRC = [("h", 2, "SOURCES: WSDOT · Live Science"), ("s1", 0, "SOURCES: APS News · Wikipedia"),
       ("s2", 1, "SOURCES: APS News · Wikipedia"), ("s3", 2, "SOURCES: Live Science · Wikipedia"),
       ("s3", 5, "SOURCES: APS News · Live Science · WSDOT"), ("s4", 1, "SOURCES: APS News · Wikipedia"),
       ("s5", 0, "SOURCES: WSDOT · APS News · Live Science"), ("s6", 0, "SOURCES: WSDOT · APS News"),
       ("s6", 3, "SOURCES: Live Science · Wikipedia")]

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
        picks = sys.argv[2:] or ["h:0", "h:1.5", "h:3", "h:7.3", "s1:3", "s1:5.5", "s2:0.8", "s2:3", "s2:7", "s3:3", "s3:7.5", "s3:11.5", "s4:2.6", "s4:6", "s4:9", "s5:2.5", "s5:5", "s6:2.5", "s6:5.5", "s6:9.5", "s7:2", "s7:7.5", "s8:2", "s8:6"]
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
