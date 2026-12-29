"""E13: the Harbour (one-target format). Fixed camera while searching (people at U = 1.01, shown at ZOOM 1.1).
Captain Redbeard sits at a crowded picnic bench pinching chips, half screened by the family in front of him.
A red-bearded fisherman in a flat cap eats chips at the next bench (the fake-out). Squawk sits camouflaged on the
stack of lobster pots by the fishermen's hut, among red and green floats (the rewatch bonus, never ringed)."""
import math, random
import cairocffi as cairo
from overhead import box, PAL, SKINS, HAIRS
from overhead2 import *
from rig import person, smooth
from airport3 import sign
from mall import COLS
from market import crate, awning
import pirate
from pirate import parrot
from crew2 import REDBEARD

CFG = {"tmax": 1e9, "skip": None, "only": None}
U = 1.01
WATER_Y = 588                                  # quay edge
BENCH = [(400, 1120), (720, 1120), (400, 1250), (720, 1250)]    # picnic tables: x0, front y (w 270)
BW_ = 270
RB = (820, 1250 - 36)                          # Redbeard: behind bench 4 (lower right), facing us
FAKE = (500, 1120 - 36)                        # the look-alike: behind bench 1
HUT = (850, 770)                               # fishermen's hut: x0, front y
POTS = (800, 772)                              # lobster-pot stack (front centre)
HIDE = (800, 772 - 3 * 17 - 1)                 # Squawk, perched on top of the pot stack
SAND = (0, 1395, 720, 1585)                    # x0, y0, x1, y1
VAN = (770, 1520)                              # ice-cream van: x0, front y

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def shopper(f, r):
    f = dict(f); f['bagc'] = r.choice(COLS); f['bookc'] = r.choice(COLS); return f

def redbeard_pos(t):
    return RB

def fake_pos(t):
    return FAKE

def squawk_pos(t):
    return HIDE

# ---------------------------------------------------------------- props
def boat(c, x, y, L, hull, deck, t, sd, cabin=True, mast=False, name=None):
    """A moored boat seen from above at a slant: pointed bow to the right, bobbing."""
    y = y + 2.2 * math.sin(t * 1.3 + sd); x = x + 1.2 * math.sin(t * 0.7 + sd)
    hw = 0.18 * L
    out = [(x - L / 2, y - hw), (x + L / 2 - L * 0.22, y - hw), (x + L / 2, y), (x + L / 2 - L * 0.22, y + hw), (x - L / 2, y + hw)]
    side = [(px, py + 9) for px, py in out]
    shape(c, side, tuple(v * 0.7 for v in hull), sd, 0.3, 1.6)
    shape(c, out, hull, sd + 1, 0.3, 1.6)
    inn = [(x - L / 2 + 6, y - hw + 5), (x + L / 2 - L * 0.24, y - hw + 5), (x + L / 2 - 10, y), (x + L / 2 - L * 0.24, y + hw - 5), (x - L / 2 + 6, y + hw - 5)]
    shape(c, inn, deck, sd + 2, 0.3, 1.0)
    for q in range(1, 5):
        xx = x - L / 2 + q * L * 0.15
        c.move_to(xx, y - hw + 6); c.line_to(xx, y + hw - 6)
    c.set_source_rgba(0, 0, 0, 0.12); c.set_line_width(1); c.stroke()
    if cabin:
        box(c, x - L * 0.3, y - hw * 0.55, L * 0.26, hw * 1.0, 22, hx('#f8f9fa'), hx('#dee2e6'), sd + 3, 1.3)
        c.rectangle(x - L * 0.27, y - hw * 0.55 + hw - 20, L * 0.2, 7); c.set_source_rgb(*hx('#8ecae6')); c.fill()
    if mast:
        c.move_to(x + L * 0.05, y); c.line_to(x + L * 0.05, y - 120)
        c.set_source_rgb(*INKC); c.set_line_width(3); c.stroke()
        c.move_to(x + L * 0.05, y - 6); c.line_to(x - L * 0.32, y - 4); c.set_line_width(2.4); c.stroke()
        shape(c, [(x + L * 0.05 - 2, y - 112), (x + L * 0.05 - 2, y - 10), (x - L * 0.28, y - 8)], hx('#f1faee'), sd + 4, 0.3, 1.3)
        c.move_to(x + L * 0.05, y - 120); c.line_to(x + L * 0.05 + 18, y - 116); c.line_to(x + L * 0.05, y - 111)
        c.set_source_rgb(*hx('#e63946')); c.fill()
    if name:
        txt(c, name, x - L * 0.05, y + hw + 4, 8, (1, 1, 1))
    for k in range(3):
        a = 0.25 - 0.07 * k
        c.save(); c.translate(x, y + 9); c.scale(1, 0.32); c.arc(0, 0, L * 0.55 + k * 9 + 3 * math.sin(t * 2 + k), 0, 6.3); c.restore()
        c.set_source_rgba(1, 1, 1, a); c.set_line_width(1.4); c.stroke()

