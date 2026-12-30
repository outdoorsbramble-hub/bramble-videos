"""E14 (30 Dec 2026): the market with a PIE THIEF instead of the pirate crew (CFG crew=False).
Frame 0 shows him holding the prize pie over his head at the bakery; from scene time THIEF_HIDE on he stands in the
HOT PIES queue eating a slice. Look-alikes share his green bobble hat, orange top or yellow scarf.
Originally S2E4: the Food Market. Fixed camera (people at U = 1.01, shown at ZOOM 1.1).
Little Barney hides in an apple crate in the delivery yard (popping up with his telescope), First Mate Marge haggles
up and down the fish stall, and Captain Redbeard shuffles along the cheese stall "sampling" everything; in round 3 he
bites into the big wheel that has been glinting all along and pulls out the gold doubloon. Squawk perches on the
lamp post and swoops to steal a shiny silver teapot from the antiques stall. The delivery tricycle (the crew's
getaway) is parked by the crates."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS
from overhead2 import *
from rig import person, smooth
from base import rrect
from airport3 import sign
from mall import COLS
import pirate
from pirate import parrot, doubloon, teapot, cheese, melon, pigeon, fish
from crew2 import REDBEARD, MARGE, BARNEY, PIP

CFG = {"dog_theft": 1e9, "theft": 1e9, "tmax": 1e9, "reach": 1e9, "grab": 1e9, "crew": False}

# ---------------------------------------------------------------- the pie thief (E14)
THIEF = dict(skin=hx('#e3a87e'), hair=hx('#2b1d14'), hstyle='short', shirt=hx('#e76f51'), pants=hx('#2f3e5c'),
             hat='beanie', hatc=hx('#2b9348'), pom=True, scarf=hx('#ffd60a'), stubble=True, kid=False, big=False, coat=False)
PIE_AT = (532, 578)                  # the prize plate on the bakery counter
TH_START = (536, 652)                # where he stands at frame 0, pie over his head
THIEF_HIDE = 6.0                     # scene time from which he is in the pie queue
HIDE_AT = (778, 1090)                # his spot in the HOT PIES queue (queue slot 2)
def thief_state(st):
    """(x, y, view, facing, walk, act, holding_pie)"""
    if st >= THIEF_HIDE:
        return HIDE_AT[0], HIDE_AT[1], 'front', 1, None, 'eat', False
    if st < 2.9:
        return TH_START[0], TH_START[1], 'front', 1, None, 'carry', True
    k = (st - 2.9)
    return TH_START[0] + 34 * k, TH_START[1] + 30 * k, 'side', 1, st * 3.2, 'carry', True
def thief_pos(st):
    s_ = thief_state(st); return s_[0], s_[1]

def pie(c, x, y, s=1.0, whole=True):
    """A golden lattice pie, footprint centred on (x, y)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.save(); c.scale(1, 0.5); c.arc(0, 0, 13, 0, 6.3); c.restore()
    c.set_source_rgb(*hx('#c8823b')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.1); c.stroke()
    c.save(); c.scale(1, 0.5); c.arc(0, -1.5, 10.5, 0, 6.3); c.restore()
    c.set_source_rgb(*hx('#f2b84b')); c.fill()
    c.set_source_rgba(*hx('#a0522d'), 0.9); c.set_line_width(1.2)
    for q in (-6, 0, 6):
        c.move_to(q - 3, -5.2); c.line_to(q + 3, 4.2)
        c.move_to(q + 3, -5.2); c.line_to(q - 3, 4.2)
    c.stroke()
    c.restore()

U = 1.01
CNT_Y = 590                          # top stall counters (footprint y)
COIN = (812, 580)                    # the doubloon glinting in the big cheese wheel
FISH = (70, 1010, 360)               # fish counter x, y, width
CRATE = (250, 1590)                  # Barney's apple crate
ANT = (470, 1520, 230)               # antiques stall counter x, y, width
LAMP = (560, 1470)                   # lamp post (Squawk on top)
HIDE = (LAMP[0] + 2, LAMP[1] - 104)
GRAB = (650, 1512)                   # the silver teapot on the antiques counter
TRIKE = (380, 1752)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

# ---------------------------------------------------------------- crooks
RB_Y = 690
def _rb_loop(tc):
    per = 9.0
    u = (tc + 2.0) % per
    a, b = 700, 790
    if u < 3.0:
        return a, 1, False
    if u < 4.5:
        return a + (b - a) * smooth((u - 3.0) / 1.5), 1, True
    if u < 7.5:
        return b, -1, False
    return b + (a - b) * smooth((u - 7.5) / 1.5), -1, True

def redbeard_state(t):
    """Redbeard samples his way along the cheese counter; in round 3 he steps up to the big wheel and digs in."""
    tc = min(t, CFG['tmax'])
    r0 = CFG['reach'] - 1.6
    if tc < r0:
        x, fc, mv = _rb_loop(tc)
        return x, RB_Y, fc, mv, ('eat' if not mv else None)
    x0, _, _ = _rb_loop(r0)
    if tc < CFG['reach']:
        k = smooth((tc - r0) / 1.6)
        return x0 + (COIN[0] - 8 - x0) * k, RB_Y - 30 * k, 1, True, None
    if tc < CFG['grab']:
        return COIN[0] - 8, RB_Y - 30, 1, False, ('reach' if (tc % 0.8) < 0.5 else 'eat')
    return COIN[0] - 8, RB_Y - 30, 1, False, 'cheer'

def redbeard_pos(t):
    s = redbeard_state(t); return s[0], s[1]

