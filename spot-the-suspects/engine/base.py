import math, random
import cairocffi as cairo

W, H, FPS = 1080, 1920, 30
TITLE_FONT = "Archivo Black"
BODY_FONT = "DM Sans"

# ---------------- palette ----------------
def hx(s):
    s = s.lstrip('#')
    return tuple(int(s[i:i+2], 16) / 255 for i in (0, 2, 4))

NAVY = hx('#14213d'); NAVY2 = hx('#1f3266'); INK = hx('#1b1b24')
PAPER = hx('#f4e4c1'); PLAZA = hx('#eadcc6'); PLAZA2 = hx('#dccbb0')
RED = hx('#e63946'); YEL = hx('#ffc300'); WHITE = (1, 1, 1); BLUE = hx('#3a86ff')

SKINS = [hx(c) for c in ['#f9d5b4', '#e8b48a', '#c68a5c', '#8d5a3b', '#f2c6a0']]
SHIRTS = {'purple': hx('#8e44ad'), 'red': hx('#e63946'), 'blue': hx('#3a86ff'),
          'green': hx('#2a9d8f'), 'yellow': hx('#f4c430'), 'grey': hx('#7d8597'),
          'pink': hx('#ff70a6')}
HATC = {'orange': hx('#ff7b00'), 'red': hx('#d62828'), 'blue': hx('#1d4ed8'),
        'green': hx('#2d6a4f'), 'black': hx('#22223b'), 'pink': hx('#ff4d8d')}
HAIRS = [hx(c) for c in ['#2b1d14', '#5a3825', '#c9a227', '#1a1a1a', '#8c2f1b']]

SUSPECT = dict(hat='beanie', hatc='orange', glasses='sun', stache=True,
               shirt='purple', skin=SKINS[1], hair=HAIRS[0])

# ---------------- crowd ----------------
def build_crowd():
    rng = random.Random(7)
    people = []
    rows, cols = 10, 8
    y0, y1 = 680, 1700
    sus_rc = (6, 5)
    for r in range(rows):
        y = y0 + (y1 - y0) * r / (rows - 1)
        s = 0.80 + 0.28 * r / (rows - 1)
        off = 0 if r % 2 == 0 else 62
        for c in range(cols):
            x = 74 + off + c * 126 + rng.uniform(-14, 14)
            if x > W - 50:
                continue
            yy = y + rng.uniform(-10, 10)
            if (r, c) == sus_rc:
                f = dict(SUSPECT)
                sus = True
            else:
                sus = False
                while True:
                    m = [rng.random() < p for p in (0.42, 0.40, 0.38, 0.30)]
                    if not all(m):
                        break
                hats = ['beanie', 'cap', 'top', 'none']
                f = dict(skin=rng.choice(SKINS), hair=rng.choice(HAIRS))
                if m[0]:
                    f['hat'], f['hatc'] = 'beanie', 'orange'
                else:
                    h = rng.choice(hats)
                    hc = rng.choice(list(HATC))
                    if h == 'beanie' and hc == 'orange':
                        hc = 'red'
                    f['hat'], f['hatc'] = h, hc
                f['glasses'] = 'sun' if m[1] else rng.choice(['none', 'none', 'round'])
                f['stache'] = True if m[2] else False
                f['shirt'] = 'purple' if m[3] else rng.choice([k for k in SHIRTS if k != 'purple'])
            people.append(dict(x=x, y=yy, s=s, f=f, sus=sus,
                               ph=rng.uniform(0, 6.28), fr=rng.uniform(1.1, 1.7),
                               blink=rng.uniform(0, 4), r=r))
    people.sort(key=lambda p: p['y'])
    return people

CROWD = build_crowd()
SUS = next(p for p in CROWD if p['sus'])

def is_full_match(f):
    return (f['hat'] == 'beanie' and f['hatc'] == 'orange' and f['glasses'] == 'sun'
            and f['stache'] and f['shirt'] == 'purple')

