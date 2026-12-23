"""S1E6: a packed railway terminus. Fixed full-frame camera (same zoom as the shopping centre), everyone busy."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign
from mall import map_glow, COLS

CFG = {"dog_theft": 40.3, "tmax": 1e9}

U = 1.01
TRK = [205, 500, 795]          # track centre x
TW = 108                       # train width
BUF_Y = 724                    # buffer stops
BAR_Y = 800                    # ticket barrier line
GATES = [70, 160, 250, 340, 430, 650, 740, 830, 920, 1010]

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

def suitcase(ctx, x, y, fc, col, sd, vert=0):
    """A wheeled case trailing behind someone walking (fc = facing), or below/above them if walking vertically."""
    if vert:
        cx, cy = x + 11, y + (6 if vert < 0 else -4)
        ctx.move_to(x + 7, y - 30); ctx.line_to(cx, cy - 22)
    else:
        cx, cy = x - fc * 20, y + 2
        ctx.move_to(x - fc * 6, y - 30); ctx.line_to(cx + fc * 4, cy - 22)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(1.4); ctx.stroke()
    shape(ctx, rect_pts(cx - 8, cy - 22, 16, 22, 5), col, sd, 0.15, 1.1)
    ctx.move_to(cx - 8, cy - 11); ctx.line_to(cx + 8, cy - 11); ctx.set_source_rgba(*INKC, 0.4); ctx.set_line_width(1); ctx.stroke()
    for wx in (-5, 5):
        ctx.arc(cx + wx, cy + 1, 1.8, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()

def trolley(ctx, x, y, d, sd, cases=True):
    """Luggage trolley pointing in direction d (dx, dy unit), handle end at (x, y)."""
    dx, dy = d
    fx, fy = x + dx * 30, y + dy * 16
    ctx.move_to(x, y - 30); ctx.line_to(fx - dx * 6, fy - 8)
    ctx.set_source_rgb(*hx('#868e96')); ctx.set_line_width(2.2); ctx.stroke()
    shape(ctx, rect_pts(min(x, fx) - 10 + dx * 4, min(y, fy) - 10, abs(fx - x) + 20 - abs(dx) * 8, abs(fy - y) + 12, 4),
          hx('#ced4da'), sd, 0.1, 1.2)
    for (wx, wy) in ((x + dx * 8, y + 1), (fx, fy + 1)):
        ctx.arc(wx - 6, wy, 2.4, 0, 6.3); ctx.arc(wx + 6, wy, 2.4, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
    if cases:
        mx, my = (x + fx) / 2 + dx * 6, (y + fy) / 2
        shape(ctx, rect_pts(mx - 11, my - 24, 22, 16, 4), hx(['#e63946', '#2a9d8f', '#ffd166', '#3a86ff'][sd % 4]), sd + 1, 0.15, 1.1)
        shape(ctx, rect_pts(mx - 8, my - 34, 16, 10, 4), hx(['#9d4edd', '#f77f00', '#90be6d'][sd % 3]), sd + 2, 0.15, 1.0)

def pigeon(ctx, x, y, t, sd):
    ph = t * 3 + sd
    peck = max(0.0, math.sin(ph * 2)) ** 4
    flap = (int(t * 0.5 + sd * 0.37) % 9 == 0)
    ctx.save(); ctx.translate(x + 3 * math.sin(ph * 0.4), y)
    shape(ctx, ell_pts(0, -5, 6, 4, 8), hx('#8d99ae'), sd, 0.1, 1.0)
    shape(ctx, ell_pts(5, -9 + peck * 5, 2.8, 2.6, 6), hx('#6c757d'), sd + 1, 0.1, 0.9)
    if flap:
        a = math.sin(t * 30) * 7
        ctx.move_to(-2, -7); ctx.line_to(-10, -12 - a); ctx.line_to(2, -8); ctx.close_path(); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
    ctx.restore()

def newspaper(ctx, x, y, u, t, sd, lower=0.0, sit=True):
    """A big open broadsheet held up in front of a seated person's face; `lower` 0..1 drops it to peek."""
    top = y - (60 if sit else 76) * u + lower * 18 * u
    ctx.save(); ctx.translate(x, top)
    shape(ctx, [(-19, 0), (0, 2), (19, 0), (19, 24), (0, 26), (-19, 24)], hx('#f8f9fa'), sd, 0.15, 1.2)
    ctx.move_to(0, 2); ctx.line_to(0, 26); ctx.set_source_rgba(*INKC, 0.5); ctx.set_line_width(1); ctx.stroke()
    for side in (-1, 1):
        for q in range(5):
            ctx.move_to(side * 3, 6 + q * 4); ctx.line_to(side * 16, 6 + q * 4)
    ctx.set_source_rgba(*INKC, 0.35); ctx.set_line_width(1); ctx.stroke()
    ctx.rectangle(-16, 4, 11, 6); ctx.set_source_rgba(*INKC, 0.6); ctx.fill()
    ctx.restore()

