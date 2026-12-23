"""S1E7: the City Museum, series finale. Fixed full-frame camera (U = 1.01), everyone busy.
Sid frozen as a statue in the statue court, Lola posing along the portrait gallery (then lifting the Blue Moon
Diamond in round 3), Ziggy shuffling about inside a kid-sized suit of armour, Bandit pinching a dinosaur bone."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign
from mall import COLS

CFG = {"dog_theft": 36.8, "theft": 40.3, "lola_go": 34.6, "tmax": 1e9}

U = 1.01
WALL_Y = 404                     # foot of the gallery wall
DC = (540, 800)                  # diamond case (centre of the pedestal footprint)
ARM_Y = 978                      # the row of armour
ARM_X = [712, 770, 828, 886, 944, 1002]
PLINTHS = [(92, 760), (205, 760), (318, 760), (92, 930), (205, 930), (318, 930)]
SID_PLINTH = 4
STONE = dict(skin=hx('#cfcac0'), hair=hx('#b9b3a8'), shirt=hx('#c4bfb4'), pants=hx('#b2ada2'),
             hat='none', hstyle='short')

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

# ---------------------------------------------------------------- props
def diamond_gem(c, x, y, s, t, a=1.0):
    """The Blue Moon Diamond, with a glint."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(-7, 0); c.line_to(-3.5, -4.5); c.line_to(3.5, -4.5); c.line_to(7, 0); c.line_to(0, 8); c.close_path()
    c.set_source_rgba(*hx('#4cc9f0'), a); c.fill_preserve(); c.set_source_rgba(*INKC, a); c.set_line_width(1.0); c.stroke()
    c.move_to(-7, 0); c.line_to(7, 0); c.move_to(-3.5, -4.5); c.line_to(0, 8); c.line_to(3.5, -4.5)
    c.set_source_rgba(1, 1, 1, 0.6 * a); c.set_line_width(0.7); c.stroke()
    g = 0.5 + 0.5 * math.sin(t * 6)
    for q in range(4):
        ang = q * math.pi / 2 + t * 1.5
        c.move_to(9 * math.cos(ang), -1 + 9 * math.sin(ang)); c.line_to((12 + 4 * g) * math.cos(ang), -1 + (12 + 4 * g) * math.sin(ang))
    c.set_source_rgba(1, 0.95, 0.6, a * (0.5 + 0.5 * g)); c.set_line_width(1.4); c.stroke()
    c.restore()

def bone(c, x, y, s, ang=0.0, col=None):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.rectangle(-8, -1.6, 16, 3.2); c.set_source_rgb(*(col or hx('#efe6cf'))); c.fill()
    for bx in (-8, 8):
        for by in (-1.8, 1.8):
            c.arc(bx, by, 2.4, 0, 6.3); c.fill()
    c.restore()

