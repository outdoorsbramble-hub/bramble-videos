"""Cinematic outro shots for S1E6 (train station), built on cine.py's toolkit."""
import math, random
import cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, TITLE_FONT, BODY_FONT
from ep4 import map_piece, back_out, ease_out, ease_io, clamp
from rig import smooth
from overhead import shape, ell_pts
from overhead import BOIL
from overhead2 import person
import cine
from cine import (W, H, BAR, letterbox, subtitle, big, big_dog, blurred, light, grade, flash, shake, headrest, night_sky,
                  plane_side)
from stadium2 import TEAM, AWAY
from mall import handbag_sprite, box_stack
from rig import smooth
from rig import person as rperson
from overhead import STY, dog as dog_top
from overhead2 import rand_person

VP = (540, 760)

def ferris(c, x, y, r, t, col=(0.1, 0.06, 0.18), lights=True):
    c.set_source_rgb(*col); c.set_line_width(max(2, r * 0.03))
    c.move_to(x - r * 0.6, y + r * 1.25); c.line_to(x, y); c.line_to(x + r * 0.6, y + r * 1.25); c.stroke()
    c.arc(x, y, r, 0, 6.3); c.stroke()
    for k in range(12):
        a = t * 0.2 + k * math.pi / 6
        c.move_to(x, y); c.line_to(x + r * math.cos(a), y + r * math.sin(a))
    c.set_line_width(max(1, r * 0.012)); c.stroke()
    if lights:
        for k in range(24):
            a = t * 0.2 + k * math.pi / 12
            on = (int(t * 5) + k) % 3 != 0
            c.arc(x + r * math.cos(a), y + r * math.sin(a), max(2, r * 0.025), 0, 6.3)
            c.set_source_rgba(1, 0.85, 0.4, 0.95 if on else 0.3); c.fill()

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: park_corridor(c, t, scroll=t * 0.3), sigma=14)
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

def firework(ctx, x, y, age, col, n=18, r=180):
    if age < 0 or age > 1.6:
        return
    k = ease_out(min(1, age / 0.9))
    a = max(0.0, 1 - age / 1.6)
    for q in range(n):
        ang = q * 2 * math.pi / n
        px, py = x + r * k * math.cos(ang), y + r * k * math.sin(ang) + 40 * age * age
        ctx.move_to(px - 0.25 * r * k * math.cos(ang) * 0.4, py - 0.25 * r * k * math.sin(ang) * 0.4)
        ctx.line_to(px, py)
        ctx.set_source_rgba(*col, a); ctx.set_line_width(5); ctx.stroke()
        ctx.arc(px, py, 4, 0, 6.3); ctx.set_source_rgba(1, 1, 1, a); ctx.fill()
    if age < 0.3:
        cine.light(ctx, x, y, r * 2, col, 0.4 * (1 - age / 0.3))

FW_UNUSED = [(0.15, 300, 420, (1, 0.3, 0.5)), (0.55, 760, 340, (0.4, 0.8, 1)), (1.0, 520, 260, (1, 0.85, 0.3)),
      (1.5, 860, 520, (0.6, 1, 0.5)), (1.9, 220, 300, (1, 0.5, 0.2)), (2.3, 640, 450, (0.8, 0.5, 1))]

# ---------------- inside the getaway van ----------------

SHOPC = [hx('#e76f51'), hx('#ffb703'), hx('#2a9d8f'), hx('#3a86ff'), hx('#9d4edd'), hx('#ff70a6')]
SHOPN = ["SHOES", "TOYS", "BOOKS", "PHONES", "FASHION", "SWEETS"]

def big(ctx, f, x, feet, u, t, **kw):
    STY['lwk'] = min(1.0, 3.2 / u); STY['ampk'] = min(1.0, 1.6 / u)
    rperson(ctx, x, feet, u, f, t, **kw)
    STY['lwk'] = 1.0; STY['ampk'] = 1.0

def _esc_y(x):
    return ESC_A[1] + (x - ESC_A[0]) * (ESC_B[1] - ESC_A[1]) / (ESC_B[0] - ESC_A[0])

# ---------------- inside the getaway taxi ----------------