assert sum(is_full_match(p['f']) for p in CROWD) == 1

# ---------------- helpers ----------------
def rrect(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()

SHADE = {'on': True, 'style': 'toy'}

def fill_stroke(ctx, col, lw, line=INK):
    if SHADE['style'] == 'paper':
        ctx.save(); ctx.translate(2.5, 3.5); ctx.set_source_rgba(0, 0, 0, 0.28); ctx.fill_preserve(); ctx.restore()
        ctx.set_source_rgb(*col); ctx.fill_preserve()
        x0, y0, x1, y1 = ctx.fill_extents()
        g = cairo.LinearGradient(x0, y0, x1, y1)
        g.add_color_stop_rgba(0, 1, 1, 1, 0.12); g.add_color_stop_rgba(1, 0, 0, 0, 0.10)
        ctx.set_source(g); ctx.fill_preserve()
        ctx.set_line_width(lw * 0.9); ctx.set_source_rgb(0.99, 0.97, 0.92); ctx.stroke()
        return
    ctx.set_source_rgb(*col); ctx.fill_preserve()
    if SHADE['on']:
        x0, y0, x1, y1 = ctx.fill_extents()
        w, h = x1 - x0, y1 - y0
        if 6 < max(w, h) < 700:
            r = max(w, h)
            g = cairo.RadialGradient(x0 + w * 0.32, y0 + h * 0.25, 0, x0 + w * 0.32, y0 + h * 0.25, r * 0.95)
            g.add_color_stop_rgba(0.0, 1, 1, 1, 0.38)
            g.add_color_stop_rgba(0.35, 1, 1, 1, 0.0)
            g.add_color_stop_rgba(0.62, 0, 0, 0, 0.0)
            g.add_color_stop_rgba(1.0, 0, 0, 0, 0.30)
            ctx.set_source(g); ctx.fill_preserve()
        elif max(w, h) >= 700:
            g = cairo.LinearGradient(0, y0, 0, y1)
            g.add_color_stop_rgba(0, 1, 1, 1, 0.10); g.add_color_stop_rgba(1, 0, 0, 0, 0.12)
            ctx.set_source(g); ctx.fill_preserve()
    ctx.set_line_width(lw); ctx.set_source_rgb(*line); ctx.stroke()

def ground_shadow(ctx, x, y, rx, ry, a=0.2):
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
    g.add_color_stop_rgba(0, 0, 0, 0, a); g.add_color_stop_rgba(0.7, 0, 0, 0, a * 0.6); g.add_color_stop_rgba(1, 0, 0, 0, 0)
    ctx.arc(0, 0, 1, 0, 6.3); ctx.restore(); ctx.set_source(g); ctx.fill()

def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))

def ease_out(t):
    t = clamp(t); return 1 - (1 - t) ** 3

def ease_io(t):
    t = clamp(t); return t * t * (3 - 2 * t)

def back_out(t, k=1.9):
    t = clamp(t); t -= 1; return 1 + (k + 1) * t ** 3 + k * t ** 2

def text(ctx, s, x, y, size, col, font=TITLE_FONT, outline=None, olw=0, anchor='c',
         bold=False, alpha=1.0):
    ctx.save()
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    xb, yb, tw, th, xa, ya = ctx.text_extents(s)
    if anchor == 'c':
        px = x - tw / 2 - xb
    elif anchor == 'l':
        px = x - xb
    else:
        px = x - tw - xb
    py = y - (yb + th / 2)
    ctx.move_to(px, py)
    ctx.text_path(s)
    if outline is not None:
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.set_source_rgba(*outline, alpha); ctx.set_line_width(olw); ctx.stroke_preserve()
    ctx.set_source_rgba(*col, alpha); ctx.fill()
    ctx.restore()
    return tw

