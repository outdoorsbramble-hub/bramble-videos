"""Cinematic outro shots for Spot the Suspects (hand-inked style)."""
import math, random
import numpy as np, cv2
import cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, NAVY, TITLE_FONT, BODY_FONT
from ep4 import map_piece, diamond, back_out, ease_out, ease_io, clamp
from overhead import dog as dog_top, plane_top, PAL, STY, BOIL, wob_path, ink, ell_pts, rect_pts, shape
from overhead2 import person

W, H = 1080, 1920
BAR = 150

# ---------------- helpers ----------------
def letterbox(ctx, a=1.0):
    ctx.set_source_rgba(0, 0, 0, a)
    ctx.rectangle(0, 0, W, BAR * a); ctx.rectangle(0, H - BAR * a, W, BAR * a); ctx.fill()

def subtitle(ctx, s, a=1.0, who=None, col=None):
    if a <= 0:
        return
    y = H - BAR / 2
    if who:
        text(ctx, who, W / 2, y - 34, 26, col or YEL, font=BODY_FONT, bold=True, alpha=a)
        text(ctx, s, W / 2, y + 12, 36 if len(s) < 40 else 30, WHITE, font=BODY_FONT, bold=True, alpha=a)
    else:
        text(ctx, s, W / 2, y, 38, WHITE, font=BODY_FONT, bold=True, alpha=a)

def big(ctx, f, x, feet, u, t, **kw):
    """Large character with line weights kept at a sensible screen thickness."""
    STY['lwk'] = min(1.0, 3.2 / u); STY['ampk'] = min(1.0, 1.6 / u)
    person(ctx, x, feet, u, f, t, **kw)
    STY['lwk'] = 1.0; STY['ampk'] = 1.0

def big_dog(ctx, x, y, u, f, t, **kw):
    STY['lwk'] = min(1.0, 3.2 / u); STY['ampk'] = min(1.0, 1.6 / u)
    dog_top(ctx, x, y, u, f, t, **kw)
    STY['lwk'] = 1.0; STY['ampk'] = 1.0

def surf_to_np(surf):
    return np.ndarray((surf.get_height(), surf.get_width(), 4), np.uint8, surf.get_data())