def park_corridor(c, t, scroll=0.0):
    """Station panorama: arched glass roof, trains at the platforms, the departures board (used blurred behind close-ups)."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#bcdff0')); g.add_color_stop_rgb(0.45, *hx('#e9ecef')); g.add_color_stop_rgb(0.6, *hx('#d6d0c4'))
    g.add_color_stop_rgb(1, *hx('#c8bfae'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    for k in range(-2, 8):
        x = k * 170
        c.move_to(x, 0); c.curve_to(x + 40, 200, x + 80, 380, x + 85, 560); c.set_source_rgb(*hx('#495057')); c.set_line_width(12); c.stroke()
    for y in (140, 300, 460):
        c.move_to(0, y); c.line_to(W, y); c.set_source_rgba(0.3, 0.3, 0.35, 0.6); c.set_line_width(8); c.stroke()
    for k, col in enumerate(('#e63946', '#3a86ff', '#2a9d8f')):
        x = 80 + k * 340 - scroll * 40
        c.rectangle(x, 600, 260, 480); c.set_source_rgb(*hx('#dee2e6')); c.fill()
        c.rectangle(x, 600, 260, 40); c.set_source_rgb(*hx(col)); c.fill()
        c.rectangle(x + 30, 700, 200, 120); c.set_source_rgb(*hx('#14213d')); c.fill()
        c.rectangle(x, 960, 260, 120); c.set_source_rgb(*hx('#ffd60a')); c.fill()
    c.rectangle(360, 380, 360, 160); c.set_source_rgb(*hx('#14213d')); c.fill()
    for q in range(4):
        c.rectangle(380, 400 + q * 34, 320, 12); c.set_source_rgba(1, 0.72, 0.15, 0.9); c.fill()

def chase_bg(c, scroll):
    """Side-on platform: a long train standing behind, pillars and the yellow edge line racing past."""
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, *hx('#bcdff0')); g.add_color_stop_rgb(0.3, *hx('#e9ecef')); g.add_color_stop_rgb(0.64, *hx('#d6d0c4'))
    g.add_color_stop_rgb(1, *hx('#bfb5a3'))
    c.rectangle(0, 0, W, H); c.set_source(g); c.fill()
    off = scroll * 0.6
    c.rectangle(0, 520, W, 700); c.set_source_rgb(*hx('#dee2e6')); c.fill()
    c.rectangle(0, 520, W, 50); c.set_source_rgb(*hx('#3a86ff')); c.fill()
    c.rectangle(0, 1110, W, 50); c.set_source_rgb(*hx('#3a86ff')); c.fill()
    for k in range(-1, 8):
        x = k * 230 - off % 230
        c.rectangle(x + 30, 640, 150, 200); c.set_source_rgb(*hx('#14213d')); c.fill()
        c.rectangle(x + 200, 600, 22, 510); c.set_source_rgba(0.2, 0.2, 0.25, 0.5); c.fill()
    c.rectangle(0, 1210, W, 26); c.set_source_rgb(*hx('#ffd60a')); c.fill()
    for k in range(-1, 6):
        x = k * 330 - scroll % 330
        c.rectangle(x, 300, 40, 920); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    for k in range(3):
        c.rectangle(0, 1300 + k * 170, W, 6); c.set_source_rgba(1, 1, 1, 0.3); c.fill()

def suitcase_big(ctx, x, y, s, col):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -9, -26, 18, 26, 3); fill_stroke(ctx, col, 1.2)
    ctx.move_to(-9, -13); ctx.line_to(9, -13); ctx.set_source_rgba(0, 0, 0, 0.3); ctx.set_line_width(1); ctx.stroke()
    for wx in (-5, 5):
        ctx.arc(wx, 1.5, 2.2, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.restore()

def shot_run(ctx, lt, t, crew, PIP, BAN):
    """Side-on tracking shot down the platform: the family run for it, Pip behind."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: chase_bg(c, scroll), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1480
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='point')
    zig_f, lola_f, sid_f = crew[0][0], crew[1][0], crew[2][0]
    ctx.move_to(430 - 6 * 5, feet - 30 - 30 * 5); ctx.line_to(430 - 26 * 5, feet - 30 - 18 * 5)
    ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke()
    suitcase_big(ctx, 430 - 30 * 5, feet - 30 + 4, 5.0, hx('#ff70a6'))
    big(ctx, dict(lola_f, mood='o'), 430, feet - 30, 5.0, t, view='side', facing=1, pose='run', walk=t * 12.5 + 1.0, stride=1.6, act='bag')
    big(ctx, dict(sid_f, mood='grin'), 650, feet, 5.4, t, view='side', facing=1, pose='run', walk=t * 11.5, stride=1.7, act='book')
    big(ctx, dict(zig_f, mood='grin'), 860, feet + 20, 5.6, t, view='side', facing=1, pose='run', walk=t * 14 + 2.0, stride=1.8, act='cheer')
    bx = 990 + 20 * math.sin(t * 6)
    big_dog(ctx, bx, feet + 40, 6.2, dict(BAN, wallet=False), t, facing=1, walk=t * 18)
    map_piece(ctx, bx + 20 * 6.2, feet + 40 - 9 * 6.2, 0.55, glow_a=0.6)
    ctx.restore()
    for k in range(4):
        x = W + 300 - ((lt * 2600 + k * 520) % (W + 900))
        ctx.save(); ctx.translate(x, 2080 + 40 * (k % 2)); ctx.scale(8, 8)
        ctx.set_source_rgba(0.08, 0.08, 0.12, 0.7); ctx.arc(0, -56, 10, 0, 6.3); ctx.fill(); rrect(ctx, -16, -45, 32, 50, 12); ctx.fill()
        ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