# ---------------------------------------------------------------- crooks
LOOP = [(250, 1150), (870, 1150), (870, 1385), (250, 1385)]
def zig_state(t):
    """Ziggy scooting round the concourse on a luggage trolley."""
    tc = min(t, CFG['tmax'])
    segs = [(LOOP[i], LOOP[(i + 1) % 4]) for i in range(4)]
    lens = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in segs]
    sp = 58.0
    u = (tc * sp + 300) % sum(lens)
    for (a, b), L in zip(segs, lens):
        if u < L:
            k = u / L
            d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
            return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, d
        u -= L
    return LOOP[0][0], LOOP[0][1], (1, 0)

def zig_pos(t):
    x, y, _ = zig_state(t); return x, y

LOLA_X = 646
def lola_state(t):
    """Lola strolling up and down platform 3, towing her designer suitcase."""
    tc = min(t, CFG['tmax'])
    y0, y1 = 760, 380; sp = 34.0
    d = (y0 - y1) / sp; per = 2 * d + 3.0
    u = (tc + 11.4) % per
    if u < d:
        return LOLA_X, y0 - (y0 - y1) * u / d, -1
    if u < d + 1.5:
        return LOLA_X, y1, 0
    if u < 2 * d + 1.5:
        return LOLA_X, y1 + (y0 - y1) * (u - d - 1.5) / d, 1
    return LOLA_X, y0, 0

def lola_pos(t):
    x, y, _ = lola_state(t); return x, y

SID_SEAT = (452, 1294)
def sid_state(t):
    """Sid on a bench behind a newspaper, lowering it now and then to peek around."""
    tc = min(t, CFG['tmax'])
    u = tc % 6.5
    lower = smooth(clamp((u - 4.2) / 0.4)) * (1 - smooth(clamp((u - 5.8) / 0.4)))
    return SID_SEAT[0], SID_SEAT[1], lower

def sid_pos(t):
    return SID_SEAT

HIDE = (318, 1574)
GRAB = (742, 1622)
LOST = (770, 1590)
def bandit_state(tt):
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    if tc < TH - 4.6:
        return HIDE, 'peek', 1
    if tc < TH - 0.3:
        k = (tc - (TH - 4.6)) / 4.3
        return (HIDE[0] + (GRAB[0] - HIDE[0]) * k, HIDE[1] + (GRAB[1] - HIDE[1]) * k), 'sneak', 1
    if tc < TH + 0.6:
        return GRAB, 'dig', 1
    if tc < TH + 2.6:
        k = (tc - TH - 0.6) / 2.0
        return (GRAB[0] + (HIDE[0] - GRAB[0]) * k, GRAB[1] + (HIDE[1] - GRAB[1]) * k), 'run', -1
    return HIDE, 'peek', 1

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

