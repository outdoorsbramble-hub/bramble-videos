"""Cinematic outro shots for S2E1 (the zoo), built on cine.py / cine6.py's toolkit.
Order: Pip's "Stop! Police!" close-up, side-on chase past the enclosures, the monkey hat-snatch gag,
"THEY GOT AWAY..." as the safari jeep leaves the gates at sunset, and the dialogue in the jeep with the doubloon clue."""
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
from pirate import parrot, doubloon, monkey, giraffe, elephant

def sunset_sky(c, t, sun=(760, 560), dusk=0.0):
    g = cairo.LinearGradient(0, 0, 0, 1300)
    g.add_color_stop_rgb(0, *[a * (1 - dusk) + b * dusk for a, b in zip(hx('#5e548e'), hx('#231942'))])
    g.add_color_stop_rgb(0.55, *[a * (1 - dusk) + b * dusk for a, b in zip(hx('#f4845f'), hx('#9f86c0'))])
    g.add_color_stop_rgb(1, *[a * (1 - dusk) + b * dusk for a, b in zip(hx('#ffd166'), hx('#f4845f'))])
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    c.arc(sun[0], sun[1], 120, 0, 6.3); c.set_source_rgba(1, 0.85, 0.5, 0.9 - 0.4 * dusk); c.fill()
    light(c, sun[0], sun[1], 520, (1, 0.7, 0.4), 0.35)

def acacia(c, x, y, s, col=(0.12, 0.08, 0.14)):
    c.set_source_rgb(*col)
    c.move_to(x - 4 * s, y); c.line_to(x - 2 * s, y - 60 * s); c.line_to(x + 2 * s, y - 60 * s); c.line_to(x + 4 * s, y); c.fill()
    c.save(); c.translate(x, y - 66 * s); c.scale(1, 0.32); c.arc(0, 0, 52 * s, 0, 6.3); c.restore(); c.fill()

