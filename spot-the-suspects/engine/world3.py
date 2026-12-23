"""Busy airport world with activities."""
import math, random
import cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, BLUE, SKINS, BODY_FONT
from chars2 import *

W, H = 1080, 1920
HEAD_H, FLOOR_Y = 470, 960

def scl(fy):
    return 0.40 + 0.47 * (fy - 1000) / 900

# ---------------- decoy generation ----------------
def match_family(f):
    k = f.get('kind', 'person')
    if k == 'dog':
        return f.get('mask') and f.get('wallet')
    if k == 'cat':
        return f['coat'] == 'black' and f.get('patch') and f.get('bandana') == 'red'
    sid = f.get('stripes') == 'bw' and f.get('hat') == 'beanie' and f.get('hatc') == 'black' and f.get('big')
    lola = f.get('hair') == 'bob' and f.get('hairc') == 'black' and f.get('glasses') == 'cateye' and f.get('coat') == 'purple'
    zig = f.get('kid') and f.get('stripes') == 'rb' and f.get('hat') == 'cap' and f.get('hatc') == 'black'
    return bool(sid or lola or zig)

def rand_person(rng, kid=None, **over):
    while True:
        kid_ = (rng.random() < 0.15) if kid is None else kid
        fem = rng.random() < 0.5
        f = dict(kind='person', kid=kid_, skin=rng.choice(SKINS), pants=rng.choice(PANTS),
                 hairc=rng.choice(['black', 'black', 'brown', 'brown', 'blonde', 'red', 'grey']),
                 seed=rng.uniform(0, 6))
        f['hair'] = rng.choice(['long', 'bob', 'bun', 'short'] if fem else ['short', 'short', 'bald', 'spiky'])
        if kid_:
            f['hair'] = rng.choice(['short', 'spiky', 'bun'])
        f['hat'] = rng.choice(['none'] * 5 + ['cap', 'beanie', 'bucket', 'flatcap', 'headphones'])
        if f['hat'] == 'cap' and rng.random() < 0.4:
            f['back'] = True
        f['hatc'] = rng.choice(['black', 'black', 'blue', 'red', 'green', 'grey', 'pink', 'yellow', 'beige', 'navy'])
        f['pom'] = rng.random() < 0.5
        f['glasses'] = rng.choice(['none'] * 4 + ['sun', 'round', 'cateye'])
        if f['glasses'] == 'cateye':
            f['glassc'] = rng.choice([INK, hx('#7b1fa2'), hx('#c9184a')])
        r = rng.random()
        if r < 0.22:
            f['stripes'] = rng.choice(['bluew', 'redw', 'navyw', 'gy', 'rb', 'bw'])
        elif r < 0.34 and not kid_:
            f['coat'] = rng.choice(['beige', 'navy', 'purple', 'maroon', 'olive', 'grey'])
        f['shirt'] = rng.choice(list(SHIRTS))
        if f['shirt'] in ('hivis', 'navy'):
            f['shirt'] = 'teal'
        if not kid_ and not fem:
            f['stubble'] = rng.random() < 0.3
            f['stache'] = rng.random() < 0.15
            f['beard'] = rng.random() < 0.12
            f['big'] = rng.random() < 0.3
        if fem and not kid_:
            f['earrings'] = rng.random() < 0.3
            f['mouth'] = rng.choice(['smile', 'smile', 'lips'])
            f['skirt'] = rng.choice([None, None, 'navy', 'red', 'black'])
        if kid_:
            f['freckles'] = rng.random() < 0.3
        f['brows'] = rng.choice([None, None, None, 'worried', 'angry', 'sly'])
        if rng.random() < 0.12:
            f['scarf'] = rng.choice(['red', 'blue', 'yellow', 'green'])
        f.update(over)
        if not match_family(f):
            return f

def rand_dog(rng, **over):
    while True:
        f = dict(kind='dog', coat=rng.choice(list(DOGC)), mask=rng.random() < 0.3,
                 collar=rng.choice(['red', 'blue', 'green', 'yellow', 'black']), scruffy=rng.random() < 0.4,
                 ear=rng.choice(['black', 'brown', 'tan', 'white']))
        if rng.random() < 0.25:
            f['bone'] = True
        f.update(over)
        if not match_family(f):
            return f

# ---------------- props ----------------
def window_sky(ctx, x0, y0, w, h, t):
    g = cairo.LinearGradient(0, y0, 0, y0 + h)
    g.add_color_stop_rgb(0, *hx('#7ec8f2')); g.add_color_stop_rgb(1, *hx('#d6f0ff'))
    ctx.rectangle(x0, y0, w, h); ctx.set_source(g); ctx.fill()
    for cx, cy, r in [(150, 0.25, 40), (520, 0.18, 55), (880, 0.32, 45), (1250, 0.2, 50)]:
        xx = ((cx - t * 12) % 1400) - 150
        for dx, dr in ((-r, 0.7), (0, 1), (r, 0.75)):
            ctx.arc(xx + dx, y0 + h * cy, r * dr, 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, 0.9); ctx.fill()
    ctx.rectangle(x0, y0 + h * 0.78, w, h * 0.22); ctx.set_source_rgb(*hx('#8a9aa8')); ctx.fill()
    ctx.rectangle(x0, y0 + h * 0.86, w, 4); ctx.set_source_rgb(*WHITE); ctx.fill()