# ---------------------------------------------------------------- scene
def scene_station(ctx, t=0.0, seed=66):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    P = lambda **k: shopper(rand_person(rng, **k), rng)
    items = []
    def add(y, fn):
        items.append((y, len(items), fn))
    pid = [0]
    def pop(c, s_, x, y, col, size=13):
        if (t * 3) % 1 < 0.75:
            txt(c, s_, x, y, size, col)
    def walker(x0, x1, y, speed, off, f, u, act=None, pause=0.0, y1=None, extra=None, case=None):
        pid[0] += 1; s = pid[0]
        y1 = y if y1 is None else y1
        d = max(1.0, math.hypot(x1 - x0, y1 - y)); per = 2 * d / speed + 2 * pause
        vert = abs(y1 - y) > abs(x1 - x0)
        def pos(tt):
            q = (tt + off) % per
            if q < d / speed:
                k = q / (d / speed); return x0 + (x1 - x0) * k, y + (y1 - y) * k, (1 if x1 > x0 else -1), q * speed, True, (1 if y1 > y else -1)
            q -= d / speed
            if q < pause:
                return x1, y1, (1 if x1 > x0 else -1), 0, False, 0
            q -= pause
            if q < d / speed:
                k = q / (d / speed); return x1 + (x0 - x1) * k, y1 + (y - y1) * k, (-1 if x1 > x0 else 1), q * speed, True, (-1 if y1 > y else 1)
            return x0, y, (-1 if x1 > x0 else 1), 0, False, 0
        def fn(c):
            x, yy, fc, dist, moving, vy = pos(t)
            if vert:
                v = 'front' if vy > 0 else ('back' if vy < 0 else 'front')
                if case is not None and vy < 0:
                    pass
                person(c, x, yy, u, f, t, sid=s, view=v, walk=(dist / (16.0 * u) + s) if moving else None, act=act)
                if case is not None:
                    suitcase(c, x, yy, fc, case, s, vert=(vy or 1))
            else:
                if case is not None:
                    suitcase(c, x, yy, fc, case, s)
                person(c, x, yy, u, f, t, sid=s, view='side', facing=fc, walk=(dist / (16.0 * u) + s) if moving else None, act=act)
            if extra:
                extra(c, x, yy, fc, s)
        items.append((lambda tt: pos(tt)[1], len(items), fn))
    SIT = ['eat', 'drink', 'phone', 'chat', 'text', 'coffee', None, 'book', 'clap', 'scratch', 'sleep']
    def routine(sid_, acts_=None):
        r = random.Random(sid_ * 7 + 3)
        acts = [r.choice(acts_ or SIT) for _ in range(4)]
        durs = [r.uniform(2.5, 5.5) for _ in range(4)]
        per = sum(durs); off = r.uniform(0, per)
        def at(tt):
            u = (tt + off) % per
            for a_, d_ in zip(acts, durs):
                if u < d_:
                    return a_
                u -= d_
            return acts[0]
        return at

    # =============== PLATFORMS + TRACKS ===============
    def ground(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#d9d4ca')); c.fill()
        # concourse floor
        g = cairo.LinearGradient(0, BAR_Y, 0, H)
        g.add_color_stop_rgb(0, *hx('#ece6da')); g.add_color_stop_rgb(1, *hx('#ddd3c2'))
        c.rectangle(0, BUF_Y + 30, W, H); c.set_source(g); c.fill()
        for x in range(0, W + 1, 80):
            c.move_to(x, BUF_Y + 30); c.line_to(x, H)
        for y in range(BUF_Y + 30, H, 80):
            c.move_to(0, y); c.line_to(W, y)
        c.set_source_rgba(*INKC, 0.05); c.set_line_width(1); c.stroke()
        # platforms (light paving) and tracks (ballast)
        for tx in TRK:
            c.rectangle(tx - TW / 2 - 6, 0, TW + 12, BUF_Y + 30); c.set_source_rgb(*hx('#6b6158')); c.fill()
            r_ = random.Random(tx)
            for q in range(220):
                c.arc(tx + r_.uniform(-TW / 2, TW / 2), r_.uniform(0, BUF_Y + 26), 1.6, 0, 6.3)
            c.set_source_rgba(0.2, 0.17, 0.15, 0.5); c.fill()
            for y in range(4, BUF_Y + 20, 18):
                c.rectangle(tx - TW / 2 + 4, y, TW - 8, 6); c.set_source_rgb(*hx('#5a3e2b')); c.fill()
            for rx in (-24, 24):
                c.rectangle(tx + rx - 2, 0, 4, BUF_Y + 26); c.set_source_rgb(*hx('#adb5bd')); c.fill()
            # yellow safety lines along the platform edges
            for ex in (tx - TW / 2 - 14, tx + TW / 2 + 10):
                c.rectangle(ex, 0, 4, BUF_Y + 30); c.set_source_rgb(*hx('#ffd60a')); c.fill()
            box(c, tx - 40, BUF_Y + 4, 80, 18, 14, hx('#e63946'), hx('#9d0208'), int(tx), 1.4)
        # roof pillars
        for x in (95, 352, 648, 958):
            for y in (420, 620):
                c.rectangle(x - 6, y - 70, 12, 70); c.set_source_rgb(*hx('#2b2d42')); c.fill()
                c.arc(x, y, 9, 0, 6.3); c.set_source_rgba(*INKC, 0.15); c.fill()
    add(-10, ground)
    TRAIN_COLS = [('#e63946', '#ffd60a'), ('#3a86ff', '#ffd60a'), ('#2a9d8f', '#ffd60a')]
    def train_y(i):
        """Nose position of the train on track i; track 2 (index 1) arrives and leaves on a 24 s cycle."""
        if i != 1:
            return BUF_Y - 6
        u = (t + 6.0) % 24.0
        if u < 4.0:
            return BUF_Y - 6 - 700 * (1 - smooth(u / 4.0))
        if u < 16.0:
            return BUF_Y - 6
        if u < 21.0:
            k = (u - 16.0) / 5.0
            return BUF_Y - 6 - 900 * k * k
        return -999
    def train(c, i):
        ny = train_y(i)
        if ny < 0:
            return
        tx = TRK[i]; body, nose = TRAIN_COLS[i]
        top = ny - 1000
        shape(c, rect_pts(tx - TW / 2 + 6, top, TW - 12, ny - top - 30, 6), hx('#dee2e6'), 14000 + i, 0.05, 1.6)
        c.rectangle(tx - TW / 2 + 6, top, 10, ny - top - 30); c.set_source_rgb(*hx(body)); c.fill()
        c.rectangle(tx + TW / 2 - 16, top, 10, ny - top - 30); c.set_source_rgb(*hx(body)); c.fill()
        for y in range(int(ny - 60), int(top), -110):
            c.rectangle(tx - TW / 2 + 18, y - 4, TW - 36, 6); c.set_source_rgba(*INKC, 0.25); c.fill()
            for q in range(3):
                c.rectangle(tx - 20 + q * 15, y - 70, 10, 50); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
        c.move_to(tx - TW / 2 + 6, ny - 30); c.line_to(tx + TW / 2 - 6, ny - 30); c.line_to(tx + TW / 2 - 14, ny - 4)
        c.curve_to(tx + 20, ny + 4, tx - 20, ny + 4, tx - TW / 2 + 14, ny - 4); c.close_path(); ink(c, hx(nose), 1.6)
        c.rectangle(tx - 26, ny - 28, 52, 10); c.set_source_rgb(*hx('#14213d')); c.fill()
        for lx in (-30, 30):
            c.arc(tx + lx, ny - 8, 4, 0, 6.3); c.set_source_rgb(1, 1, 0.85); c.fill()
    for i in range(3):
        add(BUF_Y - 4 + i * 0.01, lambda c, i=i: train(c, i))
    # platform signs
    def psigns(c):
        for k, x in enumerate((TRK[0] + 0, TRK[1], TRK[2])):
            sign(c, x - 18, BUF_Y + 34, 36, 26, str(k + 1), hx('#14213d'), fg=hx('#ffffff'), sd=14100 + k, size=18, posts=False)
    add(BUF_Y + 34, psigns)
    # the guard with the whistle, as train 2 leaves
    gd = dict(P(kid=False), shirt=hx('#f77f00'), hat='cap', hatc=hx('#14213d'))
    def guard(c):
        u_ = (t + 6.0) % 24.0
        person(c, 430, 700, U, gd, t, sid=14200, act=('point' if 15.0 < u_ < 17.0 else 'wave'), view='side', facing=1)
        if 15.0 < u_ < 16.8:
            pop(c, "PHWEEET!", 430, 600, PAL['red'], 13)
    add(700, guard)
    # platform crowds: walking up to the trains and back, plus waiting groups
    PLATS = [(20, 140), (282, 425), (572, 718), (862, 1060)]
    for pi, (xa, xb) in enumerate(PLATS):
        for j in range(7 if pi in (1, 2) else 6):
            f = P(kid=(j % 5 == 3))
            x = rng.uniform(xa + 10, xb - 10)
            if pi == 2 and abs(x - LOLA_X) < 22:
                x = LOLA_X + (30 if x > LOLA_X else -30)
            ya = rng.uniform(340, 520); yb = rng.uniform(600, 770)
            walker(x, x + rng.uniform(-14, 14), ya, rng.uniform(20, 36), rng.uniform(0, 40), f, U,
                   act=rng.choice([None, 'phone', 'bag', 'coffee', 'chat']), y1=yb, pause=rng.uniform(0.5, 3.0),
                   case=(rng.choice(COLS) if j % 3 == 0 else None))
        for j in range(6):
            f = P(kid=(j == 3)); pid[0] += 1; s = pid[0]; at = routine(s, ['phone', 'coffee', 'chat', 'text', 'book', None])
            x = rng.uniform(xa + 12, xb - 12); y = rng.uniform(380, 700)
            add(y, lambda c, x=x, y=y, f=f, s=s, at=at: person(c, x, y, U, f, t, sid=s, act=at(t), view=('back' if s % 3 else 'front')))
    # Lola, towing a pink designer case up and down platform 3
    LCASE = hx('#ff70a6')
    def lola(c):
        x, y, vy = lola_state(t)
        moving = vy != 0 and t < CFG['tmax']
        v = 'back' if vy < 0 else 'front'
        if vy > 0 or vy == 0:
            suitcase(c, x, y, 1, LCASE, 9962, vert=-1 if vy >= 0 else 1)
        person(c, x, y, U, LOLA, t, sid=9960, view=v, walk=(y / 9.0 if moving else None), stride=0.7, act=('selfie' if vy == 0 else None))
        if vy < 0:
            suitcase(c, x, y, 1, LCASE, 9962, vert=-1)
    items.append((lambda tt: lola_pos(tt)[1], len(items), lola))
    for k, (x, y0, y1, a_) in enumerate(((330, 420, 740, None), (930, 380, 720, 'phone'), (100, 450, 760, None))):
        f = dict(P(kid=False), hstyle='bob', hair=hx('#16161a'), shirt=hx('#7b2cbf'), coat=(k % 2 == 0), pants=hx('#2b2d42'),
                 shades=hx('#5a189a'))
        walker(x, x, y0, 30, k * 7.0, f, U, act=a_, y1=y1, pause=2.0, case=hx(['#ff70a6', '#c77dff', '#ffffff'][k]))
    for k, (x, y) in enumerate(((560, 1060), (980, 1480), (150, 1200))):
        f = dict(P(kid=False), hstyle='bob', hair=hx('#16161a'), shirt=hx('#7b2cbf'), pants=hx('#2b2d42'), shades=hx('#5a189a'))
        pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, act=['selfie', 'phone', 'coffee'][k],
                                                       view=('side' if k else 'front'), facing=-1))

    # =============== TICKET BARRIERS ===============
    def barriers(c):
        for k, gx in enumerate(GATES):
            box(c, gx - 7, BAR_Y - 14, 14, 30, 20, hx('#495057'), hx('#343a40'), 14300 + k, 1.2)
            c.rectangle(gx - 4, BAR_Y - 30, 8, 5); c.set_source_rgb(*hx('#ffd60a')); c.fill()
            op = (math.sin(t * 2.1 + k * 1.7) > 0.3)
            gc = hx('#52b788') if op else hx('#e63946')
            c.arc(gx, BAR_Y - 22, 2.4, 0, 6.3); c.set_source_rgb(*gc); c.fill()
            if not op:
                c.rectangle(gx + 7, BAR_Y - 22, 30, 6); c.set_source_rgba(*hx('#e63946'), 0.9); c.fill()
        c.rectangle(520, BAR_Y - 34, 70, 8); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    add(BAR_Y - 14, barriers)
    for k in range(18):
        f = P(kid=(k % 6 == 2))
        gx = GATES[k % len(GATES)] + 24
        walker(gx, gx, BAR_Y - 60, rng.uniform(22, 34), rng.uniform(0, 40), f, U, act=rng.choice(['phone', None, 'bag', 'coffee']),
               y1=BAR_Y + 70, pause=rng.uniform(0.4, 2.0), case=(rng.choice(COLS) if k % 4 == 1 else None))
    PIP = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
    add(BAR_Y + 40, lambda c: person(c, 560 + 10 * math.sin(t * 0.4), BAR_Y + 40, U, PIP, t, sid=13100, act='coffee'))
    for k, x in enumerate((470, 620, 600)):
        f = dict(P(kid=False), shirt=hx('#14213d'), hat='cap', hatc=hx('#14213d')); pid[0] += 1; s = pid[0]
        if k == 2:
            continue
        add(BAR_Y + 30, lambda c, x=x, f=f, s=s, k=k: person(c, x, BAR_Y + 30, U, f, t, sid=s, act=['point', 'type'][k], view='front'))

    # =============== CONCOURSE ===============
    def board(c):
        x, y = 540, 1050
        for px in (x - 110, x + 110):
            c.rectangle(px - 4, y - 120, 8, 120); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        shape(c, rect_pts(x - 160, y - 236, 320, 124, 6), hx('#14213d'), 14400, 0.05, 2)
        rows = [("10:15", "MUSEUM ROW", "2"), ("10:22", "SEASIDE", "1"), ("10:30", "THE CITY", "3"), ("10:41", "AIRPORT", "1"),
                ("10:52", "STADIUM", "2")]
        c.select_font_face("DejaVu Sans Mono", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(13)
        for k, (tm, dst, pl) in enumerate(rows):
            yy = y - 212 + k * 21
            blink = not (k == 0 and int(t * 2) % 2)
            c.set_source_rgba(1, 0.72, 0.15, 1.0 if blink else 0.4)
            c.move_to(x - 148, yy); c.show_text(tm); c.move_to(x - 96, yy); c.show_text(dst); c.move_to(x + 136, yy); c.show_text(pl)
        txt(c, "DEPARTURES", x, y - 246, 11, hx('#14213d'))
    add(1050, board)
    for k in range(12):
        f = P(kid=(k % 6 == 1)); pid[0] += 1; s = pid[0]
        x = 410 + (k % 6) * 52 + rng.uniform(-6, 6); y = 1078 + (k // 6) * 24
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, view='back',
                                                       act=['point', 'phone', None, 'coffee', 'bag', 'scratch'][k % 6]))
    def clock(c):
        x, y = 170, 1010
        c.rectangle(x - 4, y - 120, 8, 120); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        c.arc(x, y - 140, 24, 0, 6.3); ink(c, hx('#ffffff'), 2.5)
        for a, L in ((t * 0.3, 16), (t * 0.025, 11)):
            c.move_to(x, y - 140); c.line_to(x + L * math.sin(a), y - 140 - L * math.cos(a))
        c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
    add(1010, clock)
    # benches in two back-to-back rows; Sid hides behind a newspaper on one
    def bench(c, x, y, sd):
        box(c, x - 60, y - 6, 120, 12, 14, hx('#264653'), hx('#1d3557'), sd, 1.2)
    seats = []
    for r_i, by in enumerate((1230, 1294)):
        for b_i, bx in enumerate((400, 560, 720)):
            add(by - 8, lambda c, bx=bx, by=by, k=r_i * 3 + b_i: bench(c, bx, by, 14500 + k))
            for q in range(3):
                seats.append((bx - 36 + q * 36, by, r_i))
    for k, (x, y, r_i) in enumerate(seats):
        if (x, y) == SID_SEAT or abs(x - SID_SEAT[0]) < 5 and y == SID_SEAT[1]:
            continue
        if k % 5 == 4:
            continue
        f = P(kid=(k % 7 == 2)); pid[0] += 1; s = pid[0]
        reader = (k % 4 == 1)
        if k in (2, 13):
            f = dict(f, shirt=hx('#495057'), stripes=(hx('#f4f4f4'), hx('#495057')), big=True, hat='beanie', hatc=hx('#343a40'))
            reader = True
        at = routine(s)
        v = 'back' if r_i == 0 else 'front'
        def seat(c, x=x, y=y, f=f, s=s, at=at, v=v, reader=reader):
            person(c, x, y, U, f, t, sid=s, pose='sit', view=v, act=(None if reader else at(t)))
            if reader and v == 'front':
                newspaper(c, x, y, U, t, s, lower=(0.8 if (t * 0.2 + s * 0.13) % 1 < 0.12 else 0.0))
        add(y + (0.2 if r_i else 0), seat)
    sid_f = dict(SID)
    def sid(c):
        x, y, lower = sid_state(t)
        f = dict(sid_f, mood=('grin' if lower > 0.5 else None)) if lower > 0.5 else sid_f
        person(c, x, y, U, f, t, sid=9980, pose='sit', view='front', act=None)
        if lower > 0.4:
            # eyes darting left and right over the top
            pass
        newspaper(c, x, y, U, t, 9981, lower=lower)
    items.append((SID_SEAT[1] + 0.3, len(items), sid))
    # Ziggy on a luggage trolley + other trolley pushers (look-alikes)
    def trolley_rider(st, f, s, is_zig):
        def fn(c):
            x, y, d = st(t)
            moving = (t < CFG['tmax']) or not is_zig
            if abs(d[0]) > 0.5:
                v, fc = 'side', (1 if d[0] > 0 else -1)
            else:
                v, fc = ('front' if d[1] > 0 else 'back'), 1
            if v == 'back':
                trolley(c, x, y, d, s)
            kick = math.sin(t * 5 + s) > 0.6 and moving
            person(c, x, y, U, f, t, sid=s, view=v, facing=fc, act='push',
                   pose=('run' if kick else 'stand'), walk=(t * 6 if kick else None), stride=0.6)
            if v != 'back':
                trolley(c, x, y, d, s)
        return fn
    items.append((lambda tt: zig_state(tt)[1] + 0.4, len(items), trolley_rider(zig_state, ZIGGY, 9990, True)))
    def loop_state(off, sp, rev=False, box_=None):
        def st(tt):
            pts = box_ or LOOP
            if rev:
                pts = pts[::-1]
            segs = [(pts[i], pts[(i + 1) % 4]) for i in range(4)]
            lens = [math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in segs]
            u = (tt * sp + off) % sum(lens)
            for (a, b), L in zip(segs, lens):
                if u < L:
                    k = u / L
                    return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
                u -= L
            return pts[0][0], pts[0][1], (1, 0)
        return st
    for j, (off, sp, rev, bx) in enumerate(((800, 40, True, None), (1400, 36, False, None),
                                            (200, 34, False, [(90, 1440), (980, 1440), (980, 1515), (90, 1515)]),
                                            (900, 44, True, [(90, 1440), (980, 1440), (980, 1515), (90, 1515)]))):
        f = P(kid=(j == 1))
        if j in (1, 3):
            f = dict(f, stripes=(hx('#d62828'), hx('#1d1d1d')), shirt=hx('#d62828'))
        pid[0] += 1; s = pid[0]; st = loop_state(off, sp, rev, bx)
        items.append((lambda tt, st=st: st(tt)[1], len(items), trolley_rider(st, f, s, False)))
    # concourse crowd: suitcases everywhere
    for i in range(58):
        f = P(kid=(i % 6 == 0))
        y = rng.uniform(860, 1700)
        if 1140 < y < 1400:
            y = rng.choice((rng.uniform(1110, 1145), rng.uniform(1395, 1430), rng.uniform(860, 1000)))
        walker(rng.uniform(-60, 400), rng.uniform(680, 1140), y, rng.uniform(26, 50), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'coffee', 'bag', 'chat']), case=(rng.choice(COLS) if i % 3 == 0 else None))
    for i in range(16):
        f = P(kid=(i % 5 == 2))
        x = rng.uniform(40, 1040)
        walker(x, x + rng.uniform(-30, 30), BAR_Y + 80, rng.uniform(24, 36), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']), y1=rng.uniform(1500, 1720), case=(rng.choice(COLS) if i % 2 else None))
    for gi, (gx, gy) in enumerate(((140, 900), (880, 900), (60, 1080), (60, 1290), (980, 1260), (990, 1370), (150, 1400), (420, 1660), (600, 1700), (200, 1690), (900, 1700), (330, 950), (760, 950), (1010, 1140))):
        for j in range(3):
            f = P(kid=(j == 2 and gi % 3 == 0)); pid[0] += 1; s = pid[0]; at = routine(s, ['chat', 'phone', 'coffee', 'photo', 'bag'])
            a = j * 2.1 + gi
            x = gx + 20 * math.cos(a); y = gy + 9 * math.sin(a)
            add(y, lambda c, x=x, y=y, f=f, s=s, at=at, a=a: person(c, x, y, U, f, t, sid=s, view='side', facing=(-1 if math.cos(a) > 0 else 1),
                                                                   act=at(t)))
    # coffee kiosk + newsagent + pasty shop
    def kiosk(c, x, y, w, nm, col, sd):
        box(c, x - w / 2, y - 26, w, 28, 40, hx('#fdf0d5'), hx(col), sd, 1.4)
        for q in range(int(w / 16)):
            c.rectangle(x - w / 2 - 4 + q * 16, y - 90, 16, 12); c.set_source_rgb(*(hx(col) if q % 2 else hx('#ffffff'))); c.fill()
        sign(c, x - 50, y - 116, 100, 22, nm, hx(col), fg=hx('#ffffff'), sd=sd + 1, size=11, posts=False)
    for k, (x, y, w, nm, col) in enumerate(((960, 1060, 150, "COFFEE", '#6f4518'), (120, 1590, 150, "NEWS", '#3a86ff'),
                                            (960, 1600, 150, "PASTIES", '#f77f00'))):
        sf = dict(P(kid=False), shirt=hx(col)); pid[0] += 1; s = pid[0]
        add(y - 30, lambda c, x=x, y=y, sf=sf, s=s: person(c, x, y - 30, U, sf, t, sid=s, view='front', act='serve'))
        add(y, lambda c, x=x, y=y, w=w, nm=nm, col=col, k=k: kiosk(c, x, y, w, nm, col, 14600 + k * 10))
        for q in range(4):
            f = P(kid=(q == 3)); pid[0] += 1; s = pid[0]
            qx = x - 40 + q * 26 - (40 if x > 540 else -40) * 0; qy = y + 34 + q * 16
            add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back',
                                                               act=['phone', None, 'coffee', 'chat'][q]))
    # pigeons
    for k in range(14):
        x = 520 + (k % 7) * 18 + rng.uniform(-6, 6); y = 1466 + (k // 7) * 16 + rng.uniform(-3, 3)
        add(y, lambda c, x=x, y=y, k=k: pigeon(c, x, y, t, 14700 + k))
    kp = P(kid=True)
    add(1476, lambda c: person(c, 480, 1476, U, kp, t, sid=14720, act='throw'))
    # lost property trolley (where the last piece has been hiding) + its porter
    TH = CFG['dog_theft']
    def lost(c):
        x, y = LOST
        box(c, x - 50, y - 10, 100, 14, 12, hx('#adb5bd'), hx('#6c757d'), 14800, 1.3)
        stack = [(-34, '#e63946', 22, 16), (-8, '#2a9d8f', 26, 20), (22, '#ffd166', 22, 14), (-20, '#9d4edd', 18, 12), (10, '#3a86ff', 20, 14)]
        for k, (ox, col, w, h) in enumerate(stack):
            yy = y - 22 - (k // 3) * 18
            shape(c, rect_pts(x + ox - w / 2, yy - h, w, h, 5), hx(col), 14810 + k, 0.15, 1.1)
        c.move_to(x + 40, y - 20); c.line_to(x + 52, y - 50); c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
        sign(c, x - 50, y - 92, 100, 20, "LOST PROPERTY", hx('#ffd60a'), fg=hx('#14213d'), sd=14820, size=9, posts=False)
        if TH - 0.2 < t < TH + 0.6:
            map_glow(c, GRAB[0] + 10, GRAB[1] - 20, 1.0)
    add(LOST[1], lost)
    pt = dict(P(kid=False), shirt=hx('#14213d'), hat='cap', hatc=hx('#14213d'))
    def porter(c):
        x, y = LOST[0] + 80, LOST[1] + 4
        if TH < t < TH + 4.5:
            person(c, x, y, U, dict(pt, mood='o'), t, sid=14830, act='shrug', pose=('jump' if t < TH + 1.4 else 'stand'))
            if t > TH + 0.8:
                pop(c, "OI! LOST PROPERTY!", x - 10, y - 96, PAL['red'])
        else:
            person(c, x, y, U, pt, t, sid=14830, act='book', view='side', facing=-1)
    add(LOST[1] + 4, porter)
    # benches by the walls (Bandit hides under the left one)
    def wall_benches(c):
        for bx in (HIDE[0], 500):
            box(c, bx - 48, HIDE[1] - 26, 100, 14, 14, hx('#264653'), hx('#1d3557'), int(bx), 1.2)
    add(HIDE[1] - 30, wall_benches)
    for k, x in enumerate((282, 318, 354, 470, 520)):
        f = P(kid=False); pid[0] += 1; s = pid[0]; at = routine(s)
        add(HIDE[1] - 22, lambda c, x=x, f=f, s=s, at=at: person(c, x, HIDE[1] - 22, U, f, t, sid=s, pose='sit', act=at(t)))

    # =============== BOTTOM: ticket machines + way out ===============
    def machines(c):
        for k in range(8):
            x = 70 + k * 120
            if k in (3, 4):
                continue
            box(c, x - 26, 1846, 52, 22, 46, hx('#e9ecef'), hx('#c1121f'), 14900 + k, 1.4)
            c.rectangle(x - 16, 1812, 32, 18); c.set_source_rgb(*hx('#4cc9f0')); c.fill()
        sign(c, 440, 1852, 200, 30, "WAY OUT", hx('#ffd60a'), fg=hx('#14213d'), sd=14950, size=16, posts=False)
    add(1820, machines)
    for k in range(6):
        x = 70 + [0, 1, 2, 5, 6, 7][k] * 120
        for q in range(2):
            f = P(kid=(q == 1 and k % 2)); pid[0] += 1; s = pid[0]
            add(1800 - q * 26, lambda c, x=x, q=q, f=f, s=s, k=k: person(c, x + 4 * q, 1800 - q * 26, U, f, t, sid=s, view='back',
                                                                        act=(['type', 'point', 'phone'][k % 3] if q == 0 else 'phone')))
    for i in range(10):
        f = P(kid=(i % 4 == 0))
        walker(rng.uniform(-60, 300), rng.uniform(700, 1140), rng.uniform(1700, 1760), rng.uniform(26, 48), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'coffee']), case=(rng.choice(COLS) if i % 2 else None))

    # =============== BANDIT ===============
    BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC)
    def bandit(c):
        (x, y), st, fc = bandit_state(t)
        has = t >= TH + 0.3
        if st == 'peek':
            c.save(); c.translate(x, y); c.scale(0.9, 0.9)
            shadow_ell(c, 0, 2, 10, 3)
            shape(c, ell_pts(0, -6, 7, 6, 10), hx('#9aa0a6'), 10400, 0.1, 1.4)
            shape(c, ell_pts(5, -4, 3.5, 2.6, 8), hx('#9aa0a6'), 10401, 0.1, 1.1)
            c.rectangle(-5, -9, 11, 3.2); c.set_source_rgb(*INKC); c.fill()
            look = 1.2 * math.sin(t * 1.3)
            c.arc(1.5 + look, -7.5, 0.9, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
            shape(c, ell_pts(-6, -8, 2.2, 4, 6), INKC, 10402, 0.1, 1)
            c.restore()
            if has:
                map_glow(c, x + 9, y - 4, 0.5, 0.5 + 0.3 * math.sin(t * 5))
        else:
            moving = st in ('sneak', 'run') and t < CFG['tmax']
            dog_top(c, x, y + (2 * math.sin(t * 30) if st == 'dig' else 0), 0.85, dict(BAN, wallet=False), t, facing=fc, sid=10410,
                    walk=(t * (16 if st == 'run' else (20 if st == 'dig' else 7))) if (moving or st == 'dig') else 0.0)
            if has:
                map_glow(c, x + fc * 19, y - 8, 0.55)
    items.append((lambda tt: bandit_state(tt)[0][1] + 0.5, len(items), bandit))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