MG_Y = 1094
def marge_state(t):
    """Marge haggles along the fish counter: points at the fish, walks, argues with the fishmonger, walks back."""
    tc = min(t, CFG['tmax'])
    per = 12.0
    u = (tc + 1.0) % per
    a, b = 150, 370
    if u < 3.5:
        return a, MG_Y, 1, False, 'point'
    if u < 6.5:
        return a + (b - a) * smooth((u - 3.5) / 3.0), MG_Y, 1, True, None
    if u < 10.0:
        return b, MG_Y, -1, False, ('chat' if (u % 1.4) < 0.8 else 'point')
    return b + (a - b) * smooth((u - 10.0) / 2.0), MG_Y, -1, True, None

def marge_pos(t):
    s = marge_state(t); return s[0], s[1]

def barney_state(t):
    """Barney sits low in the apple crate; every 6 s he pops up with his telescope for a look round, then ducks."""
    tc = min(t, CFG['tmax'])
    u = (tc + 2.0) % 6.0
    up = 1.0 <= u < 3.2
    return CRATE[0], CRATE[1], up

def barney_pos(t):
    x, y, up = barney_state(t)
    return x, y + (0 if up else 8)

def squawk_state(tt):
    """Squawk sits on the lamp post; in round 3 he swoops to the antiques counter, grabs the teapot and flies back."""
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    fly = 1.3
    if tc < TH - fly:
        return HIDE, 'perch', 1, 0.0
    if tc < TH:
        k = smooth((tc - (TH - fly)) / fly)
        x = HIDE[0] + (GRAB[0] - HIDE[0]) * k; y = HIDE[1] + (GRAB[1] - HIDE[1]) * k - 70 * math.sin(k * math.pi)
        return (x, y), 'fly', 1, k
    if tc < TH + 0.35:
        return GRAB, 'grab', 1, 1.0
    if tc < TH + 0.35 + fly:
        k = smooth((tc - TH - 0.35) / fly)
        x = GRAB[0] + (HIDE[0] - GRAB[0]) * k; y = GRAB[1] + (HIDE[1] - GRAB[1]) * k - 70 * math.sin(k * math.pi)
        return (x, y), 'fly', -1, k
    return HIDE, 'perch', -1, 0.0

# ---------------------------------------------------------------- props
def crate(c, x, y, w, d, h, sd, fill=None, front_only=False):
    """An open wooden crate, footprint centred on x, front edge at y. fill: produce colour heaped inside."""
    x0 = x - w / 2
    if not front_only:
        shape(c, rect_pts(x0, y - d - h, w, d, 6), hx('#7f5539'), sd, 0.4, 1.3)        # inside/back
        if fill:
            r = random.Random(sd)
            for q in range(int(w / 7)):
                c.new_sub_path(); c.arc(x0 + 5 + r.uniform(0, w - 10), y - h - d * r.uniform(0.15, 0.85), 4.2, 0, 6.3)
            c.set_source_rgb(*hx(fill)); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
        return
    shape(c, rect_pts(x0, y - h, w, h, 6), hx('#b08968'), sd + 1, 0.4, 1.3)            # front slats
    c.set_source_rgba(*INKC, 0.45); c.set_line_width(0.8)
    for q in range(1, 3):
        c.move_to(x0 + 2, y - h + q * h / 3); c.line_to(x0 + w - 2, y - h + q * h / 3)
    c.stroke()

def lamp_post(c, x, y, sd):
    shadow_ell(c, x + 3, y + 2, 14, 4)
    c.rectangle(x - 3, y - 96, 6, 96); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    c.rectangle(x - 7, y - 8, 14, 8); c.fill()
    shape(c, [(x - 11, y - 96), (x + 11, y - 96), (x + 7, y - 112), (x - 7, y - 112)], hx('#ffe8a3'), sd, 0.2, 1.4)
    c.rectangle(x - 12, y - 100, 24, 4); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    sign(c, x - 42, y - 70, 84, 18, "MARKET", hx('#386641'), sd=sd + 1, size=9, posts=False)

def trike_top(c, x, y, s, sd):
    """The market's delivery tricycle: cargo box in front, saddle and back wheel behind."""
    c.save(); c.translate(x, y); c.scale(s, s)
    shadow_ell(c, 4, 4, 70, 12)
    for wx in (-44, 26):
        c.save(); c.translate(wx, 0); c.scale(1, 0.4); c.arc(0, 0, 13, 0, 6.3); c.restore()
        c.set_source_rgb(*INKC); c.set_line_width(3); c.stroke()
    c.save(); c.translate(60, 0); c.scale(1, 0.4); c.arc(0, 0, 13, 0, 6.3); c.restore(); c.set_source_rgb(*INKC); c.set_line_width(3); c.stroke()
    box(c, -56, -6, 72, 26, 34, hx('#ffd166'), hx('#2a9d8f'), sd, 1.3)
    c.move_to(16, -12); c.line_to(60, -14); c.line_to(64, -34); c.set_source_rgb(*hx('#343a40')); c.set_line_width(3); c.stroke()
    c.move_to(56, -36); c.line_to(72, -32); c.set_line_width(3.5); c.stroke()
    c.save(); c.translate(42, -24); c.scale(1, 0.5); c.arc(0, 0, 7, 0, 6.3); c.restore(); c.set_source_rgb(*hx('#1b1b1f')); c.fill()
    c.restore()
    txt(c, "FRESH VEG", x - 20 * s, y - 26 * s, 9, (1, 1, 1))

def awning(c, x0, w, y0, y1, c1, c2, sd):
    n = max(4, int(w / 26)); sw = w / n
    for q in range(n):
        c.rectangle(x0 + q * sw, y0, sw, y1 - y0); c.set_source_rgb(*hx(c1 if q % 2 == 0 else c2)); c.fill()
    for q in range(n):
        c.new_sub_path(); c.arc(x0 + q * sw + sw / 2, y1, sw / 2, 0, math.pi); c.set_source_rgb(*hx(c1 if q % 2 == 0 else c2)); c.fill()
    c.rectangle(x0, y0, w, y1 - y0); c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
    c.rectangle(x0, y0, w, 8); c.set_source_rgba(0, 0, 0, 0.18); c.fill()

