"""Cinematic outro shots for S2E2 (the ice rink), built on cine.py / cine6.py's toolkit.
Order: Pip's "Stop! Police!" close-up, a side-on chase along the boards (the crew skating), the gag (Redbeard drives the
ice-resurfacing machine over Pip, who ends up a snowman), "THEY GOT AWAY..." as the machine trundles out into the snowy
Christmas night, and the dialogue on the machine with the doubloon clue (a fish: the aquarium)."""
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
from pirate import parrot, doubloon, hairclip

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

def police_hat(c, x, y, s, ang=0.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    rrect(c, -14, -8, 28, 12, 4); fill_stroke(c, hx('#1d2c5e'), 1.2)
    c.rectangle(-14, 0, 28, 3); c.set_source_rgb(1, 1, 1); c.fill()
    c.move_to(-14, 5); c.line_to(16, 5); c.set_source_rgb(*INK); c.set_line_width(3); c.stroke()
    c.restore()


def snow(c, t, n=70, seed=1, a=0.8, speed=90, size=(2, 6)):
    r = random.Random(seed)
    for k in range(n):
        x0, y0, sz = r.uniform(0, W), r.uniform(0, H), r.uniform(*size)
        y = (y0 + t * speed * (0.6 + sz / 8)) % H; x = (x0 + 30 * math.sin(t * 0.8 + k)) % W
        c.new_sub_path(); c.arc(x, y, sz, 0, 6.3)
    c.set_source_rgba(1, 1, 1, a); c.fill()

def rink_pan(c, t, scroll=0.0):
    """The rink from the ice: boards, packed stands, festive lights (blurred behind Pip's close-up)."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#1b263b')); g.add_color_stop_rgb(0.55, *hx('#415a77')); g.add_color_stop_rgb(0.62, *hx('#e0f2fb'))
    g.add_color_stop_rgb(1, *hx('#cfe8f6'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    for row in range(5):
        for k in range(-1, 14):
            x = k * 90 + (row % 2) * 45 - (scroll * 30) % 90
            c.arc(x, 560 + row * 80, 30, 0, 6.3)
            c.set_source_rgb(*hx(['#e63946', '#3a86ff', '#ffd166', '#2a9d8f', '#ff70a6'][(k + row) % 5])); c.fill()
    for k in range(16):
        c.arc(k * 72 + 20, 420 + 26 * math.sin(k * 0.9), 10, 0, 6.3)
        c.set_source_rgb(*hx(['#ffd60a', '#e63946', '#4cc9f0', '#80ed99'][k % 4])); c.fill()
    c.rectangle(0, 1000, W, 190); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
    c.rectangle(0, 1000, W, 16); c.set_source_rgb(*hx('#ffd60a')); c.fill()
    rrect(c, 160, 1050, 760, 100, 20); c.set_source_rgb(*hx('#1d4ed8')); c.fill()
    text(c, "CITY ICE RINK", 540, 1100, 70, WHITE)

def chase_bg(c, scroll):
    """Side-on along the boards: crowd in the stands behind, the white boards racing past, shiny ice in front."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#1b263b')); g.add_color_stop_rgb(0.5, *hx('#415a77'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    off = scroll * 0.3
    for row in range(4):
        for k in range(-1, 16):
            x = k * 80 + (row % 2) * 40 - off % 80
            c.arc(x, 520 + row * 90, 30, 0, 6.3)
            c.set_source_rgb(*hx(['#e63946', '#3a86ff', '#ffd166', '#2a9d8f', '#ff70a6', '#adb5bd'][(k + row * 2) % 6])); c.fill()
            c.arc(x, 520 + row * 90 - 40, 18, 0, 6.3); c.set_source_rgb(*hx('#e0ac69')); c.fill()
    off = scroll * 0.7
    c.rectangle(0, 900, W, 260); c.set_source_rgba(0.8, 0.92, 1, 0.25); c.fill()
    for k in range(-1, 8):
        x = k * 200 - off % 200
        c.rectangle(x, 900, 6, 260); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    c.rectangle(0, 1160, W, 140); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
    c.rectangle(0, 1160, W, 14); c.set_source_rgb(*hx('#ffd60a')); c.fill()
    for k in range(-1, 5):
        x = k * 360 - off % 360
        c.rectangle(x + 40, 1200, 220, 60); c.set_source_rgb(*hx(['#e63946', '#1d4ed8', '#2a9d8f'][k % 3])); c.fill()
    c.rectangle(0, 1300, W, H - 1300); c.set_source_rgb(*hx('#e3f2fb')); c.fill()
    for k in range(-1, 10):
        x = k * 140 - scroll % 140
        c.move_to(x, 1380 + (k % 3) * 120); c.line_to(x + 90, 1380 + (k % 3) * 120 + 8)
    c.set_source_rgba(0.6, 0.75, 0.9, 0.6); c.set_line_width(3); c.stroke()

def resurf_side(c, x, y, s, t, facing=1, col=True):
    """Ice-resurfacing machine side view, wheels on y. col=False gives a silhouette."""
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    body = hx('#f8f9fa') if col else (0.1, 0.06, 0.12)
    blue = hx('#1d4ed8') if col else (0.1, 0.06, 0.12)
    c.move_to(-220, -40); c.line_to(-220, -190); c.line_to(90, -190); c.line_to(120, -120); c.line_to(220, -110); c.line_to(220, -40); c.close_path()
    c.set_source_rgb(*body); c.fill_preserve()
    if col:
        c.set_source_rgb(*INK); c.set_line_width(7); c.stroke()
        c.rectangle(-220, -150, 440, 26); c.set_source_rgb(*blue); c.fill()
        c.rectangle(-220, -124, 440, 10); c.set_source_rgb(*hx('#e63946')); c.fill()
    else:
        c.new_path()
    # driver's seat and roof posts
    c.rectangle(30, -300, 14, 110); c.rectangle(150, -300, 14, 180); c.rectangle(20, -312, 160, 18); c.set_source_rgb(*(INK if col else body)); c.fill()
    # scraper at the back
    c.rectangle(-250, -60, 34, 40); c.set_source_rgb(*(hx('#6c757d') if col else body)); c.fill()
    for wx in (-130, 130):
        c.arc(wx, -34, 38, 0, 6.3); c.set_source_rgb(*(hx('#1b1b1f') if col else body)); c.fill()
        if col:
            c.arc(wx, -34, 14, 0, 6.3); c.set_source_rgb(*hx('#adb5bd')); c.fill()
    c.restore()
    if col:
        text(c, "ICE", x - facing * 60 * s, y - 80 * s, 60 * s, hx('#1d4ed8'))

def police_hat2(c, x, y, s, ang=0.0):
    police_hat(c, x, y, s, ang)

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: rink_pan(c, t, scroll=t * 0.3), sigma=14)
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
    """Side-on tracking shot along the boards: the crew skate for it (Redbeard flailing), Squawk overhead, Pip slipping behind."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: chase_bg(c, scroll), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1500
    sk = dict(skates=True)
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='balance')
    big(ctx, dict(MARGE, mood='grin', **sk), 420, feet - 30, 5.0, t, view='side', facing=1, walk=t * 6 + 1.0, stride=1.3)
    ctx.save(); ctx.translate(660, feet); ctx.rotate(0.12 * math.sin(t * 6)); ctx.translate(-660, -feet)
    big(ctx, dict(REDBEARD, mood='o', **sk), 660, feet, 5.4, t, view='side', facing=1, walk=t * 5.5, stride=1.3, act='balance')
    ctx.restore()
    big(ctx, dict(BARNEY, mood='grin', slip=0.0, **sk), 880, feet + 20, 5.6, t, view='side', facing=1, walk=t * 7 + 2.0, stride=1.2,
        act='telescope')
    fy = 720 + 40 * math.sin(t * 4)
    parrot(ctx, 760 + 60 * math.sin(t * 1.5), fy, 7.0, t, mode='fly', facing=1, has='clip', sd=3)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

def shot_gag(ctx, lt, t, PIP, RB):
    """Pip wobbles out onto the ice; Redbeard drives the ice-resurfacing machine straight through him; Pip is left as a snowman."""
    BOIL['f'] = int(t * 10)
    bgs = blurred(lambda c: chase_bg(c, 400.0), sigma=10)
    ctx.save(); shake(ctx, t, 3 + (14 if 0.85 < lt < 1.1 else 0))
    ctx.set_source_surface(bgs); ctx.paint()
    floor = 1600
    u = 5.4
    px = 470
    hit = 0.95
    # Pip wobbling in from the left, arms out
    if lt < hit:
        x = -150 + (px + 150) * smooth(clamp(lt / 0.6))
        ctx.save(); ctx.translate(x, floor); ctx.rotate(0.15 * math.sin(t * 9)); ctx.translate(-x, -floor)
        mood = 'grin' if lt < 0.55 else 'o'
        big(ctx, dict(PIP, mood=mood, skates=True), x, floor, u, t, view='side', facing=1, walk=t * 6, stride=1.0,
            act=('balance' if lt < 0.55 else 'shrug'))
        ctx.restore()
    # the machine roars in from the right with Redbeard at the wheel, and on out to the left
    mx = 1500 - (lt - 0.35) * 1600 if lt > 0.35 else 2000
    if -600 < mx < 1700:
        big(ctx, dict(RB, mood='grin'), mx + 30, floor - 200, 3.0, t, view='side', facing=-1, act='push')
        resurf_side(ctx, mx, floor + 40, 1.25, t, facing=-1)
        for q in range(6):
            ctx.arc(mx + 300 + q * 60, floor - 10 - (q % 2) * 30, 30 + q * 6, 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, 0.75); ctx.fill()
    if 0.5 < lt < hit:
        text(ctx, "BEEP BEEP!", 760, 820, 90, YEL, outline=INK, olw=10)
    # Pip the snowman, after the machine has passed
    if lt >= hit + 0.25:
        sx_ = px; k = back_out((lt - hit - 0.25) / 0.3)
        ctx.save(); ctx.translate(sx_, floor); ctx.scale(1, max(0.05, k))
        for (yy, rr) in ((-120, 150), (-330, 110)):
            ctx.arc(0, yy, rr, 0, 6.3); fill_stroke(ctx, hx('#f8f9fa'), 7)
        ctx.restore()
        if k > 0.6:
            hy = floor - 360
            for ex in (-38, 38):
                ctx.arc(sx_ + ex, hy - 20, 12, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
            ctx.move_to(sx_ - 10, hy + 20); ctx.line_to(sx_ + 70, hy + 34); ctx.line_to(sx_ - 6, hy + 44); ctx.close_path()
            ctx.set_source_rgb(*hx('#f77f00')); ctx.fill()
            police_hat(ctx, sx_, hy - 110, 6.0, 0.12 * math.sin(t * 6))
            sh = 6 * math.sin(t * 40)
            for q in range(3):
                ctx.arc(sx_ - 40 + q * 40 + sh, floor - 160 + q * 24, 9, 0, 6.3)
            ctx.set_source_rgb(*hx('#1d2c5e')); ctx.fill()
            if int(lt * 5) % 2 == 0:
                text(ctx, "BRRR!", 790, 900, 100, hx('#4cc9f0'), outline=INK, olw=10)
    if hit <= lt < hit + 0.3:
        text(ctx, "WHUMP!", 540, 900, 130, YEL, outline=INK, olw=12)
        ctx.restore(); ctx.save()
        flash(ctx, 0.6 * (1 - (lt - hit) / 0.3))
    snow(ctx, t, 30, seed=4, a=0.5, speed=40)
    ctx.restore()
    letterbox(ctx)
    if 1.0 < lt < 2.7:
        subtitle(ctx, "Brrr! I am a snowman!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def night_sky(c, t):
    g = cairo.LinearGradient(0, 0, 0, 1320)
    g.add_color_stop_rgb(0, *hx('#0d1b2a')); g.add_color_stop_rgb(0.7, *hx('#1b263b')); g.add_color_stop_rgb(1, *hx('#415a77'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    c.arc(820, 420, 70, 0, 6.3); c.set_source_rgba(1, 0.98, 0.85, 0.9); c.fill()
    light(c, 820, 420, 300, (0.8, 0.85, 1), 0.25)

def city(c, t, scroll=0.0, col=(0.08, 0.07, 0.14)):
    r = random.Random(7)
    x = -scroll % 160 - 160
    while x < W + 160:
        h_ = r.uniform(250, 600); w_ = r.uniform(110, 170)
        c.rectangle(x, 1320 - h_, w_, h_); c.set_source_rgb(*col); c.fill()
        for q in range(int(h_ / 60)):
            for p in range(int(w_ / 40)):
                if r.random() < 0.4:
                    c.rectangle(x + 12 + p * 40, 1320 - h_ + 20 + q * 60, 16, 24); c.set_source_rgba(1, 0.85, 0.5, 0.8); c.fill()
        x += w_ + 10

def shot_escape(ctx, lt, t, PIP):
    """THEY GOT AWAY...: the ice machine trundles out of the rink doors into the snowy night; Pip the snowman in the doorway."""
    BOIL['f'] = int(t * 10)
    night_sky(ctx, t)
    city(ctx, t)
    # the rink building with its open doors
    ctx.rectangle(0, 900, 360, 420); ctx.set_source_rgb(*hx('#22223b')); ctx.fill()
    rrect(ctx, 20, 930, 320, 80, 16); ctx.set_source_rgb(*hx('#1d4ed8')); ctx.fill()
    text(ctx, "ICE RINK", 180, 970, 54, hx('#ffd60a'))
    ctx.rectangle(80, 1060, 220, 260); ctx.set_source_rgb(*hx('#fefae0')); ctx.fill()
    light(ctx, 190, 1200, 300, (1, 0.9, 0.6), 0.35)
    # Pip the snowman in the doorway
    for (yy, rr) in ((1270, 48), (1200, 36)):
        ctx.arc(190, yy, rr, 0, 6.3); fill_stroke(ctx, hx('#f8f9fa'), 4)
    police_hat(ctx, 190, 1160, 2.4, 0.15 + 0.08 * math.sin(t * 6))
    ctx.rectangle(0, 1320, W, H - 1320); ctx.set_source_rgb(*hx('#dbe7f0')); ctx.fill()
    ctx.rectangle(0, 1400, W, 12); ctx.set_source_rgb(*hx('#ffd60a')); ctx.fill()
    k = clamp((lt - 0.1) / 3.0)
    jx = 520 + k * 1400 * k
    resurf_side(ctx, jx, 1580, 0.95, t, col=False)
    # the crew in silhouette on the machine: tricorn, bandana knot, oversized captain's hat
    sc = (0.1, 0.06, 0.12); ctx.set_source_rgb(*sc)
    hx0 = jx + 0.95 * 100
    ctx.arc(hx0, 1580 - 0.95 * 330, 22, 0, 6.3); ctx.fill()
    ctx.move_to(hx0 - 38, 1580 - 0.95 * 342); ctx.line_to(hx0 - 18, 1580 - 0.95 * 366); ctx.line_to(hx0 + 20, 1580 - 0.95 * 366)
    ctx.line_to(hx0 + 40, 1580 - 0.95 * 342); ctx.close_path(); ctx.fill()
    ctx.arc(jx - 60, 1580 - 0.95 * 230, 20, 0, 6.3); ctx.fill()
    ctx.move_to(jx - 44, 1580 - 0.95 * 236); ctx.line_to(jx - 26, 1580 - 0.95 * 222); ctx.line_to(jx - 36, 1580 - 0.95 * 216); ctx.close_path(); ctx.fill()
    ctx.arc(jx - 140, 1580 - 0.95 * 222, 16, 0, 6.3); ctx.fill(); ctx.arc(jx - 140, 1580 - 0.95 * 232, 22, math.pi, 0); ctx.fill()
    light(ctx, jx + 0.95 * 215, 1580 - 0.95 * 80, 240, (1, 0.95, 0.7), 0.5)
    parrot(ctx, jx + 40 + 20 * math.sin(t * 3), 1180, 5.0, t, mode='fly', facing=1, has='clip', sd=3)
    for q in range(5):
        ctx.arc(jx - 260 - q * 50, 1560 - q * 20, 26 + q * 12, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.35 - q * 0.05); ctx.fill()
    snow(ctx, t, 90, seed=2, a=0.85, speed=110)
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

# ---------------- riding the ice machine through the snowy streets ----------------
def ride_bg(c, t):
    night_sky(c, t)
    c.save(); c.translate(0, -200)
    city(c, t, scroll=t * 260, col=(0.14, 0.12, 0.22))
    c.restore()
    c.rectangle(0, 1120, W, H - 1120); c.set_source_rgb(*hx('#c9d6df')); c.fill()
    for k in range(12):
        x = ((k * 160 - t * 1400) % (W + 300)) - 150
        c.arc(x, 1180 + (k * 37) % 200, 14, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.5); c.fill()
    for k in range(7):
        x = ((k * 230 - t * 500) % (W + 300)) - 150
        c.rectangle(x, 700, 10, 420); c.set_source_rgb(*hx('#2b2d42')); c.fill()
        c.arc(x + 5, 700, 26, 0, 6.3); c.set_source_rgb(*hx('#ffd166')); c.fill()
        for q in range(3):
            c.arc(x + 5 + 40 * (q - 1), 760 + 18 * abs(q - 1), 7, 0, 6.3)
            c.set_source_rgb(*hx(['#e63946', '#80ed99', '#4cc9f0'][q])); c.fill()

def ride_shot(ctx, t, f, talking, x=540, u=16, extra=None, mood_idle=None, coin=None, lx=760):
    def _bg(c):
        ride_bg(c, t)
        c.rectangle(-50, 1660, W + 100, H); c.set_source_rgb(*hx('#f8f9fa')); c.fill()
        c.rectangle(-50, 1700, W + 100, 34); c.set_source_rgb(*hx('#1d4ed8')); c.fill()
        c.rectangle(-50, 1734, W + 100, 12); c.set_source_rgb(*hx('#e63946')); c.fill()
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
    snow(ctx, t, 60, seed=9, a=0.75, speed=140, size=(3, 8))
    grade(ctx, (0.85, 0.88, 1.0), 1.0)
    light(ctx, lx, 640, 700, (1, 0.85, 0.6), 0.22)

def shot_jeep(ctx, lt, t, RB, MG, BN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        night_sky(ctx, t); city(ctx, t, scroll=lt * 600)
        ctx.rectangle(0, 1320, W, H - 1320); ctx.set_source_rgb(*hx('#b8c4ce')); ctx.fill()
        resurf_side(ctx, 480 + lt * 300, 1560, 0.85, t, col=False)
        snow(ctx, t, 80, seed=3, a=0.8, speed=110)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        ride_shot(ctx, t, MG, 1.0 <= lt <= 1.0 + DUR['margeK'], x=560, u=16, extra='clap', mood_idle='grin')
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['margeK'] + 0.3:
            subtitle(ctx, "Chipped it right out of the ice! Easy!", 1.0, who="FIRST MATE MARGE", col=hx('#48cae4'))
        return
    if lt < 5.6:
        bg = blurred(lambda c_: ride_bg(c_, t), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.06
        ctx.save(); ctx.translate(540, 1500); ctx.rotate(wig)
        cine.STY['lwk'] = 0.25
        parrot(ctx, 0, 0, 26, t, mode='perch', facing=1, has=False, sd=3)
        hairclip(ctx, 10, -520, 16.0, t)
        cine.STY['lwk'] = 1.0
        ctx.restore()
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 900 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        snow(ctx, t, 50, seed=5, a=0.7, speed=140, size=(3, 8))
        grade(ctx, (0.85, 0.88, 1.0), 1.0)
        letterbox(ctx)
        if 4.65 <= lt <= 4.65 + DUR['sqK'] + 0.3:
            subtitle(ctx, "Sparkly! Sparkly!", 1.0, who="SQUAWK", col=hx('#80ed99'))
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.6) / 2.9)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        ride_shot(ctx, t, RB, 5.75 <= lt <= 5.75 + DUR['redK'], x=500, u=15, extra='tray', mood_idle='grin',
                  coin=(500, 1210, 70), lx=240)
        ctx.restore()
        letterbox(ctx)
        if 5.75 <= lt <= 5.75 + DUR['redK'] + 0.3:
            subtitle(ctx, "Arr! There be a picture on the back!", 1.0, who="CAPTAIN REDBEARD", col=hx('#ff6b6b'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        night_sky(ctx, t); grade(ctx, (0.6, 0.6, 0.8), 1.0)
        light(ctx, 540, 1000, 800, (1, 0.85, 0.55), 0.5)
        fl = smooth(clamp(k / 0.6))
        sx = abs(math.cos(fl * math.pi))
        ctx.save(); ctx.translate(540, 1000); ctx.scale(max(0.03, sx), 1)
        doubloon(ctx, 0, 0, 300, t, pic=('fish' if fl > 0.5 else None), glow=0.8)
        ctx.restore()
        snow(ctx, t, 40, seed=6, a=0.6, speed=100)
        letterbox(ctx)
        flash(ctx, (1 - clamp((k - 0.6) / 0.15)) * (1 if k > 0.6 else 0) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    ride_shot(ctx, t, dict(BN, slip=0.0), 9.45 <= lt <= 9.45 + DUR['barnK'], x=540, u=19, extra='telescope', mood_idle='grin', lx=260)
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['barnK'] + 0.3:
        subtitle(ctx, "A fish... the next one is at the aquarium!", 1.0, who="LITTLE BARNEY", col=hx('#ffd60a'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
