import math, random
import cairocffi as cairo
from base import (rrect, fill_stroke, hx, text, clamp, ease_out, ease_io, back_out, police_lights,
                  tape, INK, RED, YEL, WHITE, NAVY, NAVY2, PAPER, SKINS, BODY_FONT, TITLE_FONT, BLUE)
from chars2 import *
from world3 import draw_world, fam_center, ENTS, whiskers_pos, scl, CAR_C, HEAD_H, window_sky, draw_plane, rand_person
from chars2 import draw_case

W, H, FPS = 1080, 1920, 30
T_WANTED, T_SEARCH = 3.4, 9.3
NAME_T = [3.7, 4.45, 5.05, 5.9, 6.9]
T_REMEMBER = 8.1
COUNT_START, COUNT_LEN = 10.75, 15.0
HINT_T = None  # hint removed (user preference)
T_REVEAL = COUNT_START + COUNT_LEN + 1.0
REVEAL_T = [T_REVEAL + 0.4 + 1.65 * i for i in range(5)]
T_CHASE = REVEAL_T[4] + 2.05
T_ESCAPE = T_CHASE + 7.2
T_CABIN = T_ESCAPE + 2.4
T_TEASE = T_CABIN + 14.7
T_SCORE = T_TEASE + 3.6
T_END = T_SCORE + 3.0
T_TOTAL = T_END + 3.8
import world3
world3.ZIG['tmax'] = T_REVEAL
world3.ZIG['ph'] = math.asin(0.2424) - T_REVEAL * 0.32

from world3 import FLOOR_Y, draw_carousel, draw_bench

def floor_col(y):
    a, b = hx('#b9c4cf'), hx('#e8edf2')
    k = max(0, min(1, (y - FLOOR_Y) / (H - FLOOR_Y)))
    return tuple(a[j] + (b[j] - a[j]) * k for j in range(3))

def fam_draw(i, ctx, t):
    cx, cy, r = fam_center(i, t)
    ctx.set_source_rgb(*floor_col(cy)); ctx.paint()
    if i == 4:
        draw_carousel(ctx, t)
        return
    if i == 0:
        bs = scl(1640); draw_bench(ctx, 40, 4, 1638, bs)
    for e in ENTS:
        if e.tag == i:
            e.fn(ctx, t)

def search_header(ctx, t, rem=None, found=None):
    g = cairo.LinearGradient(0, 0, 0, HEAD_H)
    g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, HEAD_H); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, HEAD_H - 8, W, 12); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECTS", W / 2, 66, 76, YEL, outline=INK, olw=12)
    for i, f in enumerate(FAMILY):
        x = 22 + i * 210; y = 118
        rrect(ctx, x, y, 196, 238, 14); fill_stroke(ctx, PAPER, 4)
        ctx.save(); rrect(ctx, x + 10, y + 10, 176, 176, 10); ctx.clip()
        ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug(ctx, f, x + 98, y + 104, 168, t)
        ctx.restore()
        rrect(ctx, x + 10, y + 10, 176, 176, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        name = f['name'].replace('Little ', '').replace('Big ', '')
        text(ctx, name.upper(), x + 98, y + 213, 30, INK)
        if found is not None and found[i] > 0:
            a = back_out(found[i] / 0.3)
            ctx.save(); ctx.translate(x + 160, y + 30); ctx.scale(a, a)
            ctx.arc(0, 0, 30, 0, 6.3); fill_stroke(ctx, hx('#2a9d8f'), 4)
            ctx.move_to(-13, 0); ctx.line_to(-3, 11); ctx.line_to(14, -10)
            ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(7); ctx.stroke()
            ctx.restore()
    # timer bar
    prog = 1.0 if rem is None else clamp(rem / COUNT_LEN)
    urgent = rem is not None and rem <= 5
    rrect(ctx, 30, 384, 860, 52, 26); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    if prog > 0:
        rrect(ctx, 36, 390, max(40, 848 * prog), 40, 20)
        ctx.set_source_rgb(*(RED if urgent else YEL)); ctx.fill()
    val = 15 if rem is None else max(0, math.ceil(rem - 1e-6))
    sc = 1.0
    if urgent and rem > 0:
        sc = 1 + 0.18 * math.exp(-((COUNT_LEN - rem) % 1.0) * 6)
    ctx.save(); ctx.translate(985, 410); ctx.scale(sc, sc)
    text(ctx, f"{val}s", 0, 0, 64, RED if urgent else WHITE, outline=INK, olw=8)
    ctx.restore()

def wipe(ctx, k, direction, label="GET READY..."):
    if k <= 0:
        return
    x0 = W * (1 - k) if direction > 0 else -W * (1 - k)
    ctx.save(); ctx.translate(x0, 0)
    ctx.rectangle(-60, 0, W + 120, H); ctx.set_source_rgb(*NAVY); ctx.fill()
    ctx.rectangle(-60, 0, 30, H); ctx.rectangle(W + 30, 0, 30, H); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, label, W / 2, H / 2, 96, YEL, outline=INK, olw=12)
    ctx.restore()

def silhouette(ctx, fn, col=(0.04, 0.07, 0.15), alpha=1.0):
    ctx.push_group(); fn(); pat = ctx.pop_group()
    ctx.set_source_rgba(*col, alpha); ctx.mask(pat)

