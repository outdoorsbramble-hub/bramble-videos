"""Spot the Suspects: hand-inked high-angle style (test)."""
import math, random
import cairocffi as cairo

W, H = 1080, 1920
INKC = (0.15, 0.11, 0.11)

def hx(s):
    s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))

def nz(seed, i, f):
    v = math.sin(seed * 12.9898 + i * 78.233 + f * 37.719) * 43758.5453
    return (v - math.floor(v)) * 2 - 1

BOIL = {'f': 0}
STY = {'lwk': 1.0, 'ampk': 1.0}

def wob_path(ctx, pts, seed, amp=0.9, closed=True):
    f = BOIL['f']
    for i, (x, y) in enumerate(pts):
        jx, jy = x + nz(seed, i, f) * amp * STY['ampk'], y + nz(seed + 7.1, i, f) * amp * STY['ampk']
        if i == 0:
            ctx.move_to(jx, jy)
        else:
            ctx.line_to(jx, jy)
    if closed:
        ctx.close_path()

def ell_pts(cx, cy, rx, ry, n=None, a0=0, a1=2 * math.pi):
    n = n or max(8, int((rx + ry) * 0.9))
    return [(cx + rx * math.cos(a0 + (a1 - a0) * k / n), cy + ry * math.sin(a0 + (a1 - a0) * k / n)) for k in range(n + (0 if a1 - a0 >= 6.28 else 1))]

def rect_pts(x, y, w, h, step=9):
    pts = []
    for (ax, ay, bx, by) in ((x, y, x + w, y), (x + w, y, x + w, y + h), (x + w, y + h, x, y + h), (x, y + h, x, y)):
        n = max(1, int(math.hypot(bx - ax, by - ay) / step))
        for k in range(n):
            pts.append((ax + (bx - ax) * k / n, ay + (by - ay) * k / n))
    return pts

def poly_pts(pts, step=9):
    out = []
    for i in range(len(pts)):
        ax, ay = pts[i]; bx, by = pts[(i + 1) % len(pts)]
        n = max(1, int(math.hypot(bx - ax, by - ay) / step))
        for k in range(n):
            out.append((ax + (bx - ax) * k / n, ay + (by - ay) * k / n))
    return out

def ink(ctx, col, lw=2.2, seed=0.0):
    ctx.set_source_rgb(*col); ctx.fill_preserve()
    ctx.set_source_rgb(*INKC); ctx.set_line_width(lw * STY['lwk']); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke()

def shape(ctx, pts, col, seed, amp=0.8, lw=2.2):
    wob_path(ctx, pts, seed, amp); ink(ctx, col, lw)

def hatch_clip(ctx, path_fn, spacing=6, ang=0.8, alpha=0.45, lw=1.3):
    ctx.save(); path_fn(); ctx.clip()
    x0, y0, x1, y1 = ctx.clip_extents()
    ctx.set_source_rgba(*INKC, alpha); ctx.set_line_width(lw)
    L = (x1 - x0) + (y1 - y0)
    k = -L
    while k < L:
        ctx.move_to(x0 + k, y0); ctx.line_to(x0 + k + (y1 - y0) / math.tan(ang), y1); k += spacing
    ctx.stroke(); ctx.restore()

def shadow_ell(ctx, x, y, rx, ry):
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore()
    ctx.set_source_rgba(0.12, 0.1, 0.14, 0.22); ctx.fill()

# ---------------- palette (ours: bright modern) ----------------
PAL = dict(floor1=hx('#e9e4d8'), floor2=hx('#dcd6c8'), wall=hx('#f3efe6'), glass=hx('#a9d6e5'), tarmac=hx('#8d949b'),
           teal=hx('#2a9d8f'), coral=hx('#e76f51'), mustard=hx('#e9c46a'), navy=hx('#264653'), cream=hx('#fff8e7'),
           red=hx('#d62828'), seat=hx('#3d5a80'), wood=hx('#b08968'), metal=hx('#adb5bd'), black=hx('#2b2d42'))