def shot_wave(ctx, lt, t, PIP):
    """(kept name) Pip sprints at the ticket barrier, the paddles snap shut, he flips over and lands flat."""
    BOIL['f'] = int(t * 10)
    bgs = blurred(lambda c: park_corridor(c, t, 0.0), sigma=10)
    hit, land = 0.95, 1.55
    ctx.save(); shake(ctx, t, 3 + (14 if hit - 0.02 < lt < hit + 0.3 or land < lt < land + 0.25 else 0))
    ctx.set_source_surface(bgs); ctx.paint()
    floor = 1600
    ctx.rectangle(0, floor, W, H - floor); ctx.set_source_rgb(*hx('#c8bfae')); ctx.fill()
    shut = lt > hit - 0.25
    # the barrier: two cabinets with a pair of red paddles between
    for cx in (430, 760):
        rrect(ctx, cx - 70, floor - 420, 140, 420, 18); fill_stroke(ctx, hx('#495057'), 6)
        rrect(ctx, cx - 50, floor - 400, 100, 50, 10); ctx.set_source_rgb(*hx('#ffd60a')); ctx.fill()
    lamp = hx('#e63946') if shut else hx('#52b788')
    ctx.arc(430, floor - 300, 22, 0, 6.3); ctx.set_source_rgb(*lamp); ctx.fill()
    if shut:
        for sgn, cx in ((1, 500), (-1, 690)):
            rrect(ctx, min(cx, cx + sgn * 95), floor - 300, 95, 120, 20); fill_stroke(ctx, hx('#e63946'), 6)
    rrect(ctx, 300, floor - 560, 560, 110, 18); fill_stroke(ctx, hx('#14213d'), 6)
    msg = "SEEK ASSISTANCE" if shut else "PLEASE TOUCH IN"
    text(ctx, msg, 580, floor - 505, 48, hx('#ffb703') if shut else hx('#90be6d'))
    u = 5.4
    if lt < hit:
        x = -150 + 640 * (lt / hit)
        big(ctx, dict(PIP, mood='o'), x, floor, u, t, view='side', facing=1, pose='run', walk=t * 18, stride=2.0, act='point')
    elif lt < land:
        k = (lt - hit) / (land - hit)
        x = 490 + 450 * k; y = floor - 300 - 420 * math.sin(k * math.pi)
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * 3.6)
        big(ctx, dict(PIP, mood='o'), 0, 200, u, t, act='stretch')
        ctx.restore()
        if k < 0.3:
            text(ctx, "BONK!", 520, floor - 760, 110, YEL, outline=INK, olw=10)
    else:
        # flat on his face, hat rolling away, stars circling
        ctx.save(); ctx.translate(900, floor - 30); ctx.rotate(-math.pi / 2)
        big(ctx, dict(PIP, mood='o', hat='none'), 0, 0, u, t, act='stretch')
        ctx.restore()
        hk = clamp((lt - land) / 1.0)
        hx_ = 760 - 380 * hk
        ctx.save(); ctx.translate(hx_, floor - 40); ctx.rotate(-hk * 9)
        rrect(ctx, -60, -30, 120, 50, 14); fill_stroke(ctx, hx('#1d2c5e'), 6)
        ctx.rectangle(-60, -6, 120, 14); ctx.set_source_rgb(1, 1, 1); ctx.fill()
        ctx.restore()
        for q in range(4):
            a = t * 5 + q * math.pi / 2
            text(ctx, "*", 640 + 120 * math.cos(a), floor - 150 + 30 * math.sin(a), 60, YEL, outline=INK, olw=5)
    ctx.restore()
    letterbox(ctx)
    if 1.0 < lt < 2.5:
        subtitle(ctx, "I didn't buy a ticket!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def van_side(ctx, x, y, s, t, lights=True):
    """Side view of a train (two carriages heading right) with the family silhouetted in a lit window."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    col = (0.05, 0.04, 0.08)
    ctx.set_source_rgb(*col)
    ctx.move_to(-900, 0); ctx.line_to(-900, -150); ctx.line_to(140, -150); ctx.curve_to(200, -150, 240, -90, 250, -20); ctx.line_to(250, 0)
    ctx.close_path(); ctx.fill()
    for wx in range(-860, 200, 70):
        ctx.arc(wx, 4, 16, 0, 6.3); ctx.fill()
    for k in range(9):
        wx = -860 + k * 110
        lit = 0.85 if k != 7 else 0.95
        ctx.rectangle(wx, -122, 80, 56); ctx.set_source_rgba(1, 0.82, 0.48, lit); ctx.fill()
    ctx.set_source_rgb(*col)
    for hx_, r_ in ((-80, 15), (-52, 11)):
        ctx.arc(hx_ - 10, -84, r_, 0, 6.3); ctx.fill(); ctx.rectangle(hx_ - 10 - r_, -78, 2 * r_, 14); ctx.fill()
    ctx.arc(10, -86, 15, 0, 6.3); ctx.fill(); ctx.rectangle(-5, -80, 30, 16); ctx.fill()
    ctx.move_to(40, -66); ctx.line_to(46, -86); ctx.line_to(54, -76); ctx.line_to(60, -90); ctx.line_to(64, -66); ctx.close_path(); ctx.fill()
    ctx.rectangle(-80, -122, 4, 56); ctx.rectangle(0, -122, 4, 56); ctx.fill()
    ctx.restore()
    if lights:
        light(ctx, x + s * 250, y - s * 40, 300 * s, (1, 0.95, 0.7), 0.55)

def shot_escape(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    night_sky(ctx, t, (880, 540))
    # the station's glass arch against the night sky
    ctx.move_to(-40, 1250); ctx.curve_to(200, 650, 880, 650, 1120, 1250); ctx.line_to(1120, 1320); ctx.line_to(-40, 1320); ctx.close_path()
    ctx.set_source_rgba(0.12, 0.1, 0.2, 0.95); ctx.fill()
    for k in range(1, 9):
        x = k * 120
        ctx.move_to(x, 1300); ctx.line_to(540 + (x - 540) * 0.6, 760); ctx.set_source_rgba(1, 0.85, 0.5, 0.18); ctx.set_line_width(4); ctx.stroke()
    rrect(ctx, 330, 840, 420, 80, 16); ctx.set_source_rgb(*hx('#14213d')); ctx.fill()
    text(ctx, "PLATFORM 2", 540, 882, 44, hx('#ffb703'))
    ctx.rectangle(0, 1320, W, H - 1320); ctx.set_source_rgb(*hx('#151320')); ctx.fill()
    ctx.rectangle(0, 1380, W, 18); ctx.set_source_rgb(*hx('#ffd60a')); ctx.fill()
    k = clamp((lt - 0.1) / 3.0)
    van_side(ctx, 700 + k * 1500 * k, 1600, 0.9, t)
    for q in range(5):
        ctx.arc(700 + k * 1500 * k - 830 - q * 50, 1570 - q * 30, 30 + q * 14, 0, 6.3); ctx.set_source_rgba(0.7, 0.7, 0.8, 0.14 - q * 0.02); ctx.fill()
    # Pip on the platform shaking his fist, hatless
    ctx.save(); ctx.translate(170, 1380); ctx.scale(4.2, 4.2)
    ctx.set_source_rgb(0.04, 0.03, 0.06)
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

# ---------------- on board the night train ----------------
def van_bg(c, t, window_x=760):
    night_sky(c, t, (window_x, 520))
    c.rectangle(0, 900, W, H - 900); c.set_source_rgb(*hx('#10192e')); c.fill()
    for k in range(10):
        x = ((k * 200 - t * 300) % (W + 400)) - 200
        c.move_to(x, 900); c.curve_to(x + 60, 820, x + 140, 820, x + 200, 900); c.close_path(); c.set_source_rgb(*hx('#0b1222')); c.fill()
    for k in range(14):
        x = ((k * 131 - t * 1500) % (W + 300)) - 150; y = 960 + (k * 61) % 400
        light(c, x, y, 60, [(1, 0.7, 0.3), (1, 0.9, 0.7), (0.6, 0.8, 1)][k % 3], 0.45)
    for k in range(4):
        x = ((k * 330 - t * 2600) % (W + 400)) - 200
        c.rectangle(x, 700, 14, 400); c.set_source_rgba(0.02, 0.02, 0.05, 0.9); c.fill()

def street_sweep(ctx, t):
    """Platform lights flicking across the carriage as the train rattles through stations."""
    ph = (t * 1.3) % 1.0
    x = -400 + ph * 1900
    g = cairo.LinearGradient(x - 200, 0, x + 200, 0)
    g.add_color_stop_rgba(0, 1, 0.85, 0.6, 0); g.add_color_stop_rgba(0.5, 1, 0.85, 0.6, 0.22); g.add_color_stop_rgba(1, 1, 0.85, 0.6, 0)
    ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD); ctx.rectangle(0, 0, W, H); ctx.set_source(g); ctx.fill(); ctx.restore()

def van_shot(ctx, t, f, talking, x=540, u=16, window_x=760, extra=None, mood_idle=None):
    def _bg(c):
        van_bg(c, t, window_x)
        c.rectangle(-50, 1660, W + 100, H); c.set_source_rgb(*hx('#1d3557')); c.fill()
        for q in range(0, W, 60):
            c.rectangle(q, 1700, 30, 30); c.set_source_rgb(*hx('#e63946')); c.fill()
    bg = blurred(_bg, sigma=10)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    ctx.save(); ctx.translate(0, 5 * math.sin(t * 17) * 0.4)
    big(ctx, ff, x, 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40, u, t, act=(extra or None))
    ctx.restore()
    grade(ctx, (0.62, 0.6, 0.85), 1.0)
    light(ctx, x - 80, 640, 700, (1, 0.85, 0.6), 0.3)
    street_sweep(ctx, t)

def sandcastle_back(ctx, cx, cy, s, k=1.0):
    """(kept name) All six pieces snapped together: the complete map, leading to a museum and the Blue Moon Diamond."""
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s)
    gap = 18 * (1 - k)
    for i in range(6):
        col, row = i % 3, i // 3
        ox = (col - 1) * (80 + gap); oy = (row - 0.5) * (70 + gap)
        ctx.rectangle(ox - 40, oy - 35, 80, 70); fill_stroke(ctx, hx('#e9d8a6'), 2.5)
    ctx.set_source_rgb(*hx('#7a4e2d')); ctx.set_line_width(2)
    for (tx, ty) in ((-96, -40), (-70, 30), (-30, -48)):
        ctx.move_to(tx, ty + 10); ctx.line_to(tx + 8, ty - 6); ctx.line_to(tx + 16, ty + 10); ctx.close_path()
        ctx.set_source_rgb(*hx('#2d6a4f')); ctx.fill()
    ctx.set_dash([7, 6]); ctx.move_to(-104, 52); ctx.curve_to(-40, 20, -20, -40, 30, -10); ctx.curve_to(60, 10, 70, 30, 74, 6)
    ctx.set_source_rgb(*hx('#d62828')); ctx.set_line_width(3.5); ctx.stroke(); ctx.set_dash([])
    # the museum
    mx, my = 82, -6
    ctx.move_to(mx - 34, my - 14); ctx.line_to(mx, my - 34); ctx.line_to(mx + 34, my - 14); ctx.close_path()
    fill_stroke(ctx, hx('#f8f9fa'), 2.5)
    for q in range(4):
        ctx.rectangle(mx - 26 + q * 15, my - 12, 6, 30); ctx.set_source_rgb(*hx('#7a4e2d')); ctx.fill()
    ctx.rectangle(mx - 34, my + 18, 68, 6); ctx.fill()
    # the diamond
    gx, gy = mx, my - 52
    ctx.move_to(gx - 14, gy); ctx.line_to(gx - 7, gy - 9); ctx.line_to(gx + 7, gy - 9); ctx.line_to(gx + 14, gy); ctx.line_to(gx, gy + 16)
    ctx.close_path(); fill_stroke(ctx, hx('#4cc9f0'), 2)
    for q in range(4):
        a = t_glint[0] * 3 + q * math.pi / 2
        ctx.move_to(gx + 20 * math.cos(a), gy + 20 * math.sin(a)); ctx.line_to(gx + 28 * math.cos(a), gy + 28 * math.sin(a))
    ctx.set_source_rgb(*hx('#ffd60a')); ctx.set_line_width(2.5); ctx.stroke()
    text(ctx, "X", mx + 40, my + 40, 30, RED)
    ctx.restore()
t_glint = [0.0]

def shot_van(ctx, lt, t, SID, LOLA, ZIG, BAN, DUR):
    BOIL['f'] = int(t * 10)
    t_glint[0] = t
    if lt < 0.9:
        night_sky(ctx, t, (820, 420))
        ctx.rectangle(0, 1250, W, H - 1250); ctx.set_source_rgb(*hx('#15101e')); ctx.fill()
        for k in range(8):
            x = ((k * 170 - lt * 900) % (W + 200)) - 100
            ctx.rectangle(x, 1000, 8, 250); ctx.set_source_rgb(0.08, 0.06, 0.1); ctx.fill()
            cine.light(ctx, x + 4, 1000, 120, (1, 0.7, 0.3), 0.5)
        van_side(ctx, 600 + lt * 400, 1330, 0.85, t)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        van_shot(ctx, t, LOLA, 1.0 <= lt <= 1.0 + DUR['lolaH'], x=560, u=16, window_x=840, extra='clap', mood_idle='grin')
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['lolaH'] + 0.3:
            subtitle(ctx, "Bandit sniffed out the last piece! Good boy!", 1.0, who="LOLA", col=hx('#c77dff'))
        return
    if lt < 5.3:
        bg = blurred(lambda c_: van_bg(c_, t, 300), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.05
        ctx.save(); ctx.translate(560, 1560); ctx.rotate(wig)
        big_dog(ctx, 0, 0, 22, dict(BAN, wallet=False), t, facing=-1)
        ctx.restore()
        map_piece(ctx, 240, 1270, 1.1, glow_a=0.8)
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 1000 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        grade(ctx, (0.62, 0.6, 0.85), 1.0); light(ctx, 400, 1300, 700, (1, 0.8, 0.5), 0.3)
        letterbox(ctx)
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.3) / 3.2)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        van_shot(ctx, t, SID, 5.35 <= lt <= 5.35 + DUR['sidG'], x=540, u=16, window_x=240, extra='tray', mood_idle='grin')
        for i in range(6):
            map_piece(ctx, 470 + (i % 3) * 70, 1400 + (i // 3) * 60, 0.75, glow_a=0.4 + 0.3 * math.sin(t * 5 + i))
        ctx.restore()
        letterbox(ctx)
        if 5.35 <= lt <= 5.35 + DUR['sidG'] + 0.4:
            subtitle(ctx, "All six pieces! Put them together!", 1.0, who="BIG SID", col=hx('#ffd166'))
        return
    if lt < 9.4:
        k = (lt - 8.5) / 0.9
        night_sky(ctx, t, (900, 300)); grade(ctx, (0.5, 0.5, 0.7), 1.0)
        light(ctx, 540, 1000, 800, (1, 0.8, 0.5), 0.5)
        sandcastle_back(ctx, 540, 1000, 3.2, smooth(clamp(k / 0.6)))
        letterbox(ctx)
        flash(ctx, (1 - clamp((k - 0.6) / 0.15)) * (1 if k > 0.6 else 0) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    van_shot(ctx, t, ZIG, 9.45 <= lt <= 9.45 + DUR['zigF'], x=540, u=19, window_x=260, extra='cheer', mood_idle='grin')
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['zigF'] + 0.3:
        subtitle(ctx, "The Blue Moon Diamond... is in the museum!", 1.0, who="LITTLE ZIGGY", col=hx('#ff6b6b'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