def blurred(fn, sigma=6, scale=4):
    """Draw fn into a surface, blur it cheaply, return a cairo surface for painting."""
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H); c = cairo.Context(s)
    fn(c)
    a = surf_to_np(s)
    small = cv2.resize(a, (W // scale, H // scale), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), sigma / scale)
    a[:] = cv2.resize(small, (W, H), interpolation=cv2.INTER_LINEAR)
    s.mark_dirty()
    return s

def light(ctx, x, y, r, col, a, op=cairo.OPERATOR_ADD):
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a); g.add_color_stop_rgba(1, *col, 0)
    ctx.save(); ctx.set_operator(op); ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill(); ctx.restore()

def grade(ctx, col, a):
    ctx.save(); ctx.set_operator(cairo.OPERATOR_MULTIPLY)
    ctx.set_source_rgba(*col, a); ctx.paint(); ctx.restore()

_G = None
VIG4 = None
def post(surf, t, strength=1.0):
    """Vignette + film grain, uint8 OpenCV ops only."""
    global _G, VIG4
    a = surf_to_np(surf)
    if VIG4 is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        v = np.clip(1.0 - 0.32 * np.clip(r - 0.45, 0, 2), 0.45, 1.0)
        v8 = (v * 255).astype(np.uint8)
        VIG4 = cv2.merge([v8, v8, v8, np.full_like(v8, 255)])
        _G = []
        for k in range(6):
            g = np.random.default_rng(k).normal(0, 7, (H // 2, W // 2)).astype(np.float32)
            g = cv2.resize(g, (W, H), interpolation=cv2.INTER_NEAREST)
            pos = np.clip(g, 0, 255).astype(np.uint8); neg = np.clip(-g, 0, 255).astype(np.uint8)
            z = np.zeros_like(pos)
            _G.append((cv2.merge([pos, pos, pos, z]), cv2.merge([neg, neg, neg, z])))
    cv2.multiply(a, VIG4, dst=a, scale=1 / 255.0)
    gp, gn = _G[int(t * 24) % 6]
    cv2.add(a, gp, dst=a); cv2.subtract(a, gn, dst=a)
    surf.mark_dirty()

def flash(ctx, a, col=(1, 1, 1)):
    if a > 0:
        ctx.set_source_rgba(*col, a); ctx.paint()

def shake(ctx, t, amt):
    if amt > 0:
        ctx.translate(amt * math.sin(t * 61.0), amt * math.cos(t * 47.0))

# ---------------- corridor background (perspective concourse) ----------------
VP = (540, 760)
def corridor(c, t, scroll=0.0, rng_seed=3):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#2b2d42')); g.add_color_stop_rgb(0.4, *hx('#5c677d')); g.add_color_stop_rgb(1, *hx('#d8d2c4'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    # floor
    c.move_to(-400, H); c.line_to(W + 400, H); c.line_to(VP[0] + 120, VP[1]); c.line_to(VP[0] - 120, VP[1]); c.close_path()
    c.set_source_rgb(*hx('#e9e4d8')); c.fill()
    c.set_source_rgba(0.15, 0.11, 0.11, 0.25); c.set_line_width(2)
    for k in range(-9, 10):
        c.move_to(VP[0] + k * 13, VP[1]); c.line_to(VP[0] + k * 190, H)
    for k in range(14):
        d = ((k + scroll) % 14) / 14.0
        y = VP[1] + (H - VP[1]) * d ** 2.2
        c.move_to(0, y); c.line_to(W, y)
    c.stroke()
    # side walls with shop fronts
    rng = random.Random(rng_seed)
    for side in (-1, 1):
        for k in range(8):
            d0 = ((k + scroll * 0.5) % 8) / 8.0; d1 = d0 + 0.1
            def px(d, y_):
                return VP[0] + side * (120 + (700 - 120) * d ** 1.6), VP[1] + (y_ - VP[1]) * d ** 1.6
            x0, ya = px(d0, 180); x1, yb = px(d1, 180)
            x0b, yc = px(d0, H); x1b, yd = px(d1, H)
            col = hx(rng.choice(['#e76f51', '#2a9d8f', '#e9c46a', '#264653', '#c1121f', '#277da1']))
            c.move_to(x0, VP[1] - (VP[1] - 300) * d0 ** 1.6); c.line_to(x1, VP[1] - (VP[1] - 300) * d1 ** 1.6)
            c.line_to(x1, VP[1] + 40 * d1); c.line_to(x0, VP[1] + 40 * d0); c.close_path()
            c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgba(0, 0, 0, 0.35); c.set_line_width(2); c.stroke()
    # ceiling light streaks
    for k in range(10):
        d = ((k + scroll) % 10) / 10.0
        y = VP[1] - (VP[1] - 0) * d ** 1.8
        w = 30 + 500 * d ** 1.8
        c.rectangle(VP[0] - w / 2, y - 6 * d - 2, w, 10 * d + 3); c.set_source_rgba(1, 0.97, 0.85, 0.9); c.fill()
    # crowd silhouettes at the sides
    for k in range(16):
        d = ((k * 0.37 + scroll * 0.6) % 1.0)
        side = -1 if k % 2 else 1
        x = VP[0] + side * (130 + 520 * d ** 1.4); y = VP[1] + (H - VP[1]) * d ** 1.6
        s = 0.6 + 5 * d ** 1.6
        c.save(); c.translate(x, y); c.scale(s, s)
        c.arc(0, -56, 10, 0, 6.3); c.rectangle(-12, -46, 24, 34); c.set_source_rgba(0.16, 0.18, 0.26, 0.55); c.fill(); c.restore()

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: corridor(c, t, scroll=t * 0.3), sigma=14)
    z = 1.0 + 0.10 * ease_out(lt / 1.7)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000); shake(ctx, t, 6)
    ctx.set_source_surface(bg); ctx.paint()
    shouting = 0.25 < lt < 1.3
    f = dict(PIP, mood='o' if (shouting and int(lt * 10) % 2 == 0) else 'grin')
    big(ctx, f, 540, 1700, 15, t, act='point')
    ctx.restore()
    on = int(t * 6) % 2
    light(ctx, 0, 700, 900, (1, 0.15, 0.15), 0.45 if on else 0.12)
    light(ctx, W, 700, 900, (0.2, 0.4, 1), 0.12 if on else 0.45)
    letterbox(ctx)
    if 0.25 < lt < 1.6:
        subtitle(ctx, "Stop! Police!", ease_out((lt - 0.25) / 0.15), who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def shot_run(ctx, lt, t, crew, PIP, BAN):
    BOIL['f'] = int(t * 10)
    sc = t * 1.6
    bg = blurred(lambda c: corridor(c, t, scroll=sc), sigma=4)
    ctx.save(); shake(ctx, t, 9)
    ctx.set_source_surface(bg); ctx.paint()
    # runners coming at the camera, far -> near
    order = []
    for i, (f, x0, delay) in enumerate(crew):
        d = clamp((lt - delay) / 2.4)
        s = 1.4 + 13 * d ** 2.4
        x = VP[0] + (x0 - VP[0]) * (0.15 + 0.85 * d ** 1.5)
        y = VP[1] + (H + 900 - VP[1]) * d ** 2.2
        order.append((y, f, x, s))
    d = clamp((lt - 0.55) / 2.4)
    s = 1.2 + 9 * d ** 2.4
    order.append((VP[1] + (H + 500 - VP[1]) * d ** 2.2, 'dog', VP[0] + 200 * d ** 1.5, s))
    d = clamp((lt - 1.1) / 2.4)
    s = 1.0 + 5 * d ** 2
    order.append((VP[1] + (H - 400 - VP[1]) * d ** 2, PIP, VP[0] - 60, s))
    for y, f, x, s in sorted(order, key=lambda a: a[0]):
        if f == 'dog':
            big_dog(ctx, x, y, s * 1.6, dict(BAN, wallet=True), t, facing=1, walk=t * 18)
        else:
            ctx.save(); ctx.translate(x, y); ctx.rotate(0.06 * math.sin(t * 16))
            big(ctx, dict(f, mood='o'), 0, 0, s, t, walk=t * 15, stride=1.7, act=('cup' if f is PIP else None))
            ctx.restore()
    ctx.restore()
    # speed streaks
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.55); ctx.set_line_width(4)
    for k in range(18):
        a = rng.uniform(0, 2 * math.pi); r0 = rng.uniform(250, 600)
        ctx.move_to(VP[0] + math.cos(a) * r0, VP[1] + math.sin(a) * r0)
        ctx.line_to(VP[0] + math.cos(a) * (r0 + 260), VP[1] + math.sin(a) * (r0 + 260))
    ctx.stroke()
    letterbox(ctx)

def shot_slip(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    # slow motion between 0.5 and 1.9 local seconds
    if lt < 0.5:
        e = lt
    elif lt < 1.9:
        e = 0.5 + (lt - 0.5) * 0.3
    else:
        e = 0.92 + (lt - 1.9) * 1.0
    bg = blurred(lambda c: corridor(c, t, scroll=e * 1.2), sigma=10)
    ctx.save()
    hit = lt > 1.9
    shake(ctx, t, 16 if 1.9 < lt < 2.2 else 0)
    ctx.set_source_surface(bg); ctx.paint()
    ctx.save(); ctx.translate(540, 1500); ctx.scale(260, 46); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore()
    ctx.set_source_rgba(0.55, 0.8, 1.0, 0.55); ctx.fill()
    ctx.save(); ctx.translate(560, 1492); ctx.scale(90, 12); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.6); ctx.fill()
    k = clamp((e - 0.5) / 0.42)
    ang = 1.25 * ease_out(k) if not hit else 1.45
    lift = 240 * math.sin(min(1.0, k) * math.pi * 0.9) if not hit else 0
    u = 8.5
    ctx.save(); ctx.translate(540, 1500 - lift); ctx.rotate(-ang)
    big(ctx, dict(PIP, mood='o'), 0, 0, u, t, walk=(t * 14 if e < 0.5 else None), stride=1.5, act=('cup' if e < 0.55 else 'stretch'))
    ctx.restore()
    if e >= 0.5:
        kk = e - 0.5
        cx_, cy_ = 700 + kk * 420, 900 - kk * 900 + kk * kk * 1500
        ctx.save(); ctx.translate(cx_, cy_); ctx.rotate(kk * 9); ctx.scale(3.2, 3.2)
        wob_path(ctx, [(-5, -10), (5, -10), (4, 3), (-4, 3)], 701, 0.2); ink(ctx, hx('#ffffff'), 1.5)
        ctx.restore()
        rng = random.Random(4)
        for q in range(16):
            vx, vy = rng.uniform(-260, 380), rng.uniform(-900, -300)
            px, py = 680 + vx * kk, 980 + vy * kk + 1400 * kk * kk
            ctx.arc(px, py, rng.uniform(6, 14), 0, 6.3); ctx.set_source_rgba(0.45, 0.28, 0.12, 0.9); ctx.fill()
    if hit:
        for i in range(5):
            a = t * 6 + i * 1.256
            sx, sy = 300 + 150 * math.cos(a), 1200 + 45 * math.sin(a)
            ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 4); ctx.move_to(0, -26)
            for q in range(1, 10):
                rr = 26 if q % 2 == 0 else 11
                ctx.line_to(rr * math.sin(q * math.pi / 5), -rr * math.cos(q * math.pi / 5))
            ctx.close_path(); fill_stroke(ctx, YEL, 3); ctx.restore()
    ctx.restore()
    letterbox(ctx)
    if 0.5 < lt < 1.9:
        text(ctx, "SLOW-MO", 120, BAR + 50, 26, (1, 1, 1), font=BODY_FONT, bold=True, alpha=0.7)
    if 0.55 < lt < 2.3:
        subtitle(ctx, "Whoaaa!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 0.8 * (1 - clamp((lt - 1.9) / 0.15)) if lt > 1.9 else 0)

def plane_side(ctx, x, y, s, tilt, col=(0.05, 0.04, 0.08)):
    # nose points the way it travels (+x); rotate first so a negative tilt lifts the nose
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(-s, s)
    ctx.set_source_rgb(*col)
    ctx.move_to(130, -10); ctx.line_to(175, -70); ctx.line_to(200, -70); ctx.line_to(190, -8); ctx.close_path(); ctx.fill()
    rrect(ctx, -200, -22, 400, 44, 22); ctx.fill()
    ctx.move_to(-20, 6); ctx.line_to(60, 6); ctx.line_to(10, 60); ctx.line_to(-30, 60); ctx.close_path(); ctx.fill()
    ctx.move_to(150, -4); ctx.line_to(195, -4); ctx.line_to(205, 20); ctx.line_to(175, 20); ctx.close_path(); ctx.fill()
    ctx.restore()

def shot_sunset(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    g = cairo.LinearGradient(0, 0, 0, 1300)
    g.add_color_stop_rgb(0, *hx('#2b1a4f')); g.add_color_stop_rgb(0.45, *hx('#c1366b')); g.add_color_stop_rgb(0.8, *hx('#f6a04d'))
    g.add_color_stop_rgb(1, *hx('#ffd98a'))
    ctx.rectangle(0, 0, W, 1300); ctx.set_source(g); ctx.fill()
    sx, sy = 640, 1080
    light(ctx, sx, sy, 700, (1, 0.8, 0.45), 0.8, cairo.OPERATOR_OVER)
    ctx.arc(sx, sy, 230, 0, 6.3); ctx.set_source_rgb(*hx('#ffe9a8')); ctx.fill()
    for k, (cy, cx0, w) in enumerate(((620, 100, 420), (760, 650, 520), (900, -100, 600), (980, 600, 380))):
        x = ((cx0 - lt * (25 + 12 * k)) % 1500) - 300
        rrect(ctx, x, cy, w, 26 + k * 4, 14); ctx.set_source_rgba(0.35, 0.12, 0.3, 0.55); ctx.fill()
    # ground & runway
    ctx.rectangle(0, 1290, W, H - 1290); ctx.set_source_rgb(*hx('#1b1424')); ctx.fill()
    ctx.move_to(380, 1300); ctx.line_to(700, 1300); ctx.line_to(1500, H); ctx.line_to(-420, H); ctx.close_path()
    ctx.set_source_rgb(*hx('#2a2233')); ctx.fill()
    for k in range(10):
        d = ((k + lt * 2) % 10) / 10
        y = 1300 + (H - 1300) * d ** 1.8
        w_ = 6 + 30 * d ** 1.8
        ctx.rectangle(540 + 200 * d ** 1.8 - w_ / 2, y, w_, 8 + 50 * d ** 1.8); ctx.set_source_rgba(1, 0.95, 0.8, 0.85); ctx.fill()
    for k in range(12):
        d = k / 12
        for side in (-1, 1):
            x = 540 + side * (170 + 900 * d ** 1.8) + 200 * d ** 1.8; y = 1300 + (H - 1300) * d ** 1.8
            on = (int(t * 4) + k) % 3 == 0
            ctx.arc(x, y, 3 + 9 * d, 0, 6.3); ctx.set_source_rgba(1, 0.5 if on else 0.8, 0.2, 0.95); ctx.fill()
    # plane silhouette taking off across the sun
    k = clamp(lt / 3.2)
    px = -200 + k * 1500; py = 1260 - max(0, k - 0.25) ** 1.4 * 900
    plane_side(ctx, px, py, 1.2 + k * 0.4, -0.05 - 0.22 * clamp((k - 0.2) * 3))
    if k > 0.25:
        ctx.set_source_rgba(1, 1, 1, 0.25); ctx.set_line_width(10)
        ctx.move_to(px - 240, py + 20); ctx.curve_to(px - 500, py + 80, px - 800, py + 200, px - 1100, py + 260); ctx.stroke()
    # lens flare
    for i, (dd, rr, aa) in enumerate(((0.3, 40, 0.25), (0.55, 70, 0.18), (0.8, 26, 0.3), (1.15, 110, 0.12))):
        fx, fy = sx + (540 - sx) * dd * 2, sy + (960 - sy) * dd * 2
        ctx.arc(fx, fy, rr, 0, 6.3); ctx.set_source_rgba(1, 0.85, 0.6, aa); ctx.fill()
    # Pip silhouette on the runway, hat blown off
    ctx.save(); ctx.translate(250, 1720); ctx.scale(3.4, 3.4)
    ctx.set_source_rgb(0.04, 0.03, 0.06)
    ctx.arc(0, -56, 10.5, 0, 6.3); ctx.fill()
    ctx.move_to(-12, -46); ctx.line_to(12, -46); ctx.line_to(14, -14); ctx.line_to(-14, -14); ctx.close_path(); ctx.fill()
    ctx.rectangle(-9, -16, 7, 16); ctx.rectangle(2, -16, 7, 16); ctx.fill()
    ctx.set_line_width(5); ctx.move_to(10, -42); ctx.line_to(26, -66 + 4 * math.sin(t * 12)); ctx.stroke()
    ctx.restore()
    hk = clamp((lt - 1.2) / 1.8)
    if hk > 0:
        ctx.save(); ctx.translate(250 + 380 * hk, 1500 - 420 * hk - 200 * math.sin(hk * math.pi)); ctx.rotate(hk * 10); ctx.scale(3.4, 3.4)
        ctx.save(); ctx.scale(13, 6); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore(); ctx.set_source_rgb(0.04, 0.03, 0.06); ctx.fill()
        ctx.restore()
    letterbox(ctx)
    a = clamp((lt - 0.8) / 0.6) * (1 - clamp((lt - 3.0) / 0.3))
    if a > 0:
        ctx.select_font_face(TITLE_FONT); ctx.set_font_size(62)
        s_ = "THEY GOT AWAY..."
        spacing = 4 + 8 * (1 - a)
        widths = [ctx.text_extents(ch)[4] for ch in s_]
        tw = sum(widths) + spacing * (len(s_) - 1)
        x = W / 2 - tw / 2
        for ch, wd in zip(s_, widths):
            ctx.move_to(x, 470); ctx.set_source_rgba(1, 0.95, 0.85, a); ctx.show_text(ch); x += wd + spacing
    flash(ctx, 1 - clamp(lt / 0.2), (0, 0, 0))
    flash(ctx, clamp((lt - 3.0) / 0.2), (0, 0, 0))

# ---------------- night cabin ----------------
def night_sky(c, t, moon=(820, 520)):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#0b1026')); g.add_color_stop_rgb(1, *hx('#24305e'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    rng = random.Random(5)
    for k in range(120):
        c.arc(rng.uniform(0, W), rng.uniform(0, H * 0.7), rng.uniform(0.8, 2.4), 0, 6.3)
        c.set_source_rgba(1, 1, 1, rng.uniform(0.3, 0.9)); c.fill()
    light(c, moon[0], moon[1], 420, (0.8, 0.85, 1), 0.35, cairo.OPERATOR_OVER)
    c.arc(*moon, 170, 0, 6.3); c.set_source_rgb(*hx('#f4f1de')); c.fill()
    for cx, cy, r in ((-50, 40, 30), (40, -60, 22), (60, 50, 16)):
        c.arc(moon[0] + cx, moon[1] + cy, r, 0, 6.3); c.set_source_rgba(0.75, 0.75, 0.7, 0.5); c.fill()

def cabin_bg(c, t, window_x=760):
    c.set_source_rgb(*hx('#3a3550')); c.paint()
    c.save(); c.translate(window_x, 760); c.scale(0.78, 1); c.arc(0, 0, 260, 0, 6.3); c.restore()
    c.save(); c.clip(); night_sky(c, t, (window_x + 60, 640))
    for k in range(3):
        x = ((t * -300 + k * 420) % 1300) - 200
        rrect(c, x, 860 + k * 50, 300, 60, 30); c.set_source_rgba(0.5, 0.55, 0.75, 0.5); c.fill()
    c.restore()
    c.save(); c.translate(window_x, 760); c.scale(0.78, 1); c.arc(0, 0, 260, 0, 6.3); c.restore()
    c.set_source_rgb(*hx('#d8d2c4')); c.set_line_width(36); c.stroke()
    c.rectangle(0, 0, W, 260); c.set_source_rgb(*hx('#2a2640')); c.fill()
    for x in (120, 960):
        c.arc(x, 250, 26, 0, 6.3); c.set_source_rgb(*hx('#ffe8b0')); c.fill()

def headrest(c, x, top=980):
    rrect(c, x - 230, top, 460, 1100, 90); c.set_source_rgb(*hx('#1d3557')); c.fill()
    rrect(c, x - 170, top + 30, 340, 160, 30); c.set_source_rgb(*hx('#f4f1e8')); c.fill()

def cabin_shot(ctx, t, f, talking, x=540, u=16, window_x=760, extra=None, mood_idle=None):
    bg = blurred(lambda c: (cabin_bg(c, t, window_x), headrest(c, x)), sigma=10)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    ff.pop('lips', None) if talking else None
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    big(ctx, ff, x, 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40, u, t, act=(extra or None))
    grade(ctx, (0.62, 0.62, 0.85), 1.0)
    light(ctx, x - 80, 640, 700, (1, 0.78, 0.45), 0.42)
    light(ctx, window_x, 760, 500, (0.55, 0.65, 1), 0.18)

def shot_cabin(ctx, lt, t, SID, LOLA, BAN, DUR, T0):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        night_sky(ctx, t, (560, 760))
        k = lt / 0.9
        plane_side(ctx, -300 + k * 1700, 800 + 40 * math.sin(k * 3), 1.4, -0.04)
        for k2 in range(3):
            x = ((t * -500 + k2 * 500) % 1500) - 300
            rrect(ctx, x, 1300 + k2 * 120, 520, 90, 45); ctx.set_source_rgba(0.3, 0.35, 0.55, 0.7); ctx.fill()
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        cabin_shot(ctx, t, SID, 1.0 <= lt <= 1.0 + DUR['sid1'], x=560, u=16, window_x=240, extra='point' if lt > 2.5 else None,
                   mood_idle='grin')
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['sid1'] + 0.2:
            subtitle(ctx, "Easy peasy! Nobody catches the Sly Family!", 1.0, who="BIG SID", col=hx('#ffd166'))
        return
    if lt < 5.3:
        k = (lt - 4.5) / 0.8
        bg = blurred(lambda c: cabin_bg(c, t, 300), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        ctx.rectangle(0, 1250, W, H); ctx.set_source_rgb(*hx('#4a4e69')); ctx.fill()
        big_dog(ctx, 620, 1600, 22, dict(BAN, wallet=k < 0.35), t, facing=-1)
        if k >= 0.35:
            kk = clamp((k - 0.35) / 0.4)
            ctx.save(); ctx.translate(360 - 60 * kk, 1250 + 380 * kk); ctx.rotate(kk * 0.8)
            rrect(ctx, -90, -55, 180, 110, 12); fill_stroke(ctx, hx('#5a3825'), 5); ctx.restore()
            if kk >= 1:
                map_piece(ctx, 300, 1520 - 120 * (k - 0.75) / 0.25, 1.4, glow_a=1.0)
        grade(ctx, (0.62, 0.62, 0.85), 1.0); light(ctx, 400, 1300, 700, (1, 0.8, 0.5), 0.35)
        letterbox(ctx)
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.3) / 3.2)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        cabin_shot(ctx, t, LOLA, 5.35 <= lt <= 5.35 + DUR['lola3'], x=520, u=16, window_x=840, extra='reach')
        map_piece(ctx, 520, 1420, 1.5, glow_a=0.5 + 0.3 * math.sin(t * 5))
        ctx.restore()
        letterbox(ctx)
        if 5.35 <= lt <= 5.35 + DUR['lola3'] + 0.2:
            subtitle(ctx, "Map piece number one! And look... a clue on the back.", 1.0, who="LOLA", col=hx('#c77dff'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        night_sky(ctx, t, (900, 300)); grade(ctx, (0.5, 0.5, 0.7), 1.0)
        light(ctx, 540, 1000, 800, (1, 0.8, 0.5), 0.5)
        flip = clamp(k / 0.5)
        sxs = abs(math.cos(flip * math.pi))
        ctx.save(); ctx.translate(540, 1000); ctx.scale(max(0.03, sxs) * (1.0 + 0.15 * k), 1.0 + 0.15 * k); ctx.translate(-540, -1000)
        if flip < 0.5:
            map_piece(ctx, 540, 1000, 3.2, glow_a=1.0)
        else:
            import ep5
            ep5.coaster_back(ctx, 540, 1000, 3.2)
        ctx.restore()
        letterbox(ctx)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    cabin_shot(ctx, t, SID, 9.45 <= lt <= 9.45 + DUR['sid3'], x=560, u=16, window_x=240, mood_idle='grin')
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['sid3'] + 0.3:
        subtitle(ctx, "A rollercoaster! Next stop... the theme park!", 1.0, who="BIG SID", col=hx('#ffd166'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