def armour(c, x, y, u, t, kid=False, zig=False, visor=0.0, walk=None, plume=None, sd=0, spear=True):
    """A suit of armour standing at (x, y). Ziggy's suit is kid-sized with his backwards cap on top and the visor
    lifting now and then to show his face."""
    s = u * (0.74 if kid else 1.0)
    c.save(); c.translate(x, y); c.scale(s, s)
    steel, dark, hi = hx('#aab3bd'), hx('#6c7a89'), hx('#e3e8ee')
    shadow_ell(c, 0, 1, 13, 3.5)
    if walk is None:
        c.rectangle(-12, -3, 24, 4); c.set_source_rgb(*hx('#4a3b2e')); c.fill()
    sw = math.sin(walk) * 4 if walk is not None else 0.0
    for side, d in ((-1, sw), (1, -sw)):
        lx = side * 5
        c.move_to(lx, -26); c.line_to(lx + d * 0.6, -13); c.line_to(lx + d, -2)
        c.set_source_rgb(*INKC); c.set_line_width(6.4); c.stroke()
        c.move_to(lx, -26); c.line_to(lx + d * 0.6, -13); c.line_to(lx + d, -2)
        c.set_source_rgb(*steel); c.set_line_width(4.6); c.stroke()
        c.arc(lx + d * 0.6, -13, 2.6, 0, 6.3); c.set_source_rgb(*hi); c.fill()
        c.move_to(lx + d - 3, -1); c.line_to(lx + d + 4, -1); c.set_source_rgb(*dark); c.set_line_width(3); c.stroke()
    if zig:
        c.rectangle(-9, -27, 18, 3); c.set_source_rgb(*hx('#e63946')); c.fill()
    shape(c, [(-10, -46), (10, -46), (8, -25), (-8, -25)], steel, sd, 0.15, 1.4)
    c.move_to(0, -45); c.line_to(0, -27); c.set_source_rgba(*hi, 0.9); c.set_line_width(1.6); c.stroke()
    c.move_to(-8, -33); c.line_to(8, -33); c.set_source_rgba(*INKC, 0.35); c.set_line_width(1); c.stroke()
    for side in (-1, 1):
        sa = 0.0 if walk is None else -side * sw * 0.08
        c.save(); c.translate(side * 11, -44); c.rotate(sa)
        c.move_to(0, 0); c.line_to(side * 2, 18)
        c.set_source_rgb(*INKC); c.set_line_width(5.6); c.stroke()
        c.move_to(0, 0); c.line_to(side * 2, 18); c.set_source_rgb(*steel); c.set_line_width(3.8); c.stroke()
        c.restore()
        shape(c, ell_pts(side * 11, -45, 5, 3.6, 8), steel, sd + 3 + side, 0.1, 1.2)
    if spear and not kid:
        c.move_to(14, -70); c.line_to(14, 0); c.set_source_rgb(*hx('#6b4f3a')); c.set_line_width(1.8); c.stroke()
        c.move_to(14, -78); c.line_to(17, -70); c.line_to(11, -70); c.close_path(); c.set_source_rgb(*steel); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(0.9); c.stroke()
    shape(c, rect_pts(-8, -63, 16, 18, 5), steel, sd + 6, 0.15, 1.4)
    c.arc(0, -63, 8, math.pi, 0); c.set_source_rgb(*steel); c.fill()
    c.arc(0, -63, 8, math.pi, 0); c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke()
    if visor > 0.05:
        c.rectangle(-6, -58, 12, 9); c.set_source_rgb(*hx('#f6d2b4')); c.fill()
        c.arc(-2.5, -54, 1.1, 0, 6.3); c.arc(2.5, -54, 1.1, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        for fx_ in (-3.5, 3.5):
            c.arc(fx_, -51.5, 0.45, 0, 6.3); c.set_source_rgb(*hx('#a0522d')); c.fill()
        vy = -58 - 7 * visor
        c.rectangle(-7, vy - 3, 14, 4); c.set_source_rgb(*dark); c.fill()
    else:
        c.rectangle(-6, -56, 12, 2.2); c.set_source_rgb(*INKC); c.fill()
        for q in range(3):
            c.arc(-3 + q * 3, -50, 0.6, 0, 6.3); c.fill()
    if zig:
        c.save(); c.translate(0, -70)
        c.arc(0, 0, 6.5, math.pi, 0); c.set_source_rgb(*hx('#1f1f26')); c.fill()
        c.rectangle(-10, -1, 5, 2.4); c.fill()
        c.restore()
    elif plume:
        c.move_to(0, -71); c.curve_to(-3, -80, -8, -82, -12, -77); c.curve_to(-6, -76, -3, -74, 0, -71)
        c.set_source_rgb(*plume); c.fill()
    c.restore()

def painting(c, x, y, w, h, kind, sd):
    """A framed generic painting on the gallery wall."""
    c.rectangle(x - 3, y - 3, w + 6, h + 6); c.set_source_rgb(*hx('#c9a227')); c.fill()
    c.rectangle(x - 3, y - 3, w + 6, h + 6); c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
    c.save(); c.rectangle(x, y, w, h); c.clip()
    if kind == 0:     # hills under a sky
        c.rectangle(x, y, w, h); c.set_source_rgb(*hx('#a9d6e5')); c.fill()
        c.move_to(x, y + h * 0.7); c.curve_to(x + w * 0.3, y + h * 0.4, x + w * 0.6, y + h * 0.8, x + w, y + h * 0.55)
        c.line_to(x + w, y + h); c.line_to(x, y + h); c.close_path(); c.set_source_rgb(*hx('#6a994e')); c.fill()
        c.arc(x + w * 0.78, y + h * 0.28, h * 0.12, 0, 6.3); c.set_source_rgb(*hx('#ffd166')); c.fill()
    elif kind == 1:   # a portrait
        c.rectangle(x, y, w, h); c.set_source_rgb(*hx('#3d2c2e')); c.fill()
        c.arc(x + w / 2, y + h * 0.42, h * 0.2, 0, 6.3); c.set_source_rgb(*hx('#e3a87e')); c.fill()
        c.arc(x + w / 2, y + h * 1.05, h * 0.42, math.pi, 0); c.set_source_rgb(*hx('#1d3557')); c.fill()
    elif kind == 2:   # a ship at sea
        c.rectangle(x, y, w, h); c.set_source_rgb(*hx('#f4a261')); c.fill()
        c.rectangle(x, y + h * 0.6, w, h); c.set_source_rgb(*hx('#277da1')); c.fill()
        c.move_to(x + w * 0.3, y + h * 0.62); c.line_to(x + w * 0.7, y + h * 0.62); c.line_to(x + w * 0.62, y + h * 0.72)
        c.line_to(x + w * 0.36, y + h * 0.72); c.close_path(); c.set_source_rgb(*hx('#5a3825')); c.fill()
        c.move_to(x + w * 0.5, y + h * 0.62); c.line_to(x + w * 0.5, y + h * 0.22); c.line_to(x + w * 0.68, y + h * 0.55); c.close_path()
        c.set_source_rgb(1, 1, 1); c.fill()
    elif kind == 3:   # bold modern blocks
        for q, col in enumerate(('#e63946', '#ffd166', '#3a86ff', '#f8f9fa')):
            c.rectangle(x + (q % 2) * w / 2, y + (q // 2) * h / 2, w / 2, h / 2); c.set_source_rgb(*hx(col)); c.fill()
        c.move_to(x + w / 2, y); c.line_to(x + w / 2, y + h); c.move_to(x, y + h / 2); c.line_to(x + w, y + h / 2)
        c.set_source_rgb(*INKC); c.set_line_width(2.5); c.stroke()
    else:             # flowers in a vase
        c.rectangle(x, y, w, h); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        for q in range(5):
            c.arc(x + w * (0.3 + q * 0.1), y + h * (0.3 + 0.08 * (q % 2)), h * 0.09, 0, 6.3)
            c.set_source_rgb(*hx(['#ffd166', '#f77f00', '#ff70a6', '#ffd166', '#e63946'][q])); c.fill()
        c.rectangle(x + w * 0.42, y + h * 0.5, w * 0.16, h * 0.35); c.set_source_rgb(*hx('#4cc9f0')); c.fill()
    c.restore()

def wet_sign(c, x, y, sd):
    """Yellow A-frame WET FLOOR sign."""
    shape(c, [(x - 8, y), (x - 4, y - 24), (x + 4, y - 24), (x + 8, y)], hx('#ffd60a'), sd, 0.1, 1.3)
    c.move_to(x - 2, y - 17); c.line_to(x + 1, y - 11); c.line_to(x - 1, y - 11); c.line_to(x + 2, y - 5)
    c.set_source_rgb(*INKC); c.set_line_width(1.0); c.stroke()
    txt(c, "WET", x, y - 20, 5, INKC)

# ---------------------------------------------------------------- crooks
SID_SEAT = (PLINTHS[SID_PLINTH][0], PLINTHS[SID_PLINTH][1] - 22)
def sid_state(t):
    """Sid frozen in a statue pose on a plinth; every few seconds he can't help scratching his nose."""
    tc = min(t, CFG['tmax'])
    u = (tc + 2.0) % 6.0
    wobble = 4.6 < u < 5.6
    return SID_SEAT[0], SID_SEAT[1], wobble

def sid_pos(t):
    return SID_SEAT

LOLA_STOPS = [655, 790, 925]
LOLA_Y = 472
LOLA_CASE = (DC[0] + 26, DC[1] - 70)
def lola_state(t):
    """Lola strolls the portrait gallery striking poses for selfies; in round 3 she heads for the diamond case.
    Returns x, y, mode ('walk' / 'pose' / 'reach' / 'got'), facing."""
    tc = min(t, CFG['tmax'])
    go, th = CFG['lola_go'], CFG['theft']
    if tc < go:
        per = 3 * 4.0 + 3 * 3.2
        u = (tc + 4.0) % per
        for k in range(3):
            if u < 3.2:
                return LOLA_STOPS[k], LOLA_Y, 'pose', 1
            u -= 3.2
            a, b = LOLA_STOPS[k], LOLA_STOPS[(k + 1) % 3]
            if u < 4.0:
                kk = u / 4.0
                return a + (b - a) * kk, LOLA_Y, 'walk', (1 if b > a else -1)
            u -= 4.0
        return LOLA_STOPS[0], LOLA_Y, 'pose', 1
    # where she was when she set off
    sx, sy, _, _ = lola_state_at(go - 1e-3)
    arrive = th - 0.6
    if tc < arrive:
        k = smooth(clamp((tc - go) / (arrive - go)))
        return sx + (LOLA_CASE[0] - sx) * k, sy + (LOLA_CASE[1] - sy) * k, 'walk', (1 if LOLA_CASE[0] > sx else -1)
    if tc < th + 0.5:
        return LOLA_CASE[0], LOLA_CASE[1], 'reach', -1
    return LOLA_CASE[0], LOLA_CASE[1], 'got', -1

def lola_state_at(t):
    old = CFG['tmax']; CFG['tmax'] = 1e9
    r = lola_state(t); CFG['tmax'] = old
    return r

def lola_pos(t):
    x, y, _, _ = lola_state(t); return x, y

ZIG_Y = 1012
def zig_state(t):
    """Ziggy inside a kid-sized suit of armour, shuffling along in front of the armour row when nobody's looking,
    freezing between moves and lifting the visor for a peek. Returns x, y, walk phase or None, visor 0..1."""
    tc = min(t, CFG['tmax'])
    stops = [700, 858, 1030, 858]
    per = 4 * (2.6 + 3.4)
    u = (tc + 7.0) % per
    for k in range(4):
        a, b = stops[k], stops[(k + 1) % 4]
        if u < 3.4:
            vis = smooth(clamp((u - 1.2) / 0.3)) * (1 - smooth(clamp((u - 2.5) / 0.3)))
            return a, ZIG_Y, None, vis
        u -= 3.4
        if u < 2.6:
            kk = smooth(u / 2.6)
            return a + (b - a) * kk, ZIG_Y, u * 7.0, 0.0
        u -= 2.6
    return stops[0], ZIG_Y, None, 0.0

def zig_pos(t):
    x, y, _, _ = zig_state(t); return x, y

HIDE = (530, 1570)
GRAB = (150, 1596)
def bandit_state(tt):
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    if tc < TH - 3.6:
        return HIDE, 'peek', -1
    if tc < TH - 0.3:
        k = (tc - (TH - 3.6)) / 3.3
        return (HIDE[0] + (GRAB[0] - HIDE[0]) * k, HIDE[1] + (GRAB[1] - HIDE[1]) * k), 'sneak', -1
    if tc < TH + 0.5:
        return GRAB, 'dig', -1
    if tc < TH + 2.5:
        k = (tc - TH - 0.5) / 2.0
        return (GRAB[0] + (HIDE[0] - GRAB[0]) * k, GRAB[1] + (HIDE[1] - GRAB[1]) * k), 'run', 1
    return HIDE, 'peek', -1

# ---------------------------------------------------------------- scene
def scene_museum(ctx, t=0.0, seed=77):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    P = lambda **k: shopper(rand_person(rng, **k), rng)
    items = []
    TH, DT = CFG['theft'], CFG['dog_theft']
    def add(y, fn):
        items.append((y, len(items), fn))
    pid = [0]
    def pop(c, s_, x, y, col, size=13):
        if (t * 3) % 1 < 0.75:
            txt(c, s_, x, y, size, col)
    def walker(x0, x1, y, speed, off, f, u, act=None, pause=0.0, y1=None, pact=None):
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
            a_ = act if moving or pact is None else pact
            if vert:
                v = 'front' if vy > 0 else ('back' if vy < 0 else 'back')
                person(c, x, yy, u, f, t, sid=s, view=v, walk=(dist / (16.0 * u) + s) if moving else None, act=a_)
            else:
                person(c, x, yy, u, f, t, sid=s, view='side', facing=fc, walk=(dist / (16.0 * u) + s) if moving else None, act=a_)
        items.append((lambda tt: pos(tt)[1], len(items), fn))
    def routine(sid_, acts_):
        r = random.Random(sid_ * 7 + 3)
        acts = [r.choice(acts_) for _ in range(4)]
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
    def stander(x, y, f, acts, view=None, facing=1):
        pid[0] += 1; s = pid[0]; at = routine(s, acts)
        v = view or ('back' if s % 3 else 'front')
        add(y, lambda c: person(c, x, y, U, f, t, sid=s, act=at(t), view=v, facing=facing))

    alarm = t > TH + 0.15
    # =============== FLOOR + WALL ===============
    def ground(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#ebe5d8')); c.fill()
        for x in range(0, W + 1, 90):
            c.move_to(x, WALL_Y); c.line_to(x, H)
        for y in range(WALL_Y, H, 90):
            c.move_to(0, y); c.line_to(W, y)
        c.set_source_rgba(*INKC, 0.06); c.set_line_width(1); c.stroke()
        # parquet in the portrait gallery
        c.rectangle(0, WALL_Y, W, 230); c.set_source_rgb(*hx('#d9bf94')); c.fill()
        for y in range(WALL_Y, WALL_Y + 230, 14):
            c.move_to(0, y); c.line_to(W, y)
        c.set_source_rgba(*INKC, 0.07); c.set_line_width(1); c.stroke()
        # red carpet runner down the middle to the way out
        c.rectangle(470, WALL_Y + 230, 140, H); c.set_source_rgb(*hx('#a4161a')); c.fill()
        c.rectangle(476, WALL_Y + 230, 128, H); c.set_source_rgba(1, 0.8, 0.3, 0.25); c.set_line_width(2); c.stroke()
        # gallery wall with paintings
        c.rectangle(0, 0, W, WALL_Y); c.set_source_rgb(*hx('#7d2e3a')); c.fill()
        c.rectangle(0, WALL_Y - 8, W, 8); c.set_source_rgb(*hx('#4a1820')); c.fill()
        for k in range(8):
            x = 22 + k * 133
            painting(c, x, 338, 92, 52, (k * 3 + 1) % 5, 15000 + k)
        # statue court and armour hall floors
        c.rectangle(30, 680, 360, 300); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
        c.rectangle(680, 900, 380, 140); c.set_source_rgba(*hx('#6c7a89'), 0.15); c.fill()
    add(-10, ground)
    def labels(c):
        sign(c, 30, 652, 130, 18, "STATUE COURT", hx('#14213d'), sd=15100, size=9, posts=False)
        sign(c, 930, 884, 120, 18, "ARMOUR HALL", hx('#14213d'), sd=15101, size=9, posts=False)
    add(640, labels)

    # =============== PORTRAIT GALLERY (top band) ===============
    for k in range(26):
        f = P(kid=(k % 7 == 3))
        x = 30 + (k * 41) % 1020 + rng.uniform(-8, 8)
        if 620 < x < 960 and k % 2 == 0:
            x = rng.choice((rng.uniform(30, 600), rng.uniform(980, 1050)))
        y = rng.uniform(430, 520)
        stander(x, y, f, ['photo', None, 'point', 'chat', 'phone', 'scratch', None], view='back')
    for k in range(8):
        f = P(kid=False)
        walker(rng.uniform(20, 400), rng.uniform(600, 1060), rng.uniform(540, 620), rng.uniform(18, 30), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'chat']), pause=rng.uniform(1.5, 3.5), pact=rng.choice(['photo', 'point', None]))
    # selfie-takers with the art (Lola look-alikes among them)
    for k, (x, y) in enumerate(((150, 470), (420, 478), (1000, 500), (560, 590))):
        f = dict(P(kid=False), hstyle='bob', hair=hx('#16161a'), shirt=hx('#7b2cbf'), coat=(k % 2 == 0), pants=hx('#2b2d42'),
                 shades=hx('#5a189a'))
        pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, act=['selfie', 'phone', 'selfie', 'photo'][k],
                                                       view=('front' if k % 2 == 0 else 'side'), facing=1))
    for k, (x0, x1, y) in enumerate(((60, 380, 560), (700, 1040, 604))):
        f = dict(P(kid=False), hstyle='bob', hair=hx('#16161a'), shirt=hx('#8e44ad'), pants=hx('#2b2d42'), coat=False,
                 shades=INKC)
        walker(x0, x1, y, 26, k * 5.0, f, U, act='phone', pause=2.0, pact='selfie')
    # a sketching artist on a stool
    art = P(kid=False, hat='flat', hatc=hx('#5a3825'), beard=True)
    def artist(c):
        x, y = 340, 600
        person(c, x, y, U, art, t, sid=15200, pose='sit', view='back', act='book')
        c.rectangle(x - 9, y - 54, 18, 14); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
        c.rectangle(x - 9, y - 54, 18, 14); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
        c.move_to(x - 6, y - 46); c.curve_to(x - 2, y - 52, x + 2, y - 42, x + 6, y - 48); c.set_line_width(0.8); c.stroke()
    add(600, artist)

    # Lola
    def lola(c):
        x, y, mode, fc = lola_state(t)
        moving = mode == 'walk' and t < CFG['tmax']
        if mode == 'pose':
            person(c, x, y, U, LOLA, t, sid=9960, view='front', act='selfie')
        elif mode == 'walk':
            vert = abs(LOLA_CASE[1] - LOLA_Y) > 1 and t > CFG['lola_go']
            person(c, x, y, U, LOLA, t, sid=9960, view=('front' if vert else 'side'), facing=fc,
                   walk=((t * 7.0) if moving else None), stride=0.8, act='bag')
        elif mode == 'reach':
            person(c, x, y, U, LOLA, t, sid=9960, view='side', facing=-1, act='reach')
        else:
            person(c, x, y, U, dict(LOLA, mood='grin'), t, sid=9960, view='front', act='wave')
            diamond_gem(c, x - 14 * U, y - 64 * U, 1.0, t)
    items.append((lambda tt: lola_pos(tt)[1], len(items), lola))

    # =============== THE BLUE MOON DIAMOND ===============
    def case(c):
        x, y = DC
        # laser rope posts and beams
        posts = [(x - 92, y - 60), (x + 92, y - 60), (x + 92, y + 40), (x - 92, y + 40)]
        on = 0.55 + 0.35 * math.sin(t * 9)
        if alarm:
            on = 1.0 if int(t * 6) % 2 else 0.3
        for (ax, ay), (bx, by) in zip(posts, posts[1:] + posts[:1]):
            c.move_to(ax, ay - 10); c.line_to(bx, by - 10); c.set_source_rgba(1, 0.1, 0.1, on); c.set_line_width(1.6); c.stroke()
        for px, py in posts:
            c.rectangle(px - 2, py - 14, 4, 14); c.set_source_rgb(*hx('#c9a227')); c.fill()
        box(c, x - 28, y - 18, 56, 22, 30, hx('#f8f9fa'), hx('#dee2e6'), 15300, 1.4)
        txt(c, "BLUE MOON DIAMOND", x, y + 12, 5.5, INKC)
        # the glass case
        c.rectangle(x - 22, y - 76, 44, 30); c.set_source_rgba(0.75, 0.9, 1, 0.35); c.fill()
        c.rectangle(x - 22, y - 76, 44, 30); c.set_source_rgba(*INKC, 0.7); c.set_line_width(1.2); c.stroke()
        c.move_to(x - 16, y - 72); c.line_to(x - 8, y - 52); c.set_source_rgba(1, 1, 1, 0.7); c.set_line_width(1.5); c.stroke()
        c.rectangle(x - 9, y - 52, 18, 5); c.set_source_rgb(*hx('#3a0ca3')); c.fill()
        if t < TH:
            diamond_gem(c, x, y - 58, 1.1, t)
        if alarm:
            fl = 0.5 + 0.5 * math.sin(t * 20)
            g = cairo.RadialGradient(x, y - 40, 0, x, y - 40, 150)
            g.add_color_stop_rgba(0, 1, 0.1, 0.1, 0.35 * fl); g.add_color_stop_rgba(1, 1, 0.1, 0.1, 0)
            c.arc(x, y - 40, 150, 0, 6.3); c.set_source(g); c.fill()
            pop(c, "ALARM!", x, y - 104, PAL['red'], 15)
        elif TH - 0.3 < t <= TH + 0.15:
            g = cairo.RadialGradient(x, y - 58, 0, x, y - 58, 40)
            g.add_color_stop_rgba(0, 0.7, 0.95, 1, 0.9); g.add_color_stop_rgba(1, 0.7, 0.95, 1, 0)
            c.arc(x, y - 58, 40, 0, 6.3); c.set_source(g); c.fill()
    add(DC[1], case)
    # the guard, dozing on a stool by the case until the alarm goes off
    gd = staff(rng, 'security')
    def guard(c):
        x, y = DC[0] + 120, DC[1] - 6
        if not alarm:
            person(c, x, y, U, gd, t, sid=15310, pose='sit', act='sleep', view='front')
            if (t * 0.8) % 1 < 0.6:
                txt(c, "z", x + 10, y - 70 - ((t * 0.8) % 1) * 10, 9, hx('#3a86ff'))
        else:
            person(c, x, y, U, dict(gd, mood='o'), t, sid=15310, pose=('jump' if t < TH + 1.0 else 'stand'), act='shrug')
            if t > TH + 0.6:
                pop(c, "IT'S GONE!", x + 6, y - 92, PAL['red'], 12)
    add(DC[1] - 6, guard)
    # admirers round the rope
    for k in range(18):
        a = k / 18 * 2 * math.pi
        x = DC[0] + 128 * math.cos(a) + rng.uniform(-6, 6); y = DC[1] - 14 + 82 * math.sin(a) + rng.uniform(-4, 4)
        if abs(x - (DC[0] + 120)) < 24 and abs(y - DC[1]) < 30:
            continue
        f = P(kid=(k % 5 == 2)); pid[0] += 1; s = pid[0]
        at = routine(s, ['photo', 'point', None, 'phone', 'chat', 'magnify'])
        v = 'back' if y > DC[1] - 20 else 'front'
        fac = -1 if x > DC[0] else 1
        add(y, lambda c, x=x, y=y, f=f, s=s, at=at, v=v, fac=fac: person(c, x, y, U, f, t, sid=s, act=(('point' if alarm else at(t))),
                                                                       view=('side' if abs(x - DC[0]) > 110 else v), facing=fac))

    # =============== STATUE COURT (left) ===============
    poses = ['point', 'stretch', 'cheer', 'wave', 'book', 'point']
    for k, (px, py) in enumerate(PLINTHS):
        def plinth(c, px=px, py=py, k=k):
            box(c, px - 22, py - 14, 44, 16, 22, hx('#f1efe9'), hx('#d6d1c6'), 15400 + k, 1.3)
        add(py - 30, plinth)
        if k == SID_PLINTH:
            continue
        sf = dict(STONE, hstyle=['short', 'bun', 'bald', 'long', 'short', 'afro'][k], big=(k in (0, 5)))
        if k == 2:   # a stone "Sid" — big, beanie, stripes — the near miss
            sf = dict(STONE, big=True, hat='beanie', hatc=hx('#a7a197'), stripes=(hx('#d8d4cb'), hx('#a7a197')), shirt=hx('#a7a197'))
        add(py - 21.5, lambda c, px=px, py=py, sf=sf, k=k: person(c, px, py - 22, U, sf, 1.3 * k + 0.4, sid=15410 + k,
                                                                 act=poses[k], view='front'))
    def sid(c):
        x, y, wobble = sid_state(t)
        if wobble:
            person(c, x, y, U, dict(SID, mood='o'), t, sid=9980, act='scratch', view='front')
        else:
            person(c, x, y, U, dict(SID, sack=False), 2.0, sid=9980, act='point', view='front')
    items.append((SID_SEAT[1] + 0.6, len(items), sid))
    # visitors in the court, some copying the statues' poses for photos
    for k in range(16):
        f = P(kid=(k % 5 == 1))
        if k in (3, 11):
            f = dict(f, shirt=hx('#495057'), stripes=(hx('#f4f4f4'), hx('#495057')), big=True, hat='beanie', hatc=hx('#343a40'))
        x = 50 + (k % 4) * 98 + rng.uniform(-14, 14); y = 800 + (k // 4) * 52 + rng.uniform(-8, 8)
        if any(abs(x - px) < 28 and 0 < py - y < 40 for px, py in PLINTHS):
            y += 30
        stander(x, y, f, ['photo', 'point', 'cheer', 'stretch', None, 'selfie', 'chat'], view=('front' if k % 2 else 'back'))
    # the living statue performer (silver, very still, bows when someone tips)
    silver = dict(STONE, skin=hx('#c0c7cf'), hair=hx('#9aa3ad'), shirt=hx('#b5bdc6'), pants=hx('#a3acb6'), hat='top',
                  hatc=hx('#8d969f'))
    def performer(c):
        x, y = 400, 1100
        box(c, x - 16, y - 8, 32, 12, 12, hx('#8d969f'), hx('#6c757d'), 15500, 1.2)
        bowing = (t % 9.0) > 7.8
        person(c, x, y - 12, U, silver, (t if bowing else 3.1), sid=15501, act=('shrug' if bowing else 'stretch'),
               pose=('crouch' if bowing else 'stand'))
        c.arc(x + 26, y + 6, 5, 0, 6.3); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    add(1100, performer)
    for k in range(4):
        f = P(kid=(k == 2))
        stander(372 + k * 22, 1140 + (k % 2) * 10, f, ['photo', 'clap', None, 'point'], view='back')

    # a tour group with its guide between the diamond and the armour hall
    tg = dict(P(kid=False), shirt=hx('#e9c46a'), lanyard=True, hat='bucket', hatc=hx('#e76f51'))
    add(760, lambda c: person(c, 860, 760, U, tg, t, sid=15350, act='flag', view='front'))
    for k in range(14):
        f = P(kid=(k % 6 == 4))
        x = 700 + (k % 7) * 52 + rng.uniform(-10, 10); y = 800 + (k // 7) * 34 + rng.uniform(-6, 6)
        stander(x, y, f, ['photo', None, 'chat', 'phone', 'point', 'scratch'], view='back')
    for k in range(6):
        f = P(kid=(k == 2))
        walker(rng.uniform(640, 700), rng.uniform(980, 1060), rng.uniform(660, 720), rng.uniform(18, 30), rng.uniform(0, 40), f, U,
               act=rng.choice([None, 'phone', 'bag']), pause=rng.uniform(1, 3), pact='point')

    # =============== ARMOUR HALL (right) ===============
    for k, ax in enumerate(ARM_X):
        kidsz = k == 4    # a second small suit: the near miss for Ziggy
        add(ARM_Y, lambda c, ax=ax, k=k, kidsz=kidsz: armour(c, ax, ARM_Y, U, t, kid=kidsz, sd=15600 + k,
                                                            plume=hx(['#e63946', '#3a86ff', '#ffd166', '#2a9d8f', '#e63946', '#9d4edd'][k])))
    def zig(c):
        x, y, wk, vis = zig_state(t)
        if t >= CFG['tmax']:
            wk = None
        armour(c, x, y, U, t, kid=True, zig=True, visor=vis, walk=wk, sd=9990)
    items.append((lambda tt: zig_state(tt)[1] + 0.3, len(items), zig))
    for k in range(12):
        f = P(kid=(k % 4 == 1))
        if k in (2, 7):
            f = dict(f, stripes=(hx('#d62828'), hx('#1d1d1d')), shirt=hx('#d62828'), kid=True)
        x = 690 + (k % 6) * 62 + rng.uniform(-10, 10); y = 1092 + (k // 6) * 30 + rng.uniform(-4, 4)
        stander(x, y, f, ['point', 'photo', None, 'magnify', 'chat', 'phone'], view='back')
    for k in range(5):
        f = P(kid=(k == 3))
        walker(700, 1050, 1160 + k * 9, rng.uniform(16, 26), rng.uniform(0, 30), f, U, act=rng.choice([None, 'phone']),
               pause=rng.uniform(1.0, 3.0), pact='point')
    # audio-guide visitors (phone held to the ear) wandering the middle
    for k in range(30):
        f = P(kid=(k % 7 == 0))
        y = rng.uniform(1050, 1250)
        walker(rng.uniform(-40, 420), rng.uniform(640, 1120), y, rng.uniform(18, 34), rng.uniform(0, 80), f, U,
               act=rng.choice(['phone', None, 'chat', 'phone', 'bag']), pause=rng.uniform(0, 2.5), pact=rng.choice(['phone', 'point', None]))

    # =============== DINOSAUR HALL (bottom left) ===============
    def dino(c):
        bx, by = 70, 1330
        box(c, bx, by, 440, 210, 18, hx('#cdbb9b'), hx('#a68a64'), 15700, 1.5)
        bc = hx('#f3ead3')
        c.save(); c.translate(bx + 230, by + 170)
        # spine and tail
        c.move_to(-200, -40); c.curve_to(-120, -110, 40, -120, 120, -110); c.curve_to(150, -105, 170, -120, 180, -140)
        c.set_source_rgb(*INKC); c.set_line_width(6); c.stroke_preserve(); c.set_source_rgb(*bc); c.set_line_width(4); c.stroke()
        # ribs
        for q in range(9):
            rx = -60 + q * 18
            c.move_to(rx, -114 + abs(q - 4) * 1.5); c.curve_to(rx - 6, -90, rx - 4, -72, rx + 4, -66)
        c.set_source_rgb(*INKC); c.set_line_width(4); c.stroke_preserve()
        c.set_source_rgb(*bc); c.set_line_width(2.4); c.stroke()
        # legs
        for lx in (-30, 70):
            c.move_to(lx, -100); c.line_to(lx - 14, -50); c.line_to(lx + 4, -6); c.line_to(lx + 22, -4)
            c.set_source_rgb(*INKC); c.set_line_width(7); c.stroke_preserve(); c.set_source_rgb(*bc); c.set_line_width(5); c.stroke()
        # skull
        c.save(); c.translate(185, -150)
        c.move_to(-14, 6); c.curve_to(-10, -18, 30, -22, 46, -6); c.line_to(44, 10); c.line_to(-4, 14); c.close_path()
        c.set_source_rgb(*bc); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.8); c.stroke()
        c.arc(10, -4, 4, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        for q in range(6):
            c.move_to(6 + q * 6, 9); c.line_to(8 + q * 6, 15)
        c.set_line_width(1.4); c.stroke()
        c.restore()
        # little arms
        c.move_to(120, -100); c.line_to(132, -82); c.line_to(140, -84); c.set_source_rgb(*INKC); c.set_line_width(4); c.stroke()
        c.restore()
        # the loose bone on the floor by the tail (until Bandit nicks it)
        if t < DT + 0.2:
            bone(c, GRAB[0] + 14, GRAB[1] - 6, 1.0, 0.3)
        sign(c, bx + 10, by - 2, 140, 18, "DINOSAUR HALL", hx('#2d6a4f'), sd=15702, size=9, posts=False)
        sign(c, bx + 300, by + 200, 120, 18, "DO NOT TOUCH", hx('#e63946'), sd=15710, size=8, posts=False)
    add(1520, dino)
    # rope barrier
    def rope(c):
        for k in range(8):
            px = 60 + k * 64
            c.rectangle(px - 2, 1610 - 18, 4, 18); c.set_source_rgb(*hx('#c9a227')); c.fill()
            if k < 7:
                c.move_to(px, 1596); c.curve_to(px + 20, 1606, px + 44, 1606, px + 64, 1596)
                c.set_source_rgb(*hx('#a4161a')); c.set_line_width(2.4); c.stroke()
    add(1610, rope)
    # the school trip: a guide with a flag and a crocodile of kids
    gdf = dict(P(kid=False), shirt=hx('#2a9d8f'), lanyard=True)
    add(1640, lambda c: person(c, 260, 1640, U, gdf, t, sid=15720, act='flag', view='front'))
    for k in range(12):
        f = dict(P(kid=True), shirt=hx('#ffd166') if k % 3 else hx('#f77f00'))
        x = 120 + (k % 6) * 46 + rng.uniform(-5, 5); y = 1672 + (k // 6) * 26
        stander(x, y, f, ['point', None, 'cheer', 'point', 'scratch'], view='back')
    for k in range(7):
        f = P(kid=(k % 3 == 1))
        stander(40 + k * 62 + rng.uniform(-8, 8), 1300 + (k % 2) * 8, f, ['point', 'photo', None, 'chat'], view='front')
    for k in range(5):
        f = P(kid=False)
        walker(20, 470, 1255 + k * 6, rng.uniform(18, 28), rng.uniform(0, 30), f, U, act=None, pause=2.0, pact='point')

    # =============== GIFT SHOP + CAFE (bottom right) ===============
    def kiosk(c, x, y, w, nm, col, sd):
        box(c, x - w / 2, y - 26, w, 28, 40, hx('#fdf0d5'), hx(col), sd, 1.4)
        for q in range(int(w / 16)):
            c.rectangle(x - w / 2 - 4 + q * 16, y - 90, 16, 12); c.set_source_rgb(*(hx(col) if q % 2 else hx('#ffffff'))); c.fill()
        sign(c, x - 55, y - 116, 110, 22, nm, hx(col), fg=hx('#ffffff'), sd=sd + 1, size=11, posts=False)
        for q in range(4):
            c.arc(x - w / 2 + 20 + q * (w - 40) / 3, y - 34, 5, 0, 6.3)
            c.set_source_rgb(*hx(['#e63946', '#4cc9f0', '#ffd166', '#90be6d'][q])); c.fill()
    for k, (x, y, w, nm, col) in enumerate(((880, 1370, 170, "GIFT SHOP", '#7b2cbf'), (880, 1600, 170, "CAFE", '#6f4518'))):
        sf = dict(P(kid=False), shirt=hx(col)); pid[0] += 1; s = pid[0]
        add(y - 30, lambda c, x=x, y=y, sf=sf, s=s: person(c, x, y - 30, U, sf, t, sid=s, view='front', act='serve'))
        add(y, lambda c, x=x, y=y, w=w, nm=nm, col=col, k=k: kiosk(c, x, y, w, nm, col, 15800 + k * 10))
        for q in range(5):
            f = P(kid=(q == 3)); pid[0] += 1; s = pid[0]
            qx = x - 56 + q * 28; qy = y + 34 + (q % 2) * 10
            add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back',
                                                               act=['bag', None, 'phone', 'coffee', 'chat'][q]))
    # cafe tables
    for k, (tx, ty) in enumerate(((700, 1700), (820, 1720), (940, 1700), (1030, 1740))):
        def table(c, tx=tx, ty=ty, k=k):
            c.arc(tx, ty - 14, 13, 0, 6.3); ink(c, hx('#f8f9fa'), 1.3)
        add(ty - 6, table)
        for side in (-1, 1):
            f = P(kid=(k + side) % 5 == 0); pid[0] += 1; s = pid[0]; at = routine(s, ['coffee', 'eat', 'chat', 'phone', 'drink'])
            add(ty + (8 if side > 0 else -20), lambda c, tx=tx, ty=ty, side=side, f=f, s=s, at=at:
                person(c, tx + side * 22, ty + (8 if side > 0 else -20), U, f, t, sid=s, pose='sit', act=at(t),
                       view=('side'), facing=-side))

    # =============== MIDDLE CROSSING + BENCHES ===============
    for i in range(30):
        f = P(kid=(i % 6 == 0))
        y = rng.uniform(1270, 1580)
        x0 = rng.uniform(540, 620)
        walker(x0, x0 + rng.uniform(-40, 40), y, rng.uniform(20, 34), rng.uniform(0, 70), f, U,
               act=rng.choice([None, 'phone', 'bag', 'chat']), y1=rng.uniform(1600, 1790), pause=rng.uniform(0.5, 2.0))
    for i in range(16):
        f = P(kid=(i % 5 == 2))
        walker(rng.uniform(-60, 200), rng.uniform(560, 760), rng.uniform(1730, 1790), rng.uniform(22, 40), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']))
    for k, bx in enumerate((690, 860)):
        add(1206, lambda c, bx=bx, k=k: box(c, bx - 48, 1200, 96, 12, 14, hx('#5a3825'), hx('#3d2817'), 15900 + k, 1.2))
        for q in range(3):
            f = P(kid=(q == 1 and k)); pid[0] += 1; s = pid[0]; at = routine(s, ['phone', 'book', 'chat', None, 'sleep', 'text'])
            add(1200, lambda c, bx=bx, q=q, f=f, s=s, at=at: person(c, bx - 30 + q * 30, 1200, U, f, t, sid=s, pose='sit', act=at(t)))

    # =============== BOTTOM: tickets, cleaner, Pip ===============
    def desk(c):
        for k, x in enumerate((90, 230, 850, 990)):
            box(c, x - 50, 1846, 100, 22, 40, hx('#f1efe9'), hx('#14213d'), 16000 + k, 1.4)
        sign(c, 440, 1852, 200, 30, "WAY OUT", hx('#ffd60a'), fg=hx('#14213d'), sd=16050, size=16, posts=False)
    add(1820, desk)
    for k, x in enumerate((90, 230, 850, 990)):
        sf = dict(P(kid=False), shirt=hx('#14213d'), lanyard=True); pid[0] += 1; s = pid[0]
        add(1838, lambda c, x=x, sf=sf, s=s: person(c, x, 1838, U, sf, t, sid=s, view='back', act='type'))
        for q in range(2):
            f = P(kid=(q == 1 and k % 2)); pid[0] += 1; s = pid[0]
            add(1810 - q * 26, lambda c, x=x, q=q, f=f, s=s, k=k: person(c, x + 6 * q, 1810 - q * 26, U, f, t, sid=s, view='back',
                                                                        act=(['passport', 'point', 'phone', 'bag'][k] if q == 0 else 'phone')))
    cl = staff(rng, 'cleaner')
    def cleaner(c):
        x = 650 + 26 * math.sin(t * 0.7)
        c.save(); c.set_source_rgba(0.6, 0.8, 1, 0.35); c.scale(1, 0.4); c.arc(660, 1712 / 0.4, 46, 0, 6.3); c.fill(); c.restore()
        person(c, x, 1704, U, cl, t, sid=16100, act='mop', view='side', facing=(1 if math.cos(t * 0.7) > 0 else -1))
    add(1704, cleaner)
    add(1722, lambda c: wet_sign(c, 720, 1722, 16110))
    PIP = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
    def pip(c):
        x = 780 + 8 * math.sin(t * 0.4)
        if alarm:
            person(c, x, 1790, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1790, U, PIP, t, sid=13100, act='coffee')
    add(1790, pip)

    # =============== BANDIT ===============
    BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC)
    def plat_edge(c):   # Bandit peeks out from under the dinosaur platform's corner
        pass
    def bandit(c):
        (x, y), st, fc = bandit_state(t)
        has = t >= DT + 0.3
        if st == 'peek':
            c.save(); c.translate(x, y); c.scale(-0.9, 0.9)
            shadow_ell(c, 0, 2, 10, 3)
            shape(c, ell_pts(0, -6, 7, 6, 10), hx('#9aa0a6'), 10400, 0.1, 1.4)
            shape(c, ell_pts(5, -4, 3.5, 2.6, 8), hx('#9aa0a6'), 10401, 0.1, 1.1)
            c.rectangle(-5, -9, 11, 3.2); c.set_source_rgb(*INKC); c.fill()
            look = 1.2 * math.sin(t * 1.3)
            c.arc(1.5 + look, -7.5, 0.9, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
            shape(c, ell_pts(-6, -8, 2.2, 4, 6), INKC, 10402, 0.1, 1)
            c.restore()
            if has:
                bone(c, x - 9, y - 3, 0.8, 0.1)
        else:
            moving = st in ('sneak', 'run') and t < CFG['tmax']
            dog_top(c, x, y + (2 * math.sin(t * 30) if st == 'dig' else 0), 0.85, dict(BAN, wallet=False), t, facing=fc, sid=10410,
                    walk=(t * (16 if st == 'run' else (20 if st == 'dig' else 7))) if (moving or st == 'dig') else 0.0)
            if has:
                bone(c, x + fc * 19, y - 14, 0.8, 0.2 * fc)
    items.append((lambda tt: bandit_state(tt)[0][1] + 0.5, len(items), bandit))
    # a grey look-alike dog on a lead (no mask)
    ow = P(kid=False)
    def dogwalk(c):
        x = 300 + 160 * math.sin(t * 0.25); fc = 1 if math.cos(t * 0.25) > 0 else -1
        dog_top(c, x + fc * 26, 1236, 0.85, dict(coat=hx('#9aa0a6'), ear=hx('#6c757d')), t, facing=fc, sid=16200, walk=t * 8)
        person(c, x, 1236, U, ow, t, sid=16201, view='side', facing=fc, walk=t * 4.5, act='bag')
        c.move_to(x + fc * 8, 1236 - 30); c.line_to(x + fc * 40, 1236 - 14); c.set_source_rgb(*hx('#e63946')); c.set_line_width(1); c.stroke()
    add(1236, dogwalk)

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