def draw_plane(ctx, x, y, s, tilt=0.0, col=RED):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(tilt)
    ctx.move_to(130, -10); ctx.line_to(175, -70); ctx.line_to(200, -70); ctx.line_to(190, -8); ctx.close_path()
    fill_stroke(ctx, col, 3)
    rrect(ctx, -200, -22, 400, 44, 22); fill_stroke(ctx, WHITE, 3)
    ctx.rectangle(-170, 4, 330, 6); ctx.set_source_rgb(*BLUE); ctx.fill()
    for i in range(12):
        ctx.arc(-140 + i * 24, -6, 4, 0, 6.3); ctx.set_source_rgb(*hx('#4a6fa5')); ctx.fill()
    ctx.move_to(-20, 6); ctx.line_to(60, 6); ctx.line_to(10, 52); ctx.line_to(-30, 52); ctx.close_path()
    fill_stroke(ctx, hx('#d9dee5'), 3)
    ctx.restore()

def back_wall(ctx, t, plane_t=None):
    ctx.rectangle(0, HEAD_H, W, FLOOR_Y - HEAD_H); ctx.set_source_rgb(*hx('#dfe7ef')); ctx.fill()
    wx0, wx1, wy0, wy1 = 330, 760, 560, 930
    window_sky(ctx, wx0, wy0, wx1 - wx0, wy1 - wy0, t)
    ctx.save(); ctx.rectangle(wx0, wy0, wx1 - wx0, wy1 - wy0); ctx.clip()
    pt = t if plane_t is None else plane_t
    draw_plane(ctx, -250 + (pt % 30) * 40, wy0 + 0.75 * (wy1 - wy0) - 2, 0.55)
    tk = (pt % 14) / 14
    draw_plane(ctx, 900 - tk * 900, wy0 + 120 - tk * 120 + 40, 0.3, 0.12, col=hx('#2a9d8f'))
    ctx.restore()
    ctx.set_source_rgb(*hx('#5c6b7a'))
    for i in range(4):
        ctx.rectangle(wx0 + i * (wx1 - wx0) / 3 - 5, wy0, 10, wy1 - wy0)
    ctx.fill()
    ctx.rectangle(wx0, wy0 - 8, wx1 - wx0, 12); ctx.set_source_rgb(*hx('#4a5866')); ctx.fill()
    # departures board hanging
    ctx.set_source_rgb(*INK); ctx.set_line_width(3)
    ctx.move_to(420, HEAD_H); ctx.line_to(420, 490); ctx.move_to(670, HEAD_H); ctx.line_to(670, 490); ctx.stroke()
    rrect(ctx, 360, 488, 370, 150, 10); fill_stroke(ctx, hx('#121820'), 4)
    text(ctx, "DEPARTURES", 545, 512, 26, YEL)
    rows = [("LONDON", "BOARDING"), ("PARIS", "ON TIME"), ("ROME", "DELAYED"), ("NEW YORK", "GATE 12")]
    for i, (a, b) in enumerate(rows):
        yy = 545 + i * 25
        text(ctx, a, 378, yy, 20, WHITE, font=BODY_FONT, bold=True, anchor='l')
        if not (i == 0 and (t % 1.0) < 0.35):
            text(ctx, b, 712, yy, 20, hx('#7CFC9A') if i != 2 else hx('#ff6b6b'), font=BODY_FONT, bold=True, anchor='r')
    # cafe front (left)
    ctx.rectangle(0, 560, 330, FLOOR_Y - 560); ctx.set_source_rgb(*hx('#6d4c3d')); ctx.fill()
    rrect(ctx, 20, 500, 290, 70, 12); fill_stroke(ctx, hx('#2b2d42'), 4)
    text(ctx, "SKY CAFE", 165, 536, 40, hx('#ffd166'))
    rrect(ctx, 30, 600, 270, 120, 8); fill_stroke(ctx, hx('#1b1b1b'), 3)
    for i, (a, b) in enumerate([("LATTE", "3.20"), ("MUFFIN", "2.50"), ("TEA", "1.90")]):
        text(ctx, a, 50, 628 + i * 34, 22, WHITE, font=BODY_FONT, bold=True, anchor='l')
        text(ctx, b, 282, 628 + i * 34, 22, YEL, font=BODY_FONT, bold=True, anchor='r')
    # espresso machine with steam
    rrect(ctx, 215, 870, 90, 80, 8); fill_stroke(ctx, hx('#b0b7c3'), 3)
    rrect(ctx, 232, 892, 56, 22, 4); ctx.set_source_rgb(*hx('#343a40')); ctx.fill()
    for i in range(3):
        a = (t * 0.7 + i / 3) % 1.0
        ctx.arc(260 + math.sin(t * 2 + i) * 8, 860 - a * 90, 8 + a * 14, 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, 0.6 * (1 - a)); ctx.fill()
    # duty free (right)
    ctx.rectangle(760, 560, 320, FLOOR_Y - 560); ctx.set_source_rgb(*hx('#fdf0d5')); ctx.fill()
    rrect(ctx, 780, 500, 280, 70, 12); fill_stroke(ctx, hx('#c1121f'), 4)
    text(ctx, "DUTY FREE", 920, 536, 40, WHITE)
    rng = random.Random(9)
    for row in range(3):
        y = 640 + row * 95
        ctx.rectangle(770, y + 60, 300, 8); ctx.set_source_rgb(*hx('#8d6e63')); ctx.fill()
        x = 780
        while x < 1060:
            w = rng.uniform(16, 30); h = rng.uniform(30, 58)
            col = hx(rng.choice(['#e63946', '#3a86ff', '#ffb703', '#8338ec', '#06d6a0', '#ff70a6', '#f1faee']))
            rrect(ctx, x, y + 60 - h, w, h, 4); fill_stroke(ctx, col, 2)
            x += w + 6
    # floor
    g = cairo.LinearGradient(0, FLOOR_Y, 0, H)
    g.add_color_stop_rgb(0, *hx('#b9c4cf')); g.add_color_stop_rgb(1, *hx('#e8edf2'))
    ctx.rectangle(0, FLOOR_Y, W, H - FLOOR_Y); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, FLOOR_Y - 6, W, 12); ctx.set_source_rgb(*hx('#5c6b7a')); ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.07); ctx.set_line_width(2)
    y = FLOOR_Y + 30; step = 30
    while y < H:
        ctx.move_to(0, y); ctx.line_to(W, y); y += step; step *= 1.18
    for i in range(-8, 18):
        ctx.move_to(W / 2 + i * 70, FLOOR_Y); ctx.line_to(W / 2 + i * 200, H)
    ctx.stroke()
    # light pools from ceiling lamps
    for lx, ly, rx in ((200, 1180, 260), (640, 1160, 280), (980, 1260, 240), (420, 1560, 340), (880, 1700, 330)):
        g = cairo.RadialGradient(lx, ly, 0, lx, ly, rx)
        g.add_color_stop_rgba(0, 1, 1, 0.97, 0.38); g.add_color_stop_rgba(1, 1, 1, 1, 0)
        ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 0.32); ctx.translate(-lx, -ly)
        ctx.arc(lx, ly, rx, 0, 6.3); ctx.set_source(g); ctx.fill(); ctx.restore()
    # 3D columns at the window edges with floor reflections
    for cx in (330, 760):
        g = cairo.LinearGradient(cx - 26, 0, cx + 26, 0)
        g.add_color_stop_rgb(0, *hx('#7b8794')); g.add_color_stop_rgb(0.35, *hx('#e4e9ef'))
        g.add_color_stop_rgb(0.7, *hx('#aab4bf')); g.add_color_stop_rgb(1, *hx('#5d6875'))
        ctx.rectangle(cx - 26, HEAD_H, 52, FLOOR_Y + 8 - HEAD_H); ctx.set_source(g); ctx.fill()
        ctx.rectangle(cx - 26, HEAD_H, 52, FLOOR_Y + 8 - HEAD_H); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        ctx.save(); ctx.translate(cx, FLOOR_Y + 14); ctx.scale(1, 0.25); ctx.arc(0, 0, 34, 0, 6.3); ctx.restore()
        ctx.set_source_rgba(0, 0, 0, 0.25); ctx.fill()
        g2 = cairo.LinearGradient(0, FLOOR_Y + 10, 0, FLOOR_Y + 150)
        g2.add_color_stop_rgba(0, 0.6, 0.65, 0.72, 0.35); g2.add_color_stop_rgba(1, 0.6, 0.65, 0.72, 0)
        ctx.rectangle(cx - 24, FLOOR_Y + 10, 48, 140); ctx.set_source(g2); ctx.fill()

