"""E17 (2 Jan 2027): the sunny piazza, a TRACKING puzzle.
A pickpocket in the yellow tour-group outfit joins a tour group of 8 identical yellow caps and shirts.
The group shuffles between formations (plan23.json, made by plan23.py so the thief never overlaps anyone)
while a red tour group runs through the middle. The crowd round the square: cafe terrace, benches,
ice-cream cart, living statue, balloon seller, painter, fountain, pigeons, walkers.
Three decoys in yellow sit or work round the edge for anyone who loses him.
People at U = 1.01; the episode shows it through a fixed camera at a closer zoom."""
import math, random, json
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS
from overhead2 import *
from rig import person, smooth
from pirate import pigeon
from zoo import tree

U = 1.01
PLAN = json.load(open('plan23.json'))
S0, S1 = PLAN['S0'], PLAN['S1']
RED = PLAN['RED']
CFG = {'skip': set(), 'only': None, 'reveal': 1e9, 'photo': 1e9}

YEL = hx('#ffd60a'); NAVYP = hx('#24324a')
def tour_member(i):
    r = random.Random(500 + i)
    skins = [hx('#e3a87e'), hx('#e3a87e'), hx('#f2c6a0'), hx('#e3a87e'), hx('#c58c5c'), hx('#f2c6a0'), hx('#e3a87e'), hx('#c58c5c')]
    hairs = [hx('#2b1d14'), hx('#5a3825'), hx('#2b1d14'), hx('#1a1a1a'), hx('#2b1d14'), hx('#5a3825'), hx('#2b1d14'), hx('#1a1a1a')]
    st = ['short', 'short', 'bob', 'short', 'pony', 'short', 'short', 'bob']
    return dict(skin=skins[i], hair=hairs[i], hstyle=st[i], shirt=YEL, pants=NAVYP, hat='cap', hatc=YEL,
                kid=False, big=False, coat=False, pom=False)
MEMBERS = [tour_member(i) for i in range(8)]
THIEF = dict(MEMBERS[0], stubble=True)          # member 0 is the thief (stubble: the rewatch tell)
MEMBERS[0] = THIEF
GUIDE = dict(skin=hx('#8d5a3b'), hair=hx('#1a1a1a'), hstyle='short', shirt=hx('#2a9d8f'), pants=hx('#3d3d3d'),
             hat='none', hatc=hx('#2a9d8f'), kid=False, big=False, coat=False, jacket=hx('#1d7a70'), flagc='#ffd60a', glasses=True)
VICTIM = dict(skin=hx('#f6d2b4'), hair=hx('#3b2416'), hstyle='bun', shirt=hx('#ff70a6'), pants=hx('#6b7280'),
              hat='none', hatc=hx('#ff70a6'), kid=False, big=False, coat=False, bagc=hx('#7b2d26'))
REDM = [dict(skin=c, hair=h, hstyle=s, shirt=hx('#e63946'), pants=hx('#f4f1e8'), hat='cap', hatc=hx('#e63946'),
             kid=False, big=False, coat=False) for c, h, s in zip(
        [hx('#f6d2b4'), hx('#8d5a3b'), hx('#e3a87e'), hx('#f2c6a0'), hx('#6f4630'), hx('#f6d2b4'), hx('#c58c5c')],
        [hx('#d4a73a'), hx('#1a1a1a'), hx('#5a3825'), hx('#9e9e9e'), hx('#1a1a1a'), hx('#a33b1b'), hx('#2b1d14')],
        ['long', 'short', 'bob', 'bald', 'afro', 'pony', 'short'])]
REDM[0] = dict(REDM[0], shirt=hx('#1d3557'), hatc=hx('#1d3557'), flagc='#e63946')   # their guide leads with a red flag

# ---------------------------------------------------------------- tour-group motion
def _bez(a, b, bow, k):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
    cx, cy = mx - dy / L * bow, my + dx / L * bow
    return ((1 - k) ** 2 * a[0] + 2 * (1 - k) * k * cx + k * k * b[0], (1 - k) ** 2 * a[1] + 2 * (1 - k) * k * cy + k * k * b[1])

