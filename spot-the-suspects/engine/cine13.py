"""Cinematic outro shots for S1E7 (the museum, series finale), built on cine.py's toolkit.
Order: Pip's close-up, a side-on chase through the gallery, the family slip on the WET FLOOR sign (callback to E1) and Pip
finally catches them, "THEY GOT AWAY... NOT THIS TIME!", then the family bickering in a jail cell."""
import math, random
import cairocffi as cairo
from base import rrect, fill_stroke, hx, text, INK, RED, YEL, WHITE, TITLE_FONT, BODY_FONT
from ep4 import map_piece, back_out, ease_out, ease_io, clamp
from rig import smooth
from overhead import BOIL, STY, dog as dog_top
from rig import person as rperson
import cine
from cine import W, H, BAR, letterbox, subtitle, big_dog, blurred, light, grade, flash, shake, night_sky

def big(ctx, f, x, feet, u, t, **kw):
    STY['lwk'] = min(1.0, 3.2 / u); STY['ampk'] = min(1.0, 1.6 / u)
    rperson(ctx, x, feet, u, f, t, **kw)
    STY['lwk'] = 1.0; STY['ampk'] = 1.0

def gem(ctx, x, y, s, t, a=1.0):
    """The Blue Moon Diamond at close-up size."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.move_to(-7, 0); ctx.line_to(-3.5, -4.5); ctx.line_to(3.5, -4.5); ctx.line_to(7, 0); ctx.line_to(0, 8); ctx.close_path()
    ctx.set_source_rgba(*hx('#4cc9f0'), a); ctx.fill_preserve(); ctx.set_source_rgba(*INK, a); ctx.set_line_width(0.6); ctx.stroke()
    ctx.move_to(-7, 0); ctx.line_to(7, 0); ctx.move_to(-3.5, -4.5); ctx.line_to(0, 8); ctx.line_to(3.5, -4.5)
    ctx.set_source_rgba(1, 1, 1, 0.65 * a); ctx.set_line_width(0.4); ctx.stroke()
    g = 0.5 + 0.5 * math.sin(t * 7)
    for q in range(4):
        ang = q * math.pi / 2 + t * 1.5
        ctx.move_to(9 * math.cos(ang), -1 + 9 * math.sin(ang)); ctx.line_to((12 + 4 * g) * math.cos(ang), -1 + (12 + 4 * g) * math.sin(ang))
    ctx.set_source_rgba(1, 0.95, 0.6, a); ctx.set_line_width(1.0); ctx.stroke()
    ctx.restore()

def big_bone(ctx, x, y, s, ang=0.0):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s)
    ctx.rectangle(-8, -1.6, 16, 3.2)
    for bx in (-8, 8):
        for by in (-1.8, 1.8):
            ctx.new_sub_path(); ctx.arc(bx, by, 2.4, 0, 6.3)
    ctx.set_source_rgb(*hx('#efe6cf')); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(0.5); ctx.stroke()
    ctx.restore()

# ---------------- backgrounds ----------------
FRAME_COLS = ['#a9d6e5', '#3d2c2e', '#f4a261', '#ffd166', '#2b2d42']
def museum_corridor(c, t, scroll=0.0):
    """Gallery panorama: burgundy walls, framed paintings, marble columns (used blurred behind close-ups)."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#7d2e3a')); c.fill()
    c.rectangle(0, 0, W, 180); c.set_source_rgb(*hx('#f1efe9')); c.fill()
    for k in range(-1, 7):
        x = k * 200 - (scroll * 40) % 200
        c.rectangle(x + 30, 420, 140, 180); c.set_source_rgb(*hx('#c9a227')); c.fill()
        c.rectangle(x + 42, 432, 116, 156); c.set_source_rgb(*hx(FRAME_COLS[k % 5])); c.fill()
    for x in (90, 990):
        c.rectangle(x - 50, 0, 100, 1300); c.set_source_rgb(*hx('#ece8df')); c.fill()
        for q in range(4):
            c.rectangle(x - 40 + q * 24, 0, 6, 1300); c.set_source_rgba(0, 0, 0, 0.08); c.fill()
    c.rectangle(0, 1200, W, H - 1200); c.set_source_rgb(*hx('#e8e2d6')); c.fill()
    for k in range(-1, 12):
        x = k * 120 - (scroll * 80) % 120
        c.move_to(x, 1200); c.line_to(x - 200, H); c.set_source_rgba(0, 0, 0, 0.06); c.set_line_width(3); c.stroke()