def counter(ctx, x0, x1, fy, s, col, label=None, lcol=WHITE):
    h = 95 * s
    rrect(ctx, x0, fy - h, x1 - x0, h, 8 * s); fill_stroke(ctx, col, 3.5)
    rrect(ctx, x0 - 6 * s, fy - h - 10 * s, x1 - x0 + 12 * s, 14 * s, 5 * s); fill_stroke(ctx, hx('#e9ecef'), 3)
    if label:
        text(ctx, label, (x0 + x1) / 2, fy - h / 2, 30 * s * 1.6, lcol)

def draw_arch(ctx, x, fy, s, t, beep):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    rrect(ctx, -70, -250, 22, 250, 6); fill_stroke(ctx, hx('#9aa5b1'), 3.5)
    rrect(ctx, 48, -250, 22, 250, 6); fill_stroke(ctx, hx('#9aa5b1'), 3.5)
    rrect(ctx, -76, -270, 152, 30, 8); fill_stroke(ctx, hx('#9aa5b1'), 3.5)
    ctx.arc(0, -255, 9, 0, 6.3)
    ctx.set_source_rgb(*(RED if beep else hx('#06d6a0'))); ctx.fill()
    ctx.restore()

def draw_xray(ctx, x0, fy, s, t):
    ctx.save(); ctx.translate(x0, fy); ctx.scale(s, s)
    ctx.rectangle(-30, -70, 420, 14); ctx.set_source_rgb(*hx('#343a40')); ctx.fill()
    # trays moving
    for i in range(4):
        tx = ((t * 55 + i * 105) % 420) - 30
        rrect(ctx, tx, -98, 80, 28, 5); fill_stroke(ctx, hx('#adb5bd'), 2.5)
        cols = [hx('#e63946'), hx('#3a86ff'), hx('#495057'), hx('#ffb703')]
        rrect(ctx, tx + 12, -116, 46, 20, 5); fill_stroke(ctx, cols[i], 2)
    rrect(ctx, 110, -190, 170, 135, 12); fill_stroke(ctx, hx('#ced4da'), 4)
    rrect(ctx, 130, -120, 130, 66, 6); ctx.set_source_rgb(*hx('#212529')); ctx.fill()
    for i in range(5):
        ctx.rectangle(132 + i * 26, -120, 22, 66); ctx.set_source_rgba(0.2, 0.2, 0.2, 1); ctx.fill()
    text(ctx, "X-RAY", 195, -158, 30, INK)
    ctx.rectangle(-30, -56, 8, 56); ctx.rectangle(382, -56, 8, 56); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.restore()