# ---------------- character ----------------
def draw_char(ctx, x, y, s, f, t=0.0, blink=False):
    ctx.save()
    ctx.translate(x, y); ctx.scale(s, s)
    lw = 4.0
    # body
    rrect(ctx, -36, 26, 72, 96, 30)
    fill_stroke(ctx, SHIRTS[f['shirt']], lw)
    # collar
    ctx.move_to(-14, 30); ctx.line_to(0, 44); ctx.line_to(14, 30)
    ctx.set_line_width(3); ctx.set_source_rgb(*INK); ctx.stroke()
    # head
    ctx.arc(0, 0, 38, 0, 2 * math.pi)
    fill_stroke(ctx, f['skin'], lw)
    # hair if no hat
    if f['hat'] == 'none':
        ctx.arc(0, -4, 36, math.pi * 1.08, math.pi * 1.92)
        ctx.arc_negative(0, -14, 26, math.pi * 1.95, math.pi * 1.05)
        ctx.close_path()
        fill_stroke(ctx, f['hair'], 3)
    # eyes
    for ex in (-13, 13):
        ctx.save(); ctx.translate(ex, -2); ctx.scale(1, 0.15 if blink else 1)
        ctx.arc(0, 0, 5, 0, 2 * math.pi); ctx.restore()
        ctx.set_source_rgb(*INK); ctx.fill()
    # mouth
    ctx.arc(0, 12, 10, math.pi * 0.2, math.pi * 0.8)
    ctx.set_line_width(3); ctx.set_source_rgb(*INK); ctx.stroke()
    # mustache
    if f['stache']:
        for sx in (-1, 1):
            ctx.save(); ctx.translate(sx * 9, 11); ctx.rotate(sx * -0.25); ctx.scale(1.0, 0.5)
            ctx.arc(0, 0, 11, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgb(*hx('#3b2415')); ctx.fill()
    # glasses
    if f['glasses'] == 'sun':
        for ex in (-13, 13):
            rrect(ctx, ex - 12, -10, 24, 16, 6)
            ctx.set_source_rgb(*INK); ctx.fill()
        ctx.move_to(-2, -4); ctx.line_to(2, -4)
        ctx.set_line_width(3); ctx.stroke()
        ctx.move_to(-18, -6); ctx.line_to(-8, -6)
        ctx.set_source_rgba(1, 1, 1, 0.55); ctx.set_line_width(2); ctx.stroke()
        ctx.move_to(8, -6); ctx.line_to(18, -6); ctx.stroke()
    elif f['glasses'] == 'round':
        for ex in (-13, 13):
            ctx.arc(ex, -2, 10, 0, 2 * math.pi)
            ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        ctx.move_to(-3, -2); ctx.line_to(3, -2); ctx.stroke()
    # hats
    hc = HATC.get(f.get('hatc'), INK)
    if f['hat'] == 'beanie':
        ctx.arc(0, -12, 39, math.pi, 2 * math.pi); ctx.close_path()
        fill_stroke(ctx, hc, lw)
        rrect(ctx, -41, -20, 82, 16, 7)
        fill_stroke(ctx, tuple(c * 0.82 for c in hc), lw)
        ctx.arc(0, -54, 10, 0, 2 * math.pi)
        fill_stroke(ctx, hc, 3)
    elif f['hat'] == 'cap':
        ctx.arc(0, -10, 37, math.pi, 2 * math.pi); ctx.close_path()
        fill_stroke(ctx, hc, lw)
        rrect(ctx, 10, -16, 46, 11, 5)
        fill_stroke(ctx, hc, 3)
    elif f['hat'] == 'top':
        rrect(ctx, -26, -84, 52, 60, 4)
        fill_stroke(ctx, hc, lw)
        ctx.rectangle(-26, -40, 52, 9); ctx.set_source_rgb(*RED if hc != RED else WHITE); ctx.fill()
        rrect(ctx, -44, -30, 88, 11, 5)
        fill_stroke(ctx, hc, lw)
    ctx.restore()

def person_pose(p, t):
    bob = abs(math.sin(math.pi * p['fr'] * t + p['ph'])) * 7 * p['s']
    sway = math.sin(0.7 * t + p['ph']) * 3
    blink = ((t + p['blink']) % 3.7) < 0.12
    return p['x'] + sway, p['y'] - bob, blink

# ---------------- backgrounds ----------------
def plaza(ctx, top=600):
    g = cairo.LinearGradient(0, top, 0, H)
    g.add_color_stop_rgb(0, *PLAZA2); g.add_color_stop_rgb(1, *PLAZA)
    ctx.rectangle(0, top, W, H - top); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.06); ctx.set_line_width(2)
    y = top + 40
    while y < H:
        ctx.move_to(0, y); ctx.line_to(W, y); y += 90
    for i in range(-6, 16):
        ctx.move_to(W / 2 + i * 60, top); ctx.line_to(W / 2 + i * 150, H)
    ctx.stroke()

