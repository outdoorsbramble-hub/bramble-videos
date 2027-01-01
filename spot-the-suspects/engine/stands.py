"""E16 (1 Jan 2027): THE WAVE. A floodlit home-end football stand seen from the pitch, ~400 fans in rows, nearly all
in the same teal kit (so looks don't help). The ball flew into the crowd and one fan hid it up his shirt, so he can't
stand for the Mexican wave. Waves sweep the stand (WAVES, in scene time); every fan rises as a wave passes, except the
thief (arms hugging his belly, eyes darting). Decoys: one fan misses wave 1 (hot dog), one misses wave 2 (phone),
a sleepy fan and an old man rise late, a kid stands on his seat the whole time. Reveal: from CFG['stand_t'] the thief
stands and the ball drops out and bounces down the steps (ball_at()).
People at U = 1.01 (shown at ZOOM 1.1). CFG['skip'/'only'] = 'thief' for the occlusion check; CFG['hook'] makes the
fans near the thief stand and cheer (frame-0 close-up) and shows the ball poking out under his arms."""
import math, random
import cairocffi as cairo
from overhead import SKINS, HAIRS, rect_pts, shape, shadow_ell
from overhead2 import *
from rig import person, smooth

CFG = {"skip": None, "only": None, "hook": False, "stand_t": 1e9, "ball_in_scene": True}
U = 1.01
TEAL = hx('#13a89e'); TEAL_D = hx('#0b6e68'); WHITE_ = hx('#f4f4f4'); NAVY_ = hx('#1d2a44')
ROW0, RP, NROWS = 520, 57, 21
ROWS = [ROW0 + r * RP for r in range(NROWS)]          # floor line of each row (fans' feet)
AISLES = (290, 790)
SEATS = []
for r, y in enumerate(ROWS):
    x = 46 + (r % 2) * 6
    while x < 1040:
        if all(abs(x - a) > 34 for a in AISLES):
            SEATS.append((x, y, r))
        x += 44
def nearest_seat(x, y):
    return min(SEATS, key=lambda s: (s[0] - x) ** 2 + ((s[1] - y) * 3) ** 2)
THIEF_SEAT = nearest_seat(206, 976)
HIDE_AT = THIEF_SEAT[:2]
THIEF = dict(skin=hx('#f1c27d'), hair=hx('#4a2c17'), hstyle='short', shirt=TEAL, pants=hx('#2f3e5c'), hat='none',
             kid=False, big=False, stubble=True)
D_MISS1 = nearest_seat(748, 1261)      # hot dog: misses wave 1
D_MISS2 = nearest_seat(900, 748)       # phone: misses wave 2
D_SLEEPY = nearest_seat(432, 1432)     # asleep: rises late every time
D_OLD = nearest_seat(618, 1033)        # old man: rises late and slowly
D_KID = nearest_seat(130, 1318)        # kid standing on his seat all the time
# waves in scene time: (start, seconds to cross, direction +1 = left to right)
WAVES = []

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def rise(x, r, t, late=0.0, miss=(), slow=1.0):
    """0 = seated, 1 = fully up with arms high."""
    best = 0.0
    for i, (t0, dur, d) in enumerate(WAVES):
        if i in miss:
            continue
        frac = (x + 60) / 1200.0 if d > 0 else (1140 - x) / 1200.0
        tp = t0 + frac * dur + r * 0.012 + late
        dt = (t - tp) / slow
        if -0.2 < dt < 0.8:
            if dt < 0.05:
                k = smooth(clamp((dt + 0.2) / 0.25))
            elif dt < 0.45:
                k = 1.0
            else:
                k = 1 - smooth(clamp((dt - 0.45) / 0.35))
            best = max(best, k)
    return best

