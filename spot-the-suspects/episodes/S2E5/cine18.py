"""Cinematic outro shots for S2E5 (the library), built on cine17.py's toolkit.
Order: Pip's "Stop! Police!" close-up, a side-on chase past the bookcases, the gag (the librarian's huge "SHHHH!"
tips the first bookcase, which dominoes along the row until the last one lands on Pip; "Oops... sorry!"),
"THEY GOT AWAY..." as the crew roll down the library ramp on the book-return trolley at dusk, and the dialogue
on the trolley with the doubloon clue (an anchor: the harbour)."""
import math, random
import cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, TITLE_FONT, BODY_FONT
from ep4 import back_out, ease_out, ease_io, clamp
from rig import smooth
from overhead import BOIL
import cine
from cine import W, H, letterbox, subtitle, blurred, light, grade, flash, shake
from cine6 import big
import pirate
from pirate import parrot, doubloon, owl
from cine15 import sunset_sky

BOOKC = ['#9d0208', '#1d3557', '#2a9d8f', '#e9c46a', '#6a4c93', '#386641', '#bc6c25', '#e76f51', '#457b9d', '#f4a261', '#3d405b', '#81b29a']

def bookcase_side(c, x, y, w, h, sd=0, rows=5):
    """A tall bookcase seen from the front: wooden frame, shelves of spines. Bottom-left at (x, y)."""
    rrect(c, x, y - h, w, h, 6); c.set_source_rgb(*hx('#7f5539')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(6); c.stroke()
    r = random.Random(sd)
    rh = (h - 30) / rows
    for row in range(rows):
        yb = y - 15 - row * rh
        c.rectangle(x + 10, yb - 6, w - 20, 6); c.set_source_rgb(*hx('#5c3d2e')); c.fill()
        xx = x + 14
        while xx < x + w - 26:
            bw = r.uniform(12, 22); bh = rh * r.uniform(0.6, 0.88)
            c.rectangle(xx, yb - 6 - bh, bw, bh); c.set_source_rgb(*hx(r.choice(BOOKC))); c.fill_preserve()
            c.set_source_rgba(0, 0, 0, 0.35); c.set_line_width(1.5); c.stroke()
            if r.random() < 0.4:
                c.rectangle(xx, yb - 6 - bh * 0.78, bw, 3); c.set_source_rgba(1, 0.9, 0.5, 0.8); c.fill()
            xx += bw + 2

def library_pan(c, t, scroll=0.0, dusk=0.0):
    """Behind close-ups: a wall of tall bookcases with green reading lamps and a wooden floor."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#e9d8a6')); c.fill()
    off = scroll % 300
    for k in range(-1, 6):
        n = k + int(scroll // 300)
        bookcase_side(c, k * 300 - off + 10, 1080, 280, 860, sd=n % 9)
    c.rectangle(0, 1060, W, H - 1060); c.set_source_rgb(*hx('#a47148')); c.fill()
    for row, y in enumerate(range(1080, H, 46)):
        c.rectangle(0, y, W, 3); c.set_source_rgba(0, 0, 0, 0.2); c.fill()
        for x in range(-300 + (row % 3) * 110 - int(scroll) % 300, W + 300, 300):
            c.rectangle(x, y, 3, 46); c.fill()
    for k in range(-1, 6):
        x = k * 300 - (scroll * 0.7) % 300 + 150
        c.move_to(x, 0); c.line_to(x, 140); c.set_source_rgb(*INK); c.set_line_width(3); c.stroke()
        c.arc(x, 160, 34, math.pi, 2 * math.pi); c.set_source_rgb(*hx('#2d6a4f')); c.fill()
        light(c, x, 190, 160, (1, 0.9, 0.55), 0.35)
    if dusk > 0:
        c.rectangle(0, 0, W, H); c.set_source_rgba(0.12, 0.08, 0.25, 0.5 * dusk); c.fill()

market_pan = library_pan

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: market_pan(c, t, scroll=t * 30), sigma=14)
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

def shot_run(ctx, lt, t, BARNEY, MARGE, REDBEARD, PIP):
    """Side-on tracking shot past the bookcases: the crew leg it, Squawk flapping overhead with the doubloon."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: market_pan(c, t, scroll=scroll), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1520
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='point')
    big(ctx, dict(BARNEY, mood='grin', slip=0.0), 400, feet + 20, 5.6, t, view='side', facing=1, pose='run', walk=t * 12 + 2.0, stride=1.5)
    big(ctx, dict(MARGE, mood='grin'), 640, feet - 30, 5.0, t, view='side', facing=1, pose='run', walk=t * 11 + 1.0, stride=1.6)
    big(ctx, dict(REDBEARD, mood='grin'), 880, feet, 5.4, t, view='side', facing=1, pose='run', walk=t * 10, stride=1.5, act='cheer')
    fy = 720 + 40 * math.sin(t * 4)
    parrot(ctx, 660 + 60 * math.sin(t * 1.5), fy, 7.0, t, mode='fly', facing=1, has=True, sd=3)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