STALLS = [  # x0, w, name, awning colours, sign colour
    (0, 200, "FRUIT & VEG", ('#2d6a4f', '#f1faee'), '#2d6a4f'),
    (200, 210, "FLOWERS", ('#ff70a6', '#fff0f6'), '#c9184a'),
    (410, 220, "BAKERY", ('#bc6c25', '#fefae0'), '#99582a'),
    (630, 230, "CHEESE", ('#ffd166', '#fffbe6'), '#e09f3e'),
    (860, 220, "HONEY", ('#e76f51', '#fff3e6'), '#9c6644'),
]

_BASE = {}
def base_surface():
    """Static cobbles, gutters and aisle markings, drawn once and reused every frame."""
    if 'g' in _BASE:
        return _BASE['g']
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#b9ae9b')); c.fill()
    r = random.Random(4)
    for row, y in enumerate(range(380, 1900, 22)):
        off = (row % 2) * 17
        for x in range(-34 + off, W, 34):
            v = r.uniform(-0.05, 0.05)
            c.rectangle(x + 1.5, y + 1.5, 31, 19); c.set_source_rgb(0.7 + v, 0.665 + v, 0.6 + v); c.fill()
    for y0, y1 in ((740, 920), (1310, 1440)):            # smoother paved aisles
        c.rectangle(0, y0, W, y1 - y0); c.set_source_rgba(*hx('#d6cfc2'), 0.55); c.fill()
        c.rectangle(0, y0, W, 4); c.rectangle(0, y1 - 4, W, 4); c.set_source_rgba(*hx('#8d8270'), 0.6); c.fill()
    s.flush(); _BASE['g'] = s
    return s