def draw_bench(ctx, x0, n, fy, s):
    for i in range(n):
        x = x0 + i * 120 * s
        rrect(ctx, x, fy - 150 * s, 104 * s, 96 * s, 16 * s); fill_stroke(ctx, hx('#4a5568'), 3.5)
        rrect(ctx, x, fy - 60 * s, 104 * s, 26 * s, 8 * s); fill_stroke(ctx, hx('#2d3748'), 3)
    ctx.rectangle(x0 + 10 * s, fy - 36 * s, 8 * s, 36 * s); ctx.rectangle(x0 + (n * 120 - 30) * s, fy - 36 * s, 8 * s, 36 * s)
    ctx.set_source_rgb(*INK); ctx.fill()

def draw_buggy(ctx, x, fy, s, t, passengers):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    rrect(ctx, -170, -40, 340, 40, 12); fill_stroke(ctx, hx('#f8f9fa'), 4)
    ctx.move_to(-150, -170); ctx.line_to(-150, -40); ctx.move_to(150, -170); ctx.line_to(150, -40)
    ctx.set_source_rgb(*INK); ctx.set_line_width(6); ctx.stroke()
    rrect(ctx, -165, -190, 330, 26, 8); fill_stroke(ctx, hx('#118ab2'), 3.5)
    on = (t * 3) % 1.0 < 0.5
    ctx.arc(0, -198, 10, 0, 6.3); fill_stroke(ctx, hx('#ff9f1c') if on else hx('#9c6b2f'), 2.5)
    if on:
        ctx.arc(0, -198, 22, 0, 6.3); ctx.set_source_rgba(1, 0.62, 0.1, 0.35); ctx.fill()
    ctx.restore()
    for (dx, f) in passengers:
        draw_person(ctx, x + dx * s, fy - 34 * s, s, f, t, mode='sit',
                    action=('wave' if f.get('wave') else None))
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    rrect(ctx, -175, -70, 350, 46, 12); fill_stroke(ctx, hx('#118ab2'), 4)
    text(ctx, "AIRPORT", 0, -47, 26, WHITE)
    for wx in (-120, 120):
        ctx.arc(wx, -6, 20, 0, 6.3); fill_stroke(ctx, INK, 2)
        ctx.arc(wx, -6, 8, 0, 6.3); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
    ctx.restore()