def gull(c, x, y, s, t, sd=0, facing=1, fly=False):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    if fly:
        fl = math.sin(t * 9 + sd)
        c.move_to(-12, -2 - 6 * fl); c.curve_to(-6, -6, -2, -3, 0, 0); c.curve_to(2, -3, 6, -6, 12, -2 - 6 * fl)
        c.set_source_rgb(*INKC); c.set_line_width(3.2); c.stroke_preserve(); c.set_source_rgb(1, 1, 1); c.set_line_width(1.8); c.stroke()
        c.restore(); return
    bob = 0.4 * math.sin(t * 2.4 + sd)
    shape(c, ell_pts(0, -6 + bob * 0.3, 6.5, 4.4, 12), hx('#f8f9fa'), sd, 0.2, 1.2)
    shape(c, [(-5, -8), (4, -8.5), (-8, -4)], hx('#adb5bd'), sd + 1, 0.1, 1.0)
    shape(c, ell_pts(5, -11 + bob, 3.4, 3.2, 10), hx('#ffffff'), sd + 2, 0.2, 1.1)
    shape(c, [(8, -11.5 + bob), (12, -10.5 + bob), (8, -9.5 + bob)], hx('#ffb703'), sd + 3, 0.1, 0.8)
    c.arc(6, -12 + bob, 0.8, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    c.move_to(-1, -2); c.line_to(-1, 1); c.move_to(2, -2); c.line_to(2, 1); c.set_source_rgb(*hx('#ffb703')); c.set_line_width(1); c.stroke()
    c.restore()

def lobster_pot(c, x, y, sd):
    """A lobster pot: footprint centred on x, front edge y, 17 high."""
    shape(c, rect_pts(x - 15, y - 17, 30, 17, 6), hx('#3d5a80'), sd, 0.3, 1.2)
    shape(c, [(x - 15, y - 17), (x + 15, y - 17), (x + 11, y - 23), (x - 11, y - 23)], hx('#577590'), sd + 1, 0.2, 1.0)
    c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(0.7)
    for q in range(1, 6):
        c.move_to(x - 15 + q * 5, y - 17); c.line_to(x - 15 + q * 5, y)
    c.move_to(x - 15, y - 8.5); c.line_to(x + 15, y - 8.5); c.stroke()

def float_(c, x, y, r, col, sd):
    shape(c, ell_pts(x, y, r, r * 0.92, 12), hx(col), sd, 0.2, 1.1)
    c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.45); c.fill()

def chips(c, x, y, sd):
    """A paper tray of chips on a table."""
    r = random.Random(sd)
    shape(c, rect_pts(x - 7, y - 4, 14, 8, 5), hx('#f8f9fa'), sd, 0.2, 0.8)
    for q in range(6):
        c.save(); c.translate(x - 5 + q * 2 + r.uniform(-0.5, 0.5), y - 2); c.rotate(r.uniform(-0.6, 0.6))
        c.rectangle(-0.9, -3, 1.8, 6); c.set_source_rgb(*hx('#ffd166')); c.fill(); c.restore()

def deckchair(c, x, y, cols, sd):
    shape(c, [(x - 14, y), (x + 14, y), (x + 12, y - 30), (x - 12, y - 30)], hx('#b08968'), sd, 0.2, 1.3)
    n = 4
    for q in range(n):
        x0 = x - 11 + q * 22 / n
        c.rectangle(x0, y - 28, 22 / n, 26); c.set_source_rgb(*hx(cols[q % 2])); c.fill()
    c.rectangle(x - 11, y - 28, 22, 26); c.set_source_rgb(*INKC); c.set_line_width(1); c.stroke()

def windbreak(c, x0, y, w, sd):
    cols = ('#e63946', '#f1faee', '#457b9d', '#f1faee')
    n = int(w / 18)
    for q in range(n):
        c.rectangle(x0 + q * 18, y - 30, 18, 30); c.set_source_rgb(*hx(cols[q % 4])); c.fill()
    for q in range(n + 1):
        c.rectangle(x0 + q * 18 - 1, y - 34, 2, 34); c.set_source_rgb(*hx('#7f5539')); c.fill()
    c.rectangle(x0, y - 30, n * 18, 30); c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()

