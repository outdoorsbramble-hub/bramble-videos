"""E15 (31 Dec 2026): the rink on New Year's Eve with a STAR THIEF instead of the pirate crew (CFG crew=False).
Frame 0 (scene time < THIEF_HIDE): he stands beside the Christmas tree, seen from behind, holding its gold star over his
head. From THIEF_HIDE he wobbles on the ice at HIDE_AT (star hidden); from STAR_SHOW he holds the star up again (reveal).
Clues: red bobble hat, green scarf, on skates. Look-alikes share one or two of them, never all three.
Originally S2E2: the City Ice Rink on Christmas Day. Fixed camera (people at U = 1.01, shown at ZOOM 1.1).
Captain Redbeard wobbles along the top barrier among the other learners, Little Barney pushes a penguin skate-helper
with the kids on the bottom straight, First Mate Marge spins with the figure skaters in the middle and, in round 3,
skates to the hockey goal and chips the gold doubloon out of the ice. Squawk sits on top of the Christmas tree and
swoops to swipe a skater's glittery hairclip."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign
from mall import COLS
import pirate
from pirate import parrot, pigeon, penguin, doubloon, hairclip
from crew2 import REDBEARD, MARGE, BARNEY, PIP

CFG = {"dog_theft": 1e9, "theft": 1e9, "tmax": 1e9, "marge_go": 1e9, "chip": 1e9, "crew": False}

# ---------------------------------------------------------------- the star thief (E15)
NAVY = hx('#2b3a55'); RHAT = hx('#d62828'); GSCARF = hx('#2b9348')
THIEF = dict(skin=hx('#f1c27d'), hair=hx('#3b2416'), hstyle='short', shirt=NAVY, pants=hx('#1b1b1f'), coat=True,
             hat='beanie', hatc=RHAT, pom=True, scarf=GSCARF, stubble=False, kid=False, big=False)
THIEF_HIDE = 5.0                     # scene time from which he is on the ice
STAR_SHOW = 1e9                      # scene time from which he holds the star up again (set by the episode)
TH_START = (226, 1652)               # beside the tree, back to us, star over his head
HIDE_AT = (915, 1165)                # wobbling in the outer skating lane, right side
def thief_state(st):
    if st >= THIEF_HIDE:
        return HIDE_AT[0], HIDE_AT[1], 'front', st >= STAR_SHOW
    return TH_START[0], TH_START[1], 'back', True
def thief_pos(st):
    s_ = thief_state(st); return s_[0], s_[1]
def is_red(c): return c is not None and c[0] > 0.6 and c[1] < 0.4 and c[2] < 0.4
def is_green(c): return c is not None and c[1] > c[0] + 0.12 and c[1] > c[2] - 0.02
def clean(f):
    """No random extra may match all three clues: a red bobble hat + green scarf loses the scarf."""
    if f.get('hat') == 'beanie' and is_red(f.get('hatc')) and is_green(f.get('scarf')):
        f = dict(f, scarf=None)
    return f
def big_star(c, x, y, s=1.0, rot=0.0, glow=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow > 0:
        g = cairo.RadialGradient(0, 0, 4, 0, 0, 30)
        g.add_color_stop_rgba(0, 1, 0.9, 0.3, 0.8 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.3, 0)
        c.arc(0, 0, 30, 0, 6.3); c.set_source(g); c.fill()
    c.move_to(0, -14)
    for q in range(1, 10):
        rr = 14 if q % 2 == 0 else 6
        c.line_to(rr * math.sin(q * math.pi / 5), -rr * math.cos(q * math.pi / 5))
    c.close_path(); c.set_source_rgb(*hx('#ffd60a')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.3); c.stroke()
    c.move_to(-3, -7); c.line_to(-1, -2); c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(1.5); c.stroke()
    c.restore()

U = 1.01
RK = (40, 600, 1000, 820, 170)      # rink boards: x, y, w, h, corner radius
CX, CY = 540, 1010                  # centre spot
COIN = (928, 1062)                  # the doubloon frozen in the ice by the right-hand goal
GIRL = (338, 1446)                  # the skater at the boards whose hairclip Squawk swipes
XTREE = (150, 1640)                 # Christmas tree (Squawk on top)
HIDE = (XTREE[0] + 2, XTREE[1] - 178)
GRAB = (GIRL[0] + 4, GIRL[1] - 60)

SKATE = dict(skates=True)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

def rink_path(c, inset=0):
    x, y, w, h, r = RK
    x += inset; y += inset; w -= 2 * inset; h -= 2 * inset; r -= inset
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    c.close_path()

# ---------------------------------------------------------------- crooks
RB_Y = 650
def redbeard_state(t):
    """Redbeard clings to the top barrier, inching along it, wobbling. Returns x, y, wobble angle, moving."""
    tc = min(t, CFG['tmax'])
    per = 9.0
    u = (tc + 2.0) % per
    a, b = 300, 372
    if u < 3.0:
        x, mv = a, False
    elif u < 4.5:
        x, mv = a + (b - a) * smooth((u - 3.0) / 1.5), True
    elif u < 7.5:
        x, mv = b, False
    else:
        x, mv = b + (a - b) * smooth((u - 7.5) / 1.5), True
    wob = 0.07 * math.sin(tc * 3.1) + 0.05 * math.sin(tc * 7.3)
    return x, RB_Y, wob, mv

def redbeard_pos(t):
    x, y, _, _ = redbeard_state(t); return x, y

BN_Y = 1372
def barney_state(t):
    """Barney pushes a penguin skate-helper along the bottom straight; when he stops he peers through his telescope."""
    tc = min(t, CFG['tmax'])
    per = 10.0
    u = (tc + 1.0) % per
    a, b = 590, 700
    if u < 3.5:
        k = smooth(u / 3.5); return a + (b - a) * k, BN_Y, 1, True, None
    if u < 5.0:
        return b, BN_Y, 1, False, 'telescope'
    if u < 8.5:
        k = smooth((u - 5.0) / 3.5); return b + (a - b) * k, BN_Y, -1, True, None
    return a, BN_Y, -1, False, 'telescope'

def barney_pos(t):
    x, y, _, _, _ = barney_state(t); return x, y

def figure_state(t, x0, y0, rr, off, spin_off):
    """A figure skater: glides round a small circle, then stops for a spin. Returns x, y, mode, dir, phase."""
    per = 6.0
    u = (t + off) % per
    if u < 4.2:
        a = (u / 4.2) * 2 * math.pi + spin_off
        x = x0 + rr * math.cos(a); y = y0 + rr * 0.6 * math.sin(a)
        dx, dy = -math.sin(a), 0.6 * math.cos(a)
        return x, y, 'glide', (dx, dy), u
    a = spin_off
    return x0 + rr * math.cos(a), y0 + rr * 0.6 * math.sin(a), 'spin', (0, 1), u - 4.2

MG0 = (612, 958, 52, 0.9, 0.4)
def marge_state(t):
    """Marge spins with the figure skaters in the middle; in round 3 she skates to the right-hand goal and chips at the ice."""
    tc = min(t, CFG['tmax'])
    go = CFG['marge_go']
    x0, y0, rr, off, so = MG0
    if tc < go:
        x, y, mode, d, ph = figure_state(tc, x0, y0, rr, off, so)
        return x, y, mode, d, ph
    sx, sy, _, _, _ = figure_state(go, x0, y0, rr, off, so)
    ex, ey = COIN[0] - 22, COIN[1] + 4
    if tc < go + 2.2:
        k = smooth((tc - go) / 2.2)
        return sx + (ex - sx) * k, sy + (ey - sy) * k, 'glide', (ex - sx, ey - sy), tc - go
    return ex, ey, 'chip', (1, 0), tc - go - 2.2

def marge_pos(t):
    x, y, _, _, _ = marge_state(t); return x, y

def squawk_state(tt):
    """Squawk sits on top of the Christmas tree; in round 3 he swoops to the boards, takes the hairclip and flies back."""
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    fly = 1.3
    if tc < TH - fly:
        return HIDE, 'perch', 1, 0.0
    if tc < TH:
        k = smooth((tc - (TH - fly)) / fly)
        x = HIDE[0] + (GRAB[0] - HIDE[0]) * k; y = HIDE[1] + (GRAB[1] - HIDE[1]) * k - 90 * math.sin(k * math.pi)
        return (x, y), 'fly', 1, k
    if tc < TH + 0.35:
        return GRAB, 'grab', 1, 1.0
    if tc < TH + 0.35 + fly:
        k = smooth((tc - TH - 0.35) / fly)
        x = GRAB[0] + (HIDE[0] - GRAB[0]) * k; y = GRAB[1] + (HIDE[1] - GRAB[1]) * k - 90 * math.sin(k * math.pi)
        return (x, y), 'fly', -1, k
    return HIDE, 'perch', -1, 0.0

def skate_aid(c, x, y, s, facing, t, sd):
    """A penguin skate-helper: a big plastic penguin with a handlebar, pushed along the ice."""
    penguin(c, x, y, s, t, sd=sd, facing=facing, mode='stand')
    c.move_to(x - facing * 3 * s, y - 13 * s); c.line_to(x - facing * 9 * s, y - 18 * s); c.line_to(x - facing * 9 * s, y - 22 * s)
    c.set_source_rgb(*hx('#ffb703')); c.set_line_width(2.2); c.stroke()

def xmas_tree(c, x, y, t, sd):
    shadow_ell(c, x + 6, y + 2, 46, 10)
    box(c, x - 14, y - 16, 28, 16, 10, hx('#bc6c25'), hx('#7f4f24'), sd, 1.2)
    for k, (w_, yy) in enumerate(((60, y - 14), (50, y - 58), (38, y - 98), (26, y - 134))):
        pts = [(x - w_, yy), (x + w_, yy), (x, yy - 62)]
        shape(c, pts, tuple(q * (0.9 + 0.05 * k) for q in hx('#2d6a4f')), sd + k + 1, 0.6, 1.6)
    rng = random.Random(sd)
    for q in range(22):
        lv = rng.randint(0, 3); w_ = (60, 50, 38, 26)[lv]; yy = (y - 14, y - 58, y - 98, y - 134)[lv]
        fy = rng.uniform(0.15, 0.85); bx = x + rng.uniform(-1, 1) * w_ * (1 - fy) * 0.9; by = yy - 62 * fy * 0.9
        col = ['#e63946', '#ffd60a', '#4cc9f0', '#f72585', '#ffffff'][q % 5]
        on = (int(t * 3) + q) % 3 != 0
        c.arc(bx, by, 2.6 if q % 3 else 3.4, 0, 6.3); c.set_source_rgba(*hx(col), 1.0 if on else 0.45); c.fill()
    # the bare spike on top where the star was
    c.move_to(x, y - 194); c.line_to(x, y - 210); c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(2.2); c.stroke()

def resurfacer(c, x, y, s, t, sd=0, facing=1):
    """The ice-resurfacing machine (top-down three-quarter view), wheels on y."""
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    shadow_ell(c, 0, 2, 52, 9)
    box(c, -46, -30, 92, 30, 26, hx('#f8f9fa'), hx('#1d4ed8'), sd, 1.4)
    c.rectangle(-46, -42, 92, 5); c.set_source_rgb(*hx('#e63946')); c.fill()
    box(c, 6, -58, 34, 14, 18, hx('#dee2e6'), hx('#1d4ed8'), sd + 1, 1.2)
    c.rectangle(14, -78, 3, 22); c.rectangle(34, -78, 3, 22); c.set_source_rgb(*INKC); c.fill()
    c.rectangle(10, -82, 30, 5); c.set_source_rgb(*hx('#ffd60a')); c.fill()
    c.restore()
    txt(c, "ICE", x - facing * 18 * s, y - 40 * s, 7 * s, hx('#ffffff'))

# ---------------------------------------------------------------- scene
def scene_rink(ctx, t=0.0, seed=82):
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
            if t < THIEF_HIDE and abs(x - TH_START[0]) < 95 and abs(yy - TH_START[1]) < 80:
                return                        # keep the hook close-up clear round the thief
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
    def skater(rx, ry, th0, omega, f, act=None, stride=1.15, cx=CX, cy=CY):
        """Public skating: glides anticlockwise round the rink on an ellipse with a slow, long skating stride."""
        pid[0] += 1; s = pid[0]; f = clean(f)
        def pos(tt):
            th = th0 + omega * tt
            return cx + rx * math.cos(th), cy + ry * math.sin(th), th
        def fn(c):
            x, y, th = pos(t)
            dx, dy = -rx * math.sin(th) * omega, ry * math.cos(th) * omega
            dist = abs(omega) * t * (rx + ry) / 2
            ph = dist / (24.0 * U) + s
            if abs(dx) > abs(dy) * 0.8:
                person(c, x, y, U, f, t, sid=s, view='side', facing=(1 if dx > 0 else -1), walk=ph, stride=stride, act=act)
            else:
                person(c, x, y, U, f, t, sid=s, view=('front' if dy > 0 else 'back'), walk=ph, stride=stride * 0.8, act=act)
        items.append((lambda tt: pos(tt)[1], len(items), fn))
    def wobbler(x, y, f, s, amp=0.06):
        f = clean(f)
        def fn(c):
            w_ = amp * math.sin(t * 3.0 + s) + 0.6 * amp * math.sin(t * 7.1 + s * 2)
            c.save(); c.translate(x, y); c.rotate(w_)
            person(c, 0, 0, U, f, t, sid=s, view='front', act='balance')
            c.restore()
        return fn

    chipped = t >= CFG['chip']
    # =============== GROUND, STANDS, ICE ===============
    def ground(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#3d4a5c')); c.fill()
        # stands: stepped concrete rows with blue seats
        for k, y0 in enumerate((392, 442, 492, 542)):
            c.rectangle(0, y0, W, 50); c.set_source_rgb(*(hx('#5c677d') if k % 2 else hx('#4f5b70'))); c.fill()
            c.rectangle(0, y0 + 44, W, 6); c.set_source_rgba(0, 0, 0, 0.25); c.fill()
        for k, yy in enumerate((470, 520, 570)):
            for q in range(26):
                c.rectangle(18 + q * 40, yy - 16, 26, 10); c.set_source_rgb(*hx('#1d4ed8')); c.fill()
        c.rectangle(0, 586, W, 18); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        # rink-side rubber floor
        c.rectangle(0, RK[1] + RK[3], W, H); c.set_source_rgb(*hx('#2f3542')); c.fill()
        for y in range(1440, H, 40):
            c.move_to(0, y); c.line_to(W, y)
        c.set_source_rgba(1, 1, 1, 0.04); c.set_line_width(1); c.stroke()
        c.rectangle(0, 1590, W, 260); c.set_source_rgb(*hx('#c9b79c')); c.fill()
        for x in range(0, W, 48):
            for y in range(1590, 1850, 48):
                c.rectangle(x + 1, y + 1, 46, 46)
        c.set_source_rgba(0, 0, 0, 0.05); c.set_line_width(1.2); c.stroke()
        # the ice
        rink_path(c, 6)
        g = cairo.LinearGradient(0, RK[1], 0, RK[1] + RK[3])
        g.add_color_stop_rgb(0, *hx('#eaf6fd')); g.add_color_stop_rgb(1, *hx('#d6ecf8'))
        c.set_source(g); c.fill()
        c.save(); rink_path(c, 6); c.clip()
        r_ = random.Random(3)
        for k in range(70):
            x0, y0 = r_.uniform(60, 1020), r_.uniform(620, 1400); a0 = r_.uniform(0, 6.3)
            c.arc(x0, y0, r_.uniform(30, 160), a0, a0 + r_.uniform(0.3, 1.2)); c.new_sub_path()
        c.set_source_rgba(0.55, 0.7, 0.85, 0.25); c.set_line_width(0.9); c.stroke()
        # markings: centre line, blue lines, circles, goal creases
        c.rectangle(CX - 4, RK[1], 8, RK[3]); c.set_source_rgba(*hx('#e63946'), 0.55); c.fill()
        for bx in (375, 697):
            c.rectangle(bx, RK[1], 10, RK[3]); c.set_source_rgba(*hx('#3a86ff'), 0.5); c.fill()
        c.arc(CX, CY, 92, 0, 6.3); c.set_source_rgba(*hx('#3a86ff'), 0.5); c.set_line_width(3); c.stroke()
        for (fx_, fy_) in ((210, 800), (210, 1220), (870, 800), (870, 1220)):
            c.arc(fx_, fy_, 64, 0, 6.3); c.set_source_rgba(*hx('#e63946'), 0.4); c.set_line_width(2.5); c.stroke()
            c.arc(fx_, fy_, 5, 0, 6.3); c.set_source_rgba(*hx('#e63946'), 0.5); c.fill()
        for gx, sgn in ((96, 1), (984, -1)):
            c.rectangle(gx - 1.5, RK[1], 3, RK[3]); c.set_source_rgba(*hx('#e63946'), 0.5); c.fill()
            c.arc(gx, CY, 46, -math.pi / 2 if sgn > 0 else math.pi / 2, math.pi / 2 if sgn > 0 else 1.5 * math.pi)
            c.set_source_rgba(*hx('#4cc9f0'), 0.35); c.fill()
        # the doubloon frozen under the ice
        if not chipped:
            doubloon(c, COIN[0], COIN[1], 7.0, t, glow=0.35 + 0.3 * math.sin(t * 3))
            c.arc(COIN[0], COIN[1], 9, 0, 6.3); c.set_source_rgba(0.9, 0.97, 1, 0.38); c.fill()
            if (t * 0.7) % 1 < 0.12:
                c.move_to(COIN[0] - 5, COIN[1] - 9); c.line_to(COIN[0] + 5, COIN[1] - 3)
                c.set_source_rgba(1, 1, 1, 0.9); c.set_line_width(1.5); c.stroke()
        else:
            c.arc(COIN[0], COIN[1], 10, 0, 6.3); c.set_source_rgba(0.6, 0.75, 0.85, 0.5); c.fill()
        c.restore()
    add(-10, ground)
    # boards: the top board sits behind the barrier learners; the bottom board is drawn over the skaters' feet line
    def boards_top(c):
        c.save(); rink_path(c, 0); rink_path(c, 7); c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        c.set_source_rgb(*hx('#f8f9fa')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
        c.restore()
        c.save(); rink_path(c, 0); c.set_source_rgb(*hx('#ffd60a')); c.set_line_width(3); c.stroke(); c.restore()
        # sponsor-free boards: a few generic panels
        for k, x in enumerate((240, 470, 700)):
            c.rectangle(x, RK[1] - 2, 140, 10); c.set_source_rgb(*hx(['#e63946', '#1d4ed8', '#2a9d8f'][k])); c.fill()
        sign(c, 400, 404, 280, 34, "CITY ICE RINK", hx('#1d4ed8'), sd=19000, size=17, posts=False)
    add(RK[1] - 1, boards_top)
    def boards_bottom(c):
        x, y, w, h, r = RK
        box(c, x + r - 20, y + h - 14, w - 2 * r + 40, 14, 14, hx('#f8f9fa'), hx('#dee2e6'), 19010, 1.2)
        c.rectangle(x + r - 20, y + h - 30, w - 2 * r + 40, 3); c.set_source_rgb(*hx('#ffd60a')); c.fill()
        # the gate where the ice machine comes on
        c.rectangle(600, y + h - 30, 80, 32); c.set_source_rgb(*hx('#2f3542')); c.fill()
    add(RK[1] + RK[3] - 6, boards_bottom)
    def goals(c):
        for gx, sgn in ((96, 1), (984, -1)):
            c.save(); c.translate(gx, CY)
            c.rectangle(-sgn * 26 if sgn > 0 else 0, -28, 26, 56)
            c.set_source_rgba(1, 1, 1, 0.55); c.fill()
            c.set_source_rgba(0.5, 0.5, 0.5, 0.5); c.set_line_width(0.6)
            for q in range(-28, 29, 6):
                c.move_to(-sgn * 26, q); c.line_to(0, q)
            c.stroke()
            c.move_to(0, -28); c.line_to(-sgn * 26, -28); c.line_to(-sgn * 26, 28); c.line_to(0, 28)
            c.set_source_rgb(*hx('#e63946')); c.set_line_width(3.2); c.stroke()
            c.restore()
    add(CY + 28, goals)

    # =============== STANDS (top) ===============
    for row, yy in enumerate((470, 520, 570)):
        for q in range(16):
            if rng.random() < 0.06:
                continue
            x = 36 + q * 64 + rng.uniform(-8, 8)
            f = P(kid=(rng.random() < 0.2))
            if row == 1 and q == 4:
                f = dict(f, beard=True, hair=hx('#c1440e'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
            if row == 2 and q == 11:
                f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), kid=False)
            pid[0] += 1; s = pid[0]; at = routine(s, ['clap', 'cheer', 'photo', 'eat', 'drink', None, 'chat', 'phone'])
            add(yy, lambda c, x=x, yy=yy, f=f, s=s, at=at: person(c, x, yy, U, f, t, sid=s, pose='sit', act=at(t), view='front'))

    # =============== BARRIER LEARNERS (top straight, with Redbeard) ===============
    LX = [80, 136, 196, 254, 420, 476, 560, 620, 690, 760, 830, 905, 975]
    for k, x in enumerate(LX):
        f = dict(P(kid=(k in (1, 8))), **SKATE)
        if k == 2:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='beanie', hatc=hx('#1b1b1f'), big=True)
        if k == 5:
            f = dict(f, beard=True, hair=hx('#b5501c'), hat='flat', hatc=hx('#1b1b1f'), coat=True, shirt=hx('#7f4f24'), big=True)
        if k == 9:
            f = dict(f, coat=True, shirt=hx('#ae2012'), beard=True, hair=hx('#9c3b12'), hat='top', hatc=hx('#1b1b1f'), big=True)
        pid[0] += 1; s = pid[0]
        dx = 14 * math.sin(t * 0.3 + k)
        y = 648 + (k % 2) * 6
        add(y, wobbler(x + dx, y, f, s, 0.05 + 0.02 * (k % 3)))
    def redbeard(c):
        x, y, wob, mv = redbeard_state(t)
        c.save(); c.translate(x, y); c.rotate(wob)
        person(c, 0, 0, U, dict(REDBEARD, **SKATE), t, sid=9970, view='front', act='balance')
        c.restore()
    if CFG['crew']:
        items.append((lambda tt: redbeard_pos(tt)[1], len(items), redbeard))
    # a skating coach at the barrier helping a learner
    co = dict(P(kid=False), shirt=hx('#e63946'), hat='cap', hatc=hx('#1d4ed8'), **SKATE)
    add(680, lambda c: person(c, 236, 680, U, co, t, sid=19100, view='side', facing=1, act='point'))

    # =============== PUBLIC SKATING LOOP ===============
    for i in range(96):
        lane = rng.random()
        rx = 300 + 130 * lane; ry = 205 + 95 * lane
        th0 = rng.uniform(0, 2 * math.pi)
        spd = rng.uniform(38, 62) * (2.0 if i % 23 == 5 else 1.0)
        om = -spd / ((rx + ry) / 2)
        f = dict(P(kid=(i % 6 == 0)), **SKATE)
        if i in (12, 47):
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        if i in (20, 58):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i in (33,):
            f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#c1440e'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        act = rng.choice([None, None, None, 'balance', 'chat', 'wave', 'selfie', 'balance'])
        skater(rx, ry, th0, om, f, act=act, stride=(1.3 if i % 23 == 5 else 1.15))
    # a rink marshal in hi-vis doing laps the other way round the inner lane
    ms = dict(P(kid=False), shirt=hx('#ffd60a'), hat='beanie', hatc=hx('#1b1b1f'), **SKATE)
    skater(270, 190, 1.0, 0.16, ms, act='point')

    # =============== FIGURE SKATERS IN THE MIDDLE (with Marge) ===============
    FS = [(470, 940, 46, 0.0, 1.2), (560, 1080, 50, 2.1, 3.0), (430, 1050, 40, 3.7, 4.5), (690, 1060, 44, 1.3, 2.2),
          (520, 870, 40, 4.4, 0.3), (660, 890, 36, 5.2, 5.0), (380, 960, 38, 2.8, 1.7), (740, 960, 40, 0.7, 2.6),
          (480, 1150, 44, 3.3, 3.9), (620, 1170, 40, 1.9, 0.9), (350, 880, 36, 4.9, 5.6)]
    FSK = [dict(skirt=True, shirt=hx('#f72585')), dict(hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), hstyle='pony'),
           dict(shirt=hx('#7209b7'), skirt=True), dict(stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hoop=True, hstyle='pony'),
           dict(shirt=hx('#4cc9f0')), dict(hat='bandana', hatc=hx('#1d4ed8'), bspots=hx('#ffffff')), dict(shirt=hx('#2a9d8f'), skirt=True),
           dict(shirt=hx('#ffd166')), dict(stripes=(hx('#f8f9fa'), hx('#2a9d8f')), shirt=hx('#2a9d8f'), hstyle='pony'),
           dict(shirt=hx('#e76f51'), skirt=True), dict(hat='bandana', hatc=hx('#d62828'), hstyle='long')]
    def draw_fig(c, x, y, mode, d, ph, f, s):
        if mode == 'spin':
            vv = ['front', 'side', 'back', 'side'][int(ph * 10) % 4]
            fc = 1 if int(ph * 10) % 4 == 1 else -1
            person(c, x, y, U, f, t, sid=s, view=vv, facing=fc, act='stretch')
        elif mode == 'chip':
            person(c, x, y, U, f, t, sid=s, view='side', facing=1, act='dig')
        else:
            dx, dy = d
            if abs(dx) > abs(dy) * 0.8:
                person(c, x, y, U, f, t, sid=s, view='side', facing=(1 if dx > 0 else -1), walk=ph * 2.2 + s, stride=1.2, act='balance')
            else:
                person(c, x, y, U, f, t, sid=s, view=('front' if dy > 0 else 'back'), walk=ph * 2.2 + s, stride=1.0, act='balance')
    for k, (x0, y0, rr, off, so) in enumerate(FS):
        f = clean(dict(P(kid=False), **FSK[k], **SKATE)); pid[0] += 1; s = pid[0]
        def fig(c, x0=x0, y0=y0, rr=rr, off=off, so=so, f=f, s=s):
            x, y, mode, d, ph = figure_state(t, x0, y0, rr, off, so)
            draw_fig(c, x, y, mode, d, ph, f, s)
        items.append((lambda tt, x0=x0, y0=y0, rr=rr, off=off, so=so: figure_state(tt, x0, y0, rr, off, so)[1], len(items), fig))
    def marge(c):
        x, y, mode, d, ph = marge_state(t)
        if mode == 'chip' and t >= CFG['tmax']:
            mode = 'chip'
        draw_fig(c, x, y, mode, d, ph, dict(MARGE, **SKATE), 9960)
        if mode == 'chip' and not chipped and (t * 4) % 1 < 0.5:
            for q in range(3):
                a = t * 9 + q * 2.1
                c.arc(COIN[0] + 6 * math.cos(a), COIN[1] - 4 + 4 * math.sin(a), 1.2, 0, 6.3)
            c.set_source_rgba(1, 1, 1, 0.9); c.fill()
    if CFG['crew']:
        items.append((lambda tt: marge_pos(tt)[1], len(items), marge))

    # a learn-to-skate class: an instructor leading a little line of kids round a cone circle
    for q in range(8):
        f = dict(P(kid=(q > 0)), **SKATE)
        if q == 0:
            f = dict(f, shirt=hx('#2a9d8f'), hat='beanie', hatc=hx('#ffd60a'))
        skater(95, 60, 2.0 - q * 0.42, -0.42, dict(f), act=('point' if q == 0 else 'balance'), stride=0.9, cx=300, cy=1165)
    # =============== PENGUIN SKATE-HELPERS (bottom straight, with Barney) ===============
    PK = [(210, 1360, 14), (300, 1378, 22), (420, 1364, 30), (500, 1380, 10), (800, 1366, 18), (880, 1380, 26), (760, 1384, 6)]
    PKF = [dict(stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), hat='cap', hatc=hx('#14213d')),
           dict(), dict(stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='beanie', hatc=hx('#14213d'), scarf=hx('#ffd60a')),
           dict(hat='captain', hatc=hx('#1d3557'), slip=0.2, shirt=hx('#e63946')), dict(),
           dict(stripes=(hx('#f8f9fa'), hx('#3a86ff')), shirt=hx('#3a86ff'), hat='cap', hatc=hx('#1b1b1f')), dict(shirt=hx('#ff70a6'))]
    for k, (x0, y0, amp) in enumerate(PK):
        f = clean(dict(P(kid=True), **PKF[k], **SKATE)); pid[0] += 1; s = pid[0]
        if f.get('hat') == 'captain':
            f['stripes'] = None
        def kid(c, x0=x0, y0=y0, amp=amp, f=f, s=s, k=k):
            v = math.cos(t * 0.5 + k)
            x = x0 + amp * math.sin(t * 0.5 + k); fc = 1 if v > 0 else -1
            skate_aid(c, x + fc * 13, y0, U * 1.7, fc, t, 19200 + k)
            person(c, x, y0, U, f, t, sid=s, view='side', facing=fc, walk=(t * 4 + s), stride=0.7, act='push')
        add(y0, kid)
    def barney(c):
        x, y, fc, mv, act = barney_state(t)
        f = dict(BARNEY, **SKATE)
        f['slip'] = 0.85 if (not mv and (t % 3) < 1.0) else 0.45
        skate_aid(c, x + fc * 13, y, U * 1.7, fc, t, 19300)
        if mv and t < CFG['tmax']:
            person(c, x, y, U, f, t, sid=9990, view='side', facing=fc, walk=t * 4 + 3, stride=0.7, act='push')
        else:
            person(c, x, y, U, f, t, sid=9990, view='side', facing=fc, act='telescope')
    if CFG['crew']:
        items.append((lambda tt: BN_Y, len(items), barney))
    # a parent filming the kids, a kid who's fallen over being helped up
    pa = dict(P(kid=False), **SKATE)
    add(1350, lambda c: person(c, 360, 1350, U, pa, t, sid=19400, view='front', act='photo'))
    fk = dict(P(kid=True), **SKATE); hp_ = dict(P(kid=False), **SKATE)
    add(1330, lambda c: person(c, 150, 1330, U, fk, t, sid=19401, pose='sit', act='shrug', view='front'))
    add(1334, lambda c: person(c, 176, 1334, U, hp_, t, sid=19402, view='side', facing=-1, act='reach'))

    # =============== RINK-SIDE (bottom) ===============
    # people leaning on the bottom boards watching (the hairclip skater among them)
    for k, x in enumerate((90, 160, 230, 290, 400, 460, 520, 720, 780, 850, 920, 990)):
        f = P(kid=(k % 4 == 1))
        if k == 5:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        if k == 9:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        stander(x, 1448 + (k % 2) * 6, f, ['point', 'photo', 'cheer', None, 'phone', 'clap'], view='back')
    gf = dict(P(kid=False), hstyle='pony', hair=hx('#f6bd60'), shirt=hx('#ff70a6'), **SKATE)
    def girl(c):
        x, y = GIRL
        if t > DT + 0.1:
            person(c, x, y, U, dict(gf, mood='o'), t, sid=19500, act='point', view='front', pose=('jump' if (t - DT) % 0.6 < 0.3 else 'stand'))
            if t < DT + 3.2:
                pop(c, "HEY!", x + 4, y - 86, PAL['red'], 13)
        else:
            person(c, x, y, U, gf, t, sid=19500, act='clap', view='back')
            hairclip(c, x + 3, y - 60, 1.3, t)
    add(GIRL[1], girl)

    # the Christmas tree with Squawk on top
    add(XTREE[1], lambda c: xmas_tree(c, XTREE[0], XTREE[1], t, 19600))
    # benches where people lace up their skates
    for k, bx in enumerate((330, 470)):
        add(1546, lambda c, bx=bx, k=k: box(c, bx - 60, 1540, 120, 12, 14, hx('#9c6644'), hx('#6f4518'), 19700 + k, 1.2))
        for q in range(4):
            f = P(kid=(q == 2)); pid[0] += 1; s = pid[0]; at = routine(s, ['rummage', 'rummage', 'chat', 'phone', 'drink'])
            add(1540, lambda c, bx=bx, q=q, f=f, s=s, at=at: person(c, bx - 45 + q * 30, 1540, U, f, t, sid=s, pose='sit', act=at(t)))
    # the ice machine parked by its gate, its driver reading the paper (the crew's getaway later)
    add(1505, lambda c: resurfacer(c, 640, 1505, U * 1.2, t, sd=19800, facing=1))
    dr = dict(P(kid=False), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#e63946'))
    add(1520, lambda c: person(c, 720, 1520, U, dr, t, sid=19801, view='front', act='paper'))
    # hot chocolate stand
    def kiosk(c, x, y, w, nm, col, sd):
        box(c, x - w / 2, y - 26, w, 28, 40, hx('#fdf0d5'), hx(col), sd, 1.4)
        for q in range(int(w / 16)):
            c.rectangle(x - w / 2 - 4 + q * 16, y - 90, 16, 12); c.set_source_rgb(*(hx(col) if q % 2 else hx('#ffffff'))); c.fill()
        sign(c, x - 62, y - 116, 124, 22, nm, hx(col), fg=hx('#ffffff'), sd=sd + 1, size=10, posts=False)
    add(1580, lambda c: kiosk(c, 930, 1580, 150, "HOT CHOCOLATE", '#7f4f24', 19900))
    hc = dict(P(kid=False), shirt=hx('#7f4f24'), hat='beanie', hatc=hx('#e63946'))
    add(1552, lambda c: person(c, 930, 1552, U, hc, t, sid=19901, view='front', act='serve'))
    for q in range(4):
        f = P(kid=(q == 1)); pid[0] += 1; s = pid[0]
        qx = 880 + q * 30; qy = 1616 + (q % 2) * 10
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back', act=['coffee', None, 'phone', 'chat'][q]))
    # a toy parrot for sale on the hot chocolate counter (a Squawk look-alike)
    add(1556, lambda c: parrot(c, 985, 1556, U * 1.15, t, col=dict(body=hx('#3a86ff'), head=hx('#ffd60a'), wing=hx('#1d4ed8'), tip=hx('#e63946'),
                                                                    tail=hx('#1d4ed8')), sd=8))
    # skate hire counter with a queue
    def hire(c):
        box(c, 640, 1758, 300, 26, 40, hx('#f1efe9'), hx('#1d4ed8'), 20000, 1.4)
        for q in range(9):
            c.rectangle(650 + q * 32, 1712, 22, 12); c.set_source_rgb(*hx(['#f8f9fa', '#e63946', '#1b1b1f'][q % 3])); c.fill()
        sign(c, 720, 1676, 140, 24, "SKATE HIRE", hx('#1d4ed8'), sd=20001, size=11, posts=False)
    add(1784, hire)
    for q in range(2):
        sf_ = dict(P(kid=False), shirt=hx('#1d4ed8'), lanyard=True); pid[0] += 1; s = pid[0]
        add(1744, lambda c, q=q, sf_=sf_, s=s: person(c, 720 + q * 130, 1744, U, sf_, t, sid=s, view='front', act='serve'))
    for q in range(6):
        f = P(kid=(q in (2, 5))); pid[0] += 1; s = pid[0]
        qx = 620 + q * 52; qy = 1818 + (q % 2) * 8
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back',
                                                             act=['bag', 'phone', None, 'chat', 'bag', 'point'][q]))
    # lockers on the left
    def lockers(c):
        for q in range(6):
            box(c, 30 + q * 38, 1700, 36, 14, 60, hx('#90e0ef') if q % 2 else hx('#48cae4'), hx('#0077b6'), 20100 + q, 1.2)
    add(1714, lockers)
    for q in range(4):
        f = P(kid=(q == 3)); pid[0] += 1; s = pid[0]
        add(1736, lambda c, q=q, f=f, s=s: person(c, 50 + q * 56, 1736, U, f, t, sid=s, view='back', act=['rummage', 'bag', 'phone', 'rummage'][q]))
    # people crossing the floor
    for i in range(30):
        f = P(kid=(i % 5 == 1))
        if i in (4, 17):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 11:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        walker(rng.uniform(-60, 400), rng.uniform(600, 1140), rng.uniform(1600, 1700), rng.uniform(20, 36), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'coffee', 'chat', 'tray']), pause=rng.uniform(0, 2.0))
    for i in range(8):
        f = P(kid=(i % 4 == 0))
        walker(rng.uniform(260, 560), rng.uniform(260, 560), 1580, rng.uniform(22, 34), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']), y1=rng.uniform(1700, 1800), pause=rng.uniform(0.5, 2.0))
    # Officer Pip on duty by the skate hire with his coffee and magnifier
    def pip(c):
        x = 520 + 10 * math.sin(t * 0.4)
        if t > TH + 0.4:
            person(c, x, 1764, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1764, U, PIP, t, sid=13100, act=('coffee' if (t % 8) < 5 else 'magnify'))
    if CFG['crew']:
        add(1764, pip)
    def exitsign(c):
        sign(c, 300, 1810, 160, 26, "WAY OUT", hx('#2a9d8f'), sd=20200, size=13, posts=False)
    add(1836, exitsign)

    # =============== SQUAWK ===============
    def squawk(c):
        (x, y), st, fc, k = squawk_state(t)
        has = 'clip' if t >= DT else False
        if st == 'perch':
            parrot(c, x, y, U * 1.25, t, facing=fc, has=has, sd=3)
        elif st == 'grab':
            parrot(c, x, y - 6, U * 1.4, t, mode='fly', facing=fc, has='clip', sd=3)
        else:
            parrot(c, x, y, U * 1.4, t, mode='fly', facing=fc, has=has, sd=3)
    if CFG['crew']:
        items.append((lambda tt: (XTREE[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))

    def thief(c):
        x, y, v, star = thief_state(t)
        if v == 'back':
            person(c, x, y, U, THIEF, t, sid=9990, view='back', act='carry')
            big_star(c, x, y - 100 * U + 2.5 * math.sin(t * 7 * 2.5) * 0.3, 1.0 * U, 0.15 * math.sin(t * 3), 0.6)
        else:
            w_ = 0.06 * math.sin(t * 3.0) + 0.035 * math.sin(t * 7.1)
            c.save(); c.translate(x, y); c.rotate(w_)
            person(c, 0, 0, U, dict(THIEF, skates=True), t, sid=9990, view='front', act=('carry' if star else 'balance'))
            if star:
                big_star(c, 0, -100 * U, 1.0 * U, 0.15 * math.sin(t * 3), 0.8)
            c.restore()
    items.append((lambda tt: thief_pos(tt)[1], len(items), thief))
    # look-alikes: each shares one or two clues with him, never all three
    LA_ICE = [  # (x, y, face) wobbling on the ice
        ((612, 1300), dict(THIEF, scarf=hx('#ffd60a'), skin=hx('#c58c5c'), hstyle='long')),          # hat + skates
        ((228, 1004), dict(THIEF, hatc=hx('#577590'), hair=hx('#d4a373'))),                           # scarf + skates (blue hat)
        ((820, 1262), dict(THIEF, scarf=None, glasses=True, skin=hx('#e0ac69'), stubble=True)),       # hat + skates
        ((452, 1236), dict(THIEF, hat='cap', hatc=RHAT, pom=False, hair=hx('#16161a'))),             # scarf + skates (red CAP)
    ]
    for k, ((lx, ly), lf) in enumerate(LA_ICE):
        pid[0] += 1
        add(ly, wobbler(lx, ly, dict(lf, skates=True), pid[0], 0.05 + 0.015 * k))
    LA_OFF = [  # off the ice: hat + scarf but no skates
        ((496, 1450), dict(THIEF, skin=hx('#8d5524'), hstyle='bob', hair=hx('#16161a')), 'back', ['point', 'cheer', None]),
        ((962, 1630), dict(THIEF, shirt=hx('#6c757d'), skin=hx('#ffdbac'), beard=True), 'front', ['coffee', None, 'phone']),
        ((470, 1772), dict(THIEF, skin=hx('#c68642'), hair=hx('#16161a')), 'front', ['phone', 'bag', None]),
    ]
    for (lx, ly), lf, lv, la in LA_OFF:
        stander(lx, ly, lf, la, view=lv)
    # in the stands: red bobble hat, no scarf; and one with both (sitting, off the ice)
    for (sx_, sy_, lf) in ((356, 520, dict(THIEF, scarf=None, skin=hx('#e0ac69'))), (804, 470, dict(THIEF, hair=hx('#b08968'), hstyle='long'))):
        pid[0] += 1; s9 = pid[0]
        add(sy_ + 1, lambda c, sx_=sx_, sy_=sy_, lf=lf, s9=s9: person(c, sx_, sy_, U, lf, t, sid=s9, pose='sit', act='clap', view='front'))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    SUS = {'redbeard': redbeard, 'barney': barney, 'marge': marge, 'squawk': squawk, 'thief': thief}
    sk, only = CFG.get('skip'), CFG.get('only')
    for _, _, fn in res:
        if sk and fn is SUS[sk]:
            continue
        if only and not (fn is ground or fn is SUS[only]):
            continue
        fn(ctx)
    scene_rink.count = pid[0]
