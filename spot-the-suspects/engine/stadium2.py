"""S1E3 (rebuilt): a packed, busy football stadium with jointed, animated people.
Where's-Wally density: everyone is doing something, all the time."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, hatch_clip, SKINS, HAIRS, dog as dog_top
from overhead2 import *
from rig import person, smooth
from airport3 import sign

CFG = {"lola_theft": 30.8, "dog_theft": 33.3, "tmax": 1e9}

TEAM = hx('#2a9d8f'); AWAY = hx('#e76f51')
FAR_A = [354 + k * 24 for k in range(5)]           # upper far tier rows
GANG_Y = 482                                       # walkway across the far stand
FAR_B = [512 + k * 24 for k in range(6)]           # lower far tier rows
FAR_ROWS = FAR_A + FAR_B
NEAR_ROWS = [1148 + k * 24 for k in range(8)] + [1352 + k * 24 for k in range(8)]   # near stand rows (fans face the pitch)
GANG2_Y = 1334                                     # walkway across the near stand (Ziggy hunts here)
PITCH = (40, 700, 1000, 320)
SQ = 320 / 450.0
def PY(y):
    """Pitch-level y (designed for a 450-tall pitch) squeezed onto the shorter pitch."""
    return 700 + (y - 700) * SQ
U_FAN = 0.41; U_NEAR = 0.43; U_PITCH = 0.56; U_CON = 0.54

# ---------------------------------------------------------------- shared clocks
def goal_phase(t):
    u = t % 15.0
    return (u - 9.2) if 9.2 < u < 12.2 else None

def wave_x(t):
    return ((t % 13.0) / 13.0) * 1700 - 300

# ---------------------------------------------------------------- Ziggy: hunting along the far-stand walkway
ZSEG = [(3.0, 'walk', 90), (2.4, 'crouch', 0), (1.2, 'climb', 0), (2.6, 'walk', 80), (1.6, 'peer', 0),
        (3.0, 'walk', -95), (2.2, 'crouch', 0), (2.6, 'walk', -75)]
ZPER = sum(s[0] for s in ZSEG)
def zig_state(t):
    tc = min(t, CFG['tmax'])
    u = tc % ZPER
    x = 520.0
    for dur, mode, dx in ZSEG:
        if u < dur:
            k = u / dur
            return x + dx * k, GANG2_Y + 2, mode, (1 if dx >= 0 else -1), u
        x += dx; u -= dur
    return x, GANG2_Y + 2, 'peer', 1, 0

def zig_pos(t):
    x, y, mode, fc, _ = zig_state(t)
    return x, y

# ---------------------------------------------------------------- Sid: hot-dog seller in the left aisle of the near stand
AISLE_L = 316
def sid_state(t):
    tc = min(t, CFG['tmax'])
    u = tc % 16.0
    top, bot = 1140, 1526
    if u < 6.0:
        return AISLE_L, top + (bot - top) * smooth(u / 6.0), 'down', u
    if u < 8.0:
        return AISLE_L, bot, 'throwL', u - 6.0
    if u < 14.0:
        return AISLE_L, bot - (bot - top) * smooth((u - 8.0) / 6.0), 'up', u - 8.0
    return AISLE_L, top, 'throwR', u - 14.0

def sid_pos(t):
    x, y, _, _ = sid_state(t)
    return x, y

# ---------------------------------------------------------------- Lola: the trophy-cabinet job
CAB = (470, 1790)
def lola_state(t):
    tc = min(t, CFG['tmax']); L = CFG['lola_theft']
    if tc < L - 7.0:
        return 720 + 14 * math.sin(tc * 0.6), 1840, 'browse'
    if tc < L - 4.6:
        k = smooth((tc - (L - 7.0)) / 2.4)
        return 720 - 222 * k, 1840, 'walkL'
    if tc < L - 0.6:
        return 498, 1838, 'pick'
    if tc < L + 0.6:
        return 498, 1838, 'grab'
    if tc < L + 1.4:
        return 498, 1840, 'stash'
    k = tc - (L + 1.4)
    if k < 6.5:
        return 498 + 36 * k, 1842, 'walkR'
    return 732 + 10 * math.sin((k - 6.5) * 0.6), 1842, 'browse2'

def lola_pos(t):
    x, y, _ = lola_state(t)
    return x, y

HIDE = (372, 1772)
GRAB = (232, 1846)
def bandit_state(tt):
    TH = CFG['dog_theft']; tc = min(tt, CFG['tmax'])
    if tc < TH - 4.6:
        return HIDE, 'peek', -1
    if tc < TH - 0.3:
        k = (tc - (TH - 4.6)) / 4.3
        return (HIDE[0] + (GRAB[0] - HIDE[0]) * k, HIDE[1] + (GRAB[1] - HIDE[1]) * k), 'sneak', -1
    if tc < TH + 0.3:
        return GRAB, 'grab', -1
    if tc < TH + 2.3:
        k = (tc - TH - 0.3) / 2.0
        return (GRAB[0] + (HIDE[0] - GRAB[0]) * k, GRAB[1] + (HIDE[1] - GRAB[1]) * k), 'run', 1
    return HIDE, 'peek', -1

def hotdog_sprite(ctx, x, y, s=1.0, ang=-0.3):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s)
    shape(ctx, ell_pts(0, 0, 9, 3.8, 8), hx('#e9c46a'), 9101, 0.1, 1)
    shape(ctx, ell_pts(0, -1.2, 10.5, 2, 8), hx('#c8553d'), 9102, 0.05, 0.8)
    ctx.move_to(-7, -2); ctx.curve_to(-3, -4.5, 1, 0, 5, -2.5); ctx.set_source_rgb(*hx('#ffd60a')); ctx.set_line_width(1.1); ctx.stroke()
    ctx.restore()

def map_glow(ctx, x, y, s=1.0, a=1.0):
    g = cairo.RadialGradient(x, y, 0, x, y, 18 * s)
    g.add_color_stop_rgba(0, 1, 0.9, 0.45, 0.9 * a); g.add_color_stop_rgba(1, 1, 0.9, 0.45, 0)
    ctx.arc(x, y, 18 * s, 0, 6.3); ctx.set_source(g); ctx.fill()
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    shape(ctx, [(-8, -6), (7, -7), (8, 6), (-7, 7)], hx('#e9d8a6'), 9201, 0.3, 1)
    ctx.move_to(-5, 3); ctx.curve_to(-2, -4, 2, 4, 5, -3); ctx.set_source_rgb(*hx('#d62828')); ctx.set_line_width(0.8); ctx.stroke()
    ctx.restore()

# ---------------------------------------------------------------- the match
BALL = [  # (time in 15 s cycle, x, y, kicker id or None)
    (0.0, 540, 925, 'h4'), (1.4, 410, 820, 'h2'), (2.8, 520, 1040, 'h5'), (4.0, 700, 980, 'a1'), (5.3, 610, 800, 'a4'),
    (6.4, 760, 860, 'h3'), (7.6, 880, 950, 'h6'), (8.6, 930, 900, 'h6s'), (9.2, 1030, 912, None), (11.6, 1030, 920, None),
    (12.4, 540, 925, None), (15.0, 540, 925, 'h4')]

def ball_at(t):
    u = t % 15.0
    for (ta, xa, ya, _), (tb, xb, yb, _) in zip(BALL, BALL[1:]):
        if ta <= u <= tb:
            k = (u - ta) / max(1e-6, tb - ta)
            if tb - ta < 2.0:
                k = 1 - (1 - k) ** 1.6
            hop = 22 * math.sin(k * math.pi) if (tb - ta) < 2.0 and math.hypot(xb - xa, yb - ya) > 180 else 0
            return xa + (xb - xa) * k, PY(ya + (yb - ya) * k), hop
    return 540, PY(925), 0

def next_target(i):
    return BALL[i + 1][1], BALL[i + 1][2]


def scene_stadium(ctx, t=0.0, seed=33):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    P = lambda **k: rand_person(rng, **k)
    items = []
    def add(y, fn):
        items.append((y, len(items), fn))
    gp = goal_phase(t)
    goal_on = gp is not None
    wx = wave_x(t)
    pid = [0]
    def walker(x0, x1, y, speed, off, f, u, act=None, pause=0.0):
        """Side-view walker crossing between x0 and x1 (and back again), phase locked to distance."""
        pid[0] += 1; s = pid[0]
        d = abs(x1 - x0); per = 2 * d / speed + 2 * pause
        def pos(tt):
            q = (tt + off) % per
            if q < d / speed:
                return x0 + (x1 - x0) * q / (d / speed), (1 if x1 > x0 else -1), q * speed, True
            q -= d / speed
            if q < pause:
                return x1, (1 if x1 > x0 else -1), 0, False
            q -= pause
            if q < d / speed:
                return x1 + (x0 - x1) * q / (d / speed), (-1 if x1 > x0 else 1), q * speed, True
            return x0, (-1 if x1 > x0 else 1), 0, False
        def fn(c):
            x, fc, dist, moving = pos(t)
            person(c, x, y, u, f, t, sid=s, view='side', facing=fc,
                   walk=(dist / (16.0 * u) + s) if moving else None, act=act)
        add(y, fn)
    def vwalker(x, y0, y1, speed, off, f, u, act=None):
        pid[0] += 1; s = pid[0]
        d = abs(y1 - y0); per = 2 * d / speed
        def fn(c):
            q = (t + off) % per
            if q < d / speed:
                y = y0 + (y1 - y0) * q / (d / speed); vw = 'front' if y1 > y0 else 'back'
            else:
                q -= d / speed; y = y1 + (y0 - y1) * q / (d / speed); vw = 'back' if y1 > y0 else 'front'
            person(c, x, y, u, f, t, sid=s, view=vw, walk=(t * speed / (16.0 * u)) + s, act=act)
        items.append((lambda tt, x=x: _vy(tt), len(items), fn))
        def _vy(tt):
            q = (tt + off) % per
            return y0 + (y1 - y0) * q / (d / speed) if q < d / speed else y1 + (y0 - y1) * (q - d / speed) / (d / speed)
    def pop(c, s_, x, y, col, size=12):
        if (t * 3) % 1 < 0.75:
            txt(c, s_, x, y, size, col)

    # ---------------- crowd behaviour: everyone has a routine ----------------
    SEATED = ['eat', 'drink', 'phone', 'photo', 'clap', 'chat', 'chat', 'hotdog', 'scratch', 'point', 'finger', 'flag', 'text',
              None, None, 'shrug', 'cheer']
    STANDING = ['scarfup', 'cheer', 'clap', 'photo', 'stretch', 'point', 'flag']
    def routine(sid_, home):
        r = random.Random(sid_ * 7 + 3)
        acts = [r.choice(SEATED) for _ in range(5)]
        stands = [r.random() < 0.18 for _ in range(5)]
        durs = [r.uniform(2.2, 5.0) for _ in range(5)]
        per = sum(durs); off = r.uniform(0, per)
        def at(tt):
            u = (tt + off) % per
            for a_, st_, d_ in zip(acts, stands, durs):
                if u < d_:
                    return a_, st_, u
                u -= d_
            return acts[0], stands[0], 0
        return at, home

    # =============== FAR STAND ===============
    ctx.rectangle(0, 0, W, 290); ctx.set_source_rgb(*hx('#3d405b')); ctx.fill()
    for k in range(12):
        ctx.rectangle(k * 92, 0, 5, 290); ctx.set_source_rgba(1, 1, 1, 0.07); ctx.fill()
    box(ctx, -10, 262, W + 20, 14, 24, hx('#e0e1dd'), hx('#778da9'), 20000, 1.4)
    for k in range(9):
        ctx.arc(60 + k * 120, 250, 8, 0, 6.3); ctx.set_source_rgb(*hx('#fffbe6')); ctx.fill()
        ctx.arc(60 + k * 120, 250, 8, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.1); ctx.stroke()
    ctx.rectangle(0, 276, W, 390); ctx.set_source_rgb(*hx('#c4c9d3')); ctx.fill()
    for r, y in enumerate(FAR_ROWS):
        ctx.rectangle(0, y - 20, W, 24); ctx.set_source_rgb(*(hx('#d8dbe2') if r % 2 else hx('#cdd1da'))); ctx.fill()
        ctx.rectangle(0, y + 2, W, 3); ctx.set_source_rgb(*hx('#8d99ae')); ctx.fill()
    ctx.rectangle(0, GANG_Y - 16, W, 22); ctx.set_source_rgb(*hx('#b8bec9')); ctx.fill()
    ctx.rectangle(0, GANG_Y + 6, W, 3); ctx.set_source_rgb(*hx('#6c757d')); ctx.fill()
    for ax in (330, 760):
        ctx.rectangle(ax - 15, 276, 30, 380); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
        for yy in range(280, 656, 11):
            ctx.rectangle(ax - 15, yy, 30, 1.6); ctx.set_source_rgba(*INKC, 0.3); ctx.fill()
    SCREEN = (880, 340, 180, 104)
    for r, y in enumerate(FAR_ROWS):
        n = 0
        x = 12 + (r % 2) * 17
        while x < W:
            xx = x + rng.uniform(-3, 3); x += 25 + rng.uniform(-2, 4)
            if abs(xx - 330) < 20 or abs(xx - 760) < 20:
                rng.random(); continue
            if SCREEN[0] - 10 < xx < SCREEN[0] + SCREEN[2] + 10 and y < SCREEN[1] + SCREEN[3] + 24:
                rng.random(); continue
            f = P(kid=(rng.random() < 0.18))
            if rng.random() < 0.55:
                f['scarf'] = TEAM if rng.random() < 0.72 else AWAY
            if rng.random() < 0.3:
                f['fingerc'] = rng.choice(['#ffd60a', '#2a9d8f', '#ff70a6'])
            pid[0] += 1; s = pid[0] + 20000
            at, _ = routine(s, (xx, y))
            away = f.get('scarf') == AWAY
            seat_c = TEAM if (n + r) % 9 else AWAY; n += 1
            def fan(c, xx=xx, y=y, f=f, s=s, at=at, seat_c=seat_c, away=away):
                shape(c, rect_pts(xx - 8, y - 10, 16, 8, 3), seat_c, s, 0.1, 0.8)
                up = abs(xx - wx) < 70
                if goal_on and not away:
                    person(c, xx, y + 3, U_FAN, f, t, sid=s, pose='jump', act='cheer')
                elif goal_on and away:
                    person(c, xx, y + 3, U_FAN, f, t, sid=s, pose='sit', act='shrug')
                elif up:
                    person(c, xx, y + 3, U_FAN, f, t, sid=s, pose='jump', act='stretch')
                else:
                    a_, st_, _ = at(t)
                    if st_:
                        person(c, xx, y + 3, U_FAN, f, t, sid=s, act=a_ if a_ in STANDING else 'cheer')
                    else:
                        person(c, xx, y + 3, U_FAN, f, t, sid=s, pose='sit', act=a_)
            add(y + 3, fan)
    # walkway traffic
    for i in range(28):
        f = P(kid=(i % 6 == 0))
        if rng.random() < 0.5:
            f['scarf'] = TEAM
        walker(rng.uniform(-40, 300), rng.uniform(700, 1120), GANG_Y + rng.uniform(-2, 4), rng.uniform(26, 44), rng.uniform(0, 60), f, U_FAN + 0.04,
               act=rng.choice([None, 'phone', 'hotdog', 'drink', None, 'chat']))
    vend = lambda: dict(P(kid=False), shirt=hx('#c1121f'), hat='cap', hatc=hx('#ffffff'))
    walker(80, 980, GANG_Y + 1, 22, 5.0, vend(), U_FAN + 0.04, act='hdtray')
    walker(1000, 200, GANG_Y + 3, 24, 2.0, staff(rng, 'security', vest=True), U_FAN + 0.04, act=None)
    # Ziggy, hunting along the walkway
    def ziggy(c):
        x, y, mode, fc, u_ = zig_state(t)
        f = dict(ZIGGY, fingerc='#ff006e'); uz = U_NEAR + 0.03
        if goal_on:
            person(c, x, y, uz, f, t, sid=20090, pose='jump', act='finger')
        elif mode == 'walk':
            person(c, x, y, uz, f, t, sid=20090, view='side', facing=fc, walk=u_ * 30 / 8.0, act='finger')
        elif mode == 'crouch':
            person(c, x, y, uz, f, t, sid=20090, view='back', pose='crouch', act='rummage')
        elif mode == 'climb':
            person(c, x, y, uz, f, t, sid=20090, view='side', facing=fc, leg={'climb': u_ * 6}, act='reach')
        else:
            person(c, x, y, uz, f, t, sid=20090, act='scratch')
    items.append((lambda tt: zig_pos(tt)[1] + 0.3, len(items), ziggy))
    U_Z = U_NEAR + 0.03
    # Ziggy decoys: kids in red with dark caps on the walkway and in the rows
    for k, (dx_, dy_) in enumerate(((560, FAR_A[3]), (140, FAR_B[1]), (900, FAR_B[3]), (620, FAR_B[4]), (210, FAR_A[4]))):
        f = P(kid=True, shirt=hx('#c1121f'), hat='cap', hatc=hx('#1b1b1b'))
        if k % 2:
            f['stripes'] = (hx('#f4f4f4'), hx('#c1121f')); f['shirt'] = hx('#c1121f')
        def dk(c, x=dx_, y=dy_, f=f, k=k):
            if goal_on:
                person(c, x, y + 3, U_FAN, f, t, sid=20080 + k, pose='jump', act='cheer')
            else:
                person(c, x, y + 3, U_FAN, f, t, sid=20080 + k, pose=('sit' if k % 2 else 'stand'), act=['finger', 'eat', 'wave', 'lolly', 'finger'][k])
        add(dy_ + 3.2, dk)
    walker(700, 300, GANG_Y + 2, 30, 7.0, P(kid=True, shirt=hx('#c1121f'), hat='cap', hatc=hx('#1b1b1b')), U_FAN + 0.04, act='lolly')
    # big screen (kiss cam / GOAL!)
    kc_a = [P(kid=False) for _ in range(3)]; kc_b = [P(kid=False) for _ in range(3)]
    kc_b[2] = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
    def screen(c):
        x0, y0, w, h = SCREEN
        c.rectangle(x0 + w / 2 - 4, y0 + h, 8, 30); c.set_source_rgb(*INKC); c.fill()
        shape(c, rect_pts(x0, y0, w, h, 5), hx('#14213d'), 20300, 0.2, 2)
        c.save(); c.rectangle(x0 + 8, y0 + 8, w - 16, h - 16); c.clip()
        if goal_on:
            c.set_source_rgb(*(hx('#e63946') if int(t * 6) % 2 else hx('#ffd166'))); c.paint()
            txt(c, "GOAL!!!", x0 + w / 2, y0 + h / 2, 40, hx('#ffffff'))
        else:
            c.set_source_rgb(*hx('#ffc8dd')); c.paint()
            cpl = int(t / 4.0) % 3
            for k, (sx, f_) in enumerate(((x0 + 66, kc_a[cpl]), (x0 + 114, kc_b[cpl]))):
                lean = 5 * smooth(abs(math.sin(t * 0.8))) * (1 if k == 0 else -1)
                person(c, sx + lean, y0 + h + 34, 1.5, f_, t, sid=20310 + k + cpl * 2, act=('wave' if k else 'shrug'))
            shape(c, rect_pts(x0 + w / 2 - 48, y0 + 10, 96, 20, 4), hx('#ffffff'), 20301, 0.1, 1)
            txt(c, "KISS CAM", x0 + w / 2, y0 + 20, 14, hx('#e63946'))
        c.restore()
    add(FAR_ROWS[3] + 10, screen)

    # =============== BOARDS + TRACK ===============
    def boards(c):
        ads = [("FIZZ COLA", '#e63946', '#ffffff'), ("SPOT IT!", '#ffd166', '#14213d'), ("PIE PALACE", '#2a9d8f', '#ffffff'),
               ("ZOOM CARS", '#14213d', '#ffd166'), ("GOAL BET", '#ff70a6', '#ffffff'), ("SUPER SOX", '#4cc9f0', '#14213d')]
        off = (t * 30) % 180
        for k in range(8):
            x = k * 180 - off
            nm, bg_, fg_ = ads[k % 6]
            box(c, x, 676, 178, 8, 22, hx(bg_), hx(bg_), 20400 + k, 1.1)
            txt(c, nm, x + 89, 660, 13, hx(fg_))
    add(676, boards)
    for k, x in enumerate((70, 300, 560, 820, 1010)):
        pid[0] += 1; s = pid[0]
        def stw(c, x=x, s=s, k=k):
            person(c, x + 6 * math.sin(t * 0.3 + k), 690, U_PITCH, staff(random.Random(s), 'security', vest=True), t, sid=s,
                   view='back', act=('watch' if k % 2 else ('point' if goal_on else None)))
        add(690, stw)

    # =============== PITCH ===============
    px0, py0, pw, ph = PITCH
    ctx.rectangle(0, 690, W, 420); ctx.set_source_rgb(*hx('#6a994e')); ctx.fill()
    for k in range(10):
        ctx.rectangle(px0 + k * pw / 10, py0, pw / 10, ph)
        ctx.set_source_rgb(*(hx('#7cb35a') if k % 2 else hx('#71aa52'))); ctx.fill()
    ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(2.6)
    ctx.rectangle(px0, py0, pw, ph); ctx.stroke()
    ctx.move_to(540, py0); ctx.line_to(540, py0 + ph); ctx.stroke()
    ctx.save(); ctx.translate(540, py0 + ph / 2); ctx.scale(1, 0.5); ctx.arc(0, 0, 80, 0, 6.3); ctx.restore(); ctx.stroke()
    for sx in (px0, px0 + pw):
        dirn = 1 if sx == px0 else -1
        ctx.rectangle(min(sx, sx + dirn * 140), py0 + 100 * SQ, 140, 250 * SQ); ctx.stroke()
        ctx.rectangle(min(sx, sx + dirn * 52), py0 + 170 * SQ, 52, 110 * SQ); ctx.stroke()
    def goals(c):
        for sx, dirn in ((px0, -1), (px0 + pw, 1)):
            gx = min(sx, sx + dirn * 28)
            g0, gh = PY(py0 + 172), 104 * SQ
            c.save(); c.rectangle(gx, g0, 28, gh); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
            c.set_source_rgba(1, 1, 1, 0.6); c.set_line_width(0.7)
            q = 0
            while q < gh:
                c.move_to(gx, g0 + q); c.line_to(gx + 28, g0 + q); q += 6
            for q in range(0, 28, 7):
                c.move_to(gx + q, g0); c.line_to(gx + q, g0 + gh)
            c.stroke(); c.restore()
            c.rectangle(sx - 2, g0 - 3, 4, gh + 6); c.set_source_rgb(1, 1, 1); c.fill()
            c.rectangle(sx - 2, g0 - 3, 4, gh + 6); c.set_source_rgb(*INKC); c.set_line_width(1); c.stroke()
    add(PY(py0 + 280), goals)
    bx, by, bh = ball_at(t)
    gu = t % 15.0
    # where each kicker is due
    due = {}
    for i, (tk, xk, yk, who) in enumerate(BALL[:-1]):
        if who:
            nx, ny = next_target(i)
            due.setdefault(who.rstrip('s'), []).append((tk, xk, PY(yk), 1 if nx >= xk else -1))
    HOME = {'h1': (250, 840), 'h2': (330, 1040), 'h3': (440, 790), 'h4': (470, 960), 'h5': (600, 1060), 'h6': (720, 900),
            'h7': (620, 760)}
    AWY = {'a1': (640, 1010), 'a2': (760, 790), 'a3': (860, 1060), 'a4': (820, 900), 'a5': (900, 820), 'a6': (700, 880),
           'a7': (560, 860)}
    def kit(shirt, pants):
        b = rand_person(random.Random(hash(shirt) % 1000 + len(items)), kid=False)
        return dict(skin=b['skin'], hair=b['hair'], hstyle=b.get('hstyle', 'short'), shirt=shirt, pants=pants, shoes=hx('#111111'))
    def player_state(pidn, home, tt):
        home = (home[0], PY(home[1]))
        u = tt % 15.0
        # chasing / supporting the ball
        bx_, by_, _ = ball_at(tt)
        pull = 0.38
        x = home[0] + (bx_ - home[0]) * pull + 26 * math.sin(tt * 0.9 + hash(pidn) % 7)
        y = home[1] + (by_ - home[1]) * pull * 0.8 + 10 * math.cos(tt * 0.7 + hash(pidn) % 5)
        kick = None; fc = None
        for (tk, xk, yk, dirn) in due.get(pidn, []):
            if tk - 1.4 < u < tk + 0.5:
                # run onto the ball, kick, follow through
                k = smooth((u - (tk - 1.4)) / 1.1)
                x = x + ((xk - dirn * 10) - x) * k; y = y + (yk - y) * k
                if u > tk - 0.45:
                    kick = (u - (tk - 0.45)) / 0.8; fc = dirn
        return x, y, kick, fc
    for side_, homes, shirt, pants in (('h', HOME, TEAM, hx('#ffffff')), ('a', AWY, AWAY, hx('#14213d'))):
        for pidn, home in homes.items():
            f = kit(shirt, pants)
            pid[0] += 1; s = pid[0]
            def player(c, pidn=pidn, home=home, f=f, s=s):
                x, y, kick, fc = player_state(pidn, home, t)
                x2, y2, _, _ = player_state(pidn, home, t + 0.08)
                vx, vy = (x2 - x) / 0.08, (y2 - y) / 0.08
                sp = math.hypot(vx, vy)
                if goal_phase(t) is not None and pidn.startswith('h'):
                    person(c, x, y, U_PITCH, f, t, sid=s, pose='jump', act='cheer')
                elif goal_phase(t) is not None:
                    person(c, x, y, U_PITCH, f, t, sid=s, view='side', facing=-1, act='shrug')
                elif kick is not None and 0 <= kick <= 1:
                    person(c, x, y, U_PITCH, f, t, sid=s, view='side', facing=fc, leg={'kick': kick})
                elif sp > 12:
                    if abs(vx) > abs(vy) * 0.6:
                        person(c, x, y, U_PITCH, f, t, sid=s, view='side', facing=(1 if vx > 0 else -1), pose='run',
                               walk=t * (7 + sp / 9) + s, stride=1.5)
                    else:
                        person(c, x, y, U_PITCH, f, t, sid=s, view=('front' if vy > 0 else 'back'), pose='run',
                               walk=t * (7 + sp / 9) + s, stride=1.4)
                else:
                    person(c, x, y, U_PITCH, f, t, sid=s, view='side', facing=(1 if bx > x else -1),
                           walk=t * 6 + s, stride=0.6)
            items.append((lambda tt, pidn=pidn, home=home: player_state(pidn, home, tt)[1], len(items), player))
    def ball(c):
        shadow_ell(c, bx, by + 2, 5, 1.8)
        c.arc(bx, by - 5 - bh, 5, 0, 6.3); ink(c, hx('#ffffff'), 1.2)
        c.save(); c.translate(bx, by - 5 - bh); c.rotate(t * 9)
        c.arc(1.5, 0, 1.8, 0, 6.3); c.set_source_rgb(*INKC); c.fill(); c.restore()
    items.append((lambda tt: ball_at(tt)[1] + 0.2, len(items), ball))
    # keepers: right keeper dives for the shot, left keeper paces
    gkL = kit(hx('#ffd60a'), hx('#111111')); gkR = kit(hx('#9b5de5'), hx('#111111'))
    def keepers(c):
        yl = PY(925) + 18 * math.sin(t * 0.8)
        person(c, px0 + 22, yl, U_PITCH, gkL, t, sid=20700, view='side', facing=1,
               walk=t * 5, stride=0.5, act=('cheer' if goal_on else None))
        if 8.5 < gu < 11.0:
            k = smooth((gu - 8.5) / 0.6)
            c.save(); c.translate(px0 + pw - 26, PY(905) + 10 * k); c.rotate(-1.35 * k)
            person(c, 0, 0, U_PITCH, gkR, t, sid=20701, view='front', act='stretch'); c.restore()
        elif 11.0 <= gu < 12.4:
            person(c, px0 + pw - 26, PY(920), U_PITCH, gkR, t, sid=20701, view='front', pose='sit', act='shrug')
        else:
            person(c, px0 + pw - 26, PY(925) + 16 * math.sin(t * 0.8 + 1), U_PITCH, gkR, t, sid=20701, view='side', facing=-1,
                   walk=t * 5, stride=0.5)
    add(PY(925), keepers)
    ref = kit(hx('#111111'), hx('#111111'))
    def referee(c):
        x = 540 + (bx - 540) * 0.55 + 50; y = PY(1010) + 16 * math.sin(t * 0.5)
        card = (t % 11.0) > 8.6
        vx = 0.55 * (ball_at(t + 0.1)[0] - bx) / 0.1
        if card:
            person(c, x, y, U_PITCH, ref, t, sid=20710, act='stretch')
            shape(c, rect_pts(x + 9, y - 58 * U_PITCH * 1.4, 6, 8, 2), hx('#ffd60a'), 20711, 0.1, 1)
            pop(c, "YELLOW!", x, y - 70, hx('#e9c46a'), 11)
        else:
            person(c, x, y, U_PITCH, ref, t, sid=20710, view='side', facing=(1 if vx >= 0 else -1), pose='run',
                   walk=t * 9, stride=1.2)
    items.append((lambda tt: PY(1010) + 16 * math.sin(tt * 0.5), len(items), referee))
    lino = kit(hx('#ffd60a'), hx('#111111'))
    def linesman(c, y, sgn):
        x = 300 + (bx - 300) * 0.8
        vx = (ball_at(t + 0.1)[0] - bx) / 0.1
        person(c, x, y, U_PITCH, lino, t, sid=20720 + sgn, view='side', facing=(1 if vx >= 0 else -1),
               walk=t * (6 + abs(vx) / 12), stride=0.9, act='flag')
    add(704, lambda c: linesman(c, 704, 1)); add(1030, lambda c: linesman(c, 1030, -1))
    def goalpop(c):
        if goal_on:
            pop(c, "GOAL!!!", 860, 760, hx('#ffffff'), 34)
            rngc = random.Random(int(t * 10))
            for q in range(40):
                cx_ = rngc.uniform(0, W); cy_ = rngc.uniform(270, 660) + 60 * gp
                c.save(); c.translate(cx_, cy_); c.rotate(rngc.random() * 3)
                c.rectangle(-3, -1.5, 6, 3); c.set_source_rgb(*rngc.choice([TEAM, hx('#ffd60a'), hx('#ffffff')])); c.fill(); c.restore()
        if 7.4 < gu < 8.6:
            pop(c, "OOOH!", 400, 600, hx('#ffffff'), 22)
    items.append((5000, len(items), goalpop))
    # photographers kneeling behind the goal line, ball boys
    for k, (x, y) in enumerate(((1052, PY(770)), (1052, PY(830)), (1052, PY(1060)), (28, PY(1080)), (28, PY(780)))):
        pid[0] += 1; s = pid[0]
        f = dict(P(kid=False), jacket=hx('#3d405b'))
        add(y, lambda c, x=x, y=y, f=f, s=s: person(c, x, y, U_PITCH, f, t, sid=s, pose='crouch', act='photo'))
    def flashes(c):
        rr = random.Random(int(t * 6))
        for q in range(3):
            if rr.random() < 0.4:
                c.arc(1046, rr.choice((PY(736), PY(796), PY(1026))), 8, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.8); c.fill()
    items.append((1030, len(items), flashes))

    # =============== TOUCHLINE: dugouts, subs warming up, coaches, mascot ===============
    def dugouts(c):
        for k, x in enumerate((130, 690)):
            box(c, x, 1112, 240, 22, 30, hx('#bde0fe'), hx('#14213d'), 20800 + k, 1.4)
            c.rectangle(x + 4, 1082, 232, 26); c.set_source_rgba(0.75, 0.88, 1, 0.45); c.fill()
    add(1112, dugouts)
    for side_, x0, shirt in (('h', 150, TEAM), ('a', 710, AWAY)):
        for k in range(6):
            f = kit(shirt, hx('#ffffff'))
            pid[0] += 1; s = pid[0]
            def sub(c, x=x0 + k * 36, f=f, s=s, side_=side_, k=k):
                if goal_on and side_ == 'h':
                    person(c, x, 1106, U_NEAR, f, t, sid=s, pose='jump', act='cheer')
                else:
                    person(c, x, 1106, U_NEAR, f, t, sid=s, pose='sit', view='back',
                           act=['chat', 'drink', None, 'point', 'shrug', 'clap'][k])
            add(1106, sub)
    for k in range(4):
        f = kit(TEAM if k < 2 else AWAY, hx('#ffffff'))
        pid[0] += 1; s = pid[0]
        def warm(c, k=k, f=f, s=s):
            x = (60 if k < 2 else 620) + k * 30 + 40 * math.sin(t * 0.6 + k)
            mode = int((t + k * 1.3) / 3.0) % 3
            if mode == 0:
                person(c, x, 1062, U_PITCH, f, t, sid=s, view='side', facing=(1 if math.cos(t * 0.6 + k) > 0 else -1), pose='run',
                       walk=t * 9 + k, stride=1.0)
            elif mode == 1:
                person(c, x, 1062, U_PITCH, f, t, sid=s, pose='jump', act='clap')
            else:
                person(c, x, 1062, U_PITCH, f, t, sid=s, act='stretch')
        add(1062, warm)
    for k, (x, shirt) in enumerate(((110, hx('#264653')), (980, hx('#3d405b')))):
        f = dict(P(kid=False), shirt=shirt, coat=True)
        pid[0] += 1; s = pid[0]
        def coach(c, x=x, f=f, s=s, k=k):
            a_ = 'cheer' if (goal_on and k == 0) else ['point', 'shrug', 'clap', 'chat'][int((t + k) / 1.7) % 4]
            person(c, x + 30 * math.sin(t * 0.4 + k), 1070, U_PITCH, f, t, sid=s, view='back', act=a_,
                   walk=(t * 5 if int(t / 2.5) % 2 else None), stride=0.6)
        add(1070, coach)
    def mascot(c):
        x, y = 560 + 40 * math.sin(t * 0.7), 1068
        hop = abs(math.sin(t * 5)) * 4
        c.save(); c.translate(x, y - hop); c.scale(0.7, 0.7)
        shadow_ell(c, 0, hop / 0.85 + 2, 18, 5)
        legk = math.sin(t * 5) * 4
        for lx, d in ((-7, legk), (7, -legk)):
            shape(c, rect_pts(lx - 5, -18 - abs(d), 10, 18, 5), hx('#e9a23b'), 20900 + lx, 0.1, 1.3)
        shape(c, ell_pts(0, -38, 18, 22, 14), TEAM, 20910, 0.2, 1.6)
        txt(c, "10", 0, -38, 11, hx('#ffffff'))
        for sgn in (-1, 1):
            limb(c, sgn * 15, -48, sgn * (24 + 6 * math.sin(t * 5) * sgn), -60 - 10 * abs(math.sin(t * 5)), hx('#e9a23b'), 7)
        shape(c, ell_pts(0, -76, 23, 21, 16), hx('#bc6c25'), 20911, 0.3, 1.6)
        shape(c, ell_pts(0, -74, 14, 13, 12), hx('#f4a261'), 20912, 0.2, 1.3)
        c.arc(-5, -78, 2, 0, 6.3); c.arc(5, -78, 2, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        c.restore()
    add(1068, mascot)

    # =============== NEAR STAND (fans face the pitch) ===============
    ctx.rectangle(0, 1040, W, 90); ctx.set_source_rgb(*hx('#8a9a6a')); ctx.fill()
    ctx.rectangle(0, 1120, W, 454); ctx.set_source_rgb(*hx('#c4c9d3')); ctx.fill()
    ctx.rectangle(0, 1546, W, 30); ctx.set_source_rgb(*hx('#3d405b')); ctx.fill()
    for r, y in enumerate(NEAR_ROWS):
        ctx.rectangle(0, y - 20, W, 24); ctx.set_source_rgb(*(hx('#d8dbe2') if r % 2 else hx('#cdd1da'))); ctx.fill()
        ctx.rectangle(0, y - 21, W, 2.5); ctx.set_source_rgb(*hx('#8d99ae')); ctx.fill()
    for ax in (AISLE_L, 780):
        ctx.rectangle(ax - 16, 1124, 32, 430); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
        for yy in range(1128, 1552, 10):
            ctx.rectangle(ax - 16, yy, 32, 1.6); ctx.set_source_rgba(*INKC, 0.3); ctx.fill()
    ctx.rectangle(0, GANG2_Y - 16, W, 22); ctx.set_source_rgb(*hx('#b8bec9')); ctx.fill()
    ctx.rectangle(0, GANG2_Y + 6, W, 3); ctx.set_source_rgb(*hx('#6c757d')); ctx.fill()
    for i in range(30):
        f = P(kid=(i % 5 == 0))
        if rng.random() < 0.5:
            f['scarf'] = TEAM if rng.random() < 0.7 else AWAY
        walker(rng.uniform(-40, 400), rng.uniform(600, 1120), GANG2_Y + rng.uniform(-2, 4), rng.uniform(24, 42), rng.uniform(0, 60), f,
               U_NEAR + 0.03, act=rng.choice([None, 'phone', 'hotdog', 'drink', None, 'chat', 'flag', 'text']))
    walker(1060, 380, GANG2_Y + 2, 30, 4.0, P(kid=True, shirt=hx('#c1121f'), hat='cap', hatc=hx('#1b1b1b')), U_NEAR + 0.03, act='finger')
    walker(400, 980, GANG2_Y + 1, 27, 11.0, dict(P(kid=True, hat='cap', hatc=hx('#1b1b1b')), stripes=(hx('#f4f4f4'), hx('#c1121f')),
                                              shirt=hx('#c1121f')), U_NEAR + 0.03, act='lolly')
    walker(150, 900, GANG2_Y + 3, 20, 2.0, staff(rng, 'security', vest=True), U_NEAR + 0.03)
    catchers = []
    for r, y in enumerate(NEAR_ROWS):
        x = 10 + (r % 2) * 18
        while x < W:
            xx = x + rng.uniform(-3, 3); x += 26 + rng.uniform(-2, 4)
            if abs(xx - AISLE_L) < 21 or abs(xx - 780) < 21:
                rng.random(); continue
            f = P(kid=(rng.random() < 0.18))
            if rng.random() < 0.55:
                f['scarf'] = TEAM if rng.random() < 0.7 else AWAY
            pid[0] += 1; s = pid[0] + 30000
            at, _ = routine(s, (xx, y))
            away = f.get('scarf') == AWAY
            is_catcher = abs(xx - AISLE_L) < 56 and r % 2 == 0
            if is_catcher:
                catchers.append((xx, y))
            def nfan(c, xx=xx, y=y, f=f, s=s, at=at, away=away, is_catcher=is_catcher):
                if goal_on and not away:
                    person(c, xx, y, U_NEAR, f, t, sid=s, view='back', pose='jump', act='cheer')
                    return
                if is_catcher:
                    sx, sy, mode, u_ = sid_state(t)
                    if mode.startswith('throw') and abs(sy - y) < 40 and ((mode == 'throwL') == (xx < AISLE_L)):
                        person(c, xx, y, U_NEAR, f, t, sid=s, view='front', act='catch')
                        return
                a_, st_, _ = at(t)
                if st_:
                    person(c, xx, y, U_NEAR, f, t, sid=s, view='back', act=a_ if a_ in STANDING else 'clap')
                else:
                    person(c, xx, y, U_NEAR, f, t, sid=s, view=('back' if a_ != 'chat' else 'side'),
                           facing=(1 if s % 2 else -1), pose='sit', act=a_)
            add(y, nfan)
    for k, (dx_, ri) in enumerate(((610, 9), (380, 4), (840, 12), (190, 2), (720, 6))):
        f = P(kid=True, shirt=hx('#c1121f'), hat='cap', hatc=hx('#1b1b1b'))
        if k % 2:
            f['stripes'] = (hx('#f4f4f4'), hx('#c1121f')); f['shirt'] = hx('#c1121f')
        yy = NEAR_ROWS[ri]
        def zd(c, x=dx_, y=yy, f=f, k=k):
            if goal_on:
                person(c, x, y + 0.5, U_NEAR, f, t, sid=21580 + k, view='back', pose='jump', act='cheer')
            else:
                person(c, x, y + 0.5, U_NEAR, f, t, sid=21580 + k, view=('front' if k % 2 else 'back'), pose='sit',
                       act=['finger', 'eat', 'wave', 'lolly', 'finger'][k])
        add(yy + 0.5, zd)
    # Sid, selling and throwing hot dogs
    def sid(c):
        x, y, mode, u_ = sid_state(t)
        moving = t < CFG['tmax']
        if goal_on:
            person(c, x, y, U_NEAR + 0.04, SID, t, sid=21500, act='cheer', pose='jump')
        elif mode == 'down':
            person(c, x, y, U_NEAR + 0.04, SID, t, sid=21500, view='front', act='hdtray', walk=(u_ * 7 if moving else None))
        elif mode == 'up':
            person(c, x, y, U_NEAR + 0.04, SID, t, sid=21500, view='back', act='hdtray', walk=(u_ * 7 if moving else None))
        else:
            fc = -1 if mode == 'throwL' else 1
            person(c, x, y, U_NEAR + 0.04, dict(SID, mood='grin'), t, sid=21500, view='side', facing=fc, act='vendthrow')
            # the hot dog flying to a fan
            k = ((t + 21500 * 0.71) * 0.7) % 1.0
            if 0.55 < k < 0.98:
                q = (k - 0.55) / 0.43
                tx, ty = x + fc * 52, y - 6
                hx_ = x + (tx - x) * q; hy_ = y - 36 + (ty - 24 - (y - 36)) * q - 32 * math.sin(q * math.pi)
                hotdog_sprite(c, hx_, hy_, 0.55, q * 6)
    items.append((lambda tt: sid_pos(tt)[1] + 0.5, len(items), sid))
    # decoy vendors + Sid look-alikes
    vwalker(780, 1140, 1526, 34, 3.0, vend(), U_NEAR + 0.04, act='hdtray')
    walker(860, 1060, NEAR_ROWS[10] + 5, 20, 1.0, vend(), U_NEAR + 0.04, act='hdtray')
    vwalker(316, 1526, 1140, 30, 9.0, vend(), U_NEAR + 0.04, act='hdtray')
    GREYSTRIPE = (hx('#f4f4f4'), hx('#495057'))
    for k, (dx_, dy_) in enumerate(((520, NEAR_ROWS[2]), (930, NEAR_ROWS[6]), (120, NEAR_ROWS[9]), (660, NEAR_ROWS[13]), (460, FAR_A[2]),
                                    (230, NEAR_ROWS[15]), (880, NEAR_ROWS[11]))):
        f = P(kid=False, stripes=GREYSTRIPE, shirt=GREYSTRIPE[1], hat='beanie', hatc=hx('#343a40'), big=True, stubble=True)
        vw = 'back' if dy_ > 1000 else 'front'
        def sd_(c, x=dx_, y=dy_, f=f, vw=vw, k=k):
            if goal_on:
                person(c, x, y + 0.6, U_NEAR, f, t, sid=21520 + k, view=vw, pose='jump', act='cheer')
            else:
                person(c, x, y + 0.6, U_NEAR, f, t, sid=21520 + k, view=vw, pose='sit', act=['hotdog', 'clap', 'eat', 'phone', 'flag', 'drink', 'chat'][k])
        add(dy_ + 0.6, sd_)

    # =============== CONCOURSE ===============
    def concourse(c):
        c.rectangle(0, 1572, W, 348); c.set_source_rgb(*hx('#e9e2d0')); c.fill()
        for j in range(1572, 1920, 36):
            c.move_to(0, j); c.line_to(W, j)
        c.set_source_rgba(*INKC, 0.07); c.set_line_width(1); c.stroke()
        box(c, -10, 1596, W + 20, 12, 26, hx('#3d405b'), hx('#2b2d42'), 21600, 1.4)
        for k in range(10):
            c.rectangle(30 + k * 110, 1575, 60, 5); c.set_source_rgb(*hx('#fffbe6')); c.fill()
        box(c, 30, 1756, 290, 36, 60, hx('#fff3b0'), hx('#e63946'), 21610, 1.4)
        sign(c, 70, 1642, 210, 22, "PIES & HOT DOGS", hx('#e63946'), fg=hx('#ffd166'), sd=21620, size=12, posts=False)
        for k in range(6):
            hotdog_sprite(c, 60 + k * 44, 1690, 1.2, 0.0)
        cx_, cy_ = CAB
        box(c, cx_ - 60, cy_ - 26, 120, 26, 108, hx('#cdeffd'), hx('#6c584c'), 21630, 1.6)
        c.rectangle(cx_ - 55, cy_ - 130, 110, 98); c.set_source_rgba(0.8, 0.95, 1, 0.5); c.fill()
        for k, (tx_, ts_) in enumerate(((-32, 0.85), (0, 1.15), (32, 0.8))):
            c.save(); c.translate(cx_ + tx_, cy_ - 46); c.scale(ts_, ts_)
            shape(c, [(-10, -40), (10, -40), (7, -24), (3, -20), (3, -8), (8, -4), (-8, -4), (-3, -8), (-3, -20), (-7, -24)],
                  hx('#ffd166'), 21640 + k, 0.1, 1.1)
            c.arc(-12, -34, 5, 1.5, 4.7); c.arc(12, -34, 5, -1.6, 1.6); c.set_source_rgb(*INKC); c.set_line_width(1.3); c.stroke()
            c.restore()
        L = CFG['lola_theft']
        if t < L:
            map_glow(c, cx_ + 16, cy_ - 100, 0.9, 0.8 + 0.2 * math.sin(t * 4))
        door = 0.0
        if L - 1.0 < t:
            door = smooth((t - (L - 1.0)) / 0.6)
        if t > L + 1.6:
            door = 1 - smooth((t - L - 1.6) / 0.6)
        c.save(); c.translate(cx_ + 55, cy_ - 130); c.scale(1 - 0.85 * door, 1)
        c.rectangle(-55, 0, 55, 98); c.set_source_rgba(1, 1, 1, 0.25); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke(); c.restore()
        txt(c, "CLUB TROPHIES", cx_, cy_ - 142, 10, hx('#6c584c'))
        box(c, 630, 1740, 250, 28, 56, hx('#e0fbfc'), TEAM, 21650, 1.4)
        sign(c, 695, 1642, 120, 22, "CLUB SHOP", TEAM, fg=hx('#ffffff'), sd=21660, size=12, posts=False)
        for k in range(8):
            ax_ = 646 + k * 29
            c.move_to(ax_, 1676); c.line_to(ax_ + 5, 1706); c.line_to(ax_ + 13, 1706); c.line_to(ax_ + 18, 1676)
            c.close_path(); ink(c, TEAM if k % 2 else hx('#ffffff'), 0.9)
        shape(c, rect_pts(560, 1630, 64, 40, 4), hx('#14213d'), 21670, 0.1, 1.2)
        c.rectangle(565, 1635, 54, 30); c.set_source_rgb(*hx('#7cb35a')); c.fill()
        c.arc(590 + 10 * math.sin(t), 1650, 2.3, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
        sign(c, 930, 1642, 120, 22, "EXIT  →", hx('#2a9d8f'), fg=hx('#ffffff'), sd=21680, size=11, posts=False)
    add(1606, concourse)
    for k, x in enumerate((90, 170, 250)):
        pid[0] += 1; s = pid[0]
        f = staff(rng, 'barista', shirt=hx('#e63946'))
        add(1734, lambda c, x=x, f=f, s=s, k=k: person(c, x, 1734, U_CON, f, t, sid=s, act=['serve', 'type', 'serve'][k]))
    pid[0] += 1
    add(1718, lambda c, s=pid[0], f=staff(rng, 'shop', shirt=TEAM): person(c, 760 + 30 * math.sin(t * 0.5), 1718, U_CON, f, t, sid=s,
                                                                          view='side', facing=(1 if math.cos(t * 0.5) > 0 else -1),
                                                                          walk=t * 4, stride=0.5, act='serve'))
    # kiosk queue (shuffling, chatting), with the hot dog fan near the front
    TH = CFG['dog_theft']
    hd_fan = dict(P(kid=False, big=True), shirt=AWAY)
    def fan_hd(c):
        x, y = GRAB[0] + 12, GRAB[1] + 4
        if t < TH:
            person(c, x, y, U_CON, hd_fan, t, sid=21700, act='hotdog', view='side', facing=-1)
        elif t < TH + 4.5:
            person(c, x, y, U_CON, dict(hd_fan, mood='o'), t, sid=21700, act='shrug', pose=('jump' if t < TH + 1.5 else 'stand'))
            if t > TH + 0.8:
                pop(c, "OI! MY HOT DOG!", x, y - 66, PAL['red'])
        else:
            person(c, x, y, U_CON, hd_fan, t, sid=21700, act='point', view='side', facing=1)
    add(GRAB[1] + 4, fan_hd)
    for k in range(12):
        pid[0] += 1; s = pid[0]
        f = P(kid=(k == 3))
        def q_(c, k=k, f=f, s=s):
            x = 56 + (k % 6) * 30 + 3 * math.sin(t * 0.7 + k); y = 1790 + (k // 6) * 30
            person(c, x, y, U_CON, f, t, sid=s, view=('back' if k % 3 else 'side'), facing=-1,
                   act=['phone', 'chat', 'text', None, 'chat', 'drink', 'scratch', 'hotdog', 'phone', None, 'chat', 'eat'][k],
                   walk=(t * 3 if k == 5 else None), stride=0.4)
        add(1790 + (k // 6) * 30, q_)
    # cleaner mopping
    clean = staff(rng, 'cleaner')
    add(1880, lambda c: person(c, 610 + 20 * math.sin(t * 0.4), 1880, U_CON, clean, t, sid=21750, view='side',
                               facing=(1 if math.cos(t * 0.4) > 0 else -1), act='mop'))
    # kids chasing each other through the crowd
    for k in range(3):
        f = P(kid=True)
        pid[0] += 1; s = pid[0]
        def kidrun(c, k=k, f=f, s=s):
            x = (t * 85 + k * 46) % (W + 300) - 150; y = 1882 + 6 * math.sin(t * 2 + k)
            person(c, x, y, U_CON, f, t, sid=s, view='side', facing=1, pose='run', walk=x / 9.0, stride=1.4,
                   act=('cheer' if k == 0 else None))
        items.append((lambda tt, k=k: 1882 + 6 * math.sin(tt * 2 + k), len(items), kidrun))
    # people trying on scarves / paying at the shop
    for k, (x, a_) in enumerate(((660, 'scarfup'), (700, 'text'), (840, 'scarfup'), (880, 'chat'), (960, 'photo'))):
        pid[0] += 1; s = pid[0]
        f = dict(P(kid=False), scarf=TEAM)
        add(1790 + k % 2 * 8, lambda c, x=x, f=f, s=s, a_=a_, k=k: person(c, x, 1790 + k % 2 * 8, U_CON, f, t, sid=s,
                                                                         view=('back' if k % 2 else 'front'), act=a_))
    # steward glued to the TV
    stw = staff(rng, 'security', vest=True)
    def steward(c):
        L = CFG['lola_theft']
        late = t > L + 4.0
        if late:
            person(c, 596, 1752, U_CON, dict(stw, mood='o'), t, sid=21710, view='front', act='point')
            if L + 4.0 < t < L + 7.0:
                pop(c, "HUH?!", 596, 1680, PAL['red'])
        else:
            person(c, 596, 1752, U_CON, stw, t, sid=21710, view='back', act=('cheer' if goal_on else 'drink'))
    add(1752, steward)
    # Lola
    def lola(c):
        x, y, mode = lola_state(t); L = CFG['lola_theft']
        moving = t < CFG['tmax']
        if mode in ('browse', 'browse2'):
            person(c, x, y, U_CON, LOLA, t, sid=21720, view=('back' if mode == 'browse' else 'front'),
                   act=('scarfup' if mode == 'browse' else 'phone'))
        elif mode == 'walkL':
            person(c, x, y, U_CON, LOLA, t, sid=21720, view='side', facing=-1, walk=(x / 9.0 if moving else None), act='bag')
        elif mode == 'pick':
            glance = (t * 0.8) % 1.0 > 0.78
            person(c, x, y, U_CON, LOLA, t, sid=21720, view=('front' if glance else 'back'), pose='crouch',
                   act=('lockpick' if not glance else 'bag'))
        elif mode == 'grab':
            person(c, x, y, U_CON, LOLA, t, sid=21720, view='back', act='reach')
            if t > L:
                map_glow(c, x, y - 70, 0.8, 1.0)
        elif mode == 'stash':
            person(c, x, y, U_CON, dict(LOLA, mood='grin'), t, sid=21720, view='front', act='bag')
            map_glow(c, x - 10, y - 26, 0.6, 0.8 * (1 - (t - L - 0.6) / 0.8))
        else:
            person(c, x, y, U_CON, LOLA, t, sid=21720, view='side', facing=1, walk=(x / 9.0 if moving else None), act='bag')
    items.append((lambda tt: lola_pos(tt)[1], len(items), lola))
    # Lola look-alikes: plum coats, black bobs
    for k, (x0, x1, y) in enumerate(((900, 1060, 1860), (40, 380, 1906), (1060, 700, 1876))):
        f = P(kid=False, hstyle='bob', hair=hx('#16161a'), coat=True, shirt=hx('#6d597a'), shades=INKC)
        walker(x0, x1, y, 26 + k * 4, k * 3.0, f, U_CON, act=['bag', 'phone', 'bag'][k], pause=2.0)
    pp_l = P(kid=False, hstyle='bob', hair=hx('#16161a'), coat=True, shirt=hx('#7b2cbf'))
    add(FAR_B[2] + 3.1, lambda c: person(c, 690, FAR_B[2] + 3.1, U_FAN, pp_l, t, sid=21730, pose=('jump' if goal_on else 'sit'),
                                         act=('cheer' if goal_on else 'photo')))
    # concourse foot traffic: lots of people walking through
    for i in range(70):
        f = P(kid=(i % 6 == 0))
        if rng.random() < 0.5:
            f['scarf'] = TEAM if rng.random() < 0.75 else AWAY
        y = rng.uniform(1800, 1916)
        walker(rng.uniform(-60, 200), rng.uniform(800, 1140), y, rng.uniform(28, 52), rng.uniform(0, 60), f, U_CON,
               act=rng.choice([None, 'phone', 'hotdog', 'drink', 'chat', None, 'flag', 'bag', 'text']))
    for (gx, gy, a_) in ((980, 1790, 'drink'), (1010, 1798, 'chat'), (1050, 1790, 'photo'), (420, 1890, 'hotdog'), (390, 1870, 'chat')):
        pid[0] += 1; s = pid[0]
        f = dict(P(kid=False), scarf=TEAM)
        add(gy, lambda c, gx=gx, gy=gy, f=f, s=s, a_=a_: person(c, gx, gy, U_CON, f, t, sid=s,
                                                             view=('side' if a_ == 'chat' else 'front'), facing=(-1 if gx > 1000 else 1), act=a_))
    grp_rng = random.Random(77)
    for g in range(16):
        gx0 = grp_rng.uniform(340, 1060); gy0 = grp_rng.uniform(1700, 1900)
        if 400 < gx0 < 560 and gy0 < 1800:
            continue
        for m in range(grp_rng.randint(2, 4)):
            pid[0] += 1; s = pid[0]
            f = P(kid=(grp_rng.random() < 0.2))
            if grp_rng.random() < 0.6:
                f['scarf'] = TEAM
            gx = gx0 + m * 16 * (1 if m % 2 else -1); gy = gy0 + (m % 2) * 8
            a_ = grp_rng.choice(['chat', 'chat', 'drink', 'hotdog', 'phone', 'photo', 'clap', 'shrug', 'eat', 'text'])
            fc = 1 if m % 2 == 0 else -1
            add(gy, lambda c, gx=gx, gy=gy, f=f, s=s, a_=a_, fc=fc: person(c, gx, gy, U_CON, f, t, sid=s,
                     view=('side' if a_ == 'chat' else ('front' if s % 3 else 'back')), facing=fc,
                     act=('cheer' if goal_on and s % 2 else a_), pose=('jump' if goal_on and s % 4 == 0 else 'stand')))
    # dad with a kid on his shoulders
    dad = P(kid=False); kd = P(kid=True)
    def shoulders(c):
        x = (t * 30 + 500) % (W + 200) - 100; y = 1900
        person(c, x, y, U_CON, dad, t, sid=21760, view='side', facing=1, walk=x / 9.0, act='reach')
        person(c, x + 2, y - 44, U_CON * 0.95, kd, t, sid=21761, pose='sit', act='cheer' if goal_on else 'flag')
    items.append((lambda tt: 1900, len(items), shoulders))

    # =============== BANDIT ===============
    BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC)
    def bin_(c):
        x, y = HIDE[0] + 22, HIDE[1] + 4
        shadow_ell(c, x + 2, y + 2, 14, 4)
        shape(c, rect_pts(x - 12, y - 30, 24, 30, 6), hx('#264653'), 21800, 0.2, 1.6)
        shape(c, ell_pts(x, y - 30, 13, 4.5, 12), hx('#1d3557'), 21801, 0.2, 1.4)
    add(HIDE[1] + 4, bin_)
    def bandit(c):
        (x, y), st, fc = bandit_state(t)
        has = t >= TH
        if st == 'peek':
            c.save(); c.translate(x, y); c.scale(-0.8, 0.8)
            shadow_ell(c, 0, 2, 10, 3)
            shape(c, ell_pts(0, -6, 7, 6, 10), hx('#9aa0a6'), 21810, 0.1, 1.4)
            shape(c, ell_pts(5, -4, 3.5, 2.6, 8), hx('#9aa0a6'), 21811, 0.1, 1.1)
            c.rectangle(-5, -9, 11, 3.2); c.set_source_rgb(*INKC); c.fill()
            look = 1.2 * math.sin(t * 1.3)
            c.arc(1.5 + look, -7.5, 0.9, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
            shape(c, ell_pts(-6, -8, 2.2, 4, 6), INKC, 21812, 0.1, 1)
            c.restore()
            if has:
                hotdog_sprite(c, x - 9, y - 2, 0.7, 0.2)
        else:
            moving = st in ('sneak', 'run') and t < CFG['tmax']
            dog_top(c, x, y, 0.7, dict(BAN, wallet=False), t, facing=fc, sid=21820,
                    walk=(t * (16 if st == 'run' else 7)) if moving else 0.0)
            if has:
                hotdog_sprite(c, x + fc * 20, y - 13, 0.75, 0.0)
    items.append((lambda tt: bandit_state(tt)[0][1] + 0.5, len(items), bandit))
    # Officer Pip, watching the match from the tunnel mouth
    PIP = dict(skin=SKINS[1], hair=HAIRS[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
    add(1556, lambda c: person(c, 1010, 1556, U_NEAR + 0.04, PIP, t, sid=21900, view='back',
                               act=('cheer' if goal_on else ['watch', 'scratch', 'drink'][int(t / 3) % 3]),
                               pose=('jump' if goal_on else 'stand')))

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        if dd >= 0:
            res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
