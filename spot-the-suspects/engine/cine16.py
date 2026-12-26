"""Cinematic outro shots for S2E3 (the aquarium), built on cine.py / cine15.py's toolkit.
Order: Pip's "Stop! Police!" close-up, a side-on chase past the big tank windows, the gag (Pip skids into the dolphin
show's splash zone and two dolphins soak him: fish on his hat), "THEY GOT AWAY..." as the crew dive off in the orange
tour submarine at sunset, and the dialogue inside the sub with the doubloon clue (pumpkins and apples: the food market)."""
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
from pirate import parrot, doubloon, shell, dolphin, shark, fish
from cine15 import police_hat, sunset_sky

FC = ['#ffd60a', '#ff9f1c', '#e63946', '#4cc9f0', '#80ed99', '#f72585', '#ffffff']

def tank_water(c, x, y, w, h, t, scroll=0.0, sd=1, n=14):
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, *hx('#03304f')); g.add_color_stop_rgb(1, *hx('#0a7fb0'))
    c.save(); c.rectangle(x, y, w, h); c.clip()
    c.rectangle(x, y, w, h); c.set_source(g); c.fill()
    for k in range(6):
        bx = x + ((k * 210 - scroll * 0.6) % (w + 300)) - 150
        c.move_to(bx, y); c.line_to(bx + 120, y); c.line_to(bx + 260, y + h); c.line_to(bx + 140, y + h); c.close_path()
    c.set_source_rgba(0.8, 0.95, 1, 0.07); c.fill()
    r = random.Random(sd)
    for k in range(n):
        fx = x + ((r.uniform(0, w + 300) + t * r.uniform(40, 120) - scroll * 0.4) % (w + 300)) - 150
        fy = y + r.uniform(0.1, 0.9) * h + 12 * math.sin(t * 2 + k)
        fish(c, fx, fy, r.uniform(5, 9), hx(FC[k % len(FC)]), facing=1, t=t, sd=k)
    for k in range(3):
        sx_ = x + ((k * 600 + t * 90 - scroll * 0.3) % (w + 900)) - 450
        shark(c, sx_, y + h * (0.3 + 0.25 * k), 7.5, facing=1, sd=k, t=t)
    for k in range(14):
        c.new_sub_path(); c.arc(x + (k * 97) % w, y + h - ((t * 120 + k * 61) % h), 4 + k % 4, 0, 6.3)
    c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(2); c.stroke()
    c.restore()

def aqua_pan(c, t):
    """Behind Pip's close-up: the shark-tank glass, glowing blue."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#0b1d33')); c.fill()
    tank_water(c, 0, 200, W, 1100, t, scroll=t * 40, sd=3, n=18)
    c.rectangle(0, 1300, W, H - 1300); c.set_source_rgb(*hx('#1d3557')); c.fill()
    c.rectangle(0, 1300, W, 20); c.set_source_rgb(*hx('#adb5bd')); c.fill()

def chase_bg(c, scroll, t=0.0):
    """Side-on along the aquarium hall: big tank windows racing past, a blue carpet floor."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#14213d')); c.fill()
    off = scroll * 0.7
    for k in range(-1, 4):
        x = k * 520 - off % 520
        rrect(c, x + 30, 420, 460, 760, 40); c.set_source_rgb(*hx('#0b1d33')); c.fill()
        c.save(); rrect(c, x + 44, 434, 432, 732, 32); c.clip()
        tank_water(c, x + 44, 434, 432, 732, t, scroll=scroll * 0.2, sd=7 + (k % 3), n=6)
        c.restore()
    c.rectangle(0, 1200, W, H - 1200); c.set_source_rgb(*hx('#1d3557')); c.fill()
    c.rectangle(0, 1200, W, 14); c.set_source_rgb(*hx('#48cae4')); c.fill()
    for k in range(-1, 10):
        x = k * 140 - scroll % 140
        c.move_to(x, 1400 + (k % 3) * 120); c.line_to(x + 90, 1400 + (k % 3) * 120)
    c.set_source_rgba(0.3, 0.8, 0.95, 0.35); c.set_line_width(4); c.stroke()

