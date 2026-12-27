"""Cinematic outro shots for S2E4 (the food market), built on cine.py / cine16.py's toolkit.
Order: Pip's "Stop! Police!" close-up, a side-on chase past the market stalls, the gag (Barney bumps the melon
pyramid as he runs past, the melons roll straight at Pip, he log-rolls on them and lands with a melon on his head),
"THEY GOT AWAY..." as the crew pedal off on the delivery tricycle at dusk, and the dialogue on the trike with the
doubloon clue (an open book: the library)."""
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
from pirate import parrot, doubloon, teapot, cheese, melon
from cine15 import sunset_sky

AWN = [('#2d6a4f', '#f1faee'), ('#ff70a6', '#fff0f6'), ('#bc6c25', '#fefae0'), ('#ffd166', '#fffbe6'), ('#e76f51', '#fff3e6')]
GOODS = ['#f77f00', '#d62828', '#ffd166', '#80b918', '#ff4d6d', '#d4a373', '#ffb703']

def stall_side(c, x, y, w, k, sd=0):
    """A market stall seen from the front: striped awning, counter heaped with produce."""
    c1, c2 = AWN[k % len(AWN)]
    n = 6; sw = w / n
    for q in range(n):
        c.move_to(x + q * sw, y); c.line_to(x + (q + 1) * sw, y); c.line_to(x + (q + 1) * sw + 20, y + 120); c.line_to(x + q * sw + 20, y + 120)
        c.close_path(); c.set_source_rgb(*hx(c1 if q % 2 == 0 else c2)); c.fill()
        c.new_sub_path(); c.arc(x + q * sw + sw / 2 + 20, y + 120, sw / 2, 0, math.pi); c.set_source_rgb(*hx(c1 if q % 2 == 0 else c2)); c.fill()
    c.rectangle(x + 10, y + 120, 10, 420); c.rectangle(x + w + 10, y + 120, 10, 420); c.set_source_rgb(*hx('#5c4033')); c.fill()
    rrect(c, x, y + 380, w + 30, 160, 10); c.set_source_rgb(*hx('#8d6e4f')); c.fill()
    r = random.Random(sd)
    for q in range(int(w / 30)):
        for row in range(2):
            c.arc(x + 26 + q * 30 + row * 15, y + 370 - row * 24, 17, 0, 6.3)
            c.set_source_rgb(*hx(GOODS[(k * 3 + q + row) % len(GOODS)])); c.fill_preserve()
            c.set_source_rgba(0, 0, 0, 0.35); c.set_line_width(2); c.stroke()

