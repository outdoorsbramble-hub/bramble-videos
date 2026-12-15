"""Built Like That - Ep 1: Why are plane windows round?  Blueprint style, 1080x1920 @30.
Usage: python3 render.py stills   -> key frames as PNG
       python3 render.py video    -> one mp4 per scene in scenes/
"""
import sys, os, json, math, subprocess
import cairocffi as cairo

W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255)
INK = (0.918, 0.949, 1.0)
DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239)
CYAN = (0.435, 0.827, 1.0)
SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__))
DUR = json.load(open(f"{HERE}/voice/dur.json"))
LINES = json.load(open(f"{HERE}/voice/lines.json"))
LEAD, TAIL = 0.25, 0.7
ORDER = ["i", "h", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]
SCENE_T = {k: LEAD + DUR[k] + (0.9 if k == "h" else TAIL) + (1.2 if k == "s8" else 0) for k in ORDER}
HOT = {"square?", "balloon,", "corner,", "piles", "1954,", "tank,", "split.", "corner", "curves.", "reason.", "1954,", "mid-air,", "corner.", "grounded.", "comments.", "oval", "round?", "apart.", "matter"}

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x):
    x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else float(t >= a)

# ---------- background (drawn once) ----------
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
    txt = "DWG No. 001"; e = c.text_extents(txt); c.move_to(W - 72 - e[4], 116); c.show_text(txt)
    c.move_to(72, 132); c.line_to(W - 72, 132); c.set_line_width(1.5); c.stroke()
    return s

# ---------- helpers ----------
def text(c, s, x, y, size, face=SG, bold=True, rgb=INK, a=1.0, anchor="l"):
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
        elif kind == cairo.PATH_LINE_TO:
            L += math.dist(last, pts); last = pts
        elif kind == cairo.PATH_CLOSE_PATH and last and start:
            L += math.dist(last, start); last = start
    return L

def reveal(c, p, rgb=INK, a=1.0, lw=4):
    """stroke the current path, only the first fraction p of it"""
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

def window(c, cx, cy, w, h, r, p=1.0, rgb=INK, lw=5):
    rrect(c, cx - w / 2, cy - h / 2, w, h, r); reveal(c, p, rgb, 1, lw)
    rrect(c, cx - w / 2 + 18, cy - h / 2 + 18, w - 36, h - 36, max(r - 14, 2)); reveal(c, p, rgb, 0.45, lw - 2)

def streamlines(c, cx, cy, w, h, r, t, hot, n=11, spread=560, rgb=None, a=1.0):
    """dashed stress lines flowing round a hole; dashes move with t"""
    for i in range(n):
        y0 = cy + (i - (n - 1) / 2) * (h + 140) / (n - 1) * 1.15
        d = y0 - cy; side = 1 if d >= 0 else -1
        near = clamp(1 - (abs(d) - h / 2) / 240) if abs(d) > 1 else 1
        c.new_path()
        for k in range(0, 121):
            x = cx - spread / 2 + spread * k / 120
            u = (x - cx) / (w / 2 + 70)
            bump = math.exp(-u ** 4 * (1.6 if r < 30 else 0.9))
            need = max(0, h / 2 + 26 - abs(d))
            y = y0 + side * (need * bump + 40 * near * bump * 0.5)
            if k == 0: c.move_to(x, y)
            else: c.line_to(x, y)
        col = rgb or (ORANGE if (hot and near > 0.6) else CYAN)
        c.set_source_rgba(*col, a * (0.55 + 0.45 * near)); c.set_line_width(3 if near < .6 else 4)
        c.set_dash([22, 16], -t * 90); c.stroke()
    c.set_dash([])