def sub_side(c, x, y, s, t, crew=None, rim=0.0):
    """The orange tour submarine side-on, centred at (x, y). crew: optional callable drawing heads in the hatch."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(-300, 0); c.curve_to(-300, -120, 300, -120, 330, 0); c.curve_to(300, 120, -300, 120, -300, 0); c.close_path()
    c.set_source_rgb(*hx('#f77f00')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(8); c.stroke()
    c.move_to(-280, 30); c.curve_to(-200, 80, 200, 80, 300, 30); c.set_source_rgba(0, 0, 0, 0.18); c.set_line_width(26); c.stroke()
    rrect(c, -70, -200, 150, 110, 24); c.set_source_rgb(*hx('#f77f00')); c.fill_preserve(); c.set_source_rgb(*INK); c.set_line_width(7); c.stroke()
    c.rectangle(-10, -270, 12, 75); c.set_source_rgb(*INK); c.fill()
    c.rectangle(-10, -270, 50, 12); c.fill()
    for q in range(4):
        c.arc(-190 + q * 120, -6, 34, 0, 6.3); c.set_source_rgb(*hx('#caf0f8')); c.fill_preserve()
        c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(10); c.stroke()
    c.move_to(-300, 0); c.line_to(-380, -70); c.line_to(-380, 70); c.close_path(); c.set_source_rgb(*hx('#d62828')); c.fill()
    pr = t * 20
    for q in range(3):
        a = pr + q * 2.09
        c.move_to(-390, 0); c.line_to(-390 + 10 * math.cos(a), 60 * math.sin(a)); c.set_source_rgb(*INK); c.set_line_width(12); c.stroke()
    c.restore()
    text(c, "SUB TOURS", x + 40 * s, y + 70 * s, 44 * s, WHITE, outline=INK, olw=max(2, 6 * s))
    if rim > 0:
        light(c, x + 120 * s, y - 60 * s, 420 * s, (1, 0.8, 0.5), rim)

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: aqua_pan(c, t), sigma=14)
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
    """Side-on tracking shot past the tank windows: the crew leg it (Barney holding up the doubloon), Squawk overhead."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: chase_bg(c, scroll, t), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1520
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='point')
    big(ctx, dict(MARGE, mood='grin'), 420, feet - 30, 5.0, t, view='side', facing=1, pose='run', walk=t * 11 + 1.0, stride=1.6)
    big(ctx, dict(REDBEARD, mood='o'), 660, feet, 5.4, t, view='side', facing=1, pose='run', walk=t * 10, stride=1.5)
    big(ctx, dict(BARNEY, mood='grin', slip=0.0), 880, feet + 20, 5.6, t, view='side', facing=1, pose='run', walk=t * 12 + 2.0, stride=1.5,
        act='cheer')
    doubloon(ctx, 924, feet - 400, 24, t, glow=0.6)
    fy = 700 + 40 * math.sin(t * 4)
    parrot(ctx, 760 + 60 * math.sin(t * 1.5), fy, 7.0, t, mode='fly', facing=1, has='shell', sd=3)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