# ---------------- scenes ----------------
def scene_title(ctx, t):
    draw_world(ctx, t + 9.0)
    search_header(ctx, t)
    ctx.set_source_rgba(*NAVY, 0.62); ctx.paint()
    police_lights(ctx, t, 0.7)
    k = ease_out(t / 0.5)
    tape(ctx, W / 2 + (1 - k) * -1400, 300, -0.16, t * 220)
    s1 = back_out((t - 0.1) / 0.4)
    if s1 > 0:
        ctx.save(); ctx.translate(W / 2, 620); ctx.scale(s1, s1); ctx.rotate(-0.05)
        text(ctx, "SPOT THE", 0, 0, 120, WHITE, outline=INK, olw=18); ctx.restore()
    s2 = back_out((t - 0.3) / 0.45)
    if s2 > 0:
        ctx.save(); ctx.translate(W / 2, 780); ctx.scale(s2, s2); ctx.rotate(-0.05)
        text(ctx, "SUSPECTS", 0, 0, 170, YEL, outline=INK, olw=24); ctx.restore()
    a = ease_out((t - 0.7) / 0.35)
    if a > 0:
        yy = 950 + (1 - a) * 40
        rrect(ctx, W / 2 - 360, yy - 50, 720, 100, 50); ctx.set_source_rgba(*RED, a); ctx.fill()
        text(ctx, "EPISODE 1: THE AIRPORT", W / 2, yy, 50, WHITE, alpha=a)
    xs = [(170, SID), (350, LOLA), (510, ZIGGY), (720, BANDIT), (940, WHISKERS)]
    for i, (x, f) in enumerate(xs):
        a = ease_out((t - 0.9 - i * 0.1) / 0.3)
        if a <= 0:
            continue
        fy = 1520 + (1 - a) * 300
        def dr(x=x, f=f, fy=fy):
            if f['kind'] == 'cat':
                draw_cat(ctx, x, fy, 1.5, f, t * 2, sit=True, t=t)
            elif f['kind'] == 'dog':
                draw_dog(ctx, x - 40, fy, 1.4, f, t * 2, t=t)
            else:
                draw_person(ctx, x, fy, 1.45, dict(f, noshadow=True), t, phase=t * 2.2 + i)
        silhouette(ctx, dr)
        q = back_out((t - 1.2 - i * 0.1) / 0.3)
        if q > 0:
            ctx.save(); ctx.translate(x + (25 if f['kind'] == 'dog' else 0), fy - (330 if f['kind'] == 'person' and not f.get('kid') else 230 if f['kind'] == 'person' else 190)); ctx.scale(q, q)
            text(ctx, "?", 0, 0, 80, YEL, outline=INK, olw=10)
            ctx.restore()
    k2 = ease_out((t - 0.1) / 0.5)
    tape(ctx, W / 2 + (1 - k2) * 1400, 1700, 0.12, -t * 220)
    fl = clamp((t - (T_WANTED - 0.22)) / 0.22)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

CARD_POS = [(190, 640, 320, 460), (540, 640, 320, 460), (890, 640, 320, 460),
            (300, 1170, 420, 440), (780, 1170, 420, 440)]

def scene_wanted(ctx, t):
    lt = t - T_WANTED
    ctx.set_source_rgb(*hx('#8b5e34')); ctx.paint()
    rng = random.Random(3)
    for _ in range(500):
        ctx.arc(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(2, 6), 0, 6.3)
        ctx.set_source_rgba(0, 0, 0, 0.10); ctx.fill()
    a = back_out((lt - 0.2) / 0.5)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 250 - (1 - a) * 400)
        rrect(ctx, -420, -110, 840, 210, 18); fill_stroke(ctx, PAPER, 6)
        text(ctx, "WANTED", 0, -30, 120, RED, outline=INK, olw=6)
        text(ctx, "THE SLY FAMILY", 0, 58, 50, INK)
        ctx.restore()
    for i, f in enumerate(FAMILY):
        k = back_out((t - NAME_T[i] + 0.05) / 0.4, 1.5)
        if k <= 0:
            continue
        cx, cy, w, h = CARD_POS[i]
        ang = [-0.04, 0.03, -0.02, 0.035, -0.03][i]
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(k, k)
        rrect(ctx, -w / 2 + 10, -h / 2 + 14, w, h, 14); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
        rrect(ctx, -w / 2, -h / 2, w, h, 14); fill_stroke(ctx, PAPER, 5)
        ctx.arc(0, -h / 2 + 18, 14, 0, 6.3); fill_stroke(ctx, RED, 3)
        bw, bh = w - 40, h - 130
        ctx.save(); rrect(ctx, -bw / 2, -h / 2 + 40, bw, bh, 10); ctx.clip()
        ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        for yy in range(0, int(bh), 45):
            ctx.move_to(-bw / 2, -h / 2 + 40 + yy); ctx.line_to(bw / 2, -h / 2 + 40 + yy)
        ctx.set_source_rgba(0, 0, 0, 0.12); ctx.set_line_width(3); ctx.stroke()
        mug(ctx, f, 0, -h / 2 + 40 + bh / 2, min(bw, bh) * 0.98, t)
        ctx.restore()
        rrect(ctx, -bw / 2, -h / 2 + 40, bw, bh, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke()
        text(ctx, f['name'].upper(), 0, h / 2 - 48, 44 if len(f['name']) < 10 else 38, INK)
        ctx.restore()
    sa = clamp((t - T_REMEMBER) / 0.18)
    if sa > 0:
        sc = 1 + (1 - sa) * 1.6
        ctx.save(); ctx.translate(W / 2, 1600); ctx.rotate(-0.08); ctx.scale(sc, sc)
        rrect(ctx, -440, -110, 880, 220, 18)
        ctx.set_source_rgba(*RED, 0.92 * sa); ctx.set_line_width(14); ctx.stroke()
        text(ctx, "REMEMBER", 0, -40, 72, RED, alpha=0.92 * sa)
        text(ctx, "THEIR FACES!", 0, 46, 92, RED, alpha=0.92 * sa)
        ctx.restore()
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    wipe(ctx, ease_io((t - (T_SEARCH - 0.3)) / 0.3), +1)

def scene_search(ctx, t):
    draw_world(ctx, t)
    rem = None if t < COUNT_START else COUNT_LEN - (t - COUNT_START)
    search_header(ctx, t, rem)
    lt = t - T_SEARCH
    g = back_out((t - (COUNT_START - 0.25)) / 0.35)
    ga = 1 - clamp((t - COUNT_START - 0.6) / 0.3)
    if g > 0 and ga > 0:
        ctx.save(); ctx.translate(W / 2, 1250); ctx.scale(g, g)
        text(ctx, "GO!", 0, 0, 260, YEL, outline=INK, olw=26, alpha=ga); ctx.restore()
    if lt < 1.6:
        a = ease_out((lt - 0.2) / 0.3) * (1 - clamp((lt - 1.3) / 0.3))
        if a > 0:
            rrect(ctx, 90, 1180, 900, 130, 65); ctx.set_source_rgba(*NAVY, 0.9 * a); ctx.fill()
            text(ctx, "Find all 5 in 15 seconds!", W / 2, 1245, 56, WHITE, alpha=a)
    if COUNT_START + COUNT_LEN - 5 <= t < COUNT_START + COUNT_LEN:
        ph_ = ((t - COUNT_START) % 1.0)
        a = 0.55 * math.exp(-ph_ * 3.5)
        g = cairo.RadialGradient(W / 2, 1200, 380, W / 2, 1200, 1100)
        g.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); g.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
        ctx.rectangle(0, HEAD_H, W, H - HEAD_H); ctx.set_source(g); ctx.fill()
    hk = -1
    if HINT_T is not None and 0 < hk < 2.4:
        a = ease_out(hk / 0.25) * (1 - clamp((hk - 2.1) / 0.3))
        yy = 1840 + (1 - ease_out(hk / 0.25)) * 120
        rrect(ctx, 70, yy - 52, W - 140, 104, 52); ctx.set_source_rgba(*YEL, a); ctx.fill_preserve()
        ctx.set_source_rgba(*INK, a); ctx.set_line_width(5); ctx.stroke()
        text(ctx, "HINT: CHECK THE BAGGAGE BELT!", W / 2, yy, 46, INK, alpha=a)
        bob = abs(math.sin(hk * 7)) * 22
        ax, ay = CAR_C[0], CAR_C[1] - 300 - bob
        ctx.move_to(ax - 26, ay - 40); ctx.line_to(ax + 26, ay - 40); ctx.line_to(ax + 26, ay - 4)
        ctx.line_to(ax + 46, ay - 4); ctx.line_to(ax, ay + 40); ctx.line_to(ax - 46, ay - 4); ctx.line_to(ax - 26, ay - 4)
        ctx.close_path(); ctx.set_source_rgba(*YEL, a); ctx.fill_preserve(); ctx.set_source_rgba(*INK, a); ctx.set_line_width(5); ctx.stroke()
    tu = t - (COUNT_START + COUNT_LEN)
    if tu > 0:
        k = back_out(tu / 0.35)
        ctx.set_source_rgba(0, 0, 0, 0.35 * clamp(tu / 0.2)); ctx.rectangle(0, HEAD_H, W, H); ctx.fill()
        ctx.save(); ctx.translate(W / 2, 1250); ctx.rotate(-0.06); ctx.scale(1, k)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14); ctx.restore()
    wipe(ctx, 1 - ease_io(lt / 0.3), -1)