def sandcastle(c, x, y, s, sd):
    c.save(); c.translate(x, y); c.scale(s, s)
    shape(c, rect_pts(-12, -12, 24, 12, 5), hx('#e9c46a'), sd, 0.3, 1.1)
    for dx in (-9, 9):
        shape(c, rect_pts(dx - 4, -20, 8, 9, 4), hx('#e9c46a'), sd + 1, 0.2, 1.0)
    c.move_to(0, -12); c.line_to(0, -26); c.set_source_rgb(*INKC); c.set_line_width(0.9); c.stroke()
    c.move_to(0, -26); c.line_to(7, -23); c.line_to(0, -20); c.set_source_rgb(*hx('#e63946')); c.fill()
    c.restore()

def lamp(c, x, y, sd):
    shadow_ell(c, x + 3, y + 2, 12, 4)
    c.rectangle(x - 2.5, y - 110, 5, 110); c.set_source_rgb(*hx('#1d3557')); c.fill()
    c.rectangle(x - 6, y - 8, 12, 8); c.fill()
    c.arc(x, y - 114, 7, 0, 6.3); c.set_source_rgb(*hx('#fff3b0')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.2); c.stroke()

def bunting(c, x0, x1, y0, sag, t, sd):
    r = random.Random(sd); cols = ['#e63946', '#ffd166', '#06d6a0', '#118ab2', '#f1faee', '#ef476f']
    n = int((x1 - x0) / 22)
    pts = []
    for q in range(n + 1):
        k = q / n; pts.append((x0 + (x1 - x0) * k, y0 + sag * 4 * k * (1 - k) + 1.5 * math.sin(t * 2 + q)))
    c.move_to(*pts[0])
    for p in pts[1:]:
        c.line_to(*p)
    c.set_source_rgb(*INKC); c.set_line_width(1.1); c.stroke()
    for q in range(n):
        (ax, ay), (bx, by) = pts[q], pts[q + 1]
        c.move_to(ax + 2, ay); c.line_to(bx - 2, by); c.line_to((ax + bx) / 2, (ay + by) / 2 + 13)
        c.close_path(); c.set_source_rgb(*hx(cols[q % len(cols)])); c.fill()