# ---------- captions ----------
def chunks(key):
    words = LINES[key].split(); out = []; cur = []
    for w in words:
        cur.append(w)
        if len(" ".join(cur)) >= 14 or w[-1] in ".,?":
            out.append(cur); cur = []
    if cur: out.append(cur)
    tot = sum(len(" ".join(x)) + 3 for x in out); acc = 0; res = []
    for ch in out:
        l = len(" ".join(ch)) + 3
        res.append((LEAD + DUR[key] * acc / tot, LEAD + DUR[key] * (acc + l) / tot, ch)); acc += l
    return res

CH = {k: chunks(k) for k in ORDER}

def caption(c, key, t):
    for a, b, ch in CH[key]:
        if a <= t < b + (0.35 if ch is CH[key][-1][2] else 0):
            pop = 0.86 + 0.14 * ease((t - a) / 0.12)
            c.select_font_face(SG, 0, 1); size = 70 * pop; c.set_font_size(size)
            sp = c.text_extents(" ")[4]
            widths = [c.text_extents(w)[4] for w in ch]; tw = sum(widths) + sp * (len(ch) - 1)
            x = W / 2 - tw / 2; y = 1430
            c.set_source_rgba(0.02, 0.06, 0.12, 0.82); rrect(c, x - 30, y - size * 0.95, tw + 60, size * 1.35, 18); c.fill()
            for w, ww in zip(ch, widths):
                c.set_source_rgb(*(ORANGE if w in HOT else INK)); c.move_to(x, y); c.show_text(w); x += ww + sp
            return

# ---------- scenes ----------
def s1(c, t, T):
    v = DUR["s1"]; q = LEAD + v * 0.42
    for i, (ln, y) in enumerate((("Why does a", 400), ("corner", 500))):
        text(c, ln, W / 2, y, 92, a=seg(t, q + i * 0.3, q + 0.3 + i * 0.3), anchor="c")
    a = seg(t, q + 0.7, q + 1.0)
    if a: text(c, "matter?", W / 2, 610, 104, rgb=ORANGE, a=a, anchor="c")
    p = seg(t, 0.0, 0.5); r = 6 + 120 * seg(t, LEAD + v * 0.85, LEAD + v + 0.5)
    window(c, W / 2, 1010, 340, 440, r, p, INK if r < 60 else CYAN)
    if r < 40:
        hot = seg(t, 0.3, LEAD + v * 0.3)
        for dx in (-170, 170):
            for dy in (-220, 220): glow(c, W / 2 + dx, 1010 + dy, 30 + 50 * hot, ORANGE, 0.4 + 0.5 * hot)
        cr = seg(t, 0.4, LEAD + v * 0.35)
        c.new_path(); x, y = W / 2 + 170, 1010 - 220; c.move_to(x, y)
        for dx, dy in [(16, -12), (8, -14), (18, -6), (10, -16), (14, -8)]: x += dx * 1.5; y += dy * 1.5; c.line_to(x, y)
        reveal(c, cr, ORANGE, 1, 5)
    text(c, "FIG. 1", W / 2, 1290, 26, MONO, False, DIM, p, "c")