def zoo_pan(c, t, scroll=0.0):
    """Daytime zoo panorama (blurred behind Pip's close-up): sky, trees, a giraffe, the entrance arch."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#8ecae6')); g.add_color_stop_rgb(0.5, *hx('#d8f3dc')); g.add_color_stop_rgb(0.62, *hx('#95d5b2'))
    g.add_color_stop_rgb(1, *hx('#e9dcc0'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    for k in range(-1, 7):
        x = k * 200 - (scroll * 40) % 200
        c.arc(x, 1000, 150, 0, 6.3); c.set_source_rgb(*hx('#52b788')); c.fill()
    giraffe(c, 860 - scroll * 30, 1180, 4.0, t, sd=5, facing=-1)
    c.rectangle(180, 600, 50, 700); c.rectangle(850, 600, 50, 700); c.set_source_rgb(*hx('#9c6644')); c.fill()
    rrect(c, 140, 520, 800, 130, 30); c.set_source_rgb(*hx('#2d6a4f')); c.fill()
    text(c, "CITY ZOO", 540, 588, 90, hx('#ffd166'))
    c.rectangle(0, 1300, W, H - 1300); c.set_source_rgb(*hx('#e9dcc0')); c.fill()

def chase_bg(c, scroll):
    """Side-on zoo path: a fence and greenery behind, lamp posts and trees racing past in front."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#8ecae6')); g.add_color_stop_rgb(0.4, *hx('#caf0f8')); g.add_color_stop_rgb(0.62, *hx('#e9dcc0'))
    g.add_color_stop_rgb(1, *hx('#d4c4a0'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    off = scroll * 0.35
    for k in range(-1, 9):
        x = k * 180 - off % 180
        c.arc(x, 880, 130, 0, 6.3); c.set_source_rgb(*hx('#40916c')); c.fill()
    for k in range(-1, 6):
        x = k * 300 - (scroll * 0.35) % 300
        giraffe(c, x + 120, 1080, 3.0, 0.0, sd=k, facing=1, reach=0.0) if k % 2 == 0 else None
    off = scroll * 0.6
    c.rectangle(0, 1040, W, 18); c.rectangle(0, 1100, W, 18); c.set_source_rgb(*hx('#9c6644')); c.fill()
    for k in range(-1, 14):
        x = k * 90 - off % 90
        c.rectangle(x, 1010, 16, 150); c.set_source_rgb(*hx('#7f5539')); c.fill()
    c.rectangle(0, 1160, W, H - 1160); c.set_source_rgb(*hx('#e9dcc0')); c.fill()
    for k in range(-1, 6):
        x = k * 330 - scroll % 330
        c.rectangle(x, 360, 30, 900); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        c.arc(x + 15, 360, 36, 0, 6.3); c.set_source_rgb(*hx('#ffd166')); c.fill()
    for k in range(3):
        c.rectangle(0, 1300 + k * 170, W, 6); c.set_source_rgba(1, 1, 1, 0.3); c.fill()

def police_hat(c, x, y, s, ang=0.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    rrect(c, -14, -8, 28, 12, 4); fill_stroke(c, hx('#1d2c5e'), 1.2)
    c.rectangle(-14, 0, 28, 3); c.set_source_rgb(1, 1, 1); c.fill()
    c.move_to(-14, 5); c.line_to(16, 5); c.set_source_rgb(*INK); c.set_line_width(3); c.stroke()
    c.restore()

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: zoo_pan(c, t, scroll=t * 0.3), sigma=14)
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
    """Side-on tracking shot down the zoo path: the crew leg it, Squawk flaps overhead with the doubloon, Pip behind."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: chase_bg(c, scroll), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1480
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='point')
    big(ctx, dict(MARGE, mood='grin'), 420, feet - 30, 5.0, t, view='side', facing=1, pose='run', walk=t * 12.5 + 1.0, stride=1.6)
    big(ctx, dict(REDBEARD, mood='o'), 660, feet, 5.4, t, view='side', facing=1, pose='run', walk=t * 11.5, stride=1.7, act='banana')
    big(ctx, dict(BARNEY, mood='grin', slip=0.0), 880, feet + 20, 5.6, t, view='side', facing=1, pose='run', walk=t * 14 + 2.0, stride=1.8,
        act='telescope')
    fy = 700 + 40 * math.sin(t * 4)
    parrot(ctx, 760 + 60 * math.sin(t * 1.5), fy, 7.0, t, mode='fly', facing=1, has=True, sd=3)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

def shot_gag(ctx, lt, t, PIP):
    """A monkey drops from the tree on a vine, snatches Pip's hat and swings off wearing it while Pip jumps for it."""
    BOIL['f'] = int(t * 10)
    bgs = blurred(lambda c: chase_bg(c, 400.0), sigma=10)
    ctx.save(); shake(ctx, t, 3 + (10 if 0.72 < lt < 0.9 else 0))
    ctx.set_source_surface(bgs); ctx.paint()
    floor = 1600
    # the tree: trunk on the right, a branch reaching out over the path
    ctx.rectangle(820, 300, 110, floor - 300); fill_stroke(ctx, hx('#7f5539'), 6)
    ctx.move_to(860, 640); ctx.curve_to(700, 600, 520, 610, 260, 640); ctx.set_source_rgb(*INK); ctx.set_line_width(34); ctx.stroke()
    ctx.move_to(860, 640); ctx.curve_to(700, 600, 520, 610, 260, 640); ctx.set_source_rgb(*hx('#7f5539')); ctx.set_line_width(26); ctx.stroke()
    for (lx, ly, r) in ((300, 560, 110), (480, 520, 140), (700, 500, 150), (900, 420, 170), (620, 400, 120)):
        ctx.arc(lx, ly, r, 0, 6.3); ctx.set_source_rgb(*hx('#2d6a4f')); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    u = 5.4
    stop_x = 470
    if lt < 0.75:
        px = -150 + (stop_x + 150) * smooth(clamp(lt / 0.75))
    else:
        px = stop_x
    hat_on = lt < 0.75
    pf = dict(PIP, hat=('police' if hat_on else 'none'), mood=('grin' if lt < 0.6 else 'o'))
    head_y = floor - 62 * u
    # the monkey: drop down the vine, grab, swing back up
    s = 6.0
    gx = 600
    if lt < 0.45:
        gy = 700
    elif lt < 0.75:
        gy = 700 + (head_y - 26 * s - 700) * smooth((lt - 0.45) / 0.3)
    elif lt < 1.25:
        gy = head_y - 26 * s - (head_y - 26 * s - 700) * smooth((lt - 0.75) / 0.5)
    else:
        gy = 700
    swing = 0.25 * math.sin(t * 5) if lt > 1.25 else 0.0
    ctx.move_to(gx, 620); ctx.line_to(gx, gy); ctx.set_source_rgb(*hx('#606c38')); ctx.set_line_width(8); ctx.stroke()
    wearing = lt > 1.25
    monkey(ctx, gx, gy, s, t, sd=33, facing=-1, hat=wearing, swing=swing)
    if 0.75 <= lt <= 1.25:
        # the hat in the monkey's free hand on the way up
        police_hat(ctx, gx - 10 * s, gy + 30 * s, 4.4, -0.3)
    if 0.72 < lt < 1.1:
        text(ctx, "SNATCH!", 330, 900, 110, YEL, outline=INK, olw=10)
    if lt > 1.35:
        a = (lt - 1.35)
        jump = abs(math.sin(a * 6.0))
        big(ctx, pf, px, floor - 120 * jump, u, t, view='side', facing=1, pose=('jump' if jump > 0.2 else 'stand'), act='reach')
        if int(lt * 4) % 2 == 0:
            text(ctx, "HEE HEE!", 300, 860, 64, WHITE, outline=INK, olw=8)
    else:
        moving = lt < 0.75
        big(ctx, pf, px, floor, u, t, view='side', facing=1, pose=('run' if moving else 'stand'),
            walk=(t * 18 if moving else None), stride=2.0, act=('point' if moving else 'shrug'))
    ctx.restore()
    letterbox(ctx)
    if 0.9 < lt < 2.6:
        subtitle(ctx, "Hey! Give me back my hat!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def jeep_side(ctx, x, y, s, t, sil=True):
    """The safari jeep from the side with the crew (and Squawk) silhouetted against the sunset."""
    col = (0.1, 0.06, 0.12)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.set_source_rgb(*col)
    ctx.move_to(-200, -30); ctx.line_to(-200, -110); ctx.line_to(80, -110); ctx.line_to(120, -80); ctx.line_to(200, -74); ctx.line_to(206, -30)
    ctx.close_path(); ctx.fill()
    ctx.rectangle(-190, -200, 12, 90); ctx.rectangle(60, -200, 12, 90); ctx.rectangle(-206, -212, 290, 16); ctx.fill()
    # crew heads: tricorn, bandana knot, oversized captain's hat
    ctx.arc(-120, -128, 24, 0, 6.3); ctx.fill()
    ctx.move_to(-160, -138); ctx.line_to(-140, -160); ctx.line_to(-100, -162); ctx.line_to(-80, -138); ctx.close_path(); ctx.fill()
    ctx.arc(-40, -126, 20, 0, 6.3); ctx.fill(); ctx.move_to(-22, -130); ctx.line_to(-6, -118); ctx.line_to(-14, -112); ctx.close_path(); ctx.fill()
    ctx.arc(30, -118, 16, 0, 6.3); ctx.fill(); ctx.arc(30, -126, 22, math.pi, 0); ctx.fill()
    for wx in (-130, 130):
        ctx.arc(wx, -20, 36, 0, 6.3); ctx.fill()
    ctx.restore()
    light(ctx, x + s * 205, y - s * 60, 260 * s, (1, 0.95, 0.7), 0.5)
    parrot(ctx, x + s * 40 + 20 * math.sin(t * 3), y - s * 300, 6.0 * s, t, mode='fly', facing=1, has=True, sd=3)

def shot_escape(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    sunset_sky(ctx, t, (760, 700))
    for k in range(5):
        acacia(ctx, 60 + k * 260, 1300, 2.2 + (k % 2) * 0.6)
    # the zoo gate arch, with the monkey on top in Pip's hat
    ctx.set_source_rgb(0.12, 0.08, 0.14)
    ctx.rectangle(120, 880, 60, 440); ctx.rectangle(900, 880, 60, 440); ctx.fill()
    rrect(ctx, 90, 800, 900, 120, 26); ctx.fill()
    text(ctx, "CITY ZOO", 540, 862, 80, hx('#ffb703'))
    ms = 4.0 + 0.2 * math.sin(t * 3)
    ctx.save(); ctx.translate(300, 800); ctx.scale(-1, 1)
    ctx.arc(0, -40, 26, 0, 6.3); ctx.set_source_rgb(0.12, 0.08, 0.14); ctx.fill()
    ctx.arc(0, -90, 22, 0, 6.3); ctx.fill()
    ctx.move_to(20, -30); ctx.curve_to(70, -10, 70, -80, 40, -90); ctx.set_line_width(7); ctx.stroke()
    ctx.restore()
    police_hat(ctx, 300, 800 - 108, 3.2, 0.2 + 0.1 * math.sin(t * 4))
    ctx.rectangle(0, 1320, W, H - 1320); ctx.set_source_rgb(*hx('#8a6a7a')); ctx.fill()
    ctx.rectangle(0, 1400, W, 14); ctx.set_source_rgb(*hx('#ffb703')); ctx.fill()
    k = clamp((lt - 0.1) / 3.0)
    jx = 560 + k * 1400 * k
    jeep_side(ctx, jx, 1560, 1.0, t)
    for q in range(5):
        ctx.arc(jx - 230 - q * 50, 1540 - q * 26, 30 + q * 14, 0, 6.3); ctx.set_source_rgba(0.9, 0.75, 0.6, 0.18 - q * 0.03); ctx.fill()
    # Pip by the gate shaking his fist, hatless
    ctx.save(); ctx.translate(200, 1400); ctx.scale(4.2, 4.2)
    ctx.set_source_rgb(0.08, 0.05, 0.1)
    ctx.arc(0, -56, 9, 0, 6.3); ctx.fill()
    ctx.move_to(-12, -46); ctx.line_to(12, -46); ctx.line_to(14, -20); ctx.line_to(-14, -20); ctx.close_path(); ctx.fill()
    ctx.rectangle(-11, -20, 9, 20); ctx.rectangle(2, -20, 9, 20); ctx.fill()
    ctx.set_line_width(5); ctx.move_to(10, -42); ctx.line_to(24, -64 + 4 * math.sin(t * 12)); ctx.stroke()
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
            ctx.move_to(x, 330); ctx.set_source_rgba(1, 0.95, 0.85, a); ctx.show_text(ch); x += wd + spacing
    flash(ctx, 1 - clamp(lt / 0.2), (0, 0, 0))
    flash(ctx, clamp((lt - 3.0) / 0.3), (0, 0, 0))

# ---------------- in the safari jeep ----------------
def jeep_bg(c, t, sun_x=760):
    sunset_sky(c, t, (sun_x, 620), dusk=0.35)
    for k in range(9):
        x = ((k * 190 - t * 260) % (W + 400)) - 200
        acacia(c, x, 1000, 1.6 + 0.4 * (k % 3), (0.2, 0.12, 0.18))
    c.rectangle(0, 1000, W, H - 1000); c.set_source_rgb(*hx('#6b4f4f')); c.fill()
    for k in range(10):
        x = ((k * 160 - t * 1400) % (W + 300)) - 150
        c.rectangle(x, 1040 + (k * 37) % 200, 60, 6); c.set_source_rgba(1, 0.9, 0.7, 0.25); c.fill()

def jeep_shot(ctx, t, f, talking, x=540, u=16, sun_x=760, extra=None, mood_idle=None, coin=None):
    def _bg(c):
        jeep_bg(c, t, sun_x)
        c.rectangle(-50, 1660, W + 100, H); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
        c.set_source_rgb(*hx('#1b1b1f'))
        for q in range(-1, 12):
            x0 = q * 100
            c.move_to(x0, 1660); c.curve_to(x0 + 30, 1720, x0 - 20, 1800, x0 + 20, H); c.line_to(x0 + 60, H)
            c.curve_to(x0 + 20, 1800, x0 + 70, 1720, x0 + 40, 1660); c.close_path(); c.fill()
    bg = blurred(_bg, sigma=10)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    bob = 5 * math.sin(t * 17) * 0.4
    ctx.save(); ctx.translate(0, bob)
    feet = 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40
    big(ctx, ff, x, feet, u, t, act=(extra or None))
    if coin:
        doubloon(ctx, coin[0], coin[1], coin[2], t, glow=0.7)
    ctx.restore()
    grade(ctx, (0.95, 0.8, 0.85), 1.0)
    light(ctx, sun_x, 640, 700, (1, 0.7, 0.45), 0.3)

def shot_jeep(ctx, lt, t, RB, MG, BN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        sunset_sky(ctx, t, (820, 640), dusk=0.3)
        for k in range(6):
            x = ((k * 220 - lt * 700) % (W + 300)) - 150
            acacia(ctx, x, 1300, 2.0 + 0.5 * (k % 2))
        ctx.rectangle(0, 1300, W, H - 1300); ctx.set_source_rgb(*hx('#2b1f2e')); ctx.fill()
        jeep_side(ctx, 480 + lt * 300, 1520, 0.9, t)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        jeep_shot(ctx, t, MG, 1.0 <= lt <= 1.0 + DUR['margeK'], x=560, u=16, sun_x=840, extra='clap', mood_idle='grin')
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['margeK'] + 0.3:
            subtitle(ctx, "Squawk found the first doubloon! Clever bird!", 1.0, who="FIRST MATE MARGE", col=hx('#48cae4'))
        return
    if lt < 5.6:
        bg = blurred(lambda c_: jeep_bg(c_, t, 300), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.06
        ctx.save(); ctx.translate(540, 1500); ctx.rotate(wig)
        cine.STY['lwk'] = 0.25
        parrot(ctx, 0, 0, 26, t, mode='perch', facing=1, has=True, sd=3)
        cine.STY['lwk'] = 1.0
        ctx.restore()
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 900 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        grade(ctx, (0.95, 0.8, 0.85), 1.0); light(ctx, 400, 1300, 700, (1, 0.8, 0.5), 0.3)
        letterbox(ctx)
        if 4.65 <= lt <= 4.65 + DUR['sqK'] + 0.3:
            subtitle(ctx, "Shiny! Shiny!", 1.0, who="SQUAWK", col=hx('#80ed99'))
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.6) / 2.9)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        flip = clamp((lt - 6.6) / 0.5)
        jeep_shot(ctx, t, RB, 5.75 <= lt <= 5.75 + DUR['redK'], x=500, u=15, sun_x=240, extra='tray', mood_idle='grin',
                  coin=(500, 1210, 70))
        ctx.restore()
        letterbox(ctx)
        if 5.75 <= lt <= 5.75 + DUR['redK'] + 0.3:
            subtitle(ctx, "Arr! There be a picture on the back!", 1.0, who="CAPTAIN REDBEARD", col=hx('#ff6b6b'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        sunset_sky(ctx, t, (900, 300), dusk=0.5); grade(ctx, (0.6, 0.55, 0.75), 1.0)
        light(ctx, 540, 1000, 800, (1, 0.8, 0.5), 0.5)
        fl = smooth(clamp(k / 0.6))
        sx = abs(math.cos(fl * math.pi))
        ctx.save(); ctx.translate(540, 1000); ctx.scale(max(0.03, sx), 1)
        doubloon(ctx, 0, 0, 300, t, pic=('snowflake' if fl > 0.5 else None), glow=0.8)
        ctx.restore()
        letterbox(ctx)
        flash(ctx, (1 - clamp((k - 0.6) / 0.15)) * (1 if k > 0.6 else 0) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    jeep_shot(ctx, t, dict(BN, slip=0.0), 9.45 <= lt <= 9.45 + DUR['barnK'], x=540, u=19, sun_x=260, extra='telescope', mood_idle='grin')
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['barnK'] + 0.3:
        subtitle(ctx, "A snowflake... the next one is at the ice rink!", 1.0, who="LITTLE BARNEY", col=hx('#ffd60a'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