def van(c, x0, y, t, sd):
    """Ice-cream van seen from the side-top: body, serving hatch, cone on the roof."""
    box(c, x0, y - 50, 250, 50, 78, hx('#f8f9fa'), hx('#fdf0f5'), sd, 1.6)
    c.rectangle(x0, y - 22, 250, 9); c.set_source_rgb(*hx('#ff70a6')); c.fill()
    c.rectangle(x0 + 70, y - 70, 110, 36); c.set_source_rgb(*hx('#22223b')); c.fill()
    c.rectangle(x0 + 70, y - 72, 110, 6); c.set_source_rgb(*hx('#ff70a6')); c.fill()
    for wx in (x0 + 40, x0 + 210):
        c.arc(wx, y + 2, 12, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        c.arc(wx, y + 2, 5, 0, 6.3); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    sign(c, x0 + 60, y - 112, 130, 20, "ICE CREAM", hx('#ff70a6'), sd=sd + 1, size=10, posts=False)
    cx, cy = x0 + 220, y - 128
    shape(c, [(cx - 8, cy), (cx + 8, cy), (cx, cy + 20)], hx('#e9c46a'), sd + 2, 0.2, 1.1)
    shape(c, ell_pts(cx, cy - 4, 10, 8, 10), hx('#ffc8dd'), sd + 3, 0.2, 1.1)

def kiosk(c, x0, y, t, sd):
    box(c, x0, y - 46, 280, 46, 92, hx('#e9ecef'), hx('#f8f9fa'), sd, 1.6)
    c.rectangle(x0 + 20, y - 74, 240, 40); c.set_source_rgb(*hx('#343a40')); c.fill()
    c.rectangle(x0 + 16, y - 36, 248, 8); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    awning(c, x0 - 6, 292, y - 102, y - 84, '#1d4ed8', '#f8f9fa', sd + 1)
    sign(c, x0 + 50, y - 150, 180, 26, "FISH & CHIPS", hx('#1d3557'), sd=sd + 2, size=13, posts=False)
    for q in range(3):
        g = cairo.LinearGradient(0, y - 160, 0, y - 230)
        g.add_color_stop_rgba(0, 1, 1, 1, 0.35); g.add_color_stop_rgba(1, 1, 1, 1, 0)
        xx = x0 + 240 + 6 * math.sin(t * 1.5 + q)
        c.arc(xx + q * 5, y - 160 - ((t * 30 + q * 25) % 70), 9 + q * 2, 0, 6.3); c.set_source(g); c.fill()

def hut(c, x0, y, t, sd):
    box(c, x0, y - 54, 190, 54, 112, hx('#6c757d'), hx('#2a6f97'), sd, 1.6)
    for q in range(1, 9):
        c.move_to(x0 + q * 21, y - 112 + 4); c.line_to(x0 + q * 21, y - 2)
    c.set_source_rgba(0, 0, 0, 0.18); c.set_line_width(1.2); c.stroke()
    c.rectangle(x0 + 70, y - 70, 44, 68); c.set_source_rgb(*hx('#1d3557')); c.fill()
    sign(c, x0 + 30, y - 106, 130, 18, "HARBOUR MASTER", hx('#f1faee'), fg=hx('#1d3557'), sd=sd + 1, size=8, posts=False)
    # red and green floats hanging along the front (the camouflage for Squawk)
    cols = ['#e63946', '#2d9b4e', '#e63946', '#ffd166', '#2d9b4e', '#e63946']
    for q, col in enumerate(cols):
        fx = x0 + 14 + q * 33 + (12 if q > 1 else 0)
        if 66 < fx - x0 < 120:
            continue
        c.move_to(fx, y - 84); c.line_to(fx, y - 70); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
        float_(c, fx, y - 62, 8, col, sd + 10 + q)

_BASE = {}
def base_surface():
    if 'g' in _BASE:
        return _BASE['g']
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#d8d2c4')); c.fill()
    g = cairo.LinearGradient(0, 300, 0, WATER_Y)
    g.add_color_stop_rgb(0, *hx('#0a6c80')); g.add_color_stop_rgb(1, *hx('#1597a8'))
    c.rectangle(0, 0, W, WATER_Y); c.set_source(g); c.fill()
    # quay wall and edge stones
    c.rectangle(0, WATER_Y - 10, W, 10); c.set_source_rgb(*hx('#5c677d')); c.fill()
    for x in range(0, W, 46):
        shape(c, rect_pts(x + 1, WATER_Y, 44, 18, 8), hx('#adb5bd'), 7000 + x, 0.3, 1.2)
    # quayside paving
    r = random.Random(3)
    for row, y in enumerate(range(WATER_Y + 18, 1395, 30)):
        off = (row % 2) * 30
        for x in range(-60 + off, W, 60):
            v = r.uniform(-0.035, 0.035)
            c.rectangle(x + 1.2, y + 1.2, 57.6, 27.6); c.set_source_rgb(0.86 + v, 0.83 + v, 0.77 + v); c.fill()
    # the promenade (smoother band) for the main flow
    c.rectangle(0, 800, W, 180); c.set_source_rgba(*hx('#efe6d2'), 0.75); c.fill()
    c.rectangle(0, 800, W, 4); c.rectangle(0, 976, W, 4); c.set_source_rgba(*hx('#9a8c73'), 0.6); c.fill()
    # sand
    x0, y0, x1, y1 = SAND
    c.rectangle(x0, y0, x1 - x0, y1 - y0); c.set_source_rgb(*hx('#f2d6a2')); c.fill()
    for q in range(500):
        c.rectangle(r.uniform(x0, x1), r.uniform(y0, y1), 1.6, 1.6); c.set_source_rgba(0.6, 0.45, 0.25, 0.35); c.fill()
    c.rectangle(x1, y0, 6, y1 - y0); c.rectangle(x0, y0 - 3, x1 - x0, 6); c.rectangle(x0, y1 - 3, x1 - x0, 6)
    c.set_source_rgb(*hx('#9a8c73')); c.fill()
    # lower promenade
    c.rectangle(0, 1585, W, H - 1585); c.set_source_rgb(*hx('#cfc6b4')); c.fill()
    for y in range(1600, 1920, 28):
        c.rectangle(0, y, W, 1.4); c.set_source_rgba(0, 0, 0, 0.12); c.fill()
    s.flush(); _BASE['g'] = s
    return s

def water_fx(c, t):
    r = random.Random(41)
    for q in range(46):
        x = (r.uniform(0, W) + t * r.uniform(4, 12)) % (W + 40) - 20
        y = r.uniform(340, WATER_Y - 20)
        a = 0.18 + 0.15 * math.sin(t * 2 + q)
        c.move_to(x - 10, y); c.curve_to(x - 4, y - 3, x + 4, y - 3, x + 10, y)
        c.set_source_rgba(1, 1, 1, a); c.set_line_width(1.6); c.stroke()

# ---------------------------------------------------------------- scene
def scene_harbour(ctx, t=0.0, seed=113):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    P = lambda **k: shopper(rand_person(rng, **k), rng)
    items = []
    def add(y, fn):
        items.append((y, len(items), fn))
    pid = [0]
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

    def ground(c):
        c.set_source_surface(base_surface(), 0, 0); c.paint()
        water_fx(c, t)
    add(-10, ground)

    # =============== WATER: moored boats ===============
    boats = [(150, 430, 210, '#e63946', '#f4e1c1', True, False, 'MARY ROSE'), (470, 400, 170, '#1d3557', '#e9d8a6', False, True, None),
             (800, 440, 230, '#2a9d8f', '#f4e1c1', True, False, 'SEA PIE'), (330, 530, 180, '#ffd166', '#f4e1c1', True, False, None),
             (690, 535, 150, '#f8f9fa', '#e9d8a6', False, True, None), (980, 535, 130, '#ef476f', '#f4e1c1', False, False, None)]
    for k, (bx, by, L, hc, dc, cab, mast, nm) in enumerate(boats):
        add(by - 30, lambda c, bx=bx, by=by, L=L, hc=hc, dc=dc, cab=cab, mast=mast, nm=nm, k=k:
            boat(c, bx, by, L, hx(hc), hx(dc), t, 7100 + k * 9, cab, mast, nm))
    fisher = lambda **k: dict(P(kid=False, **k), hat='bucket', hatc=hx('#ffd60a'), coat=True, shirt=hx('#ffd60a'))
    for k, (bx, by, L, *_rest) in enumerate(boats[:4]):
        f = fisher() if k % 2 == 0 else P(kid=False)
        if k == 2:
            f = dict(P(kid=False), coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#b5501c'), hat='beanie', hatc=hx('#1b1b1f'))
        pid[0] += 1; s_ = pid[0]; at = routine(s_, ['net', 'carry', 'point', None, 'net'])
        add(by - 1, lambda c, bx=bx, by=by, L=L, f=f, s_=s_, at=at, k=k:
            person(c, bx + L * 0.18 + 2.2 * math.sin(t * 0.7 + 7100 + k * 9) * 0, by + 6 + 2.2 * math.sin(t * 1.3 + 7100 + k * 9), U, f, t, sid=s_, act=at(t), view='front'))
    # bollards with gulls, ropes to the boats
    def quay_edge(c):
        for k, (bx, by, L, *_r) in enumerate(boats):
            qx = bx - L * 0.3
            c.move_to(qx, WATER_Y + 2); c.curve_to(qx, WATER_Y - 30, bx - L * 0.4, by + 20, bx - L * 0.4, by + 4)
            c.set_source_rgb(*hx('#b08968')); c.set_line_width(1.6); c.stroke()
        for q, bx in enumerate((60, 260, 430, 610, 760, 930)):
            shape(c, rect_pts(bx - 7, WATER_Y - 4, 14, 12, 5), hx('#2b2d42'), 7300 + q, 0.2, 1.1)
            if q in (1, 3, 5):
                gull(c, bx, WATER_Y - 4, U * 1.15, t, sd=q, facing=(1 if q % 2 else -1))
    add(WATER_Y + 1, quay_edge)
    def gulls_fly(c):
        for q in range(3):
            gx = (200 + q * 340 + t * (26 + q * 6)) % 1180 - 50
            gull(c, gx, 360 + q * 40 + 12 * math.sin(t + q), U * 1.3, t, sd=q * 3, fly=True)
    add(2900, gulls_fly)

    # =============== QUAYSIDE: hut, pots, net menders, fish crates ===============
    add(HUT[1], lambda c: hut(c, HUT[0], HUT[1], t, 7400))
    def pots(c):
        px, py = POTS
        for row in range(3):
            n = 3 - row
            for q in range(n):
                lobster_pot(c, px - (n - 1) * 15 + q * 30, py - row * 17, 7410 + row * 5 + q)
        # floats piled beside the pots: the same red and green as Squawk
        for q, (dx, dy, col) in enumerate(((-52, -4, '#e63946'), (-40, -14, '#2d9b4e'), (-58, -20, '#e63946'), (48, -6, '#2d9b4e'), (40, -22, '#e63946'),
                                          (14, -60, '#2d9b4e'), (-14, -60, '#e63946'))):
            float_(c, px + dx, py + dy, 7.5, col, 7430 + q)
    add(POTS[1], pots)
    def squawk(c):
        parrot(c, HIDE[0], HIDE[1], U * 1.2, t, facing=-1, sd=3)
    add(POTS[1] + 0.3, squawk)
    for k, (x, col) in enumerate(((120, '#9ad1d4'), (175, '#ffd166'), (560, '#9ad1d4'), (620, '#f4a261'))):
        def fishcrate(c, x=x, col=col, k=k):
            crate(c, x, 690, 46, 22, 18, 7500 + k, fill=col); crate(c, x, 690, 46, 22, 18, 7500 + k, front_only=True)
        add(690, fishcrate)
    def board(c):
        sign(c, 300, 640, 150, 30, "TODAY'S CATCH", hx('#264653'), sd=7520, size=11, posts=True)
    add(672, board)
    # net menders sitting on the quay, a net spread between them
    def net(c):
        c.save(); c.translate(330, 722)
        c.set_source_rgba(*hx('#2a9d8f'), 0.8); c.set_line_width(0.8)
        for q in range(-8, 9):
            c.move_to(q * 9, -8); c.line_to(q * 9 + 12, 10)
            c.move_to(q * 9, -8); c.line_to(q * 9 - 12, 10)
        c.stroke(); c.restore()
    add(722, net)
    for k, x in enumerate((250, 410)):
        f = fisher() if k == 0 else dict(P(kid=False), coat=True, shirt=hx('#ae2012'), stache=True, hat='flat', hatc=hx('#343a40'))
        pid[0] += 1; s_ = pid[0]
        add(716, lambda c, x=x, f=f, s_=s_: person(c, x, 716, U, f, t, sid=s_, pose='sit', act='net', view='front'))
    for k, (x, y) in enumerate(((80, 650), (140, 730), (210, 655), (480, 660), (520, 735), (600, 640), (680, 700), (720, 650), (1030, 700), (1000, 640),
                               (60, 760), (460, 770), (650, 772), (720, 760))):
        f = P(kid=(k in (3, 9)))
        if k == 1:
            f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#9c3b12'), hat='beanie', hatc=hx('#14213d'), big=True, kid=False)
        if k == 5:
            f = fisher()
        if k == 8:
            f = dict(f, kid=True, hat='captain', hatc=hx('#1d3557'), slip=0.3, shirt=hx('#e63946'))
        stander(x, y, f, ['photo', 'point', None, 'phone', 'carry', 'icecream'], view=('front' if k % 2 else 'back'))

    # =============== PROMENADE: lamps, bunting, two-way flow ===============
    for q, lx in enumerate((40, 540, 1040)):
        add(796, lambda c, lx=lx, q=q: lamp(c, lx, 796, 7600 + q))
    def bunt(c):
        bunting(c, 40, 540, 640, 30, t, 7610); bunting(c, 540, 1040, 640, 30, t, 7611)
    add(797, bunt)
    for i in range(66):
        f = P(kid=(i % 6 == 2))
        if i in (11, 40):
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='top', hatc=hx('#1b1b1f'), kid=False)
        if i in (23,):
            f = dict(f, coat=True, shirt=hx('#b23a48'), beard=True, hair=hx('#c1440e'), hat='flat', hatc=hx('#1b1b1f'), kid=False, big=True)
        if i in (31, 52):
            f = dict(f, kid=True, hat='captain', hatc=hx('#16161c'), slip=0.4)
        right = i % 2 == 0
        y = 812 + (i * 23) % 156
        flow(-60 if right else W + 60, W + 60 if right else -60, y, rng.uniform(14, 26), rng.uniform(0, 80), f,
             act=rng.choice([None, None, 'icecream', 'bag', 'phone', 'coffee', 'balloons', 'photo']))

    # =============== FISH & CHIPS kiosk + queue (left) ===============
    add(1050, lambda c: kiosk(c, 50, 1050, t, 7700))
    srv = dict(P(kid=False), shirt=hx('#f8f9fa'), hat='cap', hatc=hx('#1d4ed8'))
    add(1020, lambda c: person(c, 190, 1020, U, srv, t, sid=7701, act=('serve' if (t % 4) < 2 else 'tray'), view='front'))
    for k in range(8):
        x = 90 + k * 34 + (k % 2) * 6
        y = 1078 + (k % 3) * 9
        f = P(kid=(k in (2, 6)))
        if k == 4:
            f = dict(f, kid=True, hat='captain', hatc=hx('#16161c'), slip=0.5, stripes=(hx('#f8f9fa'), hx('#e63946')), shirt=hx('#e63946'))
        if k == 1:
            f = dict(f, coat=True, shirt=hx('#c1121f'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        stander(x, y, f, ['phone', None, 'point', 'bag', None], view='back')
    for k, (x, y) in enumerate(((40, 1170), (110, 1200), (190, 1160), (270, 1210), (340, 1180), (60, 1300), (150, 1280), (240, 1320), (330, 1300), (60, 1360), (300, 1370))):
        f = P(kid=(k in (2, 7)))
        if k == 4:
            f = dict(f, coat=True, shirt=hx('#9d0208'), beard=True, hair=hx('#c1440e'), hat='bucket', hatc=hx('#1b1b1f'), kid=False)
        stander(x, y, f, ['eat', 'hotdog', 'eat', 'phone', None, 'drink'], view=('front' if k % 2 else 'back'))

    # =============== PICNIC BENCHES (middle / right): people eating chips ===============
    def table(c, x0, y, sd):
        box(c, x0, y - 34, BW_, 34, 16, hx('#a47148'), hx('#7f5539'), sd, 1.4)
        r = random.Random(sd)
        for q in range(5):
            chips(c, x0 + 25 + q * 52 + r.uniform(-6, 6), y - 40 + r.uniform(-4, 6), sd + q)
        for q in range(2):
            c.rectangle(x0 + 60 + q * 140, y - 52, 7, 12); c.set_source_rgb(*hx(r.choice(['#e63946', '#ffd166', '#2a9d8f']))); c.fill()
    for bi, (x0, ty) in enumerate(BENCH):
        add(ty, lambda c, x0=x0, ty=ty, bi=bi: table(c, x0, ty, 7800 + bi * 11))
        add(ty + 4, lambda c, x0=x0, ty=ty: box(c, x0, ty + 6, BW_, 12, 10, hx('#a47148'), hx('#7f5539'), 7850 + x0, 1.2))
        for k in range(4):
            x = x0 + 30 + k * 70
            if abs(x - RB[0]) < 30 and abs(ty - 36 - RB[1]) < 5:
                continue
            if abs(x - FAKE[0]) < 30 and abs(ty - 36 - FAKE[1]) < 5:
                continue
            f = P(kid=(k == 3 and bi % 2 == 0))
            if bi == 0 and k == 1:
                f = dict(f, coat=True, shirt=hx('#c1121f'), hat='flat', hatc=hx('#1b1b1f'), big=True, kid=False)
            if bi == 3 and k == 2:
                f = dict(f, coat=True, shirt=hx('#ae2012'), beard=True, hair=hx('#c1440e'), hat='top', hatc=hx('#1b1b1f'), big=True, kid=False)
            pid[0] += 1; s = pid[0]; at = routine(s, ['eat', 'eat', 'drink', 'phone', 'eat', 'chat'])
            add(ty - 36, lambda c, x=x, ty=ty, f=f, s=s, at=at: person(c, x, ty - 36, U, f, t, sid=s, pose='sit', act=at(t), view='front'))
        for k in range(4):
            x = x0 + 44 + k * 66
            f2 = P(kid=(k == 1))
            if bi == 3 and k == 1:
                f2 = dict(P(kid=False), big=True, shirt=hx('#264653'), hat='bucket', hatc=hx('#e9c46a'))   # screens Redbeard a little
            pid[0] += 1; s2 = pid[0]; at2 = routine(s2, ['eat', 'chat', 'eat', 'drink'])
            add(ty + 14, lambda c, x=x, ty=ty, f2=f2, s2=s2, at2=at2: person(c, x, ty + 14, U, f2, t, sid=s2, pose='sit', act=at2(t), view='back'))
    fk = dict(P(kid=False), skin=SKINS[0], coat=True, shirt=hx('#c1121f'), hair=hx('#c1440e'), bigbeard=True, tufts=True, brows=True,
              hat='flat', hatc=hx('#17171c'), big=True, buttons=True, pants=hx('#2b2d42'))
    def fake(c):
        person(c, FAKE[0], FAKE[1], U, fk, t, sid=9950, pose='sit', view='front', act=('eat' if (t % 5) < 3.5 else 'drink'))
    items.append((lambda tt: FAKE[1], len(items), fake))
    def redbeard(c):
        u = t % 6.0
        act = 'eat' if u < 4.2 else None
        person(c, RB[0], RB[1], U, REDBEARD, t, sid=9970, pose='sit', view='front', act=act)
    items.append((lambda tt: RB[1], len(items), redbeard))
    # a dad standing at the end of Redbeard's table with a tray of chips, half in front of him
    dad = dict(P(kid=False), big=True, shirt=hx('#e76f51'), hat='cap', hatc=hx('#1b1b1f'), backpack=hx('#2a9d8f'))
    add(1268, lambda c: person(c, RB[0] + 26, 1268, U, dad, t, sid=8200, act=('tray' if (t % 5) < 3 else 'point'), view='back'))
    # walkers between the benches
    for i in range(14):
        f = P(kid=(i % 4 == 1))
        y = (1150, 1185, 1290)[i % 3] + rng.uniform(-5, 5)
        walker(rng.uniform(380, 600), rng.uniform(800, 1100), y, rng.uniform(16, 26), rng.uniform(0, 60), f, U,
               act=rng.choice([None, 'eat', 'tray', 'icecream']), pause=rng.uniform(0.5, 2.5), pact='eat')

    # =============== SAND: deckchairs, windbreaks, kids digging ===============
    add(1430, lambda c: windbreak(c, 30, 1430, 160, 7900))
    add(1520, lambda c: windbreak(c, 470, 1520, 126, 7901))
    for k, (x, y, cols) in enumerate(((240, 1450, ('#e63946', '#f1faee')), (300, 1452, ('#118ab2', '#f1faee')), (560, 1440, ('#06d6a0', '#f1faee')),
                                      (110, 1560, ('#ffd166', '#ef476f')), (380, 1565, ('#e63946', '#f1faee')))):
        add(y - 1, lambda c, x=x, y=y, cols=cols, k=k: deckchair(c, x, y, cols, 7910 + k))
        f = P(kid=False)
        if k == 2:
            f = dict(f, coat=False, shirt=hx('#c1121f'), beard=True, hair=hx('#c1440e'), hat='bucket', hatc=hx('#e63946'))
        pid[0] += 1; s = pid[0]; at = routine(s, ['paper', 'icecream', 'sleep', 'phone', 'drink'])
        add(y, lambda c, x=x, y=y, f=f, s=s, at=at: person(c, x, y - 4, U, f, t, sid=s, pose='sit', act=at(t), view='front'))
    for k, (x, y) in enumerate(((180, 1500), (420, 1470), (640, 1500), (90, 1460), (520, 1570), (300, 1520))):
        add(y + 2, lambda c, x=x, y=y, k=k: sandcastle(c, x + 18, y + 4, 1.0 + 0.2 * (k % 2), 7930 + k))
        f = P(kid=True)
        if k == 3:
            f = dict(f, kid=True, hat='captain', hatc=hx('#16161c'), slip=0.6, shirt=hx('#f8f9fa'))
        stander(x, y, f, ['dig', 'dig', 'bucket', 'cheer', 'dig'], view=('front' if k % 2 else 'back'))
    for k, (x, y) in enumerate(((40, 1520), (660, 1420), (200, 1410), (460, 1410), (600, 1560), (250, 1575))):
        stander(x, y, P(kid=(k == 1)), ['photo', 'icecream', 'point', None, 'catch'], view=('front' if k % 2 else 'back'))
    def dog_(c):
        import overhead
        x = 330 + 120 * math.sin(t * 0.5)
        overhead.dog(c, x, 1486, U * 0.9, dict(coat=hx('#c68b59'), ear=(0.45, 0.28, 0.16)), t, facing=(1 if math.cos(t * 0.5) > 0 else -1), sid=7950, walk=t * 3)
    add(1486, dog_)

    # =============== ICE-CREAM VAN + queue (right) ===============
    add(VAN[1], lambda c: van(c, VAN[0], VAN[1], t, 8000))
    add(VAN[1] - 50, lambda c: person(c, VAN[0] + 125, VAN[1] - 52, U, dict(P(kid=False), shirt=hx('#ff70a6'), hat='cap', hatc=hx('#f8f9fa')), t,
                                      sid=8001, act=('serve' if (t % 3) < 1.5 else 'icecream'), view='front'))
    for k in range(7):
        x = VAN[0] + 30 + k * 34
        f = P(kid=(k in (1, 4)))
        stander(x, VAN[1] + 30 + (k % 2) * 8, f, ['phone', None, 'point', 'icecream'], view='back')
    for k, (x, y) in enumerate(((760, 1350), (840, 1380), (930, 1340), (1010, 1390), (790, 1420), (990, 1440), (880, 1330))):
        stander(x, y, P(kid=(k == 3)), ['icecream', 'phone', None, 'photo', 'chat'], view=('front' if k % 2 else 'back'))

    # =============== LOWER PROMENADE ===============
    for q, lx in enumerate((300, 760)):
        add(1600, lambda c, lx=lx, q=q: lamp(c, lx, 1600, 8100 + q))
    for i in range(52):
        f = P(kid=(i % 5 == 1))
        if i == 17:
            f = dict(f, coat=True, shirt=hx('#c1121f'), beard=True, hair=hx('#a33b1b'), hat='beanie', hatc=hx('#1b1b1f'), kid=False)
        walker(rng.uniform(-60, 400), rng.uniform(600, 1140), rng.uniform(1610, 1860), rng.uniform(18, 32), rng.uniform(0, 80), f, U,
               act=rng.choice([None, 'icecream', 'bag', 'bags2', 'phone', 'balloons', 'eat']), pause=rng.uniform(0, 2.0))
    busk = dict(P(kid=False), shirt=hx('#6a4c93'), hat='flat', hatc=hx('#3a3a3a'))
    add(1700, lambda c: person(c, 520, 1700, U, busk, t, sid=8150, act='wave' if (t % 3) < 1.5 else 'clap', view='front'))
    for k, (x, y) in enumerate(((470, 1730), (560, 1735), (500, 1760), (590, 1712))):
        stander(x, y, P(kid=(k == 2)), ['clap', 'cheer', 'photo', None], view='back')

    res = []
    for d, i, fn in items:
        dd = d(t) if callable(d) else d
        res.append((dd, i, fn))
    res.sort(key=lambda a: (a[0], a[1]))
    SUS = {'redbeard': redbeard, 'fake': fake, 'squawk': squawk}
    sk, only = CFG.get('skip'), CFG.get('only')
    for _, _, fn in res:
        if sk and fn is SUS[sk]:
            continue
        if only and not (fn is ground or fn is SUS[only]):
            continue
        fn(ctx)
    scene_harbour.count = pid[0]
