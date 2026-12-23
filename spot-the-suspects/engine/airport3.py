"""Dense working airport in the hand-inked high-angle style (still test)."""
import math, random
import cairocffi as cairo
from overhead import plane_top, floor, box, PAL, hatch_clip
from overhead2 import *

def case_top(ctx, x, y, col, sd, u=1.0, upright=True):
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u)
    shadow_ell(ctx, 3, 1, 10, 3)
    if upright:
        shape(ctx, rect_pts(-7, -20, 14, 20, 5), col, sd, 0.3, 1.6)
        ctx.move_to(-3, -20); ctx.line_to(-3, -26); ctx.line_to(3, -26); ctx.line_to(3, -20)
        ctx.set_source_rgb(*INKC); ctx.set_line_width(1.4); ctx.stroke()
    else:
        shape(ctx, rect_pts(-14, -10, 28, 10, 5), col, sd, 0.3, 1.6)
    ctx.restore()

def trolley(ctx, x, y, cols, sd, u=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u)
    shadow_ell(ctx, 3, 2, 20, 5)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(1.8)
    ctx.move_to(-16, 0); ctx.line_to(16, 0); ctx.move_to(16, 0); ctx.line_to(20, -26); ctx.stroke()
    yy = -2
    for i, c in enumerate(cols):
        w = 30 - i * 5
        shape(ctx, rect_pts(-w / 2 - 2, yy - 10, w, 10, 5), c, sd + i, 0.3, 1.5); yy -= 10
    ctx.restore()

def barrier(ctx, pts, sd):
    for (x, y) in pts:
        ctx.rectangle(x - 1.5, y - 18, 3, 18); ink(ctx, PAL['metal'], 1)
    ctx.set_source_rgb(*hx('#c1121f')); ctx.set_line_width(2.2)
    for a, b in zip(pts, pts[1:]):
        if a[1] == b[1]:
            ctx.move_to(a[0], a[1] - 15); ctx.line_to(b[0], b[1] - 15)
    ctx.stroke()

def sign(ctx, x, y, w, h, label, bg, fg=(1, 1, 1), sd=0, size=14, posts=True):
    if posts:
        ctx.rectangle(x + 6, y + h, 3, 26); ctx.rectangle(x + w - 9, y + h, 3, 26); ctx.set_source_rgb(*INKC); ctx.fill()
    shape(ctx, rect_pts(x, y, w, h, 7), bg, sd, 0.4, 1.8)
    txt(ctx, label, x + w / 2, y + h / 2, size, fg)

def seats_row(ctx, x0, y, n, sd, col=None):
    col = col or PAL['seat']
    for k in range(n):
        shape(ctx, rect_pts(x0 + k * 34, y - 44, 30, 22, 6), col, sd + k, 0.3, 1.6)
    box(ctx, x0 - 3, y - 22, n * 34 + 2, 10, 9, hx('#98c1d9'), col, sd + 50, 1.6)

CFG = {"theft": 26.0, "tmax": 1e9}

def rot_person(c, x, y, u, f, t, ang, **kw):
    c.save(); c.translate(x, y); c.rotate(ang); person(c, 0, 0, u, f, t, **kw); c.restore()