def gallery_side(c, scroll):
    """Side-on gallery for the chase: paintings and columns racing past, a marble floor."""
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#7d2e3a')); c.fill()
    c.rectangle(0, 0, W, 260); c.set_source_rgb(*hx('#f1efe9')); c.fill()
    off = scroll * 0.6
    for k in range(-1, 7):
        x = k * 260 - off % 260
        c.rectangle(x + 40, 560, 180, 230); c.set_source_rgb(*hx('#c9a227')); c.fill()
        c.rectangle(x + 54, 574, 152, 202); c.set_source_rgb(*hx(FRAME_COLS[k % 5])); c.fill()
        c.arc(x + 130, 670, 40, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.25); c.fill()
    c.rectangle(0, 1150, W, H - 1150); c.set_source_rgb(*hx('#e8e2d6')); c.fill()
    c.rectangle(0, 1150, W, 20); c.set_source_rgb(*hx('#4a1820')); c.fill()
    for k in range(-1, 6):
        x = k * 330 - scroll % 330
        c.rectangle(x, 260, 70, 900); c.set_source_rgb(*hx('#ece8df')); c.fill()
        c.rectangle(x + 10, 260, 10, 900); c.set_source_rgba(0, 0, 0, 0.1); c.fill()
    for k in range(3):
        c.rectangle(0, 1300 + k * 170, W, 6); c.set_source_rgba(1, 1, 1, 0.4); c.fill()

# ---------------- shots ----------------
def shot_pip_cu(ctx, lt, t, PIP):
    BOIL['f'] = int(t * 10)
    bg = blurred(lambda c: museum_corridor(c, t, scroll=t * 0.3), sigma=14)
    z = 1.0 + 0.10 * ease_out(lt / 1.7)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000); shake(ctx, t, 6)
    ctx.set_source_surface(bg); ctx.paint()
    shouting = 0.25 < lt < 1.3
    f = dict(PIP, mood='o' if (shouting and int(lt * 10) % 2 == 0) else 'grin')
    big(ctx, f, 540, 1700, 15, t, act='point')
    ctx.restore()
    on = int(t * 6) % 2
    light(ctx, 0, 700, 900, (1, 0.15, 0.15), 0.55 if on else 0.15)
    light(ctx, W, 700, 900, (1, 0.15, 0.15), 0.15 if on else 0.55)
    letterbox(ctx)
    if on:
        text(ctx, "ALARM!", W / 2, 260, 70, hx('#ff4d4d'), outline=INK, olw=8)
    if 0.25 < lt < 1.6:
        subtitle(ctx, "Stop! Police!", ease_out((lt - 0.25) / 0.15), who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def shot_run(ctx, lt, t, crew, PIP, BAN):
    """Side-on tracking shot through the gallery: Lola clutching the diamond, Bandit with his bone, Pip behind."""
    BOIL['f'] = int(t * 10)
    scroll = lt * 1400
    bg = blurred(lambda c: gallery_side(c, scroll), sigma=5)
    ctx.save(); shake(ctx, t, 5)
    ctx.set_source_surface(bg); ctx.paint()
    feet = 1480
    px = 60 + 120 * math.sin(min(1.0, lt / 2.6) * math.pi * 0.8)
    big(ctx, dict(PIP, mood='o'), px, feet + 10, 4.6, t, view='side', facing=1, pose='run', walk=t * 12, stride=1.7, act='point')
    zig_f, lola_f, sid_f = crew[0][0], crew[1][0], crew[2][0]
    big(ctx, dict(lola_f, mood='o'), 430, feet - 30, 5.0, t, view='side', facing=1, pose='run', walk=t * 12.5 + 1.0, stride=1.6, act='cheer')
    gem(ctx, 430 + 8 * 5.0, feet - 30 - 92 * 5.0 + 10 * math.sin(t * 12), 6.0, t)
    big(ctx, dict(sid_f, mood='grin'), 650, feet, 5.4, t, view='side', facing=1, pose='run', walk=t * 11.5, stride=1.7, act='book')
    big(ctx, dict(zig_f, mood='grin'), 860, feet + 20, 5.6, t, view='side', facing=1, pose='run', walk=t * 14 + 2.0, stride=1.8, act='cheer')
    bx = 990 + 20 * math.sin(t * 6)
    big_dog(ctx, bx, feet + 40, 6.2, dict(BAN, wallet=False), t, facing=1, walk=t * 18)
    big_bone(ctx, bx + 21 * 6.2, feet + 40 - 15 * 6.2, 5.0, 0.15)
    ctx.restore()
    rng = random.Random(int(t * 12))
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5)
    for k in range(14):
        y = rng.uniform(300, 1500); x = rng.uniform(0, W)
        ctx.move_to(x, y); ctx.line_to(x - rng.uniform(120, 300), y)
    ctx.stroke()
    on = int(t * 6) % 2
    light(ctx, W / 2, 300, 900, (1, 0.15, 0.15), 0.35 if on else 0.1)
    letterbox(ctx)
    flash(ctx, 1 - clamp(lt / 0.12))