def scene_reveal(ctx, t):
    lt = t - T_REVEAL
    draw_world(ctx, t)
    d = ease_out(lt / 0.4)
    shown = [clamp((t - REVEAL_T[i]) / 0.35) for i in range(5)]
    ctx.save()
    ctx.rectangle(0, HEAD_H, W, H - HEAD_H); ctx.clip()
    ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.rectangle(0, HEAD_H, W, H - HEAD_H)
    for i in range(5):
        if shown[i] > 0:
            cx, cy, r = fam_center(i, t)
            ctx.new_sub_path(); ctx.arc(cx, cy, r * ease_out(shown[i]), 0, 6.3)
    ctx.set_source_rgba(0, 0, 0, 0.72 * d); ctx.fill()
    ctx.restore()
    for i in range(5):
        if shown[i] <= 0:
            continue
        cx, cy, r = fam_center(i, t)
        rr = r * ease_out(shown[i])
        ctx.save(); ctx.arc(cx, cy, rr, 0, 6.3); ctx.clip()
        fam_draw(i, ctx, t)
        ctx.restore()
        ring = ease_out(shown[i] * 1.4)
        ctx.arc(cx, cy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * ring)
        ctx.set_source_rgb(*RED); ctx.set_line_width(12); ctx.stroke()
        lab = back_out((t - REVEAL_T[i] - 0.15) / 0.3)
        if lab > 0:
            ly = cy - rr - 34 if (cy - rr - 34 > HEAD_H + 40 and i != 0) else cy + rr + 34
            ctx.save(); ctx.translate(clamp(cx, 140, W - 140), ly); ctx.scale(lab, lab)
            name = FAMILY[i]['name'].replace('Little ', '').replace('Big ', '').upper()
            tw = len(name) * 30 + 60
            rrect(ctx, -tw / 2, -32, tw, 64, 32); fill_stroke(ctx, YEL, 4)
            text(ctx, name, 0, 0, 40, INK); ctx.restore()
    found = [t - REVEAL_T[i] for i in range(5)]
    search_header(ctx, t, 0.0, found)
    fo = 1 - ease_io(lt / 0.3)
    if fo > 0:
        ctx.save(); ctx.translate(W / 2, 1250); ctx.rotate(-0.06); ctx.scale(1, fo)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14); ctx.restore()
    fl = clamp((t - (T_CHASE - 0.2)) / 0.2)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

def chase_bg(ctx, t, lt, v_bg, v_fl):
    ctx.set_source_rgb(*hx('#dfe7ef')); ctx.paint()
    wy0, wy1 = 330, 1010
    window_sky(ctx, 0, wy0, W, wy1 - wy0, t * 3)
    draw_plane(ctx, 300 + lt * 120, wy1 - 150 - lt * lt * 14, 1.1, -0.02 - lt * 0.035)
    ctx.set_source_rgb(*hx('#5c6b7a'))
    off = (lt * v_bg) % 270
    for i in range(-1, 6):
        ctx.rectangle(i * 270 - off - 8, wy0, 16, wy1 - wy0)
    ctx.fill()
    ctx.rectangle(0, wy0 - 12, W, 16); ctx.rectangle(0, wy1 - 4, W, 16)
    ctx.set_source_rgb(*hx('#4a5866')); ctx.fill()
    fy0 = 1080
    g = cairo.LinearGradient(0, fy0, 0, H)
    g.add_color_stop_rgb(0, *hx('#b9c4cf')); g.add_color_stop_rgb(1, *hx('#e8edf2'))
    ctx.rectangle(0, fy0, W, H - fy0); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, fy0 - 6, W, 12); ctx.set_source_rgb(*hx('#5c6b7a')); ctx.fill()
    ctx.set_source_rgba(0, 0, 0, 0.08); ctx.set_line_width(3)
    off = (lt * v_fl) % 160
    for i in range(-2, 10):
        x = i * 160 - off
        ctx.move_to(x, fy0); ctx.line_to(x - 260, H)
    ctx.stroke()