def football(c, x, y, r=6.5, rot=0.0):
    c.save(); c.translate(x, y); c.rotate(rot)
    c.arc(0, 0, r, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill_preserve()
    c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()
    def pent(px, py, s):
        c.move_to(px + s, py)
        for q in range(1, 5):
            c.line_to(px + s * math.cos(q * 1.2566), py + s * math.sin(q * 1.2566))
        c.close_path(); c.set_source_rgb(*INKC); c.fill()
    pent(0, 0, r * 0.38)
    for q in range(5):
        a = q * 1.2566 - 1.57
        c.save(); c.arc(0, 0, r - 0.6, 0, 6.3); c.clip(); pent(math.cos(a) * r * 0.95, math.sin(a) * r * 0.95, r * 0.3); c.restore()
    c.restore()

def ball_at(st):
    """The ball after it drops out of his shirt: bounces down the rows, rolls to the front."""
    k = st - CFG['stand_t'] - 0.35
    x0, y0 = HIDE_AT[0] + 2, HIDE_AT[1] - 26
    if k < 0:
        return None
    # four bounces, each landing ~1.6 rows lower, drifting right
    hops = [(0.42, 60, 70), (0.34, 36, 70), (0.28, 20, 70), (0.22, 10, 60), (0.18, 5, 50)]
    x, y = x0, y0
    for d, hgt, dy in hops:
        if k < d:
            q = k / d
            return x + 22 * q, y + dy * q - hgt * 4 * q * (1 - q), k * 9
        k -= d; x += 22; y += dy
    return x + min(k, 0.6) * 20, y + min(k, 1.0) * 30, 6.0

_BG = {}
def background():
    if 'bg' in _BG:
        return _BG['bg']
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); c = cairo.Context(s)
    g = cairo.LinearGradient(0, 0, 0, 420)
    g.add_color_stop_rgb(0, *hx('#0d1430')); g.add_color_stop_rgb(1, *hx('#24306b'))
    c.rectangle(0, 0, 1080, 420); c.set_source(g); c.paint()
    # roof fascia with floodlights
    c.rectangle(0, 360, 1080, 70); c.set_source_rgb(*hx('#2a2f45')); c.fill()
    c.rectangle(0, 424, 1080, 6); c.set_source_rgb(*TEAL); c.fill()
    for k in range(9):
        x = 60 + k * 120
        gg = cairo.RadialGradient(x, 395, 4, x, 395, 60)
        gg.add_color_stop_rgba(0, 1, 1, 0.9, 0.55); gg.add_color_stop_rgba(1, 1, 1, 0.9, 0)
        c.arc(x, 395, 60, 0, 6.3); c.set_source(gg); c.fill()
        c.rectangle(x - 16, 386, 32, 16); c.set_source_rgb(*hx('#fffbe6')); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(1.5); c.stroke()
    # concrete terrace
    c.rectangle(0, 430, 1080, 1290); c.set_source_rgb(*hx('#c9ced8')); c.fill()
    for r, y in enumerate(ROWS):
        c.rectangle(0, y - 8, 1080, 12); c.set_source_rgb(*hx('#b3bac7')); c.fill()
        c.rectangle(0, y + 4, 1080, 2.5); c.set_source_rgb(*hx('#8d96a8')); c.fill()
    # aisles: stairs
    for ax in AISLES:
        c.rectangle(ax - 24, 430, 48, 1290); c.set_source_rgb(*hx('#aeb5c2')); c.fill()
        for yy in range(440, 1715, 19):
            c.rectangle(ax - 24, yy, 48, 3); c.set_source_rgba(*INKC, 0.28); c.fill()
            c.rectangle(ax - 24, yy + 3, 48, 2); c.set_source_rgba(1, 1, 0.4, 0.55); c.fill()
        for sx in (ax - 25, ax + 25):
            c.move_to(sx, 430); c.line_to(sx, 1715); c.set_source_rgb(*hx('#6c757d')); c.set_line_width(3); c.stroke()
    # seats (backrest + pan); a teal "HOME" pattern of white seats is not used, to keep it fair and clean
    for i, (x, y, r) in enumerate(SEATS):
        col = TEAL if (i * 7 + r) % 11 else WHITE_
        shape(c, rect_pts(x - 15, y - 46, 30, 30, 6), col, 30000 + i, 0.3, 1.2)
        c.rectangle(x - 15, y - 48, 30, 4); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
        shape(c, rect_pts(x - 16, y - 18, 32, 7, 6), tuple(v * 0.8 for v in col), 31000 + i, 0.2, 1.0)
    # front wall with plain boards, then the grass
    c.rectangle(0, 1714, 1080, 14); c.set_source_rgb(*hx('#6c757d')); c.fill()
    boards = [("HOME END", TEAL, WHITE_), ("GO TEALS!", NAVY_, hx('#ffd60a')), ("HOME END", TEAL, WHITE_), ("GO TEALS!", NAVY_, hx('#ffd60a'))]
    for k, (s_, bg, fg) in enumerate(boards):
        x = k * 270
        c.rectangle(x + 3, 1728, 264, 52); c.set_source_rgb(*bg); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(2); c.stroke()
        txt(c, s_, x + 135, 1756, 28, fg)
    g2 = cairo.LinearGradient(0, 1780, 0, 1920)
    g2.add_color_stop_rgb(0, *hx('#3f9b3a')); g2.add_color_stop_rgb(1, *hx('#56b84c'))
    c.rectangle(0, 1780, 1080, 140); c.set_source(g2); c.fill()
    for k in range(0, 1080, 90):
        c.rectangle(k, 1780, 45, 140); c.set_source_rgba(1, 1, 1, 0.06); c.fill()
    c.rectangle(0, 1866, 1080, 5); c.set_source_rgba(1, 1, 1, 0.85); c.fill()
    _BG['bg'] = s
    return s