def scene2(ctx, t=0.0, seed=11):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    P = lambda **k: rand_person(rng, **k)
    items = []
    def add(y, fn):
        items.append((y, len(items), fn))
    pid = [0]
    def pp(x, y, f, u=None, depth=None, move=None, **kw):
        pid[0] += 1; s = pid[0]
        uu = u if u is not None else 0.86 + (y - 400) / 1500 * 0.22
        def fn(c, x=x, y=y, f=f, uu=uu, s=s, kw=kw, move=move):
            if move:
                dx, dy, extra = move(t)
                kw = dict(kw, **extra)
            else:
                dx = dy = 0
            person(c, x + dx, y + dy, uu, f, t, sid=s, **kw)
        add(depth if depth is not None else y, fn)
    def mover(x0, y0, x1, y1, speed, off, f, u=None, act=None, pause=1.5, case=None, view=None):
        pid[0] += 1; s = pid[0]
        d = math.hypot(x1 - x0, y1 - y0); per = d / speed + pause
        vw = view or ('front' if y1 > y0 else 'back')
        T = d / speed; ea = min(0.6, T * 0.15)
        nx, ny = -(y1 - y0) / max(d, 1), (x1 - x0) / max(d, 1)
        def prog(tt):
            # distance travelled, with a gentle speed-up and slow-down at the ends
            q = (tt + off) % per
            if q > T:
                return None
            if q < ea:
                dist = speed * q * q / (2 * ea)
            elif q > T - ea:
                r = T - q; dist = speed * (T - ea) - speed * r * r / (2 * ea) + speed * ea / 2
            else:
                dist = speed * (q - ea / 2)
            return max(0.0, min(d, dist * d / (speed * (T - ea / 2))))
        def pos(tt):
            dist = prog(tt)
            if dist is None:
                return None
            k = dist / d
            wv = 2.5 * math.sin(dist / 55.0 + s)
            return (x0 + (x1 - x0) * k + nx * wv, y0 + (y1 - y0) * k + ny * wv, dist)
        def dep(tt):
            p_ = pos(tt); return p_[1] if p_ else -1
        def fn(c, f=f, s=s):
            p_ = pos(t)
            if not p_:
                return
            uu = u if u is not None else 0.86 + (p_[1] - 400) / 1500 * 0.22
            ph = p_[2] / (28.0 * uu) * 2 * math.pi * 0.5 + s
            person(c, p_[0], p_[1], uu, f, t, sid=s, view=vw, walk=ph, act=act)
            if case is not None:
                case_top(c, p_[0] + 18, p_[1] + 1, case, 4000 + s, 0.85 * uu)
        items.append((dep, len(items), fn))
    # ---------- apron + glass wall ----------
    ctx.rectangle(0, 0, W, 330); ctx.set_source_rgb(*PAL['tarmac']); ctx.fill()
    ctx.set_source_rgb(*hx('#f4d35e')); ctx.set_line_width(4)
    wob_path(ctx, [(x, 210 + 10 * math.sin(x / 200)) for x in range(-20, W + 40, 40)], 77, 0.8, closed=False); ctx.stroke()
    plane_top(ctx, 380 + 60 * math.sin(t * 0.15), 120, 1.4, PAL['coral'])
    plane_top(ctx, 960, 250, 0.9, PAL['teal'])
    # baggage tug pulling a train of carts along the apron
    tx = (t * 85) % (W + 700) - 120
    for k in range(4):
        cx_ = tx - 66 * (k + 1)
        ctx.set_source_rgb(*INKC); ctx.set_line_width(2); ctx.move_to(cx_ + 52, 258); ctx.line_to(cx_ + 66, 258); ctx.stroke()
        box(ctx, cx_, 244, 52, 26, 16, hx('#adb5bd'), hx('#6c757d'), 7010 + k)
        for q in range(3):
            shape(ctx, rect_pts(cx_ + 4 + q * 16, 228 - (q % 2) * 4, 14, 12, 4), CLOTH[(k * 3 + q * 5) % 16], 7020 + k * 3 + q, 0.3, 1.2)
    box(ctx, tx, 242, 46, 28, 22, hx('#ffd166'), hx('#e76f51'), 7000)
    ctx.arc(tx + 23, 216, 4, 0, 6.3); ctx.set_source_rgb(*(hx('#ff9f1c') if (t * 4) % 1 < 0.5 else hx('#9c6b2f'))); ctx.fill()
    # marshaller waving the plane in
    msh = dict(rand_person(random.Random(77), kid=False), vest=True, hat='cap', hatc=hx('#ff9f1c'), shirt=hx('#ff9f1c'))
    person(ctx, 640, 175, 0.95, msh, t, sid=7100, act='stretch' if math.sin(t * 3) > 0 else 'wave')
    for side in (-1, 1):
        a_ = math.sin(t * 3) * 0.6
        bx_, by_ = 640 + side * 17 * 0.95, 175 - (80 if math.sin(t * 3) > 0 else 62) * 0.95
        ctx.save(); ctx.translate(bx_, by_); ctx.rotate(side * (0.4 + a_))
        ctx.rectangle(-2.5, -16, 5, 16); ctx.set_source_rgb(*hx('#ff4d6d')); ctx.fill_preserve()
        ctx.set_source_rgb(*INKC); ctx.set_line_width(1); ctx.stroke(); ctx.restore()
    ctx.rectangle(0, 0, W, 330); ctx.set_source_rgba(*PAL['glass'], 0.28); ctx.fill()
    for i in range(0, W + 1, 120):
        shape(ctx, rect_pts(i - 6, 0, 12, 330, 12), hx('#5c6b7a'), 960 + i, 0.4, 1.6)
    box(ctx, -10, 320, W + 20, 40, 34, hx('#d8d2c4'), hx('#8d99ae'), 990)
    floor(ctx, 360)
    # ---------- CHECK-IN ----------
    def checkin(c):
        box(c, 30, 432, 500, 30, 36, PAL['cream'], PAL['navy'], 1000)
        for k in range(3):
            x = 70 + k * 160
            shape(c, rect_pts(x + 50, 404, 46, 14, 5), hx('#495057'), 1010 + k, 0.3, 1.4)
            case_top(c, x + 70 + 8 * ((t * 0.5 + k) % 2), 418, CLOTH[(k * 3 + 1) % 16], 1020 + k, 0.8, upright=False)
            sign(c, x - 10, 360, 90, 22, f"CHECK-IN {k + 1}", PAL['coral'], sd=1030 + k, size=12)
    for k in range(3):
        pp(70 + k * 160, 402, staff(rng, 'checkin'), 0.88, act=('type' if k != 1 else 'passport'))
    add(463, checkin)
    # customers at the desks (back view)
    for k in range(3):
        f = P(); x = 85 + k * 160
        pp(x, 500, f, view='back', act='reach')
        add(501, lambda c, x=x, k=k: case_top(c, x + 26, 501, CLOTH[(k * 5) % 16], 1040 + k))
    # serpentine queue
    lanes = [540, 600, 660, 720]
    for li, ly in enumerate(lanes):
        bx0, bx1 = 50, 510
        add(ly + 22, lambda c, ly=ly, li=li, bx0=bx0, bx1=bx1: barrier(c, [(bx, ly + 22) for bx in range(bx0, bx1 + 1, 92)], 1100 + li))
        for j in range(9):
            x = bx0 + 20 + j * 51 + rng.uniform(-6, 6)
            f = P()
            vw = 'back' if rng.random() < 0.7 else 'front'
            act = rng.choice([None, None, 'phone', 'passport', 'text', 'cup'])
            ph_ = rng.uniform(0, 6)
            pp(x, ly + 4 + rng.uniform(-3, 3), f, view=vw, act=act,
               move=lambda tt, ph_=ph_: (3.5 * math.sin(tt * 0.7 + ph_), 0, {'walk': (tt * 7 if math.cos(tt * 0.7 + ph_) > 0.6 else None)}))
            if rng.random() < 0.55:
                if rng.random() < 0.3:
                    add(ly + 6, lambda c, x=x, ly=ly, j=j, li=li: trolley(c, x + 20, ly + 8, [CLOTH[(j + li) % 16], CLOTH[(j * 3) % 16]], 1200 + li * 10 + j, 0.85))
                else:
                    add(ly + 6, lambda c, x=x, ly=ly, j=j, li=li: case_top(c, x + 17, ly + 7, CLOTH[(j * 7 + li) % 16], 1300 + li * 10 + j, 0.8))
    # ---------- SECURITY ----------
    for k in range(3):
        lx = 640 + k * 150
        def lane(c, lx=lx, k=k):
            hatch_clip(c, lambda: c.rectangle(lx + 4, 420, 40, 300), 6, 0.9, 0.25)
            box(c, lx, 410, 36, 300, 14, hx('#6c757d'), hx('#343a40'), 1400 + k, 1.6)
            for j in range(5):
                ty = 690 - ((t * 30 + j * 62) % 280)
                shape(c, rect_pts(lx + 4, ty - 14 - 14, 28, 18, 5), hx('#ced4da'), 1410 + k * 10 + j, 0.3, 1.3)
                shape(c, rect_pts(lx + 9, ty - 14 - 11, 16, 10, 4), CLOTH[(j * 5 + k) % 16], 1420 + k * 10 + j, 0.2, 1.1)
            box(c, lx - 8, 440, 52, 70, 46, hx('#dee2e6'), hx('#adb5bd'), 1440 + k)
            c.rectangle(lx + 2, 466, 32, 18); c.set_source_rgb(*INKC); c.fill()
            txt(c, "X-RAY", lx + 18, 438 - 30, 10, INKC)
        add(500, lane)
        def arch(c, lx=lx, k=k):
            ax = lx - 58
            beep = k == 1 and (t % 4) < 1.2
            shape(c, rect_pts(ax, 560, 7, 70, 6), PAL['metal'], 1460 + k, 0.3, 1.5)
            shape(c, rect_pts(ax + 38, 560, 7, 70, 6), PAL['metal'], 1470 + k, 0.3, 1.5)
            shape(c, rect_pts(ax - 3, 552, 51, 11, 6), PAL['metal'], 1480 + k, 0.3, 1.5)
            c.arc(ax + 22, 557, 3, 0, 6.3); c.set_source_rgb(*(PAL['red'] if beep else hx('#06d6a0'))); c.fill()
            if beep:
                txt(c, "BEEP!", ax + 22, 538, 13, PAL['red'])
        add(632, arch)
        pp(lx - 36, 620, P(), view='back', act=('stretch' if k == 1 else None))
        pp(lx - 80, 600, staff(rng, 'security'), 0.9, act=('wand' if k == 1 else None))
        pp(lx + 52, 480, staff(rng, 'security'), 0.88, act='type')
        pp(lx - 14, 690, P(), view='back', act='reach')
        pp(lx + 58, 400 + 20, P(), view='front', act='bag')
    for j in range(8):
        pp(600 + j * 58 + rng.uniform(-8, 8), 738 + rng.uniform(-4, 4), P(), view='back', act=rng.choice([None, 'phone', 'boardingpass']))
    # ---------- MEZZANINE + escalators ----------
    def mezz(c):
        hatch_clip(c, lambda: c.rectangle(0, 900, W, 40), 7, 0.9, 0.45)
        box(c, -10, 800, W + 20, 70, 32, hx('#d9cdb8'), hx('#b56576'), 1500)
        c.set_source_rgb(*INKC); c.set_line_width(1.1)
        for x in range(0, W, 22):
            c.move_to(x, 778); c.line_to(x, 800)
        c.stroke()
        wob_path(c, [(x, 776) for x in range(-10, W + 20, 30)], 1501, 0.5, closed=False); c.set_line_width(3); c.stroke()
    add(870, mezz)
    for i in range(16):
        x = 20 + i * 66 + rng.uniform(-10, 10)
        yy = 836 + rng.uniform(-6, 4)
        if i % 3 == 0:
            pp(x, yy, P(), 0.8, depth=871 + i * 0.01, view=rng.choice(['front', 'front', 'back']),
               act=rng.choice(['phone', 'selfie', 'wave', 'cup']))
        else:
            dirn = 1 if i % 2 else -1; spd = rng.uniform(26, 44)
            def mz(tt, x=x, dirn=dirn, spd=spd):
                nxp = (x + dirn * spd * tt) % (W + 80) - 40
                return nxp - x, 0, {'walk': spd * tt / 22.0 * math.pi + x}
            pp(x, yy, P(), 0.8, depth=871 + i * 0.01, view=('front' if dirn < 0 else 'back'),
               act=rng.choice([None, 'phone', 'cup', None, 'bag']), move=mz)
    for ex in (40, 950):
        def esc(c, ex=ex):
            box(c, ex - 6, 880, 100, 240, 8, hx('#adb5bd'), hx('#6c757d'), 1600 + ex)
            off = (t * 22) % 16
            c.set_source_rgba(*INKC, 0.5); c.set_line_width(1.2)
            for k in range(16):
                yy = 878 + k * 15 + off
                c.move_to(ex + 4, yy); c.line_to(ex + 84, yy)
            c.stroke()
            for side in (ex, ex + 82):
                shape(c, rect_pts(side - 3, 860, 9, 262, 8), hx('#343a40'), 1610 + side, 0.3, 1.4)
        add(1115, esc)
        for k in range(5):
            yy = 900 + k * 45 + ((t * 22) % 45)
            pp(ex + 44 + rng.uniform(-10, 10), yy, P(), 0.82, depth=1116 + k * 0.01, view='front', act=rng.choice([None, 'phone', 'bag']))
    # ---------- SHOPS under the walkway ----------
    def shops(c):
        # news & books
        box(c, 150, 960, 270, 70, 70, hx('#f1e3c6'), hx('#355070'), 1700)
        for r in range(2):
            for k in range(12):
                c.rectangle(160 + k * 21, 975 + r * 26, 16, 20); c.set_source_rgb(*CLOTH[(k * 3 + r * 5) % 16]); c.fill_preserve()
                c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
        sign(c, 190, 932, 190, 24, "NEWS & BOOKS", PAL['coral'], sd=1701, size=13, posts=False)
        # vending machines
        for k in range(3):
            vx = 432 + k * 44
            box(c, vx, 980, 40, 50, 90, hx('#e9ecef'), [hx('#e63946'), hx('#277da1'), hx('#2a9d8f')][k], 1710 + k)
            for r in range(4):
                for q in range(3):
                    c.rectangle(vx + 5 + q * 10, 960 + r * 13, 8, 9); c.set_source_rgb(*CLOTH[(r * 3 + q + k) % 16]); c.fill()
        # duty free
        box(c, 575, 960, 355, 70, 70, hx('#fdf0d5'), hx('#c1121f'), 1720)
        for r in range(2):
            x = 585
            while x < 915:
                w = 10 + (x * 7 % 9); h = 14 + (x * 13 % 9)
                c.rectangle(x, 1000 + r * 26 - h, w, h); c.set_source_rgb(*CLOTH[int(x) % 16]); c.fill_preserve()
                c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke(); x += w + 4
        sign(c, 660, 932, 190, 24, "DUTY FREE", hx('#264653'), sd=1721, size=14, posts=False)
    add(1031, shops)
    pp(290, 1028, staff(rng, 'shop'), 0.85, act='type')
    pp(760, 1028, staff(rng, 'shop'), 0.85, act='serve')
    for i in range(7):
        pp(170 + i * 36 + rng.uniform(-6, 6), 1068 + rng.uniform(-8, 8), P(), view='back', act=rng.choice(['book', None, 'basket']))
    for i in range(8):
        pp(590 + i * 42 + rng.uniform(-6, 6), 1066 + rng.uniform(-8, 8), P(), view=rng.choice(['back', 'back', 'front']),
           act=rng.choice(['basket', 'bag', None, 'phone']))
    pp(476, 1060, P(kid=True), 0.95, view='back', act='shake')
    def snacks(c):
        k = (t % 3.0) / 3.0
        if k < 0.5:
            yy = 1010 + k * 2 * 40
            c.rectangle(470 + 8 * math.sin(t * 9), yy, 9, 6); ink(c, CLOTH[int(t / 3) % 16], 1)
        if (t * 2) % 1 < 0.6:
            txt(c, "RATTLE!", 476, 990 - 6 * abs(math.sin(t * 10)), 11, hx('#e76f51'))
    add(1061, snacks)
    pp(520, 1072, P(), view='front', act='text')
    # ---------- CAFE ----------
    def cafe(c):
        box(c, 880, 1160, 180, 34, 40, hx('#f7ede2'), hx('#6d4c3d'), 1800)
        shape(c, rect_pts(910, 1112, 120, 18, 6), hx('#2b2d42'), 1801, 0.3, 1.4)
        txt(c, "SKY CAFE", 970, 1121, 12, hx('#ffd166'))
        shape(c, rect_pts(1010, 1150, 26, 16, 5), hx('#adb5bd'), 1802, 0.3, 1.3)
        for k in range(3):
            a_ = (t * 0.7 + k / 3) % 1.0
            c.arc(1022 + math.sin(t * 2 + k) * 3, 1146 - a_ * 30, 3 + a_ * 4, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.7 * (1 - a_)); c.fill()
    pp(950, 1126, staff(rng, 'barista'), 0.88, act='serve')
    add(1195, cafe)
    pp(900, 1240, dict(staff(rng, 'police'), **{}), 0.92, view='back', act='cup')  # Officer Pip buying coffee
    for i in range(3):
        pp(960 + i * 34, 1250 + i * 8, P(), view='back', act=rng.choice([None, 'phone', 'text']))
    tables = [(630, 1230), (770, 1240), (640, 1340), (790, 1350), (930, 1350)]
    for k, (cx, cy) in enumerate(tables):
        def table(c, cx=cx, cy=cy, k=k):
            hatch_clip(c, lambda: (c.save(), c.translate(cx + 8, cy + 5), c.scale(40, 12), c.arc(0, 0, 1, 0, 6.3), c.restore()), 5, 0.9, 0.3)
            box(c, cx - 3, cy - 8, 6, 4, 26, PAL['metal'], PAL['metal'], 1850 + k, 1.2)
            shape(c, ell_pts(cx, cy - 34, 30, 11, 16), PAL['cream'], 1860 + k, 0.4, 1.8)
            c.arc(cx - 8, cy - 36, 3.5, 0, 6.3); ink(c, hx('#ffffff'), 1)
            c.arc(cx + 9, cy - 33, 3.5, 0, 6.3); ink(c, hx('#ffffff'), 1)
        add(cy, table)
        for j, dx in enumerate((-42, 42)):
            f = P()
            act = rng.choice(['drink', 'eat', 'laptop', 'phone', 'book'])

            pp(cx + dx, cy - 4, f, 0.88, pose='sit', act=act)
    # ---------- GATE LOUNGE seating ----------
    rows = [1210, 1290, 1370, 1450]
    for r, ry in enumerate(rows):
        add(ry - 30, lambda c, ry=ry, r=r: seats_row(c, 40, ry, 14, 1900 + r * 20))
        lie_at = 9 if r == 2 else -1
        for k in range(14):
            sx = 40 + k * 34 + 15
            if lie_at <= k < lie_at + 3:
                if k == lie_at:
                    pp(sx + 30, ry - 18, P(pillow=CLOTH[4]), 0.85, pose='lie', act='sleep')
                continue

            if rng.random() < 0.72:
                act = rng.choice(['phone', 'text', 'book', 'laptop', 'sleep', 'eat', 'drink', None, 'paper', 'cup'])
                pp(sx, ry - 16, P(), 0.86, pose='sit', act=act)
            elif rng.random() < 0.5:
                add(ry - 16, lambda c, sx=sx, ry=ry, k=k, r=r: case_top(c, sx, ry - 24, CLOTH[(k + r * 3) % 16], 1990 + k + r * 20, 0.7))
    # ---- Courier at the gate with piece 1 in his wallet, and Bandit's live theft ----
    from overhead import dog as dog_top
    COUR = dict(skin=SKINS[2], hair=HAIRS[3], hstyle='short', shirt=hx('#f6f4ee'), jacket=hx('#2b2d42'), tie=hx('#277da1'),
                pants=hx('#2b2d42'), lanyard=True, glasses=True)
    TH = CFG['theft']
    def courier(c):
        x, y = 592, 1532
        stolen = t >= TH; noticed = t >= TH + 1.0
        case_top(c, x + 24, y + 1, hx('#495057'), 4500, 0.95)
        if not stolen:
            c.rectangle(x + 18, y - 26, 12, 7); ink(c, hx('#5a3825'), 1.1)
            c.rectangle(x + 21, y - 29, 7, 3); c.set_source_rgb(*hx('#6ab04c')); c.fill()
        f = dict(COUR, mood='o') if noticed else COUR
        person(c, x, y, 0.95, f, t, sid=4501, act=('reach' if noticed else 'phone'))
        if noticed and t < TH + 4.5:
            shape(c, rect_pts(x - 52, y - 112, 104, 26, 8), hx('#ffffff'), 4502, 0.4, 1.6)
            txt(c, "MY WALLET?!", x, y - 99, 12, PAL['red'])
    add(1532, courier)
    BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC)
    def bandit_state(tt):
        tc = min(tt, CFG['tmax'])
        hide = (262, 1378); grab = (572, 1536)
        if tc < TH - 5.0:
            return hide, 'peek', 1
        if tc < TH - 0.4:
            k = (tc - (TH - 5.0)) / 4.6
            return (hide[0] + (grab[0] - hide[0]) * k, hide[1] + (grab[1] - hide[1]) * k), 'sneak', 1
        if tc < TH + 0.3:
            return grab, 'grab', 1
        if tc < TH + 2.3:
            k = (tc - TH - 0.3) / 2.0
            return (grab[0] + (hide[0] - grab[0]) * k, grab[1] + (hide[1] - grab[1]) * k), 'run', -1
        return hide, 'peek', 1
    def bandit(c):
        (x, y), st, fc = bandit_state(t)
        wallet = t >= TH
        if st == 'peek':
            c.save(); c.translate(x, y); c.scale(1.15, 1.15)
            shadow_ell(c, 0, 2, 12, 3)
            shape(c, ell_pts(0, -6, 7, 6, 10), hx('#9aa0a6'), 2100, 0.3, 1.5)
            shape(c, ell_pts(5, -4, 3.5, 2.6, 8), hx('#9aa0a6'), 2101, 0.2, 1.2)
            c.rectangle(-5, -9, 11, 3.2); c.set_source_rgb(*INKC); c.fill()
            look = 1.2 * math.sin(t * 1.3)
            c.arc(1.5 + look, -7.5, 0.9, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
            shape(c, ell_pts(-6, -8, 2.2, 4, 6), INKC, 2102, 0.2, 1)
            if wallet:
                c.rectangle(4, -2, 7, 5); ink(c, hx('#5a3825'), 1)
            for px in (-4, 3):
                shape(c, ell_pts(px, 0, 2.6, 1.8, 6), hx('#9aa0a6'), 2103 + px, 0.2, 1)
            c.restore()
        else:
            moving = st in ('sneak', 'run') and t < CFG['tmax']
            dog_top(c, x, y, 1.0, dict(BAN, wallet=wallet), t, facing=fc, sid=2110,
                    walk=(t * (16 if st == 'run' else 7)) if moving else 0.0)
    items.append((lambda tt: bandit_state(tt)[0][1] + 0.5, len(items), bandit))

    # lower-left: goodbyes, a tantrum, a floor-sleeper, phone charging
    pp(80, 1530, P(kid=False), 0.95, act='wave'); pp(112, 1534, P(kid=False), 0.95, view='back', act='wave')
    pp(330, 1590, P(kid=False, pillow=CLOTH[2]), 0.92, pose='lie', act='sleep')
    add(1592, lambda c: case_top(c, 300, 1596, CLOTH[7], 3500, 0.9, upright=False))
    def charge(c):
        box(c, 420, 1560, 40, 26, 60, hx('#e9ecef'), hx('#2b2d42'), 3600)
        txt(c, "CHARGE", 440, 1512, 8, hx('#ffd166'))
    add(1586, charge)
    pp(400, 1600, P(), 0.95, act='text'); pp(480, 1604, P(), 0.95, act='phone')
    mover(-40, 1612, 380, 1606, 42, 3.0, P(), u=0.95, act='bag', pause=4.0)
    mover(380, 1622, -40, 1626, 38, 9.0, P(), u=0.95, act='cup', pause=4.0)
    # kids playing on the floor between rows
    pp(500, 1500, P(kid=True), 0.9, pose='sit', act='book')
    pp(530, 1510, P(kid=True), 0.9, act='wave')
    # ---------- GATE 12 ----------
    def gate(c):
        box(c, 700, 1420, 220, 30, 36, PAL['cream'], hx('#264653'), 2200)
        if (t + 5) % 12.0 < 3.2:
            on_ = (t * 4) % 1 < 0.7
            sign(c, 720, 1350, 180, 26, "DELAYED" if on_ else "", hx('#c1121f'), fg=hx('#ffffff'), sd=2201, size=15)
        else:
            sign(c, 720, 1350, 180, 26, "GATE 12  PARIS", hx('#264653'), fg=hx('#ffd166'), sd=2201, size=14)
    for k in range(2):
        pp(750 + k * 110, 1388, staff(rng, 'gate'), 0.9, act=('type' if k == 0 else 'point'))
    add(1451, gate)
    for j in range(10):
        x = 640 + (j % 5) * 80 + rng.uniform(-10, 10); y = 1495 + (j // 5) * 52 + rng.uniform(-6, 6)
        a0 = rng.choice(['boardingpass', 'passport', 'phone', None])
        def groan(tt, j=j, a0=a0):
            u_ = (tt + 5) % 12.0
            if 0.4 < u_ < 3.2:
                return 0, -3 * abs(math.sin((u_ - 0.4) * 7 + j)), {'act': 'stretch' if j % 3 else 'shake'}
            return 0, 0, {'act': a0}
        pp(x, y, P(), view='back', move=groan)
    crew = [staff(rng, 'pilot'), staff(rng, 'crew'), staff(rng, 'crew')]
    for i, f in enumerate(crew):
        mover(1120 + i * 40, 1572 + i * 4, 520 + i * 40, 1572 + i * 4, 52, 4.0, f, u=0.9, case=hx('#2b2d42'), pause=6.0, view='front')
    # ---------- TRAVELATOR ----------
    def travelator(c):
        box(c, -10, 1640, W + 20, 46, 8, hx('#adb5bd'), hx('#6c757d'), 2400)
        off = (t * 30) % 24
        c.set_source_rgba(*INKC, 0.4); c.set_line_width(1)
        for x in range(-24, W + 24, 24):
            c.move_to(x - off, 1636); c.line_to(x - off, 1676)
        c.stroke()
        for yy in (1630, 1682):
            shape(c, rect_pts(-10, yy - 4, W + 20, 7, 12), hx('#343a40'), 2401 + yy, 0.3, 1.3)
    add(1640, travelator)
    for i in range(12):
        x = (i * 96 + 30 - t * 30) % (W + 60) - 30
        pp(x, 1666, P(), 0.88, view=rng.choice(['front', 'front', 'back']), act=rng.choice([None, 'phone', 'cup', 'text']))
        if i % 3 == 0:
            add(1667, lambda c, x=x, i=i: case_top(c, x + 16, 1667, CLOTH[i % 16], 2500 + i, 0.8))
    # ---------- CONCOURSE (front) ----------
    # Whiskers hiding in an open suitcase while its owner repacks
    def open_case(c):
        x, y = 180, 1800
        shadow_ell(c, x + 4, y + 2, 34, 7)
        shape(c, rect_pts(x - 30, y - 46, 60, 26, 6), hx('#3a86ff'), 2600, 0.4, 1.6)
        shape(c, rect_pts(x - 30, y - 22, 60, 22, 6), hx('#3a86ff'), 2601, 0.4, 1.6)
        for k, (cx_, cy_) in enumerate(((x - 18, y - 12), (x + 4, y - 14), (x + 18, y - 9), (x - 6, y - 6))):
            shape(c, ell_pts(cx_, cy_, 9, 5, 10), CLOTH[(k * 4 + 2) % 16], 2602 + k, 0.3, 1.2)
        for k, (cx_, cy_) in enumerate(((x + 40, y - 2), (x + 52, y + 6))):
            shape(c, ell_pts(cx_, cy_, 9, 4, 10), CLOTH[(k * 6 + 1) % 16], 2620 + k, 0.3, 1.2)
    add(1800, open_case)
    pp(240, 1806, P(), 0.95, pose='sit', act='reach')
    # ---- THE CROOKS, hunting for the map piece ----
    # Sid digging through a bin between check-in and security
    def sid_bin(c):
        bx, by = 790, 746
        c.save(); c.translate(bx, by)
        shadow_ell(c, 2, 2, 16, 5)
        shape(c, rect_pts(-13, -30, 26, 30, 6), hx('#577590'), 9001, 0.4, 1.8)
        shape(c, ell_pts(0, -30, 14, 5, 12), hx('#264653'), 9002, 0.3, 1.6)
        c.restore()
        u = (t * 0.9) % 1.0
        for q, col in enumerate((hx('#f4f1e8'), hx('#e9c46a'), hx('#e63946'))):
            k = (u + q / 3) % 1.0
            ix, iy = bx + (q - 1) * 30 * k, by - 40 - 70 * k + 110 * k * k
            c.save(); c.translate(ix, iy); c.rotate(k * 6)
            if q == 1:
                c.arc(0, 0, 5, 0.3, 2.8); c.set_source_rgb(*col); c.set_line_width(3); c.stroke()
            else:
                c.rectangle(-5, -4, 10, 8); ink(c, col, 1)
            c.restore()
    pp(786, 733, SID, 1.0, act='rummage')
    add(747, sid_bin)
    GREYSTRIPE = (hx('#f4f4f4'), hx('#495057'))
    for (dx_, dy_) in ((680, 752), (935, 757), (420, 690)):
        pp(dx_, dy_, P(kid=False, stripes=GREYSTRIPE, shirt=GREYSTRIPE[1], hat='beanie', hatc=hx('#343a40'), big=True,
                       backpack=hx('#b08954'), stubble=True), view='front', act=rng.choice(['phone', None]))
    # Lola searching the floor with a magnifying glass
    pp(720, 1058, LOLA, 1.0, act='magnify', move=lambda tt: (18 * math.sin(min(tt, CFG['tmax']) * 0.5), 0, {'walk': (tt * 4 if tt < CFG['tmax'] else None)}))
    for (dx_, dy_) in ((640, 1074), (835, 1071), (560, 1240)):
        pp(dx_, dy_, P(kid=False, hstyle='bob', hair=hx('#16161a'), coat=True, shirt=hx('#6d597a'), shades=INKC), act=rng.choice(['basket', 'phone']))
    # Ziggy rummaging through the open suitcase
    pp(120, 1806, ZIGGY, 1.0, pose='sit', act='rummage')
    def flying_clothes(c):
        u = (t * 0.7) % 1.0
        if u < 0.6:
            k = u / 0.6
            c.save(); c.translate(160 - 60 * k, 1770 - 90 * k + 120 * k * k); c.rotate(k * 5)
            shape(c, ell_pts(0, 0, 8, 4, 8), CLOTH[int(t * 0.7) % 16], 9100, 0.3, 1.1); c.restore()
    add(1807, flying_clothes)
    # ---- extra events ----
    # check-in: bag too heavy, passenger unpacking at desk 2
    def too_heavy(c):
        x, y = 250, 520
        for q in range(4):
            k = ((t * 0.8 + q * 0.25) % 1.0)
            c.save(); c.translate(x + 10 + q * 12 - 40 * k, y - 30 - 50 * k + 70 * k * k); c.rotate(k * 4)
            shape(c, ell_pts(0, 0, 7, 3.5, 8), CLOTH[(q * 5 + 3) % 16], 9200 + q, 0.3, 1.0); c.restore()
        if (t * 2) % 1 < 0.7:
            shape(c, rect_pts(x - 50, y - 92, 100, 22, 7), hx('#ffffff'), 9210, 0.3, 1.4)
            txt(c, "TOO HEAVY!", x, y - 81, 11, PAL['red'])
    add(521, too_heavy)
    # cafe: waiter with a tray of cups trips every few seconds
    wt = staff(rng, 'barista')
    def waiter(c):
        u = t % 9.0; y = 1290
        x = 860 - 30 * u if u < 5 else 710
        if u < 5:
            person(c, x, y, 0.95, wt, t, sid=9300, walk=t * 7, act='tray')
            shape(c, ell_pts(x, y - 38 * 0.95 - 8, 14, 4, 10), PAL['metal'], 9301, 0.3, 1.2)
            for q in range(3):
                c.arc(x - 7 + q * 7, y - 38 * 0.95 - 12, 2.6, 0, 6.3); ink(c, hx('#ffffff'), 0.8)
        else:
            k = min(1, (u - 5) / 0.5)
            person(c, x, y, 0.95, dict(wt, mood='o'), t, sid=9300, act='stretch')
            for q in range(3):
                c.arc(x - 20 + q * 20 + q * 6 * k, y - 50 + 50 * k, 2.6, 0, 6.3); ink(c, hx('#ffffff'), 0.8)
            if u < 7:
                txt(c, "CRASH!", x, y - 85, 12, hx('#e76f51'))
    add(1290, waiter)
    # cleaner + cart + wet floor sign
    def clean(c):
        box(c, 470, 1752, 44, 26, 30, hx('#ffd166'), hx('#577590'), 2700)
        wob_path(c, [(560, 1800), (552, 1770), (568, 1770)], 2701, 0.3); ink(c, hx('#ffd166'), 1.6)
        txt(c, "!", 560, 1786, 10, INKC)
    add(1778, clean)
    pp(530, 1790, staff(rng, 'cleaner'), 0.95, act='reach')
    # info desk
    def info(c):
        box(c, 820, 1760, 150, 30, 34, PAL['cream'], hx('#2a9d8f'), 2800)
        sign(c, 845, 1700, 100, 22, "INFO  ?", hx('#2a9d8f'), sd=2801, size=13)
    pp(870, 1730, staff(rng, 'gate'), 0.92, act='point')
    add(1791, info)
    pp(860, 1840, P(), 0.98, view='back', act='point')
    pp(910, 1846, P(), 0.98, view='back')
    # buggy
    def buggy(c):
        x = (t * 70) % (W + 300) - 150; y = 1735
        shadow_ell(c, x + 6, y + 3, 50, 8)
        box(c, x - 48, y - 22, 96, 22, 18, hx('#f8f9fa'), hx('#118ab2'), 2900)
        c.arc(x, y - 56, 4, 0, 6.3); c.set_source_rgb(*(hx('#ff9f1c') if (t * 3) % 1 < 0.5 else hx('#9c6b2f'))); c.fill()
    add(1735, buggy)
    # porter with stacked trolley, family, walkers
    fam = [P(kid=False), P(kid=True), P(kid=False), P(kid=True)]
    for i, f in enumerate(fam):
        def fm(tt, i=i, f=f):
            nxp = (330 + i * 34 + 34 * tt) % (W + 200) - 100
            return nxp - (330 + i * 34), 0, {'walk': 34 * tt / 26.0 * math.pi * (1.25 if f.get('kid') else 1) + i}
        pp(330 + i * 34, 1880 + (i % 2) * 6, f, 1.0, view='front', act=('wave' if i == 1 else None), move=fm)
    # ---------- people actually going places ----------
    for i in range(6):
        f = P()
        if i % 2:
            mover(585 + rng.uniform(-15, 15), 1110, 600 + rng.uniform(-15, 15), 1640, 46, rng.uniform(0, 20), f,
                  act=rng.choice([None, 'phone', 'cup']), case=(rng.choice(CLOTH) if rng.random() < 0.4 else None))
        else:
            mover(600 + rng.uniform(-15, 15), 1640, 585 + rng.uniform(-15, 15), 1110, 46, rng.uniform(0, 20), f,
                  act=rng.choice([None, 'phone', 'boardingpass']))
    for i in range(16):
        f = P()
        y0 = rng.uniform(1700, 1900); y1 = y0 + rng.uniform(-40, 40)
        if i % 2:
            mover(-40, y0, 1120, y1, rng.uniform(55, 80), rng.uniform(0, 30), f, act=rng.choice([None, 'phone', 'cup', 'text', 'bag']),
                  case=(rng.choice(CLOTH) if rng.random() < 0.5 else None), view=rng.choice(['front', 'back']))
        else:
            mover(1120, y0, -40, y1, rng.uniform(55, 80), rng.uniform(0, 30), f, act=rng.choice([None, 'phone', 'cup', 'bag']),
                  case=(rng.choice(CLOTH) if rng.random() < 0.5 else None), view=rng.choice(['front', 'back']))
    for i in range(6):
        f = P()
        mover(1060, 1580 + i * 6, 640, 1580 + i * 6, 50, rng.uniform(0, 20), f, view='front', act=rng.choice([None, 'phone']))
    def stars(c, x, y, s=1.0):
        for k in range(3):
            a = t * 6 + k * 2.1
            sx, sy = x + 14 * s * math.cos(a), y + 5 * s * math.sin(a)
            c.save(); c.translate(sx, sy); c.scale(s, s)
            c.move_to(0, -5)
            for q in range(1, 10):
                rr = 5 if q % 2 == 0 else 2.2
                c.line_to(rr * math.sin(q * math.pi / 5), -rr * math.cos(q * math.pi / 5))
            c.close_path(); ink(c, hx('#ffd166'), 0.9); c.restore()
    def pop(c, s_, x, y, col, size=13):
        if (t * 3) % 1 < 0.75:
            txt(c, s_, x, y, size, col)
    # ---------- EVENT: slipping on the wet floor ----------
    slipper = P(kid=False, shirt=hx('#e9c46a'))
    def slip(c):
        u = t % 10.0; y = 1812
        if u < 2.4:
            x = 760 - (760 - 590) * (u / 2.4)
            person(c, x, y, 1.0, slipper, t, sid=5001, walk=t * 7, act='cup')
        elif u < 5.4:
            k = min(1, (u - 2.4) / 0.3)
            ang = 1.45 * k if u < 4.6 else 1.45 * (1 - (u - 4.6) / 0.8)
            rot_person(c, 590, y, 1.0, dict(slipper, mood='o'), t, ang, sid=5001, act=('stretch' if u < 3.0 else None))
            if 2.6 < u < 4.6:
                stars(c, 590 + 50, y - 12)
                pop(c, "OOF!", 640, y - 60, PAL['red'])
            if u < 3.2:
                for q in range(6):
                    a_ = -math.pi * (0.15 + 0.7 * q / 5); d_ = (u - 2.4) * 90
                    c.arc(600 + math.cos(a_) * d_, y - 4 + math.sin(a_) * d_ * 0.5, 2.5, 0, 6.3)
                    c.set_source_rgba(0.45, 0.75, 1.0, 0.9); c.fill()
        elif u < 8.5:
            x = 590 - (u - 5.4) * 60
            person(c, x, y, 1.0, slipper, t, sid=5001, walk=t * 6)
    items.append((1812, len(items), slip))
    def puddle(c):
        c.save(); c.translate(600, 1806); c.scale(34, 7); c.arc(0, 0, 1, 0, 6.3); c.restore()
        c.set_source_rgba(0.55, 0.8, 1.0, 0.55); c.fill()
    items.append((1700, len(items), puddle))
    # ---------- EVENT: toddler tantrum ----------
    tk, tp = P(kid=True, shirt=hx('#f28482')), P(kid=False)
    def tantrum(c):
        x, y = 205, 1548
        ang = -1.5 + 0.12 * math.sin(t * 14)
        rot_person(c, x, y, 0.95, dict(tk, mood='o'), t, ang, sid=5101, act='stretch')
        for q in range(2):
            a_ = (t * 2 + q * 0.5) % 1.0
            c.arc(x - 40 + q * 8, y - 18 + a_ * 14, 2.2, 0, 6.3); c.set_source_rgba(0.3, 0.6, 1, 1 - a_); c.fill()
        pop(c, "WAAH!", x - 30, y - 50, hx('#277da1'))
        person(c, x + 40, y - 6, 0.95, tp, t, sid=5102, act='point')
    items.append((1548, len(items), tantrum))
    # ---------- EVENT: coffee collision ----------
    ca, cb = P(kid=False, shirt=hx('#f6f4ee')), P(kid=False, shirt=hx('#e9c46a'))
    def bump(c):
        u = (t + 3) % 12.0; y = 1868; meet = 3.5
        if u > 9:
            return
        xa = 450 + min(u, meet) * 85 + max(0, u - meet - 1.6) * 85
        xb = 1050 - min(u, meet) * 85 - max(0, u - meet - 1.6) * 85
        hit = meet <= u < meet + 1.6
        jump = 10 * max(0, math.sin((u - meet) * math.pi / 0.5)) if meet <= u < meet + 0.5 else 0
        person(c, xa, y, 1.0, dict(ca, mood='o') if hit else ca, t, sid=5201, walk=None if hit else t * 7, act=('cup' if u < meet else 'stretch'))
        person(c, xb, y - jump, 1.0, dict(cb, mood='o') if hit else cb, t, sid=5202, walk=None if hit else t * 7, act=('stretch' if hit else None))
        if u >= meet:
            c.arc(xb, y - 36, 5, 0, 6.3); c.set_source_rgba(0.45, 0.28, 0.12, 0.85); c.fill()
        if meet <= u < meet + 0.7:
            k = (u - meet) / 0.7
            for q in range(8):
                a_ = -math.pi * (0.1 + 0.8 * q / 7)
                c.arc((xa + xb) / 2 + math.cos(a_) * k * 45, y - 40 + math.sin(a_) * k * 45 + k * k * 40, 2.5, 0, 6.3)
                c.set_source_rgba(0.45, 0.28, 0.12, 1 - k); c.fill()
        if meet <= u < meet + 1.4:
            pop(c, "SPLASH!", (xa + xb) / 2, y - 95, hx('#8a5a3b'))
    items.append((1868, len(items), bump))
    # ---------- EVENT: runaway suitcase ----------
    ro = P(kid=False, shirt=hx('#f4a261'))
    def runaway(c):
        u = (t + 6) % 13.0; y = 1906
        if u > 6.5:
            return
        cx = -40 + u * 200; ox = -120 + max(0, u - 0.6) * 205
        c.save(); c.translate(cx, y); c.rotate(math.sin(t * 10) * 0.15)
        case_top(c, 0, 0, hx('#ef476f'), 5300, 0.95); c.restore()
        rot_person(c, ox, y, 1.0, dict(ro, mood='o'), t, 0.25, sid=5301, walk=t * 14, act='reach', stride=1.6)
        pop(c, "STOP!", ox, y - 80, PAL['red'])
    items.append((1906, len(items), runaway))
    # ---------- EVENT: running late for the gate ----------
    late = P(kid=False, shirt=hx('#f6f4ee'), tie=hx('#c1121f'), backpack=hx('#264653'))
    def latecomer(c):
        u = (t + 2) % 9.0
        if u > 4.0:
            return
        k = u / 4.0
        x, y = 1040 - k * 330, 1900 - k * 330
        rot_person(c, x, y, 0.98, late, t, -0.18, sid=5401, view='back', walk=t * 15, stride=1.6)
        pop(c, "WAIT!", x, y - 80, PAL['red'])
    items.append((lambda tt: (1900 - (((tt + 2) % 9.0) / 4.0) * 330) if ((tt + 2) % 9.0) <= 4.0 else -1, len(items), latecomer))
    # ---------- EVENT: the porter's tower of luggage topples ----------
    por = staff(rng, 'porter')
    TOP = [CLOTH[1], CLOTH[3], CLOTH[6], CLOTH[9], CLOTH[12]]
    def porter(c):
        u = t % 14.0; x, y = 700, 1882
        if u < 6.0 or u > 12.5:
            trolley(c, x + 40, y, TOP, 3000, 1.05)
            person(c, x, y, 1.0, por, t, sid=5501, act='reach', walk=t * 6 if u < 6 else None)
        else:
            trolley(c, x + 40, y, TOP[:2], 3000, 1.05)
            k = min(1, (u - 6.0) / 0.6)
            for q, col in enumerate(TOP[2:]):
                fx_ = x + 40 + (q + 1) * 26 * k; fy_ = y - 40 + 40 * k + q * 3
                c.save(); c.translate(fx_, fy_); c.rotate(k * (0.6 + q * 0.5))
                shape(c, rect_pts(-12, -6, 24, 10, 5), col, 5510 + q, 0.3, 1.4); c.restore()
            person(c, x, y, 1.0, dict(por, mood='o'), t, sid=5501, act=('stretch' if u < 8 else 'reach'))
            if u < 7.6:
                pop(c, "CRASH!", x + 60, y - 90, hx('#e76f51'), 14)
    items.append((1882, len(items), porter))
    # ---------- EVENT: kid zooming around being an aeroplane ----------
    zk = P(kid=True, shirt=hx('#43aa8b'))
    def zoom(c):
        a = t * 1.6
        x, y = 525 + 36 * math.cos(a), 1588 + 12 * math.sin(a)
        rot_person(c, x, y, 0.92, zk, t, 0.2 * math.sin(a), sid=5601, walk=t * 12, act='stretch', stride=1.4)
    items.append((lambda tt: 1588 + 12 * math.sin(tt * 1.6), len(items), zoom))
    # ---------- EVENT: gate delay groan ----------
    def groan_pop(c):
        u_ = (t + 5) % 12.0
        if 0.5 < u_ < 3.0:
            pop(c, "NOOO!", 800, 1440, PAL['red'], 15)
    items.append((1600, len(items), groan_pop))
    # ---------- EVENT: kid chases the pigeons ----------
    HOME = [(300, 1468), (342, 1476), (388, 1465), (428, 1474)]
    def pigeon(c, x, y, s_, facing=1, flap=None, peck=0.0):
        c.save(); c.translate(x, y); c.scale(s_ * facing, s_)
        if flap is None:
            shadow_ell(c, 0, 1, 7, 2)
            for lx in (-1.5, 1.5):
                c.move_to(lx, -2); c.line_to(lx, 0.5)
            c.set_source_rgb(*hx('#e76f51')); c.set_line_width(1); c.stroke()
        else:
            w_ = math.sin(flap)
            for sd_ in (1, -1):
                wob_path(c, [(-2, -6), (3, -6), (-1 + sd_ * 2, -6 - 13 * w_ * sd_ - 2)], 7300 + sd_, 0.2)
                ink(c, hx('#a5b1c2'), 1)
        shape(c, ell_pts(0, -5, 7, 4.2, 10), hx('#8d99ae'), 7310, 0.2, 1.1)
        hxp, hyp = 6 + peck * 2, -9 + peck * 6
        shape(c, ell_pts(hxp, hyp, 3, 3, 8), hx('#6c7a96'), 7311, 0.1, 1)
        c.arc(hxp - 1.5, hyp + 2.5, 1.6, 0, 6.3); c.set_source_rgb(*hx('#43aa8b')); c.fill()
        c.move_to(hxp + 2.5, hyp - 0.5); c.line_to(hxp + 5, hyp + 0.5); c.line_to(hxp + 2.5, hyp + 1.2); c.close_path()
        c.set_source_rgb(*hx('#e9c46a')); c.fill()
        c.arc(hxp + 0.8, hyp - 0.8, 0.7, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        c.restore()
    pk = P(kid=True, shirt=hx('#ffb703'))
    def pigeons(c):
        u_ = t % 12.0
        for q, (hx_, hy_) in enumerate(HOME):
            if u_ < 6.8:
                hop = 5 * math.sin(t * 0.8 + q * 2)
                pigeon(c, hx_ + hop, hy_, 1.15, 1 if math.cos(t * 0.8 + q * 2) > 0 else -1,
                       peck=max(0.0, math.sin(t * 5 + q * 1.3)) ** 3)
            elif u_ < 9.6:
                k = (u_ - 6.8 - q * 0.08) / 2.8
                k = max(0.0, k)
                pigeon(c, hx_ + 340 * k * (1 + q * 0.15), hy_ - 520 * k + 60 * math.sin(k * 3 + q), 1.15 + 0.6 * k, 1, flap=t * 26 + q)
            else:
                k = (u_ - 9.6) / 2.4
                sx_, sy_ = hx_ - 420, hy_ - 600
                kk = 1 - (1 - k) ** 2
                pigeon(c, sx_ + (hx_ - sx_) * kk, sy_ + (hy_ - sy_) * kk, 1.15 + 0.5 * (1 - k), 1,
                       flap=(t * 20 + q) if k < 0.92 else None)
    def pigeons_dep(tt):
        u_ = tt % 12.0
        return 1476 if u_ < 6.8 else 5000
    items.append((pigeons_dep, len(items), pigeons))
    def chaser(c):
        u_ = t % 12.0; y_ = 1482
        if u_ < 6.0:
            person(c, 170, y_, 0.95, pk, t, sid=7400, act='point')
        elif u_ < 7.2:
            k = (u_ - 6.0) / 1.2
            rot_person(c, 170 + 210 * k, y_, 0.95, dict(pk, mood='o'), t, 0.18, sid=7400, walk=t * 15, stride=1.6, act='stretch')
        elif u_ < 9.6:
            person(c, 380, y_ - 4 * abs(math.sin(t * 9)), 0.95, dict(pk, mood='grin'), t, sid=7400, act='stretch')
            pop(c, "FLAP!", 380, y_ - 80, hx('#577590'))
        else:
            k = (u_ - 9.6) / 2.4
            person(c, 380 - 210 * k, y_, 0.95, pk, t, sid=7400, walk=t * 8, act='point')
    items.append((1482, len(items), chaser))
    # ---------- EVENT: balloon escapes ----------
    bk = P(kid=True, shirt=hx('#90be6d'))
    def balloon_pos(tt):
        u_ = tt % 15.0
        if u_ < 4.0:
            return 452 + 3 * math.sin(tt * 2), 1418 + 3 * math.sin(tt * 1.6), True
        if u_ < 13.0:
            k = (u_ - 4.0) / 9.0
            return 452 + 90 * math.sin(k * 5) + 120 * k, 1418 - 1300 * k, False
        return None
    def balloon_draw(c, bx, by):
        c.save(); c.translate(bx, by)
        shape(c, ell_pts(0, 0, 13, 16, 14), hx('#ef233c'), 7500, 0.3, 1.6)
        c.arc(-4, -6, 3.2, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.7); c.fill()
        c.move_to(0, 16); c.line_to(-3, 20); c.line_to(3, 20); c.close_path(); c.set_source_rgb(*hx('#ef233c')); c.fill()
        c.restore()
    def balloon_kid(c):
        u_ = t % 15.0; x_, y_ = 465, 1512
        bp = balloon_pos(t)
        if bp and bp[2]:
            person(c, x_, y_, 0.9, bk, t, sid=7510, act='wave')
            c.set_source_rgb(*INKC); c.set_line_width(1)
            c.move_to(x_ + 21, y_ - 0.9 * 66); c.curve_to(x_ + 14, y_ - 75, bp[0] + 6, bp[1] + 40, bp[0], bp[1] + 20); c.stroke()
        elif 4.0 <= u_ < 7.0:
            person(c, x_, y_ - 3 * abs(math.sin(t * 10)), 0.9, dict(bk, mood='o'), t, sid=7510, act='stretch')
            pop(c, "MY BALLOON!", x_, y_ - 92, PAL['red'])
        else:
            person(c, x_, y_, 0.9, bk, t, sid=7510, act='point')
    items.append((1512, len(items), balloon_kid))
    def balloon(c):
        bp = balloon_pos(t)
        if bp is None:
            return
        bx, by, held_ = bp
        if not held_:
            c.set_source_rgb(*INKC); c.set_line_width(1)
            c.move_to(bx, by + 20)
            for q in range(1, 6):
                c.line_to(bx + 4 * math.sin(t * 6 + q), by + 20 + q * 8)
            c.stroke()
        balloon_draw(c, bx, by)
    items.append((lambda tt: 1513 if (balloon_pos(tt) and balloon_pos(tt)[2]) else 6000, len(items), balloon))
    # ---------- EVENT: tour group follows a flag ----------
    guide = P(kid=False, shirt=hx('#ff9f1c'), hat='cap', hatc=hx('#ff9f1c'))
    tour = [P(kid=False, shirt=hx('#00b4d8'), hat='bucket', hatc=hx('#f8f9fa')) for _ in range(7)]
    def tour_x(tt):
        return (tt * 46 + 300) % (W + 520) - 60
    def tour_group(c, j):
        gx = tour_x(t) - j * 40
        y_ = 1706 + (j % 2) * 14
        if j == 0:
            person(c, gx, y_, 0.98, guide, t, sid=7600, walk=gx / 24.0 * math.pi, act='point')
            px_, py_ = gx + 16, y_ - 98
            c.set_source_rgb(*INKC); c.set_line_width(2.2); c.move_to(gx + 15, y_ - 26); c.line_to(px_, py_); c.stroke()
            wv = math.sin(t * 6)
            wob_path(c, [(px_, py_), (px_ + 28, py_ + 3 + 3 * wv), (px_ + 26, py_ + 16 + 2 * wv), (px_, py_ + 14)], 7601, 0.3)
            ink(c, hx('#ffd60a'), 1.4)
            if (t * 0.5) % 1 < 0.35:
                pop(c, "THIS WAY!", gx, y_ - 122, hx('#e85d04'), 12)
        else:
            f_ = tour[j - 1]
            person(c, gx, y_, 0.98, f_, t, sid=7600 + j, walk=gx / 24.0 * math.pi + j,
                   act=['selfie', None, 'phone', None, 'cup', 'selfie', None][j - 1])
    for j in range(8):
        items.append((1706 + (j % 2) * 14, len(items), lambda c, j=j: tour_group(c, j)))
    # ---------- EVENT: vending machine jackpot ----------
    vf = P(kid=False, shirt=hx('#e9c46a'))
    def jackpot(c):
        u_ = (t + 4) % 11.0; x_, y_ = 498, 1072
        if u_ < 7.0:
            person(c, x_, y_, 0.92, vf, t, sid=7700, view='back', act='shake' if u_ > 5.5 else 'reach')
            return
        person(c, x_, y_ - 4 * abs(math.sin(t * 9)), 0.92, dict(vf, mood='o'), t, sid=7700, view='back', act='stretch')
        for q in range(9):
            k = max(0.0, min(1.0, (u_ - 7.0 - q * 0.1) / 0.5))
            if k <= 0:
                continue
            ex_, ey_ = 470 + (q - 4) * 12, 1056 + (q % 3) * 7
            cxp = 476 + (ex_ - 476) * k; cyp = 1034 + (ey_ - 1034) * k - 30 * math.sin(k * math.pi)
            c.save(); c.translate(cxp, cyp); c.rotate(k * 3 + q)
            shape(c, rect_pts(-3, -5, 6, 10, 3), [hx('#e63946'), hx('#277da1'), hx('#2a9d8f')][q % 3], 7710 + q, 0.2, 1)
            c.restore()
        if u_ < 10.0:
            pop(c, "JACKPOT!", x_ - 10, y_ - 90, hx('#2a9d8f'), 13)
    items.append((1072, len(items), jackpot))
    # ---------- EVENT: wobbling tower of shopping bags ----------
    shp = P(kid=False, shirt=hx('#cdb4db'))
    BAGS = [hx('#c1121f'), hx('#ffd166'), hx('#118ab2'), hx('#06d6a0'), hx('#ef476f'), hx('#f4f1e8')]
    def shopper(c):
        x_ = (t * 40 + 200) % (W + 200) - 100; y_ = 1118
        person(c, x_, y_, 0.95, shp, t, sid=7800, walk=x_ / 24.0 * math.pi, act='reach')
        c.save(); c.translate(x_, y_ - 46 * 0.95)
        for q, col in enumerate(BAGS):
            c.rotate(0.06 * math.sin(t * 3.1 + q * 0.6) * (1 + q * 0.4))
            c.translate(0, -12)
            shape(c, rect_pts(-11 + q % 2 * 2, -12, 22, 13, 4), col, 7810 + q, 0.3, 1.2)
        c.restore()
    items.append((1118, len(items), shopper))
    # ---------- EVENT: kid running up the DOWN escalator ----------
    ek = P(kid=True, shirt=hx('#f15bb5'))
    def esc_kid(c):
        yy_ = 1010 + 18 * math.sin(t * 0.7)
        person(c, 994, yy_, 0.82, dict(ek, mood='grin'), t, sid=7900, view='back', walk=t * 15, stride=1.5, act='stretch')
    items.append((1116.9, len(items), esc_kid))
    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        if dd >= 0:
            res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