def draw_trolley(ctx, x, fy, s, cases, flip=1):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s * flip, s)
    ctx.set_source_rgb(*hx('#9aa5b1')); ctx.set_line_width(6)
    ctx.move_to(-60, -8); ctx.line_to(60, -8); ctx.move_to(60, -8); ctx.line_to(78, -110); ctx.stroke()
    for wx in (-48, 48):
        ctx.arc(wx, -4, 8, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    y = -10
    for i, c in enumerate(cases):
        w = 110 - i * 18; h = 36
        rrect(ctx, -60 + i * 6, y - h, w, h, 8); fill_stroke(ctx, c, 3.5)
        y -= h
    ctx.restore()

def wet_sign(ctx, x, fy, s):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    ctx.move_to(-34, 0); ctx.line_to(-12, -110); ctx.line_to(12, -110); ctx.line_to(34, 0); ctx.close_path()
    fill_stroke(ctx, YEL, 3.5)
    text(ctx, "!", 0, -62, 44, INK)
    ctx.restore()

def rope_posts(ctx, xs, fy, s):
    for x in xs:
        rrect(ctx, x - 5 * s, fy - 80 * s, 10 * s, 80 * s, 3); fill_stroke(ctx, hx('#c9ced6'), 2)
    for a, b in zip(xs, xs[1:]):
        ctx.move_to(a, fy - 72 * s); ctx.curve_to(a + 20, fy - 52 * s, b - 20, fy - 52 * s, b, fy - 72 * s)
    ctx.set_source_rgb(*hx('#c1121f')); ctx.set_line_width(5 * s); ctx.stroke()

def pet_carrier(ctx, x, fy, s):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    rrect(ctx, -46, -70, 92, 70, 12); fill_stroke(ctx, hx('#90be6d'), 3.5)
    rrect(ctx, -30, -56, 60, 44, 8); ctx.set_source_rgb(*hx('#2b2d42')); ctx.fill()
    ctx.set_source_rgb(*hx('#adb5bd')); ctx.set_line_width(3)
    for i in range(5):
        ctx.move_to(-26 + i * 13, -56); ctx.line_to(-26 + i * 13, -12)
    ctx.stroke()
    for ex in (-8, 8):
        ctx.arc(ex, -36, 4, 0, 6.3); ctx.set_source_rgb(*hx('#ffd166')); ctx.fill()
    ctx.restore()

# ---------------- carousel ----------------
CAR_C = (830, 1575); CAR_R = (205, 46)

def carousel_items(t):
    out = []
    cols = CASEC
    n = 9
    for i in range(n):
        th = t * 0.42 + i * 2 * math.pi / n
        x = CAR_C[0] + CAR_R[0] * math.cos(th)
        y = CAR_C[1] + CAR_R[1] * math.sin(th)
        out.append((y, x, i, th))
    return out

WHISKERS_CASE = 4

def whiskers_pos(t):
    th = t * 0.42 + WHISKERS_CASE * 2 * math.pi / 9
    return CAR_C[0] + CAR_R[0] * math.cos(th), CAR_C[1] + CAR_R[1] * math.sin(th)

def draw_carousel(ctx, t, items_filter=None):
    cx, cy = CAR_C; s = scl(cy)
    # belt
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.26)
    ctx.arc(0, 0, CAR_R[0] + 40, 0, 6.3); fill_stroke(ctx, hx('#495057'), 4)
    ctx.restore()
    ctx.save(); ctx.translate(cx, cy + 10); ctx.scale(1, 0.26)
    ctx.arc(0, 0, CAR_R[0] + 40, 0, math.pi); ctx.restore()
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.26)
    ctx.arc_negative(0, 0, CAR_R[0] + 40, math.pi, 0); ctx.restore()
    ctx.close_path(); fill_stroke(ctx, hx('#343a40'), 3)
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.26)
    ctx.arc(0, 0, CAR_R[0] - 40, 0, 6.3); ctx.restore(); fill_stroke(ctx, hx('#adb5bd'), 3)
    # slats
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.26)
    for k in range(36):
        a = k * 2 * math.pi / 36 + t * 0.42
        ctx.move_to((CAR_R[0] - 38) * math.cos(a), (CAR_R[0] - 38) * math.sin(a))
        ctx.line_to((CAR_R[0] + 38) * math.cos(a), (CAR_R[0] + 38) * math.sin(a))
    ctx.restore(); ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(2); ctx.stroke()
    # sign pillar
    ctx.rectangle(cx - 6, cy - 190, 12, 190); ctx.set_source_rgb(*hx('#6c757d')); ctx.fill()
    rrect(ctx, cx - 95, cy - 250, 190, 64, 10); fill_stroke(ctx, hx('#121820'), 4)
    text(ctx, "BAGGAGE 3", cx, cy - 218, 30, YEL)
    items = sorted(carousel_items(t))
    for y, x, i, th in items:
        lying = True
        draw_case(ctx, x, y + 6, s * 1.05, CASEC[i % len(CASEC)], lying=True)
        if i == WHISKERS_CASE:
            draw_cat(ctx, x - 6 * s, y - 24 * s, s * 1.05, WHISKERS, t=t, sit=True, facing=1)
        if i == 7:
            draw_cat(ctx, x - 6 * s, y - 24 * s, s * 0.95, dict(kind='cat', coat='black', collar='blue', green_eyes=True), t=t, sit=True, facing=-1)

ZIG = {'tmax': 1e9, 'ph': 0.0}

def ziggy_x(t):
    return 520 + 330 * math.sin(min(t, ZIG['tmax']) * 0.32 + ZIG['ph'])

def lola_x(t):
    tc = min(t, ZIG['tmax'])
    return 760 + 150 * math.sin(tc * 0.22 + 1.2)

def bandit_state(t):
    tc = min(t, ZIG['tmax'])
    x = 480 + 170 * math.sin(tc * 0.5 + 2.0)
    v = math.cos(tc * 0.5 + 2.0)
    return x, (1 if v > 0 else -1), (t < ZIG['tmax'])

# ---------------- world entities ----------------
class E:
    def __init__(self, fy, fn, x=0, tag=None):
        self.fy0 = fy; self.fn = fn; self.x = x; self.tag = tag
    def depth(self, t):
        return self.fy0(t) if callable(self.fy0) else self.fy0