# ---------------------------------------------------------------- scene
def scene_market(ctx, t=0.0, seed=91):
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

    grabbed = t >= CFG['grab']
    # =============== GROUND ===============
    def ground(c):
        c.set_source_surface(base_surface(), 0, 0); c.paint()
        for x0, w, name, (c1, c2), sc in STALLS:
            awning(c, x0 + 4, w - 8, 420, 540, c1, c2, 23000 + x0)
    add(-10, ground)

    # =============== TOP STALL ROW ===============
    r_ = random.Random(31)
    keepers = [dict(P(kid=False), shirt=hx('#2d6a4f'), hat='cap', hatc=hx('#2d6a4f')),
               dict(P(kid=False), shirt=hx('#ff70a6'), hstyle='bun'),
               dict(P(kid=False), shirt=hx('#f8f9fa'), hat='beanie', hatc=hx('#f8f9fa'), mood=(None if CFG['crew'] else 'o')),
               dict(P(kid=False), shirt=hx('#f8f9fa'), beard=True, hair=hx('#b5501c'), hat='flat', hatc=hx('#f8f9fa'), big=True),  # red-bearded cheesemonger
               dict(P(kid=False), shirt=hx('#e9c46a'), hstyle='pony')]
    for k, (x0, w, name, cols, sc) in enumerate(STALLS):
        kx = x0 + w / 2 + (30 if k == 3 else -20)
        add(CNT_Y - 6, lambda c, kx=kx, k=k: person(c, kx, CNT_Y - 6, U, keepers[k], t, sid=23100 + k, view='front',
                                                   act=('point' if (k == 2 and not CFG['crew']) else 'serve' if (t + k * 1.7) % 6 < 3 else ('point' if k != 3 else 'tray'))))
    def counters(c):
        for k, (x0, w, name, cols, sc) in enumerate(STALLS):
            box(c, x0 + 10, CNT_Y, w - 20, 36, 26, hx('#e9dcc9'), hx('#8d6e4f'), 23200 + k, 1.4)
            sign(c, x0 + w / 2 - 62, CNT_Y + 4, 124, 20, name, hx(sc), sd=23250 + k, size=10, posts=False)
            yt = CNT_Y - 26 + 6
            r = random.Random(40 + k)
            if name == "FRUIT & VEG":
                for q in range(4):
                    c.save(); c.translate(x0 + 30 + q * 16, yt + 6); c.scale(1.3, 1); c.arc(0, 0, 7, 0, 6.3); c.restore()
                    c.set_source_rgb(*hx('#f77f00')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
                for q in range(16):
                    c.new_sub_path(); c.arc(x0 + 100 + (q % 8) * 9, yt + (q // 8) * 9, 4.2, 0, 6.3)
                c.set_source_rgb(*hx('#d62828')); c.fill()
                for q in range(8):
                    c.new_sub_path(); c.arc(x0 + 104 + q * 9, yt + 18, 4.2, 0, 6.3)
                c.set_source_rgb(*hx('#80b918')); c.fill()
            elif name == "FLOWERS":
                for q in range(18):
                    c.new_sub_path(); c.arc(x0 + 24 + q * 9.5, yt + 4 + 6 * (q % 2), 5, 0, 6.3)
                    c.set_source_rgb(*hx(['#ff4d6d', '#ffd60a', '#ffffff', '#9d4edd', '#ff9f1c'][q % 5])); c.fill()
            elif name == "BAKERY":
                # the prize stand: empty plate and a rosette once the pie is gone
                c.save(); c.translate(PIE_AT[0], PIE_AT[1]); c.scale(1, 0.5); c.arc(0, 0, 17, 0, 6.3); c.restore()
                c.set_source_rgb(*hx('#f8f9fa')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1); c.stroke()
                for q in range(8):
                    a_ = q * 0.785
                    c.new_sub_path(); c.arc(PIE_AT[0] + 26 + 5 * math.cos(a_), PIE_AT[1] - 10 + 5 * math.sin(a_), 3.2, 0, 6.3)
                c.set_source_rgb(*hx('#1d4ed8')); c.fill()
                c.arc(PIE_AT[0] + 26, PIE_AT[1] - 10, 4.5, 0, 6.3); c.set_source_rgb(*hx('#ffd60a')); c.fill()
                for q in (-1, 1):
                    c.move_to(PIE_AT[0] + 26 + 2 * q, PIE_AT[1] - 6); c.line_to(PIE_AT[0] + 26 + 4 * q, PIE_AT[1] + 4)
                c.set_source_rgb(*hx('#1d4ed8')); c.set_line_width(2.4); c.stroke()
                for q in [0, 1, 2, 5, 6]:
                    c.save(); c.translate(x0 + 34 + q * 24, yt + 6 + 4 * (q % 2)); c.rotate(0.3); c.scale(1, 0.45); c.arc(0, 0, 10, 0, 6.3); c.restore()
                    c.set_source_rgb(*hx('#d4a373')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
            elif name == "CHEESE":
                for q, (cx_, rr_) in enumerate(((x0 + 34, 13), (x0 + 66, 11), (x0 + 96, 14), (x0 + 128, 10), (x0 + 152, 12), (x0 + 210, 11))):
                    cheese(c, cx_, yt + 8 + (q % 2) * 3, rr_, col=hx(['#ffd166', '#fff3b0', '#f4a261'][q % 3]), wedge=(q == 2), sd=q)
                # the big wheel with the doubloon in it
                cheese(c, COIN[0], COIN[1], 18, col=hx('#ffe066'), bite=grabbed, sd=9)
                if not grabbed and CFG['crew']:
                    c.save(); c.rectangle(COIN[0] - 14, COIN[1] - 6, 28, 16); c.clip()
                    doubloon(c, COIN[0] + 4, COIN[1] + 6, 6.0, t, glow=0.35 + 0.3 * math.sin(t * 3))
                    c.restore()
                for q in range(3):           # sample cubes on cocktail sticks
                    c.rectangle(x0 + 176 + q * 7, yt - 2, 5, 5); c.set_source_rgb(*hx('#fff3b0')); c.fill()
            else:
                for q in range(9):
                    c.save(); c.translate(x0 + 34 + q * 18, yt + 6); rrect(c, -6, -8, 12, 14, 3); c.restore()
                    c.set_source_rgb(*hx('#ffb703')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.7); c.stroke()
    add(CNT_Y + 1, counters)

    # shoppers along the top stalls (two loose rows), with Redbeard's look-alikes near the cheese
    TX = [40, 92, 150, 232, 282, 336, 392, 450, 506, 560, 612, 668, 760, 858, 908, 960, 1018]
    for k, x in enumerate(TX):
        f = P(kid=(k in (3, 9, 15)))
        if abs(x - TH_START[0]) < 50 and not CFG['crew']:
            continue                  # leave the thief a clear spot at the bakery
        if k == 11:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), big=True, kid=False)
        if k == 13:
            f = dict(f, coat=True, shirt=hx('#7f4f24'), beard=True, hair=hx('#b5501c'), hat='top', hatc=hx('#1b1b1f'), kid=False)
        if k == 6:
            f = dict(f, coat=True, shirt=hx('#ae2012'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        y = 672 + (k % 3) * 9
        stander(x + rng.uniform(-5, 5), y, f, ['point', 'bag', None, 'eat', 'phone', 'chat', 'serve'],
                view=('front' if k % 4 == 1 else 'back'))
    for k in range(13):
        f = P(kid=(k % 5 == 3)); x = 60 + k * 76 + rng.uniform(-10, 10)
        if 700 < x < 830 or (abs(x - TH_START[0]) < 45 and not CFG['crew']):
            continue
        if k == 4:
            f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#9c3b12'), hat='beanie', hatc=hx('#14213d'), big=True, kid=False)
        stander(x, 724 + (k % 2) * 6, f, ['bag', None, 'phone', 'coffee', 'chat', 'eat'], view='back')
    def redbeard(c):
        x, y, fc, mv, act = redbeard_state(t)
        person(c, x, y, U, REDBEARD, t, sid=9970, view=('side' if mv else 'back' if act == 'reach' else 'front'), facing=fc,
               walk=(t * 2.6) if mv else None, act=act)
        if act == 'cheer':
            doubloon(c, x + 2, y - 70, 6.0, t, glow=0.6)
    items.append((lambda tt: redbeard_pos(tt)[1], len(items), redbeard))
    def thief(c):
        x, y, v, fc, wk, act, holding = thief_state(t)
        person(c, x, y, U, THIEF, t, sid=9990, view=v, facing=fc, walk=wk, act=act)
        if holding:
            bob = 2.5 * math.sin(t * 7 * 2.5) if wk is not None else 0
            pie(c, x + (fc * 2 if v == 'side' else 0), y - 82 * U + bob * 0.3, 1.05 * U)
    items.append((lambda tt: thief_pos(tt)[1], len(items), thief))
    # look-alikes (each shares one or two things with him, never all three)
    LOOK = [((150, 706), dict(THIEF, scarf=None, skin=hx('#c58c5c'), hstyle='long'), ['eat', 'phone', None], 'front'),       # hat + top
            ((228, 1182), dict(THIEF, hat='cap', hatc=hx('#1b1b1f'), pom=False, stubble=False, hair=hx('#5a3825')), ['chat', 'bag', None], 'front'),  # top + scarf
            ((914, 1600), dict(THIEF, shirt=hx('#277da1'), beard=True, stubble=False), ['bag', 'point', None], 'front'),   # hat + scarf
            ((470, 1062), dict(THIEF, scarf=None, shirt=hx('#f4a261'), skin=hx('#f6d2b4')), ['eat', 'chat', None], 'front'),  # hat + paler orange
            ((880, 1190), dict(THIEF, hat='none', pom=False, hstyle='bob', hair=hx('#d4a73a')), ['eat', 'drink'], 'back'),  # top + scarf, sitting
            ((170, 1600), dict(THIEF, scarf=hx('#e9c46a'), shirt=hx('#e76f51'), hatc=hx('#43aa8b'), kid=False), ['phone', 'bag'], 'front')]
    for (lx, ly), lf, la, lv in LOOK:
        if (lx, ly) == (880, 1190):
            pid[0] += 1; s9 = pid[0]; at9 = routine(s9, la)
            add(ly, lambda c, lx=lx, ly=ly, lf=lf, s9=s9, at9=at9: person(c, lx, ly, U, lf, t, sid=s9, pose='sit', act=at9(t), view='back'))
        else:
            stander(lx, ly, lf, la, view=lv)

    # =============== MAIN AISLE (two-way flow), juggler ===============
    for i in range(48):
        f = P(kid=(i % 6 == 2))
        if i in (7, 23):
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False, hstyle='pony')
        if i in (14,):
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), kid=False)
        if i in (30,):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        right = i % 2 == 0
        y = 768 + (i * 17) % 130
        flow(-60 if right else W + 60, W + 60 if right else -60, y, rng.uniform(16, 30), rng.uniform(0, 80), f,
             act=rng.choice([None, None, 'bag', 'bags2', 'phone', 'chat', 'coffee', 'eat']))
    jg = dict(P(kid=False), shirt=hx('#7b2cbf'), pants=hx('#ffd60a'), hat='top', hatc=hx('#7b2cbf'))
    def juggler(c):
        jx, jy = 560, 832
        person(c, jx, jy, U, jg, t, sid=23300, view='front', act='catch')
        for q in range(3):
            ph = (t * 1.6 + q / 3) % 1
            bx = jx - 12 + 24 * ph if int(t * 1.6 + q / 3) % 2 == 0 else jx + 12 - 24 * ph
            by = jy - 60 - 40 * math.sin(ph * math.pi)
            c.arc(bx, by, 3.2, 0, 6.3); c.set_source_rgb(*hx(['#e63946', '#ffd60a', '#4cc9f0'][q])); c.fill_preserve()
            c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
    add(832, juggler)

    # =============== FISH STALL (with Marge) ===============
    fx0, fy0, fw = FISH
    for k in range(2):
        fm = dict(P(kid=False), shirt=hx('#f8f9fa'), pants=hx('#264653'), hat=('bandana' if k == 0 else 'cap'),
                  hatc=hx('#1d4ed8' if k == 0 else '#264653'))
        add(fy0 - 22, lambda c, k=k, fm=fm: person(c, fx0 + 90 + k * 170, fy0 - 22, U, fm, t, sid=23400 + k, view='front',
                                                    act=('serve' if (t + k * 2) % 5 < 2.5 else 'point')))
    def fish_counter(c):
        box(c, fx0, fy0, fw, 40, 30, hx('#e0fbfc'), hx('#3d5a80'), 23410, 1.4)
        r = random.Random(77)
        for q in range(16):
            fish(c, fx0 + 22 + (q % 8) * 42, fy0 - 20 + (q // 8) * 14, 1.6, hx(['#adb5bd', '#ced4da', '#f4a261', '#8d99ae'][q % 4]), facing=(1 if q % 2 else -1), t=0, sd=q)
        for q in range(6):
            c.save(); c.translate(fx0 + 30 + q * 56, fy0 - 2); c.scale(1, 0.5); c.arc(0, 0, 4, 0, 6.3); c.restore()
            c.set_source_rgb(*hx('#ffd6a5')); c.fill()
        sign(c, fx0 + fw / 2 - 70, fy0 + 14, 140, 20, "FRESH FISH", hx('#3d5a80'), sd=23411, size=10, posts=False)
    add(fy0 + 41, fish_counter)
    # fish queue and browsers, with Marge's look-alikes
    for k, x in enumerate((96, 210, 262, 318, 420, 470)):
        f = P(kid=(k == 4))
        if k == 1:
            f = dict(f, hat='bandana', hatc=hx('#e63946'), bspots=hx('#ffffff'), hoop=True, kid=False, hstyle='pony')
        if k == 3:
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hstyle='pony', kid=False)
        stander(x, 1088 + (k % 2) * 10, f, ['point', 'bag', None, 'chat', 'phone'], view=('back' if k % 2 else 'front'))
    for k, x in enumerate((130, 250, 360)):
        f = P(kid=False)
        if k == 2:
            f = dict(f, hat='bandana', hatc=hx('#c1121f'), bspots=hx('#ffffff'), kid=False)
        stander(x + rng.uniform(-8, 8), 1132 + (k % 2) * 8, f, ['bag', None, 'phone', 'coffee'], view='back')
    def marge(c):
        x, y, fc, mv, act = marge_state(t)
        person(c, x, y, U, MARGE, t, sid=9960, view=('side' if mv else 'back'), facing=fc, walk=(t * 2.0) if mv else None, act=act)
    items.append((lambda tt: MG_Y, len(items), marge))
    # a seagull eyeing the fish
    add(fy0 - 34, lambda c: parrot(c, fx0 + fw - 14, fy0 - 34, U * 1.0, t, facing=-1, col=dict(body=hx('#f8f9fa'), head=hx('#f8f9fa'),
                                   wing=hx('#adb5bd'), tip=hx('#495057'), tail=hx('#adb5bd'), beak=hx('#ffb703')), sd=12))

    # =============== FOOD TRUCK + PICNIC BENCHES (right middle) ===============
    def truck(c):
        box(c, 650, 1000, 340, 46, 50, hx('#f1faee'), hx('#e63946'), 23500, 1.6)
        rrect(c, 700, 962, 210, 10, 4); c.set_source_rgb(*hx('#adb5bd')); c.fill()
        rrect(c, 716, 1004, 170, 30, 5); c.set_source_rgb(*hx('#1b1b1f')); c.fill()
        sign(c, 900, 1008, 80, 20, "HOT PIES", hx('#ffb703'), fg=INKC, sd=23501, size=9, posts=False)
        for q in range(3):
            c.new_sub_path(); c.arc(960 + 8 * math.sin(t * 2 + q), 930 - ((t * 25 + q * 14) % 40), 5 + q, 0, 6.3)
        c.set_source_rgba(1, 1, 1, 0.45); c.fill()
    vend = dict(P(kid=False), shirt=hx('#e63946'), hat='cap', hatc=hx('#e63946'))
    add(1047, truck)
    add(1048, lambda c: (c.save(), c.rectangle(700, 900, 200, 134), c.clip(),
                         person(c, 800, 1034, U, vend, t, sid=23502, view='front', act=('serve' if (t % 4) < 2 else 'type')), c.restore()))
    for q in range(7):
        f = P(kid=(q in (2, 5)))
        if q == 3:
            f = dict(f, kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.2, shirt=hx('#e63946'))
        if q == 2:
            continue                  # the thief's slot (HIDE_AT)
        stander(690 + q * 44 + (8 if q > 2 else -6), 1088 + (q % 2) * 8, f, ['phone', None, 'chat', 'bag', 'point'], view='back')
    for b, (bx, by) in enumerate(((640, 1180), (830, 1180), (640, 1268), (830, 1268))):
        def bench(c, bx=bx, by=by, b=b):
            shape(c, rect_pts(bx, by - 14, 150, 22, 6), hx('#a47148'), 23600 + b, 0.4, 1.2)
            for q in range(3):
                c.save(); c.translate(bx + 30 + q * 44, by - 4); c.scale(1, 0.55); c.arc(0, 0, 6, 0, 6.3); c.restore()
                c.set_source_rgb(*hx(['#f8f9fa', '#ffd166', '#e9c46a'][q])); c.fill()
        add(by - 2, bench)
        for s_ in range(4):
            if rng.random() < 0.12:
                continue
            f = P(kid=(rng.random() < 0.3)); pid[0] += 1; s = pid[0]; at = routine(s, ['eat', 'drink', 'chat', 'coffee', 'phone', 'eat'])
            sx_ = bx + 20 + s_ * 38; sy_ = by - 18 if s_ % 2 == 0 else by + 14
            add(sy_, lambda c, sx_=sx_, sy_=sy_, f=f, s=s, at=at, s_=s_: person(c, sx_, sy_, U, f, t, sid=s, pose='sit', act=at(t),
                                                                              view=('back' if s_ % 2 == 0 else 'front')))
    # pigeons pecking under the benches
    for k, (px, py) in enumerate(((610, 1230), (700, 1312), (1000, 1222), (560, 1300))):
        add(py, lambda c, px=px, py=py, k=k: pigeon(c, px + 6 * math.sin(t * 0.7 + k), py, U * 1.2, t, sd=23700 + k, facing=(-1 if k % 2 else 1)))

    # a fiddler busking with a little crowd (open space under the fish stall)
    bk = dict(P(kid=False), shirt=hx('#264653'), hat='flat', hatc=hx('#bc6c25'), beard=True, hair=hx('#6c584c'))
    add(1228, lambda c: person(c, 330, 1228, U, bk, t, sid=23750, view='front', act=('wave' if (t % 1.2) < 0.6 else 'clap')))
    add(1240, lambda c: (shape(c, ell_pts(366, 1238, 14, 6, 10), hx('#6f4518'), 23751, 0.2, 1.0),
                         [doubloon(c, 362 + q * 5, 1237, 2.2, t, a=0.0) for q in range(0)]))
    for k in range(12):
        a = math.pi * (0.15 + 0.7 * k / 11)
        x = 330 + 150 * math.cos(a) * (1 if k % 2 else 1); y = 1236 + 62 * math.sin(a) - 10
        f = P(kid=(k % 4 == 1))
        if k == 5:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='beanie', hatc=hx('#1b1b1f'))
        if k == 8:
            f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#c1440e'), hat='flat', hatc=hx('#1b1b1f'), kid=False)
        stander(x, y, f, ['clap', 'cheer', 'photo', None, 'eat', 'clap'], view='back')
    for k in range(8):
        f = P(kid=(k % 3 == 1))
        if k == 3:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        stander(80 + k * 64 + rng.uniform(-8, 8), 1180 + (k % 2) * 30 + (40 if 240 < 80 + k * 64 < 430 else 0), f,
                ['phone', 'bag', None, 'chat', 'eat', 'coffee'], view=('front' if k % 2 else 'back'))
    for k, (x, y) in enumerate(((480, 990), (530, 1020), (590, 960), (470, 1060), (560, 1090), (610, 1040))):
        f = P(kid=(k == 2))
        stander(x, y, f, ['bag', 'phone', None, 'eat', 'chat'], view=('front' if k % 2 else 'back'))

    # =============== SECOND AISLE ===============
    for i in range(30):
        f = P(kid=(i % 5 == 1))
        if i == 6:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 11:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        y = 1330 + (i * 23) % 100
        walker(rng.uniform(-60, 400), rng.uniform(640, 1140), y, rng.uniform(20, 34), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'bags2', 'coffee', 'chat', 'eat']), pause=rng.uniform(0, 2.0))

    # =============== DELIVERY YARD: crates (with Barney) ===============
    STACK = [(110, 1520, '#d62828'), (160, 1520, '#f77f00'), (110, 1590, '#80b918'), (180, 1640, '#ffd60a'),
             (320, 1530, '#f77f00'), (370, 1530, '#d62828'), (330, 1640, '#80b918'), (420, 1600, '#d62828')]
    for k, (cx_, cy_, col) in enumerate(STACK):
        add(cy_ - 1, lambda c, cx_=cx_, cy_=cy_, col=col, k=k: crate(c, cx_, cy_, 44, 26, 18, 23800 + k * 3, fill=col))
        add(cy_ + 0.5, lambda c, cx_=cx_, cy_=cy_, k=k: crate(c, cx_, cy_, 44, 26, 18, 23800 + k * 3, front_only=True))
    # Barney's crate (back first, Barney inside, then the front slats over his legs)
    bx_, by_ = CRATE
    add(by_ - 30, lambda c: crate(c, bx_, by_ + 4, 50, 28, 20, 23900, fill='#d62828'))
    def barney(c):
        x, y, up = barney_state(t)
        f = dict(BARNEY)
        f['slip'] = 0.85 if (up and (t % 3) < 0.8) else 0.45
        if up:
            person(c, x, y - 4, U, f, t, sid=9990, view='front', act='telescope')
        else:
            person(c, x, y + 4, U, f, t, sid=9990, view='front', pose='sit', act='eat')
    items.append((lambda tt: CRATE[1] + 1, len(items), barney))
    add(by_ + 2, lambda c: crate(c, bx_, by_ + 4, 50, 28, 20, 23900, front_only=True))
    # a decoy kid in a captain's hat sitting in the next crate, and kids perched on crates
    dk = dict(P(kid=True), kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.3, shirt=hx('#3a86ff'), stripes=None)
    add(1560, lambda c: crate(c, 420, 1530 + 30, 46, 26, 18, 23910, fill='#80b918'))
    add(1561, lambda c: person(c, 420, 1562, U, dk, t, sid=23911, view='front', pose='sit', act=('eat' if (t % 5) < 3 else 'wave')))
    add(1562, lambda c: crate(c, 420, 1560, 46, 26, 18, 23910, front_only=True))
    for k, (x, y, kidf) in enumerate(((160, 1590, 'stripes'), (340, 1592, 'kerchief'), (110, 1660, 'stripes2'))):
        f = P(kid=True)
        if kidf == 'stripes':
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        elif kidf == 'kerchief':
            f = dict(f, kid=True, kerchief=hx('#ffd60a'), stripes=(hx('#f8f9fa'), hx('#3a86ff')), shirt=hx('#3a86ff'), hat='beanie', hatc=hx('#1b1b1f'))
        else:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d'))
        stander(x, y, f, ['eat', 'wave', None, 'point', 'cheer'], view='front')
    # a porter pushing a sack trolley of melons, and parents loading bags
    po = dict(P(kid=False), shirt=hx('#6c584c'), hat='flat', hatc=hx('#3a3a3a'))
    walker(80, 470, 1700, 22, 0.0, po, U, act='push', pause=2.0)
    for k, (x, y) in enumerate(((60, 1560), (230, 1660), (470, 1690))):
        stander(x, y, P(kid=False), ['bag', 'bags2', 'phone', 'carry', None], view=('front' if k % 2 else 'back'))
    # the delivery tricycle (getaway), with a few melons in the box
    add(TRIKE[1] + 4, lambda c: trike_top(c, TRIKE[0], TRIKE[1], 1.0, 23950))
    add(TRIKE[1] + 5, lambda c: [melon(c, TRIKE[0] - 40 + q * 18, TRIKE[1] - 40 - (q % 2) * 4, 7) for q in range(3)])

    # =============== ANTIQUES STALL (teapot) + lamp post (Squawk) ===============
    ax0, ay0, aw = ANT
    an = dict(P(kid=False), shirt=hx('#6d597a'), hat='flat', hatc=hx('#3a3a3a'), shades=None)
    def ant_keeper(c):
        x, y = ax0 + 70, ay0 - 22
        if t > DT + 0.1:
            person(c, x, y, U, dict(an, mood='o'), t, sid=24002, act='point', view='front', pose=('jump' if (t - DT) % 0.6 < 0.3 else 'stand'))
            if t < DT + 3.2:
                pop(c, "HEY!", x + 4, y - 86, PAL['red'], 13)
        else:
            person(c, x, y, U, an, t, sid=24002, act=('paper' if (t % 7) < 4 else 'point'), view='front')
    add(ay0 - 22, ant_keeper)
    def antiques(c):
        box(c, ax0, ay0, aw, 36, 26, hx('#e9dcc9'), hx('#6d597a'), 24000, 1.4)
        sign(c, ax0 + aw / 2 - 60, ay0 + 4, 120, 20, "ANTIQUES", hx('#6d597a'), sd=24001, size=10, posts=False)
        yt = ay0 - 14
        for q in range(4):        # clocks and brass bits
            c.arc(ax0 + 22 + q * 26, yt, 7, 0, 6.3); c.set_source_rgb(*hx(['#e9c46a', '#adb5bd', '#bc6c25', '#e9c46a'][q])); c.fill_preserve()
            c.set_source_rgb(*INKC); c.set_line_width(0.7); c.stroke()
        teapot(c, ax0 + 140, yt + 6, 1.15, t, col=hx('#bc6c25'))          # a copper teapot (stays)
        if t < DT:
            teapot(c, GRAB[0], GRAB[1] + 6, 1.3, t)                        # the shiny silver one
        teapot(c, ax0 + 210, yt + 6, 1.1, t + 1, col=hx('#e9c46a'))
    add(ay0 + 37, antiques)
    # a toy parrot on the antiques stall (blue and yellow)
    add(ay0 + 38, lambda c: parrot(c, ax0 + 112, ay0 - 12, U * 0.9, t, col=dict(body=hx('#3a86ff'), head=hx('#ffd60a'), wing=hx('#1d4ed8'),
                                                                              tip=hx('#e63946'), tail=hx('#1d4ed8')), sd=8))
    for k, (x, y) in enumerate(((500, 1580), (560, 1592), (630, 1584), (690, 1594), (600, 1630))):
        f = P(kid=(k == 4))
        if k == 2:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        stander(x, y, f, ['point', 'photo', None, 'bag', 'chat'], view='back')
    add(LAMP[1], lambda c: lamp_post(c, LAMP[0], LAMP[1], 24100))

    # =============== VEG ISLAND (lower right) and the coffee cart with Pip ===============
    def veg(c):
        box(c, 780, 1520, 230, 40, 28, hx('#e9dcc9'), hx('#2d6a4f'), 24200, 1.4)
        sign(c, 835, 1526, 120, 20, "MELONS 2 FOR 1", hx('#2d6a4f'), sd=24201, size=9, posts=False)
        for q in range(10):                                         # the melon pyramid
            row = 0 if q < 5 else (1 if q < 8 else 2)
            i_ = q - (0, 5, 8)[row]
            melon(c, 812 + i_ * 18 + row * 9, 1504 - row * 11, 8.5)
        for q in range(8):
            c.save(); c.translate(920 + (q % 4) * 18, 1500 + (q // 4) * 12); c.scale(1.2, 1); c.arc(0, 0, 7, 0, 6.3); c.restore()
            c.set_source_rgb(*hx(['#ffb703', '#90be6d'][q % 2])); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.7); c.stroke()
    vk = dict(P(kid=False), shirt=hx('#2d6a4f'), hat='cap', hatc=hx('#ffb703'))
    add(1474, lambda c: person(c, 880, 1474, U, vk, t, sid=24202, view='front', act=('serve' if (t % 5) < 2.5 else 'wave')))
    add(1561, veg)
    for k, x in enumerate((790, 850, 920, 980)):
        f = P(kid=(k == 1))
        stander(x, 1590 + (k % 2) * 10, f, ['bag', 'point', None, 'phone', 'carry'], view='back')
    def coffee_cart(c):
        box(c, 850, 1700, 130, 40, 40, hx('#fefae0'), hx('#6f4518'), 24300, 1.4)
        sign(c, 862, 1704, 106, 20, "COFFEE", hx('#6f4518'), sd=24301, size=10, posts=False)
        for q in range(3):
            c.new_sub_path(); c.arc(900 + q * 14 + 4 * math.sin(t * 2 + q), 1640 - ((t * 20 + q * 9) % 30), 4, 0, 6.3)
        c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    ba = dict(P(kid=False), shirt=hx('#6f4518'), hat='beanie', hatc=hx('#6f4518'))
    add(1672, lambda c: person(c, 915, 1672, U, ba, t, sid=24302, view='front', act=('serve' if (t % 6) < 3 else 'type')))
    add(1741, coffee_cart)
    def pip(c):
        x = 790 + 8 * math.sin(t * 0.4)
        if t > TH + 0.4:
            person(c, x, 1760, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1760, U, PIP, t, sid=13100, act=('coffee' if (t % 8) < 5 else 'magnify'), view='front')
    add(1760, pip)
    for k, (x, y) in enumerate(((700, 1720), (1000, 1770), (650, 1790))):
        stander(x, y, P(kid=(k == 2)), ['coffee', 'phone', None, 'chat'], view=('front' if k % 2 else 'back'))

    # =============== LOWER CROSSING ===============
    for i in range(40):
        f = P(kid=(i % 5 == 1))
        if i in (4, 19):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 12:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        walker(rng.uniform(-60, 400), rng.uniform(560, 1140), rng.uniform(1790, 1850), rng.uniform(20, 36), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'bags2', 'coffee', 'chat', 'carry']), pause=rng.uniform(0, 2.0))
    for i in range(6):
        f = P(kid=(i % 3 == 0))
        walker(rng.uniform(500, 740), rng.uniform(500, 740), 1660, rng.uniform(22, 34), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']), y1=rng.uniform(1740, 1830), pause=rng.uniform(0.5, 2.0))

    # =============== SQUAWK ===============
    def squawk(c):
        (x, y), st_, fc, k = squawk_state(t)
        has = 'teapot' if t >= DT else False
        if st_ == 'perch':
            parrot(c, x, y, U * 1.25, t, facing=fc, has=has, sd=3)
        elif st_ == 'grab':
            parrot(c, x, y - 6, U * 1.4, t, mode='fly', facing=fc, has='teapot', sd=3)
        else:
            parrot(c, x, y, U * 1.4, t, mode='fly', facing=fc, has=has, sd=3)
    items.append((lambda tt: (LAMP[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    SUS = {'redbeard': redbeard, 'barney': barney, 'marge': marge, 'squawk': squawk, 'thief': thief}
    sk, only = CFG.get('skip'), CFG.get('only')
    crew_fns = (redbeard, barney, marge, squawk)
    for _, _, fn in res:
        if not CFG['crew'] and fn in crew_fns:
            continue
        if sk and fn is SUS[sk]:
            continue
        if only and not (fn is ground or fn is SUS[only]):
            continue
        fn(ctx)
    scene_market.count = pid[0]
