"""S2E3: the City Aquarium. Fixed camera (people at U = 1.01, shown at ZOOM 1.1).
First Mate Marge drifts through the walk-through tunnel with the crowd, Captain Redbeard lurks among the people at the
shark-tank glass, and Little Barney leans over the touch pool with the other kids; in round 3 he fishes the gold
doubloon out from among the starfish. Squawk perches on the anchor statue and swoops to swipe a shiny shell from
the gift shop counter. The orange tour submarine waits at its dock (the crew's getaway)."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from base import rrect
from airport3 import sign
from mall import COLS
import pirate
from pirate import parrot, doubloon, shell, dolphin, shark, fish, starfish, crab, jelly
from crew2 import REDBEARD, MARGE, BARNEY, PIP

CFG = {"dog_theft": 37.3, "theft": 37.3, "tmax": 1e9, "reach": 36.4, "grab": 40.3}

U = 1.01
TANK_Y = 700                         # front glass of the shark tank (water above)
TUN = (780, 1016)                    # tunnel water band; walkway y 862..958
POOL = (300, 1262, 178, 96)          # touch pool: centre x, y, rx, ry
COIN = (428, 1268)                   # the doubloon among the starfish
SHOW = (600, 1078, 440, 250)         # dolphin pool x, y, w, h
SHOP = (210, 1578)                   # gift-shop counter shell (Squawk's target)
ANCHOR = (400, 1540)                 # anchor statue (Squawk on top)
HIDE = (ANCHOR[0] + 2, ANCHOR[1] - 96)
GRAB = (SHOP[0] + 2, SHOP[1] - 10)
SUB = (850, 1700)

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); return f

def water(c, x, y, w, h, top='#0b4f7a', bot='#1b8fc0', r=0):
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, *hx(top)); g.add_color_stop_rgb(1, *hx(bot))
    if r:
        c.new_sub_path(); c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
        c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()
    else:
        c.rectangle(x, y, w, h)
    c.set_source(g); c.fill()

def caustics(c, x, y, w, h, t, sd, a=0.12):
    r = random.Random(sd)
    c.save(); c.rectangle(x, y, w, h); c.clip()
    for k in range(int(w * h / 2600)):
        x0, y0 = r.uniform(x, x + w), r.uniform(y, y + h); a0 = r.uniform(0, 6.3) + t * r.uniform(-0.6, 0.6)
        c.new_sub_path(); c.arc(x0, y0, r.uniform(10, 34), a0, a0 + 1.4)
    c.set_source_rgba(0.85, 0.97, 1, a); c.set_line_width(1.2); c.stroke()
    c.restore()

FISHC = ['#ffd60a', '#ff9f1c', '#e63946', '#4cc9f0', '#80ed99', '#f72585', '#ffffff', '#3a86ff']

# ---------------------------------------------------------------- crooks
MG_Y = 950
def marge_state(t):
    """Marge drifts through the tunnel with the crowd, stopping now and then to gaze up at the fish."""
    tc = min(t, CFG['tmax'])
    per = 14.0
    u = (tc + 3.0) % per
    a, b = 380, 650
    if u < 5.0:
        return a + (b - a) * smooth(u / 5.0), MG_Y, 1, True
    if u < 7.0:
        return b, MG_Y, 1, False
    if u < 12.0:
        return b + (a - b) * smooth((u - 7.0) / 5.0), MG_Y, -1, True
    return a, MG_Y, -1, False

def marge_pos(t):
    x, y, _, _ = marge_state(t); return x, y

RB_Y = 736
def redbeard_state(t):
    """Redbeard lurks at the shark-tank glass: mostly back to us, shuffling along, turning round to check for police."""
    tc = min(t, CFG['tmax'])
    per = 10.0
    u = (tc + 4.0) % per
    a, b = 640, 712
    if u < 4.0:
        return a, RB_Y, 'back', 1, False
    if u < 5.5:
        return a + (b - a) * smooth((u - 4.0) / 1.5), RB_Y, 'side', 1, True
    if u < 7.5:
        return b, RB_Y, 'front', 1, False
    if u < 9.0:
        return b + (a - b) * smooth((u - 7.5) / 1.5), RB_Y, 'side', -1, True
    return a, RB_Y, 'back', 1, False

def redbeard_pos(t):
    x, y, _, _, _ = redbeard_state(t); return x, y

BN = (488, 1262)
def barney_state(t):
    """Barney at the right-hand rim of the touch pool; in round 3 he leans in, then holds up the doubloon."""
    tc = min(t, CFG['tmax'])
    if tc < CFG['reach']:
        return BN[0], BN[1], ('telescope' if (tc % 7) < 2.5 else 'reach')
    if tc < CFG['grab']:
        return BN[0] - 6, BN[1], 'dig'
    return BN[0], BN[1], 'cheer'

def barney_pos(t):
    x, y, _ = barney_state(t); return x, y

def squawk_state(tt):
    """Squawk sits on the anchor statue; in round 3 he swoops to the gift-shop counter, takes a shell and flies back."""
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    fly = 1.3
    if tc < TH - fly:
        return HIDE, 'perch', -1, 0.0
    if tc < TH:
        k = smooth((tc - (TH - fly)) / fly)
        x = HIDE[0] + (GRAB[0] - HIDE[0]) * k; y = HIDE[1] + (GRAB[1] - HIDE[1]) * k - 80 * math.sin(k * math.pi)
        return (x, y), 'fly', -1, k
    if tc < TH + 0.35:
        return GRAB, 'grab', -1, 1.0
    if tc < TH + 0.35 + fly:
        k = smooth((tc - TH - 0.35) / fly)
        x = GRAB[0] + (HIDE[0] - GRAB[0]) * k; y = GRAB[1] + (HIDE[1] - GRAB[1]) * k - 80 * math.sin(k * math.pi)
        return (x, y), 'fly', 1, k
    return HIDE, 'perch', 1, 0.0

def anchor_statue(c, x, y, sd):
    shadow_ell(c, x + 4, y + 2, 30, 7)
    box(c, x - 22, y - 14, 44, 14, 12, hx('#adb5bd'), hx('#6c757d'), sd, 1.2)
    col = hx('#3d5a80')
    c.set_source_rgb(*col); c.set_line_width(7)
    c.move_to(x, y - 22); c.line_to(x, y - 86); c.stroke()
    c.set_line_width(5); c.move_to(x - 16, y - 76); c.line_to(x + 16, y - 76); c.stroke()
    c.arc(x, y - 90, 6, 0, 6.3); c.set_line_width(3.5); c.stroke()
    c.set_line_width(6); c.arc(x, y - 48, 22, 0.25 * math.pi, 0.75 * math.pi); c.stroke()
    for s_ in (-1, 1):
        c.move_to(x + s_ * 15, y - 34); c.line_to(x + s_ * 24, y - 40); c.line_to(x + s_ * 19, y - 28); c.close_path(); c.fill()

def submarine_top(c, x, y, s, t, sd):
    """The orange tour submarine bobbing at its dock (three-quarter top view)."""
    bob = 1.5 * math.sin(t * 1.6)
    c.save(); c.translate(x, y + bob); c.scale(s, s)
    shadow_ell(c, 0, 6, 92, 14)
    shape(c, ell_pts(0, -12, 88, 22, 28), hx('#f77f00'), sd, 0.4, 1.6)
    shape(c, ell_pts(0, -16, 80, 12, 24), hx('#fcbf49'), sd + 1, 0.3, 0.8)
    box(c, -18, -40, 40, 18, 22, hx('#f77f00'), hx('#d62828'), sd + 2, 1.2)
    for q in range(5):
        c.arc(-60 + q * 30, -10, 6, 0, 6.3); c.set_source_rgb(*hx('#caf0f8')); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
    c.move_to(84, -12); c.line_to(100, -22); c.line_to(100, -2); c.close_path(); c.set_source_rgb(*hx('#d62828')); c.fill()
    c.restore()

# ---------------------------------------------------------------- scene
def scene_aquarium(ctx, t=0.0, seed=83):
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
        """One-way flow through the tunnel: walks x0 -> x1, then re-enters at x0 (offscreen both ends)."""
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
    # =============== FLOOR, SHARK TANK, TUNNEL ===============
    def ground(c):
        c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#22304a')); c.fill()
        # lower hall floor: dark blue tiles with a wavy carpet runner
        c.rectangle(0, TUN[1], W, H); c.set_source_rgb(*hx('#2c3e5c')); c.fill()
        for x in range(0, W, 54):
            for y in range(TUN[1], 1900, 54):
                c.rectangle(x + 1, y + 1, 52, 52)
        c.set_source_rgba(1, 1, 1, 0.035); c.set_line_width(1); c.stroke()
        c.rectangle(0, 1470, W, 64); c.set_source_rgb(*hx('#1d3557')); c.fill()
        c.set_source_rgba(*hx('#48cae4'), 0.35); c.set_line_width(3)
        for k in range(2):
            c.move_to(0, 1490 + k * 22)
            for x in range(0, W + 40, 40):
                c.line_to(x, 1490 + k * 22 + 6 * math.sin(x * 0.03 + t * 0.6))
            c.stroke()
        # ---- the shark tank (top), its glass front at TANK_Y
        water(c, 0, 380, W, TANK_Y - 380, '#08324f', '#13709c')
        caustics(c, 0, 380, W, TANK_Y - 380, t, 5, 0.1)
        r_ = random.Random(11)
        for k in range(12):   # coral and rocks on the tank floor
            x0 = r_.uniform(0, W); c.new_sub_path(); c.arc(x0, TANK_Y - 6, r_.uniform(14, 34), math.pi, 0)
            c.set_source_rgb(*hx(['#6d597a', '#b56576', '#355070', '#e56b6f'][k % 4])); c.fill()
        for k in range(26):
            x0 = r_.uniform(0, W); h_ = r_.uniform(30, 80)
            c.move_to(x0, TANK_Y); c.curve_to(x0 + 8 * math.sin(t * 1.3 + k), TANK_Y - h_ / 2, x0 - 6, TANK_Y - h_ * 0.8, x0 + 6 * math.sin(t + k), TANK_Y - h_)
        c.set_source_rgba(*hx('#52b788'), 0.75); c.set_line_width(3); c.stroke()
        # a school of small fish wheeling round the tank
        for k in range(40):
            a = t * 0.35 + k * 0.16
            fx = 540 + 340 * math.cos(a) + 18 * math.sin(k * 2.1); fy = 520 + 60 * math.sin(a * 2) + 10 * math.cos(k)
            fish(c, fx, fy, 1.3, hx('#d8f3dc'), facing=(-1 if math.sin(a) > 0 else 1), t=t, sd=k)
        for k in range(10):
            fx = (k * 170 + t * (30 + 6 * k)) % 1240 - 80
            fish(c, fx, 430 + (k * 47) % 220, 2.2, hx(FISHC[k % 8]), facing=1, t=t, sd=k + 50)
        # rays gliding
        for k in range(2):
            rx = (1300 - (t * 40 + k * 600) % 1400) - 100; ry = 600 + 40 * k
            c.save(); c.translate(rx, ry); c.scale(1, 0.55 + 0.08 * math.sin(t * 2 + k))
            c.move_to(-30, 0); c.line_to(0, -26); c.line_to(30, 0); c.line_to(0, 26); c.close_path()
            c.restore(); c.set_source_rgb(*hx('#6b705c')); c.fill()
            c.move_to(rx + 28, ry); c.line_to(rx + 60, ry + 3); c.set_source_rgb(*hx('#6b705c')); c.set_line_width(1.5); c.stroke()
        # two sharks patrolling
        for k, (spd, yy, sz) in enumerate(((70, 470, 3.0), (52, 600, 2.6))):
            span = 1400; q = (t * spd + k * 700) % (2 * span)
            fc = 1 if q < span else -1
            sx_ = -160 + (q if q < span else 2 * span - q)
            shark(c, sx_, yy + 10 * math.sin(t * 0.8 + k), sz, facing=fc, sd=k * 10, t=t)
        # the diver scrubbing the glass
        dx_ = 250 + 40 * math.sin(t * 0.5); dy_ = 640
        c.save(); c.translate(dx_, dy_)
        for q in range(4):
            c.new_sub_path(); c.arc(8 + 3 * math.sin(t * 2 + q), -40 - ((t * 30 + q * 15) % 90), 2 + q % 2, 0, 6.3)
        c.set_source_rgba(1, 1, 1, 0.6); c.set_line_width(1); c.stroke()
        c.restore()
        # glass front with a reflective strip and handrail
        c.rectangle(0, TANK_Y - 10, W, 10); c.set_source_rgba(0.85, 0.97, 1, 0.35); c.fill()
        c.rectangle(0, TANK_Y, W, 10); c.set_source_rgb(*hx('#343a40')); c.fill()
        c.rectangle(0, TANK_Y + 10, W, 70); c.set_source_rgb(*hx('#2b3a55')); c.fill()
        # ---- the walk-through tunnel: water band with a glass walkway through it
        water(c, 0, TUN[0], W, TUN[1] - TUN[0], '#0d5c8a', '#1b98c9')
        caustics(c, 0, TUN[0], W, TUN[1] - TUN[0], t, 7, 0.14)
        for k in range(22):
            fx = (k * 113 + t * (40 + 5 * (k % 5)) * (1 if k % 2 else -1)) % 1240 - 80
            fy = TUN[0] + 14 + (k * 37) % 62 if k % 2 else TUN[1] - 16 - (k * 29) % 56
            fish(c, fx, fy, 2.0, hx(FISHC[k % 8]), facing=(1 if k % 2 else -1), t=t, sd=k + 90)
        for k in range(2):
            tx_ = (t * 35 * (1 if k else -1) + k * 500) % 1300 - 110
            c.save(); c.translate(tx_, TUN[1] - 34 if k else TUN[0] + 30); c.scale(1 if k else -1, 1)
            c.save(); c.scale(1, 0.75); c.arc(0, 0, 18, 0, 6.3); c.restore(); c.set_source_rgb(*hx('#606c38')); c.fill()
            for q in (-1, 1):
                c.new_sub_path(); c.arc(10, q * 12, 5, 0, 6.3); c.new_sub_path(); c.arc(-10, q * 12, 5, 0, 6.3)
            c.new_sub_path(); c.arc(21, 0, 6, 0, 6.3); c.set_source_rgb(*hx('#283618')); c.fill()
            c.restore()
        g = cairo.LinearGradient(0, 860, 0, 962)
        g.add_color_stop_rgb(0, *hx('#5fa8c9')); g.add_color_stop_rgb(0.12, *hx('#9cc5d8'))
        g.add_color_stop_rgb(0.88, *hx('#9cc5d8')); g.add_color_stop_rgb(1, *hx('#5fa8c9'))
        c.rectangle(0, 860, W, 102); c.set_source(g); c.fill()
        c.rectangle(0, 900, W, 26); c.set_source_rgba(*hx('#1d3557'), 0.25); c.fill()
        c.rectangle(0, 858, W, 4); c.rectangle(0, 960, W, 4); c.set_source_rgba(1, 1, 1, 0.7); c.fill()
        # ---- touch pool (left middle)
        px_, py_, prx, pry = POOL
        c.save(); c.translate(px_, py_); c.scale(1, pry / prx)
        c.arc(0, 0, prx + 14, 0, 6.3); c.set_source_rgb(*hx('#8d99ae')); c.fill()
        c.arc(0, 0, prx, 0, 6.3); c.restore()
        g = cairo.RadialGradient(px_, py_, 10, px_, py_, prx)
        g.add_color_stop_rgb(0, *hx('#48cae4')); g.add_color_stop_rgb(1, *hx('#0096c7')); c.set_source(g); c.fill()
        r2 = random.Random(21)
        for k in range(9):
            a = r2.uniform(0, 6.3); rr = r2.uniform(0.2, 0.75)
            c.new_sub_path(); c.arc(px_ + prx * rr * math.cos(a), py_ + pry * rr * math.sin(a), r2.uniform(10, 22), 0, 6.3)
        c.set_source_rgb(*hx('#6c757d')); c.fill()
        for k in range(14):
            a = r2.uniform(0, 6.3); rr = r2.uniform(0.15, 0.85)
            starfish(c, px_ + prx * rr * math.cos(a), py_ + pry * rr * math.sin(a), r2.uniform(1.6, 2.4),
                     hx(['#f77f00', '#e63946', '#ffb703', '#9d4edd'][k % 4]), r2.uniform(0, 6.3))
        for k in range(4):
            a = r2.uniform(0, 6.3); rr = r2.uniform(0.2, 0.8)
            crab(c, px_ + prx * rr * math.cos(a), py_ + pry * rr * math.sin(a), 1.6, t, k)
        if not grabbed:
            doubloon(c, COIN[0], COIN[1], 6.5, t, glow=0.35 + 0.3 * math.sin(t * 3))
        caustics(c, px_ - prx, py_ - pry, 2 * prx, 2 * pry, t, 9, 0.12)
        # ---- dolphin show pool (right middle)
        x_, y_, w_, h_ = SHOW
        rrect(c, x_ - 10, y_ - 10, w_ + 20, h_ + 20, 60); c.set_source_rgb(*hx('#e9ecef')); c.fill()
        water(c, x_, y_, w_, h_, '#00b4d8', '#0077b6', r=52)
        caustics(c, x_, y_, w_, h_, t, 13, 0.14)
        # the trainers' stage at the back of the pool
        rrect(c, x_ + 140, y_ - 30, 160, 40, 10); c.set_source_rgb(*hx('#fca311')); c.fill()
        sign(c, x_ + 24, y_ + 16, 170, 24, "DOLPHIN SHOW", hx('#023e8a'), sd=21402, size=11, posts=False)
    add(-10, ground)

    # shark-tank sign and the tunnel's glass arches (drawn over the walkers, faintly)
    def tank_sign(c):
        sign(c, 380, 396, 320, 34, "SHARK REEF", hx('#0077b6'), sd=21000, size=17, posts=False)
    add(400, tank_sign)
    def tunnel_glass(c):
        c.set_source_rgba(1, 1, 1, 0.16); c.set_line_width(5)
        for x in range(30, W, 120):
            c.move_to(x, 858); c.line_to(x, 964)
        c.stroke()
        sign(c, 30, 968, 190, 26, "OCEAN TUNNEL", hx('#1d3557'), sd=21001, size=12, posts=False)
    add(1000, tunnel_glass)

    # the diver inside the tank (behind the glass)
    dv = dict(P(kid=False), shirt=hx('#1b1b1f'), pants=hx('#1b1b1f'), hat='beanie', hatc=hx('#1b1b1f'), shades=hx('#4cc9f0'))
    def diver(c):
        dx_ = 250 + 40 * math.sin(t * 0.5)
        c.save(); c.translate(dx_, 640); c.rotate(-0.25)
        person(c, 0, 0, U, dv, t, sid=21100, view='front', act='wave')
        c.restore()
        c.rectangle(dx_ - 30, 600, 60, 50); c.set_source_rgba(*hx('#13709c'), 0.25); c.fill()
    add(650, diver)

    # =============== SHARK-TANK GLASS CROWD (with Redbeard) ===============
    GX = [70, 118, 168, 214, 262, 310, 356, 404, 452, 500, 548, 596, 690, 760, 806, 852, 900, 948, 996]
    for k, x in enumerate(GX):
        f = P(kid=(k in (2, 7, 12, 16)))
        if k == 10:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), big=True, kid=False)
        if k == 13:
            f = dict(f, coat=True, shirt=hx('#ae2012'), beard=True, hair=hx('#9c3b12'), hat='beanie', hatc=hx('#1b1b1f'), big=True, kid=False)
        if k == 15:
            f = dict(f, beard=True, hair=hx('#b5501c'), coat=True, shirt=hx('#7f4f24'), hat='top', hatc=hx('#1b1b1f'), kid=False)
        y = 734 + (k % 3) * 8
        stander(x + rng.uniform(-6, 6), y, f, ['point', 'photo', None, 'phone', 'selfie', 'chat', 'point'], view=('front' if k % 5 == 3 else 'back'))
    def redbeard(c):
        x, y, v, fc, mv = redbeard_state(t)
        person(c, x, y, U, REDBEARD, t, sid=9970, view=v, facing=fc, walk=(t * 2.6) if mv else None, act=(None if mv else 'telescope' if v == 'front' else None))
    items.append((lambda tt: RB_Y, len(items), redbeard))
    # a second row of viewers behind, and a guide with a microphone
    for k in range(14):
        f = P(kid=(k % 5 == 2)); x = 80 + k * 66 + rng.uniform(-10, 10)
        stander(x, 768 + (k % 2) * 6, f, ['phone', None, 'chat', 'photo', 'coffee'], view='back')
    gd = dict(P(kid=False), shirt=hx('#0077b6'), lanyard=True, hat='cap', hatc=hx('#0077b6'))
    add(772, lambda c: person(c, 640, 772, U, gd, t, sid=21200, view='front', act=('point' if (t % 6) < 3 else 'wave')))

    # =============== TUNNEL CROWD (with Marge) ===============
    for i in range(44):
        f = P(kid=(i % 6 == 2))
        if i in (5, 19):
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False, hstyle='pony')
        if i in (11,):
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#168aad')), shirt=hx('#168aad'), hoop=True, hstyle='pony', kid=False)
        if i in (26,):
            f = dict(f, hat='bandana', hatc=hx('#c1121f'), patch=False, stripes=(hx('#f8f9fa'), hx('#277da1')), shirt=hx('#277da1'), kid=False)
        right = i % 2 == 0
        y = 884 + (i * 13) % 60
        spd = rng.uniform(16, 30)
        flow(-60 if right else W + 60, W + 60 if right else -60, y, spd, rng.uniform(0, 80), f,
             act=rng.choice([None, None, 'point', 'photo', 'phone', 'chat', 'selfie']))
    # a few stopping to gaze up at the fish
    for k, x in enumerate((180, 290, 520, 800, 930)):
        f = P(kid=(k == 3))
        if k == 1:
            f = dict(f, hat='bandana', hatc=hx('#e63946'), bspots=hx('#ffffff'), hoop=True, kid=False)
        stander(x, 896 + (k % 2) * 34, f, ['point', 'photo', None, 'selfie'], view=('front' if k % 2 else 'back'))
    def marge(c):
        x, y, fc, mv = marge_state(t)
        person(c, x, y, U, MARGE, t, sid=9960, view='side', facing=fc, walk=(t * 2.0) if mv else None, act=(None if mv else 'point'))
    items.append((lambda tt: marge_pos(tt)[1], len(items), marge))

    # =============== TOUCH POOL (with Barney) ===============
    px_, py_, prx, pry = POOL
    RIM = []
    for k in range(16):
        a = -math.pi / 2 + k * 2 * math.pi / 16
        RIM.append((px_ + (prx + 26) * math.cos(a), py_ + (pry + 20) * math.sin(a), a))
    for k, (x, y, a) in enumerate(RIM):
        if k in (4,):          # Barney's spot (right-hand rim)
            continue
        f = P(kid=(k % 3 != 1))
        if k in (3, 9):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if k == 5:
            f = dict(f, kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.2, shirt=hx('#e63946'), stripes=None)
        if k == 13:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#3a86ff')), shirt=hx('#3a86ff'), kerchief=hx('#ffb703'))
        ca = math.cos(a); sa = math.sin(a)
        if abs(ca) > 0.6:
            v, fc = 'side', (-1 if ca > 0 else 1)
        else:
            v, fc = ('front' if sa < 0 else 'back'), 1
        stander(x, y, f, ['reach', 'reach', 'point', None, 'photo', 'reach'], view=v, facing=fc)
    for k, (x, y) in enumerate(((528, 1222), (532, 1310), (96, 1236))):
        f = P(kid=(k != 2))
        if k == 1:
            f = dict(f, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='beanie', hatc=hx('#14213d'))
        stander(x, y, f, ['point', 'reach', None], view='side', facing=(-1 if x > px_ else 1))
    st = dict(P(kid=False), shirt=hx('#2a9d8f'), lanyard=True, hat='cap', hatc=hx('#2a9d8f'))
    add(1130, lambda c: person(c, 300, 1130, U, st, t, sid=21300, view='front', act=('point' if (t % 5) < 2.5 else 'reach')))
    add(1420, lambda c: sign(c, 180, 1396, 240, 24, "TOUCH POOL - 2 FINGERS!", hx('#2a9d8f'), sd=21301, size=10, posts=False))
    def barney(c):
        x, y, act = barney_state(t)
        f = dict(BARNEY)
        f['slip'] = 0.85 if (act == 'telescope' and (t % 3) < 1.0) else 0.45
        person(c, x, y, U, f, t, sid=9990, view='side', facing=-1, act=act)
        if act == 'cheer' and t < CFG['tmax'] + 1:
            doubloon(c, x - 3, y - 66, 5.2, t, glow=0.6)
    items.append((lambda tt: BN[1], len(items), barney))

    # =============== DOLPHIN SHOW (right middle) ===============
    x_, y_, w_, h_ = SHOW
    def dolphins(c):
        for k in range(2):
            per = 5.0; u = (t + k * 2.5) % per
            if u < 1.6:   # a leap
                q = u / 1.6
                cx_ = x_ + 90 + q * 260 if k == 0 else x_ + w_ - 90 - q * 260
                cy_ = y_ + 150 - 120 * math.sin(q * math.pi)
                ang = (-1 if k == 0 else 1) * math.cos(q * math.pi) * 0.9
                dolphin(c, cx_, cy_, 2.2 * (1 if k == 0 else -1), ang * (1 if k == 0 else -1), sd=k)
                if q > 0.9 or q < 0.1:
                    for s_ in range(5):
                        c.new_sub_path(); c.arc(cx_ + (s_ - 2) * 10, y_ + 150 - 6 * (s_ % 2), 5, 0, 6.3)
                    c.set_source_rgba(1, 1, 1, 0.8); c.fill()
            else:         # swimming round under the surface
                q = (u - 1.6) / (per - 1.6)
                a = q * 2 * math.pi + k * math.pi
                cx_ = x_ + w_ / 2 + 150 * math.cos(a); cy_ = y_ + h_ / 2 + 70 * math.sin(a)
                c.save(); c.push_group()
                dolphin(c, cx_, cy_, 2.0, a + math.pi / 2, sd=k + 5)
                c.pop_group_to_source(); c.paint_with_alpha(0.55); c.restore()
    add(y_ + 150, dolphins)
    # trainers on the stage, and a beach ball
    for k in range(2):
        tr = dict(P(kid=False), shirt=hx('#1d3557'), pants=hx('#1d3557'), hstyle='pony' if k else 'short')
        add(y_ - 4, lambda c, k=k, tr=tr: person(c, x_ + 190 + k * 60, y_ - 4, U, tr, t, sid=21400 + k, view='front',
                                                  act=('wave' if (t + k) % 5 < 1.6 else 'point')))
    add(y_ + 200, lambda c: (c.arc(x_ + 330, y_ + 200 + 4 * math.sin(t * 2), 9, 0, 6.3),
                             c.set_source_rgb(*hx('#ffd60a')), c.fill_preserve(), c.set_source_rgb(*INKC), c.set_line_width(1), c.stroke()))
    # splash-zone seats below the pool, some audience in ponchos
    for row, yy in enumerate((1372, 1418, 1462)):
        for q in range(11):
            if rng.random() < 0.08:
                continue
            x = x_ + 14 + q * 40 + (row % 2) * 18
            f = P(kid=(rng.random() < 0.3))
            if rng.random() < 0.3:
                f = dict(f, coat=True, shirt=hx(rng.choice(['#4cc9f0', '#ffd60a', '#f72585'])), hat='hood', hatc=f['shirt'] if False else hx('#4cc9f0'))
            if row == 0 and q == 7:
                f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#c1440e'), hat='flat', hatc=hx('#1b1b1f'), kid=False)
            pid[0] += 1; s = pid[0]; at = routine(s, ['clap', 'cheer', 'photo', None, 'eat', 'point', 'clap'])
            add(yy, lambda c, x=x, yy=yy, f=f, s=s, at=at: person(c, x, yy, U, f, t, sid=s, pose='sit', act=at(t), view='back'))
    def benches(c):
        for yy in (1376, 1422, 1466):
            c.rectangle(x_ - 4, yy - 6, w_ + 30, 8); c.set_source_rgb(*hx('#457b9d')); c.fill()
    add(1340, benches)

    # =============== MID AISLES ===============
    for i in range(18):
        f = P(kid=(i % 5 == 1))
        if i == 6:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 9:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        y = 1066 + (i % 3) * 8 if i < 9 else 1494 + (i % 3) * 10
        walker(rng.uniform(-60, 300), rng.uniform(700, 1140), y, rng.uniform(20, 34), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'coffee', 'chat', 'parkmap']), pause=rng.uniform(0, 2.0))

    # =============== LOWER HALL ===============
    # gift shop (left) with the shell display
    def giftshop(c):
        box(c, 40, 1560, 300, 26, 40, hx('#fdf0d5'), hx('#0096c7'), 22000, 1.4)
        for q in range(12):
            c.rectangle(46 + q * 24, 1520, 18, 10); c.set_source_rgb(*hx(['#ff70a6', '#48cae4', '#ffd60a', '#80ed99'][q % 4])); c.fill()
        sign(c, 120, 1490, 150, 24, "GIFT SHOP", hx('#0096c7'), sd=22001, size=12, posts=False)
        for q in range(5):
            if q == 3 and t >= DT:
                continue
            shell(c, 150 + q * 30 + (0 if q != 3 else SHOP[0] - 240), SHOP[1] - 4, 2.0 if q == 3 else 1.6, t + q)
    add(1586, giftshop)
    # plush toys on the shop shelf: a toy parrot (blue/yellow) and a toy shark
    add(1588, lambda c: parrot(c, 300, 1576, U * 1.1, t, col=dict(body=hx('#3a86ff'), head=hx('#ffd60a'), wing=hx('#1d4ed8'),
                                                                   tip=hx('#e63946'), tail=hx('#1d4ed8')), sd=8))
    add(1588, lambda c: shark(c, 80, 1572, 0.9, facing=1, sd=40, t=0))
    sa_ = dict(P(kid=False), shirt=hx('#0096c7'), lanyard=True, hstyle='bun')
    def shopgirl(c):
        x, y = 190, 1548
        if t > DT + 0.1:
            person(c, x, y, U, dict(sa_, mood='o'), t, sid=22002, act='point', view='front', pose=('jump' if (t - DT) % 0.6 < 0.3 else 'stand'))
            if t < DT + 3.2:
                pop(c, "HEY!", x + 4, y - 86, PAL['red'], 13)
        else:
            person(c, x, y, U, sa_, t, sid=22002, act=('serve' if (t % 6) < 3 else 'type'), view='front')
    add(1548, shopgirl)
    for q in range(5):
        f = P(kid=(q in (1, 4))); pid[0] += 1; s = pid[0]
        qx = 70 + q * 56; qy = 1622 + (q % 2) * 8
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='back', act=['bag', None, 'rummage', 'phone', 'point'][q]))
    # the anchor statue (Squawk on top)
    add(ANCHOR[1], lambda c: anchor_statue(c, ANCHOR[0], ANCHOR[1], 22100))
    # jellyfish columns (middle)
    def jellies(c):
        for k, jx in enumerate((520, 600, 680)):
            c.save(); c.translate(jx, 1600)
            shadow_ell(c, 2, 2, 30, 7)
            g = cairo.LinearGradient(0, -110, 0, 0)
            g.add_color_stop_rgb(0, *hx('#3c096c')); g.add_color_stop_rgb(1, *hx('#7b2cbf'))
            rrect(c, -26, -110, 52, 110, 22); c.set_source(g); c.fill_preserve()
            c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke()
            for q in range(3):
                jelly(c, -8 + q * 8, -86 + ((t * 8 + q * 30 + k * 13) % 70), 1.7, t, col=hx(['#ff8fab', '#ffc8dd', '#cdb4db'][q]), sd=q + k)
            c.rectangle(-26, -110, 8, 110); c.set_source_rgba(1, 1, 1, 0.12); c.fill()
            c.restore()
    add(1600, jellies)
    for k, (x, y) in enumerate(((490, 1634), (560, 1640), (640, 1630), (712, 1638), (600, 1668))):
        f = P(kid=(k in (1, 4)))
        if k == 3:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        stander(x, y, f, ['photo', 'point', None, 'selfie'], view='back')
    # café tables (right)
    for k, (cx_, cy_) in enumerate(((720, 1560), (800, 1590), (880, 1560), (960, 1590))):
        add(cy_, lambda c, cx_=cx_, cy_=cy_, k=k: (shadow_ell(c, cx_, cy_ + 2, 20, 5), c.arc(cx_, cy_ - 10, 15, 0, 6.3),
                                                  c.set_source_rgb(*hx('#f8f9fa')), c.fill_preserve(), c.set_source_rgb(*INKC), c.set_line_width(1.2), c.stroke()))
        for s_ in (-1, 1):
            f = P(kid=(rng.random() < 0.25)); pid[0] += 1; s = pid[0]; at = routine(s, ['eat', 'drink', 'chat', 'coffee', 'phone'])
            add(cy_ + 4, lambda c, cx_=cx_, cy_=cy_, s_=s_, f=f, s=s, at=at: person(c, cx_ + s_ * 24, cy_ + 4, U, f, t, sid=s, pose='sit',
                                                                                       act=at(t), view='side', facing=-s_))
    add(1536, lambda c: sign(c, 760, 1506, 170, 24, "REEF CAFE", hx('#e76f51'), sd=22200, size=12, posts=False))
    # the tour submarine at its dock (bottom right) with a queue
    def dock(c):
        water(c, 720, 1660, 330, 90, '#0077b6', '#00b4d8', r=20)
        caustics(c, 720, 1660, 330, 90, t, 17, 0.15)
    add(1650, dock)
    add(SUB[1] + 10, lambda c: submarine_top(c, SUB[0], SUB[1] + 10, 1.0, t, 22300))
    add(1650, lambda c: sign(c, 760, 1632, 180, 24, "SUB TOURS", hx('#f77f00'), sd=22301, size=12, posts=False))
    for q in range(7):
        f = P(kid=(q in (2, 5))); pid[0] += 1; s = pid[0]
        if q == 4:
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        qx = 700 - q * 44; qy = 1790 + (q % 2) * 8
        add(qy, lambda c, qx=qx, qy=qy, f=f, s=s, q=q: person(c, qx, qy, U, f, t, sid=s, view='side', facing=1,
                                                             act=['phone', None, 'point', 'chat', None, 'bag', 'coffee'][q]))
    cap_ = dict(P(kid=False), shirt=hx('#f8f9fa'), hat='captain', hatc=hx('#f8f9fa'), beard=True, hair=hx('#dee2e6'))
    add(1784, lambda c: person(c, 760, 1784, U, cap_, t, sid=22302, view='front', act=('wave' if (t % 7) < 2 else 'paper')))
    # a seagull on the dock rail (a bird look-alike)
    add(1662, lambda c: parrot(c, 1000, 1662, U * 1.05, t, facing=-1, col=dict(body=hx('#f8f9fa'), head=hx('#f8f9fa'), wing=hx('#adb5bd'),
                                                                                tip=hx('#495057'), tail=hx('#adb5bd'), beak=hx('#ffb703')), sd=12))
    # people crossing the lower hall
    for i in range(44):
        f = P(kid=(i % 5 == 1))
        if i in (4, 21):
            f = dict(f, kid=True, stripes=(hx('#f8f9fa'), hx('#1d4ed8')), shirt=hx('#1d4ed8'), hat='cap', hatc=hx('#1b1b1f'))
        if i == 13:
            f = dict(f, hat='bandana', hatc=hx('#d62828'), bspots=hx('#ffffff'), kid=False)
        walker(rng.uniform(-60, 400), rng.uniform(560, 1140), rng.uniform(1680, 1760), rng.uniform(20, 36), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'phone', 'bag', 'coffee', 'chat', 'tray']), pause=rng.uniform(0, 2.0))
    for i in range(6):
        f = P(kid=(i % 3 == 0))
        walker(rng.uniform(380, 460), rng.uniform(380, 460), 1660, rng.uniform(22, 34), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'phone', 'bag']), y1=rng.uniform(1760, 1830), pause=rng.uniform(0.5, 2.0))
    # a school trip: a teacher with a flag leading a line of kids in yellow caps across the hall
    for q in range(11):
        f = P(kid=(q > 0))
        if q == 0:
            f = dict(f, shirt=hx('#6a4c93'), hat='none', kid=False)
        else:
            f = dict(f, hat='cap', hatc=hx('#ffd60a'))
        walker(860 - q * 34, 140 - q * 34, 1724 + (q % 2) * 10, 18, 0.0, f, U, act=('point' if q == 0 else rng.choice([None, 'chat', 'bag'])),
               pause=1.5)
    # more people by the jellyfish and the café
    for k in range(8):
        f = P(kid=(k % 4 == 1))
        stander(470 + k * 36 + rng.uniform(-6, 6), 1676 + (k % 2) * 10, f, ['photo', 'point', None, 'selfie', 'chat'], view=('back' if k % 3 else 'front'))
    # Officer Pip on duty by the ticket desk with his coffee and magnifier
    def desk(c):
        box(c, 230, 1812, 200, 22, 34, hx('#f1efe9'), hx('#1d3557'), 22400, 1.4)
        sign(c, 270, 1770, 120, 22, "TICKETS", hx('#1d3557'), sd=22401, size=11, posts=False)
    add(1834, desk)
    tk = dict(P(kid=False), shirt=hx('#1d3557'), lanyard=True)
    add(1806, lambda c: person(c, 330, 1806, U, tk, t, sid=22402, view='front', act='type'))
    def pip(c):
        x = 520 + 10 * math.sin(t * 0.4)
        if t > TH + 0.4:
            person(c, x, 1800, U, dict(PIP, mood='o'), t, sid=13100, act='point', pose=('jump' if (t - TH) % 0.6 < 0.3 else 'stand'))
        else:
            person(c, x, 1800, U, PIP, t, sid=13100, act=('coffee' if (t % 8) < 5 else 'magnify'))
    add(1800, pip)

    # =============== SQUAWK ===============
    def squawk(c):
        (x, y), st_, fc, k = squawk_state(t)
        has = 'shell' if t >= DT else False
        if st_ == 'perch':
            parrot(c, x, y, U * 1.25, t, facing=fc, has=has, sd=3)
        elif st_ == 'grab':
            parrot(c, x, y - 6, U * 1.4, t, mode='fly', facing=fc, has='shell', sd=3)
        else:
            parrot(c, x, y, U * 1.4, t, mode='fly', facing=fc, has=has, sd=3)
    items.append((lambda tt: (ANCHOR[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))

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
    scene_aquarium.count = pid[0]