def _ease(k):
    return k * k * (3 - 2 * k)

def member_state(i, t):
    """(x, y, moving, vx, vy, speed)"""
    p = PLAN['start'][i]
    for m in PLAN['moves']:
        if t < m['t0']:
            return p[0], p[1], False, 0, 0, 0
        if t < m['t1']:
            d = m['t1'] - m['t0']; k = (t - m['t0']) / d
            a = _bez(m['from'][i], m['to'][i], m['bow'][i], _ease(k))
            b = _bez(m['from'][i], m['to'][i], m['bow'][i], _ease(min(1, k + 0.02)))
            vx, vy = (b[0] - a[0]) / (0.02 * d), (b[1] - a[1]) / (0.02 * d)
            if abs(vx) + abs(vy) < 8:
                return a[0], a[1], False, 0, 0, 0
            return a[0], a[1], True, vx, vy, math.hypot(vx, vy)
        p = m['to'][i]
    return p[0], p[1], False, 0, 0, 0

def member_pos(i, t):
    s = member_state(i, t); return s[0], s[1]

def thief_pos(t):
    return member_pos(0, t)

def member_dist(i, t):
    """distance walked so far (for the gait phase)"""
    dsum = 0.0
    for m in PLAN['moves']:
        if t <= m['t0']: break
        k1 = min(1.0, (t - m['t0']) / (m['t1'] - m['t0']))
        prev = m['from'][i]
        for s in range(1, 13):
            q = _bez(m['from'][i], m['to'][i], m['bow'][i], _ease(k1 * s / 12))
            dsum += math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q
    return dsum

def red_pos(t):
    out = []
    for i in range(RED['n']):
        x = RED['x0'] + (t - RED['t0']) * RED['speed'] - i * RED['gap']
        out.append((x, RED['y'] + (8 if i % 2 else -8)))
    return out

# guide: keyframes (t, x, y)
GK = [(0, 540, 905), (S0 + 0.2, 540, 905), (S0 + 1.6, 540, 1075), (S0 + 2.4, 540, 1075), (S0 + 3.6, 225, 1086),
      (S0 + 8.0, 225, 1086), (S0 + 9.0, 540, 1085), (S0 + 11.6, 540, 1085), (S0 + 12.8, 540, 1300), (99, 540, 1300)]
def guide_state(t):
    for (t0, x0, y0), (t1, x1, y1) in zip(GK, GK[1:]):
        if t < t1:
            k = smooth(max(0.0, (t - t0) / (t1 - t0)))
            mv = (x0, y0) != (x1, y1) and t0 <= t
            return x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, mv, x1 - x0, y1 - y0
    return GK[-1][1], GK[-1][2], False, 0, 0