def intro(c, t, T):
    v = DUR["i"]
    for ln, y, col in (("Why are plane", 330, INK), ("windows", 450, INK), ("round?", 590, ORANGE)):
        text(c, ln, W / 2, y, 120 if col is INK else 140, rgb=col, anchor="c")
    tear = seg(t, LEAD + v * 0.68, LEAD + v * 0.95)
    shake = 6 * tear * math.sin(t * 60) if tear < 1 else 0
    lx, rx, cy, w, h = 300, 780, 930, 260, 340
    c.save(); c.translate(shake, 0)
    window(c, lx, cy, w, h, 4, 1, INK)
    pulse = 0.85 + 0.15 * math.sin(t * 6)
    for dx in (-w / 2, w / 2):
        for dy in (-h / 2, h / 2): glow(c, lx + dx, cy + dy, (40 + 60 * tear) * pulse, ORANGE, 0.55 + 0.4 * tear)
    c.new_path(); x, y = lx + w / 2, cy - h / 2; c.move_to(x, y)
    for dx, dy in [(-14, 16), (-8, 18), (-16, 12), (-6, 20), (-14, 14), (-8, 18), (-12, 16), (-10, 18)]:
        x += dx * 1.6; y += dy * 1.6; c.line_to(x, y)
    reveal(c, 0.25 + 0.75 * tear, ORANGE, 1, 6)
    c.restore()
    window(c, rx, cy, w, h, 105, 1, CYAN)
    c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_width(12)
    c.set_source_rgb(*ORANGE); c.move_to(lx - 34, 1160); c.line_to(lx + 34, 1228); c.move_to(lx + 34, 1160); c.line_to(lx - 34, 1228); c.stroke()
    c.set_source_rgb(*CYAN); c.move_to(rx - 40, 1194); c.line_to(rx - 8, 1226); c.line_to(rx + 44, 1160); c.stroke()
    c.set_line_cap(cairo.LINE_CAP_BUTT)
    c.save(); c.translate(W / 2, 1318); c.rotate(-0.04)
    c.set_source_rgba(*NAVY, 0.9); rrect(c, -340, -46, 680, 74, 10); c.fill()
    c.set_source_rgb(*ORANGE); c.set_line_width(4); rrect(c, -340, -46, 680, 74, 10); c.stroke()
    text(c, "WHY IS IT BUILT LIKE THAT?", 0, 6, 38, MONO, True, ORANGE, 1, "c"); c.restore()

def hook(c, t, T):
    v = DUR["h"]; x0, y0 = 90, 820
    crack = seg(t, 0.3, LEAD + v * 0.55); split = seg(t, LEAD + v * 0.55, LEAD + v * 0.95)
    sx = x0 + 150 + 4 * 50 + 26
    for side in (-1, 1):
        c.save()
        c.translate(sx + side * 60 * split, y0 + split * (80 if side > 0 else 40)); c.rotate(side * 0.16 * split); c.translate(-sx, -y0)
        if side < 0: c.rectangle(-200, 0, sx + 200, H)
        else: c.rectangle(sx, 0, W, H)
        c.clip()
        comet_path(c, x0, y0, 1.0); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); reveal(c, 1, INK, 1, 5)
        c.move_to(x0 + 330, y0 + 30); c.line_to(x0 + 560, y0 + 30); c.line_to(x0 + 620, y0 + 110); c.line_to(x0 + 470, y0 + 110); c.close_path()
        reveal(c, 1, INK, .8, 4)
        for i in range(11):
            c.set_source_rgba(*CYAN, 1); c.rectangle(x0 + 150 + i * 50, y0 - 30, 26, 26); c.fill()
        if split > 0.02:
            c.new_path(); yy = y0 - 60
            c.move_to(sx, yy)
            for j, dx in enumerate((-10, 8, -6, 10, -8, 6, -10, 8)): c.line_to(sx + dx * split * 1.5, yy + (j + 1) * 16)
            c.set_source_rgba(*ORANGE, split); c.set_line_width(5); c.stroke()
        c.restore()
    glow(c, sx, y0 - 30, 50 + 120 * crack, ORANGE, 0.35 + 0.6 * crack)
    if crack and split < 0.05:
        c.new_path(); c.move_to(sx, y0 - 30); x, y = sx, y0 - 30
        for dx, dy in [(4, -8), (-6, -8), (6, -6), (-4, 18), (6, 20), (-4, 22), (5, 20), (-3, 18)]:
            x += dx * 1.4; y += dy * 1.4; c.line_to(x, y)
        reveal(c, crack, ORANGE, 1, 5)
    for k in range(16):
        a = k * 0.4 + 0.3; d = 40 + (180 + 25 * (k % 5)) * split
        if split > 0.02:
            c.set_source_rgba(*INK, (1 - split * 0.6)); c.rectangle(sx + d * math.cos(a) * 0.8, y0 - 20 + d * math.sin(a) * 0.6, 8, 8); c.fill()
    text(c, "1954", W / 2, 520, 140, MONO, True, ORANGE, seg(t, 0.0, 0.3), "c")
    wy = seg(t, LEAD + v + 0.1, LEAD + v + 0.45)
    if wy: text(c, "WHY?", W / 2, 1180, 150, SG, True, INK, wy, "c")

