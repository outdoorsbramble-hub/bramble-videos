"""S1E5: a packed shopping centre. Fixed full-frame camera, 10% closer than the beach, everyone busy."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign

CFG = {"sid_find": 13.0, "dog_theft": 40.3, "tmax": 1e9}

U = 1.01
TOP_Y = 482            # shopfront line (floor starts here)
FC = (380, 880)        # fountain centre
FRX, FRY = 168, 70
BOT_Y = 1846           # bottom shop counters
COLS = [hx('#e63946'), hx('#2a9d8f'), hx('#ffd166'), hx('#4cc9f0'), hx('#ff70a6'), hx('#9d4edd'), hx('#f77f00'), hx('#90be6d'),
        hx('#ffffff'), hx('#264653'), hx('#8d99ae'), hx('#bc6c25')]

def shopper(f, r):
    f = dict(f)
    f['bagc'] = r.choice(COLS)
    return f

# ---------------------------------------------------------------- crooks
LOLA_STOPS = [(110, None), (540, 3.0), (930, 3.0)]
def lola_state(t):
    """Lola's shopping spree: a teetering stack of shoeboxes, stopping to gaze into shop windows."""
    tc = min(t, CFG['tmax'])
    sp = 62.0
    legs = [(110, 540), (540, 930), (930, 110)]
    pauses = [2.6, 2.6, 2.0]
    seq = []
    for (a, b), p in zip(legs, pauses):
        seq.append(('walk', a, b, abs(b - a) / sp)); seq.append(('look', b, b, p))
    per = sum(s[3] for s in seq)
    u = (tc + 3.0) % per
    for kind, a, b, d in seq:
        if u < d:
            if kind == 'walk':
                k = u / d
                return a + (b - a) * k, 566, 'walk', (1 if b > a else -1)
            return a, 566, 'look', 1
        u -= d
    return 110, 566, 'look', 1

def lola_pos(t):
    x, y, _, _ = lola_state(t)
    return x, y

SID_SPOTS = [(FC[0] + FRX + 22, FC[1] + 6, -1), (FC[0] + 40, FC[1] + FRY + 22, 0), (FC[0] - FRX - 22, FC[1] + 4, 1)]
def sid_state(t):
    tc = min(t, CFG['tmax'])
    F = CFG['sid_find']
    if F - 0.1 < tc < F + 1.6:
        x, y, fc = SID_SPOTS[int(F / 7.5) % 3]
        return x, y, 'show', (fc or 1)
    per = 7.5
    n = int(tc / per) % 3; u = tc % per
    a = SID_SPOTS[n]; b = SID_SPOTS[(n + 1) % 3]
    if u < 5.9:
        return a[0], a[1], 'net', a[2]
    k = smooth((u - 5.9) / 1.6)
    # walk round the outside of the rim
    ang0 = math.atan2((a[1] - FC[1]) / (FRY + 22), (a[0] - FC[0]) / (FRX + 22))
    ang1 = math.atan2((b[1] - FC[1]) / (FRY + 22), (b[0] - FC[0]) / (FRX + 22))
    if ang1 < ang0:
        ang1 += 2 * math.pi
    ang = ang0 + (ang1 - ang0) * k
    x = FC[0] + (FRX + 24) * math.cos(ang); y = FC[1] + (FRY + 24) * math.sin(ang)
    return x, y, 'walk', (1 if math.cos(ang + 0.1) < math.cos(ang) else -1)

def sid_pos(t):
    x, y, _, _ = sid_state(t)
    return x, y

# soft play: ladder up, slide down, run round again
PLAT = (190, 1280, 64, 34, 58)   # x, y, w, d, h
LAD = (204, 1316)
CHUTE0 = (254, 1242); CHUTE1 = (330, 1352)
def slider_state(t, off=0.0):
    per = 7.0
    u = (t + off) % per
    if u < 2.4:          # run from the slide's foot round to the ladder
        k = u / 2.4
        x = CHUTE1[0] + 10 + (LAD[0] - CHUTE1[0] - 10) * k; y = CHUTE1[1] + 14 + (LAD[1] - CHUTE1[1] - 14) * k
        return x, y, 'run', -1, 0
    if u < 3.8:          # climb
        k = (u - 2.4) / 1.4
        return LAD[0], LAD[1] - 58 * k, 'climb', 1, k
    if u < 4.6:          # on the platform, waving
        return PLAT[0] + 44, PLAT[1] - 58 + 6, 'top', 1, 0
    if u < 5.7:          # whee
        k = smooth((u - 4.6) / 1.1)
        return CHUTE0[0] + (CHUTE1[0] - CHUTE0[0]) * k, CHUTE0[1] + (CHUTE1[1] - CHUTE0[1]) * k, 'slide', 1, k
    return CHUTE1[0] + 10, CHUTE1[1] + 14, 'land', 1, (u - 5.7) / 1.3

ZIG_OFF = 0.0
def zig_state(t):
    return slider_state(min(t, CFG['tmax']), ZIG_OFF)

def zig_pos(t):
    x, y, mode, _, _ = zig_state(t)
    if mode in ('climb', 'top'):
        return x, y
    return x, y

HIDE = (566, 1712)
GRAB = (880, 1796)
BAG_ON_BENCH = (884, 1736)
def bandit_state(tt):
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    if tc < TH - 4.6:
        return HIDE, 'peek', 1
    if tc < TH - 0.3:
        k = (tc - (TH - 4.6)) / 4.3
        return (HIDE[0] + (GRAB[0] - HIDE[0]) * k, HIDE[1] + (GRAB[1] - HIDE[1]) * k), 'sneak', 1
    if tc < TH + 0.3:
        return GRAB, 'grab', 1
    if tc < TH + 2.3:
        k = (tc - TH - 0.3) / 2.0
        return (GRAB[0] + (HIDE[0] - GRAB[0]) * k, GRAB[1] + (HIDE[1] - GRAB[1]) * k), 'run', -1
    return HIDE, 'peek', 1

def handbag_sprite(ctx, x, y, s=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.arc(0, -5, 5.5, math.pi, 2 * math.pi); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.4); ctx.stroke()
    shape(ctx, [(-8, -5), (8, -5), (10, 6), (-10, 6)], hx('#d6336c'), 9310, 0.1, 1.0)
    ctx.rectangle(-2, -4, 4, 3); ctx.set_source_rgb(*hx('#ffd166')); ctx.fill()
    ctx.restore()