# ---------------------------------------------------------------- ground
_BASE = {}
def base_surface():
    if 'g' in _BASE:
        return _BASE['g']
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#d9a47c')); c.fill()
    r = random.Random(7)
    for row, y in enumerate(range(380, 1900, 26)):
        off = (row % 2) * 26
        for x in range(-52 + off, W, 52):
            v = r.uniform(-0.04, 0.04)
            c.rectangle(x + 1.5, y + 1.5, 49, 23); c.set_source_rgb(0.86 + v, 0.66 + v, 0.5 + v); c.fill()
    # the pale stone circle in the middle (the tour's stage) with a compass-rose inlay
    cx, cy = 540, 1085
    c.save(); c.translate(cx, cy); c.scale(1, 0.78)
    c.arc(0, 0, 330, 0, 6.3); c.set_source_rgb(*hx('#f3e9d7')); c.fill()
    c.arc(0, 0, 330, 0, 6.3); c.set_source_rgb(*hx('#b98560')); c.set_line_width(7); c.stroke()
    for rr in (300, 120):
        c.arc(0, 0, rr, 0, 6.3); c.set_source_rgba(*hx('#d8c3a5'), 0.9); c.set_line_width(4); c.stroke()
    for q in range(8):
        a = q * math.pi / 4; L = 110 if q % 2 else 180
        c.move_to(math.cos(a) * L, math.sin(a) * L); c.line_to(math.cos(a + 0.35) * 30, math.sin(a + 0.35) * 30)
        c.line_to(math.cos(a - 0.35) * 30, math.sin(a - 0.35) * 30); c.close_path()
        c.set_source_rgba(*(hx('#e9c9a0') if q % 2 else hx('#e6b98a')), 0.9); c.fill()
    c.restore()
    # flower beds down both sides
    for x0 in (140, 900):
        c.rectangle(x0, 760, 44, 560); c.set_source_rgb(*hx('#6a994e')); c.fill()
        c.rectangle(x0, 760, 44, 560); c.set_source_rgb(*hx('#8a5a3b')); c.set_line_width(5); c.stroke()
        for q in range(70):
            c.arc(x0 + r.uniform(6, 38), r.uniform(770, 1310), r.uniform(3, 5.5), 0, 6.3)
            c.set_source_rgb(*r.choice([hx('#ff4d6d'), hx('#ffffff'), hx('#ff9f1c'), hx('#c77dff')])); c.fill()
    # cafe terrace boards
    c.rectangle(150, 520, 780, 190); c.set_source_rgb(*hx('#c98e62')); c.fill()
    for x in range(150, 930, 30):
        c.move_to(x, 520); c.line_to(x, 710); c.set_source_rgba(*hx('#a46d44'), 0.6); c.set_line_width(2); c.stroke()
    s.flush(); _BASE['g'] = s
    return s

def fountain(c, x, y, t):
    c.save(); c.translate(x, y); c.scale(1, 0.62)
    c.arc(0, 0, 96, 0, 6.3); c.set_source_rgb(*hx('#e9dcc9')); c.fill_preserve()
    c.set_source_rgb(*INKC); c.set_line_width(2.5); c.stroke()
    c.arc(0, 0, 80, 0, 6.3); c.set_source_rgb(*hx('#48cae4')); c.fill()
    for q in range(5):
        rr = (t * 30 + q * 16) % 80
        c.arc(0, 0, rr, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.5 * (1 - rr / 80)); c.set_line_width(2); c.stroke()
    c.restore()
    c.save(); c.translate(x, y - 20)
    c.arc(0, 0, 16, 0, 6.3); c.set_source_rgb(*hx('#e9dcc9')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
    for q in range(8):
        a = q * 0.785 + t * 0.5; h = 18 + 4 * math.sin(t * 6 + q)
        c.move_to(0, -4); c.curve_to(math.cos(a) * 14, -h, math.cos(a) * 24, -h * 0.5, math.cos(a) * 30, 6)
        c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(2); c.stroke()
    c.restore()

def table(c, x, y, sd):
    c.save(); c.translate(x, y)
    c.arc(0, -14, 17, 0, 6.3); c.set_source_rgb(*hx('#fefae0')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.8); c.stroke()
    c.arc(-5, -17, 3.5, 0, 6.3); c.set_source_rgb(*hx('#8a5a3b')); c.fill()
    c.arc(6, -12, 3.5, 0, 6.3); c.set_source_rgb(*hx('#e76f51')); c.fill()
    c.restore()

def bench(c, x, y, w, sd):
    box(c, x - w / 2, y - 6, w, 12, 12, hx('#a0522d'), hx('#6b3a1f'), sd, 1.6)

def cart(c, x, y, sd, col, t):
    box(c, x - 40, y - 24, 80, 36, 30, hx('#fefae0'), hx(col), sd, 1.8)
    for q in range(4):
        c.arc(x - 24 + q * 16, y - 50, 6.5, 0, 6.3)
        c.set_source_rgb(*[hx('#ffafcc'), hx('#fefae0'), hx('#a98467'), hx('#90e0ef')][q]); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(1); c.stroke()
    for wx in (x - 30, x + 30):
        c.arc(wx, y + 12, 7, 0, 6.3); c.set_source_rgb(*INKC); c.fill()

def balloons(c, x, y, t):
    for q, col in enumerate(('#ff4d6d', '#4cc9f0', '#ffd60a', '#80ed99', '#c77dff', '#ff9f1c')):
        bx = x + (q - 2.5) * 12 + 3 * math.sin(t * 1.5 + q); by = y - 110 - (q % 2) * 16 + 3 * math.cos(t * 1.2 + q)
        c.move_to(x + 8, y - 48); c.line_to(bx, by + 10); c.set_source_rgba(*INKC, 0.6); c.set_line_width(0.8); c.stroke()
        c.save(); c.translate(bx, by); c.scale(1, 1.2); c.arc(0, 0, 9, 0, 6.3); c.restore()
        c.set_source_rgb(*hx(col)); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.1); c.stroke()