def draw_crowd(ctx, t):
    for p in CROWD:
        x, y, b = person_pose(p, t)
        draw_char(ctx, x, y, p['s'], p['f'], t, b)

def mini_wanted(ctx, x, y, t):
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04)
    rrect(ctx, 0, 0, 290, 300, 14)
    fill_stroke(ctx, PAPER, 5)
    text(ctx, "WANTED", 145, 42, 44, RED)
    ctx.save(); rrect(ctx, 20, 70, 250, 214, 10); ctx.clip()
    ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
    draw_char(ctx, 145, 175, 1.55, SUSPECT, t, False)
    ctx.restore()
    rrect(ctx, 20, 70, 250, 214, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    ctx.restore()

def header(ctx, t, timer_val=None, prog=1.0, urgent=False):
    g = cairo.LinearGradient(0, 0, 0, 600)
    g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, 600); ctx.set_source(g); ctx.fill()
    # stripe
    ctx.rectangle(0, 590, W, 14); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECT", W / 2, 150, 92, YEL, outline=INK, olw=14)
    mini_wanted(ctx, 60, 250, t)
    # timer
    cx, cy, R = 790, 410, 140
    ctx.arc(cx, cy, R, 0, 2 * math.pi); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    ctx.arc(cx, cy, R - 6, 0, 2 * math.pi); ctx.set_source_rgba(1, 1, 1, 0.12)
    ctx.set_line_width(18); ctx.stroke()
    col = RED if urgent else YEL
    if prog > 0:
        ctx.arc(cx, cy, R - 6, -math.pi / 2, -math.pi / 2 + 2 * math.pi * prog)
        ctx.set_source_rgb(*col); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()
        ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    if timer_val is not None:
        sc = 1.0
        if urgent:
            sc = 1 + 0.12 * math.exp(-((t * 1.0) % 1.0) * 6)
        text(ctx, str(timer_val), cx, cy + 4, 150 * sc, WHITE if not urgent else RED,
             outline=INK if urgent else None, olw=8)
        text(ctx, "SECONDS", cx, cy + 92, 26, (0.8, 0.85, 1), font=BODY_FONT, bold=True)

# ---------------- scenes ----------------
def police_lights(ctx, t, a=1.0):
    ph = int(t * 6) % 2
    for side, col in ((0, RED), (1, BLUE)):
        on = (ph == side)
        x = 0 if side == 0 else W
        g = cairo.RadialGradient(x, 0, 0, x, 0, 1100)
        g.add_color_stop_rgba(0, *col, (0.85 if on else 0.25) * a)
        g.add_color_stop_rgba(1, *col, 0)
        ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill()

def tape(ctx, cx, cy, ang, shift, label="POLICE LINE  •  DO NOT CROSS  •  "):
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang)
    ctx.rectangle(-1400, -45, 2800, 90); fill_stroke(ctx, YEL, 4)
    ctx.select_font_face(TITLE_FONT); ctx.set_font_size(44)
    unit = ctx.text_extents(label)[4]
    x = -1400 - (shift % unit)
    ctx.set_source_rgb(*INK)
    while x < 1400:
        ctx.move_to(x, 16); ctx.show_text(label); x += unit
    ctx.restore()