BC = [(680, 1), (500, 2), (320, 3)]          # bookcases (left edge x, seed), right to left
BC_W, BC_H = 150, 620

def _tip(lt, k):
    """Angle of bookcase k (0 = the one nearest the librarian): each starts as the one before it hits it."""
    t0 = 0.8 + 0.2 * k
    end = (-0.95, -1.15, -1.52)[k]
    if lt < t0:
        return 0.0
    q = clamp((lt - t0) / (0.75 - 0.1 * k))
    return end * q * q

def shot_gag(ctx, lt, t, PIP):
    """In the hushed library Pip skids to a stop by the bookcases; the librarian's enormous "SHHHHH!" blows the
    nearest bookcase over, it dominoes down the row and the last one lands on Pip, who ends up sitting in a heap
    of books with one on his head: "Oops... sorry!"."""
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: library_pan(c, t, scroll=600), sigma=8)
    land = 1.55
    ctx.save(); shake(ctx, t, 2 + (16 if land < lt < land + 0.3 else 0) + (5 if 0.55 < lt < 1.1 else 0))
    ctx.set_source_surface(bg); ctx.paint()
    floor = 1640; u = 5.4
    # the librarian at her desk on the right
    from crew2 import PIP as _p
    from overhead import SKINS, HAIRS
    lib = dict(skin=SKINS[0], hair=hx('#9e9e9e'), hstyle='bun', shirt=hx('#6d597a'), pants=hx('#3d405b'))
    sh = 0.5 < lt < 1.25
    big(ctx, dict(lib, mood=('o' if sh else 'grin')), 960, floor - 60, 5.0, t, view='front', act=('point' if sh else 'book'))
    rrect(ctx, 830, 1330, 280, 320, 12); ctx.set_source_rgb(*hx('#6b3e26')); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(6); ctx.stroke()
    rrect(ctx, 856, 1380, 228, 50, 8); ctx.set_source_rgb(*hx('#9d0208')); ctx.fill()
    text(ctx, "SILENCE", 970, 1406, 34, WHITE)
    # the shush: a cone of wind lines and the giant letters
    if 0.5 < lt < 1.3:
        a = clamp((lt - 0.5) / 0.1) * (1 - clamp((lt - 1.15) / 0.15))
        rng = random.Random(int(t * 15))
        ctx.set_source_rgba(1, 1, 1, 0.8 * a); ctx.set_line_width(7)
        for q in range(9):
            y0 = 1080 + rng.uniform(-80, 80) + q * 18
            x0 = 880 - rng.uniform(0, 60)
            ctx.move_to(x0, y0); ctx.line_to(x0 - rng.uniform(200, 420), y0 + rng.uniform(-60, 60))
        ctx.stroke()
        sc = 1 + 0.08 * math.sin(lt * 40)
        ctx.save(); ctx.translate(520, 860); ctx.rotate(-0.08); ctx.scale(sc * a, sc * a)
        text(ctx, "SHHHHHH!", 0, 0, 120, hx('#80ed99'), outline=INK, olw=14); ctx.restore()
    # Pip skids in from the left and stops in front of the row
    px = 150
    if lt < land:
        if lt < 0.55:
            x = -160 + (px + 160) * smooth(clamp(lt / 0.55))
            big(ctx, dict(PIP, mood='grin'), x, floor, u, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.6, act='point')
        else:
            big(ctx, dict(PIP, mood='o'), px, floor, u, t, view='front', act=('shrug' if lt > 1.15 else 'point'))
            if lt > 1.2:
                text(ctx, "!", px + 40, 1000, 120, YEL, outline=INK, olw=8)
    # the bookcases topple right to left, spilling books
    for k in range(2, -1, -1):
        x0, sd = BC[k]
        ang = _tip(lt, k)
        ctx.save(); ctx.translate(x0, floor); ctx.rotate(ang); ctx.translate(-x0, -floor)
        bookcase_side(ctx, x0, floor, BC_W, BC_H, sd=sd)
        ctx.restore()
        if ang < -0.05:
            rng = random.Random(sd * 11)
            for q in range(6):
                k2 = clamp((lt - 0.85 - 0.2 * k) / 0.5 - q * 0.05)
                bx = x0 + 40 - rng.uniform(60, 260) * k2
                by = floor - BC_H * 0.7 + rng.uniform(-100, 100) + 700 * k2 * k2
                if by < floor - 20:
                    ctx.save(); ctx.translate(bx, by); ctx.rotate(lt * 8 + q)
                    rrect(ctx, -22, -30, 44, 60, 4); ctx.set_source_rgb(*hx(BOOKC[(q + sd) % len(BOOKC)])); ctx.fill_preserve()
                    ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke(); ctx.restore()
    if lt >= land:
        # Pip sits dazed in a heap of books, one open on his head, stars circling
        big(ctx, dict(PIP, mood='o'), px + 70, floor + 10, u, t, view='front', pose='sit', act='shrug')
        rng = random.Random(7)
        for q in range(16):
            bx = px + 70 + rng.uniform(-220, 220); by = floor - rng.uniform(0, 90)
            ctx.save(); ctx.translate(bx, by); ctx.rotate(rng.uniform(-0.8, 0.8))
            rrect(ctx, -34, -22, 68, 44, 4); ctx.set_source_rgb(*hx(BOOKC[q % len(BOOKC)])); ctx.fill_preserve()
            ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke(); ctx.restore()
        hy = floor + 10 - u * 57 * 0.92
        ctx.save(); ctx.translate(px + 70, hy - 26)
        for s_ in (-1, 1):
            ctx.move_to(0, 0); ctx.line_to(s_ * 90, 34); ctx.line_to(s_ * 86, 46); ctx.line_to(0, 14); ctx.close_path()
            ctx.set_source_rgb(*hx('#fdf6e3')); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
        ctx.move_to(-92, 40); ctx.line_to(0, 8); ctx.line_to(92, 40); ctx.set_source_rgb(*hx('#9d0208')); ctx.set_line_width(9); ctx.stroke()
        ctx.restore()
        for q in range(3):
            a = t * 6 + q * 2.1
            text(ctx, "*", px + 70 + 130 * math.cos(a), hy - 90 + 30 * math.sin(a), 70, YEL, outline=INK, olw=5)
        if lt < land + 0.45:
            text(ctx, "THUD!", 640, 950, 140, hx('#ffd60a'), outline=INK, olw=12)
    ctx.restore()
    if land <= lt < land + 0.3:
        flash(ctx, 0.5 * (1 - (lt - land) / 0.3))
    letterbox(ctx)
    if 0.55 < lt < 1.25:
        subtitle(ctx, "SHHHHHH!", 1.0, who="THE LIBRARIAN", col=hx('#c77dff'))
    elif 1.7 < lt < 2.75:
        subtitle(ctx, "Oops... sorry!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def trolley_side(c, x, y, s, t, crew=True, rim=0.0, tilt=0.0):
    """The book-return trolley side-on, rolling right: Redbeard rides the back step holding the handle, Marge and
    Barney sit in the box among the books. (x, y) = the wheels' ground point."""
    from crew2 import REDBEARD, MARGE, BARNEY
    c.save(); c.translate(x, y); c.rotate(tilt)
    sp = t * 14
    if crew:
        big(c, dict(REDBEARD, mood='grin'), -260 * s, -40 * s, 3.4 * s, t, view='side', facing=1, act='cheer')
        big(c, dict(MARGE, mood='grin'), -60 * s, -150 * s, 3.0 * s, t, act='wave')
        big(c, dict(BARNEY, mood='grin', slip=0.0), 130 * s, -140 * s, 3.0 * s, t, act='cheer')
    c.scale(s, s)
    for wx in (-180, 180):
        c.arc(wx, -22, 22, 0, 6.3); c.set_source_rgb(*INK); c.fill()
        c.move_to(wx - 16 * math.cos(sp), -22 - 16 * math.sin(sp)); c.line_to(wx + 16 * math.cos(sp), -22 + 16 * math.sin(sp))
        c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(4); c.stroke()
    c.move_to(-230, -40); c.line_to(-230, -40); c.rectangle(-236, -60, 16, 20); c.set_source_rgb(*hx('#6c757d')); c.fill()
    c.move_to(-210, -250); c.line_to(-250, -280); c.set_source_rgb(*hx('#343a40')); c.set_line_width(12); c.stroke()
    r = random.Random(3)
    for q in range(9):
        c.save(); c.translate(-170 + q * 40, -250 + r.uniform(-8, 8)); c.rotate(r.uniform(-0.4, 0.4))
        rrect(c, -14, -24, 28, 48, 3); c.set_source_rgb(*hx(BOOKC[q % len(BOOKC)])); c.fill_preserve()
        c.set_source_rgb(*INK); c.set_line_width(3); c.stroke(); c.restore()
    rrect(c, -210, -250, 420, 210, 14); c.set_source_rgb(*hx('#d4a373')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(8); c.stroke()
    for q in range(1, 4):
        c.move_to(-200, -250 + q * 52); c.line_to(200, -250 + q * 52)
    c.set_source_rgba(0, 0, 0, 0.25); c.set_line_width(4); c.stroke()
    rrect(c, -150, -180, 300, 64, 10); c.set_source_rgb(*hx('#1d3557')); c.fill()
    c.restore()
    c.save(); c.translate(x, y); c.rotate(tilt)
    text(c, "BOOK RETURNS", 0, -148 * s, 40 * s, WHITE)
    c.restore()
    if rim > 0:
        light(c, x, y - 220 * s, 420 * s, (1, 0.8, 0.5), rim)

def street_scene(c, t, scroll=0.0):
    sunset_sky(c, t, sun=(760, 980), dusk=0.25)
    # rooftops of the market street in silhouette, lamps coming on
    r = random.Random(5)
    for k in range(-1, 9):
        x = k * 150 - (scroll * 0.3) % 150; h_ = 200 + r.uniform(0, 160)
        c.rectangle(x, 1080 - h_, 140, h_); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        for q in range(2):
            c.rectangle(x + 24 + q * 56, 1080 - h_ + 40, 30, 40); c.set_source_rgba(1, 0.85, 0.5, 0.8); c.fill()
    c.rectangle(0, 1080, W, H - 1080); c.set_source_rgb(*hx('#4a4e69')); c.fill()
    for k in range(-1, 6):
        x = k * 260 - scroll % 260
        c.rectangle(x, 760, 10, 320); c.set_source_rgb(*hx('#22223b')); c.fill()
        light(c, x + 5, 760, 120, (1, 0.85, 0.5), 0.35)
    c.rectangle(0, 1240, W, 10); c.set_source_rgba(1, 1, 1, 0.25); c.fill()

RAMP = ((430, 1150), (780, 1320))

def library_front(c):
    """The library's classical front at the left: steps, columns, CITY LIBRARY, and the ramp down to the street."""
    c.rectangle(-20, 560, 380, 600); c.set_source_rgb(*hx('#cbbfa8')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(6); c.stroke()
    c.move_to(-30, 560); c.line_to(170, 430); c.line_to(370, 560); c.close_path(); c.set_source_rgb(*hx('#ddd3bf')); c.fill_preserve(); c.stroke()
    for q in range(4):
        c.rectangle(10 + q * 90, 640, 34, 500); c.set_source_rgb(*hx('#e9e2d0')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(4); c.stroke()
    c.rectangle(-20, 580, 380, 50); c.set_source_rgb(*hx('#b5a88f')); c.fill()
    text(c, "CITY LIBRARY", 170, 606, 34, hx('#2b2d42'))
    c.rectangle(110, 900, 120, 250); c.set_source_rgb(*hx('#ffd166')); c.fill()
    light(c, 170, 1020, 300, (1, 0.85, 0.5), 0.35)
    (ax, ay), (bx, by) = RAMP
    c.move_to(ax - 40, ay); c.line_to(bx, by); c.line_to(bx, by + 40); c.line_to(ax - 40, ay + 40); c.close_path()
    c.set_source_rgb(*hx('#8d99ae')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(5); c.stroke()
    c.move_to(ax - 40, ay - 60); c.line_to(bx, by - 60); c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(6); c.stroke()

def shot_escape(ctx, lt, t, PIP):
    """THEY GOT AWAY...: at dusk the crew roll down the library ramp on the book-return trolley and off along the
    street; Pip sits in the doorway with the open book still on his head."""
    BOIL['f'] = int(t * 10)
    street_scene(ctx, t, scroll=0.0)
    library_front(ctx)
    big(ctx, dict(PIP, mood='o'), 170, 1150, 2.6, t, view='front', pose='sit', act='shrug')
    hy = 1150 - 2.6 * 57 * 0.92
    ctx.save(); ctx.translate(170, hy - 12)
    for s_ in (-1, 1):
        ctx.move_to(0, 0); ctx.line_to(s_ * 44, 16); ctx.line_to(s_ * 42, 22); ctx.line_to(0, 7); ctx.close_path()
        ctx.set_source_rgb(*hx('#fdf6e3')); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    ctx.restore()
    (ax, ay), (bx, by) = RAMP
    k = clamp((lt - 0.1) / 2.9)
    d = k * k * 1100
    ramp_len = bx - ax
    if d < ramp_len:
        x = ax + d; y = ay + (by - ay) * d / ramp_len; tilt = math.atan2(by - ay, bx - ax)
    else:
        x = bx + (d - ramp_len); y = by + 1; tilt = 0.0
    trolley_side(ctx, x, y, 0.75, t, rim=0.4, tilt=tilt)
    parrot(ctx, x + 60 + 20 * math.sin(t * 3), y - 360, 5.0, t, mode='fly', facing=1, has=True, sd=3)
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
            ctx.move_to(x, 330); ctx.set_source_rgba(1, 0.95, 0.85, a); ctx.show_text(ch); x += wd + spacing
    flash(ctx, 1 - clamp(lt / 0.2), (0, 0, 0))
    flash(ctx, clamp((lt - 3.0) / 0.3), (0, 0, 0))

# ---------------- on the trolley ----------------
def ride_bg(c, t):
    """Close-up background: the dusk street streaming past behind the riders."""
    street_scene(c, t, scroll=t * 700)

def ride_shot(ctx, t, f, talking, x=540, u=16, extra=None, mood_idle=None, coin=None, lx=760, prop=None):
    bg = blurred(lambda c: ride_bg(c, t), sigma=9)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    bob = 6 * abs(math.sin(t * 5))
    ctx.save(); ctx.translate(0, bob)
    feet = 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40
    big(ctx, ff, x, feet, u, t, act=(extra or None))
    if prop:
        prop(ctx)
    if coin:
        doubloon(ctx, coin[0], coin[1], coin[2], t, glow=0.7)
    ctx.restore()
    # the cargo box rim along the bottom
    rrect(ctx, -20, 1560, W + 40, 400, 20); ctx.set_source_rgb(*hx('#d4a373')); ctx.fill_preserve()
    ctx.set_source_rgb(*INK); ctx.set_line_width(10); ctx.stroke()
    ctx.rectangle(0, 1560, W, 40); ctx.set_source_rgb(*hx('#9c6644')); ctx.fill()
    for q in range(7):
        ctx.save(); ctx.translate(60 + q * 160, 1570); ctx.rotate(0.25 * math.sin(q * 2.3))
        rrect(ctx, -40, -60, 80, 70, 5); ctx.set_source_rgb(*hx(BOOKC[q % len(BOOKC)])); ctx.fill_preserve()
        ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke(); ctx.restore()
    grade(ctx, (1.0, 0.85, 0.7), 0.5)
    light(ctx, lx, 640, 700, (1, 0.75, 0.45), 0.25)

def shot_trolley(ctx, lt, t, RB, MG, BN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        street_scene(ctx, t, scroll=lt * 500)
        trolley_side(ctx, 300 + lt * 380, 1300, 0.85, t)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        ride_shot(ctx, t, RB, 1.0 <= lt <= 1.0 + DUR['redK'], x=540, u=15, extra='cheer', mood_idle='grin', lx=240)
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['redK'] + 0.3:
            subtitle(ctx, "Arr! Squawk plucked it off the top shelf! Good bird!", 1.0, who="CAPTAIN REDBEARD", col=hx('#ff6b6b'))
        return
    if lt < 5.6:
        bg = blurred(lambda c_: ride_bg(c_, t), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.06
        ctx.save(); ctx.translate(500, 1500); ctx.rotate(wig)
        cine.STY['lwk'] = 0.25
        parrot(ctx, 0, 0, 26, t, mode='perch', facing=1, has=False, sd=3)
        doubloon(ctx, 300, -420, 95, t, glow=0.8)
        cine.STY['lwk'] = 1.0
        ctx.restore()
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 900 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        grade(ctx, (1.0, 0.85, 0.7), 0.5)
        letterbox(ctx)
        if 4.65 <= lt <= 4.65 + DUR['sqK'] + 0.3:
            subtitle(ctx, "Shiny! Shiny!", 1.0, who="SQUAWK", col=hx('#80ed99'))
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.6) / 2.9)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        ride_shot(ctx, t, MG, 5.75 <= lt <= 5.75 + DUR['margeK'], x=540, u=16, extra='point', mood_idle='grin',
                  coin=(800, 720, 64), lx=260)
        ctx.restore()
        letterbox(ctx)
        if 5.75 <= lt <= 5.75 + DUR['margeK'] + 0.3:
            subtitle(ctx, "Look! There is a picture on the back!", 1.0, who="FIRST MATE MARGE", col=hx('#48cae4'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        ctx.set_source_rgb(*hx('#22223b')); ctx.paint()
        light(ctx, 540, 1000, 800, (1, 0.85, 0.55), 0.5)
        fl = smooth(clamp(k / 0.6))
        sx = abs(math.cos(fl * math.pi))
        ctx.save(); ctx.translate(540, 1000); ctx.scale(max(0.03, sx), 1)
        doubloon(ctx, 0, 0, 300, t, pic=('anchor' if fl > 0.5 else None), glow=0.8)
        ctx.restore()
        letterbox(ctx)
        flash(ctx, (1 - clamp((k - 0.6) / 0.15)) * (1 if k > 0.6 else 0) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    ride_shot(ctx, t, dict(BN, slip=0.0), 9.45 <= lt <= 9.45 + DUR['barnK'], x=540, u=19, extra='point', mood_idle='grin', lx=760)
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['barnK'] + 0.3:
        subtitle(ctx, "An anchor... the next one is at the harbour!", 1.0, who="LITTLE BARNEY", col=hx('#ffd60a'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