def map_glow(ctx, x, y, s=1.0, a=1.0):
    g = cairo.RadialGradient(x, y, 0, x, y, 20 * s)
    g.add_color_stop_rgba(0, 1, 0.9, 0.45, 0.95 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.45, 0)
    ctx.arc(x, y, 20 * s, 0, 6.3); ctx.set_source(g); ctx.fill()
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    shape(ctx, [(-8, -6), (7, -7), (8, 6), (-7, 7)], hx('#e9d8a6'), 9201, 0.3, 1)
    ctx.move_to(-5, 3); ctx.curve_to(-2, -4, 2, 4, 5, -3); ctx.set_source_rgb(*hx('#d62828')); ctx.set_line_width(0.8); ctx.stroke()
    ctx.restore()

def box_stack(ctx, x, y, t, sd, cols=None):
    """A wobbling tower of shoeboxes held overhead (hands at about y-78)."""
    cols = cols or [hx('#ff70a6'), hx('#ffd166'), hx('#4cc9f0'), hx('#e63946')]
    sw = 2.2 * math.sin(t * 3.1 + sd)
    yy = y - 78 * U
    for k, (w, h) in enumerate(((30, 11), (26, 10), (28, 9), (20, 9))):
        ox = sw * (k + 1) * 0.6
        shape(ctx, rect_pts(x - w / 2 + ox, yy - h, w, h, 6), cols[k % len(cols)], sd + k, 0.2, 1.1)
        ctx.move_to(x - w / 2 + ox + 3, yy - h * 0.5); ctx.line_to(x + w / 2 + ox - 3, yy - h * 0.5)
        ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(1); ctx.stroke()
        yy -= h

def buggy(ctx, x, y, fc, col, sd):
    bx = x + fc * 26
    for wx in (-9, 9):
        ctx.arc(bx + wx, y - 2, 3.2, 0, 6.3); ink(ctx, hx('#343a40'), 1)
    shape(ctx, rect_pts(bx - 12, y - 24, 24, 18, 6), col, sd, 0.2, 1.2)
    ctx.arc(bx + fc * 6, y - 24, 11, math.pi, 2 * math.pi); ink(ctx, col, 1.2)
    ctx.move_to(x + fc * 14, y - 36); ctx.line_to(bx - fc * 10, y - 22); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.6); ctx.stroke()

def planter(ctx, x, y, sd):
    box(ctx, x - 26, y - 18, 52, 18, 16, hx('#6b705c'), hx('#a5a58d'), sd, 1.3)
    for k in range(7):
        a = k * 0.9
        shape(ctx, ell_pts(x + 14 * math.cos(a), y - 46 + 10 * math.sin(a), 16, 13, 10), hx(['#2d6a4f', '#40916c', '#52b788'][k % 3]),
              sd + 3 + k, 0.5, 1.2)