def scene_title(ctx, t):
    ctx.set_source_rgb(*NAVY); ctx.paint()
    # silhouettes of crowd
    ctx.save(); ctx.push_group()
    for p in CROWD[-24:]:
        x, y, _ = person_pose(p, t)
        ctx.save(); ctx.translate(0, -120)
        ctx.arc(x, y, 38 * p['s'], 0, 2 * math.pi)
        rrect(ctx, x - 36 * p['s'], y + 26 * p['s'], 72 * p['s'], 120 * p['s'], 30 * p['s'])
        ctx.restore()
    ctx.set_source_rgb(*hx('#0b1428')); ctx.fill()
    ctx.pop_group_to_source(); ctx.paint(); ctx.restore()
    police_lights(ctx, t)
    # tapes slide in
    k = ease_out(t / 0.6)
    tape(ctx, W / 2 + (1 - k) * -1400, 420, -0.18, t * 220)
    k2 = ease_out((t - 0.15) / 0.6)
    tape(ctx, W / 2 + (1 - k2) * 1400, 1520, 0.14, -t * 220)
    # title pop
    s1 = back_out((t - 0.35) / 0.45)
    if s1 > 0:
        ctx.save(); ctx.translate(W / 2, 830); ctx.scale(s1, s1); ctx.rotate(-0.05)
        text(ctx, "SPOT THE", 0, -10, 120, WHITE, outline=INK, olw=18)
        ctx.restore()
    s2 = back_out((t - 0.6) / 0.5)
    if s2 > 0:
        ctx.save(); ctx.translate(W / 2, 990); ctx.scale(s2, s2); ctx.rotate(-0.05)
        text(ctx, "SUSPECT", 0, 0, 190, YEL, outline=INK, olw=24)
        ctx.restore()
    a = ease_out((t - 1.3) / 0.4)
    if a > 0:
        yy = 1170 + (1 - a) * 40
        rrect(ctx, W / 2 - 330, yy - 50, 660, 100, 50)
        ctx.set_source_rgba(*RED, a); ctx.fill()
        text(ctx, "Find him in 10 seconds!", W / 2, yy, 50, WHITE, font=BODY_FONT, bold=True, alpha=a)
    # flash out
    fl = clamp((t - 2.75) / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

CLUES = ["Orange beanie", "Sunglasses", "Mustache", "Purple shirt"]

def wipe(ctx, k, direction):
    # k: 0..1 coverage. direction +1 sweeps in from right, -1 leaves to left
    if k <= 0:
        return
    if direction > 0:
        x0 = W * (1 - k)
    else:
        x0 = -W * (1 - k)
    ctx.save()
    ctx.translate(x0, 0)
    ctx.rectangle(-60, 0, W + 120, H); ctx.set_source_rgb(*NAVY); ctx.fill()
    ctx.rectangle(-60, 0, 30, H); ctx.set_source_rgb(*YEL); ctx.fill()
    ctx.rectangle(W + 30, 0, 30, H); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "GET READY...", W / 2, H / 2, 96, YEL, outline=INK, olw=12)
    ctx.restore()

