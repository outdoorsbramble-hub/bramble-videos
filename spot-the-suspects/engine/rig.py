"""Jointed figures for Spot the Suspects.

person() is a drop-in replacement for overhead2.person with:
  * two-bone arms and legs (real elbows and knees, solved with IK),
  * proper gait cycles (walk / run) in front, back and side views,
  * full-body actions: kick, throw, catch, jump, crouch, climb, clap, cheer, lift ...
  * clean lines (much less wobble).
Feet are at (x, y); the figure is ~57 units tall at u = 1.
"""
import math
import cairocffi as cairo
from overhead import STY, BOIL, wob_path, ink, shape, ell_pts, rect_pts, poly_pts, shadow_ell, hx, PAL, INKC
from overhead2 import held, txt, PANTS, SKINS, HAIRS
import pirate

CLEAN = {'ampk': 0.28}      # wobble kept low for a crisp, clean look

UP = 9.0            # extra leg length: the upper body sits this much higher than the old figures
HIP_Y = -26.0
SH_Y = -44.0        # torso-frame (upper body) coordinates, as before
THIGH, SHIN = 13.4, 13.0
UPPER, FORE = 11.5, 11.0

# ------------------------------------------------------------------ IK
def ik(ax, ay, bx, by, l1, l2, pick):
    """Two-bone IK from joint A to target B. pick(cand1, cand2) chooses the middle joint."""
    dx, dy = bx - ax, by - ay
    d = math.hypot(dx, dy)
    if d < 1e-6:
        return (ax, ay + l1), (bx, by)
    if d >= l1 + l2 - 1e-6:
        k = (l1 + l2 - 1e-3) / d
        bx, by = ax + dx * k, ay + dy * k
        d = l1 + l2 - 1e-3
        dx, dy = bx - ax, by - ay
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
    h = math.sqrt(max(0.0, l1 * l1 - a * a))
    px, py = ax + a * dx / d, ay + a * dy / d
    nx, ny = -dy / d, dx / d
    c1 = (px + h * nx, py + h * ny); c2 = (px - h * nx, py - h * ny)
    return pick(c1, c2), (bx, by)

def seg(ctx, p0, p1, col, w):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(*p0); ctx.line_to(*p1)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(w + 2.6 * STY['lwk']); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(w); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)

def seg2(ctx, a, b, c, col, w):
    """Two connected segments drawn as one outlined stroke (clean joint)."""
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.move_to(*a); ctx.line_to(*b); ctx.line_to(*c)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(w + 2.6 * STY['lwk']); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(w); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT); ctx.set_line_join(cairo.LINE_JOIN_MITER)

def foot(ctx, x, y, col, side=False, facing=1, lift=0.0, sd=0):
    if side:
        ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1); ctx.rotate(-0.25 * min(1.0, lift / 4))
        shape(ctx, ell_pts(1.8, 0, 4.2, 2.2, 8), col, sd, 0.15, 1)
        ctx.restore()
    else:
        shape(ctx, ell_pts(x, y, 4.2, 2.4 - 0.5 * min(1, lift / 3), 8), col, sd, 0.15, 1)

def smooth(k):
    k = max(0.0, min(1.0, k)); return k * k * (3 - 2 * k)

# ------------------------------------------------------------------ motion library
def gait(ph, view, stride, run, facing):
    """Returns foot targets (ground frame), hand targets (torso frame), root (dx, dy, tilt)."""
    A = (8.5 if not run else 12.5) * stride
    Hh = (6.0 if not run else 10.0) * stride
    feet = []
    for k in (0, 1):
        p = ph + k * math.pi
        c, s = math.cos(p), math.sin(p)
        lift = max(0.0, s) * Hh
        if view == 'side':
            fx = facing * (-A * c); fy = -lift
            if run and s > 0:
                fx -= facing * 2.5 * s            # heel kicks up behind
            feet.append((fx, fy, lift))
        else:
            fwd = (1 if view == 'front' else -1)
            fx = (-4.5 if k == 0 else 4.5)
            fy = fwd * (-0.35 * A * c) - lift * 0.85
            feet.append((fx, fy, lift))
    cph = math.cos(ph)
    bob = -(1.8 if not run else 3.4) * stride * (1 - abs(cph)) + (0.9 if not run else 2.2) * stride
    sway = 0.0 if view == 'side' else 0.8 * math.sin(ph)
    tilt = (0.05 if not run else 0.16) * facing if view == 'side' else 0.03 * math.sin(ph)
    B = (6.5 if not run else 9.0) * min(stride, 1.6)
    hands = []
    for k in (0, 1):
        c = math.cos(ph + k * math.pi)
        if view == 'side':
            hx_ = facing * (B * c); hy_ = (-24 if not run else -32) + (abs(c) * 3 if run else 0)
        else:
            fwd = (1 if view == 'front' else -1)
            hx_ = (-14 if k == 0 else 14) + (0 if not run else (2 if k else -2))
            hy_ = (-25 if not run else -31) + fwd * 3.5 * c
        hands.append((hx_, hy_))
    return feet, hands, (sway, bob, tilt)

class Pose:
    __slots__ = ('feet', 'hands', 'root', 'props', 'legs', 'head_dy', 'mood', 'extra', 'face_dx')
    def __init__(self):
        self.feet = None; self.hands = None; self.root = (0.0, 0.0, 0.0); self.props = {}
        self.legs = 'stand'; self.head_dy = 0.0; self.mood = None; self.extra = None; self.face_dx = 0.0