def build_world():
    rng = random.Random(21)
    ents = []
    P = lambda **k: rand_person(rng, **k)
    def add(fy, fn, tag=None):
        ents.append(E(fy, fn, tag=tag))
    # ---- cafe: barista + customers
    bar = P(apron='black', hat='cap', hatc='black', kid=False)
    add(1000, lambda c, t, f=bar: draw_person(c, 110, 1000, scl(1000), f, t, action='serve'))
    add(1004, lambda c, t: counter(c, 20, 310, 1004, scl(1004), hx('#8d5b4c'), None))
    cus = [P(kid=False), P(kid=False), P(kid=False)]
    add(1060, lambda c, t, f=cus[0]: draw_person(c, 80, 1060, scl(1060), f, t, action='point'))
    add(1070, lambda c, t, f=cus[1]: draw_person(c, 190, 1070, scl(1070), f, t, action='coffee'))
    add(1085, lambda c, t, f=cus[2]: draw_person(c, 285, 1085, scl(1085), f, t, action='paper'))
    # ---- security
    guard = P(kid=False, shirt='white', lanyard=True, hat='none')
    add(1035, lambda c, t, f=guard: draw_person(c, 425, 1035, scl(1035), f, t, action='wand'))
    add(1040, lambda c, t: draw_xray(c, 560, 1040, scl(1040), t))
    walker_through = [P(kid=False), P(kid=False), P(kid=False)]
    def arch_fn(c, t):
        cyc = 4.0; k = (t % cyc) / cyc; idx = int(t // cyc) % 3
        x = 440 + k * 200
        beep = 0.42 < k < 0.6 and idx == 1
        f = walker_through[idx]
        inside = abs(x - 520) < 40
        if x < 520:
            draw_person(c, x, 1042, scl(1042), f, t, mode='walk', phase=t * 6)
            draw_arch(c, 520, 1045, scl(1045), t, beep)
        else:
            draw_arch(c, 520, 1045, scl(1045), t, beep)
            draw_person(c, x, 1048, scl(1048), f, t, mode='walk', phase=t * 6)
        if beep:
            text(c, "BEEP!", 520, 1045 - 290 * scl(1045), 34, RED, outline=WHITE, olw=6)
    add(1045, arch_fn)
    q = [P(kid=False, stubble=True, hat='beanie', hatc='black', shirt='blue', pom=False), P(kid=False), P(kid=False)]
    for i, f in enumerate(q):
        add(1080 + i * 6, lambda c, t, f=f, i=i: draw_person(c, 360 + i * 58 - 4 * math.sin(t * 0.7 + i), 1080 + i * 6,
                                                              scl(1080), f, t, action='passport' if i != 1 else 'text'))
    add(1095, lambda c, t: rope_posts(c, [330, 420, 510], 1100, scl(1100)))
    # ---- duty free shoppers
    sh = [P(kid=False, hair='bob', hairc='black', glasses='sun', shirt='purple'), P(kid=False)]
    add(1010, lambda c, t, f=sh[0]: draw_person(c, 880, 1010, scl(1010), f, t, action='handbag'))
    add(1020, lambda c, t, f=sh[1]: draw_person(c, 1000, 1020, scl(1020), f, t, action='point'))
    # ---- check-in desk (mid left)
    agent = P(kid=False, shirt='navy', hat='pillbox', hatc='red', scarf='red', hair='bun')
    add(1170, lambda c, t, f=agent: draw_person(c, 120, 1170, scl(1170), f, t, action='text'))
    def checkin(c, t):
        s = scl(1176)
        counter(c, 30, 220, 1176, s, hx('#1d3557'), None)
        c.rectangle(60, 1176 - 330 * s, 6, 240 * s); c.rectangle(184, 1176 - 330 * s, 6, 240 * s)
        c.set_source_rgb(*hx('#6c757d')); c.fill()
        rrect(c, 34, 1176 - 360 * s, 182, 44, 8); fill_stroke(c, hx('#1d3557'), 3)
        text(c, "CHECK-IN", 125, 1176 - 360 * s + 22, 28, WHITE)
    add(1176, checkin)
    def belt(c, t):
        s = scl(1180)
        c.rectangle(222, 1180 - 40 * s, 110, 30 * s); c.set_source_rgb(*hx('#343a40')); c.fill()
        k = (t * 0.3) % 1.0
        draw_case(c, 236 + k * 90, 1180 - 34 * s, s * 0.9, CASEC[int(t * 0.3) % 6], lying=True)
    add(1181, belt)
    chk = P(kid=False)
    add(1235, lambda c, t, f=chk: draw_person(c, 300, 1235, scl(1235), f, t, action='grab'))
    add(1238, lambda c, t: draw_case(c, 245, 1238, scl(1238), CASEC[2]))
    # ---- cleaner
    cl = P(kid=False, vest=True, hat='cap', hatc='grey')
    add(1215, lambda c, t, f=cl: draw_person(c, 560, 1215, scl(1215), f, t, action='mop'))
    add(1222, lambda c, t: wet_sign(c, 650, 1222, scl(1222)))
    # ---- Lola selfie (family 1)
    def lola(c, t):
        moving = t < ZIG['tmax']
        draw_person(c, lola_x(t), 1240, scl(1240), LOLA, t, mode='walk' if moving else 'stand',
                    phase=t * 3.5, action='selfie')
    add(1240, lola, tag=1)
    sf = P(kid=False)
    add(1225, lambda c, t, f=sf: draw_person(c, 990, 1225, scl(1225), f, t, action='selfie'))
    # ---- buggy
    bpass = [(-90, P(kid=False, hair='short', hairc='grey')), (40, P(kid=False, hair='bun', hairc='grey', wave=True))]
    drv = P(kid=False, vest=True)
    def buggy(c, t):
        k = (t % 11) / 11
        x = -260 + k * (W + 520)
        draw_buggy(c, x, 1320, scl(1320), t, [(-110, drv)] + [(dx + 40, f) for dx, f in bpass])
    add(1320, buggy)
    # ---- crew walking right->left
    pilot = P(kid=False, shirt='white', hat='pilot', tie='black', wings=True, hair='short')
    att = [P(kid=False, shirt='navy', hat='pillbox', hatc='red', scarf='red', hair='bun', skirt='navy'),
           P(kid=False, shirt='navy', hat='pillbox', hatc='red', scarf='red', hair='bun', skirt='navy')]
    def crew(c, t, i, f):
        sp = 70; span = W + 500
        x = W + 200 - ((t * sp + i * 95) % span)
        draw_case(c, x + 50 * scl(1365), 1365 + i * 3, scl(1365), CASEC[5], tilt=0.15)
        draw_person(c, x, 1365 + i * 3, scl(1365), f, t, mode='walk', phase=t * 6.5 + i)
    for i, f in enumerate([pilot] + att):
        add(1365 + i * 3, lambda c, t, i=i, f=f: crew(c, t, i, f))
    # ---- Ziggy riding a suitcase (family 2)
    def ziggy(c, t):
        x = ziggy_x(t); s = scl(1440)
        draw_case(c, x, 1440, s * 1.45, hx('#06d6a0'), lying=True)
        draw_person(c, x, 1440 - 40 * s, s * 1.25, ZIGGY, t, mode='sit', action='lolly')
    add(1440, ziggy, tag=2)
    # ---- walkers mid
    lanes = [(1120, -1), (1150, 1), (1200, -1), (1270, -1), (1350, 1), (1400, 1), (1480, -1), (1530, 1)]
    for fy, d in lanes:
        for j in range(4):
            f = P()
            sp = rng.uniform(60, 100)
            x0 = rng.uniform(0, W + 400)
            case = rng.choice(CASEC) if rng.random() < 0.5 else None
            def wk(c, t, f=f, fy=fy, d=d, sp=sp, x0=x0, case=case):
                s = scl(fy); x = ((x0 + d * sp * t) % (W + 400)) - 200
                if case is not None:
                    draw_case(c, x - d * 58 * s, fy, s, case, tilt=-d * 0.15)
                draw_person(c, x, fy, s, f, t, mode='walk', phase=t * 6.8 + x0)
            add(fy + j, wk)
    # kid with balloon + parent
    par = P(kid=False); kb = P(kid=True)
    def balloon(c, t):
        x = ((200 + 55 * t) % (W + 400)) - 200; fy = 1300
        draw_person(c, x, fy, scl(fy), par, t, mode='walk', phase=t * 6)
        draw_person(c, x + 70 * scl(fy), fy + 4, scl(fy), kb, t, mode='walk', phase=t * 7, action='balloon')
    add(1300, balloon)
    # ---- front bench (Sid = family 0)
    bs = scl(1640)
    add(1600, lambda c, t: draw_bench(c, 40, 4, 1640 - 2, bs))
    sitters = [(P(kid=False), 'sleep'), (SID, 'paper_swipe'), (P(kid=False), 'laptop'), (P(kid=False), 'eat')]
    for i, (f, a) in enumerate(sitters):
        x = 40 + (i * 120 + 52) * bs
        add(1641 + i * 0.1, lambda c, t, f=f, a=a, x=x: draw_person(c, x, 1640 - 18 * bs, bs, f, t, mode='sit', action=a),
            tag=0 if f is SID else None)
    # ---- carousel + waiting people
    for i, (x, fy) in enumerate([(700, 1495), (880, 1490), (1010, 1500)]):
        f = P(kid=(i == 1)) if i != 1 else P(kid=True, stripes='redw', hat='cap', hatc='black')
        add(fy, lambda c, t, f=f, x=x, fy=fy: draw_person(c, x, fy, scl(fy), f, t, action=('grab' if i == 0 else None)))
    add(1575, lambda c, t: draw_carousel(c, t))
    for i, (x, fy) in enumerate([(700, 1690), (990, 1700)]):
        f = P(kid=False)
        add(fy, lambda c, t, f=f, x=x, fy=fy, i=i: (draw_trolley(c, x + 70 * scl(fy), fy, scl(fy), [CASEC[i + 1], CASEC[i + 3]]),
                                                     draw_person(c, x, fy, scl(fy), f, t, action='push')))
    # ---- Bandit (family 3)
    def bandit(c, t):
        x, d, mv = bandit_state(t)
        draw_dog(c, x, 1745, scl(1745) * 1.05, BANDIT, phase=t * 9, moving=mv, facing=d, t=t)
    add(1745, bandit, tag=3)
    # sniffer dog handler (front walking)
    hd = P(kid=False, shirt='navy', vest=True, hat='cap', hatc='navy')
    k9 = rand_dog(rng, coat='golden', vest=True, collar='black')
    def sniff(c, t):
        fy = 1830; s = scl(fy); x = W + 200 - ((t * 60) % (W + 500))
        draw_dog(c, x - 110 * s, fy + 6, s * 0.85, k9, phase=t * 8, moving=True, facing=-1)
        c.move_to(x - 30 * s, fy - 70 * s); c.line_to(x - 110 * s - 40 * s, fy - 70 * s)
        c.set_source_rgb(*INK); c.set_line_width(2.5); c.stroke()
        draw_person(c, x, fy, s, hd, t, mode='walk', phase=t * 6)
    add(1830, sniff)
    # late runner
    rn = P(kid=False, hair='short', tie='red', shirt='white')
    def runner(c, t):
        fy = 1880; s = scl(fy); cyc = 9.0; k = (t % cyc) / cyc
        x = -200 + k * 3.0 * (W + 400)
        if x < W + 200:
            draw_case(c, x - 70 * s, fy, s, CASEC[0], tilt=-0.35)
            draw_person(c, x, fy, s, dict(rn, mood='scared'), t, mode='run', phase=t * 15)
    add(1880, runner)
    # dad with kid on shoulders
    dad = P(kid=False, big=True); kid = P(kid=True)
    def shoulders(c, t):
        fy = 1790; s = scl(fy); x = ((300 + 50 * t) % (W + 400)) - 200
        draw_person(c, x, fy, s, dad, t, mode='walk', phase=t * 5.5, action='shoulder_kid')
        draw_person(c, x, fy - 205 * s, s, kid, t, mode='sit', action='cheer')
    add(1790, shoulders)
    # front walkers
    for j, (fy, d) in enumerate([(1720, -1), (1760, 1), (1860, -1), (1900, 1)]):
        f = P()
        sp = rng.uniform(55, 85); x0 = rng.uniform(0, W + 400)
        case = rng.choice(CASEC) if rng.random() < 0.6 else None
        dog = rand_dog(rng) if j == 1 else None
        def wk2(c, t, f=f, fy=fy, d=d, sp=sp, x0=x0, case=case, dog=dog):
            s = scl(fy); x = ((x0 + d * sp * t) % (W + 400)) - 200
            if dog is not None:
                draw_dog(c, x - d * 100 * s, fy + 4, s * 0.85, dog, phase=t * 8, moving=True, facing=d)
            if case is not None:
                draw_case(c, x - d * 58 * s, fy, s, case, tilt=-d * 0.15)
            draw_person(c, x, fy, s, f, t, mode='walk', phase=t * 6 + x0, action=('phone' if j == 2 else None))
        add(fy, wk2)
    # pet carrier and plant
    add(1250, lambda c, t: pet_carrier(c, 420, 1250, scl(1250)))
    # ---- arrivals: welcome banner + chauffeur
    wa, wb = P(kid=False), P(kid=True)
    def welcome(c, t):
        fy = 1125; s = scl(fy)
        draw_person(c, 620, fy, s, wa, t, action='cheer')
        draw_person(c, 720, fy + 4, s, wb, t, action='cheer')
        y = fy - 250 * s + 6 * math.sin(t * 4)
        rrect(c, 560, y - 26, 220, 52, 6); fill_stroke(c, WHITE, 3)
        text(c, "WELCOME HOME!", 670, y, 24, RED)
    add(1125, welcome)
    chf = P(kid=False, shirt='black', hat='flatcap', hatc='black', tie='black')
    def chauffeur(c, t):
        fy = 1160; s = scl(fy)
        draw_person(c, 1020, fy, s, chf, t, action='map')
        rrect(c, 980, fy - 150 * s, 80, 34, 4); fill_stroke(c, WHITE, 2.5)
        text(c, "MR SMITH", 1020, fy - 150 * s + 17, 14, INK)
    add(1160, chauffeur)
    # ---- spilled suitcase
    sp = P(kid=False)
    def spill(c, t):
        fy = 1395; s = scl(fy)
        c.save(); c.translate(150, fy); c.scale(s, s)
        rrect(c, -70, -34, 140, 34, 8); fill_stroke(c, hx('#8338ec'), 3.5)
        rrect(c, -70, -110, 140, 70, 8); fill_stroke(c, hx('#9d4edd'), 3.5)
        rng2 = random.Random(5)
        for k in range(9):
            cx_ = rng2.uniform(-170, 190); cy_ = rng2.uniform(-30, 10)
            col = hx(rng2.choice(['#ff70a6', '#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#f1faee']))
            rrect(c, cx_ - 24, cy_ - 12, 48, 24, 8); fill_stroke(c, col, 2.5)
        c.restore()
        draw_person(c, 245, fy + 6, s, sp, t, mode='sit', action='grab')
    add(1395, spill)
    # ---- vending machine user (back right wall)
    return ents

ENTS = build_world()

def haze(ctx, y0, a):
    g = cairo.LinearGradient(0, HEAD_H, 0, y0 + 200)
    g.add_color_stop_rgba(0, 0.88, 0.92, 0.97, a); g.add_color_stop_rgba(1, 0.88, 0.92, 0.97, 0)
    ctx.rectangle(0, HEAD_H, W, y0 + 200 - HEAD_H); ctx.set_source(g); ctx.fill()

def draw_world(ctx, t, plane_t=None):
    back_wall(ctx, t, plane_t)
    passes = [(1060, 0.16), (1250, 0.10)]
    for e in sorted(ENTS, key=lambda e: e.depth(t)):
        while passes and e.depth(t) > passes[0][0]:
            haze(ctx, *passes.pop(0))
        e.fn(ctx, t)
    # vignette + top light
    g = cairo.RadialGradient(W / 2, 1150, 450, W / 2, 1150, 1150)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.28)
    ctx.rectangle(0, HEAD_H, W, H - HEAD_H); ctx.set_source(g); ctx.fill()

# family positions for reveal: (cx, cy, r)
def fam_center(i, t):
    if i == 0:
        bs = scl(1640); x = 40 + (120 + 52) * bs
        return x, 1640 - 150 * bs, 120 * bs
    if i == 1:
        s = scl(1240); return lola_x(t), 1240 - 115 * s, 150 * s
    if i == 2:
        s = scl(1440); x = ziggy_x(t); return x, 1440 - 115 * s, 130 * s
    if i == 3:
        x, d, _ = bandit_state(t); s = scl(1745) * 1.05; return x + 30 * s * d, 1745 - 60 * s, 105 * s
    x, y = whiskers_pos(t); s = scl(CAR_C[1]) * 1.05
    return x, y - 70 * s, 80 * s