def market_pan(c, t, scroll=0.0, dusk=0.0):
    """Behind close-ups: a row of market stalls under a pale sky, bunting overhead."""
    g = cairo.LinearGradient(0, 0, 0, 1300)
    g.add_color_stop_rgb(0, *hx('#a9d6e5')); g.add_color_stop_rgb(1, *hx('#fefae0'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    off = scroll % 360
    for k in range(-1, 5):
        stall_side(c, k * 360 - off, 520, 300, (k + int(scroll // 360)) % 5, sd=k + int(scroll // 360))
    c.rectangle(0, 1060, W, H - 1060); c.set_source_rgb(*hx('#b9ae9b')); c.fill()
    for row, y in enumerate(range(1070, H, 50)):
        for x in range(-80 + (row % 2) * 40 - int(scroll) % 80, W + 80, 80):
            rrect(c, x + 3, y + 3, 74, 44, 8); c.set_source_rgb(*hx('#c9bfae')); c.fill()
    for k in range(-1, 14):
        x = k * 90 - (scroll * 0.5) % 90
        c.move_to(x, 300); c.line_to(x + 45, 360); c.line_to(x + 90, 300); c.close_path()
        c.set_source_rgb(*hx(['#e63946', '#ffd60a', '#4cc9f0', '#80ed99'][(k + int(scroll * 0.5 // 90)) % 4])); c.fill()
    c.move_to(0, 300); c.line_to(W, 300); c.set_source_rgb(*hx('#343a40')); c.set_line_width(3); c.stroke()
    if dusk > 0:
        c.rectangle(0, 0, W, H); c.set_source_rgba(0.12, 0.08, 0.25, 0.5 * dusk); c.fill()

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
    """Side-on tracking shot past the stalls: the crew leg it (Redbeard holding up the doubloon), Squawk with the teapot."""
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
    doubloon(ctx, 916, feet - 440, 26, t, glow=0.6)
    fy = 720 + 40 * math.sin(t * 4)
    parrot(ctx, 660 + 60 * math.sin(t * 1.5), fy, 7.0, t, mode='fly', facing=1, has='teapot', sd=3)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

MEL0 = [(830 + (q % 4) * 70 + (q // 4) * 35, 1330 - (q // 4) * 62) for q in range(9)]

def shot_gag(ctx, lt, t, PIP, BN):
    """Barney bumps the melon stall as he runs past; the pyramid tumbles and the melons roll straight at Pip,
    who scrambles on top of them ('WHOA!'), flips over ('BONK!') and ends up sitting with a melon on his head."""
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: market_pan(c, t, scroll=900), sigma=6)
    land = 1.55
    ctx.save(); shake(ctx, t, 3 + (14 if land < lt < land + 0.3 else 0))
    ctx.set_source_surface(bg); ctx.paint()
    floor = 1640; u = 5.4
    # the melon stall on the right (crisp), its sign, and the pyramid until it topples
    rrect(ctx, 760, 1370, 320, 280, 14); ctx.set_source_rgb(*hx('#2d6a4f')); ctx.fill()
    rrect(ctx, 790, 1420, 260, 60, 10); ctx.set_source_rgb(*hx('#ffd60a')); ctx.fill()
    text(ctx, "MELONS!", 920, 1452, 40, hx('#2d6a4f'))
    bump = 0.25
    for q, (mx, my) in enumerate(MEL0):
        if lt < bump:
            melon(ctx, mx, my, 34)
    # Barney dashes past the stall and clips it
    if lt < 0.6:
        bx = 560 + 900 * lt
        big(ctx, dict(BN, mood='grin', slip=0.2), bx, floor + 10, 5.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.5)
        if bump - 0.05 < lt < bump + 0.3:
            text(ctx, "BUMP!", 820, 1200, 80, YEL, outline=INK, olw=10)
    # the melons tumble off and roll left across the floor
    rolling = []
    if lt >= bump:
        for q, (mx, my) in enumerate(MEL0):
            k = lt - bump - q * 0.03
            if k < 0:
                melon(ctx, mx, my, 34); continue
            fall = min(1.0, k / 0.25)
            x = mx - 800 * k - 25 * q * min(1, k)
            y = my + (floor - 34 - my) * fall * fall
            if k > 0.25:
                y = floor - 34 - 30 * abs(math.sin((k - 0.25) * 9 + q))
            if x > -60:
                rolling.append((x, y, -k * 18))
    for (x, y, a) in rolling:
        melon(ctx, x, y, 34, ang=a)
    # Pip: runs in, lands on the melons, scrambles, flips, sits with a melon helmet
    px = 380
    if lt < 0.85:
        x = -150 + (px + 150) * smooth(clamp(lt / 0.85))
        big(ctx, dict(PIP, mood='grin' if lt < 0.6 else 'o'), x, floor, u, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.6, act='point')
    elif lt < 1.35:
        x = px - 60 * (lt - 0.85)
        bob = 30 * abs(math.sin(lt * 18))
        big(ctx, dict(PIP, mood='o'), x, floor - 60 - bob, u, t, view='side', facing=1, pose='run', walk=t * 30, stride=1.9, act='shrug')
        text(ctx, "WHOA!", 300, 900, 100, YEL, outline=INK, olw=10)
    elif lt < land:
        k = (lt - 1.35) / (land - 1.35)
        ctx.save(); ctx.translate(px - 30, floor - 60 * (1 - k)); ctx.rotate(-math.pi * 1.6 * k)
        big(ctx, dict(PIP, mood='o'), 0, 0, u, t, view='side', facing=1, pose='jump')
        ctx.restore()
    else:
        big(ctx, dict(PIP, mood='o'), px - 30, floor + 10, u, t, view='front', pose='sit', act='shrug')
        hy = floor + 10 - u * 57 * 0.92
        melon(ctx, px - 30, hy - 8, 58)
        for q in range(3):
            a = t * 6 + q * 2.1
            text(ctx, "*", px - 30 + 120 * math.cos(a), hy - 60 + 30 * math.sin(a), 70, YEL, outline=INK, olw=5)
        if lt < land + 0.45:
            text(ctx, "BONK!", 600, 950, 130, hx('#80ed99'), outline=INK, olw=12)
    ctx.restore()
    if land <= lt < land + 0.3:
        flash(ctx, 0.5 * (1 - (lt - land) / 0.3))
    letterbox(ctx)
    if 1.2 < lt < 2.7:
        subtitle(ctx, "Who left these melons here?!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def trike_side(c, x, y, s, t, crew=True, rim=0.0, pedal=True):
    """The delivery tricycle side-on, moving right: cargo box in front (crew inside), rider on the saddle behind."""
    from crew2 import REDBEARD, MARGE, BARNEY
    c.save(); c.translate(x, y); c.scale(s, s)
    sp = t * 10 if pedal else 0
    for wx in (-230, 170):
        c.arc(wx, 0, 70, 0, 6.3); c.set_source_rgb(*INK); c.set_line_width(14); c.stroke()
        for q in range(4):
            a = sp + q * math.pi / 4
            c.move_to(wx - 64 * math.cos(a), -64 * math.sin(a)); c.line_to(wx + 64 * math.cos(a), 64 * math.sin(a))
        c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(4); c.stroke()
    c.move_to(-230, 0); c.line_to(-110, -40); c.line_to(-60, -150); c.move_to(-110, -40); c.line_to(40, -60)
    c.set_source_rgb(*hx('#2a9d8f')); c.set_line_width(14); c.stroke()
    c.restore()
    if crew:
        big(c, dict(REDBEARD, mood='grin'), x - 90 * s, y - 40 * s, 3.4 * s, t, view='side', facing=1, pose='run', walk=sp * 0.3, stride=0.8)
        big(c, dict(MARGE, mood='grin'), x + 110 * s, y - 120 * s, 3.0 * s, t, act='wave')
        big(c, dict(BARNEY, mood='grin', slip=0.0), x + 250 * s, y - 110 * s, 3.0 * s, t, act='cheer')
    c.save(); c.translate(x, y); c.scale(s, s)
    rrect(c, 30, -230, 300, 190, 16); c.set_source_rgb(*hx('#ffd166')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(8); c.stroke()
    c.rectangle(30, -230, 300, 26); c.set_source_rgb(*hx('#2a9d8f')); c.fill()
    for q in range(3):
        c.arc(80 + q * 60, -250, 26, 0, 6.3); c.set_source_rgb(*hx('#52b788')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(4); c.stroke()
    c.restore()
    text(c, "FRESH VEG", x + 180 * s, y - 120 * s, 46 * s, hx('#2d6a4f'))
    if rim > 0:
        light(c, x + 160 * s, y - 220 * s, 420 * s, (1, 0.8, 0.5), rim)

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

def shot_escape(ctx, lt, t, PIP):
    """THEY GOT AWAY...: the crew pedal off down the market street at dusk on the delivery trike; Pip sits in the road
    with the melon still on his head."""
    BOIL['f'] = int(t * 10)
    street_scene(ctx, t, scroll=0.0)
    # Pip in the road, melon helmet
    big(ctx, dict(PIP, mood='o'), 190, 1300, 2.6, t, view='front', pose='sit', act='shrug')
    melon(ctx, 190, 1300 - 2.6 * 57 * 0.92 - 4, 28)
    k = clamp((lt - 0.1) / 3.0)
    sx_ = 520 + 560 * k * k
    trike_side(ctx, sx_, 1300, 0.85, t, rim=0.4)
    parrot(ctx, sx_ + 80 + 20 * math.sin(t * 3), 820, 5.0, t, mode='fly', facing=1, has='teapot', sd=3)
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

# ---------------- on the trike ----------------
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
    rrect(ctx, -20, 1560, W + 40, 400, 20); ctx.set_source_rgb(*hx('#ffd166')); ctx.fill_preserve()
    ctx.set_source_rgb(*INK); ctx.set_line_width(10); ctx.stroke()
    ctx.rectangle(0, 1560, W, 50); ctx.set_source_rgb(*hx('#2a9d8f')); ctx.fill()
    grade(ctx, (1.0, 0.85, 0.7), 0.5)
    light(ctx, lx, 640, 700, (1, 0.75, 0.45), 0.25)

def shot_trike(ctx, lt, t, RB, MG, BN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        street_scene(ctx, t, scroll=lt * 500)
        trike_side(ctx, 240 + lt * 380, 1300, 0.85, t)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        ride_shot(ctx, t, RB, 1.0 <= lt <= 1.0 + DUR['redK'], x=500, u=15, extra='cheer', mood_idle='grin',
                  coin=(760, 560, 60), lx=240, prop=lambda c: cheese(c, 230, 1450, 120, col=hx('#ffe066'), bite=True))
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['redK'] + 0.3:
            subtitle(ctx, "Arr! It was in the cheese all along! Delicious!", 1.0, who="CAPTAIN REDBEARD", col=hx('#ff6b6b'))
        return
    if lt < 5.6:
        bg = blurred(lambda c_: ride_bg(c_, t), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.06
        ctx.save(); ctx.translate(500, 1500); ctx.rotate(wig)
        cine.STY['lwk'] = 0.25
        parrot(ctx, 0, 0, 26, t, mode='perch', facing=1, has=False, sd=3)
        teapot(ctx, 290, -260, 30.0, t)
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
        doubloon(ctx, 0, 0, 300, t, pic=('book' if fl > 0.5 else None), glow=0.8)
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
        subtitle(ctx, "A book... the next one is at the library!", 1.0, who="LITTLE BARNEY", col=hx('#ffd60a'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
