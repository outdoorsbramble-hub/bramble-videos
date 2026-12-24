"""S2E1: the City Zoo. Fixed full-frame camera (U = 1.01), everyone busy.
Little Barney waits in the penguin-show queue among striped kids, First Mate Marge feeds the giraffes from the platform,
Captain Redbeard sidles along the gorilla glass eating a banana, and Squawk swoops from his tree to pluck the gold
doubloon out of the penguin pool in round 3."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign
from mall import COLS
import pirate
from pirate import parrot, pigeon, gorilla, giraffe, elephant, penguin, flamingo, doubloon
from crew2 import REDBEARD, MARGE, BARNEY, PIP

CFG = {"dog_theft": 36.8, "theft": 40.3, "tmax": 1e9}

U = 1.01
GOR_WALL = 566                 # foot of the gorilla glass
GIR_FENCE = 596                # giraffe paddock fence
DECK = (600, 610, 230, 56)     # giraffe feeding platform: x, y, w, d (raised)
POOL = (640, 770, 420, 250)    # penguin pool: x, y, w, h
COIN = (905, 930)              # the doubloon glinting on the pool floor
QUEUE_Y = 1122
TREE = (470, 790)              # Squawk's tree on the main path

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

# ---------------------------------------------------------------- crooks
RB_STOPS = [70, 210, 350, 470]
RB_Y = 612
def redbeard_state(t):
    """Redbeard sidles along the gorilla glass, stopping to face the crowd and eat his banana.
    Returns x, y, mode ('walk' / 'eat'), facing."""
    tc = min(t, CFG['tmax'])
    seq = [0, 1, 2, 3, 2, 1]
    per = len(seq) * (3.6 + 2.4)
    u = (tc + 5.0) % per
    for k in range(len(seq)):
        a, b = RB_STOPS[seq[k]], RB_STOPS[seq[(k + 1) % len(seq)]]
        if u < 3.6:
            return a, RB_Y, 'eat', 1
        u -= 3.6
        if u < 2.4:
            kk = smooth(u / 2.4)
            return a + (b - a) * kk, RB_Y, 'walk', (1 if b > a else -1)
        u -= 2.4
    return RB_STOPS[0], RB_Y, 'eat', 1

def redbeard_pos(t):
    x, y, _, _ = redbeard_state(t); return x, y

MG_STOPS = [622, 700, 790]
MG_Y = DECK[1] + 40
def marge_state(t):
    """Marge on the giraffe-feeding platform, moving between spots and holding lettuce up to the giraffes."""
    tc = min(t, CFG['tmax'])
    seq = [0, 2, 1]
    per = len(seq) * (3.4 + 1.8)
    u = (tc + 1.5) % per
    for k in range(len(seq)):
        a, b = MG_STOPS[seq[k]], MG_STOPS[seq[(k + 1) % len(seq)]]
        if u < 3.4:
            return a, MG_Y, 'feed', 1
        u -= 3.4
        if u < 1.8:
            kk = smooth(u / 1.8)
            return a + (b - a) * kk, MG_Y, 'walk', (1 if b > a else -1)
        u -= 1.8
    return MG_STOPS[0], MG_Y, 'feed', 1

def marge_pos(t):
    x, y, _, _ = marge_state(t); return x, y

Q_X0, Q_DX, Q_N, Q_POS = 600, 34, 13, 6     # queue head x, spacing, length, Barney's place in it
def queue_shift(t):
    """The whole queue shuffles one place forward every 5 s (and loops back so it never runs out)."""
    tc = min(t, CFG['tmax'])
    n = math.floor(tc / 5.0); u = tc - n * 5.0
    k = smooth(clamp((u - 3.8) / 1.2))
    return ((n % 3) + k) * Q_DX, (u > 3.8 and u < 5.0)

def barney_state(t):
    """Barney in the penguin-show queue: peering through his toy telescope, hat slipping over his eyes."""
    tc = min(t, CFG['tmax'])
    sh, moving = queue_shift(tc)
    x = Q_X0 + Q_POS * Q_DX + 3 * Q_DX - sh
    u = (tc + 2.0) % 6.0
    act = 'telescope' if u < 3.6 else ('scratch' if u < 4.4 else None)
    slip = 0.85 if 3.6 <= u < 4.4 else 0.45
    return x, QUEUE_Y, act, slip, moving

def barney_pos(t):
    x, y, _, _, _ = barney_state(t); return x, y

HIDE = (TREE[0] + 26, TREE[1] - 96)
GRAB = (COIN[0], COIN[1] - 6)
def squawk_state(tt):
    """Squawk sits in his tree; in round 3 he swoops down to the penguin pool, grabs the doubloon and flies back."""
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    fly = 1.7
    if tc < TH - fly:
        return HIDE, 'perch', 1, 0.0
    if tc < TH:
        k = smooth((tc - (TH - fly)) / fly)
        x = HIDE[0] + (GRAB[0] - HIDE[0]) * k; y = HIDE[1] + (GRAB[1] - HIDE[1]) * k - 120 * math.sin(k * math.pi)
        return (x, y), 'fly', 1, k
    if tc < TH + 0.35:
        return GRAB, 'grab', 1, 1.0
    if tc < TH + 0.35 + fly:
        k = smooth((tc - TH - 0.35) / fly)
        x = GRAB[0] + (HIDE[0] - GRAB[0]) * k; y = GRAB[1] + (HIDE[1] - GRAB[1]) * k - 120 * math.sin(k * math.pi)
        return (x, y), 'fly', -1, k
    return HIDE, 'perch', -1, 0.0

def tree(c, x, y, r, sd, col=None):
    shadow_ell(c, x + 6, y + 2, r * 0.7, r * 0.22)
    c.move_to(x, y); c.line_to(x + 2, y - r * 1.4); c.set_source_rgb(*INKC); c.set_line_width(9); c.stroke()
    c.move_to(x, y); c.line_to(x + 2, y - r * 1.4); c.set_source_rgb(*hx('#7f5539')); c.set_line_width(6.5); c.stroke()
    g = col or hx('#52b788')
    for k, (dx, dy, rr) in enumerate(((-r * 0.45, -r * 1.55, r * 0.62), (r * 0.45, -r * 1.6, r * 0.6), (0, -r * 1.95, r * 0.66),
                                      (0, -r * 1.45, r * 0.55))):
        shape(c, ell_pts(x + dx, y + dy, rr, rr * 0.85, 14), tuple(q * (0.92 + 0.04 * k) for q in g), sd + k, 0.8, 1.6)

def fence(c, x0, x1, y, sd, col=None, h=16):
    col = col or hx('#8b5e34')
    c.rectangle(x0, y - h, x1 - x0, 3); c.rectangle(x0, y - h * 0.5, x1 - x0, 3); c.set_source_rgb(*col); c.fill()
    for x in range(int(x0), int(x1) + 1, 40):
        c.rectangle(x - 2, y - h - 3, 4, h + 3); c.set_source_rgb(*col); c.fill()
        c.rectangle(x - 2, y - h - 3, 4, h + 3); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()

def jeep(c, x, y, s, t, sd=0, facing=1):
    """Zebra-striped safari jeep, side view, wheels on y."""
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    shadow_ell(c, 0, 1, 52, 7)
    c.save()
    c.move_to(-50, -10); c.line_to(-50, -34); c.line_to(18, -34); c.line_to(30, -24); c.line_to(50, -22); c.line_to(52, -10); c.close_path()
    c.clip_preserve(); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
    c.set_source_rgb(*hx('#1b1b1f'))
    for k in range(-50, 55, 13):
        c.move_to(k, -36); c.curve_to(k + 4, -28, k - 3, -20, k + 3, -8); c.line_to(k + 8, -8); c.curve_to(k + 2, -20, k + 9, -28, k + 5, -36)
        c.close_path(); c.fill()
    c.restore()
    c.move_to(-50, -10); c.line_to(-50, -34); c.line_to(18, -34); c.line_to(30, -24); c.line_to(50, -22); c.line_to(52, -10); c.close_path()
    c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
    c.rectangle(-46, -58, 4, 24); c.rectangle(14, -58, 4, 24); c.set_source_rgb(*INKC); c.fill()
    c.rectangle(-52, -62, 74, 6); c.set_source_rgb(*hx('#e9c46a')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
    c.rectangle(20, -40, 9, 12); c.set_source_rgba(0.7, 0.9, 1, 0.8); c.fill()
    for wx in (-32, 32):
        spin = t * 12 if s < 0 else 0
        c.arc(wx, -6, 9, 0, 6.3); c.set_source_rgb(*hx('#1b1b1f')); c.fill()
        c.arc(wx, -6, 4, 0, 6.3); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    c.restore()

# ---------------------------------------------------------------- scene
def scene_zoo(ctx, t=0.0, seed=81):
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
                v = 'front' if vy > 0 else 'back'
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

    grabbed = t >= DT
    # =============== GROUND ===============
    def ground(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#a7c957')); c.fill()
        for k in range(160):
            r_ = random.Random(k)
            c.arc(r_.uniform(0, W), r_.uniform(0, H), r_.uniform(1, 2.5), 0, 6.3); c.set_source_rgba(0.25, 0.45, 0.2, 0.25); c.fill()
        # gorilla enclosure: grass, rocks, a log climbing frame
        c.rectangle(0, 0, 532, GOR_WALL); c.set_source_rgb(*hx('#6a994e')); c.fill()
        for (rx, ry, rr) in ((80, 420, 40), (420, 380, 34), (300, 470, 22)):
            shape(c, ell_pts(rx, ry, rr, rr * 0.6, 12), hx('#adb5bd'), 17000 + rx, 0.8, 1.6)
        for lx in (180, 270):
            c.move_to(lx, 520); c.line_to(lx, 360); c.set_source_rgb(*hx('#7f5539')); c.set_line_width(7); c.stroke()
        c.move_to(170, 380); c.line_to(280, 380); c.move_to(170, 440); c.line_to(280, 440); c.set_line_width(5); c.stroke()
        for k in range(5):
            c.move_to(186 + k * 20, 380); c.curve_to(186 + k * 20 + 4, 410, 186 + k * 20 - 4, 420, 186 + k * 20, 440)
        c.set_source_rgb(*hx('#ddb892')); c.set_line_width(2); c.stroke()
        # giraffe paddock: dry savanna
        c.rectangle(532, 0, W - 532, GIR_FENCE); c.set_source_rgb(*hx('#e9c46a')); c.fill()
        for k in range(40):
            r_ = random.Random(500 + k)
            x_, y_ = r_.uniform(540, W), r_.uniform(340, GIR_FENCE - 10)
            c.move_to(x_, y_); c.line_to(x_ + 3, y_ - 6); c.move_to(x_ + 4, y_); c.line_to(x_ + 6, y_ - 5)
        c.set_source_rgba(0.55, 0.45, 0.2, 0.5); c.set_line_width(1); c.stroke()
        # paths: a broad promenade across the middle and down to the gate
        c.set_source_rgb(*hx('#e9dcc0'))
        c.rectangle(0, GOR_WALL, W, 110); c.fill()
        c.move_to(0, 1080); c.curve_to(300, 1130, 700, 1090, W, 1140); c.line_to(W, 1180); c.curve_to(700, 1150, 300, 1200, 0, 1170)
        c.close_path(); c.fill()
        c.rectangle(420, 600, 180, H); c.fill()
        c.rectangle(0, 1470, W, 460); c.fill()
        for y in range(1490, H, 46):
            c.move_to(0, y); c.line_to(W, y)
        c.set_source_rgba(*INKC, 0.05); c.set_line_width(1); c.stroke()
        # elephant yard: mud and a pool
        c.rectangle(0, 690, 410, 370); c.set_source_rgb(*hx('#b08968')); c.fill()
        shape(c, ell_pts(120, 960, 90, 40, 16), hx('#48cae4'), 17100, 1.0, 1.6)
        # flamingo lagoon
        shape(c, ell_pts(200, 1330, 180, 80, 18), hx('#90e0ef'), 17110, 1.0, 1.6)
        c.save(); c.scale(1, 0.4)
        for k in range(5):
            c.arc(120 + k * 40, (1320 + (k % 2) * 20) / 0.4, 12 + (t * 8 + k * 7) % 20, 0, 6.3)
        c.restore(); c.set_source_rgba(1, 1, 1, 0.4); c.set_line_width(1); c.stroke()
    add(-10, ground)

    # =============== GORILLA ENCLOSURE (top left) ===============
    def gorillas(c):
        gorilla(c, 110 + 40 * math.sin(t * 0.3), 500, U * 1.3, t, mode='walk', sd=17200, facing=(1 if math.cos(t * 0.3) > 0 else -1))
        gorilla(c, 350, 540, U * 1.45, t, mode=('beat' if (t % 7) < 2.2 else 'sit'), sd=17210)
        gorilla(c, 470, 470, U * 1.2, t, mode='eat', sd=17220, facing=-1)
    add(540, gorillas)
    def glass(c):
        box(c, 0, GOR_WALL - 8, 532, 8, 12, hx('#dee2e6'), hx('#adb5bd'), 17230, 1.3)
        c.rectangle(0, GOR_WALL - 60, 532, 48); c.set_source_rgba(0.75, 0.9, 1, 0.25); c.fill()
        for k in range(8):
            c.move_to(30 + k * 66, GOR_WALL - 56); c.line_to(48 + k * 66, GOR_WALL - 20)
        c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(1.5); c.stroke()
        sign(c, 20, GOR_WALL + 4, 120, 18, "GORILLAS", hx('#2d6a4f'), sd=17240, size=9, posts=False)
    add(GOR_WALL, glass)
    # crowd at the glass: Redbeard look-alikes among them (red coats, red beards, dark hats)
    lk = 0
    for k in range(22):
        x = 26 + (k * 47) % 500 + rng.uniform(-8, 8)
        y = rng.uniform(592, 660)
        f = P(kid=(k % 6 == 4))
        if k in (2, 9, 15):
            f = dict(f, coat=True, shirt=hx('#c1121f'), kid=False, big=(k == 9))
        if k in (5, 12):
            f = dict(f, beard=True, hair=hx('#c1440e'), kid=False, hat=('flat' if k == 5 else 'none'), hatc=hx('#1b1b1f'))
        if k == 18:
            f = dict(f, coat=True, shirt=hx('#ae2012'), beard=True, hair=hx('#9c3b12'), hat='top', hatc=hx('#1b1b1f'), kid=False, big=True)
        stander(x, y, f, ['photo', 'point', None, 'phone', 'chat', 'banana', 'cheer'], view=('back' if k % 3 else 'front'))
    def redbeard(c):
        x, y, mode, fc = redbeard_state(t)
        moving = mode == 'walk' and t < CFG['tmax']
        if mode == 'walk':
            person(c, x, y, U, REDBEARD, t, sid=9970, view='side', facing=fc, walk=((t * 7.0) if moving else None), stride=0.8, act='banana')
        else:
            person(c, x, y, U, REDBEARD, t, sid=9970, view='front', act='banana')
    items.append((lambda tt: redbeard_pos(tt)[1], len(items), redbeard))

    # =============== GIRAFFE PADDOCK (top right) ===============
    def giraffes(c):
        mx, _, mode, _ = marge_state(t)
        giraffe(c, 720 + 10 * math.sin(t * 0.4), 552, U * 1.05, t, sd=17300, facing=-1, reach=0.9)
        giraffe(c, 960, 520, U * 0.95, t, sd=17310, facing=-1, reach=0.2)
        giraffe(c, 880 - 120 * ((t * 0.04) % 1.0), 470, U * 0.85, t, sd=17320, facing=-1, reach=0.0)
        tree(c, 1020, 430, 30, 17330, hx('#6a994e'))
    add(GIR_FENCE - 40, giraffes)
    add(GIR_FENCE, lambda c: fence(c, 532, W, GIR_FENCE, 17340))
    add(GOR_WALL + 2, lambda c: fence(c, 520, 545, GIR_FENCE, 17341))
    def deck(c):
        x, y, w, d = DECK
        box(c, x, y, w, d, 22, hx('#ddb892'), hx('#9c6644'), 17350, 1.4)
        for q in range(1, 8):
            c.move_to(x + q * w / 8, y - 22); c.line_to(x + q * w / 8, y + d - 22)
        c.set_source_rgba(*INKC, 0.2); c.set_line_width(1); c.stroke()
        sign(c, x + w - 120, y + d - 16, 118, 18, "GIRAFFE FEEDING", hx('#bc6c25'), sd=17351, size=8, posts=False)
    add(DECK[1], deck)
    # people on the deck holding lettuce up (Marge look-alikes: bandanas, teal stripes)
    for k, (x, y) in enumerate(((640, 628), (730, 626), (812, 640), (668, 660), (760, 662), (606, 650))):
        f = P(kid=(k == 4))
        if k == 0:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), kid=False)
        if k == 2:
            f = dict(f, hat='bandana', hatc=hx('#1d4ed8'), bspots=hx('#ffffff'), stripes=(hx('#f8f9fa'), hx('#2a9d8f')), shirt=hx('#2a9d8f'), kid=False)
        if k == 5:
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hoop=True, kid=False)
        stander(x, y - 22, f, ['lettuce', 'lettuce', 'photo', 'point', 'cheer'], view=('back' if k < 3 else 'front'))
    def marge(c):
        x, y, mode, fc = marge_state(t)
        moving = mode == 'walk' and t < CFG['tmax']
        if mode == 'walk':
            person(c, x, y - 22, U, MARGE, t, sid=9960, view='side', facing=fc, walk=((t * 7.0) if moving else None), stride=0.8)
        else:
            person(c, x, y - 22, U, MARGE, t, sid=9960, view='front', act='lettuce')
    items.append((lambda tt: marge_pos(tt)[1] - 21, len(items), marge))
    # keeper on the deck steps
    kp = dict(P(kid=False), shirt=hx('#606c38'), hat='bucket', hatc=hx('#dda15e'), pants=hx('#283618'))
    add(DECK[1] + DECK[3] + 6, lambda c: person(c, DECK[0] + DECK[2] + 22, DECK[1] + DECK[3] + 6, U, kp, t, sid=17360, act='point', view='front'))

    # =============== PROMENADE (top) ===============
    for k in range(18):
        f = P(kid=(k % 6 == 1))
        if k in (4, 13):
            f = dict(f, hat='bandana', hatc=hx(['#e63946', '#3a86ff'][k % 2]), kid=False)
        walker(rng.uniform(-40, 300), rng.uniform(700, 1120), rng.uniform(668, 700), rng.uniform(20, 34), rng.uniform(0, 70), f, U,
               act=rng.choice([None, 'phone', 'bag', 'icecream', 'chat']), pause=rng.uniform(1.0, 3.0), pact=rng.choice(['photo', 'point', None]))
    # ice-cream cart and balloon seller on the promenade
    def cart(c):
        x, y = 560, 690
        box(c, x - 34, y - 16, 68, 18, 26, hx('#ffafcc'), hx('#f8f9fa'), 17400, 1.4)
        for q in range(5):
            c.rectangle(x - 36 + q * 15, y - 74, 15, 10); c.set_source_rgb(*(hx('#ff70a6') if q % 2 else hx('#ffffff'))); c.fill()
        c.move_to(x - 30, y - 64); c.line_to(x - 30, y - 42); c.move_to(x + 30, y - 64); c.line_to(x + 30, y - 42)
        c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
        txt(c, "ICE CREAM", x, y - 30, 7, INKC)
    add(690, cart)
    ic = dict(P(kid=False), shirt=hx('#ff70a6'), hat='cap', hatc=hx('#ffffff'))
    add(676, lambda c: person(c, 560, 676, U, ic, t, sid=17401, view='front', act='serve'))
    bs = dict(P(kid=False), shirt=hx('#ffd166'), hat='bucket', hatc=hx('#e63946'))
    add(700, lambda c: person(c, 990, 700, U, bs, t, sid=17402, view='front', act='balloons'))
    for q in range(4):
        f = P(kid=(q % 2 == 0)); pid[0] += 1; s = pid[0]
        add(712 + q * 4, lambda c, q=q, f=f, s=s: person(c, 520 + q * 30, 712 + q * 4, U, f, t, sid=s, view='back',
                                                       act=['icecream', None, 'phone', 'point'][q]))

    # =============== ELEPHANT YARD (middle left) ===============
    def elephants(c):
        elephant(c, 300, 800, U * 1.3, t, sd=17520, facing=-1)
        elephant(c, 150 + 30 * math.sin(t * 0.25), 880, U * 2.3, t, sd=17500, facing=(1 if math.cos(t * 0.25) > 0 else -1))
        elephant(c, 270, 1000, U * 2.1, t, sd=17510, facing=-1, spray=((t % 8) < 3.0))
        tree(c, 50, 790, 26, 17530)
    add(900, elephants)
    add(1062, lambda c: fence(c, 0, 410, 1062, 17540, h=20))
    add(1062, lambda c: sign(c, 260, 1066, 130, 18, "ELEPHANTS", hx('#6d597a'), sd=17541, size=9, posts=False))
    for k in range(16):
        f = P(kid=(k % 4 == 1))
        if k in (3, 10):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d'))
        x = 20 + (k * 53) % 390 + rng.uniform(-6, 6); y = 1076 + (k % 3) * 18 + rng.uniform(-4, 4)
        stander(x, y, f, ['photo', 'point', None, 'cheer', 'phone', 'chat'], view='back')
    # Squawk's tree, with pigeons and a blue macaw for company
    def sqtree(c):
        tree(c, TREE[0], TREE[1], 44, 17600, hx('#40916c'))
        c.move_to(TREE[0] + 4, TREE[1] - 76); c.line_to(TREE[0] + 40, TREE[1] - 84); c.set_source_rgb(*hx('#7f5539')); c.set_line_width(3); c.stroke()
        parrot(c, TREE[0] - 34, TREE[1] - 70, U * 1.25, t, col=dict(body=hx('#3a86ff'), head=hx('#3a86ff'), wing=hx('#1d4ed8'), tip=hx('#ffd60a'),
                                                                  tail=hx('#1d4ed8')), sd=7)
        pigeon(c, TREE[0] - 8, TREE[1] - 120, U * 1.2, t, sd=17610)
    add(TREE[1], sqtree)
    for k, (px, py) in enumerate(((440, 900), (520, 960), (600, 1000), (380, 1130), (700, 1180), (980, 1200))):
        add(py, lambda c, px=px, py=py, k=k: pigeon(c, px + 6 * math.sin(t * 0.7 + k), py, U * 1.2, t, sd=17620 + k, facing=(-1 if k % 2 else 1)))

    # =============== PENGUIN POOL (middle right) ===============
    def pool(c):
        x, y, w, h = POOL
        box(c, x, y + 20, w, h - 20, 18, hx('#caf0f8'), hx('#adb5bd'), 17700, 1.5)
        c.save(); rrect_ = rect_pts(x + 12, y + 10 - 18, w - 24, h - 40, 10); wob_path(c, rrect_, 17701, 0.5); c.clip()
        g = cairo.LinearGradient(0, y, 0, y + h); g.add_color_stop_rgb(0, *hx('#48cae4')); g.add_color_stop_rgb(1, *hx('#0077b6'))
        c.rectangle(x, y - 20, w, h); c.set_source(g); c.fill()
        for k in range(6):
            yy = y + 20 + k * 34 + 4 * math.sin(t * 1.5 + k)
            c.move_to(x, yy); c.curve_to(x + w * 0.3, yy - 6, x + w * 0.6, yy + 6, x + w, yy)
        c.set_source_rgba(1, 1, 1, 0.22); c.set_line_width(2); c.stroke()
        if not grabbed:
            doubloon(c, COIN[0], COIN[1], 6.5, t, glow=0.6 + 0.4 * math.sin(t * 4))
        c.restore()
        # ice rocks
        for (rx, ry, rw) in ((x + 40, y + 40, 70), (x + 300, y + 150, 90)):
            box(c, rx, ry, rw, 30, 14, hx('#f8f9fa'), hx('#dee2e6'), 17710 + rx, 1.3)
        for k in range(5):
            sx = x + 60 + (k * 73 + t * 30 * (1 if k % 2 else -1)) % (w - 120)
            penguin(c, sx, y + 90 + (k * 37) % 120, U * 1.4, t, sd=17720 + k, facing=(1 if k % 2 else -1), mode='swim')
        for k in range(4):
            penguin(c, x + 50 + k * 14, y + 34 - 14, U * 1.3, t, sd=17730 + k, facing=(1 if k % 2 else -1), mode=('walk' if k == 1 else 'stand'))
        for k in range(5):
            penguin(c, x + 310 + k * 15 + (4 * math.sin(t * 2 + k) if k == 2 else 0), y + 144 - 14, U * 1.3, t, sd=17740 + k,
                    facing=(-1 if k % 2 else 1), mode=('walk' if k == 2 else 'stand'))
        sign(c, x + 8, y + h - 14, 150, 20, "PENGUIN POOL", hx('#0077b6'), sd=17750, size=10, posts=False)
        if TH - 0.2 < t < TH + 1.6:
            pop(c, "SPLASH!", GRAB[0], GRAB[1] - 40, hx('#0077b6'), 13)
    add(POOL[1] + POOL[3] - 30, pool)
    # keeper feeding the penguins with a bucket, shouting when the parrot strikes
    kp2 = dict(P(kid=False), shirt=hx('#606c38'), hat='cap', hatc=hx('#283618'), pants=hx('#283618'))
    def keeper2(c):
        x, y = POOL[0] + 170, POOL[1] + 46
        if t > TH + 0.4:
            person(c, x, y, U, dict(kp2, mood='o'), t, sid=17760, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
            if t < TH + 3.5:
                pop(c, "OI!", x + 6, y - 92, PAL['red'], 13)
        else:
            person(c, x, y, U, kp2, t, sid=17760, act='throw', view='front')
    add(POOL[1] + 46, keeper2)
    # spectators round the pool rail
    for k in range(12):
        x = POOL[0] - 10 + (k * 37) % (POOL[2] + 10); y = POOL[1] - 4 + rng.uniform(-4, 6)
        f = P(kid=(k % 3 == 0))
        stander(x, y, f, ['photo', 'point', 'cheer', None, 'phone'], view='front')
    for k in range(5):
        f = P(kid=(k % 2 == 1))
        stander(POOL[0] - 24 + rng.uniform(-6, 6), POOL[1] + 40 + k * 44, f, ['point', 'photo', None, 'chat'], view='side', facing=1)

    # =============== PENGUIN SHOW QUEUE (with Barney) ===============
    def qsign(c):
        sign(c, 560, QUEUE_Y - 70, 130, 22, "PENGUIN SHOW", hx('#0077b6'), sd=17800, size=10, posts=True)
        for k in range(9):
            px = 590 + k * 54
            c.rectangle(px - 2, QUEUE_Y + 22, 4, 16); c.set_source_rgb(*hx('#c9a227')); c.fill()
            if k < 8:
                c.move_to(px, QUEUE_Y + 26); c.curve_to(px + 18, QUEUE_Y + 32, px + 36, QUEUE_Y + 32, px + 54, QUEUE_Y + 26)
                c.set_source_rgb(*hx('#0077b6')); c.set_line_width(2); c.stroke()
    add(QUEUE_Y - 48, qsign)
    QK = [dict(kid=True, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d')),
          dict(kid=False),
          dict(kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'), capback=False),
          dict(kid=True), dict(kid=False),
          dict(kid=True, stripes=(hx('#f8f9fa'), hx('#3a86ff')), shirt=hx('#3a86ff'), hat='bucket', hatc=hx('#14213d')),
          None,
          dict(kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='beanie', hatc=hx('#14213d'), scarf=hx('#ffd60a')),
          dict(kid=False), dict(kid=True, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d')),
          dict(kid=False), dict(kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.2), dict(kid=True)]
    for k in range(Q_N):
        if QK[k] is None:
            continue
        f = P(**QK[k]); pid[0] += 1; s = pid[0]
        if f.get('hat') == 'captain':
            f['stripes'] = None; f['shirt'] = hx('#e63946')
        def qp(c, k=k, f=f, s=s):
            sh, moving = queue_shift(t)
            x = Q_X0 + k * Q_DX + 3 * Q_DX - sh + (5 if k % 2 else -4)
            y = QUEUE_Y + (k % 2) * 5
            if moving and t < CFG['tmax']:
                person(c, x, y, U, f, t, sid=s, view='side', facing=-1, walk=t * 7 + s, stride=0.6)
            else:
                person(c, x, y, U, f, t, sid=s, view=('back' if k % 3 else 'side'), facing=-1,
                       act=(['phone', None, 'point', 'icecream', 'chat', 'balloons' if k == 4 else None][k % 6]))
        items.append((QUEUE_Y + (k % 2) * 5, len(items), qp))
    def barney(c):
        x, y, act, slip, moving = barney_state(t)
        f = dict(BARNEY, slip=slip)
        if moving and t < CFG['tmax']:
            person(c, x, y, U, f, t, sid=9990, view='side', facing=-1, walk=t * 7 + 3, stride=0.6)
        else:
            person(c, x, y, U, f, t, sid=9990, view='front', act=act)
    items.append((QUEUE_Y + 2.5, len(items), barney))

    # =============== MAIN CROSSING (middle) ===============
    for i in range(26):
        f = P(kid=(i % 6 == 0))
        y = rng.uniform(1130, 1190)
        walker(rng.uniform(-60, 300), rng.uniform(560, 1120), y, rng.uniform(20, 36), rng.uniform(0, 70), f, U,
               act=rng.choice([None, 'phone', 'bag', 'chat', 'icecream', 'parkmap']), pause=rng.uniform(0.5, 2.5),
               pact=rng.choice(['photo', 'point', None]))
    for i in range(18):
        f = P(kid=(i % 5 == 0))
        x0 = rng.uniform(440, 580)
        walker(x0, x0 + rng.uniform(-30, 30), rng.uniform(720, 900), rng.uniform(20, 32), rng.uniform(0, 70), f, U,
               act=rng.choice([None, 'phone', 'bag', 'chat']), y1=rng.uniform(1220, 1460), pause=rng.uniform(0.5, 2.0))
    # zookeeper pushing a wheelbarrow of hay
    zk = dict(P(kid=False), shirt=hx('#606c38'), pants=hx('#283618'), hat='bucket', hatc=hx('#606c38'))
    def wheelbarrow(c):
        x = 500 + 380 * ((t * 0.035) % 1.0); y = 1240
        person(c, x, y, U, zk, t, sid=17900, view='side', facing=1, walk=t * 6, act='push')
        box(c, x + 18, y - 14, 30, 12, 14, hx('#e9c46a'), hx('#52796f'), 17901, 1.2)
    add(1240, wheelbarrow)

    # =============== FLAMINGO LAGOON (lower left) ===============
    for k in range(9):
        fx_, fy_ = 80 + (k * 37) % 240 + 10 * (k % 3), 1300 + (k * 23) % 60
        add(fy_, lambda c, fx_=fx_, fy_=fy_, k=k: flamingo(c, fx_, fy_, U * 1.5, t, sd=18000 + k, facing=(1 if k % 2 else -1)))
    add(1416, lambda c: fence(c, 20, 390, 1418, 18010, h=12))
    add(1416, lambda c: sign(c, 230, 1420, 140, 18, "FLAMINGO LAGOON", hx('#ff70a6'), sd=18011, size=8, posts=False))
    for k in range(12):
        f = P(kid=(k % 3 == 0))
        if k == 7:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False, stripes=None, shirt=hx('#6d597a'))
        x = 30 + (k * 31) % 360 + rng.uniform(-6, 6); y = 1440 + (k % 3) * 14
        stander(x, y, f, ['photo', 'point', None, 'icecream', 'phone'], view='back')

    # =============== PICNIC LAWN + CAFE (lower right) ===============
    def kiosk(c, x, y, w, nm, col, sd):
        box(c, x - w / 2, y - 26, w, 28, 40, hx('#fdf0d5'), hx(col), sd, 1.4)
        for q in range(int(w / 16)):
            c.rectangle(x - w / 2 - 4 + q * 16, y - 90, 16, 12); c.set_source_rgb(*(hx(col) if q % 2 else hx('#ffffff'))); c.fill()
        sign(c, x - 55, y - 116, 110, 22, nm, hx(col), fg=hx('#ffffff'), sd=sd + 1, size=11, posts=False)
    add(1300, lambda c: kiosk(c, 960, 1300, 160, "CAFE", '#bc6c25', 18100))
    sf = dict(P(kid=False), shirt=hx('#bc6c25'))
    add(1270, lambda c: person(c, 960, 1270, U, sf, t, sid=18101, view='front', act='serve'))
    for q in range(5):
        f = P(kid=(q == 2)); pid[0] += 1; s = pid[0]
        qx = 900 + q * 28; qy = 1334 + (q % 2) * 10
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back', act=['bag', None, 'phone', 'coffee', 'chat'][q]))
    for k, (tx, ty) in enumerate(((640, 1300), (760, 1290), (660, 1400), (790, 1400), (920, 1420))):
        def table(c, tx=tx, ty=ty, k=k):
            box(c, tx - 26, ty - 22, 52, 14, 8, hx('#ddb892'), hx('#9c6644'), 18200 + k, 1.2)
        add(ty - 6, table)
        for side in (-1, 1):
            f = P(kid=(k + side) % 4 == 0); pid[0] += 1; s = pid[0]; at = routine(s, ['eat', 'drink', 'chat', 'phone', 'icecream', 'eat'])
            add(ty + (8 if side > 0 else -20), lambda c, tx=tx, ty=ty, side=side, f=f, s=s, at=at:
                person(c, tx + side * 26, ty + (8 if side > 0 else -20), U, f, t, sid=s, pose='sit', act=at(t), view='side', facing=-side))

    # picnic blankets and a game of catch on the lawn
    for k, (bx, by, col) in enumerate(((700, 1220, '#e63946'), (1010, 1440, '#3a86ff'), (560, 1350, '#ffd166'))):
        add(by - 30, lambda c, bx=bx, by=by, col=col, k=k: (shape(c, rect_pts(bx - 40, by - 24, 80, 30, 9), hx(col), 18250 + k, 0.4, 1.2),
                                                            [c.rectangle(bx - 40 + q * 16, by - 24, 8, 30) for q in range(5)],
                                                            c.set_source_rgba(1, 1, 1, 0.35), c.fill()))
        for q in range(3):
            f = P(kid=(q == 2)); pid[0] += 1; s = pid[0]; at = routine(s, ['eat', 'drink', 'chat', 'phone', 'icecream', 'clap'])
            add(by - 4 + q, lambda c, bx=bx, by=by, q=q, f=f, s=s, at=at: person(c, bx - 26 + q * 26, by - 4 + q, U, f, t, sid=s, pose='sit',
                                                                             act=at(t), view=('front' if q != 1 else 'back')))
    for k, (x, y, fc) in enumerate(((620, 1460, 1), (760, 1460, -1))):
        f = P(kid=True); pid[0] += 1; s = pid[0]
        add(y, lambda c, x=x, y=y, fc=fc, f=f, s=s, k=k: person(c, x, y, U, f, t, sid=s, view='side', facing=fc,
                                                             act=('throw' if (t + k * 1.2) % 2.4 < 1.2 else 'catch')))
    def ball(c):
        k = (t % 1.2) / 1.2; d = 1 if (t % 2.4) < 1.2 else -1
        x = 630 + 120 * (k if d > 0 else 1 - k); y = 1412 - 60 * math.sin(k * math.pi)
        c.arc(x, y, 4, 0, 6.3); ink(c, hx('#ff70a6'), 1)
    add(1470, ball)
    # watchers on the top side of the flamingo lagoon
    for k in range(8):
        f = P(kid=(k % 3 == 1))
        stander(40 + k * 44 + rng.uniform(-6, 6), 1236 + (k % 2) * 8, f, ['photo', 'point', None, 'phone', 'cheer'], view='front')
    # a school trip at the elephant rail: teacher with a flag and a line of kids in yellow
    tch = dict(P(kid=False), shirt=hx('#2a9d8f'), lanyard=True)
    add(1150, lambda c: person(c, 330, 1150, U, tch, t, sid=18270, act='flag', view='front'))
    for k in range(9):
        f = dict(P(kid=True), shirt=hx('#ffd166') if k % 3 else hx('#f77f00'), stripes=None)
        if k == 4:
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        stander(110 + (k % 5) * 40 + rng.uniform(-4, 4), 1146 + (k // 5) * 22, f, ['point', None, 'cheer', 'point', 'scratch'], view='back')

    # =============== ENTRANCE PLAZA (bottom) ===============
    def gate(c):
        for x in (30, 1050):
            c.rectangle(x - 10, 1490 - 120, 20, 120); c.set_source_rgb(*hx('#9c6644')); c.fill_preserve()
            c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
        sign(c, 400, 1484, 280, 30, "CITY ZOO - GIFT SHOP & EXIT", hx('#2d6a4f'), sd=18300, size=13, posts=False)
    add(1500, gate)
    add(1590, lambda c: kiosk(c, 880, 1590, 180, "GIFT SHOP", '#7b2cbf', 18310))
    gs = dict(P(kid=False), shirt=hx('#7b2cbf'))
    add(1560, lambda c: person(c, 880, 1560, U, gs, t, sid=18311, view='front', act='serve'))
    for q in range(5):
        f = P(kid=(q in (1, 4))); pid[0] += 1; s = pid[0]
        qx = 824 + q * 28; qy = 1624 + (q % 2) * 10
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back', act=['bag', 'balloons' if q == 4 else None, 'phone', 'bag', 'point'][q]))
    # the safari jeep waiting at its stop (their getaway later)
    add(1640, lambda c: sign(c, 60, 1550, 140, 20, "SAFARI TOURS", hx('#bc6c25'), sd=18320, size=10, posts=True))
    add(1660, lambda c: jeep(c, 200, 1660, U * 1.3, t, sd=18321, facing=1))
    drv = dict(P(kid=False), shirt=hx('#dda15e'), hat='bucket', hatc=hx('#606c38'))
    add(1690, lambda c: person(c, 120, 1690, U, drv, t, sid=18322, view='front', act='parkmap'))
    # ticket booths at the bottom
    def booths(c):
        for k, x in enumerate((120, 300, 780, 960)):
            box(c, x - 50, 1858, 100, 22, 36, hx('#f1efe9'), hx('#2d6a4f'), 18400 + k, 1.4)
        sign(c, 450, 1856, 180, 30, "WAY OUT", hx('#ffd60a'), fg=hx('#14213d'), sd=18450, size=16, posts=False)
    add(1830, booths)
    for k, x in enumerate((120, 300, 780, 960)):
        sf2 = dict(P(kid=False), shirt=hx('#2d6a4f'), lanyard=True); pid[0] += 1; s = pid[0]
        add(1850, lambda c, x=x, sf2=sf2, s=s: person(c, x, 1850, U, sf2, t, sid=s, view='back', act='type'))
        for q in range(2):
            f = P(kid=(q == 1 and k % 2)); pid[0] += 1; s = pid[0]
            add(1818 - q * 26, lambda c, x=x, q=q, f=f, s=s, k=k: person(c, x + 6 * q, 1818 - q * 26, U, f, t, sid=s, view='back',
                                                                        act=(['parkmap', 'point', 'phone', 'bag'][k] if q == 0 else 'phone')))
    for i in range(40):
        f = P(kid=(i % 5 == 1))
        if i in (6, 21):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 14:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), beard=True, hair=hx('#5a3825'), kid=False)
        walker(rng.uniform(-60, 300), rng.uniform(560, 1120), rng.uniform(1520, 1780), rng.uniform(20, 38), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'balloons', 'icecream', 'chat']), pause=rng.uniform(0, 2.0))
    for i in range(10):
        f = P(kid=(i % 4 == 0))
        walker(rng.uniform(380, 700), rng.uniform(380, 700), 1500, rng.uniform(22, 34), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']), y1=rng.uniform(1700, 1790), pause=rng.uniform(0.5, 2.0))
    # benches with people resting
    for k, bx in enumerate((470, 680)):
        add(1606, lambda c, bx=bx, k=k: box(c, bx - 48, 1600, 96, 12, 14, hx('#9c6644'), hx('#6f4518'), 18500 + k, 1.2))
        for q in range(3):
            f = P(kid=(q == 1 and k)); pid[0] += 1; s = pid[0]; at = routine(s, ['phone', 'icecream', 'chat', None, 'sleep', 'parkmap'])
            add(1600, lambda c, bx=bx, q=q, f=f, s=s, at=at: person(c, bx - 30 + q * 30, 1600, U, f, t, sid=s, pose='sit', act=at(t)))
    # Officer Pip on duty by the exit with his coffee (and his new magnifier)
    def pip(c):
        x = 640 + 10 * math.sin(t * 0.4)
        if t > TH + 0.4:
            person(c, x, 1760, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1760, U, PIP, t, sid=13100, act=('coffee' if (t % 8) < 5 else 'magnify'))
    add(1760, pip)
    # a family dog on a lead
    ow = P(kid=False)
    def dogwalk(c):
        x = 300 + 160 * math.sin(t * 0.25); fc = 1 if math.cos(t * 0.25) > 0 else -1
        dog_top(c, x + fc * 26, 1730, 0.85, dict(coat=hx('#c68b59'), ear=hx('#7f5539')), t, facing=fc, sid=18600, walk=t * 8)
        person(c, x, 1730, U, ow, t, sid=18601, view='side', facing=fc, walk=t * 4.5, act='bag')
        c.move_to(x + fc * 8, 1730 - 30); c.line_to(x + fc * 40, 1730 - 14); c.set_source_rgb(*hx('#e63946')); c.set_line_width(1); c.stroke()
    add(1730, dogwalk)

    # =============== SQUAWK ===============
    def squawk(c):
        (x, y), st, fc, k = squawk_state(t)
        has = t >= DT
        if st == 'perch':
            parrot(c, x, y, U * 1.25, t, facing=fc, has=has, sd=3)
        elif st == 'grab':
            parrot(c, x, y - 6, U * 1.4, t, mode='fly', facing=fc, has=True, sd=3)
        else:
            parrot(c, x, y, U * 1.4, t, mode='fly', facing=fc, has=has, sd=3)
    items.append((lambda tt: (TREE[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
    scene_zoo.count = pid[0]