def s2(c, t, T):
    v0 = LEAD; v1 = LEAD + DUR["s2"]
    up = seg(t, v0 + 0.3, v0 + 4.0); down = seg(t, v1 - 2.6, v1 - 0.6)
    pr = up * (1 - down)
    cx, cy, R0 = W / 2, 800, 300; R = R0 * (1 + 0.08 * pr)
    fade = seg(t, 0, 0.35)
    c.arc(cx, cy, R, 0, 2 * math.pi); reveal(c, fade, INK, 1, 6)
    c.arc(cx, cy, R - 26, 0, 2 * math.pi); reveal(c, fade, INK, .45, 3)
    fy = cy + R * 0.35; half = math.sqrt(max(R ** 2 - (fy - cy) ** 2, 0)) - 30
    c.move_to(cx - half, fy); c.line_to(cx + half, fy); reveal(c, fade, INK, .8, 4)
    for i in range(-2, 3):
        x = cx + i * 95; c.set_source_rgba(*DIM, .6 * fade); c.set_line_width(3)
        rrect(c, x - 28, fy - 90, 56, 82, 10); c.stroke()
    for ang in (-150, -30, 0, 180):
        a = math.radians(ang); wx, wy = cx + (R - 13) * math.cos(a), cy + (R - 13) * math.sin(a)
        c.save(); c.translate(wx, wy); c.rotate(a); rrect(c, -10, -26, 20, 52, 9); c.set_source_rgba(*CYAN, fade); c.fill(); c.restore()
    for k in range(12):
        a = math.radians(k * 30 + 15)
        r1 = R + 30; r2 = R + 30 + 90 * pr
        if pr > 0.05:
            arrow(c, cx + r1 * math.cos(a), cy + r1 * math.sin(a), cx + r2 * math.cos(a), cy + r2 * math.sin(a), ORANGE, pr, 5, 20)
    alt = int(round(35000 * pr / 500) * 500)
    text(c, f"ALTITUDE  {alt:,} FT", 90, 300, 34, MONO, True, DIM, fade)
    text(c, "CABIN PRESSURE", 90, 350, 34, MONO, True, ORANGE if pr > .5 else DIM, fade)
    bw = 300; c.set_source_rgba(*DIM, fade); c.set_line_width(2); c.rectangle(500, 326, bw, 28); c.stroke()
    c.set_source_rgba(*ORANGE, fade); c.rectangle(504, 330, (bw - 8) * pr, 20); c.fill()
    lab = "LANDING" if down > 0.15 else ("CLIMBING" if pr < 0.98 else "CRUISE")
    text(c, lab, W / 2, 1230, 30, MONO, True, DIM, fade, "c")