def scene_wanted(ctx, t):
    # t local 0..4.5
    ctx.set_source_rgb(*hx('#8b5e34')); ctx.paint()
    # cork dots
    rng = random.Random(3)
    for _ in range(400):
        ctx.arc(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(2, 6), 0, 6.3)
        ctx.set_source_rgba(0, 0, 0, 0.10); ctx.fill()
    fl = 1 - clamp(t / 0.25)
    k = back_out((t - 0.05) / 0.7, 1.4)
    ang = (1 - clamp(t / 0.9)) * 0.25 * math.cos(t * 9) + 0.025
    ctx.save()
    ctx.translate(W / 2, 880 - (1 - k) * 1500); ctx.rotate(ang)
    # shadow
    rrect(ctx, -430 + 16, -620 + 20, 860, 1240, 20); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    rrect(ctx, -430, -620, 860, 1240, 20); fill_stroke(ctx, PAPER, 6)
    # pin
    ctx.arc(0, -580, 20, 0, 6.3); fill_stroke(ctx, RED, 4)
    text(ctx, "WANTED", 0, -470, 150, RED, outline=INK, olw=8)
    text(ctx, "MEMORIZE THIS FACE", 0, -365, 38, INK, font=BODY_FONT, bold=True)
    rrect(ctx, -300, -320, 600, 520, 16); ctx.set_source_rgb(*hx('#e7d3a8')); ctx.fill()
    ctx.save(); rrect(ctx, -300, -320, 600, 520, 16); ctx.clip()
    for i in range(0, 520, 65):
        ctx.move_to(-300, -320 + i); ctx.line_to(300, -320 + i)
    ctx.set_source_rgba(0, 0, 0, 0.12); ctx.set_line_width(3); ctx.stroke()
    draw_char(ctx, 0, -80, 3.2, SUSPECT, t, ((t % 2.6) < 0.12))
    ctx.restore()
    rrect(ctx, -300, -320, 600, 520, 16); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    # clues
    for i, c in enumerate(CLUES):
        st = 1.0 + i * 0.45
        a = back_out((t - st) / 0.35)
        if a <= 0:
            continue
        col = i % 2
        row = i // 2
        cx = -195 + col * 400
        cy = 300 + row * 110
        ctx.save(); ctx.translate(cx, cy); ctx.scale(a, a)
        ctx.arc(-150, 0, 26, 0, 6.3); ctx.set_source_rgb(*RED); ctx.fill()
        ctx.move_to(-162, 1); ctx.line_to(-153, 11); ctx.line_to(-136, -10)
        ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(6); ctx.stroke()
        text(ctx, c, -110, 0, 44, INK, font=BODY_FONT, bold=True, anchor='l')
        ctx.restore()
    ctx.restore()
    # stamp
    sa = clamp((t - 3.1) / 0.18)
    if sa > 0:
        sc = 1 + (1 - sa) * 1.6
        ctx.save(); ctx.translate(W / 2 + 200, 1640); ctx.rotate(-0.18); ctx.scale(sc, sc)
        rrect(ctx, -280, -70, 560, 140, 14)
        ctx.set_source_rgba(*RED, 0.92 * sa); ctx.set_line_width(12); ctx.stroke()
        text(ctx, "10 SECONDS!", 0, 2, 78, RED, alpha=0.92 * sa)
        ctx.restore()
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    wipe(ctx, ease_io((t - 4.2) / 0.3), +1)

COUNT_START, COUNT_LEN = 8.6, 10.0

def search_header(ctx, t):
    if t < COUNT_START:
        header(ctx, t, 10, 1.0)
    else:
        el = t - COUNT_START
        rem = COUNT_LEN - el
        val = max(0, math.ceil(rem - 1e-6))
        header(ctx, t - COUNT_START, val, clamp(rem / COUNT_LEN), urgent=(rem <= 3.0))

def scene_search(ctx, t):
    # t global 7.5..19.5
    plaza(ctx)
    draw_crowd(ctx, t)
    search_header(ctx, t)
    lt = t - 7.5
    # GO!
    g = back_out((lt - 0.35) / 0.35)
    ga = 1 - clamp((lt - 1.0) / 0.3)
    if g > 0 and ga > 0:
        ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(g, g)
        text(ctx, "GO!", 0, 0, 260, YEL, outline=INK, olw=26, alpha=ga)
        ctx.restore()
    # time's up
    tu = t - (COUNT_START + COUNT_LEN)
    if tu > 0:
        k = back_out(tu / 0.35)
        ctx.set_source_rgba(0, 0, 0, 0.35 * clamp(tu / 0.2)); ctx.rectangle(0, 604, W, H); ctx.fill()
        ctx.save(); ctx.translate(W / 2, 1150); ctx.rotate(-0.06); ctx.scale(1, k)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14)
        ctx.restore()
    wipe(ctx, 1 - ease_io(lt / 0.3), -1)