def balloon(ctx, x, y, col, sd, t, sx=0.0):
    ctx.move_to(x, y); ctx.curve_to(x + 4, y - 20, x - 4 + sx, y - 40, x + sx, y - 56)
    ctx.set_source_rgba(*INKC, 0.7); ctx.set_line_width(0.8); ctx.stroke()
    shape(ctx, ell_pts(x + sx, y - 64, 8, 10, 10), col, sd, 0.2, 1.1)
    ctx.arc(x + sx - 3, y - 67, 2, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill()

# ---------------------------------------------------------------- scene
def scene_mall(ctx, t=0.0, seed=55):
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
    def walker(x0, x1, y, speed, off, f, u, act=None, pause=0.0, y1=None, extra=None):
        pid[0] += 1; s = pid[0]
        y1 = y if y1 is None else y1
        d = math.hypot(x1 - x0, y1 - y); per = 2 * d / speed + 2 * pause
        def pos(tt):
            q = (tt + off) % per
            if q < d / speed:
                k = q / (d / speed); return x0 + (x1 - x0) * k, y + (y1 - y) * k, (1 if x1 > x0 else -1), q * speed, True
            q -= d / speed
            if q < pause:
                return x1, y1, (1 if x1 > x0 else -1), 0, False
            q -= pause
            if q < d / speed:
                k = q / (d / speed); return x1 + (x0 - x1) * k, y1 + (y - y1) * k, (-1 if x1 > x0 else 1), q * speed, True
            return x0, y, (-1 if x1 > x0 else 1), 0, False
        def fn(c):
            x, yy, fc, dist, moving = pos(t)
            person(c, x, yy, u, f, t, sid=s, view='side', facing=fc, walk=(dist / (16.0 * u) + s) if moving else None, act=act)
            if extra:
                extra(c, x, yy, fc, s)
        items.append((lambda tt: pos(tt)[1], len(items), fn))
    SIT = ['eat', 'drink', 'phone', 'chat', 'text', 'coffee', None, 'hotdog', 'laugh' if False else 'clap', 'scratch', 'photo']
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

    # =============== FLOOR ===============
    g = cairo.LinearGradient(0, TOP_Y, 0, H)
    g.add_color_stop_rgb(0, *hx('#efe9df')); g.add_color_stop_rgb(1, *hx('#e2dacb'))
    ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill()
    for x in range(0, W + 1, 72):
        ctx.move_to(x, TOP_Y); ctx.line_to(x, H)
    for y in range(TOP_Y, H, 72):
        ctx.move_to(0, y); ctx.line_to(W, y)
    ctx.set_source_rgba(*INKC, 0.06); ctx.set_line_width(1); ctx.stroke()
    # soft glossy reflections from the skylights
    for k in range(4):
        gx = 140 + k * 270
        g = cairo.LinearGradient(gx - 60, 0, gx + 60, 0)
        g.add_color_stop_rgba(0, 1, 1, 1, 0); g.add_color_stop_rgba(0.5, 1, 1, 1, 0.22); g.add_color_stop_rgba(1, 1, 1, 1, 0)
        ctx.rectangle(gx - 60, TOP_Y, 120, H - TOP_Y); ctx.set_source(g); ctx.fill()

    # =============== TOP SHOPFRONTS ===============
    SHOPS = [("SHOES", '#e76f51'), ("TOYS", '#ffb703'), ("BOOKS", '#2a9d8f'), ("PHONES", '#3a86ff'), ("FASHION", '#9d4edd'),
             ("SWEETS", '#ff70a6')]
    def shopfronts(c):
        for i, (nm, col) in enumerate(SHOPS):
            x0 = i * 180
            c.rectangle(x0, 300, 180, TOP_Y - 300); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
            c.rectangle(x0, 300, 180, 40); c.set_source_rgb(*hx(col)); c.fill()
            sign(c, x0 + 30, 342, 120, 26, nm, hx('#ffffff'), fg=hx(col), sd=12000 + i, size=15, posts=False)
            # window
            c.rectangle(x0 + 10, 376, 96, 100); c.set_source_rgb(*hx('#d8eef7')); c.fill()
            r_ = random.Random(i)
            for q in range(6):
                ix = x0 + 20 + (q % 3) * 30; iy = 410 + (q // 3) * 36
                if nm == "SHOES":
                    shape(c, [(ix - 10, iy), (ix + 8, iy), (ix + 12, iy + 8), (ix - 10, iy + 8)], hx(r_.choice(['#e63946', '#264653', '#ffffff'])), 12100 + q, 0.2, 1)
                elif nm == "TOYS":
                    c.arc(ix, iy + 4, 8, 0, 6.3); ink(c, COLS[q], 1)
                elif nm == "BOOKS":
                    for b in range(4):
                        c.rectangle(ix - 10 + b * 5, iy - 6, 4, 16); c.set_source_rgb(*COLS[(q + b) % 8]); c.fill()
                elif nm == "PHONES":
                    c.rectangle(ix - 5, iy - 6, 10, 18); ink(c, hx('#222222'), 1)
                    c.rectangle(ix - 3.5, iy - 4, 7, 13); c.set_source_rgb(*hx('#8fd3ff')); c.fill()
                elif nm == "SWEETS":
                    c.rectangle(ix - 8, iy - 6, 16, 18); ink(c, hx('#ffffff'), 1)
                    for b in range(3):
                        c.arc(ix - 4 + b * 4, iy + 6, 3, 0, 6.3); c.set_source_rgb(*COLS[(q + b) % 8]); c.fill()
            if nm == "FASHION":
                for q, mc in enumerate((hx('#e63946'), hx('#8e44ad'), hx('#2a9d8f'))):
                    person(c, x0 + 28 + q * 30, 470, 0.8, dict(skin=hx('#dee2e6'), hair=hx('#dee2e6'), hstyle='bald', shirt=mc,
                                                              pants=hx('#adb5bd'), skirt=(q != 1)), 0.0, sid=12200 + q)
            c.rectangle(x0 + 10, 376, 96, 100); c.set_source_rgba(*INKC, 1); c.set_line_width(2); c.stroke()
            # doorway
            g_ = cairo.LinearGradient(0, 380, 0, TOP_Y)
            g_.add_color_stop_rgb(0, *hx('#3d405b')); g_.add_color_stop_rgb(1, *hx('#6d6a75'))
            c.rectangle(x0 + 116, 380, 56, TOP_Y - 380); c.set_source(g_); c.fill()
            c.move_to(x0, 300); c.line_to(x0, TOP_Y); c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
        c.rectangle(0, TOP_Y - 3, W, 6); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    add(TOP_Y - 60, shopfronts)
    # staff in doorways + window shoppers (seen from behind)
    for i in range(6):
        f = P(kid=False); pid[0] += 1; s = pid[0]
        add(TOP_Y - 6, lambda c, i=i, f=f, s=s: person(c, i * 180 + 144, TOP_Y - 6, U * 0.92, f, t, sid=s,
                                                       act=['wave', 'type', 'point', 'phone', 'serve', 'chat'][i]))
    for k in range(13):
        if k in (6, 7):
            continue
        f = P(kid=(k % 4 == 2)); pid[0] += 1; s = pid[0]
        x = 24 + k * 82 + rng.uniform(-8, 8)
        add(TOP_Y + 26, lambda c, x=x, f=f, s=s, k=k: person(c, x, TOP_Y + 26, U, f, t, sid=s, view='back',
                                                           act=['point', None, 'bag', 'phone', 'photo', 'bags2'][k % 6]))

    # =============== LOLA + top walkway ===============
    def lola(c):
        x, y, mode, fc = lola_state(t)
        moving = t < CFG['tmax']
        if mode == 'walk':
            person(c, x, y, U, LOLA, t, sid=9960, view='side', facing=fc, walk=(x / 9.0 if moving else None), stride=0.7, act='carry')
        else:
            person(c, x, y, U, LOLA, t, sid=9960, view='back', act='carry')
        box_stack(c, x, y, t, 9961)
    items.append((lambda tt: lola_pos(tt)[1], len(items), lola))
    # Lola look-alikes: purple outfits, black bobs; and others with box towers
    for k, (x, y, a_, v) in enumerate(((330, 640, 'bags2', 'side'), (780, 1060, 'phone', 'front'), (150, 1600, 'bag', 'side'),
                                       (990, 1640, 'selfie', 'front'), (470, 1160, 'coffee', 'side'))):
        f = dict(P(kid=False), hstyle='bob', hair=hx('#16161a'), shirt=hx('#7b2cbf'), coat=(k % 2 == 0), pants=hx('#2b2d42'),
                 shades=hx('#5a189a'), bagc=hx('#ff70a6'))
        pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, a_=a_, v=v: person(c, x + 6 * math.sin(t * 0.7 + s), y, U, f, t, sid=s, act=a_, view=v,
                                                               facing=(1 if s % 2 else -1)))
    for k, (x0, x1, y, sp) in enumerate(((1040, 60, 600, 44), (60, 1000, 1150, 40), (1040, 40, 1620, 46))):
        f = P(kid=False)
        if k == 1:
            f = dict(f, shirt=hx('#ffb703'), hat='cap', hatc=hx('#ffb703'))
        cl = [hx(['#ffd166', '#4cc9f0', '#e63946', '#90be6d', '#ff70a6'][(k + j) % 5]) for j in range(4)]
        walker(x0, x1, y, sp, k * 11.0, f, U, act='carry', extra=lambda c, x, y, fc, s, cl=cl: box_stack(c, x, y, t, s, cl))
    # walkway traffic, both ways, lots of shopping bags
    for i in range(22):
        f = P(kid=(i % 5 == 0))
        y = rng.uniform(560, 680)
        walker(rng.uniform(-60, 400), rng.uniform(700, 1140), y, rng.uniform(26, 48), rng.uniform(0, 80), f, U,
               act=rng.choice(['bag', 'bags2', 'phone', None, 'coffee', 'chat', 'bag', 'icecream']))

    # =============== ATRIUM: fountain ===============
    def fountain(c):
        x, y = FC
        c.save(); c.translate(x, y + 10); c.scale(1, FRY / FRX)
        c.arc(0, 0, FRX + 20, 0, 6.3); c.restore(); c.set_source_rgba(*INKC, 0.12); c.fill()
        c.save(); c.translate(x, y); c.scale(1, FRY / FRX); c.arc(0, 0, FRX + 14, 0, 6.3); c.restore()
        ink(c, hx('#ced4da'), 2.2)
        c.save(); c.translate(x, y + 10); c.scale(1, FRY / FRX); c.arc(0, 0, FRX + 14, 0, math.pi); c.restore()
        c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke()
        c.save(); c.translate(x, y); c.scale(1, FRY / FRX); c.arc(0, 0, FRX, 0, 6.3); c.restore()
        gw = cairo.RadialGradient(x, y, 10, x, y, FRX)
        gw.add_color_stop_rgb(0, *hx('#90e0ef')); gw.add_color_stop_rgb(1, *hx('#48cae4'))
        c.set_source(gw); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
        # ripples + coins glinting on the bottom
        for k in range(4):
            r = ((t * 22 + k * 40) % 160)
            c.save(); c.translate(x, y); c.scale(1, FRY / FRX); c.arc(0, 0, r, 0, 6.3); c.restore()
            c.set_source_rgba(1, 1, 1, 0.45 * (1 - r / 160)); c.set_line_width(1.6); c.stroke()
        r_ = random.Random(9)
        for k in range(30):
            a = r_.uniform(0, 6.3); rr = r_.uniform(30, FRX - 12)
            cx_, cy_ = x + rr * math.cos(a), y + rr * math.sin(a) * FRY / FRX
            on = (int(t * 4) + k) % 5 == 0
            c.arc(cx_, cy_, 2.2, 0, 6.3); c.set_source_rgba(1, 0.85, 0.3, 0.95 if on else 0.6); c.fill()
    add(FC[1] - FRY - 16, fountain)
    def spout(c):
        x, y = FC
        box(c, x - 18, y - 8, 36, 14, 30, hx('#dee2e6'), hx('#adb5bd'), 12300, 1.4)
        c.save(); c.translate(x, y - 46); c.scale(1, 0.4); c.arc(0, 0, 30, 0, 6.3); c.restore(); ink(c, hx('#ced4da'), 1.4)
        for j in range(10):
            a = j * 2 * math.pi / 10
            for q in range(6):
                k = ((t * 1.4 + q / 6.0) % 1.0)
                px = x + math.cos(a) * 44 * k; py = y - 56 - 50 * math.sin(k * math.pi) + 24 * k + math.sin(a) * 14 * k
                c.arc(px, py, 2.4 - k, 0, 6.3); c.set_source_rgba(0.85, 0.96, 1, 0.9); c.fill()
        for q in range(8):
            k = ((t * 2 + q / 8.0) % 1.0)
            c.arc(x, y - 50 - 60 * k, 3, 0, 6.3); c.set_source_rgba(0.85, 0.96, 1, 0.9 - k * 0.6); c.fill()
    add(FC[1] + 2, spout)
    # people perched on the rim, kids flicking coins in
    for k in range(9):
        a = math.pi * (0.12 + 0.76 * k / 8)
        x = FC[0] + (FRX + 8) * math.cos(a); y = FC[1] + (FRY + 8) * math.sin(a) + 4
        f = P(kid=(k % 3 == 1)); pid[0] += 1; s = pid[0]; at = routine(s)
        add(y, lambda c, x=x, y=y, f=f, s=s, at=at: person(c, x, y, U, f, t, sid=s, pose='sit', act=at(t)))
    for k in range(6):
        a = math.pi * (1.1 + 0.8 * k / 5)
        x = FC[0] + (FRX + 6) * math.cos(a); y = FC[1] + (FRY + 6) * math.sin(a) + 2
        f = P(kid=(k % 2 == 0)); pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, view=('back' if k % 2 else 'front'),
                                                       act=('throw' if k % 2 == 0 else 'photo')))
    # Sid, fishing coins out of the fountain with a net
    def sid(c):
        x, y, mode, fc = sid_state(t)
        moving = t < CFG['tmax']
        if mode == 'net':
            if fc == 0:
                person(c, x, y, U, SID, t, sid=9980, view='back', act='net')
            else:
                person(c, x, y, U, SID, t, sid=9980, view='side', facing=fc, act='net')
        elif mode == 'show':
            person(c, x, y, U, dict(SID, mood='grin'), t, sid=9980, act='cheer', pose=('jump' if (t * 2) % 1 < 0.3 else 'stand'))
            map_glow(c, x, y - 92 * U, 1.0)
        else:
            person(c, x, y, U, SID, t, sid=9980, view='side', facing=fc, walk=(t * 7 if moving else None), act='net')
    items.append((lambda tt: sid_pos(tt)[1] + 0.5, len(items), sid))
    # Sid look-alikes: big men, striped tops, beanies
    for k, (x, y, a_, pz) in enumerate(((900, 1290, 'mop', 'stand'), (150, 1050, 'phone', 'stand'), (720, 1700, 'coffee', 'stand'),
                                        (610, 610, 'bags2', 'stand'), (980, 1440, 'eat', 'sit'))):
        f = dict(P(kid=False), shirt=hx('#495057'), stripes=(hx('#f4f4f4'), hx('#495057')), big=True, hat='beanie', hatc=hx('#343a40'),
                 stubble=True)
        pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, a_=a_, pz=pz: person(c, x + (8 * math.sin(t * 0.8 + s) if a_ == 'mop' else 0), y, U, f, t,
                                                                 sid=s, pose=pz, act=a_, view='side', facing=(1 if s % 2 else -1)))
    # balloon seller
    bs = P(kid=False)
    def balloons(c):
        x, y = 120, 760
        for k in range(7):
            balloon(c, x + 10 + (k - 3) * 4, y - 40, COLS[k], 12400 + k, t, sx=(k - 3) * 9 + 3 * math.sin(t * 1.3 + k))
        person(c, x, y, U, bs, t, sid=12410, act='reach')
        # a kid lets go of a balloon every so often
        u_ = (t + 5) % 14.0
        if u_ < 5.0:
            balloon(c, x + 60, y - u_ * 90, hx('#e63946'), 12420, t, sx=10 * math.sin(t * 2))
        if 0.3 < u_ < 3.0:
            pop(c, "MY BALLOON!", x + 70, y - 110, PAL['red'], 12)
    add(760, balloons)
    kb = P(kid=True)
    add(770, lambda c: person(c, 180, 770, U, kb, t, sid=12430, act=('point' if (t + 5) % 14.0 < 4 else 'cheer')))
    # planters
    for k, (x, y) in enumerate(((640, 720), (40, 1120), (630, 1120), (1050, 1110))):
        add(y, lambda c, x=x, y=y, k=k: planter(c, x, y, 12500 + k * 10))
    # pretzel cart
    pv = P(kid=False)
    def cart(c):
        x, y = 560, 1060
        person(c, x + 30, y - 10, U, dict(pv, shirt=hx('#bc6c25'), hat='cap', hatc=hx('#bc6c25')), t, sid=12600, view='back', act='serve')
        box(c, x - 40, y - 24, 90, 26, 34, hx('#fefae0'), hx('#bc6c25'), 12601, 1.4)
        for q in range(6):
            c.rectangle(x - 46 + q * 17, y - 96, 17, 14); c.set_source_rgb(*(hx('#e63946') if q % 2 else hx('#ffffff'))); c.fill()
        c.move_to(x - 40, y - 82); c.line_to(x - 40, y - 52); c.move_to(x + 50, y - 82); c.line_to(x + 50, y - 52)
        c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
        txt(c, "PRETZELS", x + 5, y - 38, 10, hx('#fefae0'))
    add(1060, cart)
    for k in range(4):
        f = P(kid=(k == 2)); pid[0] += 1; s = pid[0]
        add(1094 + k * 4, lambda c, k=k, f=f, s=s: person(c, 500 + k * 34, 1094 + k * 4, U, f, t, sid=s, view='back',
                                                       act=['phone', None, 'chat', 'bag'][k]))

    # =============== ESCALATORS (right of the atrium) ===============
    E0 = (760, 1120); E1 = (1000, 690)
    def esc_pt(k, lane):
        off = (-22 if lane == 0 else 22)
        return E0[0] + (E1[0] - E0[0]) * k + off, E0[1] + (E1[1] - E0[1]) * k + off * 0.3
    def escalators(c):
        # upper landing
        box(c, 930, 640, 160, 70, 18, hx('#dee2e6'), hx('#adb5bd'), 12700, 1.4)
        for lane in (0, 1):
            a = esc_pt(0, lane); b = esc_pt(1, lane)
            dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * 20, dx / L * 20
            c.move_to(a[0] + nx, a[1] + ny); c.line_to(b[0] + nx, b[1] + ny); c.line_to(b[0] - nx, b[1] - ny); c.line_to(a[0] - nx, a[1] - ny)
            c.close_path(); ink(c, hx('#6c757d'), 1.6)
            sp = (t * 0.06 * (1 if lane == 0 else -1)) % (1 / 20.0)
            for q in range(21):
                k = q / 20.0 + sp
                if 0 <= k <= 1:
                    p = (a[0] + dx * k, a[1] + dy * k)
                    c.move_to(p[0] + nx * 0.9, p[1] + ny * 0.9); c.line_to(p[0] - nx * 0.9, p[1] - ny * 0.9)
            c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(1.2); c.stroke()
            for sgn in (1.15, -1.15):
                c.move_to(a[0] + nx * sgn, a[1] + ny * sgn - 22); c.line_to(b[0] + nx * sgn, b[1] + ny * sgn - 22)
                c.set_source_rgb(*hx('#212529')); c.set_line_width(3); c.stroke()
    add(E1[1] - 30, escalators)
    for lane in (0, 1):
        for q in range(7):
            f = P(kid=(q % 4 == 3)); pid[0] += 1; s = pid[0]
            def rider(c, lane=lane, q=q, f=f, s=s):
                k = (q / 7.0 + t * 0.06 * (1 if lane == 0 else -1)) % 1.0
                x, y = esc_pt(k, lane)
                person(c, x, y, U, f, t, sid=s, view=('back' if lane == 0 else 'front'),
                       act=['phone', 'bag', None, 'chat', 'bags2', 'text', 'coffee'][(q + lane) % 7])
            def depth(tt, lane=lane, q=q):
                k = (q / 7.0 + tt * 0.06 * (1 if lane == 0 else -1)) % 1.0
                return esc_pt(k, lane)[1]
            items.append((depth, len(items), rider))
    # atrium milling crowd: chatting groups and wanderers
    GROUPS = [(240, 690), (540, 700), (90, 930), (640, 860), (230, 1050), (700, 980)]
    for gi, (gx, gy) in enumerate(GROUPS):
        n = 2 + gi % 3
        for j in range(n):
            f = P(kid=(j == 2 and gi % 2 == 0)); pid[0] += 1; s = pid[0]; at = routine(s, ['chat', 'phone', 'bag', 'coffee', 'laugh' if False else 'clap', 'photo'])
            a = j * 2 * math.pi / n + gi
            x = gx + 22 * math.cos(a); y = gy + 10 * math.sin(a)
            add(y, lambda c, x=x, y=y, f=f, s=s, at=at, a=a: person(c, x, y, U, f, t, sid=s, view='side', facing=(-1 if math.cos(a) > 0 else 1),
                                                                   act=at(t)))
    for i in range(16):
        f = P(kid=(i % 4 == 1))
        x0 = rng.uniform(20, 700); y0 = rng.uniform(700, 1110)
        if math.hypot((x0 - FC[0]) / (FRX + 40), (y0 - FC[1]) / (FRY + 40)) < 1.0:
            y0 = FC[1] + FRY + 70
        walker(x0, x0 + rng.choice([-1, 1]) * rng.uniform(120, 300), y0, rng.uniform(22, 40), rng.uniform(0, 50), f, U,
               act=rng.choice(['bag', 'bags2', 'phone', None, 'icecream', 'drink']), pause=rng.uniform(0.5, 2.5),
               y1=y0 + rng.uniform(-40, 40))
    # corridor between the atrium and the food court
    for i in range(12):
        f = P(kid=(i % 5 == 2))
        y = rng.uniform(1130, 1170)
        extra = None
        if i % 4 == 0:
            col = rng.choice(COLS)
            extra = lambda c, x, y, fc, s, col=col: buggy(c, x, y, fc, col, s)
        walker(rng.uniform(-60, 300), rng.uniform(760, 1140), y, rng.uniform(24, 42), rng.uniform(0, 70), f, U,
               act=('push' if extra else rng.choice(['bag', 'bags2', 'phone', 'chat'])), extra=extra)

    # =============== SOFT PLAY (bottom left) ===============
    def softplay(c):
        c.rectangle(16, 1190, 330, 340); c.set_source_rgb(*hx('#bde0fe')); c.fill()
        for q in range(0, 330, 55):
            for r_ in range(0, 340, 55):
                if (q // 55 + r_ // 55) % 2:
                    c.rectangle(16 + q, 1190 + r_, 55, 55); c.set_source_rgba(*hx('#a2d2ff'), 1); c.fill()
        c.rectangle(16, 1190, 330, 340); c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
        c.rectangle(10, 1176, 342, 14); ink(c, hx('#ff006e'), 1.4)
        txt(c, "SOFT PLAY", 180, 1183, 10, hx('#ffffff'))
        # ball pit
        c.save(); c.translate(110, 1430); c.scale(1, 0.48); c.arc(0, 0, 86, 0, 6.3); c.restore(); ink(c, hx('#3a86ff'), 2)
        r_ = random.Random(3)
        for q in range(90):
            a = r_.uniform(0, 6.3); rr = 80 * math.sqrt(r_.random())
            c.arc(110 + rr * math.cos(a), 1430 + rr * math.sin(a) * 0.48, 5, 0, 6.3); c.set_source_rgb(*COLS[q % 8]); c.fill()
    add(1176, softplay)
    def pit_front(c):
        r_ = random.Random(4)
        for q in range(70):
            a = r_.uniform(0.15, math.pi - 0.15); rr = r_.uniform(40, 84)
            c.arc(110 + rr * math.cos(a), 1430 + rr * math.sin(a) * 0.48 - 4, 5, 0, 6.3); c.set_source_rgb(*COLS[q % 8]); c.fill()
        c.save(); c.translate(110, 1430); c.scale(1, 0.48); c.arc(0, 0, 86, 0.1, math.pi - 0.1); c.restore()
        c.set_source_rgb(*hx('#3a86ff')); c.set_line_width(6); c.stroke()
    add(1468, pit_front)
    for k in range(6):
        f = P(kid=True); pid[0] += 1; s = pid[0]
        if k in (1, 4):
            f = dict(f, stripes=(hx('#d62828'), hx('#f8f9fa')), shirt=hx('#d62828'), hat=('cap' if k == 1 else None), hatc=PAL['black'])
        a = k * 1.05 + 0.4; x = 110 + 50 * math.cos(a); y = 1430 + 22 * math.sin(a) + 14
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y + 2 * math.sin(t * 5 + k), U, f, t, sid=s,
                                                       pose=('jump' if (t * 0.7 + k * 0.37) % 1 < 0.2 else 'stand'),
                                                       act=['throw', 'cheer', 'catch', 'throw', 'wave', 'cheer'][k]))
    def frame(c):
        x, y, w, d, h = PLAT
        for px in (x, x + w):
            c.move_to(px, y + d); c.line_to(px, y + d - h); c.set_source_rgb(*hx('#ff006e')); c.set_line_width(4); c.stroke()
        c.rectangle(x, y - h, w, d); ink(c, hx('#ffbe0b'), 1.6)
        c.move_to(x + 6, y - h); c.line_to(x + w - 6, y - h - 20); c.set_source_rgb(*hx('#ff006e')); c.set_line_width(3); c.stroke()
        # ladder rungs
        for q in range(6):
            c.move_to(LAD[0] - 9, LAD[1] - 4 - q * 10); c.line_to(LAD[0] + 9, LAD[1] - 4 - q * 10)
        c.move_to(LAD[0] - 9, LAD[1]); c.line_to(LAD[0] - 9, LAD[1] - h - 2); c.move_to(LAD[0] + 9, LAD[1]); c.line_to(LAD[0] + 9, LAD[1] - h - 2)
        c.set_source_rgb(*hx('#3a86ff')); c.set_line_width(2.2); c.stroke()
    add(PLAT[1] - 30, frame)
    def chute(c):
        a, b = CHUTE0, CHUTE1
        c.move_to(a[0] - 2, a[1] - 14); c.curve_to(a[0] + 40, a[1] - 10, b[0] - 40, b[1] - 50, b[0] + 14, b[1] - 6)
        c.line_to(b[0] + 14, b[1] + 14); c.curve_to(b[0] - 40, b[1] - 26, a[0] + 40, a[1] + 14, a[0] - 2, a[1] + 10); c.close_path()
        ink(c, hx('#ffbe0b'), 1.8)
        c.move_to(a[0] + 2, a[1] - 2); c.curve_to(a[0] + 40, a[1] + 2, b[0] - 40, b[1] - 38, b[0] + 12, b[1] + 4)
        c.set_source_rgba(1, 1, 1, 0.6); c.set_line_width(2); c.stroke()
    add(CHUTE0[1] + 4, chute)
    def slider_fn(f, s, off, is_zig=False):
        def fn(c):
            x, y, mode, fc, k = slider_state(min(t, CFG['tmax']) if is_zig else t, off)
            moving = (t < CFG['tmax']) or not is_zig
            if mode == 'run':
                person(c, x, y, U, f, t, sid=s, view='side', facing=fc, pose='run', walk=(t * 11 if moving else None), stride=1.2)
            elif mode == 'climb':
                person(c, x, y, U, f, t, sid=s, view='back', leg={'climb': k * 6}, act='catch')
            elif mode == 'top':
                person(c, x, y, U, f, t, sid=s, act='cheer')
            elif mode == 'slide':
                person(c, x, y, U, dict(f, mood='o'), t, sid=s, pose='sit', act='cheer')
                if not is_zig and k > 0.3:
                    pop(c, "WHEEE!", x + 20, y - 70, hx('#ff006e'), 11)
            else:
                person(c, x, y, U, f, t, sid=s, act=('cheer' if k < 0.5 else 'wave'), pose=('jump' if k < 0.25 else 'stand'))
        return fn
    def sl_depth(off, is_zig):
        def d(tt):
            x, y, mode, fc, k = slider_state(min(tt, CFG['tmax']) if is_zig else tt, off)
            return y + (40 if mode in ('climb', 'top') else 0) + (0.6 if is_zig else 0)
        return d
    items.append((sl_depth(ZIG_OFF, True), len(items), slider_fn(ZIGGY, 9990, ZIG_OFF, True)))
    for j, off in enumerate((2.35, 4.7)):
        f = P(kid=True); pid[0] += 1; s = pid[0]
        if j == 0:
            f = dict(f, stripes=(hx('#c1121f'), hx('#fdf0d5')), shirt=hx('#c1121f'), hair=hx('#a33b1b'))
        items.append((sl_depth(off, False), len(items), slider_fn(f, s, off)))
    # kids running about the mats + parents on the edge
    for k in range(5):
        f = P(kid=True)
        if k == 2:
            f = dict(f, stripes=(hx('#d62828'), hx('#1d1d1d')), shirt=hx('#d62828'), hat='cap', hatc=hx('#1d1d1d'))
        x0 = rng.uniform(40, 300); y0 = rng.uniform(1340, 1510)
        walker(x0, min(320, x0 + rng.uniform(60, 160)), y0, rng.uniform(40, 70), rng.uniform(0, 20), f, U,
               act=rng.choice(['cheer', None, 'wave']), y1=y0 + rng.uniform(-30, 30), pause=0.6)
    for k in range(5):
        f = P(kid=True); x0 = rng.uniform(30, 160); y0 = rng.uniform(1220, 1360)
        walker(x0, x0 + rng.uniform(40, 120), y0, rng.uniform(45, 75), rng.uniform(0, 20), f, U,
               act=rng.choice(['cheer', None, 'wave', 'catch']), y1=y0 + rng.uniform(-40, 40), pause=0.8)
    for k, (x, y) in enumerate(((60, 1240), (150, 1300), (270, 1420), (300, 1490))):
        f = P(kid=True); pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, pose=('jump' if (t * 0.9 + k * 0.3) % 1 < 0.25 else 'stand'),
                                                       act=['catch', 'throw', 'cheer', 'clap'][k], view='side', facing=(1 if k % 2 else -1)))
    for k in range(4):
        f = P(kid=False); pid[0] += 1; s = pid[0]; x = 50 + k * 80
        add(1556, lambda c, x=x, f=f, s=s, k=k: person(c, x, 1556, U, f, t, sid=s, pose='sit', view='back',
                                                     act=['phone', 'coffee', 'photo', 'wave'][k]))

    # =============== FOOD COURT ===============
    tables = []
    for r_i, ty in enumerate((1222, 1306, 1392, 1478)):
        for c_i in range(6):
            tx = 420 + c_i * 112 + (r_i % 2) * 52
            if tx > 1060 or (r_i == 1 and c_i == 2):
                continue
            tables.append((tx + rng.uniform(-6, 6), ty + rng.uniform(-4, 4)))
    for k, (tx, ty) in enumerate(tables):
        n = rng.choice((2, 3, 4, 4))
        seats = [(-30, 0, 'side', 1), (30, 0, 'side', -1), (0, -22, 'front', 1), (0, 22, 'back', 1)][:n]
        ppl = []
        for (dx, dy, v, fc) in seats:
            pid[0] += 1; s = pid[0]
            ppl.append((dx, dy, v, fc, P(kid=(rng.random() < 0.2)), s, routine(s, ['eat', 'drink', 'chat', 'phone', 'hotdog', 'eat', 'coffee'])))
        for (dx, dy, v, fc, f, s, at) in ppl:
            if dy < 0:
                add(ty + dy, lambda c, tx=tx, ty=ty, dx=dx, dy=dy, v=v, fc=fc, f=f, s=s, at=at:
                    person(c, tx + dx, ty + dy, U, f, t, sid=s, pose='sit', view=v, facing=fc, act=at(t)))
        def tbl(c, tx=tx, ty=ty, k=k):
            c.move_to(tx, ty); c.line_to(tx, ty - 22); c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
            c.save(); c.translate(tx, ty - 24); c.scale(1, 0.45); c.arc(0, 0, 22, 0, 6.3); c.restore(); ink(c, hx('#f8f9fa'), 1.6)
            for q in range(2):
                c.arc(tx - 8 + q * 14, ty - 25, 4, 0, 6.3); ink(c, COLS[(k + q) % 8], 0.8)
        add(ty - 1, tbl)
        for (dx, dy, v, fc, f, s, at) in ppl:
            if dy >= 0:
                add(ty + dy + 1, lambda c, tx=tx, ty=ty, dx=dx, dy=dy, v=v, fc=fc, f=f, s=s, at=at:
                    person(c, tx + dx, ty + dy, U, f, t, sid=s, pose='sit', view=v, facing=fc, act=at(t)))
    # cleaner + wet floor sign
    cl = dict(P(kid=False), shirt=hx('#00b4d8'), pants=hx('#023e8a'))
    def cleaner(c):
        x = 650 + 60 * math.sin(t * 0.25)
        shape(c, [(612, 1306), (626, 1270), (640, 1306)], hx('#ffd60a'), 12800, 0.2, 1.2)
        txt(c, "!", 626, 1296, 10, INKC)
        person(c, x, 1312, U, cl, t, sid=12801, view='side', facing=(1 if math.cos(t * 0.25) > 0 else -1), act='mop')
    add(1312, cleaner)
    # trays being carried to tables
    for i in range(6):
        f = P(kid=False)
        y = rng.choice((1262, 1350, 1436, 1520))
        walker(rng.uniform(380, 560), rng.uniform(800, 1070), y, rng.uniform(24, 34), rng.uniform(0, 40), f, U,
               act=rng.choice(['tray', 'tray', 'drink', 'hotdog']), pause=1.5)

    # =============== BOTTOM: walkway, benches, counters ===============
    def benches(c):
        for (bx, by) in ((HIDE[0], HIDE[1]), (BAG_ON_BENCH[0] - 30, 1760), (300, 1720)):
            box(c, bx - 48, by - 8, 100, 16, 14, hx('#a47148'), hx('#6f4518'), int(bx), 1.2)
    add(1690, benches)
    TH = CFG['dog_theft']
    lady = dict(P(kid=False), hstyle='long', hair=hx('#e9c46a'), shirt=hx('#ffffff'), pants=hx('#f28482'), shades=INKC, lips=True)
    def bench_lady(c):
        x, y = BAG_ON_BENCH[0] - 40, 1762
        if t < TH:
            person(c, x, y, U, lady, t, sid=12900, pose='sit', act='phone')
            handbag_sprite(c, BAG_ON_BENCH[0] + 2, BAG_ON_BENCH[1], 1.25)
        elif t < TH + 4.5:
            person(c, x, y, U, dict(lady, mood='o'), t, sid=12900, act='shrug', pose=('jump' if t < TH + 1.5 else 'stand'))
            if t > TH + 0.8:
                pop(c, "OI! MY HANDBAG!", x, y - 96, PAL['red'])
        else:
            person(c, x, y, U, lady, t, sid=12900, act='point', view='side', facing=-1)
    add(1762, bench_lady)
    bm = P(kid=False)
    add(1764, lambda c: person(c, BAG_ON_BENCH[0] + 34, 1764, U, bm, t, sid=12910, pose='sit', act='sleep'))
    for k in range(3):
        f = P(kid=(k == 1)); pid[0] += 1; s = pid[0]
        add(1724, lambda c, k=k, f=f, s=s: person(c, 270 + k * 30, 1724, U, f, t, sid=s, pose='sit', act=['eat', 'phone', 'drink'][k]))
    def counters(c):
        for k, (x, w, nm, col) in enumerate(((10, 230, "COFFEE", '#6f4518'), (270, 230, "PIZZA", '#e63946'),
                                             (580, 220, "NOODLES", '#f77f00'), (840, 230, "HANDBAGS", '#d6336c'))):
            box(c, x, BOT_Y, w, 40, 30, hx('#fdf0d5'), hx(col), 13000 + k, 1.4)
            sign(c, x + w / 2 - 66, BOT_Y + 8, 132, 22, nm, hx(col), fg=hx('#ffffff'), sd=13010 + k, size=12, posts=False)
    add(BOT_Y - 30, counters)
    for k, x in enumerate((60, 180, 320, 440, 620, 740, 880, 1010)):
        f = dict(P(kid=False), shirt=hx(['#6f4518', '#6f4518', '#e63946', '#e63946', '#f77f00', '#f77f00', '#d6336c', '#d6336c'][k]))
        pid[0] += 1; s = pid[0]
        add(BOT_Y - 36, lambda c, x=x, f=f, s=s, k=k: person(c, x, BOT_Y - 36, U, f, t, sid=s, view='back',
                                                           act=('serve' if k % 2 else 'type')))
    for k in range(16):
        f = P(kid=(k % 5 == 1)); pid[0] += 1; s = pid[0]
        x = [30, 70, 110, 150, 200, 300, 340, 380, 420, 470, 600, 640, 680, 730, 900, 960][k]; y = 1800 - (k % 2) * 14
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x + 2 * math.sin(t * 0.6 + k), y, U, f, t, sid=s,
                                                       view=('front' if k % 3 else 'side'), facing=-1,
                                                       act=['phone', 'coffee', 'chat', 'text', 'bag', None, 'bags2'][k % 7]))
    for i in range(24):
        f = P(kid=(i % 5 == 0))
        y = rng.uniform(1590, 1690)
        extra = None
        if i % 7 == 3:
            col = rng.choice(COLS)
            extra = lambda c, x, y, fc, s, col=col: buggy(c, x, y, fc, col, s)
        walker(rng.uniform(-60, 300), rng.uniform(760, 1140), y, rng.uniform(26, 50), rng.uniform(0, 80), f, U,
               act=('push' if extra else rng.choice([None, 'bag', 'bags2', 'phone', 'chat', 'coffee', 'icecream'])), extra=extra)
    for i in range(12):
        f = P(kid=(i % 6 == 0))
        y = rng.uniform(1560, 1700)
        walker(rng.uniform(-60, 500), rng.uniform(600, 1140), y, rng.uniform(26, 50), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'bag', 'bags2', 'phone', 'coffee']))
    for gi, (gx, gy) in enumerate(((430, 1630), (770, 1600), (90, 1680))):
        for j in range(3):
            f = P(kid=False); pid[0] += 1; s = pid[0]; at = routine(s, ['chat', 'phone', 'bag', 'coffee', 'photo'])
            a = j * 2.1 + gi
            x = gx + 20 * math.cos(a); y = gy + 9 * math.sin(a)
            add(y, lambda c, x=x, y=y, f=f, s=s, at=at, a=a: person(c, x, y, U, f, t, sid=s, view='side', facing=(-1 if math.cos(a) > 0 else 1),
                                                                   act=at(t)))
    # Officer Pip, enjoying a coffee by the coffee counter
    PIP = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
    add(1770, lambda c: person(c, 220 + 14 * math.sin(t * 0.3), 1770, U, PIP, t, sid=13100, act='coffee'))

    # =============== BANDIT ===============
    BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC)
    def bandit(c):
        (x, y), st, fc = bandit_state(t)
        has = t >= TH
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
                handbag_sprite(c, x + 10, y - 2, 0.8)
        else:
            moving = st in ('sneak', 'run') and t < CFG['tmax']
            dog_top(c, x, y, 0.85, dict(BAN, wallet=False), t, facing=fc, sid=10410,
                    walk=(t * (16 if st == 'run' else 7)) if moving else 0.0)
            if has:
                handbag_sprite(c, x + fc * 20, y - 10, 0.9)
    items.append((lambda tt: bandit_state(tt)[0][1] + 0.5, len(items), bandit))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        if dd >= 0:
            res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