def _fan_looks(rng, i):
    f = rand_person(rng)
    f['hat'] = 'none'; f.pop('backpack', None); f.pop('pillow', None); f.pop('headphones', None); f.pop('skirt', None)
    q = rng.random()
    if q < 0.55:
        f['shirt'] = TEAL; f.pop('stripes', None); f.pop('jacket', None)
    elif q < 0.75:
        f['stripes'] = (WHITE_, TEAL); f['shirt'] = TEAL; f.pop('jacket', None)
    elif q < 0.88:
        f['jacket'] = rng.choice([NAVY_, hx('#4a4e69'), hx('#343a40')]); f.pop('stripes', None)
    else:
        f['shirt'] = WHITE_; f.pop('stripes', None); f.pop('jacket', None)
    f['coat'] = False
    if rng.random() < 0.45:
        f['scarf'] = rng.choice([TEAL, TEAL, WHITE_, TEAL_D])
    else:
        f.pop('scarf', None)
    h = rng.random()
    if h < 0.14:
        f['hat'] = 'beanie'; f['hatc'] = rng.choice([TEAL, TEAL_D, WHITE_]); f['pom'] = True
    elif h < 0.2:
        f['hat'] = 'cap'; f['hatc'] = rng.choice([TEAL, NAVY_])
    return f

SEATED_ACTS = ['clap', 'clap', 'eat', 'drink', 'phone', 'chat', 'chat', 'point', None, None, 'scarfup', 'shrug', 'scratch']