def show_bg(c, t):
    """The dolphin show: tiered seats behind, the pool's glass wall in front."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#14213d')); c.fill()
    for row in range(4):
        for k in range(-1, 16):
            x = k * 80 + (row % 2) * 40
            c.arc(x, 420 + row * 90, 30, 0, 6.3)
            c.set_source_rgb(*hx(['#4cc9f0', '#ffd60a', '#f72585', '#2a9d8f', '#e63946', '#adb5bd'][(k + row * 2) % 6])); c.fill()
            c.arc(x, 420 + row * 90 - 40, 18, 0, 6.3); c.set_source_rgb(*hx('#e0ac69')); c.fill()
    c.rectangle(0, 760, W, 30); c.set_source_rgb(*hx('#e9ecef')); c.fill()
    g = cairo.LinearGradient(0, 790, 0, 1300)
    g.add_color_stop_rgb(0, *hx('#48cae4')); g.add_color_stop_rgb(1, *hx('#0077b6'))
    c.rectangle(0, 790, W, 510); c.set_source(g); c.fill()
    for k in range(10):
        c.move_to(0, 800 + k * 50)
        for x in range(0, W + 40, 40):
            c.line_to(x, 800 + k * 50 + 6 * math.sin(x * 0.02 + t * 2 + k))
        c.set_source_rgba(1, 1, 1, 0.12); c.set_line_width(2); c.stroke()
    c.rectangle(0, 1300, W, H - 1300); c.set_source_rgb(*hx('#dee2e6')); c.fill()
    c.rectangle(0, 1300, W, 16); c.set_source_rgb(*hx('#e63946')); c.fill()
    rrect(c, 640, 1330, 380, 70, 18); c.set_source_rgb(*hx('#e63946')); c.fill()
    text(c, "SPLASH ZONE!", 830, 1366, 40, WHITE)

def shot_gag(ctx, lt, t, PIP, RB):
    """Pip skids into the dolphin show's splash zone; two dolphins leap and a huge wave soaks him (fish on his hat)."""
    BOIL['f'] = int(t * 10)
    bgs = blurred(lambda c: show_bg(c, t), sigma=6)
    hit = 1.05
    ctx.save(); shake(ctx, t, 3 + (14 if hit < lt < hit + 0.3 else 0))
    ctx.set_source_surface(bgs); ctx.paint()
    floor = 1640; u = 5.4; px = 470
    wet = lt >= hit + 0.15
    # Pip runs in and skids to a stop at the pool edge
    if lt < 0.6:
        x = -150 + (px + 150) * smooth(clamp(lt / 0.6)); pose = 'run'
    else:
        x = px; pose = 'stand'
    f = dict(PIP, mood=('grin' if lt < 0.6 else 'o'))
    if wet:
        f['hair'] = f.get('hair')
    big(ctx, f, x, floor, u, t, view='side' if lt < 0.6 else 'front', facing=1, pose=pose,
        walk=t * 12 if lt < 0.6 else None, stride=1.6, act=('point' if lt < 0.6 else 'shrug'))
    if wet:
        # dripping wet: water streaks, a puddle, and a fish flapping on his hat
        hy = floor - u * 57 * 1.12
        for q in range(8):
            dx_ = -110 + q * 32; dy_ = ((lt * 600 + q * 47) % 260)
            ctx.move_to(x + dx_, hy + 40 + dy_); ctx.line_to(x + dx_, hy + 70 + dy_)
        ctx.set_source_rgba(0.6, 0.85, 1, 0.8); ctx.set_line_width(6); ctx.stroke()
        ctx.save(); ctx.translate(x, floor + 14); ctx.scale(1, 0.18); ctx.arc(0, 0, 220, 0, 6.3); ctx.restore()
        ctx.set_source_rgba(0.5, 0.8, 1, 0.5); ctx.fill()
        fish(ctx, x + 10, hy - 30, 11, hx('#ff9f1c'), facing=(1 if int(lt * 8) % 2 else -1), t=t * 3, sd=2)
    # dolphins leap up out of the pool behind him
    for k in range(2):
        q = clamp((lt - 0.45 - k * 0.12) / 0.7)
        if 0 < q < 1:
            cx_ = 700 + (k * 160) - q * 380; cy_ = 960 - 520 * math.sin(q * math.pi)
            dolphin(ctx, cx_, cy_, -11 if True else 11, math.cos(q * math.pi) * -0.9, sd=k)
    # the wave
    if hit - 0.1 < lt < hit + 0.55:
        k = (lt - (hit - 0.1)) / 0.65
        ctx.save(); ctx.translate(px, floor - 300)
        for q in range(26):
            a = -math.pi * 0.95 + q * math.pi * 0.95 / 25
            r_ = 150 + 420 * k
            ctx.new_sub_path(); ctx.arc(r_ * math.cos(a) * 0.9, -r_ * 0.5 * abs(math.sin(a)) + 260 * k, 50 - 30 * k + (q % 3) * 10, 0, 6.3)
        ctx.set_source_rgba(0.85, 0.96, 1, 0.9 * (1 - k * 0.6)); ctx.fill()
        ctx.restore()
    if 0.5 < lt < hit:
        text(ctx, "EEK EEK!", 760, 760, 90, YEL, outline=INK, olw=10)
    if hit <= lt < hit + 0.45:
        text(ctx, "SPLOOSH!", 540, 900, 130, hx('#4cc9f0'), outline=INK, olw=12)
    ctx.restore()
    if hit <= lt < hit + 0.3:
        flash(ctx, 0.5 * (1 - (lt - hit) / 0.3))
    letterbox(ctx)
    if 1.0 < lt < 2.7:
        subtitle(ctx, "Not the splash zone!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def dock_scene(c, t):
    sunset_sky(c, t, sun=(780, 980), dusk=0.15)
    c.rectangle(0, 1080, W, H - 1080)
    g = cairo.LinearGradient(0, 1080, 0, H)
    g.add_color_stop_rgb(0, *hx('#f4845f')); g.add_color_stop_rgb(0.2, *hx('#3d5a80')); g.add_color_stop_rgb(1, *hx('#14213d'))
    c.set_source(g); c.fill()
    for k in range(9):
        y = 1110 + k * 60
        c.move_to(0, y)
        for x in range(0, W + 40, 40):
            c.line_to(x, y + 6 * math.sin(x * 0.02 + t * 2 + k))
        c.set_source_rgba(1, 0.85, 0.6, 0.18 - k * 0.015); c.set_line_width(3); c.stroke()

def shot_escape(ctx, lt, t, PIP):
    """THEY GOT AWAY...: the tour sub pulls away from the aquarium dock at sunset and dives; soggy Pip on the jetty."""
    BOIL['f'] = int(t * 10)
    dock_scene(ctx, t)
    # the aquarium building on the left, with its jetty
    ctx.rectangle(0, 760, 330, 330); ctx.set_source_rgb(*hx('#22223b')); ctx.fill()
    rrect(ctx, 16, 790, 300, 80, 16); ctx.set_source_rgb(*hx('#0077b6')); ctx.fill()
    text(ctx, "AQUARIUM", 166, 830, 50, hx('#ffd60a'))
    ctx.rectangle(0, 1070, 360, 40); ctx.set_source_rgb(*hx('#6f4518')); ctx.fill()
    for px_ in (40, 180, 320):
        ctx.rectangle(px_, 1110, 16, 120); ctx.fill()
    # soggy Pip on the jetty, fish on his hat
    big(ctx, dict(PIP, mood='o'), 230, 1072, 2.6, t, view='front', act='shrug')
    fish(ctx, 236, 1072 - 2.6 * 57 * 1.15, 6, hx('#ff9f1c'), facing=(1 if int(t * 6) % 2 else -1), t=t * 3, sd=2)
    for q in range(4):
        ctx.move_to(200 + q * 20, 1000 + (t * 200 + q * 30) % 60); ctx.line_to(200 + q * 20, 1012 + (t * 200 + q * 30) % 60)
    ctx.set_source_rgba(0.6, 0.85, 1, 0.8); ctx.set_line_width(3); ctx.stroke()
    # the sub: pulls away, then dives
    k = clamp((lt - 0.1) / 3.0)
    sx_ = 560 + 520 * k * k
    dive = clamp((lt - 1.6) / 1.4)
    sy_ = 1160 + 160 * dive
    sc = 0.8
    def heads(c):
        pass
    ctx.save(); ctx.rectangle(0, 0, W, 1160 + 40); ctx.clip()
    sub_side(ctx, sx_, sy_, sc, t, rim=0.35)
    # the crew waving from the hatch, rim-lit by the sunset
    hx0 = sx_ + 4 * sc; hy0 = sy_ - 200 * sc
    if dive < 0.6:
        from crew2 import REDBEARD, MARGE, BARNEY
        big(ctx, dict(BARNEY, mood='grin', slip=0.0), hx0 - 46, hy0 + 30, 2.2, t, act='cheer')
        big(ctx, dict(REDBEARD, mood='grin'), hx0, hy0 + 40, 2.2, t, act='wave')
        big(ctx, dict(MARGE, mood='grin'), hx0 + 50, hy0 + 34, 2.1, t, act='wave')
        light(ctx, hx0 + 60, hy0 - 80, 260, (1, 0.75, 0.45), 0.4)
    ctx.restore()
    # water line over the hull, bubbles once it dives
    ctx.rectangle(0, 1180, W, 30); ctx.set_source_rgba(*hx('#3d5a80'), 0.55); ctx.fill()
    for q in range(8):
        bx = sx_ - 200 + q * 50 + 10 * math.sin(t * 5 + q); by = 1180 - ((t * 140 + q * 23) % 90)
        if dive > 0.3:
            ctx.new_sub_path(); ctx.arc(bx, by, 8 + q % 3 * 4, 0, 6.3)
    ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(3); ctx.stroke()
    parrot(ctx, sx_ + 140 + 20 * math.sin(t * 3), 900 - 40 * dive, 5.0, t, mode='fly', facing=1, has='shell', sd=3)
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

# ---------------- inside the submarine ----------------
def sub_bg(c, t):
    """Inside the sub: riveted orange walls and two big portholes with fish streaming past."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#9c4a00')); c.fill()
    for k in range(0, H, 160):
        c.rectangle(0, k, W, 6); c.set_source_rgba(0, 0, 0, 0.2); c.fill()
        for q in range(0, W, 60):
            c.arc(q + 30, k + 20, 4, 0, 6.3); c.set_source_rgba(1, 0.8, 0.5, 0.35); c.fill()
    for (px_, py_) in ((260, 640), (820, 640)):
        c.save(); c.arc(px_, py_, 230, 0, 6.3); c.clip()
        tank_water(c, px_ - 230, py_ - 230, 460, 460, t, scroll=t * 900, sd=int(px_), n=8)
        c.restore()
        c.arc(px_, py_, 230, 0, 6.3); c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(34); c.stroke()
        for q in range(10):
            a = q * math.pi / 5
            c.arc(px_ + 230 * math.cos(a), py_ + 230 * math.sin(a), 7, 0, 6.3); c.set_source_rgb(*hx('#6c757d')); c.fill()

def sub_shot(ctx, t, f, talking, x=540, u=16, extra=None, mood_idle=None, coin=None, lx=760):
    bg = blurred(lambda c: sub_bg(c, t), sigma=9)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    bob = 4 * math.sin(t * 2.2)
    ctx.save(); ctx.translate(0, bob)
    feet = 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40
    big(ctx, ff, x, feet, u, t, act=(extra or None))
    if coin:
        doubloon(ctx, coin[0], coin[1], coin[2], t, glow=0.7)
    ctx.restore()
    grade(ctx, (0.75, 0.9, 1.0), 0.6)
    light(ctx, lx, 640, 700, (0.5, 0.85, 1), 0.25)

def shot_sub(ctx, lt, t, RB, MG, BN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        tank_water(ctx, 0, 0, W, H, t, scroll=lt * 300, sd=21, n=20)
        sub_side(ctx, 300 + lt * 400, 1000, 0.75, t)
        for q in range(12):
            ctx.new_sub_path(); ctx.arc(80 + lt * 400 + q * 18, 1000 - (lt * 400 + q * 37) % 300, 6, 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(3); ctx.stroke()
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        sub_shot(ctx, t, dict(BN, slip=0.0), 1.0 <= lt <= 1.0 + DUR['barnK'], x=540, u=19, extra='cheer', mood_idle='grin',
                 coin=(790, 700, 52))
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['barnK'] + 0.3:
            subtitle(ctx, "Got it from the touch pool! Easy peasy!", 1.0, who="LITTLE BARNEY", col=hx('#ffd60a'))
        return
    if lt < 5.6:
        bg = blurred(lambda c_: sub_bg(c_, t), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.06
        ctx.save(); ctx.translate(540, 1500); ctx.rotate(wig)
        cine.STY['lwk'] = 0.25
        parrot(ctx, 0, 0, 26, t, mode='perch', facing=1, has=False, sd=3)
        shell(ctx, 250, -340, 18.0, t)
        cine.STY['lwk'] = 1.0
        ctx.restore()
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 900 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        grade(ctx, (0.75, 0.9, 1.0), 0.6)
        letterbox(ctx)
        if 4.65 <= lt <= 4.65 + DUR['sqK'] + 0.3:
            subtitle(ctx, "Shiny! Shiny!", 1.0, who="SQUAWK", col=hx('#80ed99'))
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.6) / 2.9)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        sub_shot(ctx, t, RB, 5.75 <= lt <= 5.75 + DUR['redK'], x=500, u=15, extra='tray', mood_idle='grin',
                 coin=(500, 1210, 70), lx=240)
        ctx.restore()
        letterbox(ctx)
        if 5.75 <= lt <= 5.75 + DUR['redK'] + 0.3:
            subtitle(ctx, "Arr! There be a picture on the back!", 1.0, who="CAPTAIN REDBEARD", col=hx('#ff6b6b'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        ctx.set_source_rgb(*hx('#0b1d33')); ctx.paint()
        light(ctx, 540, 1000, 800, (1, 0.85, 0.55), 0.5)
        fl = smooth(clamp(k / 0.6))
        sx = abs(math.cos(fl * math.pi))
        ctx.save(); ctx.translate(540, 1000); ctx.scale(max(0.03, sx), 1)
        doubloon(ctx, 0, 0, 300, t, pic=('market' if fl > 0.5 else None), glow=0.8)
        ctx.restore()
        letterbox(ctx)
        flash(ctx, (1 - clamp((k - 0.6) / 0.15)) * (1 if k > 0.6 else 0) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    sub_shot(ctx, t, MG, 9.45 <= lt <= 9.45 + DUR['margeK'], x=540, u=16, extra='point', mood_idle='grin', lx=260)
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['margeK'] + 0.3:
        subtitle(ctx, "Pumpkins and apples... the next one is at the food market!", 1.0, who="FIRST MATE MARGE", col=hx('#48cae4'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