def stars(ctx, x, y, t, r=60):
    for i in range(4):
        a = t * 5 + i * math.pi / 2
        sx, sy = x + r * math.cos(a), y + r * 0.35 * math.sin(a)
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 4)
        ctx.move_to(0, -16)
        for k in range(1, 10):
            rr = 16 if k % 2 == 0 else 7
            ctx.line_to(rr * math.sin(k * math.pi / 5), -rr * math.cos(k * math.pi / 5))
        ctx.close_path(); fill_stroke(ctx, YEL, 2.5); ctx.restore()

def bubble(ctx, x, y, s_, sc, col=RED, w=250):
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -10, -70, w, 110, 40); fill_stroke(ctx, WHITE, 5)
    ctx.move_to(20, 36); ctx.line_to(0, 80); ctx.line_to(60, 38); ctx.close_path(); fill_stroke(ctx, WHITE, 5)
    ctx.rectangle(14, 30, 60, 10); ctx.set_source_rgb(*WHITE); ctx.fill()
    text(ctx, s_, w / 2 - 10, -14, 64, col, outline=INK, olw=4)
    ctx.restore()

PUD = 2.6
SLIP_LT = PUD + (W + 120 - 90 - 140) / 760

def scene_chase(ctx, t):
    lt = t - T_CHASE
    v_bg, v_fl = 260, 760
    chase_bg(ctx, t, lt, v_bg, v_fl)
    ctx.rectangle(0, 0, W, 300); ctx.set_source_rgb(*NAVY); ctx.fill()
    ctx.rectangle(0, 292, W, 12); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECTS", W / 2, 90, 72, YEL, outline=INK, olw=12)
    k = back_out((lt - 0.2) / 0.4)
    if k > 0:
        ctx.save(); ctx.translate(W / 2, 205); ctx.scale(k, k); ctx.rotate(-0.04)
        text(ctx, "THE CHASE IS ON!", 0, 0, 84, WHITE, outline=RED, olw=10); ctx.restore()
    rng = random.Random(int(lt * 10))
    ctx.set_source_rgba(1, 1, 1, 0.7); ctx.set_line_width(5)
    for i in range(10):
        y = rng.uniform(1150, 1850); x = rng.uniform(0, W); L = rng.uniform(80, 220)
        ctx.move_to(x, y); ctx.line_to(x + L, y)
    ctx.stroke()
    fy = 1560
    # puddle + wet floor sign
    xs = W + 120 - (lt - PUD) * v_fl
    xp = xs - 90
    if lt > PUD and xs > -200:
        ctx.save(); ctx.translate(xp, fy + 6); ctx.scale(1, 0.2)
        ctx.arc(0, 0, 120, 0, 6.3); ctx.restore()
        ctx.set_source_rgba(0.45, 0.75, 1.0, 0.75); ctx.fill()
        ctx.save(); ctx.translate(xp - 30, fy + 2); ctx.scale(1, 0.2)
        ctx.arc(0, 0, 40, 0, 6.3); ctx.restore(); ctx.set_source_rgba(1, 1, 1, 0.7); ctx.fill()
        ctx.save(); ctx.translate(xs, fy - 20); ctx.scale(1.5, 1.5)
        ctx.move_to(-34, 0); ctx.line_to(-12, -110); ctx.line_to(12, -110); ctx.line_to(34, 0); ctx.close_path()
        fill_stroke(ctx, YEL, 3.5)
        text(ctx, "!", 0, -62, 44, INK)
        ctx.restore()
    exit_off = max(0, lt - 5.3) ** 1.6 * 520
    ph = lt * 16
    scared = lambda f: dict(f, mood='scared')
    runners = [(470, ZIGGY, 0.0), (650, dict(LOLA, carryL='handbag'), 1.3), (850, SID, 2.4)]
    for x, f, p in runners:
        xr = x + exit_off
        hop = 70 * max(0.0, 1 - abs(xp - xr) / 110) if lt > PUD else 0
        draw_person(ctx, xr, fy + math.sin(p) * 6 - hop, 1.55, scared(f), t, mode='run', phase=ph + p)
    # Pip
    cop_in = (1 - ease_out((lt - 0.2) / 0.6)) * -420
    if lt < SLIP_LT:
        draw_person(ctx, 140 + cop_in, fy, 1.6, PIP, t, mode='run', phase=ph * 1.05)
        if lt > 0.6:
            bubble(ctx, 230 + cop_in, 1060, "STOP!", back_out((lt - 0.6) / 0.3))
    else:
        k = lt - SLIP_LT
        ang = min(1.0, k / 0.3) * 1.42
        lift = math.sin(min(1.0, k / 0.5) * math.pi) * 70
        xpp = 110 - k * 40 - max(0, k - 1.8) * 500
        yb = fy - lift
        ctx.save(); ctx.translate(xpp, yb); ctx.rotate(ang)
        draw_person(ctx, 0, 0, 1.6, dict(PIP, mood='scared'), t, mode='run', phase=ph * 2.2)
        ctx.restore()
        hh = 165 * 1.6
        hx_, hy_ = xpp + hh * math.sin(ang), yb - hh * math.cos(ang)
        if k > 0.3:
            stars(ctx, hx_, hy_ - 50, t)
        if k < 0.6:
            for i in range(8):
                a_ = -math.pi * (0.15 + 0.7 * i / 7)
                d_ = 40 + k * 380
                ctx.arc(140 - k * 200 + d_ * math.cos(a_), fy + d_ * 0.6 * math.sin(a_) + k * k * 400, 9, 0, 6.3)
                ctx.set_source_rgba(0.45, 0.75, 1.0, 0.9 * (1 - k / 0.6)); ctx.fill()
        if k < 1.6:
            bubble(ctx, max(40, xpp + 10), 1100, "WHOA!", back_out(k / 0.25), col=hx('#3a86ff'), w=270)
    fy2 = 1760
    draw_cat(ctx, 330 + exit_off * 1.1, fy2, 1.5, WHISKERS, ph * 1.2, run=True, facing=1, t=t)
    draw_dog(ctx, 760 + exit_off * 1.15, fy2 + 10, 1.4, BANDIT, ph * 1.1, run=True, facing=1, t=t)
    for i, x in enumerate([470, 650, 840, 330, 760]):
        age = (lt * 3 + i * 0.37) % 1.0
        px = x + exit_off - 60 - age * 160
        py = (fy if i < 3 else fy2) - 4
        ctx.arc(px, py, 14 + age * 26, 0, 6.3)
        ctx.set_source_rgba(1, 1, 1, 0.55 * (1 - age)); ctx.fill()
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    fo = clamp((t - (T_ESCAPE - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(1, 1, 1, fo); ctx.paint()

def scene_escape(ctx, t):
    lt = t - T_ESCAPE
    window_sky(ctx, 0, 0, W, 1500, t * 3)
    px, py = -380 + lt * 640, 1180 - max(0, lt - 0.2) ** 1.3 * 330
    tilt = -0.02 - min(1, lt / 1.0) * 0.16
    sc = 2.1
    draw_plane(ctx, px, py, sc, tilt)
    ctx.save(); ctx.translate(px, py); ctx.scale(sc, sc); ctx.rotate(tilt)
    for i, f in enumerate(FAMILY):
        wx = -150 + i * 52
        ctx.save(); ctx.arc(wx, -4, 20, 0, 6.3); ctx.clip()
        ctx.set_source_rgb(*hx('#cfe8ff')); ctx.paint()
        mug(ctx, f, wx, -2, 44, t)
        ctx.restore()
        ctx.arc(wx, -4, 20, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    ctx.restore()
    ctx.set_source_rgb(*hx('#4a5866'))
    for x in (0, 360, 720, 1080):
        ctx.rectangle(x - 12, 0, 24, 1500)
    ctx.fill()
    ctx.rectangle(0, 1480, W, H - 1480); ctx.set_source_rgb(*hx('#cfd8e1')); ctx.fill()
    ctx.rectangle(0, 1480, W, 22); ctx.set_source_rgb(*hx('#4a5866')); ctx.fill()
    a = back_out((lt - 0.1) / 0.35)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 300); ctx.scale(a, a); ctx.rotate(-0.04)
        text(ctx, "THEY GOT AWAY!", 0, 0, 92, YEL, outline=INK, olw=14); ctx.restore()
    draw_person(ctx, 250, 1880, 2.0, dict(PIP, mood='scared'), t, action='point')
    stars(ctx, 250, 1880 - 2.0 * 230, t, 70)
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    fo = clamp((t - (T_CABIN - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(0, 0, 0, fo); ctx.paint()

# ---------------- cabin story scene ----------------
CAB_SEATS = [('lola', 300, LOLA), ('sid', 560, SID), ('ziggy', 810, ZIGGY)]
DIALOG = [  # (local start, who, key, text)
    (0.2, 'sid', 'sid1', "Easy peasy! Nobody catches the Sly Family!"),
    (3.6, 'lola', 'lola1', "Sid, darling... you were reading that newspaper upside down."),
    (6.75, 'ziggy', 'zig1', "Can we get snacks? I want ALL the snacks!"),
    (9.2, 'lola', 'lola2', "Wait. This is a piece of a treasure map!"),
    (11.4, 'sid', 'sid2', "The Blue Moon Diamond... easy peasy!"),
]
DROP_T = 8.7
LOCKER_T = 14.0

def wrap(s_, n=24):
    words, lines, cur = s_.split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > n and cur:
            lines.append(cur); cur = w
        else:
            cur = (cur + ' ' + w).strip()
    lines.append(cur)
    return lines

def speech(ctx, x, y, tail_x, tail_y, s_, a, col=INK):
    lines = wrap(s_)
    ctx.select_font_face(TITLE_FONT); ctx.set_font_size(42)
    tw = max(ctx.text_extents(l)[2] for l in lines)
    w, h = tw + 70, 58 * len(lines) + 40
    bx = clamp(x - w / 2, 20, W - 20 - w)
    ctx.save()
    ctx.translate(bx + w / 2, y + h / 2); ctx.scale(a, a); ctx.translate(-(bx + w / 2), -(y + h / 2))
    ctx.move_to(clamp(tail_x - 30, bx + 30, bx + w - 90), y + h - 4); ctx.line_to(tail_x, tail_y)
    ctx.line_to(clamp(tail_x + 30, bx + 90, bx + w - 30), y + h - 4); ctx.close_path()
    ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    rrect(ctx, bx, y, w, h, 34); ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve()
    ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    ctx.move_to(clamp(tail_x - 26, bx + 34, bx + w - 86), y + h - 4); ctx.line_to(clamp(tail_x + 26, bx + 86, bx + w - 34), y + h - 4)
    ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(8); ctx.stroke()
    for i, l in enumerate(lines):
        text(ctx, l, bx + w / 2, y + 40 + i * 58, 42, col)
    ctx.restore()

def map_piece(ctx, cx, cy, s, glow_a=0.0):
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s)
    if glow_a > 0:
        for k in range(12):
            an = k * math.pi / 6
            ctx.move_to(0, 0); ctx.line_to(260 * math.cos(an - 0.08), 260 * math.sin(an - 0.08))
            ctx.line_to(260 * math.cos(an + 0.08), 260 * math.sin(an + 0.08)); ctx.close_path()
        ctx.set_source_rgba(1, 0.9, 0.4, 0.35 * glow_a); ctx.fill()
    pts = [(-120, -90), (-60, -98), (-10, -84), (40, -100), (110, -88), (122, -30), (112, 20), (126, 80),
           (60, 94), (0, 82), (-50, 100), (-118, 88), (-106, 30), (-124, -20)]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path(); fill_stroke(ctx, hx('#e9d8a6'), 4)
    ctx.set_source_rgba(0.55, 0.35, 0.1, 0.25); ctx.set_line_width(2)
    for k in range(5):
        ctx.move_to(-110, -60 + k * 30); ctx.curve_to(-40, -70 + k * 30, 40, -50 + k * 30, 110, -62 + k * 30)
    ctx.stroke()
    ctx.set_dash([10, 8]); ctx.move_to(-90, 60); ctx.curve_to(-40, -20, 20, 60, 90, -40)
    ctx.set_source_rgb(*RED); ctx.set_line_width(5); ctx.stroke(); ctx.set_dash([])
    for tx, ty in ((-70, -40), (-40, -55), (50, 40)):
        ctx.move_to(tx, ty - 22); ctx.line_to(tx - 14, ty + 6); ctx.line_to(tx + 14, ty + 6); ctx.close_path()
        fill_stroke(ctx, hx('#2d6a4f'), 2)
    text(ctx, "1", 92, 70, 30, hx('#7a4e2d'))
    ctx.restore()

def diamond(ctx, cx, cy, s, t):
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s)
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 160)
    g.add_color_stop_rgba(0, 0.5, 0.75, 1, 0.55); g.add_color_stop_rgba(1, 0.5, 0.75, 1, 0)
    ctx.arc(0, 0, 160, 0, 6.3); ctx.set_source(g); ctx.fill()
    ctx.move_to(-70, -30); ctx.line_to(-40, -64); ctx.line_to(40, -64); ctx.line_to(70, -30); ctx.line_to(0, 70)
    ctx.close_path(); fill_stroke(ctx, hx('#4cc9f0'), 4)
    ctx.move_to(-70, -30); ctx.line_to(70, -30); ctx.move_to(-20, -64); ctx.line_to(-30, -30); ctx.line_to(0, 70)
    ctx.move_to(20, -64); ctx.line_to(30, -30); ctx.line_to(0, 70)
    ctx.set_source_rgba(1, 1, 1, 0.7); ctx.set_line_width(3); ctx.stroke()
    if (t * 2) % 1.0 < 0.5:
        for k in range(4):
            an = k * math.pi / 2 + 0.785
            ctx.move_to(90 * math.cos(an), 90 * math.sin(an)); ctx.line_to(120 * math.cos(an), 120 * math.sin(an))
        ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(5); ctx.stroke()
    ctx.restore()

def scene_cabin(ctx, t):
    lt = t - T_CABIN
    rng = random.Random(77)
    ctx.set_source_rgb(*hx('#efe6d8')); ctx.paint()
    # windows
    for wx in (180, 540, 900):
        ctx.save(); ctx.translate(wx, 640); ctx.scale(0.72, 1)
        ctx.arc(0, 0, 110, 0, 6.3); ctx.restore()
        ctx.save(); ctx.clip()
        g = cairo.LinearGradient(0, 530, 0, 750)
        g.add_color_stop_rgb(0, *hx('#4ea8de')); g.add_color_stop_rgb(1, *hx('#cdeefd'))
        ctx.rectangle(0, 500, W, 300); ctx.set_source(g); ctx.fill()
        for k in range(4):
            cx_ = ((wx + 200 * k - lt * 420) % 600) + wx - 300
            ctx.arc(cx_, 600 + k * 40, 34, 0, 6.3); ctx.arc(cx_ + 34, 592 + k * 40, 26, 0, 6.3)
            ctx.set_source_rgba(1, 1, 1, 0.95); ctx.fill()
        ctx.restore()
        ctx.save(); ctx.translate(wx, 640); ctx.scale(0.72, 1)
        ctx.arc(0, 0, 110, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*hx('#b8b2a7')); ctx.set_line_width(14); ctx.stroke()
    # lockers
    ctx.rectangle(0, 0, W, 430); ctx.set_source_rgb(*hx('#dfe3e8')); ctx.fill()
    g = cairo.LinearGradient(0, 300, 0, 430)
    g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, 0.18)
    ctx.rectangle(0, 300, W, 130); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgb(*hx('#aab2bd')); ctx.set_line_width(4)
    for x in (270, 540, 810):
        ctx.move_to(x, 280); ctx.line_to(x, 430)
    ctx.move_to(0, 280); ctx.line_to(W, 280); ctx.stroke()
    ctx.rectangle(0, 430, W, 18); ctx.set_source_rgb(*hx('#ffe8b0')); ctx.fill()
    # seatbelt sign
    rrect(ctx, 470, 462, 140, 50, 10); fill_stroke(ctx, hx('#343a40'), 3)
    text(ctx, "SEATBELT", 540, 487, 20, (1, 0.8, 0.3) if lt < 1.2 and (lt * 4) % 1 < 0.6 else (0.5, 0.5, 0.5))
    # whiskers' locker
    op = ease_out((lt - LOCKER_T) / 0.4)
    if op > 0:
        ctx.rectangle(822, 290, 236, 136); ctx.set_source_rgb(*hx('#3c4048')); ctx.fill()
        draw_cat(ctx, 930, 428, 1.15, WHISKERS, sit=True, t=t, facing=-1)
    ctx.save(); ctx.translate(820, 285); ctx.scale(1, 1 - 0.85 * op)
    rrect(ctx, 0, 0, 240, 145, 8); fill_stroke(ctx, hx('#e7eaee'), 3); ctx.restore()
    # back rows
    for i, x in enumerate((150, 410, 680, 940)):
        f = rand_person(rng, kid=False)
        rrect(ctx, x - 95, 880, 190, 300, 30); fill_stroke(ctx, hx('#2b4c7e'), 4)
        rrect(ctx, x - 70, 890, 140, 46, 12); fill_stroke(ctx, WHITE, 3)
        draw_person(ctx, x, 1150, 0.92, dict(f, noshadow=True), t, mode='sit', action=('sleep' if i == 2 else ('text' if i == 0 else None)))
    # front row seats and family
    for key, x, f in CAB_SEATS:
        rrect(ctx, x - 135, 1000, 270, 760, 50); fill_stroke(ctx, hx('#1d3557'), 5)
        rrect(ctx, x - 100, 1018, 200, 84, 16); fill_stroke(ctx, WHITE, 3)
    ctx.rectangle(0, 1750, W, H - 1750); ctx.set_source_rgb(*hx('#5c677d')); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.06); ctx.set_line_width(3)
    for y in range(1770, H, 26):
        ctx.move_to(0, y); ctx.line_to(W, y)
    ctx.stroke()
    talking = None
    for st, who, key, txt in DIALOG:
        if st <= lt <= st + DUR[key] + 0.15:
            talking = who
    heads = {}
    for key, x, f in CAB_SEATS:
        ff = dict(f, noshadow=True)
        if talking == key:
            ff['mouth'] = 'o' if int(lt * 9) % 2 == 0 else f.get('mouth', 'smile')
        if key == 'lola' and lt > 9.0:
            ff['carryL'] = None
        s = 2.45 if not f.get('kid') else 2.75
        bob = 6 * math.sin(lt * 9) if talking == key else 0
        draw_person(ctx, x, 1770 + bob, s, ff, t, mode='sit',
                    action=('lolly' if key == 'ziggy' else None))
        heads[key] = (x, 1770 - (147 * s * (0.72 if f.get('kid') else 1)))
    for x in (430, 690):
        rrect(ctx, x - 18, 1480, 36, 140, 10); fill_stroke(ctx, hx('#14213d'), 3)
    # bandit in the aisle
    bd = dict(BANDIT, wallet=(lt < DROP_T))
    draw_dog(ctx, 985, 1905, 1.55, bd, t=t, facing=-1)
    # wallet drop and map piece
    if lt >= DROP_T:
        k = clamp((lt - DROP_T) / 0.35)
        wx_, wy_ = 890 - 90 * k, 1770 + 100 * k
        ctx.save(); ctx.translate(wx_, wy_); rrect(ctx, -28, -16, 56, 32, 5); fill_stroke(ctx, hx('#5a3825'), 3); ctx.restore()
        k2 = ease_out((lt - DROP_T - 0.35) / 0.7)
        if k2 > 0:
            mx = wx_ + (470 - wx_) * k2; my = wy_ + (690 - wy_) * k2
            map_piece(ctx, mx, my, 0.4 + 1.1 * k2, glow_a=k2)
    if lt >= DROP_T + 1.0:
        tb = back_out((lt - DROP_T - 1.0) / 0.35)
        ctx.save(); ctx.translate(210, 520); ctx.scale(tb, tb)
        rrect(ctx, -170, -50, 340, 100, 50); fill_stroke(ctx, NAVY, 5)
        text(ctx, "MAP PIECES 1/6", 0, 0, 40, YEL); ctx.restore()
    if lt >= 11.6:
        da = back_out((lt - 11.6) / 0.4)
        diamond(ctx, 850, 660, 0.95 * da, t)
        if da > 0.5:
            text(ctx, "BLUE MOON DIAMOND", 850, 790, 34, hx('#4cc9f0'), outline=INK, olw=7)
    # banner
    if lt < 2.0:
        a = ease_out(lt / 0.3) * (1 - clamp((lt - 1.7) / 0.3))
        rrect(ctx, 140, 640, 800, 100, 50); ctx.set_source_rgba(*NAVY, 0.92 * a); ctx.fill()
        text(ctx, "MEANWHILE, ON THE PLANE...", W / 2, 690, 46, YEL, alpha=a)
    # speech bubbles
    for st, who, key, txt in DIALOG:
        if st <= lt <= st + DUR[key] + 0.35:
            hx_, hy_ = heads[who]
            a = back_out((lt - st) / 0.25) * (1 - clamp((lt - st - DUR[key] - 0.2) / 0.15))
            nl = len(wrap(txt))
            speech(ctx, hx_, hy_ - 160 - (58 * nl + 40), hx_, hy_ - 100, txt, max(0.01, a))
    if lt >= LOCKER_T + 0.3:
        a = back_out((lt - LOCKER_T - 0.3) / 0.25)
        speech(ctx, 760, 520, 890, 370, "Meow.", a)
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(0, 0, 0, fl); ctx.paint()
    fo = clamp((t - (T_TEASE - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(*NAVY, fo); ctx.paint()

def scene_tease(ctx, t):
    lt = t - T_TEASE
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.35)
    a = back_out((lt - 0.05) / 0.35)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 330); ctx.scale(a, a)
        text(ctx, "MAP PIECES", 0, -60, 100, YEL, outline=INK, olw=14)
        text(ctx, "1 / 6", 0, 60, 120, WHITE, outline=INK, olw=14); ctx.restore()
    for i in range(6):
        col, row = i % 3, i // 3
        cx, cy = 230 + col * 310, 760 + row * 300
        k = back_out((lt - 0.2 - i * 0.08) / 0.3)
        if k <= 0:
            continue
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        if i == 0:
            map_piece(ctx, 0, 0, 1.15, glow_a=0.6 + 0.4 * math.sin(t * 5))
        else:
            rrect(ctx, -135, -110, 270, 220, 18); ctx.set_source_rgba(1, 1, 1, 0.08); ctx.fill_preserve()
            ctx.set_dash([14, 10]); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5); ctx.stroke(); ctx.set_dash([])
            text(ctx, "?", 0, 0, 110, (1, 1, 1), alpha=0.55)
        ctx.restore()
    b = ease_out((lt - 1.0) / 0.4)
    if b > 0:
        y = 1500 + (1 - b) * 60
        text(ctx, "WHERE ARE THEY", W / 2, y - 60, 84, WHITE, outline=INK, olw=12, alpha=b)
        text(ctx, "FLYING NEXT?", W / 2, y + 45, 96, YEL, outline=INK, olw=12, alpha=b)
    px = -200 + lt * 380
    draw_plane(ctx, px, 1780 - lt * 40, 0.6, -0.08)
    fo = clamp((t - (T_SCORE - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(*NAVY, fo); ctx.paint()

def scene_score(ctx, t):
    lt = t - T_SCORE
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.4)
    k = back_out((lt - 0.05) / 0.35)
    if k > 0:
        ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k, k)
        rrect(ctx, -480, -260, 960, 520, 30); fill_stroke(ctx, hx('#101418'), 8)
        rrect(ctx, -455, -235, 910, 470, 20); ctx.set_source_rgb(*hx('#1b2129')); ctx.fill()
        text(ctx, "SCOREBOARD", 0, -180, 56, YEL)
        text(ctx, "SLY FAMILY", -230, -70, 46, WHITE)
        text(ctx, "OFFICER PIP", 230, -70, 46, WHITE)
        text(ctx, "1", -230, 80, 190, hx('#ff6b6b'), outline=INK, olw=8)
        text(ctx, "-", 0, 70, 120, WHITE)
        text(ctx, "0", 230, 80, 190, hx('#4cc9f0'), outline=INK, olw=8)
        ctx.restore()
    p = ease_out((lt - 0.3) / 0.5)
    if p > 0:
        pf = dict(PIP, plaster='nose')
        draw_person(ctx, 280, 1880 + (1 - p) * 500, 2.2, pf, t, action='cheer' if lt > 1.0 else None)
    if lt > 0.75:
        a = back_out((lt - 0.75) / 0.3)
        speech(ctx, 700, 1060, 380, 1330, "I'll catch them next time!", a)
    fo = clamp((t - (T_END - 0.2)) / 0.2)
    if fo > 0:
        ctx.set_source_rgba(*NAVY, fo); ctx.paint()

def scene_end(ctx, t):
    lt = t - T_END
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.5)
    text(ctx, "SPOT THE SUSPECTS", W / 2, 230, 80, YEL, outline=INK, olw=12)
    a = back_out((lt - 0.1) / 0.4)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 520); ctx.scale(a, a)
        text(ctx, "HOW MANY", 0, -70, 130, WHITE, outline=INK, olw=16)
        text(ctx, "DID YOU FIND?", 0, 70, 110, WHITE, outline=INK, olw=16)
        ctx.restore()
    for i, f in enumerate(FAMILY):
        k = back_out((lt - 0.4 - i * 0.12) / 0.35)
        if k <= 0:
            continue
        cx = 120 + i * 210; cy = 900
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        ctx.arc(0, 0, 92, 0, 6.3); fill_stroke(ctx, PAPER, 6)
        ctx.save(); ctx.arc(0, 0, 86, 0, 6.3); ctx.clip()
        ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug(ctx, f, 0, 4, 160, t); ctx.restore()
        ctx.restore()
        text(ctx, f"{i + 1}", cx, cy + 128, 44, YEL, outline=INK, olw=6)
    b = ease_out((lt - 1.0) / 0.4)
    if b > 0:
        y = 1240 + (1 - b) * 60
        rrect(ctx, 80, y - 70, W - 160, 140, 70); ctx.set_source_rgba(*YEL, b); ctx.fill()
        text(ctx, "Comment your score!", W / 2, y, 64, INK, alpha=b)
    c = ease_out((lt - 1.5) / 0.4)
    if c > 0:
        y = 1440 + (1 - c) * 60
        rrect(ctx, 140, y - 56, W - 280, 112, 56); ctx.set_source_rgba(*RED, c); ctx.fill()
        text(ctx, "FOLLOW FOR EPISODE 2", W / 2, y, 52, WHITE, alpha=c)