SKINS = [hx(c) for c in ('#f6d2b4', '#e3a87e', '#c58c5c', '#8d5a3b', '#f2c6a0', '#6f4630')]
HAIRS = [hx(c) for c in ('#2b1d14', '#5a3825', '#d4a73a', '#1a1a1a', '#a33b1b', '#9e9e9e')]
CLOTH = [hx(c) for c in ('#2a9d8f', '#e76f51', '#e9c46a', '#264653', '#f4a261', '#8ab17d', '#577590', '#f28482',
                         '#b5838d', '#f6f4ee', '#6d6875', '#43aa8b', '#f9844a', '#90be6d', '#277da1', '#c1121f')]
HATS = ['none'] * 6 + ['beanie', 'cap', 'bucket', 'top', 'flat']

# ---------------- people from above ----------------
def person(ctx, x, y, u, f, t=0.0, walk=0.0, sid=0):
    """Feet at (x,y). u = scale (1 => ~64px tall)."""
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u)
    sd = sid * 3.1
    shadow_ell(ctx, 5, 1, 16, 5)
    step = math.sin(walk) * 3 if walk else 0
    kid = f.get('kid'); big = f.get('big')
    if kid:
        ctx.scale(0.72, 0.72)
    bw = 15 if big else 12
    pants = f['pants']
    for k, (lx, dl) in enumerate(((-5, step), (5, -step))):
        shape(ctx, rect_pts(lx - 3.5, -15 + dl * 0.5, 7, 14 + dl * 0.3, 5), pants, sd + k, 0.4, 1.8)
        shape(ctx, ell_pts(lx, -1 + dl * 0.4, 4.5, 2.6, 8), INKC, sd + 4 + k, 0.2, 1)
    # sack / bag behind
    if f.get('sack'):
        shape(ctx, ell_pts(-bw - 8, -30, 10, 13, 12), hx('#b08954'), sd + 9, 0.6, 2)
        ctx.set_source_rgb(*INKC); ctx.select_font_face("Archivo Black"); ctx.set_font_size(11)
        ctx.move_to(-bw - 12, -26); ctx.show_text("$")
    # torso (coat to knees if coat)
    top, bot = -46, (-8 if f.get('coat') else -13)
    pts = poly_pts([(-bw + 1, top), (bw - 1, top), (bw + 1, bot), (-bw - 1, bot)], 6)
    wob_path(ctx, pts, sd + 11, 0.5)
    st = f.get('stripes')
    if st:
        ctx.save(); ctx.clip_preserve(); ctx.set_source_rgb(*st[0]); ctx.fill_preserve(); ctx.new_path()
        ctx.set_source_rgb(*st[1])
        yy = top + 3
        while yy < bot:
            ctx.rectangle(-bw - 3, yy, 2 * bw + 6, 3.2); yy += 6.4
        ctx.fill(); ctx.restore()
        wob_path(ctx, pts, sd + 11, 0.5); ctx.set_source_rgb(*INKC); ctx.set_line_width(2); ctx.stroke()
    else:
        ink(ctx, f['shirt'], 2)
        if f.get('coat'):
            ctx.move_to(0, top + 4); ctx.line_to(0, bot); ctx.set_source_rgba(*INKC, 0.6); ctx.set_line_width(1.2); ctx.stroke()
            ctx.rectangle(-bw, -22, 2 * bw, 3); ctx.set_source_rgba(*INKC, 0.35); ctx.fill()
    if f.get('pearls'):
        for i in range(5):
            ctx.arc(-6 + i * 3, top + 3 + abs(i - 2) * 1.2, 1.4, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    # arms
    sw = math.sin(walk) * 4 if walk else 0
    act = f.get('act')
    for k, side in enumerate((-1, 1)):
        hxp, hyp = side * (bw + 2) + (sw * side if not act else 0), -24 + (sw * side if not act else 0) * 0.4
        if act == 'phone' and side == 1:
            hxp, hyp = 8, -50
        if act == 'wave' and side == 1:
            hxp, hyp = bw + 8, -66 + math.sin(t * 9) * 3
        if act == 'selfie' and side == 1:
            hxp, hyp = bw + 10, -70
        ctx.move_to(side * (bw - 1), top + 3); ctx.line_to(hxp, hyp)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_source_rgb(*INKC); ctx.set_line_width(7.5); ctx.stroke_preserve()
        ctx.set_source_rgb(*f['shirt'] if not st else st[1]); ctx.set_line_width(4.5); ctx.stroke()
        ctx.arc(hxp, hyp, 2.6, 0, 6.3); ink(ctx, f['skin'], 1.2)
        if act in ('phone', 'selfie') and side == 1:
            ctx.rectangle(hxp - 2.5, hyp - 7, 5, 8); ink(ctx, hx('#222222'), 1)
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    # head (seen from above-front): hair/hat dominates, small face
    hy = -56
    hair = f['hair']
    style = f.get('hstyle', 'short')
    if style == 'long':
        shape(ctx, ell_pts(0, hy + 6, 12, 14, 14), hair, sd + 21, 0.5, 2)
    if style == 'bob':
        shape(ctx, rect_pts(-12.5, hy - 6, 25, 18, 5), hair, sd + 22, 0.5, 2)
    shape(ctx, ell_pts(0, hy, 10.5, 10.5, 14), f['skin'], sd + 23, 0.35, 2)
    hat = f.get('hat', 'none')
    if hat == 'none' and style != 'bald':
        pts = ell_pts(0, hy - 2, 10.8, 9.5, 12, math.pi * 0.95, math.pi * 2.05)
        shape(ctx, pts, hair, sd + 24, 0.4, 1.8)
        if style == 'bob':
            shape(ctx, rect_pts(-10.5, hy - 9, 21, 6, 5), hair, sd + 25, 0.3, 1.5)
    # face
    if not f.get('back'):
        ey = hy + 2
        if f.get('shades'):
            ctx.rectangle(-7, ey - 2, 5.5, 3.2); ctx.rectangle(1.5, ey - 2, 5.5, 3.2)
            ctx.set_source_rgb(*(f['shades'])); ctx.fill()
        else:
            for ex in (-3.5, 3.5):
                ctx.arc(ex, ey, 1.25, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
        if f.get('stubble'):
            ctx.save(); ctx.translate(0, hy + 6.5); ctx.scale(1, 0.5); ctx.arc(0, 0, 7, 0, 6.3); ctx.restore()
            ctx.set_source_rgba(0.2, 0.22, 0.3, 0.35); ctx.fill()
        if f.get('lips'):
            ctx.arc(0, hy + 6.5, 1.8, 0, 6.3); ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
    hc = f.get('hatc', PAL['black'])
    if hat == 'beanie':
        shape(ctx, ell_pts(0, hy - 3, 11.5, 9.5, 12, math.pi, 2 * math.pi), hc, sd + 31, 0.35, 2)
        shape(ctx, rect_pts(-11.5, hy - 5, 23, 4.5, 6), tuple(c * 0.8 for c in hc), sd + 32, 0.3, 1.6)
    elif hat == 'cap':
        shape(ctx, ell_pts(0, hy - 3, 11, 9, 12, math.pi, 2 * math.pi), hc, sd + 33, 0.35, 2)
        if f.get('capback'):
            shape(ctx, rect_pts(-6, hy - 15, 12, 5, 5), hc, sd + 34, 0.3, 1.5)
        else:
            shape(ctx, ell_pts(0, hy - 1, 9, 4, 10, 0, math.pi), hc, sd + 34, 0.3, 1.5)
    elif hat == 'top':
        shape(ctx, ell_pts(0, hy - 6, 14, 5, 12), hc, sd + 35, 0.3, 1.6)
        shape(ctx, rect_pts(-8, hy - 22, 16, 15, 5), hc, sd + 36, 0.3, 1.8)
        shape(ctx, ell_pts(0, hy - 22, 8, 3, 10), tuple(c * 1.2 if c < 0.8 else c for c in hc), sd + 37, 0.2, 1.4)
    elif hat == 'bucket':
        shape(ctx, ell_pts(0, hy - 3, 14, 6, 12), hc, sd + 38, 0.3, 1.6)
        shape(ctx, ell_pts(0, hy - 7, 9, 7, 10), hc, sd + 39, 0.3, 1.6)
    elif hat == 'flat':
        shape(ctx, ell_pts(1, hy - 5, 12, 7, 12), hc, sd + 40, 0.3, 1.6)
    elif hat == 'police':
        shape(ctx, ell_pts(0, hy - 6, 13, 6, 12), PAL['navy'], sd + 41, 0.3, 1.6)
        ctx.rectangle(-11, hy - 6, 22, 2.5); ctx.set_source_rgb(1, 1, 1); ctx.fill()
        shape(ctx, ell_pts(0, hy - 1, 9, 3, 10, 0, math.pi), INKC, sd + 42, 0.2, 1.2)
    if f.get('lolly'):
        ctx.move_to(bw + 2, -24); ctx.line_to(bw + 3, -36); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(1.4); ctx.stroke()
        ctx.arc(bw + 3, -39, 3.5, 0, 6.3); ink(ctx, hx('#ff4d8d'), 1)
    ctx.restore()

def dog(ctx, x, y, u, f, t=0.0, facing=1, sid=0, walk=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(u * facing, u); sd = sid * 2.7
    shadow_ell(ctx, 2, 1, 16, 4)
    for k, lx in enumerate((-9, -4, 6, 11)):
        dl = math.sin(walk + k * 1.6) * 1.5 if walk else 0
        ctx.move_to(lx, -8); ctx.line_to(lx + dl, 0); ctx.set_source_rgb(*INKC); ctx.set_line_width(3.2); ctx.stroke()
    shape(ctx, ell_pts(0, -11, 14, 7, 14), f['coat'], sd, 0.4, 1.8)
    ctx.move_to(-13, -13); ctx.line_to(-19, -20 + math.sin(t * 12) * 2); ctx.set_source_rgb(*INKC); ctx.set_line_width(3); ctx.stroke()
    shape(ctx, ell_pts(13, -19, 6.5, 6, 10), f['coat'], sd + 1, 0.3, 1.6)
    shape(ctx, ell_pts(19, -17, 3.5, 2.5, 8), f['coat'], sd + 2, 0.2, 1.3)
    if f.get('mask'):
        ctx.rectangle(9, -22, 11, 3.5); ctx.set_source_rgb(*INKC); ctx.fill()
    ctx.arc(15, -20.5, 1, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    shape(ctx, ell_pts(10, -21, 2.5, 4.5, 8), f.get('ear', f['coat']), sd + 3, 0.2, 1.2)
    if f.get('wallet'):
        ctx.rectangle(19, -16, 7, 5); ink(ctx, hx('#5a3825'), 1.1)
    ctx.restore()

def cat(ctx, x, y, u, f, t=0.0, sid=0):
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u); sd = sid * 2.3
    shadow_ell(ctx, 2, 1, 10, 3)
    ctx.move_to(-6, -4); ctx.curve_to(-14, -6, -12, -18, -8, -20 + math.sin(t * 2) * 2)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(3); ctx.stroke()
    shape(ctx, ell_pts(0, -7, 8, 7.5, 12), f['coat'], sd, 0.3, 1.6)
    shape(ctx, ell_pts(0, -17, 6, 5.5, 10), f['coat'], sd + 1, 0.3, 1.5)
    for ex in (-1, 1):
        wob_path(ctx, [(ex * 2, -21), (ex * 5.5, -26), (ex * 6, -19)], sd + 2 + ex, 0.2); ink(ctx, f['coat'], 1.2)
    for ex in (-2.2, 2.2):
        ctx.arc(ex, -17.5, 1.1, 0, 6.3); ctx.set_source_rgb(*hx('#9be15d')); ctx.fill()
    if f.get('patch'):
        ctx.arc(2.2, -17.5, 1.8, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
    if f.get('bandana'):
        wob_path(ctx, [(-5, -13), (5, -13), (0, -8)], sd + 5, 0.2); ink(ctx, f['bandana'], 1.1)
    ctx.restore()

# ---------------- crooks in this style ----------------
BW = (hx('#f4f4f4'), hx('#1f1f26')); RB = (hx('#e63946'), hx('#1f1f26'))
SID = dict(skin=SKINS[1], hair=HAIRS[0], hstyle='bald', hat='beanie', hatc=hx('#22222b'), stripes=BW, shirt=BW[1],
           pants=hx('#3d3d3d'), big=True, stubble=True, sack=True)
LOLA = dict(skin=SKINS[0], hair=hx('#16161a'), hstyle='bob', shirt=hx('#8e44ad'), coat=True, pants=hx('#2b2d42'),
            shades=hx('#7b1fa2'), lips=True, pearls=True, act='selfie')
ZIGGY = dict(skin=SKINS[0], hair=hx('#a33b1b'), hat='cap', hatc=hx('#22222b'), capback=True, stripes=RB, shirt=RB[1],
             pants=hx('#2f3e5c'), kid=True, lolly=True)
BANDIT = dict(coat=hx('#9aa0a6'), mask=True, ear=INKC, wallet=True)
WHISKERS = dict(coat=hx('#2a2a2a'), patch=True, bandana=hx('#d62828'))

def rand_person(rng):
    while True:
        f = dict(skin=rng.choice(SKINS), hair=rng.choice(HAIRS), hstyle=rng.choice(['short'] * 3 + ['long', 'bob', 'bald']),
                 shirt=rng.choice(CLOTH), pants=rng.choice([hx('#3d3d3d'), hx('#2f3e5c'), hx('#5c4a3a'), hx('#6b7280'), hx('#24324a')]),
                 hat=rng.choice(HATS), hatc=rng.choice(CLOTH + [PAL['black']] * 3), kid=rng.random() < 0.13,
                 big=rng.random() < 0.2, coat=rng.random() < 0.3)
        if rng.random() < 0.16:
            f['stripes'] = rng.choice([BW, RB, (hx('#f4f4f4'), hx('#277da1')), (hx('#f4f4f4'), hx('#e63946'))])
            f['shirt'] = f['stripes'][1]
        if rng.random() < 0.15:
            f['shades'] = rng.choice([INKC, hx('#7b1fa2'), hx('#c9184a')])
        if rng.random() < 0.15:
            f['act'] = rng.choice(['phone', 'wave', 'selfie'])
        if rng.random() < 0.1:
            f['back'] = True
        sid_like = f.get('stripes') == BW and f['hat'] == 'beanie' and f.get('big')
        lola_like = f['hstyle'] == 'bob' and f.get('coat') and f['shirt'] == hx('#8e44ad')
        if not (sid_like or lola_like):
            return f

# ---------------- architecture ----------------
def box(ctx, x, y, w, d, h, top, front, seed, lw=2.2):
    """Footprint (x..x+w, y..y+d) on the floor, height h. Front + top faces visible."""
    shape(ctx, rect_pts(x, y + d - h, w, h, 10), front, seed, 0.6, lw)
    shape(ctx, rect_pts(x, y - h, w, d, 10), top, seed + 1, 0.6, lw)

def floor(ctx, y0):
    rng = random.Random(3)
    ctx.rectangle(0, y0, W, H - y0); ctx.set_source_rgb(*PAL['floor1']); ctx.fill()
    tw, th = 72, 54
    for j in range(int((H - y0) / th) + 1):
        for i in range(int(W / tw) + 1):
            x, y = i * tw + (j % 2) * 0, y0 + j * th
            v = rng.uniform(-0.03, 0.03)
            c = tuple(min(1, max(0, a + v)) for a in (PAL['floor2'] if (i + j) % 2 else PAL['floor1']))
            ctx.rectangle(x, y, tw, th); ctx.set_source_rgb(*c); ctx.fill()
            for k in range(3):
                ctx.arc(x + rng.uniform(4, tw - 4), y + rng.uniform(4, th - 4), rng.uniform(0.6, 1.4), 0, 6.3)
                ctx.set_source_rgba(*INKC, 0.18); ctx.fill()
    ctx.set_source_rgba(*INKC, 0.22); ctx.set_line_width(1.2)
    for j in range(int((H - y0) / th) + 1):
        wob_path(ctx, [(x_, y0 + j * th) for x_ in range(0, W + 40, 40)], j * 1.7, 0.6, closed=False)
    for i in range(int(W / tw) + 1):
        wob_path(ctx, [(i * tw, y_) for y_ in range(y0, H + 40, 40)], i * 2.3 + 50, 0.6, closed=False)
    ctx.stroke()

def plane_top(ctx, x, y, s, col):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    shape(ctx, ell_pts(0, 0, 150, 16, 40), PAL['cream'], 900, 0.6, 2.4)
    wob_path(ctx, poly_pts([(-20, -12), (30, -12), (-10, -90), (-40, -90)], 8), 901, 0.5); ink(ctx, hx('#e9ecef'), 2.2)
    wob_path(ctx, poly_pts([(-20, 12), (30, 12), (-10, 70), (-40, 70)], 8), 902, 0.5); ink(ctx, hx('#e9ecef'), 2.2)
    wob_path(ctx, poly_pts([(-150, -4), (-120, -4), (-140, -40), (-160, -40)], 6), 903, 0.4); ink(ctx, col, 2)
    for i in range(14):
        ctx.arc(-100 + i * 15, -4, 2.2, 0, 6.3); ctx.set_source_rgb(*PAL['navy']); ctx.fill()
    ctx.rectangle(-120, 6, 240, 3); ctx.set_source_rgb(*col); ctx.fill()
    ctx.restore()

def scene(ctx, t=0.0, seed=5):
    BOIL['f'] = int(t * 8)
    rng = random.Random(seed)
    # outside apron seen through the glass wall
    ctx.rectangle(0, 0, W, 330); ctx.set_source_rgb(*PAL['tarmac']); ctx.fill()
    ctx.set_source_rgb(*hx('#f4d35e')); ctx.set_line_width(4)
    wob_path(ctx, [(x, 210 + 10 * math.sin(x / 200)) for x in range(-20, W + 40, 40)], 77, 0.8, closed=False); ctx.stroke()
    plane_top(ctx, 380 + 30 * math.sin(t * 0.2), 120, 1.4, PAL['coral'])
    plane_top(ctx, 960, 250, 0.9, PAL['teal'])
    shape(ctx, rect_pts(120, 250, 60, 34, 8), hx('#f4a261'), 950, 0.5, 2)
    # glass wall
    ctx.rectangle(0, 0, W, 330); ctx.set_source_rgba(*PAL['glass'], 0.28); ctx.fill()
    for i in range(0, W + 1, 120):
        shape(ctx, rect_pts(i - 6, 0, 12, 330, 12), hx('#5c6b7a'), 960 + i, 0.4, 1.6)
    box(ctx, -10, 320, W + 20, 40, 34, hx('#d8d2c4'), hx('#8d99ae'), 990)
    floor(ctx, 360)
    items = []
    # check-in island (left) with agents behind
    def checkin(ctx):
        for row, yy in enumerate((470, 650)):
            for k in range(3):
                items_local = []
            person(ctx, 120, yy - 36, 0.95, dict(rand_person(random.Random(row)), shirt=PAL['navy'], hat='none', back=False), t, sid=100 + row)
            person(ctx, 270, yy - 36, 0.95, dict(rand_person(random.Random(row + 9)), shirt=PAL['navy'], hat='none'), t, sid=110 + row)
            box(ctx, 40, yy - 30, 360, 34, 38, PAL['cream'], PAL['navy'], 1000 + row)
            shape(ctx, rect_pts(70, yy - 92, 110, 26, 8), PAL['coral'], 1010 + row, 0.4, 1.8)
            ctx.set_source_rgb(1, 1, 1); ctx.select_font_face("Archivo Black"); ctx.set_font_size(15)
            ctx.move_to(80, yy - 73); ctx.show_text("CHECK-IN")
            # hatched cast shadow
            hatch_clip(ctx, lambda: (ctx.rectangle(40, yy + 4, 360, 22)), 6, 0.9, 0.35)
    items.append((470 - 1, lambda c: checkin(c)))
    # security lanes (right)
    def security(ctx):
        for k in range(3):
            xx = 640 + k * 140
            hatch_clip(ctx, lambda xx=xx: ctx.rectangle(xx + 30, 560, 50, 16), 5, 0.9, 0.35)
            shape(ctx, rect_pts(xx + 22, 440, 8, 118, 8), PAL['metal'], 1100 + k, 0.4, 1.8)
            shape(ctx, rect_pts(xx + 80, 440, 8, 118, 8), PAL['metal'], 1110 + k, 0.4, 1.8)
            shape(ctx, rect_pts(xx + 18, 430, 74, 14, 8), PAL['metal'], 1120 + k, 0.4, 1.8)
            ctx.arc(xx + 55, 437, 3.5, 0, 6.3); ctx.set_source_rgb(*(PAL['red'] if (k == 1 and (t % 3) < 1) else hx('#06d6a0'))); ctx.fill()
    items.append((558, security))
    # mezzanine walkway (the big 3D set piece)
    def bridge(ctx):
        hatch_clip(ctx, lambda: ctx.rectangle(0, 930, W, 50), 7, 0.9, 0.4)
        box(ctx, -10, 820, W + 20, 70, 40, hx('#d9cdb8'), hx('#b56576'), 1200)
        ctx.set_source_rgb(*INKC); ctx.set_line_width(1.2)
        for x in range(0, W, 26):
            ctx.move_to(x, 808); ctx.line_to(x, 826)
        ctx.stroke()
        wob_path(ctx, [(x, 806) for x in range(-10, W + 20, 30)], 1201, 0.5, closed=False)
        ctx.set_line_width(3); ctx.stroke()
        for p in range(2):
            box(ctx, 230 + p * 560, 940, 34, 18, 90, PAL['cream'], hx('#8d99ae'), 1210 + p)
    items.append((935, bridge))
    # people on the bridge
    for i in range(14):
        x = rng.uniform(20, W - 20); f = rand_person(rng)
        items.append((936 + i * 0.01, lambda c, x=x, f=f, i=i: person(c, x, 862, 0.78, f, t, walk=t * 6 + i, sid=300 + i)))
    # seating rows (left middle)
    for r in range(3):
        yy = 1090 + r * 80
        def seats(ctx, yy=yy, r=r):
            for k in range(6):
                shape(ctx, rect_pts(40 + k * 62, yy - 40, 54, 26, 8), PAL['seat'], 1300 + r * 10 + k, 0.4, 1.8)
            box(ctx, 34, yy - 16, 386, 18, 10, hx('#98c1d9'), PAL['seat'], 1350 + r)
        items.append((yy - 20, seats))
        for k in range(6):
            if rng.random() < 0.75:
                f = rand_person(rng)
                if r == 1 and k == 2:
                    f = dict(SID)
                items.append((yy - 19, lambda c, f=f, k=k, yy=yy, r=r: person(c, 67 + k * 62, yy - 8, 0.9, f, t, sid=400 + r * 10 + k)))
    # cafe tables (right middle)
    for k, (cx, cy) in enumerate([(700, 1080), (880, 1060), (790, 1200), (980, 1210), (700, 1310)]):
        def table(ctx, cx=cx, cy=cy, k=k):
            hatch_clip(ctx, lambda: (ctx.save(), ctx.translate(cx + 8, cy + 6), ctx.scale(46, 14), ctx.arc(0, 0, 1, 0, 6.3), ctx.restore()), 5, 0.9, 0.35)
            box(ctx, cx - 4, cy - 10, 8, 4, 34, PAL['metal'], PAL['metal'], 1500 + k, 1.4)
            shape(ctx, ell_pts(cx, cy - 44, 34, 14, 18), PAL['cream'], 1510 + k, 0.5, 2)
            ctx.arc(cx - 8, cy - 46, 4.5, 0, 6.3); ink(ctx, hx('#ffffff'), 1.2)
            ctx.arc(cx + 10, cy - 42, 4.5, 0, 6.3); ink(ctx, hx('#ffffff'), 1.2)
        items.append((cy, table))
        for j, dx in enumerate((-46, 46)):
            f = rand_person(rng)
            items.append((cy - 2, lambda c, f=f, cx=cx, cy=cy, dx=dx, j=j, k=k: person(c, cx + dx, cy - 6, 0.88, f, t, sid=500 + k * 2 + j)))
    # cafe kiosk
    def kiosk(ctx):
        box(ctx, 860, 1360, 200, 40, 70, PAL['mustard'], PAL['coral'], 1600)
        ctx.set_source_rgb(1, 1, 1); ctx.select_font_face("Archivo Black"); ctx.set_font_size(22)
        ctx.move_to(895, 1385); ctx.show_text("SKY CAFE")
    items.append((1400, kiosk))
    # baggage carousel (bottom middle)
    def carousel(ctx):
        cx, cy = 560, 1600
        hatch_clip(ctx, lambda: (ctx.save(), ctx.translate(cx + 14, cy + 22), ctx.scale(300, 70), ctx.arc(0, 0, 1, 0, 6.3), ctx.restore()), 6, 0.9, 0.35)
        shape(ctx, ell_pts(cx, cy, 290, 64, 50), hx('#495057'), 1700, 0.6, 2.4)
        shape(ctx, ell_pts(cx, cy - 6, 220, 36, 40), PAL['metal'], 1701, 0.6, 2.2)
        for k in range(14):
            a = t * 0.35 + k * 2 * math.pi / 14
            bx, by = cx + 255 * math.cos(a), cy - 4 + 50 * math.sin(a)
            col = CLOTH[(k * 5) % len(CLOTH)]
            shape(ctx, rect_pts(bx - 16, by - 14, 32, 16, 6), col, 1710 + k, 0.4, 1.8)
            if k == 5:
                cat(ctx, bx, by - 12, 1.25, WHISKERS, t, sid=1750)
    items.append((1600, carousel))
    # crowd on the open floor
    zones = [(20, 380, 1060, 430, 260), (20, 720, 600, 800, 120), (430, 1000, 620, 1360, 140),
             (20, 1340, 840, 1500, 160), (20, 1700, 1060, 1900, 230), (860, 1440, 1060, 1700, 120), (20, 1500, 280, 1700, 90)]
    pid = 0
    for (x0, y0, x1, y1, n) in zones:
        for i in range(n // 6):
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
            f = rand_person(rng)
            walking = rng.random() < 0.45
            pid += 1
            items.append((y, lambda c, x=x, y=y, f=f, w=walking, p=pid: person(c, x, y, 0.85 + (y - 400) / 1500 * 0.25, f, t,
                                                                              walk=(t * 6 + p) if w else 0, sid=p)))
    # crooks placed
    items.append((1470, lambda c: person(c, 600, 1470, 1.05, LOLA, t, sid=901)))
    items.append((1060, lambda c: person(c, 520, 1060, 1.0, ZIGGY, t, walk=t * 7, sid=902)))
    items.append((1820, lambda c: dog(c, 760, 1820, 1.15, BANDIT, t, facing=-1, sid=903)))
    items.sort(key=lambda a: a[0])
    for _, fn in items:
        fn(ctx)
    # paper grain overlay
    return ctx