def s3(c, t, T):
    cx, cy, w, h = W / 2, 800, 300, 380
    fade = seg(t, 0, .35)
    c.set_source_rgba(*DIM, .08 * fade); c.rectangle(160, 420, 760, 760); c.fill()
    c.set_source_rgba(*DIM, .5 * fade); c.set_line_width(2); c.rectangle(160, 420, 760, 760); c.stroke()
    text(c, "ALUMINIUM SKIN", 170, 405, 26, MONO, False, DIM, fade)
    streamlines(c, cx, cy, w, h, 4, t, hot=False, spread=760, a=fade * seg(t, .2, 1.2))
    c.set_source_rgb(*NAVY); rrect(c, cx - w / 2, cy - h / 2, w, h, 4); c.fill()
    window(c, cx, cy, w, h, 4, seg(t, 0.1, 1.0))
    heat = seg(t, LEAD + DUR["s3"] * 0.45, LEAD + DUR["s3"] * 0.9)
    pulse = 0.85 + 0.15 * math.sin(t * 7)
    for dx in (-w / 2, w / 2):
        for dy in (-h / 2, h / 2):
            glow(c, cx + dx, cy + dy, (40 + 90 * heat) * pulse, ORANGE, 0.25 + 0.7 * heat)
    if heat > .1:
        text(c, "HOT SPOT", cx + w / 2 + 44, cy - h / 2 - 70, 30, MONO, True, ORANGE, heat)
        c.set_source_rgba(*ORANGE, heat); c.set_line_width(2)
        c.move_to(cx + w / 2 + 14, cy - h / 2 - 14); c.line_to(cx + w / 2 + 40, cy - h / 2 - 62); c.stroke()
    text(c, "STRESS LINES", 170, 1225, 26, MONO, False, CYAN, fade)

def comet_path(c, x0, y0, s):
    """side profile of a 1950s four-engine jetliner, simplified"""
    c.new_path()
    c.move_to(x0, y0)
    c.curve_to(x0 + 20 * s, y0 - 40 * s, x0 + 70 * s, y0 - 52 * s, x0 + 130 * s, y0 - 52 * s)
    c.line_to(x0 + 700 * s, y0 - 52 * s)
    c.line_to(x0 + 820 * s, y0 - 190 * s); c.line_to(x0 + 880 * s, y0 - 190 * s)
    c.line_to(x0 + 860 * s, y0 - 40 * s); c.line_to(x0 + 900 * s, y0 - 30 * s)
    c.line_to(x0 + 900 * s, y0 - 10 * s)
    c.curve_to(x0 + 820 * s, y0 + 20 * s, x0 + 760 * s, y0 + 40 * s, x0 + 700 * s, y0 + 46 * s)
    c.line_to(x0 + 130 * s, y0 + 46 * s)
    c.curve_to(x0 + 60 * s, y0 + 46 * s, x0 + 10 * s, y0 + 30 * s, x0, y0)
    c.close_path()

def s4(c, t, T):
    x0, y0, s = 90, 820, 1.0
    p = seg(t, 0.05, 2.2)
    comet_path(c, x0, y0, s); reveal(c, p, INK, 1, 5)
    c.move_to(x0 + 330, y0 + 30); c.line_to(x0 + 560, y0 + 30); c.line_to(x0 + 620, y0 + 110); c.line_to(x0 + 470, y0 + 110); c.close_path()
    reveal(c, seg(t, 1.0, 2.4), INK, .8, 4)
    wp = seg(t, 1.2, 2.6)
    for i in range(11):
        c.set_source_rgba(*CYAN, wp); c.rectangle(x0 + 150 + i * 50, y0 - 30, 26, 26); c.fill()
    a = seg(t, 0.6, 1.2)
    text(c, "DE HAVILLAND COMET", 90, 520, 48, SG, True, INK, a)
    text(c, "FIRST JET AIRLINER · 1952", 90, 570, 30, MONO, False, DIM, a)
    st = seg(t, LEAD + 0.1, LEAD + 0.6)
    if st:
        c.save(); c.translate(820, 470); c.rotate(-0.12); sc = 1.25 - 0.25 * st; c.scale(sc, sc)
        c.set_source_rgba(*ORANGE, st); c.set_line_width(4); rrect(c, -110, -52, 220, 90, 10); c.stroke()
        text(c, "1954", 0, 18, 64, MONO, True, ORANGE, st, "c"); c.restore()
    gr = seg(t, LEAD + DUR["s4"] * 0.75, LEAD + DUR["s4"] * 0.92)
    if gr:
        c.save(); c.translate(W / 2, 760); c.rotate(-0.1); sc = 1.3 - 0.3 * gr; c.scale(sc, sc)
        c.set_source_rgba(*NAVY, 0.85 * gr); rrect(c, -300, -66, 600, 112, 12); c.fill()
        c.set_source_rgba(*ORANGE, gr); c.set_line_width(5); rrect(c, -300, -66, 600, 112, 12); c.stroke()
        text(c, "FLEET GROUNDED", 0, 18, 62, MONO, True, ORANGE, gr, "c"); c.restore()
    dp = seg(t, 1.6, 2.4)
    if dp:
        c.set_source_rgba(*DIM, dp); c.set_line_width(2)
        c.move_to(x0, 1000); c.line_to(x0 + 900, 1000); c.move_to(x0, 985); c.line_to(x0, 1015); c.move_to(x0 + 900, 985); c.line_to(x0 + 900, 1015); c.stroke()
    text(c, "PRESSURISED CABIN · SQUARE-CORNERED OPENINGS", W / 2, 1120, 25, MONO, False, DIM, seg(t, 2.0, 2.6), "c")