def scene_stands(ctx, t=0.0, seed=16):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    ctx.set_source_surface(background(), 0, 0); ctx.paint()
    sk, only = CFG.get('skip'), CFG.get('only')
    items = []
    hook = CFG['hook']
    tx, ty = HIDE_AT
    for i, (x, y, r) in enumerate(SEATS):
        f = _fan_looks(rng, i)
        sid = 100 + i
        a_seed = rng.random(); late = rng.uniform(-0.06, 0.1); empty = rng.random() < 0.025
        act = SEATED_ACTS[int(a_seed * len(SEATED_ACTS))]
        rnd_up = rng.random() < 0.05
        seat = (x, y, r)
        if empty and seat not in (THIEF_SEAT, D_MISS1, D_MISS2, D_SLEEPY, D_OLD, D_KID) and abs(x - tx) + abs(y - ty) > 160:
            continue
        if seat == THIEF_SEAT:
            if only and only != 'thief':
                continue
            if sk == 'thief':
                continue
            def thief(c, x=x, y=y, sid=sid):
                st = CFG['stand_t']
                if t >= st:
                    k = t - st
                    if k < 0.18:
                        person(c, x, y, U, THIEF, t, sid=sid, pose='crouch', act='hug')
                    else:
                        person(c, x, y, U, dict(THIEF, mood='o'), t, sid=sid, pose='stand', act='shrug')
                    return
                person(c, x, y, U, THIEF, t, sid=sid, pose='sit', act='hug')
                # the bulge of the ball under his shirt (and, in the hook close-up, the ball itself)
                bx, by = x + 0.5, y - 19.5
                if hook:
                    # the ball poking out under his crossed arms, half under the shirt hem
                    football(c, bx + 3, by + 4.5, 7.2, 0.4)
                    c.move_to(bx - 9, by - 3); c.curve_to(bx - 4, by + 3.5, bx + 6, by + 3.5, bx + 11, by - 3)
                    c.line_to(bx + 11, by - 8); c.line_to(bx - 9, by - 8); c.close_path()
                    c.set_source_rgb(*TEAL); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.9); c.stroke()
                c.arc(bx, by, 7.2, 0.3, math.pi - 0.3); c.set_source_rgba(*INKC, 0.55); c.set_line_width(1.0); c.stroke()
            items.append((y, i, thief))
            continue
        if only:
            continue
        miss = (); lt = late; slow = 1.0; kind = None
        if seat == D_MISS1:
            miss = (0,); act = 'hotdog'
        elif seat == D_MISS2:
            miss = (1,); act = 'phone'
        elif seat == D_SLEEPY:
            lt = 0.55; act = 'sleep'; kind = 'sleepy'
        elif seat == D_OLD:
            lt = 0.35; slow = 1.6; f.update(hair=hx('#d9d9d9'), hstyle='bald', glasses=True, jacket=hx('#4a4e69'), kid=False)
        elif seat == D_KID:
            kind = 'kid'; f.update(kid=True, shirt=TEAL); f.pop('jacket', None)
        def fan(c, x=x, y=y, r=r, f=f, sid=sid, act=act, miss=miss, lt=lt, slow=slow, kind=kind, rnd_up=rnd_up):
            if kind == 'kid':
                k = rise(x, r, t, late=lt)
                person(c, x, y - 18, U, f, t, sid=sid, pose='jump' if k > 0.5 else 'stand', act='stretch' if k > 0.3 else 'cheer')
                return
            if hook and abs(x - tx) < 190 and -150 < y - ty <= 1:
                k = 1.0
            else:
                k = rise(x, r, t, late=lt, miss=miss, slow=slow)
            if rnd_up and k < 0.2 and (t * 0.37 + sid * 0.13) % 1.0 < 0.16:
                person(c, x, y, U, f, t, sid=sid, pose='stand', act='cheer')
                return
            if k < 0.2:
                a2 = act
                if kind == 'sleepy' and k < 0.01:
                    a2 = 'sleep'
                person(c, x, y, U, f, t, sid=sid, pose='sit', act=a2)
            elif k < 0.6:
                person(c, x, y, U, f, t, sid=sid, pose='crouch', act='stretch' if not f.get('scarf') else 'scarfup')
            else:
                person(c, x, y, U, f, t, sid=sid, pose='stand', act=('scarfup' if f.get('scarf') else ('stretch' if sid % 3 else 'cheer')))
        items.append((y, i, fan))
    # stewards on the stairs and at the front (always standing; they are not fans)
    if not only:
        def steward(x0, y0, y1, off, sid):
            per = 2 * abs(y1 - y0) / 30.0
            def fn(c):
                q = ((t + off) % per) / per
                up = q < 0.5
                yy = y0 + (y1 - y0) * (q * 2 if up else 2 - q * 2)
                f = dict(skin=SKINS[2], hair=HAIRS[1], hstyle='short', shirt=hx('#ffd60a'), pants=PANTS[1], vest=True, hat='cap', hatc=NAVY_)
                person(c, x0, yy, U, f, t, sid=sid, view='back' if up else 'front', walk=t * 30 / 16.0 + sid)
            items.append((lambda tt, y0=y0, y1=y1, off=off, per=per: y0 + (y1 - y0) * ((((tt + off) % per) / per) * 2 if ((tt + off) % per) / per < 0.5 else 2 - (((tt + off) % per) / per) * 2), 9000 + sid, fn))
        steward(AISLES[0], 1690, 700, 0.0, 9001)
        vend = dict(skin=SKINS[0], hair=HAIRS[3], hstyle='pony', shirt=hx('#e63946'), pants=PANTS[0], hat='cap', hatc=WHITE_)
        def vendor(c):
            per = 2 * 800 / 26.0; q = (t % per) / per; up = q < 0.5
            yy = 1660 - 800 * (q * 2 if up else 2 - q * 2)
            person(c, AISLES[1], yy, U, vend, t, sid=9002, view='back' if up else 'front', walk=t * 26 / 16.0, act='hdtray')
        items.append((lambda tt: 1660 - 800 * (((tt % 61.5) / 61.5) * 2 if (tt % 61.5) / 61.5 < 0.5 else 2 - ((tt % 61.5) / 61.5) * 2), 9002, vendor))
        for k, (px, view, act) in enumerate(((160, 'back', None), (540, 'back', 'point'), (930, 'back', None))):
            f = dict(skin=SKINS[k % len(SKINS)], hair=HAIRS[k], hstyle='short', shirt=hx('#ffd60a'), pants=PANTS[1], vest=True)
            items.append((1850 + k, 9100 + k, lambda c, px=px, f=f, k=k, view=view, act=act: person(c, px, 1850, U, f, t, sid=9100 + k, view=view, act=act)))
        ph = dict(skin=SKINS[3], hair=HAIRS[0], hstyle='bald', shirt=hx('#343a40'), pants=PANTS[0])
        items.append((1835, 9200, lambda c: person(c, 740, 1835, U, ph, t, sid=9200, pose='crouch', act='photo')))
    res = []
    for d, i, fn in items:
        res.append((d(t) if callable(d) else d, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    for _, _, fn in res:
        fn(ctx)
    # the ball, drawn over everyone once it drops out
    if not only and sk != 'thief' and CFG['ball_in_scene']:
        b = ball_at(t)
        if b:
            football(ctx, b[0], b[1], 7.0, b[2])
    scene_stands.count = len(res)