def solve(f, t, pose, view, walk, sid, act, stride, facing, ph, bw):
    P = Pose()
    sd = sid * 3.17 + 1
    side = view == 'side'
    sit = pose == 'sit'
    run = pose == 'run'
    sL = -1 if not side else 0
    # ---- legs + root
    if walk is not None and not sit and pose not in ('lie', 'crouch'):
        feet, hands, root = gait(walk, view, stride, run or stride >= 1.4, facing)
        P.feet = feet; P.hands = hands; P.root = root; P.legs = 'gait'
    elif sit:
        P.legs = 'sit'
        P.feet = [(-5, 0, 0), (5, 0, 0)] if not side else [(facing * 9, 0, 0), (facing * 7, 0, 0)]
        P.root = (0.0, 12.5 - 0.4 * math.sin(t * 2.0 + sid), 0.0)
    elif pose == 'crouch':
        P.legs = 'crouch'
        P.feet = [(-6, 0, 0), (6, 0, 0)] if not side else [(facing * 4, 0, 0), (-facing * 4, 0, 0)]
        P.root = (0.0, 11.0 + 0.6 * math.sin(t * 3 + sid), 0.14 * facing if side else 0.0)
    elif pose == 'jump':
        P.legs = 'jump'
        k = (t * 1.6 + sid * 0.37) % 1.0
        if k < 0.25:
            dip = smooth(k / 0.25) * 8; air = 0
        elif k < 0.6:
            q = (k - 0.25) / 0.35; dip = 0; air = math.sin(q * math.pi) * 13
        else:
            q = (k - 0.6) / 0.4; dip = (1 - smooth(q)) * 6 if q < 0.5 else 0; air = 0
        tuck = 5 if air > 3 else 0
        P.feet = [(-5, -air + tuck, tuck), (5, -air + tuck, tuck)]
        P.root = (0.0, dip - air, 0.0)
    else:
        P.legs = 'stand'
        ws = math.sin(t * 0.55 + sid * 2.3); ws3 = ws * ws * ws
        br = math.sin(t * 2.1 + sid * 1.7)
        if side:
            P.feet = [(facing * 2.5, 0, 0), (-facing * 2.5, 0, 0)]
        else:
            P.feet = [(-5 + 0.6 * ws3, 0, 0), (5 + 0.6 * ws3, 0, 0)]
        P.root = (0.9 * ws3 if not side else 0.0, -0.4 * br, 0.02 * ws3)
    # default resting hands
    if P.hands is None:
        if side:
            P.hands = [(facing * 2 + 0.6 * math.sin(t * 1.3 + sid), -24), (-facing * 1.5, -24)]
        elif sit:
            P.hands = [(-7, -22), (7, -22)]
        else:
            P.hands = [(-bw - 2.5, -24), (bw + 2.5, -24)]
    L, R = P.hands
    a = act
    th = t + sid * 0.71
    # ---- arm actions (torso frame; front/back mirror is handled by symmetric targets)
    fx = facing if side else 1
    if a == 'phone':
        R = (fx * 6, -52); P.props['R'] = 'phone'
    elif a == 'text':
        R = (fx * 4, -32); L = (fx * -3, -32) if not side else (fx * 6, -33); P.props['R'] = 'phone'
    elif a == 'selfie':
        R = (fx * (bw + 10), -70 + math.sin(th * 1.3) * 2); P.props['R'] = 'phone'
    elif a == 'photo':
        R = (fx * 4, -56); L = (fx * -4, -56) if not side else (fx * 8, -56); P.props['R'] = 'phone'
    elif a == 'wave':
        R = (fx * (bw + 9 + 3 * math.sin(th * 9)), -66)
    elif a in ('cup', 'coffee'):
        R = (fx * (bw - 1), -32); P.props['R'] = 'cup'
    elif a == 'drink':
        k = smooth(max(0.0, math.sin(th * 1.3)) * 1.4)
        R = (fx * (bw - 1 - 7 * k), -31 - 22 * k); P.props['R'] = 'cup'
    elif a in ('eat', 'hotdog'):
        k = smooth(max(0.0, math.sin(th * 1.7)) * 1.4)
        R = (fx * (bw - 2 - 8 * k), -28 - 24 * k); P.props['R'] = ('sandwich' if a == 'eat' else 'hotdog')
        if k > 0.8:
            P.mood = 'o'
    elif a == 'paper':
        L, R = (-13, -36), (13, -36); P.props['P'] = 'paper'
    elif a == 'parkmap':
        L, R = (-14, -36), (14, -36); P.props['P'] = 'parkmap'
    elif a in ('floss', 'icecream', 'lolly'):
        k = smooth(max(0.0, math.sin(th * 1.5)) * 1.3)
        R = (fx * (bw - 1 - 7 * k), -26 - 22 * k); P.props['R'] = a
    elif a == 'bag':
        P.props['L'] = 'bag'
    elif a == 'reach':
        L, R = (fx * -8, -48), (fx * 8, -48)
    elif a == 'serve':
        k = (th * 0.8) % 1.0
        R = (fx * (8 + 10 * smooth(k * 2) if k < 0.5 else fx * (18 - 10 * smooth(k * 2 - 1))), -34)
        L = (fx * -8, -30 + math.sin(th * 3) * 2)
    elif a == 'type':
        L, R = (-6, -30 + math.sin(th * 12) * 1.2), (6, -30 + math.sin(th * 11 + 1) * 1.2)
    elif a == 'point':
        R = (fx * (bw + 17), -48)
    elif a == 'stretch':
        L, R = (-bw - 4 + math.sin(th * 4), -78), (bw + 4 - math.sin(th * 4), -78)
    elif a == 'cheer':
        k1 = smooth(max(0.0, math.sin(th * 7)) * 1.3); k2 = smooth(max(0.0, math.sin(th * 7 + 2.5)) * 1.3)
        L = (-bw - 5, -50 - 26 * k2); R = (bw + 5, -50 - 26 * k1)
        P.mood = 'o'
    elif a == 'clap':
        k = abs(math.sin(th * 6.5))
        L, R = (-1.5 - 9 * k, -40), (1.5 + 9 * k, -40)
    elif a == 'scarfup':
        sw = 3 * math.sin(th * 4)
        L, R = (-bw - 3 + sw, -76), (bw + 3 + sw, -76); P.props['SC'] = (L, R)
    elif a == 'hug':
        # E16: arms wrapped round the belly (hiding something under the shirt), eyes darting left and right
        L, R = (9, -29 + 0.6 * math.sin(th * 2)), (-9, -31 + 0.6 * math.sin(th * 2 + 1))
        P.face_dx = 1.6 * (1 if math.sin(th * 1.9) > 0 else -1)
    elif a == 'chat':
        k = math.sin(th * 3.1)
        R = (fx * (bw + 6 + 4 * k), -36 - 6 * max(0, k))
        P.face_dx = 1.0 * math.sin(th * 0.9)
    elif a == 'shrug':
        k = smooth(abs(math.sin(th * 1.4)))
        L, R = (-bw - 8 * k - 3, -34 - 6 * k), (bw + 8 * k + 3, -34 - 6 * k)
    elif a == 'scratch':
        R = (fx * 7, -64 + math.sin(th * 14))
    elif a == 'throw':
        k = (th * 0.7) % 1.0
        if k < 0.45:
            q = smooth(k / 0.45); R = (fx * (bw + 4 + 4 * q), -50 - 20 * q)
        elif k < 0.6:
            q = smooth((k - 0.45) / 0.15); R = (fx * (bw + 8 + 8 * q), -70 + 30 * q)
        else:
            q = smooth((k - 0.6) / 0.4); R = (fx * (bw + 16 - 14 * q), -40 + 16 * q)
        P.props['R'] = 'hotdog' if k < 0.5 else None
    elif a == 'vendthrow':
        k = (th * 0.7) % 1.0
        if k < 0.45:
            q = smooth(k / 0.45); R = (fx * (bw + 4 + 4 * q), -50 - 20 * q)
        elif k < 0.6:
            q = smooth((k - 0.45) / 0.15); R = (fx * (bw + 8 + 8 * q), -70 + 30 * q)
        else:
            q = smooth((k - 0.6) / 0.4); R = (fx * (bw + 16 - 14 * q), -40 + 16 * q)
        L = (-13, -22) if not side else (fx * 6, -24)
        P.props['R'] = 'hotdog' if k < 0.5 else None; P.props['TR'] = 1
    elif a == 'dig':
        k = (th * 0.9) % 1.0
        if k < 0.45:
            q = smooth(k / 0.45); L, R = (fx * (2 + 2 * q), -46 + 34 * q), (fx * (6 + 2 * q), -34 + 30 * q)
        elif k < 0.7:
            q = smooth((k - 0.45) / 0.25); L, R = (fx * (4 - 6 * q), -12 - 30 * q), (fx * (8 - 4 * q), -4 - 40 * q)
        else:
            q = smooth((k - 0.7) / 0.3); L, R = (fx * (-2 + 4 * q), -42 - 4 * q), (fx * (4 + 2 * q), -44 + 10 * q)
        P.props['SPADE'] = k
    elif a == 'detect':
        sw = math.sin(th * 2.2)
        L, R = (fx * (4 + 2 * sw), -30), (fx * (8 + 2 * sw), -28); P.props['DET'] = sw
    elif a == 'book':
        L, R = (-7, -34), (7, -34); P.props['P'] = 'book'
    elif a == 'net':
        sw = math.sin(th * 1.6)
        L, R = (fx * (2 + 3 * sw), -42), (fx * (10 + 3 * sw), -36); P.props['NET'] = sw
    elif a == 'bags2':
        P.props['L'] = 'bag'; P.props['R'] = 'bag'
    elif a == 'push':
        L, R = ((fx * 12, -36), (fx * 15, -34)) if side else ((-8, -36), (8, -36))
    elif a == 'cream':
        k = math.sin(th * 5)
        L, R = (-bw + 2 + 3 * k, -36 + 4 * k), (bw - 3, -40 - 3 * k)
    elif a == 'catch':
        k = smooth(abs(math.sin(th * 1.2)))
        L, R = (-6 - 4 * k, -70 + 30 * (1 - k)), (6 + 4 * k, -70 + 30 * (1 - k))
    elif a == 'carry':
        b = 2.5 * math.sin(th * 7)
        L, R = (-7, -78 + b), (7, -78 - b)
    elif a == 'lockpick':
        j = math.sin(th * 15) * 1.2
        L, R = (fx * 3 + j, -36), (fx * 9 - j, -38 + j)
        if side:
            L, R = (fx * 13 + j, -37), (fx * 15 - j, -35)
    elif a == 'rummage':
        k = math.sin(th * 7)
        L, R = (-7 + k * 2, -10 + k * 3), (7 - k * 2, -10 - k * 3)
    elif a == 'magnify':
        R = (fx * (bw + 9), -18 + math.sin(th * 2) * 3); P.props['R'] = 'magnifier'
    elif a == 'hdtray':
        L, R = (-13, -22), (13, -22); P.props['TR'] = 1
    elif a in ('finger', 'flag'):
        k = max(0.0, math.sin(th * 5))
        R = (fx * (bw + 4), -52 - 10 * k); P.props['R'] = a
    elif a == 'shake':
        L, R = (-8 + math.sin(th * 20) * 2, -46), (8 + math.sin(th * 20) * 2, -46)
    elif a == 'watch':
        L = (-bw - 8, -26); P.props['L'] = 'watch'
    elif a == 'mop':
        k = math.sin(th * 2.2)
        L, R = (fx * (4 + 6 * k), -34), (fx * (8 + 10 * k), -20); P.props['MOP'] = k
    elif a == 'balance':
        L, R = (-bw - 14, -40 + 4 * math.sin(th * 3)), (bw + 14, -40 - 4 * math.sin(th * 3))
    elif a == 'tray':
        L, R = (-8, -38), (8, -38)
    elif a == 'passport':
        R = (fx * (bw + 4), -38); P.props['R'] = 'passport'
    elif a == 'telescope':
        R = (fx * 5, -56 + math.sin(th * 0.7) * 1.0); L = (fx * -2, -50) if not side else (fx * 9, -52); P.props['R'] = 'telescope'
    elif a == 'banana':
        k = smooth(max(0.0, math.sin(th * 1.7)) * 1.4)
        R = (fx * (bw - 2 - 8 * k), -28 - 24 * k); P.props['R'] = 'banana'
        if k > 0.8:
            P.mood = 'o'
    elif a == 'lettuce':
        R = (fx * (bw + 5), -84 + 3 * math.sin(th * 2.0)); P.props['R'] = 'lettuce'
    elif a == 'balloons':
        R = (fx * (bw + 3), -40); P.props['R'] = 'balloons'
    elif a == 'bucket':
        P.props['L'] = 'bucket'
    elif a == 'wallet':
        # E17: holds a stolen wallet up high and shakes it (the reveal brag)
        k = math.sin(th * 9)
        R = (fx * (bw + 2), -82 + 2.5 * k); P.props['R'] = 'wallet'
    elif a == 'stash':
        # E17: tucking the wallet into the front pocket (hands at the belly)
        k = math.sin(th * 6)
        R = (fx * 5, -28 + 2 * k); L = (fx * -5, -30) if not side else (fx * 8, -29); P.props['R'] = 'wallet'
    if side and a not in (None, 'bag', 'watch'):
        # in profile, both hands act toward the front; far hand trails slightly
        if a != 'vendthrow' and L == P.hands[0] or a in ('phone', 'wave', 'point', 'cup', 'drink', 'eat', 'hotdog', 'finger', 'flag', 'throw', 'selfie',
                                    'floss', 'icecream', 'lolly', 'chat', 'scratch', 'magnify', 'passport', 'banana', 'lettuce', 'balloons', 'wallet'):
            L = (facing * 3, -24)
    P.hands = [L, R]
    return P