def easel(c, x, y):
    c.move_to(x - 12, y); c.line_to(x, y - 50); c.line_to(x + 12, y); c.set_source_rgb(*hx('#6b3a1f')); c.set_line_width(2.4); c.stroke()
    c.rectangle(x - 17, y - 62, 34, 28); c.set_source_rgb(*hx('#fefae0')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke()
    c.arc(x - 5, y - 50, 6, 0, 6.3); c.set_source_rgb(*hx('#48cae4')); c.fill()
    c.rectangle(x - 14, y - 44, 28, 7); c.set_source_rgb(*hx('#6a994e')); c.fill()

# ---------------------------------------------------------------- scene
def scene_square(ctx, t=0.0, seed=17):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    def P(**k):
        while True:
            f = rand_person(rng, **k)
            # nobody else wears the tour's yellow cap + yellow shirt (the decoys below are placed on purpose)
            if f['shirt'] == YEL or f.get('hatc') == YEL:
                f['shirt'] = hx('#577590'); f['hatc'] = hx('#264653')
            f['bagc'] = rng.choice(CLOTH)
            return f
    items = []
    def add(y, fn, name=None):
        if name in CFG['skip']: return
        if CFG['only'] is not None and name not in ('ground', CFG['only']): return
        items.append((y, len(items), fn))
    pid = [0]
    def walker(x0, x1, y, speed, off, f, act=None, pause=0.0, y1=None, pact=None):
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
        x, yy, fc, dist, moving, vy = pos(t)
        a_ = act if moving or pact is None else pact
        def fn(c):
            if vert:
                person(c, x, yy, U, f, t, sid=s, view=('front' if vy > 0 else 'back'), walk=(dist / (16.0 * U) + s) if moving else None, act=a_)
            else:
                person(c, x, yy, U, f, t, sid=s, view='side', facing=fc, walk=(dist / (16.0 * U) + s) if moving else None, act=a_)
        add(yy, fn)
    def flow(x0, x1, y, speed, off, f, act=None):
        pid[0] += 1; s = pid[0]
        d = abs(x1 - x0); per = d / speed
        q = (t + off) % per; x = x0 + (x1 - x0) * q / per
        add(y, lambda c: person(c, x, y, U, f, t, sid=s, view='side', facing=(1 if x1 > x0 else -1), walk=q * speed / (16.0 * U) + s, act=act))
    def routine(sid_, acts_):
        r = random.Random(sid_ * 7 + 3)
        acts = [r.choice(acts_) for _ in range(4)]
        durs = [r.uniform(2.5, 5.5) for _ in range(4)]
        per = sum(durs); off = r.uniform(0, per)
        u = (t + off) % per
        for a_, d_ in zip(acts, durs):
            if u < d_: return a_
            u -= d_
        return acts[0]
    def stander(x, y, f, acts, view=None, facing=1, pose='stand', name=None):
        pid[0] += 1; s = pid[0]; a_ = routine(s, acts)
        v = view or ('back' if s % 3 else 'front')
        add(y, lambda c: person(c, x, y, U, f, t, sid=s, act=a_, view=v, facing=facing, pose=pose), name)

    add(-10, lambda c: (c.set_source_surface(base_surface(), 0, 0), c.paint()), 'ground')

    # ---- cafe terrace (top): tables with people sitting round them, a waiter weaving between
    for k, (tx, ty) in enumerate([(230, 600), (360, 640), (490, 595), (620, 645), (750, 600), (870, 650), (300, 690), (690, 700)]):
        add(ty - 1, lambda c, tx=tx, ty=ty, k=k: table(c, tx, ty, 300 + k))
        for side_ in (-1, 1):
            f = P(kid=False)
            if k == 4 and side_ == 1:
                f = dict(f, shirt=YEL, hat='bucket', hatc=YEL)          # decoy 1: yellow top + yellow sunhat
            stander(tx + side_ * 26, ty + 4, f, ['cup', 'drink', 'chat', 'phone', None, 'eat'], view='side', facing=-side_, pose='sit')
    walker(210, 880, 728, 70, 0.0, dict(P(kid=False), shirt=hx('#f8f9fa'), pants=INKC), act='tray')
    # ---- top lane walkers (between the terrace and the stage)
    for k in range(9):
        y = 770 + (k % 3) * 22
        flow(120, 960, y, rng.uniform(45, 70), rng.uniform(0, 30), P(), act=rng.choice([None, None, 'phone', 'bag', 'cup']))
        flow(960, 120, y + 11, rng.uniform(45, 70), rng.uniform(0, 30), P(), act=rng.choice([None, None, 'phone', 'bag']))
    # ---- left side: benches by the flower bed, a balloon seller
    for k, by in enumerate((880, 1010, 1140, 1270)):
        add(by, lambda c, by=by, k=k: bench(c, 222, by, 56, 400 + k))
        for dx in (-14, 14):
            f = P(kid=False)
            if k == 2 and dx == 14:
                f = dict(f, shirt=YEL, hat='cap', hatc=YEL, pants=NAVYP)    # decoy 2: same cap and shirt, sitting on a bench
            stander(222 + dx, by + 2, f, ['paper', 'phone', 'chat', None, 'icecream', 'book'], view='front', pose='sit')
    add(1335, lambda c: balloons(c, 265, 1335, t))
    stander(265, 1335, P(kid=False), ['wave', None], view='front')
    # ---- right side: ice-cream cart with a queue, a living statue, pigeons
    add(880, lambda c: cart(c, 860, 880, 500, '#f28482', t))
    stander(860, 850, dict(P(kid=False), shirt=hx('#ffffff'), hat='cap', hatc=hx('#f28482')), ['serve', 'point', None], view='front')
    for k in range(4):
        stander(850 - 6 * k, 940 + k * 34, P(), ['phone', None, 'point', 'icecream'], view='back')
    gold = dict(P(kid=False), skin=hx('#d4a73a'), hair=hx('#d4a73a'), shirt=hx('#d4a73a'), pants=hx('#b08930'), hat='top', hatc=hx('#d4a73a'))
    add(1120, lambda c: box(c, 838, 1106, 44, 20, 14, hx('#e9dcc9'), hx('#b0a08a'), 510, 1.4))
    add(1121, lambda c: person(c, 860, 1106, U, gold, 0.0, sid=90, view='front', act='point'))
    for k in range(3):
        stander(800 + k * 40, 1180 + (k % 2) * 20, P(), ['photo', 'point', 'cheer', None], view='back')
    for k in range(7):
        px, py = 330 + k * 31 + 6 * math.sin(k * 2), 1420 + (k % 3) * 12
        add(py, lambda c, px=px, py=py, k=k: pigeon(c, px, py, 1.0, t, sd=k, facing=(1 if k % 2 else -1)))
    # ---- the victim: patting her empty handbag, then calling for help from beside the stage
    vx, vy = (785, 930) if t < S0 + 1.0 else (790 + min(1, (t - S0 - 1.0) / 2.0) * 20, 930 - min(1, (t - S0 - 1.0) / 2.0) * 60)
    add(vy, lambda c: person(c, vx, vy, U, VICTIM, t, sid=91, view='front', act=('shrug' if t < S0 + 1.0 else 'phone')), 'victim')
    # ---- bottom: walkers, the painter, the fountain, a street sweeper in yellow (decoy 3)
    for k in range(10):
        y = 1385 + (k % 4) * 26
        flow(110, 970, y, rng.uniform(45, 75), rng.uniform(0, 30), P(), act=rng.choice([None, None, 'phone', 'bag', 'icecream']))
        flow(970, 110, y + 13, rng.uniform(45, 75), rng.uniform(0, 30), P(), act=rng.choice([None, None, 'phone', 'bag']))
    walker(330, 700, 1500, 22, 3.0, dict(P(kid=False), shirt=YEL, hat='cap', hatc=YEL, pants=hx('#3d3d3d')), act='mop')
    add(1600, lambda c: easel(c, 285, 1600))
    stander(255, 1605, dict(P(kid=False), hat='flat', hatc=hx('#e63946')), ['point', 'paint', None], view='side', facing=1)
    stander(330, 1640, P(), ['photo', 'point', None], view='back')
    add(1545, lambda c: fountain(c, 730, 1600, t))
    for k in range(6):
        a = math.pi * (0.15 + 0.14 * k)
        stander(730 + math.cos(a) * 100, 1600 - math.sin(a) * 60 + 66, P(), ['phone', 'icecream', 'chat', None, 'paper'], view='front', pose='sit')
    for k in range(6):
        walker(150 + k * 130, 150 + k * 130 + 60, 1700, 35, k * 1.7, P(), act=rng.choice([None, 'phone', 'bag']))
    for (tx_, ty_, r_) in ((150, 1500, 60), (935, 1480, 58), (150, 700, 52), (940, 720, 50)):
        add(ty_ + 40, lambda c, tx_=tx_, ty_=ty_, r_=r_: tree(c, tx_, ty_, r_, 600 + int(tx_)))

    # ---- the red tour group running through the middle
    for i, (x, y) in enumerate(red_pos(t)):
        if -40 < x < 1120:
            run = RED['speed'] > 120
            d_ = (t - RED['t0']) * RED['speed']
            add(y, lambda c, x=x, y=y, i=i, d_=d_: person(c, x, y, U, REDM[i], t, sid=700 + i, view='side', facing=1,
                                                         pose=('run' if run else 'stand'), walk=d_ / (16.0 * U) * 0.8 + i,
                                                         stride=1.5, act=('flag' if i == 0 else None)), 'red%d' % i)
    # ---- the guide
    gx, gy, gmv, gdx, gdy = guide_state(t)
    def gfn(c):
        if gmv:
            v = 'side' if abs(gdx) > abs(gdy) else ('front' if gdy > 0 else 'back')
            person(c, gx, gy, U, GUIDE, t, sid=800, view=v, facing=(1 if gdx >= 0 else -1), walk=t * 5.0, act='flag')
        else:
            photo = t >= CFG['photo']
            person(c, gx, gy, U, GUIDE, t, sid=800, view=('back' if photo else 'front'), act=('photo' if photo else 'flag'))
    add(gy, gfn, 'guide')
    # ---- the tour group (member 0 = the thief)
    for i in range(8):
        x, y, mv, vx_, vy_, sp = member_state(i, t)
        def mfn(c, i=i, x=x, y=y, mv=mv, vx_=vx_, vy_=vy_, sp=sp):
            f = MEMBERS[i]
            if mv:
                run = sp > 150
                v = 'side' if abs(vx_) > abs(vy_) * 0.8 else ('front' if vy_ > 0 else 'back')
                person(c, x, y, U, f, t, sid=900 + i, view=v, facing=(1 if vx_ >= 0 else -1), pose=('run' if run else 'stand'),
                       walk=member_dist(i, t) / (16.0 * U) * (0.75 if run else 1.0) + i, stride=(1.5 if run else 1.0))
            else:
                if i == 0:
                    if t < 1.9: a_ = 'stash'
                    elif t >= CFG['reveal']: a_ = 'wallet'
                    else: a_ = None
                else:
                    a_ = ['photo', None, 'point', None, 'phone', None, 'point', 'photo'][i] if t < S0 or t > S1 else None
                    if t >= CFG['photo']: a_ = 'cheer' if i % 3 == 0 else None
                person(c, x, y, U, f, t, sid=900 + i, view='front', act=a_)
        add(y, mfn, 'thief' if i == 0 else 'm%d' % i)

    items.sort(key=lambda it: (it[0], it[1]))
    for _, _, fn in items:
        fn(ctx)