def s5(c, t, T):
    fade = seg(t, 0, .4)
    tx, ty, tw, th = 120, 470, 840, 520
    c.set_source_rgba(*DIM, fade); c.set_line_width(5)
    c.move_to(tx, ty); c.line_to(tx, ty + th); c.line_to(tx + tw, ty + th); c.line_to(tx + tw, ty); c.stroke()
    lvl = ty + 70
    c.new_path(); c.move_to(tx + 3, lvl)
    for k in range(0, 101):
        x = tx + 3 + (tw - 6) * k / 100; c.line_to(x, lvl + 8 * math.sin(k * 0.35 + t * 3))
    c.line_to(tx + tw - 3, ty + th - 3); c.line_to(tx + 3, ty + th - 3); c.close_path()
    c.set_source_rgba(*CYAN, 0.16 * fade); c.fill()
    cyc = 0.5 + 0.5 * math.sin(t * (2.0 + t * 0.9))
    fx, fy, fw, fh = tx + 110, ty + 190, 620, 210
    infl = 1 + 0.04 * cyc
    c.save(); c.translate(fx + fw / 2, fy + fh / 2); c.scale(1, infl)
    rrect(c, -fw / 2, -fh / 2, fw, fh, fh / 2); c.restore(); reveal(c, fade, INK, 1, 5)
    for i in range(7):
        c.set_source_rgba(*INK, .7 * fade); c.set_line_width(3); c.rectangle(fx + 100 + i * 62, fy + fh / 2 - 40, 30, 30); c.stroke()
    gx, gy = 820, 330
    c.set_source_rgba(*DIM, fade); c.set_line_width(4); c.arc(gx, gy, 70, 0, 2 * math.pi); c.stroke()
    for k in range(9):
        a = math.radians(135 + k * 33.75); c.move_to(gx + 56 * math.cos(a), gy + 56 * math.sin(a)); c.line_to(gx + 66 * math.cos(a), gy + 66 * math.sin(a))
    c.stroke()
    na = math.radians(135 + 270 * cyc); arrow(c, gx, gy, gx + 54 * math.cos(na), gy + 54 * math.sin(na), ORANGE, fade, 4, 12)
    text(c, "PRESSURE", gx, gy + 110, 24, MONO, True, DIM, fade, "c")
    text(c, "WATER TANK TEST", 120, 330, 40, SG, True, INK, fade)
    text(c, "UP · DOWN · UP · DOWN …", 120, 375, 26, MONO, False, DIM, fade)
    n = int(seg(t, 0.8, LEAD + DUR["s5"] * 0.6) * 30)
    for i in range(n):
        gx0 = 130 + (i // 5) * 70 + (i % 5) * 11
        c.set_source_rgba(*DIM, .8); c.set_line_width(3)
        if i % 5 == 4: c.move_to(gx0 - 50, 1060); c.line_to(gx0 + 4, 1030)
        else: c.move_to(gx0, 1022); c.line_to(gx0, 1068)
        c.stroke()
    z = seg(t, LEAD + DUR["s5"] * 0.62, LEAD + DUR["s5"] * 0.75)
    if z:
        ix, iy, iw = 580, 1030, 360
        c.set_source_rgba(*NAVY, z); c.rectangle(ix, iy, iw, 260); c.fill()
        c.set_source_rgba(*ORANGE, z); c.set_line_width(3); c.rectangle(ix, iy, iw, 260); c.stroke()
        c.set_source_rgba(*ORANGE, z * .6); c.set_line_width(2)
        c.move_to(fx + 100 + 3 * 62 + 30, fy + fh / 2 - 40); c.line_to(ix, iy); c.stroke()
        c.set_source_rgba(*INK, z); c.set_line_width(6); c.move_to(ix + 90, iy + 260); c.line_to(ix + 90, iy + 110); c.line_to(ix + iw, iy + 110); c.stroke()
        cr = seg(t, LEAD + DUR["s5"] * 0.78, LEAD + DUR["s5"] + 0.3)
        glow(c, ix + 90, iy + 110, 80 * cr + 1, ORANGE, 0.85 * cr)
        c.new_path(); c.move_to(ix + 90, iy + 110); x, y = ix + 90, iy + 110
        for dx, dy in [(-12, -14), (-6, -16), (-14, -10), (-8, -14), (-10, -8)]:
            x += dx * 1.6; y += dy * 1.6; c.line_to(x, y)
        reveal(c, cr, ORANGE, 1, 5)
        text(c, "CRACK STARTS HERE", ix + 104, iy + 190, 22, MONO, True, ORANGE, cr)

def s6(c, t, T):
    fade = seg(t, 0, .35)
    for cx, r, hot, lab in ((285, 4, True, "SHARP CORNER"), (795, 110, False, "ROUNDED")):
        cy, w, h = 790, 230, 330
        c.save(); c.rectangle(cx - 255, 470, 510, 640); c.clip()
        streamlines(c, cx, cy, w, h, r, t, hot, n=9, spread=500, a=fade)
        c.restore()
        c.set_source_rgb(*NAVY); rrect(c, cx - w / 2, cy - h / 2, w, h, r); c.fill()
        window(c, cx, cy, w, h, r, fade, INK if hot else CYAN)
        if hot:
            pulse = 0.85 + 0.15 * math.sin(t * 7)
            for dx in (-w / 2, w / 2):
                for dy in (-h / 2, h / 2): glow(c, cx + dx, cy + dy, 70 * pulse, ORANGE, 0.8 * fade)
        text(c, lab, cx, 1180, 32, MONO, True, ORANGE if hot else CYAN, fade, "c")
    c.set_source_rgba(*DIM, .5 * fade); c.set_line_width(2); c.move_to(W / 2, 480); c.line_to(W / 2, 1200); c.stroke()
    ov = seg(t, LEAD + DUR["s6"] * 0.45, LEAD + DUR["s6"] * 0.6)
    if ov: text(c, "COMET 4 · OVAL WINDOWS", W / 2, 1250, 30, MONO, True, CYAN, ov, "c")
    ck = seg(t, LEAD + DUR["s6"] * 0.55, LEAD + DUR["s6"] * 0.75)
    if ck:
        c.set_source_rgba(*CYAN, ck); c.set_line_width(10); c.set_line_cap(cairo.LINE_CAP_ROUND)
        c.move_to(750, 380); c.line_to(785, 415); c.line_to(850, 340); c.stroke(); c.set_line_cap(cairo.LINE_CAP_BUTT)

def s7(c, t, T):
    fade = seg(t, 0, .4)
    cx, cy = W / 2, 760
    window(c, cx, cy, 380, 500, 150, fade, CYAN, 6)
    c.save(); rrect(c, cx - 172, cy - 232, 344, 464, 136); c.clip()
    for i, (y, s) in enumerate(((700, 1.0), (850, 0.7))):
        off = (t * (40 + i * 25)) % 600 - 300
        c.set_source_rgba(*INK, .55 * fade); c.set_line_width(3)
        bx = cx + off
        c.new_path()
        c.arc(bx - 60 * s, y, 40 * s, math.pi, 0); c.arc(bx, y - 20 * s, 55 * s, math.pi, 0); c.arc(bx + 70 * s, y, 40 * s, math.pi, 0)
        c.close_path(); c.set_source_rgba(*INK, .18 * fade); c.fill_preserve()
        c.set_source_rgba(*INK, .6 * fade); c.stroke()
    c.restore()
    st = seg(t, LEAD + DUR["s7"] * 0.55, LEAD + DUR["s7"] * 0.8)
    if st:
        c.save(); c.translate(W / 2, 1150); c.rotate(-0.08); sc = 1.3 - 0.3 * st; c.scale(sc, sc)
        c.set_source_rgba(*ORANGE, st); c.set_line_width(5); rrect(c, -330, -62, 660, 110, 12); c.stroke()
        text(c, "BUILT LIKE THAT", 0, 18, 66, SG, True, ORANGE, st, "c"); c.restore()

def s8(c, t, T):
    fade = seg(t, 0, .4)
    c.save(); c.translate(W / 2, 330); c.rotate(-0.06)
    c.set_source_rgba(*ORANGE, fade); c.set_line_width(4); rrect(c, -260, -48, 520, 84, 10); c.stroke()
    text(c, "BUILT LIKE THAT", 0, 12, 50, SG, True, ORANGE, fade, "c"); c.restore()
    p = seg(t, 0.1, 1.0)
    rrect(c, W / 2 - 230, 520, 460, 520, 160); reveal(c, p, CYAN, 1, 6)
    bob = 10 * math.sin(t * 3)
    text(c, "?", W / 2, 940 + bob, 380, SG, True, ORANGE, seg(t, 0.3, 0.8), "c")
    cm = seg(t, LEAD + DUR["s8"] * 0.6, LEAD + DUR["s8"] * 0.8)
    if cm:
        bx, by = W / 2 - 180, 1130
        c.set_source_rgba(*INK, cm); c.set_line_width(4); rrect(c, bx, by, 64, 48, 10); c.stroke()
        c.move_to(bx + 14, by + 48); c.line_to(bx + 10, by + 64); c.line_to(bx + 30, by + 48); c.stroke()
        text(c, "COMMENT BELOW", bx + 90, by + 38, 40, MONO, True, INK, cm)
    nx = seg(t, LEAD + DUR["s8"] + 0.2, LEAD + DUR["s8"] + 0.6)
    if nx: text(c, "NEXT: WHY ARE MANHOLE COVERS ROUND?", W / 2, 1260, 30, MONO, True, DIM, nx, "c")

SCENES = {"i": intro, "h": hook, "s8": s8, "s1": s1, "s2": s2, "s3": s3, "s4": s4, "s5": s5, "s6": s6, "s7": s7}
BG = make_bg()

def frame(key, t):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
    c.set_source_surface(BG); c.paint()
    SCENES[key](c, t, SCENE_T[key])
    caption(c, key, t)
    return s

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/stills", exist_ok=True)
        picks = [("h", 0.6), ("h2", 4.6), ("h3", 7.2), ("s1", 1.2), ("s1b", 4.2), ("s4", 7.5), ("s6", 8.0), ("s8", 6.0), ("s1", 2.7), ("s2", 4.6), ("s3", 6.8), ("s4", 6.5), ("s5", 10.6), ("s6", 5.0), ("s7", 4.4)]
        for k, t in picks:
            kk = k.rstrip("23b") if k not in SCENES else k; frame(kk, min(t, SCENE_T[kk] - .05)).write_to_png(f"{HERE}/stills/{k}_{t}.png")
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