# ------------------------------------------------------------------ drawing
def _torso_front(ctx, f, bw, back, sd, side=False, facing=1):
    top, bot = -47, (-9 if f.get('coat') else -14)
    if f.get('skirt'):
        bot = -12
    w = bw if not side else bw * 0.62
    pts = poly_pts([(-w + 1, top), (w - 1, top), (w + 1.5, bot), (-w - 1.5, bot)], 6)
    st = f.get('stripes')
    wob_path(ctx, pts, sd + 11, 0.45)
    if st:
        ctx.save(); ctx.clip_preserve(); ctx.set_source_rgb(*st[0]); ctx.fill_preserve(); ctx.new_path()
        ctx.set_source_rgb(*st[1]); yy = top + 3
        while yy < bot:
            ctx.rectangle(-w - 3, yy, 2 * w + 6, 3.2); yy += 6.4
        ctx.fill(); ctx.restore()
        wob_path(ctx, pts, sd + 11, 0.45); ctx.set_source_rgb(*INKC); ctx.set_line_width(2 * STY['lwk']); ctx.stroke()
    else:
        ink(ctx, f['shirt'], 2)
    sh = st[1] if st else f['shirt']
    if f.get('jacket') and not back and not side:
        jc = f['jacket']
        for s_ in (-1, 1):
            wob_path(ctx, poly_pts([(s_ * (w - 1), top), (s_ * 4, top), (s_ * 3, bot), (s_ * (w + 1.5), bot)], 5), sd + 12 + s_, 0.3)
            ink(ctx, jc, 1.6)
        sh = jc
    elif f.get('jacket') and side:
        sh = f['jacket']
        wob_path(ctx, pts, sd + 11, 0.45); ink(ctx, f['jacket'], 2)
    if f.get('vest'):
        ctx.save(); wob_path(ctx, pts, sd + 11, 0.45); ctx.clip()
        ctx.rectangle(-w - 3, top, 2 * w + 6, bot - top); ctx.set_source_rgb(*hx('#d4f20f')); ctx.fill()
        ctx.rectangle(-w - 3, top + 16, 2 * w + 6, 3); ctx.set_source_rgb(0.85, 0.85, 0.85); ctx.fill()
        ctx.restore(); wob_path(ctx, pts, sd + 11, 0.45); ctx.set_source_rgb(*INKC); ctx.set_line_width(2 * STY['lwk']); ctx.stroke()
    if not back and not side:
        if f.get('coat'):
            ctx.move_to(0, top + 4); ctx.line_to(0, bot); ctx.set_source_rgba(*INKC, 0.55); ctx.set_line_width(1.2); ctx.stroke()
        if f.get('tie'):
            wob_path(ctx, [(0, top + 2), (-2, top + 14), (0, top + 17), (2, top + 14)], sd + 14, 0.2); ink(ctx, f['tie'], 1)
        if f.get('lanyard'):
            ctx.move_to(-5, top + 1); ctx.line_to(0, top + 14); ctx.line_to(5, top + 1)
            ctx.set_source_rgb(*hx('#277da1')); ctx.set_line_width(1.4); ctx.stroke()
            ctx.rectangle(-3, top + 13, 6, 6); ink(ctx, hx('#ffffff'), 0.9)
        if f.get('badge'):
            ctx.arc(-6, top + 10, 2.4, 0, 6.3); ink(ctx, hx('#f5c518'), 0.9)
        if f.get('pearls'):
            for i in range(5):
                ctx.arc(-6 + i * 3, top + 3 + abs(i - 2) * 1.2, 1.4, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    if side and f.get('badge'):
        ctx.arc(facing * 3, top + 10, 2.2, 0, 6.3); ink(ctx, hx('#f5c518'), 0.9)
    if f.get('scarf'):
        shape(ctx, rect_pts(-w + 1, top - 1, 2 * w - 2, 5, 5), f['scarf'], sd + 15, 0.3, 1.4)
        if not back:
            shape(ctx, rect_pts((w - 8) if not side else facing * 2 - 2, top + 3, 4, 11, 4), f['scarf'], sd + 16, 0.2, 1.2)
    if f.get('backpack'):
        if back:
            shape(ctx, rect_pts(-9, top + 4, 18, 22, 5), f['backpack'], sd + 17, 0.4, 1.8)
        elif side:
            shape(ctx, rect_pts(-facing * w - (8 if facing > 0 else 0), top + 4, 8, 20, 4), f['backpack'], sd + 17, 0.3, 1.6)
        else:
            for s_ in (-1, 1):
                ctx.move_to(s_ * 7, top + 1); ctx.line_to(s_ * 8, top + 18)
            ctx.set_source_rgb(*f['backpack']); ctx.set_line_width(2.4); ctx.stroke()
    pirate.torso(ctx, f, w, top, bot, back, side, facing, sd)
    return sh, top

def _head(ctx, f, t, back, side, facing, sd, mood, act, pose, face_dx):
    hy = -57
    hair = f['hair']; style = f.get('hstyle', 'short'); hat = f.get('hat', 'none')
    if side:
        ctx.save(); ctx.translate(0, hy); ctx.scale(facing, 1)
        if style == 'long':
            shape(ctx, ell_pts(-3, 7, 9, 14, 12), hair, sd + 21, 0.3, 1.8)
        elif style == 'bob':
            shape(ctx, rect_pts(-11, -6, 17, 18, 5), hair, sd + 22, 0.3, 1.8)
        elif style == 'pony':
            shape(ctx, ell_pts(-12, 2, 4, 8, 10), hair, sd + 26, 0.2, 1.4)
        elif style == 'afro':
            shape(ctx, ell_pts(-1, -3, 14, 13, 16), hair, sd + 27, 0.5, 2)
        shape(ctx, ell_pts(0, 0, 10, 10.5, 14), f['skin'], sd + 23, 0.25, 2)
        shape(ctx, [(8.5, -1), (12.5, 2.5), (9, 4)], f['skin'], sd + 45, 0.1, 1.4)
        if hat == 'none' and style not in ('bald',):
            shape(ctx, ell_pts(-2.5, -2.5, 9.5, 9, 12, math.pi * 0.55, math.pi * 2.0), hair, sd + 24, 0.3, 1.6)
            if style == 'bun':
                shape(ctx, ell_pts(-6, -11, 4.5, 4, 8), hair, sd + 29, 0.2, 1.3)
        if f.get('shades'):
            ctx.rectangle(3.5, -1.8, 6.5, 3.4); ctx.set_source_rgb(*f['shades']); ctx.fill()
        else:
            ctx.arc(5.5, 0, 1.3, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
            if f.get('glasses'):
                ctx.arc(5.5, 0, 2.8, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
        if f.get('beard'):
            ctx.save(); ctx.translate(2, 6.5); ctx.scale(1, 0.6); ctx.arc(0, 0, 7, 0, math.pi); ctx.restore(); ctx.set_source_rgb(*hair); ctx.fill()
        if f.get('stubble'):
            ctx.save(); ctx.translate(3, 6); ctx.scale(1, 0.5); ctx.arc(0, 0, 6, 0, 6.3); ctx.restore(); ctx.set_source_rgba(0.2, 0.22, 0.3, 0.35); ctx.fill()
        m = mood or f.get('mood')
        if f.get('lips'):
            ctx.arc(7.5, 6, 1.6, 0, 6.3); ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
        elif m == 'o':
            ctx.arc(7.8, 6, 1.5, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
        elif m == 'grin':
            ctx.move_to(4.5, 4.5); ctx.curve_to(6, 8.5, 8.5, 8.5, 9.5, 5); ctx.close_path()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
        else:
            ctx.move_to(6, 6); ctx.line_to(9, 5.5); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
        hc = f.get('hatc', PAL['black'])
        if hat == 'beanie':
            shape(ctx, ell_pts(-0.5, -3, 11, 9.5, 12, math.pi, 2 * math.pi), hc, sd + 31, 0.25, 2)
            shape(ctx, rect_pts(-11.5, -5, 22, 4.5, 6), tuple(c * 0.8 for c in hc), sd + 32, 0.2, 1.6)
            if f.get('pom'):
                shape(ctx, ell_pts(-1, -14, 3.5, 3.2, 8), hc, sd + 33, 0.2, 1.2)
        elif hat == 'cap':
            shape(ctx, ell_pts(-0.5, -3, 10.5, 9, 12, math.pi, 2 * math.pi), hc, sd + 33, 0.25, 2)
            if f.get('capback'):
                shape(ctx, rect_pts(-16, -5, 8, 3, 3), hc, sd + 34, 0.2, 1.4)
            else:
                shape(ctx, rect_pts(7, -5, 9, 3, 3), hc, sd + 34, 0.2, 1.4)
        elif hat in ('police', 'pilot', 'peak'):
            col = PAL['navy'] if hat != 'pilot' else hx('#1b1b1b')
            shape(ctx, ell_pts(0, -6, 12, 6, 12), col, sd + 41, 0.2, 1.6)
            ctx.rectangle(-10, -6, 20, 2.5); ctx.set_source_rgb(*((1, 1, 1) if hat == 'police' else hx('#f5c518'))); ctx.fill()
            shape(ctx, rect_pts(6, -2, 9, 2.6, 3), INKC, sd + 42, 0.1, 1)
        elif hat == 'bucket':
            shape(ctx, ell_pts(0, -3, 14, 5, 12), hc, sd + 38, 0.2, 1.6); shape(ctx, ell_pts(0, -7, 9, 7, 10), hc, sd + 39, 0.2, 1.6)
        elif hat == 'flat':
            shape(ctx, ell_pts(2, -5, 12, 6, 12), hc, sd + 40, 0.2, 1.6)
        elif hat == 'hood':
            shape(ctx, ell_pts(-2, 0, 12, 12, 14, math.pi * 0.6, math.pi * 2.0), hc, sd + 44, 0.3, 1.8)
        elif hat == 'top':
            shape(ctx, ell_pts(0, -6, 13, 4.5, 12), hc, sd + 35, 0.2, 1.6); shape(ctx, rect_pts(-7, -21, 14, 15, 5), hc, sd + 36, 0.2, 1.8)
        pirate.head_side(ctx, f, sd)
        ctx.restore()
        return
    # front / back: same look as before
    if style == 'long':
        shape(ctx, ell_pts(0, hy + 7, 12.5, 15, 14), hair, sd + 21, 0.5, 2)
    elif style == 'bob':
        shape(ctx, rect_pts(-12.5, hy - 6, 25, 18, 5), hair, sd + 22, 0.5, 2)
    elif style == 'pony' and back:
        shape(ctx, ell_pts(0, hy + 10, 4, 9, 10), hair, sd + 26, 0.3, 1.6)
    elif style == 'afro':
        shape(ctx, ell_pts(0, hy - 3, 15, 14, 16), hair, sd + 27, 0.7, 2)
    shape(ctx, ell_pts(0, hy, 10.5, 10.5, 14), f['skin'], sd + 23, 0.35, 2)
    if back:
        if style not in ('bald',) and hat == 'none':
            shape(ctx, ell_pts(0, hy - 1, 10.8, 10.4, 14), hair, sd + 24, 0.4, 1.8)
    elif hat == 'none' and style not in ('bald',):
        shape(ctx, ell_pts(0, hy - 2, 10.8, 9.5, 12, math.pi * 0.95, math.pi * 2.05), hair, sd + 24, 0.4, 1.8)
        if style == 'bob':
            shape(ctx, rect_pts(-10.5, hy - 9, 21, 6, 5), hair, sd + 25, 0.3, 1.5)
        if style == 'pony':
            shape(ctx, ell_pts(0, hy - 12, 4, 3.5, 8), hair, sd + 28, 0.2, 1.2)
        if style == 'bun':
            shape(ctx, ell_pts(0, hy - 12, 5, 4.5, 8), hair, sd + 29, 0.2, 1.4)
    if not back:
        ey = hy + 2; dx = face_dx
        if f.get('shades'):
            ctx.rectangle(-7.5 + dx, ey - 2.2, 6, 3.4); ctx.rectangle(1.5 + dx, ey - 2.2, 6, 3.4); ctx.set_source_rgb(*f['shades']); ctx.fill()
        elif act == 'sleep' or pose == 'lie':
            for ex in (-3.5, 3.5):
                ctx.move_to(ex - 2, ey); ctx.line_to(ex + 2, ey)
            ctx.set_source_rgb(*INKC); ctx.set_line_width(1.2); ctx.stroke()
        else:
            look = 1.2 * math.sin(t * 1.4) if f.get('shifty') else 0
            for ex in (-3.5, 3.5):
                ctx.arc(ex + look + dx, ey, 1.3, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
            if f.get('glasses'):
                for ex in (-3.5, 3.5):
                    ctx.arc(ex + dx, ey, 2.8, 0, 6.3)
                ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
        if f.get('brows'):
            ctx.move_to(-6, ey - 4.5); ctx.line_to(-1.5, ey - 3); ctx.move_to(6, ey - 4.5); ctx.line_to(1.5, ey - 3)
            ctx.set_source_rgb(*INKC); ctx.set_line_width(1.3); ctx.stroke()
        if f.get('stubble'):
            ctx.save(); ctx.translate(0, hy + 6.5); ctx.scale(1, 0.5); ctx.arc(0, 0, 7.5, 0, 6.3); ctx.restore()
            ctx.set_source_rgba(0.2, 0.22, 0.3, 0.35); ctx.fill()
        if f.get('beard'):
            ctx.save(); ctx.translate(0, hy + 6.5); ctx.scale(1, 0.6); ctx.arc(0, 0, 7.5, 0, math.pi); ctx.restore()
            ctx.set_source_rgb(*hair); ctx.fill()
        if f.get('stache'):
            ctx.rectangle(-3.5, hy + 4.5, 7, 1.8); ctx.set_source_rgb(*hair); ctx.fill()
        m = mood or f.get('mood')
        if f.get('lips') and m != 'o':
            ctx.arc(0, hy + 6.5, 1.8, 0, 6.3); ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
        elif m == 'grin':
            ctx.move_to(-5, hy + 4.5); ctx.curve_to(-3, hy + 9.5, 3, hy + 9.5, 5, hy + 4.5); ctx.close_path()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
            if f.get('sack'):
                ctx.rectangle(0.8, hy + 4.8, 1.8, 1.8); ctx.set_source_rgb(*hx('#f5c518')); ctx.fill()
        elif m == 'smile':
            ctx.arc(0, hy + 4, 3.5, 0.3, math.pi - 0.3); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.0); ctx.stroke()
        elif m == 'o':
            ctx.arc(0, hy + 6.5, 1.5, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
        if f.get('freckles'):
            for fx_ in (-5, -4, 4, 5):
                ctx.arc(fx_, hy + 4.5, 0.6, 0, 6.3)
            ctx.set_source_rgba(0.6, 0.3, 0.15, 0.7); ctx.fill()
    if f.get('headphones'):
        ctx.arc(0, hy - 1, 11.5, math.pi * 1.05, math.pi * 1.95); ctx.set_source_rgb(*INKC); ctx.set_line_width(2.2); ctx.stroke()
        for ex in (-11, 11):
            ctx.arc(ex, hy + 1, 3.2, 0, 6.3); ink(ctx, f['headphones'], 1)
    hc = f.get('hatc', PAL['black'])
    if hat == 'beanie':
        shape(ctx, ell_pts(0, hy - 3, 11.5, 9.5, 12, math.pi, 2 * math.pi), hc, sd + 31, 0.35, 2)
        shape(ctx, rect_pts(-11.5, hy - 5, 23, 4.5, 6), tuple(c * 0.8 for c in hc), sd + 32, 0.3, 1.6)
        if f.get('pom'):
            shape(ctx, ell_pts(0, hy - 14, 3.5, 3.2, 8), hc, sd + 33, 0.2, 1.2)
    elif hat == 'cap':
        shape(ctx, ell_pts(0, hy - 3, 11, 9, 12, math.pi, 2 * math.pi), hc, sd + 33, 0.35, 2)
        if f.get('capback') or back:
            shape(ctx, rect_pts(-6, hy - 15, 12, 5, 5), hc, sd + 34, 0.3, 1.5)
        else:
            shape(ctx, ell_pts(0, hy - 1, 9, 4, 10, 0, math.pi), hc, sd + 34, 0.3, 1.5)
    elif hat == 'top':
        shape(ctx, ell_pts(0, hy - 6, 14, 5, 12), hc, sd + 35, 0.3, 1.6)
        shape(ctx, rect_pts(-8, hy - 22, 16, 15, 5), hc, sd + 36, 0.3, 1.8)
    elif hat == 'bucket':
        shape(ctx, ell_pts(0, hy - 3, 14, 6, 12), hc, sd + 38, 0.3, 1.6)
        shape(ctx, ell_pts(0, hy - 7, 9, 7, 10), hc, sd + 39, 0.3, 1.6)
    elif hat == 'flat':
        shape(ctx, ell_pts(1, hy - 5, 12, 7, 12), hc, sd + 40, 0.3, 1.6)
    elif hat in ('police', 'pilot', 'peak'):
        col = PAL['navy'] if hat != 'pilot' else hx('#1b1b1b')
        shape(ctx, ell_pts(0, hy - 6, 13, 6.5, 12), col, sd + 41, 0.3, 1.6)
        ctx.rectangle(-11, hy - 6, 22, 2.5)
        ctx.set_source_rgb(*((1, 1, 1) if hat == 'police' else hx('#f5c518'))); ctx.fill()
        if not back:
            shape(ctx, ell_pts(0, hy - 1, 9, 3, 10, 0, math.pi), INKC, sd + 42, 0.2, 1.2)
    elif hat == 'pillbox':
        shape(ctx, ell_pts(0, hy - 9, 6.5, 3.5, 8), hc, sd + 43, 0.2, 1.3)
    elif hat == 'hood':
        shape(ctx, ell_pts(0, hy, 13, 12.5, 14, math.pi * 0.85, math.pi * 2.15), hc, sd + 44, 0.4, 1.8)
    pirate.head_front(ctx, f, hy, back, sd, face_dx)


def person(ctx, x, y, u, f, t=0.0, pose='stand', view='front', walk=None, sid=0, act=None, stride=1.0, facing=1, ph=None, leg=None):
    """Feet at (x, y). view: 'front', 'back' or 'side' (facing +1 right / -1 left).
    pose: 'stand', 'sit', 'crouch', 'jump', 'run', 'lie'.  walk: gait phase (radians) or None.
    leg: optional dict to drive the legs directly: {'kick': k in 0..1} or {'climb': phase}."""
    old_amp = STY['ampk']; STY['ampk'] = old_amp * CLEAN['ampk']
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u)
    sd = sid * 3.17 + 1
    kid = f.get('kid'); bigf = f.get('big')
    if kid:
        ctx.scale(0.7, 0.7)
    if pose == 'lie':
        ctx.rotate(-math.pi / 2 * 0.97); ctx.translate(-30, 10)
    bw = 15 if bigf else 12.5
    side = view == 'side'; back = view == 'back'
    act = act if act is not None else f.get('act')
    P = solve(f, t, pose, view, walk, sid, act, stride, facing, ph, bw)
    # ---------- special leg drives
    if leg:
        if 'kick' in leg:
            k = leg['kick']
            # plant leg slightly forward, kicking leg winds back then swings through high
            if k < 0.4:
                q = smooth(k / 0.4); kx, ky = -facing * (5 + 9 * q), -(4 + 13 * q)
            elif k < 0.6:
                q = smooth((k - 0.4) / 0.2); kx, ky = facing * (-14 + 36 * q), -(17 - 1 * q)
            else:
                q = smooth((k - 0.6) / 0.4); kx, ky = facing * (22 - 18 * q), -(16 * (1 - q))
            P.feet = [(facing * 4.5, 0, 0), (kx, ky, -ky)]
            P.root = (0.0, 1.2 * math.sin(min(1, k) * math.pi), -0.12 * facing * math.sin(min(1, k) * math.pi))
            P.hands = [(facing * (8 + 4 * math.sin(k * math.pi)), -40), (-facing * 12, -34)]
            P.legs = 'gait'
        elif 'climb' in leg:
            p = leg['climb']
            P.feet = [(facing * 7, -14 * max(0, math.sin(p)), 0), (-facing * 4, -14 * max(0, math.sin(p + math.pi)), 0)]
            P.root = (0.0, -6 * abs(math.sin(p)), 0.1 * facing)
            P.legs = 'gait'
    sway, bob, tilt = P.root
    # ---------- shadow
    if pose not in ('lie', 'sit'):
        air = max(0.0, -bob - 3)
        shadow_ell(ctx, 2 if side else 6, 1, (12 if side else 17) * (1 - min(0.4, air / 30)), 4.5)
    pants = f.get('pants', PANTS[0])
    legc = pants if not f.get('skirt') else f['skin']
    shoes = f.get('shoes', INKC)
    lw_leg = 6.4 if not bigf else 7.2
    lw_arm = 4.4 if not bigf else 5.0
    hipy = HIP_Y + bob
    # ---------- legs
    def knee_pick(sign_out, prefer_fwd):
        def pk(c1, c2):
            if side:
                return c1 if (c1[0] - c2[0]) * prefer_fwd > 0 else c2
            return c1 if (c1[0] - c2[0]) * sign_out > 0 else c2
        return pk
    leg_draw = []
    if P.legs == 'sit':
        for k, lx in enumerate((-5, 5) if not side else (0, 0)):
            hip = (lx * 0.9 + sway, hipy - 0.5)
            if side:
                kn = (facing * (12 - k * 1.5), hipy - 1.0)
                ft = (facing * (12 - k * 2), -1)
            else:
                kn = (lx * 1.2, hipy + 6.5)
                ft = (lx * 1.05, -1)
            leg_draw.append((k, hip, kn, ft, 0))
    else:
        for k in (0, 1):
            fx_, fy_, lift = P.feet[k]
            if side:
                hip = (sway + (0.8 if k == 0 else -0.8) * facing * 0.0, hipy)
            else:
                hip = ((-5.0 if k == 0 else 5.0) + sway, hipy)
            ft = (fx_, fy_ - 1)
            kn, ft = ik(hip[0], hip[1], ft[0], ft[1], THIGH, SHIN,
                        knee_pick(-1 if k == 0 else 1, facing))
            if not side:
                # bow the knee gently outward so bends read in front/back view
                d = math.hypot(ft[0] - hip[0], ft[1] - hip[1])
                if d < THIGH + SHIN - 0.5:
                    pass
            leg_draw.append((k, hip, kn, ft, lift))
    # ---------- arms (computed after torso transform)
    skin = f['skin']
    def draw_leg(item, near=True):
        k, hip, kn, ft, lift = item
        dim = (lambda c_: tuple(x_ * 0.86 for x_ in c_)) if (side and not near) else (lambda c_: c_)
        if f.get('shorts'):
            mid = (hip[0] + (kn[0] - hip[0]) * 0.75, hip[1] + (kn[1] - hip[1]) * 0.75)
            seg2(ctx, mid, kn, ft, dim(skin), lw_leg - 1.2)
            seg(ctx, hip, mid, dim(legc), lw_leg + 0.6)
        else:
            seg2(ctx, hip, kn, ft, dim(legc), lw_leg)
        foot(ctx, ft[0], ft[1] + 0.6, (skin if f.get('barefoot') else shoes), side, facing, lift, sd + 4 + k)
        if f.get('skates'):
            # ice skates (S2E2): a boot cuff and a silver blade under each foot
            bc = f.get('skatec', hx('#f8f9fa'))
            ctx.rectangle(ft[0] - 2.6, ft[1] - 4.2, 5.2, 3.6); ctx.set_source_rgb(*bc); ctx.fill()
            if side:
                ctx.move_to(ft[0] - 4.5, ft[1] + 3.4); ctx.line_to(ft[0] + facing * 6.5, ft[1] + 3.4)
                ctx.line_to(ft[0] + facing * 7.5, ft[1] + 2.2)
            else:
                ctx.move_to(ft[0], ft[1] + 2.0); ctx.line_to(ft[0], ft[1] + 4.2)
            ctx.set_source_rgb(*hx('#6c757d')); ctx.set_line_width(1.3); ctx.stroke()
    # draw order
    if side:
        far_leg = leg_draw[1]; near_leg = leg_draw[0]
        draw_leg(far_leg, near=False)
        draw_leg(near_leg)
    else:
        # the leg whose foot is lower on screen is nearer
        for it in sorted(leg_draw, key=lambda it: it[3][1]):
            draw_leg(it)
    # ---------- torso frame
    ctx.save()
    ctx.translate(sway, bob + (0 if P.legs != 'sit' else 0))
    ctx.translate(0, HIP_Y); ctx.rotate(tilt); ctx.translate(0, -HIP_Y)
    ctx.translate(0, -UP)
    sh_col = f['stripes'][1] if f.get('stripes') else f['shirt']
    if f.get('jacket'):
        sh_col = f['jacket']
    L, R = P.hands
    if side:
        shL = (facing * 0.5, SH_Y + 1); shR = (facing * 0.5, SH_Y + 1)
    else:
        shL = (-(bw - 1.5), SH_Y); shR = (bw - 1.5, SH_Y)
    def elbow_pick(side_sign):
        def pk(c1, c2):
            if side:
                # elbows point backward/down in profile
                s1 = -(c1[0] * facing) + 0.5 * c1[1]; s2 = -(c2[0] * facing) + 0.5 * c2[1]
                return c1 if s1 > s2 else c2
            s1 = c1[0] * side_sign + 0.45 * c1[1]; s2 = c2[0] * side_sign + 0.45 * c2[1]
            return c1 if s1 > s2 else c2
        return pk
    elL, hL = ik(shL[0], shL[1], L[0], L[1], UPPER, FORE, elbow_pick(-1))
    elR, hR = ik(shR[0], shR[1], R[0], R[1], UPPER, FORE, elbow_pick(1))
    def draw_arm(sh_, el_, hd_, sidekey, dim=False):
        dm = (lambda c_: tuple(x_ * 0.86 for x_ in c_)) if dim else (lambda c_: c_)
        if f.get('bare'):
            seg2(ctx, sh_, el_, hd_, dm(f['skin']), lw_arm - 0.4)
        elif f.get('tee'):
            mid = (sh_[0] + (el_[0] - sh_[0]) * 0.55, sh_[1] + (el_[1] - sh_[1]) * 0.55)
            seg2(ctx, mid, el_, hd_, dm(f['skin']), lw_arm - 0.4)
            seg(ctx, sh_, mid, dm(sh_col), lw_arm + 1.0)
        else:
            seg2(ctx, sh_, el_, hd_, dm(sh_col), lw_arm)
        ctx.arc(hd_[0], hd_[1], 2.6, 0, 6.3); ink(ctx, f['skin'], 1.0)
        pr = P.props.get(sidekey)
        if pr:
            held(ctx, pr, hd_[0], hd_[1] - (0 if pr != 'bag' else -1), f, sd, t)
    if side:
        # far arm behind the body
        draw_arm(shL, elL, hL, 'L', dim=True)
    if f.get('sack'):
        shape(ctx, ell_pts(-bw - 9 if not side else -facing * 12, -32, 10, 13, 12), hx('#b08954'), sd + 9, 0.6, 2)
        txt(ctx, "$", -bw - 9 if not side else -facing * 12, -30, 11, INKC)
    _torso_front(ctx, f, bw, back, sd, side, facing)
    if side:
        draw_arm(shR, elR, hR, 'R')
    else:
        draw_arm(shL, elL, hL, 'L'); draw_arm(shR, elR, hR, 'R')
    # two-handed props
    if P.props.get('P'):
        held(ctx, P.props['P'], (hL[0] + hR[0]) / 2, (hL[1] + hR[1]) / 2 - 4, f, sd, t)
    if P.props.get('TR'):
        held(ctx, 'hdtray', 0 if not side else facing * 6, -20, f, sd, t)
    if P.props.get('SC'):
        (a1, b1) = P.props['SC']
        ctx.move_to(a1[0], a1[1]); ctx.curve_to(a1[0] + 6, a1[1] + 6, b1[0] - 6, b1[1] + 6, b1[0], b1[1])
        ctx.set_source_rgb(*INKC); ctx.set_line_width(5.4); ctx.stroke_preserve()
        ctx.set_source_rgb(*f.get('scarf', hx('#2a9d8f'))); ctx.set_line_width(3.4); ctx.stroke()
    if 'SPADE' in P.props:
        k = P.props['SPADE']
        ax, ay = hR; bx_, by_ = hL
        dx_, dy_ = ax - bx_, ay - by_
        dl = max(1e-3, math.hypot(dx_, dy_))
        ex, ey = ax + dx_ / dl * 16, ay + dy_ / dl * 16
        ctx.move_to(bx_ - dx_ / dl * 4, by_ - dy_ / dl * 4); ctx.line_to(ex, ey)
        ctx.set_source_rgb(*hx('#8d5524')); ctx.set_line_width(2.2); ctx.stroke()
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(math.atan2(dy_, dx_) - math.pi / 2)
        shape(ctx, [(-4, 0), (4, 0), (3.5, 8), (0, 10), (-3.5, 8)], hx('#adb5bd'), sd + 81, 0.1, 1)
        ctx.restore()
    if 'DET' in P.props:
        sw = P.props['DET']
        fxp = facing if side else 1
        tipx, tipy = hR[0] + fxp * (16 + 5 * sw), 20 + UP - 2
        ctx.move_to(hR[0], hR[1]); ctx.line_to(tipx, tipy - 4)
        ctx.set_source_rgb(*hx('#495057')); ctx.set_line_width(1.8); ctx.stroke()
        shape(ctx, ell_pts(tipx, tipy - 2, 7, 2.6, 10), hx('#343a40'), sd + 82, 0.1, 1)
    if 'NET' in P.props:
        sw = P.props['NET']
        fxp = facing if side else 1
        tipx, tipy = hR[0] + fxp * (34 + 8 * sw), 4 + 3 * sw
        ctx.move_to(hL[0], hL[1]); ctx.line_to(tipx, tipy)
        ctx.set_source_rgb(*hx('#8d5524')); ctx.set_line_width(1.8); ctx.stroke()
        ctx.save(); ctx.translate(tipx + fxp * 6, tipy + 2); ctx.scale(1, 0.45)
        ctx.arc(0, 0, 7, 0, 6.3); ctx.restore()
        ctx.set_source_rgba(0.9, 0.95, 1, 0.6); ctx.fill_preserve(); ctx.set_source_rgb(*hx('#2a9d8f')); ctx.set_line_width(1.2); ctx.stroke()
    if 'MOP' in P.props:
        k = P.props['MOP']
        ctx.move_to(hL[0], hL[1]); ctx.line_to(hR[0] + facing * 6 * k + 10 * (facing if side else 1), 16)
        ctx.set_source_rgb(*hx('#8d5524')); ctx.set_line_width(1.8); ctx.stroke()
        shape(ctx, rect_pts(hR[0] + 10 * (facing if side else 1) + facing * 6 * k - 6, 14, 12, 4, 3), hx('#dee2e6'), sd + 80, 0.2, 1)
    _head(ctx, f, t, back, side, facing, sd, P.mood, act, pose, P.face_dx)
    if act == 'sleep' or pose == 'lie':
        for k in range(2):
            ap = (t * 0.6 + k * 0.5) % 1.0
            txt(ctx, "z", 12 + ap * 10, -65 - ap * 18, 8 + ap * 5, hx('#277da1'))
    ctx.restore()
    ctx.restore()
    STY['ampk'] = old_amp
