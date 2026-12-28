"""S2E5: the Library. Fixed camera (people at U = 1.01, shown at ZOOM 1.1).
Captain Redbeard hides behind a giant atlas in the reading room (lowering it every few seconds for a shifty peek),
First Mate Marge rolls the library ladder along the back wall shelves, and Little Barney sits among the children at
story time (partly screened by the kids in front). The doubloon glints on top of a tall bookcase from frame 0;
in round 3 Squawk swoops from his bookcase, plucks it off the top and flies back. The book-return trolley (the
crew's getaway) is parked at the top of the ramp by the entrance."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS
from overhead2 import *
from rig import person, smooth
from base import rrect
from airport3 import sign
from mall import COLS
import pirate
from pirate import parrot, doubloon, owl
from crew2 import REDBEARD, MARGE, BARNEY, PIP

CFG = {"dog_theft": 37.3, "theft": 37.3, "tmax": 1e9, "reach": 36.4, "grab": 40.3}

U = 1.01
BOOKC = ['#9d0208', '#1d3557', '#2a9d8f', '#e9c46a', '#6a4c93', '#386641', '#bc6c25', '#e76f51', '#457b9d', '#f4a261', '#3d405b', '#81b29a']
ISL = [(60, 1180, 250), (420, 1180, 250), (770, 1180, 250), (60, 1350, 250), (420, 1350, 250), (770, 1350, 250)]   # x0, front y, w
ISL_D, ISL_H = 30, 92
COIN = (968, ISL[2][1] - ISL_H + 12)            # the doubloon on top of the right-hand bookcase
HIDE = (118, ISL[0][1] - ISL_H + 16)           # Squawk on top of the left-hand bookcase
GRAB = COIN
TABLE_Y = (760, 880)                           # reading tables (front edge y)
RB = (300, 724)                                # Redbeard's seat (behind table 1, facing us)
LAD_Y = 612                                    # ladder foot (footprint y)
STORY = (300, 1560)                            # story rug centre
BARNEY_AT = (326, 1566)
TROLLEY = (900, 1648)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); f['bookc'] = hx(r.choice(BOOKC)); return f

# ---------------------------------------------------------------- crooks
def redbeard_state(t):
    """Redbeard sits behind a giant atlas; every 7 s he lowers it for 2.2 s and peeks round (shifty)."""
    tc = min(t, CFG['tmax'])
    u = (tc + 3.0) % 7.0
    low = 4.2 <= u < 6.4
    k = 1.0
    if 4.0 <= u < 4.4:
        k = 1 - smooth((u - 4.0) / 0.4)
    elif 4.4 <= u < 6.2:
        k = 0.0
    elif 6.2 <= u < 6.6:
        k = smooth((u - 6.2) / 0.4)
    return RB[0], RB[1], k, low

def redbeard_pos(t):
    return RB[0], RB[1]

def marge_state(t):
    """Marge rolls the ladder along the back shelves, climbs up to 'browse' (reach), climbs down, rolls on."""
    tc = min(t, CFG['tmax'])
    per = 11.0
    u = (tc + 4.0) % per
    a, b = 600, 880
    # (x, climb height 0..1, rolling?)
    if u < 2.0:
        return a, 0.0, False, 1
    if u < 4.0:
        return a, smooth((u - 2.0) / 2.0), False, 1
    if u < 5.5:
        return a, 1.0, False, 1
    if u < 6.5:
        return a, 1 - smooth((u - 5.5) / 1.0), False, 1
    if u < 9.0:
        return a + (b - a) * smooth((u - 6.5) / 2.5), 0.0, True, 1
    return b + (a - b) * smooth((u - 9.0) / 2.0), 0.0, True, -1

MG_UP = 62                                     # rungs: max lift of her feet
def marge_pos(t):
    x, h, _, _ = marge_state(t)
    return x, LAD_Y - 8 - MG_UP * h

def barney_state(t):
    """Barney sits in the second row at story time; now and then he peeks through his telescope."""
    tc = min(t, CFG['tmax'])
    u = (tc + 1.0) % 5.0
    return BARNEY_AT[0], BARNEY_AT[1], ('telescope' if u < 1.8 else ('clap' if u < 3.0 else None))

def barney_pos(t):
    return BARNEY_AT[0], BARNEY_AT[1]

def squawk_state(tt):
    """Squawk sits on the left bookcase; in round 3 he swoops across, plucks the doubloon off the right one, flies back."""
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    fly = 1.3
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

# ---------------------------------------------------------------- props
def spines(c, x0, y0, w, h, rows, sd, lean=True):
    """Rows of book spines filling a shelf front (x0, y0, w, h)."""
    r = random.Random(sd)
    rh = h / rows
    for row in range(rows):
        yb = y0 + (row + 1) * rh
        c.rectangle(x0, yb - 2.5, w, 2.5); c.set_source_rgb(*hx('#5c3d2e')); c.fill()
        x = x0 + 2
        while x < x0 + w - 4:
            bw = r.uniform(3.5, 7.0); bh = rh * r.uniform(0.62, 0.9)
            if r.random() < 0.06:
                x += bw + 3; continue
            c.rectangle(x, yb - 2.5 - bh, bw, bh); c.set_source_rgb(*hx(r.choice(BOOKC))); c.fill()
            if r.random() < 0.3:
                c.rectangle(x, yb - 2.5 - bh * 0.75, bw, 1.2); c.set_source_rgba(1, 0.9, 0.5, 0.7); c.fill()
            x += bw + 0.6

_CACHE = {}
def cached(key, w, h, draw):
    if key not in _CACHE:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, int(w), int(h)); draw(cairo.Context(s)); s.flush(); _CACHE[key] = s
    return _CACHE[key]

def island(c, x0, y, w, sd):
    """A freestanding bookcase: footprint x0..x0+w, front edge y, height ISL_H (front face full of spines, top visible)."""
    def dr(cc):
        cc.translate(-x0 + 6, -(y - ISL_H - ISL_D) + 6)
        box(cc, x0, y - ISL_D, w, ISL_D, ISL_H, hx('#a47148'), hx('#7f5539'), sd, 1.5)
        spines(cc, x0 + 6, y - ISL_H + 6, w - 12, ISL_H - 10, 3, sd)
        cc.rectangle(x0, y - ISL_H, w, ISL_H); cc.set_source_rgb(*INKC); cc.set_line_width(1.5); cc.stroke()
    s = cached(('isl', x0, y), w + 12, ISL_H + ISL_D + 12, dr)
    c.set_source_surface(s, x0 - 6, y - ISL_H - ISL_D - 6); c.paint()

def ladder(c, x, y, sd):
    """The rolling library ladder leaning on the back shelves, wheels at (x, y)."""
    for dx in (-11, 11):
        c.move_to(x + dx, y); c.line_to(x + dx * 0.8, y - 150)
    c.set_source_rgb(*INKC); c.set_line_width(4.6); c.stroke()
    for dx in (-11, 11):
        c.move_to(x + dx, y); c.line_to(x + dx * 0.8, y - 150)
    c.set_source_rgb(*hx('#a47148')); c.set_line_width(2.6); c.stroke()
    for q in range(1, 8):
        yy = y - q * 18
        c.move_to(x - 10.5, yy); c.line_to(x + 10.5, yy)
    c.set_source_rgb(*hx('#7f5539')); c.set_line_width(2.0); c.stroke()
    for dx in (-11, 11):
        c.arc(x + dx, y + 1, 3, 0, 6.3); c.set_source_rgb(*hx('#343a40')); c.fill()

def table_top(c, x0, y, w, sd, t):
    box(c, x0, y - 34, w, 34, 16, hx('#8d5a3b'), hx('#6b3e26'), sd, 1.4)
    r = random.Random(sd)
    for q in range(int(w / 80)):
        lx = x0 + 40 + q * 80
        c.rectangle(lx - 1, y - 58, 2, 10); c.set_source_rgb(*hx('#c9a227')); c.fill()
        c.save(); c.translate(lx, y - 58); c.scale(1, 0.55); c.arc(0, 0, 9, math.pi, 2 * math.pi); c.restore()
        c.set_source_rgb(*hx('#2d6a4f')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
        g = cairo.RadialGradient(lx, y - 44, 2, lx, y - 44, 26)
        g.add_color_stop_rgba(0, 1, 0.95, 0.6, 0.35); g.add_color_stop_rgba(1, 1, 0.95, 0.6, 0)
        c.arc(lx, y - 44, 26, 0, 6.3); c.set_source(g); c.fill()
    for q in range(int(w / 50)):
        bx = x0 + 18 + q * 50 + r.uniform(-6, 6)
        c.save(); c.translate(bx, y - 40 + r.uniform(-4, 6)); c.rotate(r.uniform(-0.4, 0.4))
        c.rectangle(-6, -4, 12, 8); c.set_source_rgb(*hx(r.choice(BOOKC))); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke(); c.restore()

def atlas(c, x, y, k, sd=0):
    """The giant atlas held up in front of Redbeard's face (k = 1 up, 0 lowered onto the table)."""
    top = y - 46 + 26 * (1 - k)
    hgt = 26 - 14 * (1 - k)
    shape(c, rect_pts(x - 21, top, 42, hgt, 6), hx('#264653'), sd, 0.3, 1.4)
    c.rectangle(x - 1, top, 2, hgt); c.set_source_rgb(*hx('#e9c46a')); c.fill()
    if k > 0.5:
        c.arc(x + 11, top + hgt * 0.45, 6, 0, 6.3); c.set_source_rgb(*hx('#48cae4')); c.fill()
        c.arc(x + 11, top + hgt * 0.45, 6, 0, 6.3); c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
        c.move_to(x + 7, top + hgt * 0.35); c.line_to(x + 14, top + hgt * 0.5); c.set_source_rgb(*hx('#80b918')); c.set_line_width(2); c.stroke()
        txt(c, "ATLAS", x - 11, top + hgt * 0.5, 6, hx('#e9c46a'))