SCENES = [('s1', 0.0, T_WANTED, scene_title), ('s2', T_WANTED, T_SEARCH, scene_wanted),
          ('s3', T_SEARCH, T_REVEAL, scene_search), ('s4', T_REVEAL, T_CHASE, scene_reveal),
          ('s5', T_CHASE, T_ESCAPE, scene_chase), ('s6', T_ESCAPE, T_CABIN, scene_escape),
          ('s7', T_CABIN, T_TEASE, scene_cabin), ('s8', T_TEASE, T_SCORE, scene_tease),
          ('s9', T_SCORE, T_END, scene_score), ('s10', T_END, T_TOTAL, scene_end)]
LAST = 's10'

import json as _json
_D = _json.load(open('dur.json'))
DUR = _D
VT = {'intro3': 0.15, 'sid': NAME_T[0], 'lola': NAME_T[1], 'ziggy': NAME_T[2], 'bandit': NAME_T[3],
      'whiskers': NAME_T[4], 'remember': T_REMEMBER, 'go3': T_SEARCH + 0.12, 'ten': COUNT_START + 5,
      'timesup': COUNT_START + COUNT_LEN + 0.05,
      'x_sid': REVEAL_T[0], 'x_lola': REVEAL_T[1], 'x_ziggy': REVEAL_T[2], 'x_bandit': REVEAL_T[3],
      'x_whiskers': REVEAL_T[4], 'pip1': T_CHASE + 0.5, 'chase3': T_CHASE + 1.6, 'pip2': T_CHASE + SLIP_LT + 0.02,
      'escape4': T_ESCAPE + 0.25, 'tease4': T_TEASE + 0.1, 'pip3': T_SCORE + 0.8, 'end4': T_END + 0.15}