def scene_reveal(ctx, t):
    lt = t - 19.5
    z = 1 + 1.25 * ease_io((lt - 0.1) / 1.0)
    sx, sy, _ = person_pose(SUS, t)
    sy_c = sy + 30 * SUS['s']
    focus_x = W / 2 + (sx - W / 2) * 0  # keep suspect position target
    tx_target, ty_target = W / 2, 1180
    k = ease_io((lt - 0.1) / 1.0)
    # camera: map suspect to lerp(its pos, target)
    px = sx + (tx_target - sx) * k
    py = sy_c + (ty_target - sy_c) * k
    ctx.save()
    ctx.rectangle(0, 604, W, H - 604); ctx.clip()
    ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-sx, -sy_c)
    plaza(ctx, top=-2000)
    draw_crowd(ctx, t)
    ctx.restore()
    # spotlight overlay
    d = ease_out((lt - 0.3) / 0.7)
    if d > 0:
        r = 175 * z / 2.25 * 1.0 + 40
        ctx.save()
        ctx.rectangle(0, 604, W, H - 604); ctx.clip()
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.rectangle(0, 604, W, H - 604)
        ctx.arc(px, py, r, 0, 6.3)
        ctx.set_source_rgba(0, 0, 0, 0.72 * d); ctx.fill()
        ctx.restore()
        ring = ease_out((lt - 0.9) / 0.5)
        if ring > 0:
            ctx.arc(px, py, r, -math.pi / 2, -math.pi / 2 + 2 * math.pi * ring)
            ctx.set_source_rgb(*RED); ctx.set_line_width(16); ctx.stroke()
    # time's-up banner folds away
    fo = 1 - ease_io(lt / 0.3)
    if fo > 0:
        ctx.set_source_rgba(0, 0, 0, 0.35 * fo); ctx.rectangle(0, 604, W, H); ctx.fill()
        ctx.save(); ctx.translate(W / 2, 1150); ctx.rotate(-0.06); ctx.scale(1, fo)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14)
        ctx.restore()
    # header
    header(ctx, t, 0, 0.0)
    # FOUND HIM
    f = back_out((lt - 1.4) / 0.4)
    if f > 0:
        ctx.save(); ctx.translate(W / 2, 760); ctx.scale(f, f); ctx.rotate(-0.05)
        text(ctx, "FOUND HIM!", 0, 0, 130, YEL, outline=INK, olw=18)
        ctx.restore()
    # bottom CTA
    c = ease_out((lt - 2.6) / 0.5)
    if c > 0:
        y = 1740 + (1 - c) * 300
        rrect(ctx, 60, y - 90, W - 120, 180, 40)
        ctx.set_source_rgb(*YEL); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(6); ctx.stroke()
        text(ctx, "Did you spot him?", W / 2, y - 32, 54, INK)
        text(ctx, "Comment your time below!", W / 2, y + 38, 44, INK, font=BODY_FONT, bold=True)

SCENES = [
    ('s1', 0.0, 3.0, lambda c, t: scene_title(c, t)),
    ('s2', 3.0, 7.5, lambda c, t: scene_wanted(c, t - 3.0)),
    ('s3', 7.5, 19.5, scene_search),
    ('s4', 19.5, 25.0, scene_reveal),
]

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    ctx.set_antialias(cairo.ANTIALIAS_GOOD)
    for name, a, b, fn in SCENES:
        if a <= t < b or (name == 's4' and t >= b):
            fn(ctx, t)
            break
    return surf