def trolley_top(c, x, y, s, sd):
    """The book-return trolley (the getaway): a wooden box on castors, heaped with books."""
    c.save(); c.translate(x, y); c.scale(s, s)
    shadow_ell(c, 2, 4, 60, 10)
    for wx in (-46, 46):
        c.arc(wx, 2, 4, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    box(c, -54, -26, 108, 26, 34, hx('#d4a373'), hx('#9c6644'), sd, 1.3)
    r = random.Random(sd)
    for q in range(10):
        c.save(); c.translate(-44 + q * 9.5, -54 + r.uniform(-3, 3)); c.rotate(r.uniform(-0.3, 0.3))
        c.rectangle(-4, -6, 8, 12); c.set_source_rgb(*hx(BOOKC[q % len(BOOKC)])); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke(); c.restore()
    c.move_to(50, -40); c.line_to(66, -52); c.set_source_rgb(*hx('#343a40')); c.set_line_width(3); c.stroke()
    c.restore()
    txt(c, "BOOK RETURNS", x, y - 14 * s, 8, (1, 1, 1))

def monitor(c, x, y, on, sd):
    shape(c, rect_pts(x - 13, y - 24, 26, 18, 5), hx('#343a40'), sd, 0.2, 1.1)
    c.rectangle(x - 10, y - 21, 20, 12); c.set_source_rgb(*(hx('#8fd3ff') if on else hx('#495057'))); c.fill()
    c.rectangle(x - 2, y - 6, 4, 5); c.set_source_rgb(*hx('#343a40')); c.fill()

_BASE = {}
def base_surface():
    """Static floor, carpets, story rug and the back wall of shelves, drawn once and reused every frame."""
    if 'g' in _BASE:
        return _BASE['g']
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#c9a27a')); c.fill()
    r = random.Random(5)
    for row, y in enumerate(range(380, 1920, 26)):               # wooden floorboards
        off = r.uniform(0, 200)
        c.rectangle(0, y, W, 1.2); c.set_source_rgba(0.35, 0.22, 0.12, 0.35); c.fill()
        for x in range(int(-off), W, 210):
            c.rectangle(x, y, 1.2, 26); c.fill()
            v = r.uniform(-0.04, 0.04)
            c.rectangle(x + 1.2, y + 1.2, 208, 24.5); c.set_source_rgba(0.8 + v, 0.63 + v, 0.47 + v, 0.5); c.fill()
            c.set_source_rgba(0.35, 0.22, 0.12, 0.35)
    # reading-room carpet and the computer-corner carpet
    for (x0, y0, w, h, col) in ((30, 660, 560, 270, '#7d2e3a'), (600, 1430, 450, 150, '#355070')):
        c.rectangle(x0, y0, w, h); c.set_source_rgb(*hx(col)); c.fill()
        c.rectangle(x0 + 8, y0 + 8, w - 16, h - 16); c.set_source_rgba(1, 0.85, 0.5, 0.35); c.set_line_width(3); c.stroke()
    # story rug: a big round rainbow rug
    cx, cy = STORY
    for k, col in enumerate(('#e63946', '#f77f00', '#ffd60a', '#80b918', '#3a86ff', '#7b2cbf')):
        c.save(); c.translate(cx, cy + 20); c.scale(1, 0.62); c.arc(0, 0, 250 - k * 30, 0, 6.3); c.restore()
        c.set_source_rgb(*hx(col)); c.fill()
    # back wall: a full-width bookcase
    box(c, -10, 520, W + 20, 42, 150, hx('#a47148'), hx('#7f5539'), 31000, 1.6)
    for k in range(7):
        x0 = 10 + k * 152
        spines(c, x0, 416, 144, 140, 4, 31010 + k)
        c.rectangle(x0 - 6, 410, 6, 152); c.set_source_rgb(*hx('#6b3e26')); c.fill()
    c.rectangle(0, 404, W, 6); c.set_source_rgb(*hx('#6b3e26')); c.fill()
    c.rectangle(0, 592, W, 3); c.set_source_rgb(*hx('#adb5bd')); c.fill()          # the ladder rail on the floor
    # the entrance ramp (bottom right) and security gates
    c.rectangle(810, 1690, 260, 80); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    for q in range(8):
        c.rectangle(810, 1694 + q * 10, 260, 2); c.set_source_rgba(0, 0, 0, 0.18); c.fill()
    s.flush(); _BASE['g'] = s
    return s

# ---------------------------------------------------------------- scene
def scene_library(ctx, t=0.0, seed=97):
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
    def flow(x0, x1, y, speed, off, f, act=None):
        pid[0] += 1; s = pid[0]
        d = abs(x1 - x0); per = d / speed
        def pos(tt):
            q = (tt + off) % per
            return x0 + (x1 - x0) * q / per, y, q * speed
        def fn(c):
            x, yy, dist = pos(t)
            person(c, x, yy, U, f, t, sid=s, view='side', facing=(1 if x1 > x0 else -1), walk=dist / (16.0 * U) + s, act=act)
        items.append((lambda tt: y, len(items), fn))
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
    def stander(x, y, f, acts, view=None, facing=1, pose='stand'):
        pid[0] += 1; s = pid[0]; at = routine(s, acts)
        v = view or ('back' if s % 3 else 'front')
        add(y, lambda c: person(c, x, y, U, f, t, sid=s, act=at(t), view=v, facing=facing, pose=pose))

    grabbed = t >= DT
    # =============== GROUND ===============
    def ground(c):
        c.set_source_surface(base_surface(), 0, 0); c.paint()
        # banner on the back wall
        sign(c, 400, 384, 280, 26, "CITY LIBRARY", hx('#1d3557'), sd=31100, size=14, posts=False)
    add(-10, ground)

    # =============== BACK WALL: ladders, browsers ===============
    lib2 = dict(P(kid=False), stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hstyle='pony', kid=False, lanyard=True)
    def ladder2(c):
        x = 210 + 40 * math.sin(t * 0.25)
        h = 0.5 + 0.5 * math.sin(t * 0.6)
        ladder(c, x, LAD_Y, 31200)
        person(c, x, LAD_Y - 8 - MG_UP * h, U, lib2, t, sid=31201, view='back', act=('reach' if (t % 4) < 2 else 'book'))
    add(LAD_Y, ladder2)
    def marge(c):
        x, h, rolling, fc = marge_state(t)
        ladder(c, x, LAD_Y, 31210)
        act = 'reach' if (h > 0.9 and (t % 2) < 1.2) else ('book' if h > 0.9 else None)
        person(c, x, LAD_Y - 8 - MG_UP * h, U, MARGE, t, sid=9960, view='back', act=act,
               leg=({'climb': t * 3} if 0.05 < h < 0.95 else None))
    items.append((lambda tt: LAD_Y + 0.5, len(items), marge))
    for k, x in enumerate((60, 120, 300, 360, 420, 480, 530, 690, 740, 820, 950, 1010)):
        f = P(kid=(k in (2, 9)))
        if k == 4:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False, hstyle='pony')
        if k == 7:
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hstyle='pony', hoop=True, kid=False)
        if k == 10:
            f = dict(f, hat='bandana', hatc=hx('#c1121f'), bspots=hx('#ffffff'), kid=False)
        stander(x + rng.uniform(-6, 6), 628 + (k % 3) * 8, f, ['book', 'reach', None, 'point', 'book', 'phone'], view='back')

    # =============== READING ROOM (left): two long tables ===============
    for ti, ty in enumerate(TABLE_Y):
        add(ty, lambda c, ty=ty, ti=ti: table_top(c, 60, ty, 500, 31300 + ti, t))
        # readers behind the table (facing us) and in front (backs to us)
        for k in range(6):
            x = 95 + k * 82
            if ti == 0 and abs(x - RB[0]) < 40:
                continue
            f = P(kid=False)
            if ti == 0 and k == 1:
                f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), big=True)
            if ti == 0 and k == 4:
                f = dict(f, coat=True, shirt=hx('#7f4f24'), beard=True, hair=hx('#b5501c'), hat='beanie', hatc=hx('#1b1b1f'))
            if ti == 1 and k == 2:
                f = dict(f, coat=True, shirt=hx('#ae2012'), beard=True, hair=hx('#c1440e'), hat='top', hatc=hx('#1b1b1f'), big=True)
            pid[0] += 1; s = pid[0]; at = routine(s, ['book', 'book', 'paper', 'type', 'book', 'drink'])
            add(ty - 36, lambda c, x=x, ty=ty, f=f, s=s, at=at: person(c, x, ty - 36, U, f, t, sid=s, pose='sit', act=at(t), view='front'))
            if k % 3 != 1 or ti == 1:
                f2 = P(kid=(k == 5))
                pid[0] += 1; s2 = pid[0]; at2 = routine(s2, ['book', 'paper', 'book', 'type'])
                add(ty + 14, lambda c, x=x, ty=ty, f2=f2, s2=s2, at2=at2: person(c, x + 20, ty + 14, U, f2, t, sid=s2, pose='sit', act=at2(t), view='back'))
    # a decoy man behind his own giant atlas at table 2
    dec = dict(P(kid=False), coat=True, shirt=hx('#6c584c'), hat='flat', hatc=hx('#3a3a3a'))
    def decoy_atlas(c):
        x, y = 450, TABLE_Y[1] - 36
        person(c, x, y, U, dec, t, sid=31350, pose='sit', view='front')
        atlas(c, x, y, 1.0 if (t % 9) < 6 else 0.0, sd=31351)
    add(TABLE_Y[1] - 36, decoy_atlas)
    def redbeard(c):
        x, y, k, low = redbeard_state(t)
        person(c, x, y, U, REDBEARD, t, sid=9970, pose='sit', view='front', act=(None if k > 0.3 else 'point'))
        atlas(c, x, y, k, sd=9971)
    items.append((lambda tt: RB[1], len(items), redbeard))

    # =============== FRONT DESK (right) ===============
    def desk(c):
        box(c, 640, 790, 360, 40, 34, hx('#e9dcc9'), hx('#6b3e26'), 31400, 1.5)
        sign(c, 720, 798, 200, 20, "ENQUIRIES & LOANS", hx('#1d3557'), sd=31401, size=9, posts=False)
        monitor(c, 700, 764, True, 31402); monitor(c, 930, 764, True, 31403)
        for q in range(4):
            c.rectangle(780 + q * 26, 752, 18, 8); c.set_source_rgb(*hx(BOOKC[q * 2])); c.fill_preserve()
            c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
        sign(c, 860, 690, 150, 22, "SILENCE PLEASE", hx('#9d0208'), sd=31404, size=9, posts=True)
    libr = dict(P(kid=False), shirt=hx('#6d597a'), hstyle='bun', hair=hx('#9e9e9e'), glasses=True)
    libr2 = dict(P(kid=False), shirt=hx('#386641'), hat=None)
    def librarian(c):
        x, y = 780, 772
        if t > DT + 0.1 and t < DT + 3.4:
            person(c, x, y, U, dict(libr, mood='o'), t, sid=31410, act='point', view='front', pose=('jump' if (t - DT) % 0.6 < 0.3 else 'stand'))
            pop(c, "HEY!", x + 4, y - 86, PAL['red'], 13)
        else:
            person(c, x, y, U, libr, t, sid=31410, act=('type' if (t % 7) < 4 else 'book'), view='front')
    add(772, librarian)
    add(773, lambda c: person(c, 900, 772, U, libr2, t, sid=31411, act=('serve' if (t % 5) < 2.5 else 'type'), view='front'))
    add(831, desk)
    for k, x in enumerate((700, 760, 830, 890, 950)):
        f = P(kid=(k == 3))
        stander(x, 862 + (k % 2) * 8, f, ['book', None, 'phone', 'bag', 'book'], view='back')
    for k, (x, y) in enumerate(((640, 700), (700, 690), (1000, 760), (620, 890), (620, 660), (760, 670), (980, 660), (1010, 900), (660, 930))):
        stander(x, y, P(kid=(k == 1)), ['book', 'phone', None, 'point'], view=('front' if k % 2 else 'back'))

    # =============== MAIN AISLE (two-way flow) ===============
    for i in range(62):
        f = P(kid=(i % 6 == 2))
        if i in (9, 27):
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False, hstyle='pony')
        if i in (16,):
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), kid=False)
        if i in (34,):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        right = i % 2 == 0
        y = 950 + (i * 17) % 120
        flow(-60 if right else W + 60, W + 60 if right else -60, y, rng.uniform(14, 26), rng.uniform(0, 80), f,
             act=rng.choice([None, None, 'book', 'bag', 'phone', 'book', 'coffee']))

    # =============== BOOKCASE ISLANDS (middle) ===============
    for k, (x0, y, w) in enumerate(ISL):
        add(y, lambda c, x0=x0, y=y, w=w, k=k: island(c, x0, y, w, 31500 + k * 7))
    def tops1(c):
        # on top of the front bookcases: the owl statue and the glinting doubloon
        owl(c, ISL[1][0] + 200, ISL[1][1] - ISL_H + 18, 1.3, t, sd=31560)
        if not grabbed:
            doubloon(c, COIN[0], COIN[1] - 3, 6.0, t, glow=0.35 + 0.3 * math.sin(t * 3))
    def tops2(c):
        parrot(c, ISL[4][0] + 60, ISL[4][1] - ISL_H + 18, U * 1.1, t, col=dict(body=hx('#3a86ff'), head=hx('#ffd60a'), wing=hx('#1d4ed8'),
                                                                             tip=hx('#e63946'), tail=hx('#1d4ed8')), sd=8)
        for (px, py) in ((ISL[3][0] + 190, ISL[3][1] - ISL_H + 16), (ISL[5][0] + 40, ISL[5][1] - ISL_H + 16)):
            c.rectangle(px - 6, py - 10, 12, 10); c.set_source_rgb(*hx('#bc6c25')); c.fill()
            for q in range(5):
                c.new_sub_path(); c.arc(px - 8 + q * 4, py - 14 - (q % 2) * 4, 4, 0, 6.3)
            c.set_source_rgb(*hx('#52b788')); c.fill()
        owl(c, ISL[5][0] + 150, ISL[5][1] - ISL_H + 18, 1.1, t, col=hx('#adb5bd'), sd=31561)
    tops_y = ISL[0][1] + 0.6
    add(tops_y, tops1); add(ISL[3][1] + 0.6, tops2)
    # browsers between and around the bookcases
    for row, yb in enumerate((1222, 1262, 1392, 1418)):
        for k in range(8):
            x = 70 + k * 128 + rng.uniform(-20, 20)
            if rng.random() < 0.18:
                continue
            f = P(kid=(rng.random() < 0.2))
            if row == 0 and k == 2:
                f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='beanie', hatc=hx('#1b1b1f'))
            if row == 1 and k == 5:
                f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
            if row == 2 and k == 6:
                f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#9c3b12'), hat='beanie', hatc=hx('#14213d'), big=True, kid=False)
            stander(x, yb, f, ['book', 'reach', 'book', None, 'phone', 'point'], view=('back' if row % 2 == 0 else 'front'))
    for i in range(12):
        f = P(kid=(i % 4 == 1))
        y = (1236, 1300)[i % 2] + rng.uniform(-6, 6)
        walker(rng.uniform(-40, 300), rng.uniform(700, 1120), y, rng.uniform(16, 28), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'book', 'book', 'bag']), pause=rng.uniform(0.5, 2.5), pact='book')

    # =============== STORY TIME (lower left) ===============
    sx, sy = STORY
    st = dict(P(kid=False), shirt=hx('#ffb703'), hstyle='bun', hair=hx('#6c584c'), pants=hx('#264653'))
    def chair(c):
        box(c, sx - 40, sy + 150, 80, 30, 34, hx('#c1121f'), hx('#9d0208'), 31600, 1.4)
    add(sy + 179, chair)
    def storyteller(c):
        u_ = (t % 6)
        person(c, sx, sy + 170, U, st, t, sid=31601, pose='sit', view='back', act=('book' if u_ < 4 else 'wave'))
    add(sy + 172, storyteller)
    ROWS = [(sy - 72, 7, 38), (sy - 4 - 36, 7, 40), (sy - 4, 8, 40), (sy + 34, 8, 42), (sy + 70, 7, 44)]
    dec_k = 0
    for ri, (ry, n, gap) in enumerate(ROWS):
        x0 = sx - (n - 1) * gap / 2
        for k in range(n):
            x = x0 + k * gap + (ri % 2) * 10 + rng.uniform(-4, 4)
            yy = ry + rng.uniform(-3, 3)
            if abs(x - BARNEY_AT[0]) < 24 and abs(yy - BARNEY_AT[1]) < 12:
                continue
            f = P(kid=True)
            dec_k += 1
            if dec_k in (4, 15, 27):
                f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
            if dec_k == 9:
                f = dict(f, kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.3, shirt=hx('#e63946'))
            if dec_k == 20:
                f = dict(f, kid=True, kerchief=hx('#ffd60a'), stripes=(hx('#f8f9fa'), hx('#3a86ff')), shirt=hx('#3a86ff'), hat='beanie', hatc=hx('#1b1b1f'))
            if dec_k == 12:
                f = dict(f, kid=True, hat='captain', hatc=hx('#14213d'), slip=0.5, shirt=hx('#f8f9fa'))
            stander(x, yy, f, ['clap', None, 'cheer', None, 'wave', 'point'], view='front', pose='sit')
    def barney(c):
        x, y, act = barney_state(t)
        f = dict(BARNEY)
        f['slip'] = 0.8 if (act == 'telescope' and (t % 3) < 0.8) else 0.45
        person(c, x, y, U, f, t, sid=9990, view='front', pose='sit', act=act)
    items.append((lambda tt: BARNEY_AT[1], len(items), barney))
    for k, (x, y) in enumerate(((60, 1470), (70, 1650), (540, 1470), (560, 1610), (520, 1700))):
        f = P(kid=False)
        stander(x, y, f, ['phone', 'photo', None, 'clap', 'bag'], view=('front' if k % 2 else 'back'))

    # =============== COMPUTERS + PHOTOCOPIER (lower right) ===============
    def pcs(c):
        box(c, 620, 1500, 410, 30, 14, hx('#e9ecef'), hx('#adb5bd'), 31700, 1.3)
        for q in range(5):
            monitor(c, 660 + q * 80, 1472, (int(t * 2 + q) % 7) != 0, 31710 + q)
    add(1501, pcs)
    for q in range(5):
        f = P(kid=(q == 2))
        if q == 3:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d'))
        add(1530, lambda c, q=q, f=f: person(c, 660 + q * 80, 1530, U, f, t, sid=31720 + q, pose='sit', view='back', act='type'))
    def copier(c):
        box(c, 640, 1612, 70, 40, 40, hx('#dee2e6'), hx('#6c757d'), 31730, 1.3)
        if (t % 3) < 0.4:
            c.rectangle(650, 1566, 50, 4); c.set_source_rgba(0.6, 1, 0.6, 0.9); c.fill()
    add(1613, copier)
    stander(675, 1620, P(kid=False), ['paper', 'phone', None], view='back')
    for k, (x, y) in enumerate(((760, 1580), (1000, 1600), (820, 1560))):
        stander(x, y, P(kid=(k == 1)), ['book', 'bag', None, 'phone'], view=('front' if k % 2 else 'back'))
    # the book-return trolley (getaway) at the top of the ramp
    add(TROLLEY[1] + 4, lambda c: trolley_top(c, TROLLEY[0], TROLLEY[1], 1.0, 31750))
    # the security gates
    def gates(c):
        for gx in (840, 920, 1000):
            box(c, gx, 1790, 10, 20, 40, hx('#adb5bd'), hx('#6c757d'), 31760 + gx, 1.1)
    add(1811, gates)
    def pip(c):
        x = 740 + 8 * math.sin(t * 0.4)
        if t > TH + 0.4:
            person(c, x, 1716, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1716, U, PIP, t, sid=13100, act=('book' if (t % 8) < 5 else 'magnify'), view='front')
    add(1716, pip)

    # =============== LOWER CROSSING ===============
    for i in range(50):
        f = P(kid=(i % 5 == 1))
        if i in (5, 21):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 13:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        walker(rng.uniform(-60, 300), rng.uniform(500, 1000), rng.uniform(1770, 1840), rng.uniform(18, 32), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'book', 'bag', 'bags2', 'phone', 'book']), pause=rng.uniform(0, 2.0))
    for i in range(6):
        f = P(kid=(i % 3 == 0))
        walker(rng.uniform(560, 620), rng.uniform(560, 620), 1460, rng.uniform(18, 28), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'book', 'bag']), y1=rng.uniform(1700, 1760), pause=rng.uniform(0.5, 2.0))

    # =============== SQUAWK ===============
    def squawk(c):
        (x, y), st_, fc, k = squawk_state(t)
        has = True if t >= DT else False
        if st_ == 'perch':
            parrot(c, x, y, U * 1.25, t, facing=fc, has=has, sd=3)
        elif st_ == 'grab':
            parrot(c, x, y - 6, U * 1.4, t, mode='fly', facing=fc, has=True, sd=3)
        else:
            parrot(c, x, y, U * 1.4, t, mode='fly', facing=fc, has=has, sd=3)
    items.append((lambda tt: (tops_y + 0.5 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    SUS = {'redbeard': redbeard, 'barney': barney, 'marge': marge, 'squawk': squawk}
    sk, only = CFG.get('skip'), CFG.get('only')
    for _, _, fn in res:
        if sk and fn is SUS[sk]:
            continue
        if only and not (fn is ground or fn is SUS[only]):
            continue
        fn(ctx)
    scene_library.count = pid[0]