for _st, _who, _key, _txt in DIALOG:
    VT[_key] = T_CABIN + _st
for _k in range(5):
    VT[str(5 - _k)] = COUNT_START + COUNT_LEN - 5 + _k
SFX_T = {'woof': T_CABIN + DROP_T - 0.1, 'meow': T_CABIN + LOCKER_T + 0.3, 'map': T_CABIN + DROP_T + 0.4,
         'diamond': T_CABIN + 11.6, 'ding': T_CABIN + 0.1}

CAPS = [(0.15, 1.75, "5 crooks are hiding here...", 1850), (1.75, 3.3, "Can you spot them all?", 1850)]
for _k, _txt, _y in [('x_sid', "Sid, behind the newspaper!", 1845), ('x_lola', "Lola, taking selfies!", 1845),
                     ('x_ziggy', "Ziggy, riding a suitcase!", 1845), ('x_bandit', "Bandit, with a stolen wallet!", 1845),
                     ('x_whiskers', "Whiskers, on the baggage belt!", 1845),
                     ('chase3', "Officer Pip is right behind them!", 385)]:
    CAPS.append((VT[_k], VT[_k] + _D[_k] + 0.15, _txt, _y))

def caption(ctx, s_, y, a):
    ctx.select_font_face(TITLE_FONT); ctx.set_font_size(40)
    tw = ctx.text_extents(s_)[2]
    rrect(ctx, W / 2 - tw / 2 - 30, y - 40, tw + 60, 80, 40); ctx.set_source_rgba(0, 0, 0, 0.75 * a); ctx.fill()
    text(ctx, s_, W / 2, y, 40, WHITE, alpha=a)

def draw_caps(ctx, t):
    for t0, t1, s_, y in CAPS:
        if t0 - 0.05 <= t <= t1:
            a = min(1, (t - t0 + 0.05) / 0.12, (t1 - t) / 0.12)
            caption(ctx, s_, y, max(0, a))

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    for name, a, b, fn in SCENES:
        if a <= t < b or (name == LAST and t >= b):
            fn(ctx, t)
            break
    draw_caps(ctx, t)
    return surf