def wet_floor_sign(ctx, x, floor, s):
    ctx.save(); ctx.translate(x, floor); ctx.scale(s, s)
    ctx.move_to(-22, 0); ctx.line_to(-12, -64); ctx.line_to(12, -64); ctx.line_to(22, 0); ctx.close_path()
    fill_stroke(ctx, hx('#ffd60a'), 1.4)
    ctx.move_to(-4, -50); ctx.line_to(2, -38); ctx.line_to(-3, -38); ctx.line_to(4, -24)
    ctx.set_source_rgb(*INK); ctx.set_line_width(2.2); ctx.stroke()
    ctx.arc(1, -54, 2.2, 0, 6.3); ctx.fill()
    ctx.restore()
    text(ctx, "WET", x, floor - 12 * s, 6 * s, INK)
    text(ctx, "FLOOR", x, floor - 6 * s, 5 * s, INK)

SLIPPERS = [(0, 0.80), (1, 0.97), (2, 1.14)]     # (who, hit time): Lola, Sid, Ziggy
def shot_slip(ctx, lt, t, PIP, SID, LOLA, ZIG, BAN):
    """The family sprint across the cleaner's wet floor, feet fly up, they land in a heap; the diamond flies into
    Pip's hands and the handcuffs go on."""
    BOIL['f'] = int(t * 10)
    bgs = blurred(lambda c: museum_corridor(c, t, 0.0), sigma=10)
    land_any = any(h + 0.45 < lt < h + 0.65 for _, h in SLIPPERS)
    ctx.save(); shake(ctx, t, 3 + (14 if land_any else 0))
    ctx.set_source_surface(bgs); ctx.paint()
    floor = 1600
    ctx.rectangle(0, floor, W, H - floor); ctx.set_source_rgb(*hx('#e8e2d6')); ctx.fill()
    ctx.save(); ctx.translate(560, floor + 40); ctx.scale(1, 0.18)
    ctx.arc(0, 0, 260, 0, 6.3); ctx.set_source_rgba(0.55, 0.8, 1, 0.55); ctx.fill(); ctx.restore()
    wet_floor_sign(ctx, 150, floor + 30, 4.4)
    fam = [LOLA, SID, ZIG]
    sizes = [5.0, 5.4, 5.6]
    landed = []
    for who, h in SLIPPERS:
        f = fam[who]; u = sizes[who]
        if lt < h:
            x = 560 - 950 * (h - lt)
            big(ctx, dict(f, mood='grin'), x, floor, u, t, view='side', facing=1, pose='run', walk=t * 14 + who, stride=1.8,
                act=('cheer' if who == 0 else 'book'))
            if who == 0:
                gem(ctx, x + 8 * u, floor - 92 * u, 6.0, t)
        elif lt < h + 0.5:
            k = (lt - h) / 0.5
            x = 560 + (260 + who * 40) * k; y = floor - 300 * math.sin(k * math.pi) * (1 - 0.3 * who) - who * 95 * smooth(k)
            ctx.save(); ctx.translate(x, y); ctx.rotate(-k * math.pi / 2 * 1.0)
            big(ctx, dict(f, mood='o'), 0, 0, u, t, act='stretch')
            ctx.restore()
        else:
            landed.append((who, f, u))
    for who, f, u in landed:
        x = 820 + who * 40; y = floor - who * 95
        ctx.save(); ctx.translate(x, y); ctx.rotate(-math.pi / 2)
        big(ctx, dict(f, mood='o'), 0, 0, u, t, act='stretch')
        ctx.restore()
    if len(landed) == 3:
        for q in range(4):
            a = t * 5 + q * math.pi / 2
            text(ctx, "*", 760 + 150 * math.cos(a), floor - 330 + 30 * math.sin(a), 60, YEL, outline=INK, olw=5)
    if 0.82 < lt < 1.3:
        text(ctx, "WHOOPS!", 620, 520, 110, YEL, outline=INK, olw=10)
    if 1.6 < lt < 1.95:
        text(ctx, "SPLAT!", 760, 700, 120, hx('#ff6b6b'), outline=INK, olw=10)
    # Bandit skids in after them and plonks down on top of the heap
    if lt > 1.2:
        k = clamp((lt - 1.2) / 0.5)
        bx = 300 + 560 * k; by = floor - 250 * smooth(k) - 60 * math.sin(k * math.pi)
        big_dog(ctx, bx, by, 6.2, dict(BAN, wallet=False), t, facing=1, walk=(t * 18 if k < 1 else 0.0))
        big_bone(ctx, bx + 21 * 6.2, by - 15 * 6.2, 5.0, 0.15)
    # the diamond flies up out of Lola's hands and drops into Pip's
    h0 = SLIPPERS[0][1]
    pip_x = -160 + 600 * clamp((lt - 1.0) / 0.7)
    if lt > 1.0:
        catching = lt > 1.85
        big(ctx, dict(PIP, mood=('grin' if catching else 'o')), pip_x, floor, 5.4, t, view=('front' if catching else 'side'), facing=1,
            pose=('stand' if lt > 1.7 else 'run'), walk=(t * 16 if lt < 1.7 else None), stride=1.8, act=('cheer' if catching else 'point'))
    if h0 < lt < 1.85:
        k = (lt - h0) / (1.85 - h0)
        x0, y0 = 560 + 8 * 5.0, floor - 92 * 5.0
        x1, y1 = 440, floor - 95 * 5.4
        gx = x0 + (x1 - x0) * k; gy = y0 + (y1 - y0) * k - 520 * math.sin(k * math.pi)
        gem(ctx, gx, gy, 6.0, t * 3)
    elif lt >= 1.85:
        gem(ctx, pip_x - 10, floor - 100 * 5.4, 6.0, t)
    if lt > 2.0:
        k = back_out((lt - 2.0) / 0.25)
        ctx.save(); ctx.translate(860, floor - 150); ctx.scale(k, k)
        for dx in (-40, 40):
            ctx.arc(dx, 0, 34, 0, 6.3); ctx.set_source_rgb(*hx('#ced4da')); ctx.set_line_width(14); ctx.stroke()
            ctx.arc(dx, 0, 34, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        ctx.move_to(-8, 0); ctx.line_to(8, 0); ctx.set_source_rgb(*hx('#adb5bd')); ctx.set_line_width(8); ctx.stroke()
        ctx.restore()
        text(ctx, "CLICK!", 860, floor - 330, 90, WHITE, outline=INK, olw=10)
    ctx.restore()
    letterbox(ctx)
    if 1.15 < lt < 2.65:
        subtitle(ctx, "You're under arrest!", 1.0, who="OFFICER PIP", col=hx('#4cc9f0'))
    flash(ctx, 1 - clamp(lt / 0.15))

def police_van(ctx, x, y, s, t):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    rrect(ctx, -260, -190, 470, 170, 20); fill_stroke(ctx, hx('#f8f9fa'), 3)
    ctx.move_to(210, -190); ctx.line_to(270, -110); ctx.line_to(290, -20); ctx.line_to(210, -20); ctx.close_path(); fill_stroke(ctx, hx('#f8f9fa'), 3)
    ctx.move_to(220, -175); ctx.line_to(262, -112); ctx.line_to(220, -112); ctx.close_path(); ctx.set_source_rgb(*hx('#a9d6e5')); ctx.fill()
    for q in range(6):
        ctx.rectangle(-260 + q * 80, -100, 40, 26); ctx.set_source_rgb(*(hx('#1d4ed8') if q % 2 == 0 else hx('#ffd60a'))); ctx.fill()
    text(ctx, "POLICE", -40, -140, 44, hx('#1d4ed8'))
    # barred back window with three faces
    rrect(ctx, -240, -180, 110, 70, 8); ctx.set_source_rgb(*hx('#14213d')); ctx.fill()
    for q in range(3):
        ctx.arc(-218 + q * 34, -140, 11, 0, 6.3); ctx.set_source_rgb(*hx('#e3a87e')); ctx.fill()
    for q in range(4):
        ctx.rectangle(-236 + q * 32, -180, 4, 70); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
    for wx in (-160, 150):
        ctx.arc(wx, -20, 42, 0, 6.3); fill_stroke(ctx, hx('#1b1b24'), 3)
        ctx.arc(wx, -20, 16, 0, 6.3); ctx.set_source_rgb(*hx('#adb5bd')); ctx.fill()
    on = int(t * 8) % 2
    rrect(ctx, -30, -214, 60, 24, 8); ctx.set_source_rgb(*(hx('#4cc9f0') if on else hx('#1d4ed8'))); ctx.fill()
    ctx.restore()
    light(ctx, x, y - 200 * s, 260 * s, (0.3, 0.5, 1), 0.7 if on else 0.25)

def shot_caught(ctx, lt, t, PIP):
    """(replaces the escape) Night outside the museum: the police van drives the family away.
    "THEY GOT AWAY..." is crossed out and stamped "NOT THIS TIME!"."""
    BOIL['f'] = int(t * 10)
    night_sky(ctx, t, (880, 520))
    # museum facade
    col = (0.12, 0.1, 0.2)
    ctx.move_to(60, 860); ctx.line_to(540, 640); ctx.line_to(1020, 860); ctx.close_path(); ctx.set_source_rgb(*col); ctx.fill()
    ctx.rectangle(80, 860, 920, 40); ctx.fill()
    for k in range(6):
        x = 130 + k * 165
        ctx.rectangle(x, 900, 56, 340); ctx.set_source_rgb(0.16, 0.14, 0.26); ctx.fill()
    for k in range(5):
        x = 200 + k * 165
        ctx.rectangle(x, 960, 80, 200); ctx.set_source_rgba(1, 0.8, 0.45, 0.35); ctx.fill()
    text(ctx, "CITY MUSEUM", 540, 820, 44, hx('#ffb703'))
    for q in range(3):
        ctx.rectangle(40 - q * 20, 1240 + q * 30, 1000 + q * 40, 30); ctx.set_source_rgb(0.18 - q * 0.02, 0.16, 0.26); ctx.fill()
    ctx.rectangle(0, 1330, W, H - 1330); ctx.set_source_rgb(*hx('#151320')); ctx.fill()
    k = clamp((lt - 0.5) / 2.8)
    police_van(ctx, 520 + 1300 * k * k, 1560, 0.95, t)
    for q in range(5):
        ctx.arc(520 + 1300 * k * k - 290 - q * 50, 1530 - q * 26, 26 + q * 12, 0, 6.3)
        ctx.set_source_rgba(0.7, 0.7, 0.8, 0.12 - q * 0.02); ctx.fill()
    # Pip on the steps, punching the air
    ctx.save(); ctx.translate(170, 1330); ctx.scale(4.2, 4.2)
    ctx.set_source_rgb(0.04, 0.03, 0.06)
    ctx.arc(0, -56, 9, 0, 6.3); ctx.fill()
    ctx.rectangle(-9, -68, 18, 5); ctx.fill(); ctx.rectangle(-6, -74, 12, 7); ctx.fill()
    ctx.move_to(-12, -46); ctx.line_to(12, -46); ctx.line_to(14, -20); ctx.line_to(-14, -20); ctx.close_path(); ctx.fill()
    ctx.rectangle(-11, -20, 9, 20); ctx.rectangle(2, -20, 9, 20); ctx.fill()
    ctx.set_line_width(5); ctx.move_to(10, -42); ctx.line_to(20, -70 - 4 * abs(math.sin(t * 8))); ctx.stroke()
    ctx.restore()
    letterbox(ctx)
    a = clamp((lt - 0.15) / 0.4)
    if a > 0:
        ctx.select_font_face(TITLE_FONT); ctx.set_font_size(62)
        s_ = "THEY GOT AWAY..."
        spacing = 4 + 8 * (1 - a)
        widths = [ctx.text_extents(ch)[4] for ch in s_]
        tw = sum(widths) + spacing * (len(s_) - 1)
        x = W / 2 - tw / 2
        for ch, wd in zip(s_, widths):
            ctx.move_to(x, 330); ctx.set_source_rgba(1, 0.95, 0.85, a * (0.55 if lt > 1.3 else 1)); ctx.show_text(ch); x += wd + spacing
        sk = clamp((lt - 1.05) / 0.2)
        if sk > 0:
            ctx.move_to(W / 2 - tw / 2 - 20, 310); ctx.line_to(W / 2 - tw / 2 - 20 + (tw + 40) * sk, 302)
            ctx.set_source_rgb(*hx('#e63946')); ctx.set_line_width(12); ctx.stroke()
    st = clamp((lt - 1.3) / 0.16)
    if st > 0:
        sc = 1.0 + 1.5 * (1 - st)
        ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(-0.08); ctx.scale(sc, sc)
        rrect(ctx, -380, -70, 760, 140, 18); ctx.set_source_rgba(*hx('#e63946'), st); ctx.fill()
        text(ctx, "NOT THIS TIME!", 0, 4, 84, WHITE, outline=INK, olw=8, alpha=st)
        ctx.restore()
    flash(ctx, 1 - clamp(lt / 0.2), (0, 0, 0))
    flash(ctx, clamp((lt - 3.0) / 0.3), (0, 0, 0))

# ---------------- in the cells ----------------
def cell_bg(c, t, window_x=760):
    c.rectangle(0, 0, W, H); c.set_source_rgb(*hx('#5c677d')); c.fill()
    for row in range(0, 30):
        y = row * 70
        for k in range(-1, 9):
            x = k * 150 + (75 if row % 2 else 0)
            c.rectangle(x + 4, y + 4, 142, 62); c.set_source_rgb(*hx('#6c7a91' if (row + k) % 3 else '#66728a')); c.fill()
    # small barred window with moonlight
    c.rectangle(window_x - 120, 380, 240, 200); c.set_source_rgb(*hx('#0b1a3a')); c.fill()
    c.arc(window_x + 50, 440, 34, 0, 6.3); c.set_source_rgb(*hx('#f8f4d8')); c.fill()
    for q in range(4):
        c.rectangle(window_x - 100 + q * 60, 380, 12, 200); c.set_source_rgb(*hx('#2b2d42')); c.fill()
    g = cairo.LinearGradient(window_x, 580, window_x - 300, 1500)
    g.add_color_stop_rgba(0, 0.9, 0.95, 1, 0.25); g.add_color_stop_rgba(1, 0.9, 0.95, 1, 0)
    c.move_to(window_x - 120, 580); c.line_to(window_x + 120, 580); c.line_to(window_x - 100, 1500); c.line_to(window_x - 600, 1500)
    c.close_path(); c.set_source(g); c.fill()
    c.rectangle(0, 1620, W, H); c.set_source_rgb(*hx('#3d4555')); c.fill()

def bars(ctx, xs, top=0, bot=H, shake_x=0.0):
    for x in xs:
        x += shake_x
        ctx.rectangle(x - 15, top, 30, bot - top); ctx.set_source_rgb(*hx('#22252e')); ctx.fill()
        ctx.rectangle(x - 9, top, 7, bot - top); ctx.set_source_rgba(1, 1, 1, 0.18); ctx.fill()
    ctx.rectangle(0, 470, W, 26); ctx.set_source_rgb(*hx('#22252e')); ctx.fill()
    ctx.rectangle(0, 1560, W, 26); ctx.fill()

def cell_shot(ctx, t, f, talking, x=540, u=16, window_x=760, extra=None, mood_idle=None):
    bg = blurred(lambda c: cell_bg(c, t, window_x), sigma=10)
    ctx.set_source_surface(bg); ctx.paint()
    ff = dict(f)
    if talking:
        ff['mood'] = 'o' if int(t * 9) % 2 == 0 else 'grin'
    elif mood_idle:
        ff['mood'] = mood_idle
    big(ctx, ff, x, 900 + 57 * u * (0.7 if f.get('kid') else 1) + 40, u, t, act=(extra or None))
    grade(ctx, (0.72, 0.76, 0.92), 1.0)
    light(ctx, x - 80, 640, 700, (0.9, 0.95, 1), 0.25)
    bars(ctx, (x - 560, x - 380, x + 380, x + 560))

def diamond_home(ctx, t, k):
    """Cutaway: the Blue Moon Diamond back on its cushion under the glass, spotlit."""
    ctx.set_source_rgb(*hx('#2a0f16')); ctx.paint()
    light(ctx, 540, 900, 800, (1, 0.9, 0.7), 0.45)
    rrect(ctx, 300, 1100, 480, 420, 10); fill_stroke(ctx, hx('#f1efe9'), 6)
    rrect(ctx, 400, 1030, 280, 90, 30); ctx.set_source_rgb(*hx('#3a0ca3')); ctx.fill()
    gem(ctx, 540, 960 - 10 * (1 - k), 16, t)
    rrect(ctx, 320, 620, 440, 480, 12); ctx.set_source_rgba(0.75, 0.9, 1, 0.2); ctx.fill_preserve()
    ctx.set_source_rgba(1, 1, 1, 0.6); ctx.set_line_width(6); ctx.stroke()
    ctx.move_to(360, 660); ctx.line_to(460, 900); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(10); ctx.stroke()
    text(ctx, "BLUE MOON DIAMOND", 540, 1330, 36, INK)
    text(ctx, "SAFE AND SOUND", 540, 1400, 36, hx('#2a9d8f'))

def shot_cell(ctx, lt, t, SID, LOLA, ZIG, BAN, DUR):
    BOIL['f'] = int(t * 10)
    if lt < 0.9:
        # wide: the three of them on the cell bench as the barred door slams shut
        bg = blurred(lambda c: cell_bg(c, t, 540), sigma=6)
        ctx.set_source_surface(bg); ctx.paint()
        ctx.rectangle(120, 1480, 840, 60); ctx.set_source_rgb(*hx('#4a3b2e')); ctx.fill()
        for f, x, u in ((LOLA, 300, 5.4), (SID, 540, 5.8), (ZIG, 780, 6.4)):
            big(ctx, dict(f, mood='o'), x, 1500, u, t, pose='sit', act='shrug')
        grade(ctx, (0.72, 0.76, 0.92), 1.0)
        k = smooth(clamp(lt / 0.45))
        sh = 10 * math.sin(lt * 80) * (1 - clamp((lt - 0.45) / 0.3)) if lt > 0.45 else 0.0
        off = (1 - k) * W
        bars(ctx, [off + 90 + q * 150 for q in range(7)], shake_x=sh)
        if 0.45 < lt < 0.85:
            text(ctx, "CLANG!", 540, 700, 130, YEL, outline=INK, olw=10)
        letterbox(ctx); flash(ctx, 1 - clamp(lt / 0.25), (0, 0, 0))
        return
    if lt < 4.5:
        z = 1.0 + 0.05 * ((lt - 0.9) / 3.6)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        cell_shot(ctx, t, LOLA, 1.0 <= lt <= 1.0 + DUR['lolaJ'], x=540, u=16, window_x=840, extra='point', mood_idle='o')
        ctx.restore()
        letterbox(ctx)
        if 1.0 <= lt <= 1.0 + DUR['lolaJ'] + 0.4:
            subtitle(ctx, "Sid! You said the floor was dry!", 1.0, who="LOLA", col=hx('#c77dff'))
        return
    if lt < 5.3:
        bg = blurred(lambda c_: cell_bg(c_, t, 300), sigma=14)
        ctx.set_source_surface(bg); ctx.paint()
        wig = math.sin(t * 14) * 0.05
        ctx.save(); ctx.translate(560, 1560); ctx.rotate(wig)
        big_dog(ctx, 0, 0, 22, dict(BAN, wallet=False), t, facing=-1)
        ctx.restore()
        big_bone(ctx, 560 - 21 * 22, 1560 - 15 * 22 + 6 * math.sin(t * 20), 16, -0.2)
        for q in range(3):
            a = t * 3 + q * 2.1
            text(ctx, "*", 560 + 330 * math.cos(a), 1000 + 60 * math.sin(a), 130, YEL, outline=INK, olw=6)
        grade(ctx, (0.72, 0.76, 0.92), 1.0)
        bars(ctx, (100, 380, 700, 980))
        letterbox(ctx)
        return
    if lt < 8.5:
        z = 1.0 + 0.05 * ((lt - 5.3) / 3.2)
        ctx.save(); ctx.translate(540, 1100); ctx.scale(z, z); ctx.translate(-540, -1100)
        cell_shot(ctx, t, SID, 5.35 <= lt <= 5.35 + DUR['sidJ'], x=540, u=16, window_x=240, extra='shrug', mood_idle='grin')
        ctx.restore()
        letterbox(ctx)
        if 5.35 <= lt <= 5.35 + DUR['sidJ'] + 0.4:
            subtitle(ctx, "There was a sign! Who reads signs?", 1.0, who="BIG SID", col=hx('#ffd166'))
        return
    if lt < 9.4:
        k = smooth(clamp((lt - 8.5) / 0.5))
        diamond_home(ctx, t, k)
        letterbox(ctx)
        flash(ctx, (1 - clamp((lt - 8.5) / 0.2)) * 0.8)
        return
    z = 1.0 + 0.08 * clamp((lt - 9.4) / 3.3)
    ctx.save(); ctx.translate(540, 1000); ctx.scale(z, z); ctx.translate(-540, -1000)
    cell_shot(ctx, t, ZIG, 9.45 <= lt <= 9.45 + DUR['zigJ'], x=540, u=19, window_x=260, extra='cheer', mood_idle='grin')
    ctx.restore()
    letterbox(ctx)
    if 9.45 <= lt <= 9.45 + DUR['zigJ'] + 0.5:
        subtitle(ctx, "At least Bandit kept his bone!", 1.0, who="LITTLE ZIGGY", col=hx('#ff6b6b'))
    flash(ctx, clamp((lt - 12.45) / 0.25), (0, 0, 0))
