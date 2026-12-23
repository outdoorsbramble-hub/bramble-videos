"""S1E1 The Airport, hand-inked style."""
import math, random, json
import cairocffi as cairo
import ep4
from ep4 import (text, rrect, fill_stroke, police_lights, tape, back_out, ease_out, ease_io, clamp, speech, wrap,
                 map_piece, diamond, caption, INK, RED, YEL, WHITE, NAVY, NAVY2, PAPER, TITLE_FONT, BODY_FONT)
import airport3 as A
from overhead import dog as dog_top, cat as cat_top, plane_top, PAL, hx as ohx, WHISKERS as W_CAT, SKINS as OSK, HAIRS as OHA
from overhead2 import person, SID as N_SID, LOLA as N_LOLA, ZIGGY as N_ZIG, shape, ell_pts, rect_pts, ink, wob_path, BOIL
from base import hx

W, H, FPS = 1080, 1920, 30
D = json.load(open('dur.json'))
DUR = D

BAN = dict(coat=hx('#9aa0a6'), mask=True, ear=(0.15, 0.11, 0.11), wallet=True)
PIPN = dict(skin=OSK[1], hair=OHA[1], hstyle='short', shirt=hx('#1d2c5e'), hat='police', badge=True, pants=hx('#24324a'))
CREW = [('Big Sid', 'person', N_SID), ('Lola', 'person', N_LOLA), ('Little Ziggy', 'person', N_ZIG),
        ('Bandit', 'dog', BAN), ('Whiskers', 'cat', W_CAT)]

# ---------------- timeline ----------------
T_COLD = 7.6
T_WANTED = 11.0
NAME_T = [11.3, 12.05, 12.65, 13.5, 14.5]
T_REMEMBER = 15.7
T_SEARCH = 16.9
COUNT_START, COUNT_LEN = 18.35, 15.0
THEFT = 24.8
T_REVEAL = COUNT_START + COUNT_LEN + 1.0
_lines = ['x_sid', 'x_lola2', 'x_ziggy2', 'x_bandit2', 'x_whiskers2']
REVEAL_T = []
_t = T_REVEAL + 0.5
for k in _lines:
    REVEAL_T.append(_t); _t += D[k] + 0.15
T_CHASE = _t + 0.25
CHASE_LEN = 6.0
T_ESCAPE = T_CHASE + CHASE_LEN
T_CABIN = T_ESCAPE + 2.4
CABIN_LEN = 14.3
T_TEASE = T_CABIN + CABIN_LEN
T_SCORE = T_TEASE
T_END = T_SCORE + 4.0
T_TOTAL = T_END + 3.9
A.CFG['theft'] = THEFT
A.CFG['tmax'] = T_REVEAL

def ink_bg(ctx, col=None):
    ctx.set_source_rgb(*(col or hx('#f3ecdc'))); ctx.paint()

# ---------------- new-style mugshots ----------------
def mug_new(ctx, kind, f, cx, cy, size, t=0.0):
    if kind == 'person':
        u = size / 40.0
        if f.get('kid'):
            u = u / 0.7
            feet = cy - 0.1 * size + 57 * u * 0.7
        else:
            feet = cy - 0.1 * size + 57 * u
        person(ctx, cx, feet, u, f, t, sid=777)
    elif kind == 'dog':
        u = size / 36.0
        dog_top(ctx, cx - 4 * u, cy + 12 * u, u, f, t, facing=1, sid=778)
    else:
        u = size / 30.0
        cat_top(ctx, cx, cy + 12 * u, u, f, t, sid=779)

# ---------------- header ----------------
HEAD = 330
def header(ctx, t, rem=None, found=None):
    g = cairo.LinearGradient(0, 0, 0, HEAD)
    g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, HEAD); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, HEAD - 8, W, 10); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECTS", W / 2, 42, 56, YEL, outline=INK, olw=10)
    for i, (name, kind, f) in enumerate(CREW):
        x = 22 + i * 210; y = 78
        rrect(ctx, x, y, 196, 186, 14); fill_stroke(ctx, PAPER, 4)
        ctx.save(); rrect(ctx, x + 8, y + 8, 180, 142, 10); ctx.clip()
        ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug_new(ctx, kind, f, x + 98, y + 76, 112, t)
        ctx.restore()
        rrect(ctx, x + 8, y + 8, 180, 142, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        text(ctx, name.replace('Little ', '').replace('Big ', '').upper(), x + 98, y + 168, 24, INK)
        if found is not None and found[i] > 0:
            a = back_out(found[i] / 0.3)
            ctx.save(); ctx.translate(x + 166, y + 26); ctx.scale(a, a)
            ctx.arc(0, 0, 24, 0, 6.3); fill_stroke(ctx, hx('#2a9d8f'), 4)
            ctx.move_to(-10, 0); ctx.line_to(-2, 9); ctx.line_to(11, -8); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(6); ctx.stroke()
            ctx.restore()
    prog = 1.0 if rem is None else clamp(rem / COUNT_LEN)
    urgent = rem is not None and rem <= 5
    rrect(ctx, 30, 280, 860, 34, 17); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    if prog > 0:
        rrect(ctx, 34, 284, max(30, 852 * prog), 26, 13); ctx.set_source_rgb(*(RED if urgent else YEL)); ctx.fill()
    val = 15 if rem is None else max(0, math.ceil(rem - 1e-6))
    sc = 1 + (0.18 * math.exp(-((COUNT_LEN - rem) % 1.0) * 6) if urgent and rem > 0 else 0)
    ctx.save(); ctx.translate(985, 297); ctx.scale(sc, sc)
    text(ctx, f"{val}s", 0, 0, 50, RED if urgent else WHITE, outline=INK, olw=7); ctx.restore()

def clamp_cam(cx, cy, z):
    hw = 540 / z; up = 1170 / z; dn = (1920 - 1170) / z
    return min(max(cx, hw), 1080 - hw), min(max(cy, up), 1920 - dn), z

def world(ctx, t, cam=None):
    """Airport with gentle camera drift, or an explicit camera (cx, cy, z)."""
    ctx.save()
    if cam is None:
        tc = min(t, T_REVEAL)
        z = 1.0 + 0.03 * (0.5 - 0.5 * math.cos(tc * 2 * math.pi / 40))
        px = 14 * math.sin(tc * 2 * math.pi / 50)
        ctx.translate(540 + px, 1150); ctx.scale(z, z); ctx.translate(-540, -1150)
    else:
        cx, cy, z = clamp_cam(*cam)
        ctx.translate(540, 1170); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene2(ctx, t)
    ctx.restore()

# ---------------- s0: newspaper intro ----------------
def scene_news(ctx, t):
    lt = t
    ink_bg(ctx, hx('#14213d'))
    police_lights(ctx, t, 0.5)
    k = back_out((lt - 0.05) / 0.6, 1.2)
    spin = (1 - ease_out(lt / 0.7)) * 6.0
    ctx.save(); ctx.translate(W / 2, 960); ctx.rotate(spin - 0.04); ctx.scale(k, k)
    rrect(ctx, -470 + 14, -700 + 18, 940, 1400, 8); ctx.set_source_rgba(0, 0, 0, 0.4); ctx.fill()
    rrect(ctx, -470, -700, 940, 1400, 8); fill_stroke(ctx, hx('#f4f1e8'), 4)
    text(ctx, "THE DAILY SPOT", 0, -620, 82, INK)
    ctx.rectangle(-430, -565, 860, 5); ctx.rectangle(-430, -548, 860, 2); ctx.set_source_rgb(*INK); ctx.fill()
    text(ctx, "MONDAY  •  EXTRA!  •  50p", 0, -522, 24, INK, font=BODY_FONT, bold=True)
    text(ctx, "DIAMOND MAP", 0, -420, 104, RED)
    text(ctx, "TORN INTO 6!", 0, -305, 104, RED)
    rrect(ctx, -430, -230, 470, 400, 6); fill_stroke(ctx, hx('#dfe7ef'), 3)
    diamond(ctx, -195, -40, 1.25, t)
    text(ctx, "The priceless Blue Moon Diamond", -195, 145, 24, INK, font=BODY_FONT, bold=True)
    ctx.set_source_rgba(*INK, 0.55); ctx.set_line_width(5)
    for i in range(12):
        ctx.move_to(70, -220 + i * 34); ctx.line_to(430 - (60 if i % 4 == 3 else 0), -220 + i * 34)
    ctx.stroke()
    a2 = ease_out((lt - 2.4) / 0.4)
    if a2 > 0:
        rrect(ctx, -430, 210, 860, 150, 10); ctx.set_source_rgba(*YEL, a2); ctx.fill()
        text(ctx, "PIECE 1 LANDS AT THE", 0, 255, 50, INK, alpha=a2)
        text(ctx, "AIRPORT TODAY!", 0, 318, 58, INK, alpha=a2)
    a3 = ease_out((lt - 4.2) / 0.4)
    if a3 > 0:
        rrect(ctx, -430, 400, 240, 240, 8); ctx.set_source_rgba(*hx('#e7d3a8'), a3); ctx.fill()
        ctx.save(); rrect(ctx, -430, 400, 240, 240, 8); ctx.clip()
        mug_new(ctx, 'person', PIPN, -310, 510, 190, t); ctx.restore()
        text(ctx, "Guarded by", 80, 470, 40, INK, font=BODY_FONT, bold=True, alpha=a3)
        text(ctx, "OFFICER PIP", 80, 540, 62, NAVY, alpha=a3)
        text(ctx, "\"What could go wrong?\"", 80, 600, 30, INK, font=BODY_FONT, bold=True, alpha=a3)
    ctx.restore()
    fl = clamp((t - (T_COLD - 0.25)) / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

# ---------------- s1: cold open over the live airport ----------------
def scene_cold(ctx, t):
    lt = t - T_COLD
    world(ctx, t)
    ctx.set_source_rgba(*NAVY, 0.6); ctx.paint()
    police_lights(ctx, t, 0.6)
    k = ease_out(lt / 0.5)
    tape(ctx, W / 2 + (1 - k) * -1400, 330, -0.16, t * 220)
    s1 = back_out((lt - 0.1) / 0.4)
    if s1 > 0:
        ctx.save(); ctx.translate(W / 2, 640); ctx.scale(s1, s1); ctx.rotate(-0.05)
        text(ctx, "SPOT THE", 0, 0, 120, WHITE, outline=INK, olw=18); ctx.restore()
    s2 = back_out((lt - 0.3) / 0.45)
    if s2 > 0:
        ctx.save(); ctx.translate(W / 2, 800); ctx.scale(s2, s2); ctx.rotate(-0.05)
        text(ctx, "SUSPECTS", 0, 0, 170, YEL, outline=INK, olw=24); ctx.restore()
    a = ease_out((lt - 0.7) / 0.35)
    if a > 0:
        yy = 970 + (1 - a) * 40
        rrect(ctx, W / 2 - 360, yy - 50, 720, 100, 50); ctx.set_source_rgba(*RED, a); ctx.fill()
        text(ctx, "EPISODE 1: THE AIRPORT", W / 2, yy, 50, WHITE, alpha=a)
    b = back_out((lt - 1.4) / 0.35)
    if b > 0:
        ctx.save(); ctx.translate(W / 2, 1250); ctx.scale(b, b)
        rrect(ctx, -420, -70, 840, 140, 30); fill_stroke(ctx, YEL, 6)
        text(ctx, "5 CROOKS ARE", 0, -25, 54, INK)
        text(ctx, "HIDING HERE!", 0, 35, 54, INK); ctx.restore()
    k2 = ease_out((lt - 0.1) / 0.5)
    tape(ctx, W / 2 + (1 - k2) * 1400, 1650, 0.12, -t * 220)
    fl = clamp((t - (T_WANTED - 0.22)) / 0.22)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

# ---------------- s2: wanted board ----------------
CARD_POS = [(190, 640, 320, 460), (540, 640, 320, 460), (890, 640, 320, 460), (300, 1170, 420, 440), (780, 1170, 420, 440)]
def scene_wanted(ctx, t):
    lt = t - T_WANTED
    ctx.set_source_rgb(*hx('#8b5e34')); ctx.paint()
    rng = random.Random(3)
    for _ in range(500):
        ctx.arc(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(2, 6), 0, 6.3); ctx.set_source_rgba(0, 0, 0, 0.10); ctx.fill()
    a = back_out((lt - 0.1) / 0.5)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 250 - (1 - a) * 400)
        rrect(ctx, -420, -110, 840, 210, 18); fill_stroke(ctx, PAPER, 6)
        text(ctx, "WANTED", 0, -30, 120, RED, outline=INK, olw=6)
        text(ctx, "THE SLY FAMILY", 0, 58, 50, INK); ctx.restore()
    for i, (name, kind, f) in enumerate(CREW):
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
        mug_new(ctx, kind, f, 0, -h / 2 + 40 + bh / 2, min(bw, bh) * 0.95, t)
        ctx.restore()
        rrect(ctx, -bw / 2, -h / 2 + 40, bw, bh, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke()
        text(ctx, name.upper(), 0, h / 2 - 48, 44 if len(name) < 10 else 38, INK)
        ctx.restore()
    sa = clamp((t - T_REMEMBER) / 0.18)
    if sa > 0:
        sc = 1 + (1 - sa) * 1.6
        ctx.save(); ctx.translate(W / 2, 1600); ctx.rotate(-0.08); ctx.scale(sc, sc)
        rrect(ctx, -440, -110, 880, 220, 18); ctx.set_source_rgba(*RED, 0.92 * sa); ctx.set_line_width(14); ctx.stroke()
        text(ctx, "REMEMBER", 0, -40, 72, RED, alpha=0.92 * sa)
        text(ctx, "THEIR FACES!", 0, 46, 92, RED, alpha=0.92 * sa); ctx.restore()
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    ep4.wipe(ctx, ease_io((t - (T_SEARCH - 0.3)) / 0.3), +1)

# ---------------- s3: search ----------------
def scene_search(ctx, t):
    world(ctx, t)
    rem = None if t < COUNT_START else COUNT_LEN - (t - COUNT_START)
    header(ctx, t, rem)
    lt = t - T_SEARCH
    g = back_out((t - (COUNT_START - 0.25)) / 0.35); ga = 1 - clamp((t - COUNT_START - 0.6) / 0.3)
    if g > 0 and ga > 0:
        ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(g, g)
        text(ctx, "GO!", 0, 0, 260, YEL, outline=INK, olw=26, alpha=ga); ctx.restore()
    if lt < 1.5:
        a = ease_out((lt - 0.2) / 0.3) * (1 - clamp((lt - 1.2) / 0.3))
        if a > 0:
            rrect(ctx, 90, 1080, 900, 130, 65); ctx.set_source_rgba(*NAVY, 0.9 * a); ctx.fill()
            text(ctx, "Find all 5 in 15 seconds!", W / 2, 1145, 56, WHITE, alpha=a)
    if COUNT_START + COUNT_LEN - 5 <= t < COUNT_START + COUNT_LEN:
        ph_ = ((t - COUNT_START) % 1.0); a = 0.55 * math.exp(-ph_ * 3.5)
        gg = cairo.RadialGradient(W / 2, 1150, 380, W / 2, 1150, 1100)
        gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
        ctx.rectangle(0, HEAD, W, H - HEAD); ctx.set_source(gg); ctx.fill()
    tu = t - (COUNT_START + COUNT_LEN)
    if tu > 0:
        k = back_out(tu / 0.35)
        ctx.set_source_rgba(0, 0, 0, 0.35 * clamp(tu / 0.2)); ctx.rectangle(0, HEAD, W, H); ctx.fill()
        ctx.save(); ctx.translate(W / 2, 1150); ctx.rotate(-0.06); ctx.scale(1, k)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14); ctx.restore()
    ep4.wipe(ctx, 1 - ease_io(lt / 0.3), -1)

# ---------------- s4: reveal with the camera flying to each crook ----------------
SPOTS = [(191, 1250, 44, 'SID'), (812, 1205, 44, 'LOLA'), (476, 1032, 40, 'ZIGGY'), (262, 1370, 30, 'BANDIT'), (178, 1785, 40, 'WHISKERS')]
def reveal_cam(t):
    pts = [(540, 1150, 1.0)] + [(x, y, 2.4) for x, y, r, n in SPOTS]
    times = [T_REVEAL] + [rt - 0.35 for rt in REVEAL_T]
    for i in range(len(times) - 1, -1, -1):
        if t >= times[i]:
            a = pts[i]; b = pts[i + 1] if i + 1 < len(pts) else pts[i]
            if i + 1 < len(pts):
                k = ease_io((t - times[i]) / 0.35) if i > 0 else ease_io((t - times[0]) / max(0.01, times[1] - times[0]))
                if i > 0:
                    return a
                return tuple(a[j] + (b[j] - a[j]) * k for j in range(3))
            return a
    return pts[0]

def cam_at(t):
    pts = [(540, 1150, 1.0)] + [(x, y, 2.4) for x, y, r, n in SPOTS]
    keys = [(T_REVEAL, pts[0])]
    for i, rt in enumerate(REVEAL_T):
        keys.append((rt - 0.4, keys[-1][1])); keys.append((rt, pts[i + 1]))
    if t <= keys[0][0]:
        return keys[0][1]
    for (ta, pa), (tb, pb) in zip(keys, keys[1:]):
        if ta <= t <= tb:
            k = ease_io((t - ta) / max(0.001, tb - ta))
            return tuple(pa[j] + (pb[j] - pa[j]) * k for j in range(3))
    return keys[-1][1]

def scene_reveal(ctx, t):
    lt = t - T_REVEAL
    cx, cy, z = clamp_cam(*cam_at(t))
    world(ctx, t, (cx, cy, z))
    # spotlight on the current crook
    cur = None
    for i, rt in enumerate(REVEAL_T):
        if t >= rt - 0.05:
            cur = i
    d = ease_out(lt / 0.4)
    if cur is not None:
        x, y, r, name = SPOTS[cur]
        sx, sy = 540 + (x - cx) * z, 1170 + (y - cy) * z
        rr = r * z * 1.55
        ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.rectangle(0, 0, W, H); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
        ctx.set_source_rgba(0, 0, 0, 0.62 * d); ctx.fill(); ctx.restore()
        ring = ease_out((t - REVEAL_T[cur]) / 0.4)
        ctx.arc(sx, sy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * ring)
        ctx.set_source_rgb(*RED); ctx.set_line_width(12); ctx.stroke()
        lab = back_out((t - REVEAL_T[cur] - 0.1) / 0.3)
        if lab > 0:
            ctx.save(); ctx.translate(sx, sy + rr + 60); ctx.scale(lab, lab)
            tw = len(name) * 32 + 70
            rrect(ctx, -tw / 2, -36, tw, 72, 36); fill_stroke(ctx, YEL, 5)
            text(ctx, name, 0, 0, 46, INK); ctx.restore()
    else:
        ctx.set_source_rgba(0, 0, 0, 0.35 * d); ctx.paint()
    header(ctx, t, 0.0, [t - rt for rt in REVEAL_T])
    fo = 1 - ease_io(lt / 0.3)
    if fo > 0:
        ctx.save(); ctx.translate(W / 2, 1150); ctx.rotate(-0.06); ctx.scale(1, fo)
        ctx.rectangle(-W, -95, 2 * W, 190); ctx.set_source_rgb(*RED); ctx.fill()
        text(ctx, "TIME'S UP!", 0, 0, 140, WHITE, outline=INK, olw=14); ctx.restore()
    fl = clamp((t - (T_CHASE - 0.2)) / 0.2)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

# ---------------- s5: chase across the concourse ----------------
PUD = 2.4
SLIP_LT = PUD + (W + 120 - 90 - 200) / 760.0
def floor_scroll(ctx, off, y0):
    tw, th = 120, 90
    ctx.rectangle(0, y0, W, H - y0); ctx.set_source_rgb(*hx('#e9e4d8')); ctx.fill()
    o = off % (2 * tw)
    for j in range(int((H - y0) / th) + 1):
        for i in range(-2, int(W / tw) + 3):
            if (i + j) % 2:
                ctx.rectangle(i * tw - o, y0 + j * th, tw, th); ctx.set_source_rgb(*hx('#dcd6c8')); ctx.fill()
    ctx.set_source_rgba(0.15, 0.11, 0.11, 0.22); ctx.set_line_width(2)
    for j in range(int((H - y0) / th) + 1):
        ctx.move_to(0, y0 + j * th); ctx.line_to(W, y0 + j * th)
    for i in range(-2, int(W / tw) + 3):
        ctx.move_to(i * tw - o, y0); ctx.line_to(i * tw - o, H)
    ctx.stroke()

def stars_big(ctx, x, y, t, r=50):
    for i in range(4):
        a = t * 5 + i * math.pi / 2
        sx, sy = x + r * math.cos(a), y + r * 0.35 * math.sin(a)
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 4); ctx.move_to(0, -16)
        for k in range(1, 10):
            rr = 16 if k % 2 == 0 else 7
            ctx.line_to(rr * math.sin(k * math.pi / 5), -rr * math.cos(k * math.pi / 5))
        ctx.close_path(); fill_stroke(ctx, YEL, 2.5); ctx.restore()

def scene_chase(ctx, t):
    lt = t - T_CHASE
    BOIL['f'] = int(t * 8)
    v = 760
    floor_scroll(ctx, lt * v, 300)
    rng = random.Random(9)
    # bystanders and benches scrolling past
    for k in range(26):
        bx = (rng.uniform(0, 2600) - lt * v) % 2600 - 300
        by = rng.choice([470, 560, 650, 1640, 1730, 1820, 1910])
        f = A.rand_person(random.Random(k))
        jump = by in (640, 1640) and abs(bx - 600) < 220
        person(ctx, bx, by - (14 if jump else 0), 2.0, dict(f, mood='o') if jump else f, t, sid=6000 + k,
               act=('stretch' if jump else rng.choice([None, 'phone', 'cup'])))
    ctx.rectangle(0, 0, W, 300); ctx.set_source_rgb(*NAVY); ctx.fill()
    ctx.rectangle(0, 292, W, 12); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECTS", W / 2, 90, 72, YEL, outline=INK, olw=12)
    k = back_out((lt - 0.2) / 0.4)
    if k > 0:
        ctx.save(); ctx.translate(W / 2, 205); ctx.scale(k, k); ctx.rotate(-0.04)
        text(ctx, "THE CHASE IS ON!", 0, 0, 84, WHITE, outline=RED, olw=10); ctx.restore()
    fy = 1180
    xs = W + 120 - (lt - PUD) * v; xp = xs - 90
    if lt > PUD and xs > -300:
        ctx.save(); ctx.translate(xp, fy + 8); ctx.scale(150, 28); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore()
        ctx.set_source_rgba(0.45, 0.75, 1.0, 0.7); ctx.fill()
        ctx.save(); ctx.translate(xs, fy - 40); ctx.scale(2.2, 2.2)
        wob_path(ctx, [(-14, 0), (-5, -46), (5, -46), (14, 0)], 7001, 0.4); ink(ctx, hx('#ffd166'), 2)
        ctx.restore(); text(ctx, "!", xs, fy - 100, 40, INK)
    exit_off = max(0, lt - 4.3) ** 1.6 * 600
    runners = [(500, N_ZIG, 0.0), (690, N_LOLA, 1.3), (890, N_SID, 2.4)]
    for x, f, p in runners:
        xr = x + exit_off
        hop = 60 * max(0.0, 1 - abs(xp - xr) / 130) if lt > PUD else 0
        A.rot_person(ctx, xr, fy - hop, 3.4, dict(f, mood='o'), t, 0.18, sid=7100 + int(x), walk=t * 16 + p, act='stretch' if hop > 20 else None)
    cop_in = (1 - ease_out((lt - 0.1) / 0.5)) * -500
    if lt < SLIP_LT:
        A.rot_person(ctx, 200 + cop_in, fy, 3.4, PIPN, t, 0.18, sid=7200, walk=t * 16, act='point')
        if lt > 2.0:
            ep4.bubble(ctx, 260 + cop_in, 760, "STOP!", back_out((lt - 2.0) / 0.3))
    else:
        kk = lt - SLIP_LT
        ang = min(1.0, kk / 0.3) * 1.45
        lift = math.sin(min(1.0, kk / 0.5) * math.pi) * 60
        xx = 200 - kk * 60
        A.rot_person(ctx, xx, fy - lift, 3.4, dict(PIPN, mood='o'), t, ang, sid=7200, act='stretch')
        if kk > 0.3:
            stars_big(ctx, xx + 195, fy - 40, t)
        if kk < 1.6:
            ep4.bubble(ctx, max(40, xx), 820, "WHOA!", back_out(kk / 0.25), col=hx('#3a86ff'), w=270)
    fy2 = 1420
    cat_top(ctx, 360 + exit_off * 1.1, fy2, 4.2, W_CAT, t, sid=7300)
    dog_top(ctx, 780 + exit_off * 1.15, fy2 + 10, 3.8, BAN, t, facing=1, sid=7301, walk=t * 16)
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    fo = clamp((t - (T_ESCAPE - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(1, 1, 1, fo); ctx.paint()

# ---------------- s6: takeoff ----------------
def scene_takeoff(ctx, t):
    lt = t - T_ESCAPE
    BOIL['f'] = int(t * 8)
    ctx.set_source_rgb(*hx('#8d949b')); ctx.paint()
    ctx.rectangle(0, 0, 160, H); ctx.rectangle(W - 160, 0, 160, H); ctx.set_source_rgb(*hx('#8ab17d')); ctx.fill()
    ctx.set_source_rgb(1, 1, 1)
    off = (lt * 900) % 200
    for y in range(-200, H + 200, 200):
        ctx.rectangle(W / 2 - 8, y + off, 16, 110)
    ctx.fill()
    k = clamp(lt / 2.4)
    py = 1500 - lt * 520; sc = 2.2 + k * 0.9; sh = 20 + k * 220
    ctx.save(); ctx.translate(W / 2 + sh * 0.4, py + sh); ctx.rotate(-math.pi / 2); ctx.scale(sc, sc * 0.9)
    ctx.set_source_rgba(0, 0, 0, 0.25)
    ctx.save(); ctx.scale(150, 16); ctx.arc(0, 0, 1, 0, 6.3); ctx.restore(); ctx.fill()
    ctx.move_to(-20, -12); ctx.line_to(30, -12); ctx.line_to(-10, -90); ctx.line_to(-40, -90); ctx.close_path(); ctx.fill()
    ctx.move_to(-20, 12); ctx.line_to(30, 12); ctx.line_to(-10, 90); ctx.line_to(-40, 90); ctx.close_path(); ctx.fill()
    ctx.restore()
    ctx.save(); ctx.translate(W / 2, py); ctx.rotate(-math.pi / 2)
    plane_top(ctx, 0, 0, sc, PAL['coral']); ctx.restore()
    a = back_out((lt - 0.1) / 0.35)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 260); ctx.scale(a, a); ctx.rotate(-0.04)
        text(ctx, "THEY GOT AWAY!", 0, 0, 96, YEL, outline=INK, olw=14); ctx.restore()
    person(ctx, 250, 1880, 3.4, dict(PIPN, mood='o'), t, sid=7400, act='point')
    stars_big(ctx, 250, 1880 - 3.4 * 66, t, 60)
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()
    fo = clamp((t - (T_CABIN - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(0, 0, 0, fo); ctx.paint()

# ---------------- s7: on the plane ----------------
DIALOG = [(0.2, 'sid', 'sid1', "Easy peasy! Nobody catches the Sly Family!"),
          (3.6, 'lola', 'lola1', "Sid, darling... you were reading that newspaper upside down."),
          (7.3, 'lola', 'lola3', "Map piece number one! And look, there's a clue on the back."),
          (10.45, 'sid', 'sid3', "A rollercoaster! Next stop... the theme park!")]
DROP_T, FLIP_T, POP_T = 6.8, 9.0, 13.6

def coaster_back(ctx, cx, cy, s):
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s)
    pts = [(-120, -90), (-60, -98), (-10, -84), (40, -100), (110, -88), (122, -30), (112, 20), (126, 80),
           (60, 94), (0, 82), (-50, 100), (-118, 88), (-106, 30), (-124, -20)]
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path(); fill_stroke(ctx, hx('#e9d8a6'), 4)
    ctx.set_source_rgb(*hx('#7a4e2d')); ctx.set_line_width(4)
    ctx.move_to(-100, 60); ctx.curve_to(-70, -60, -40, -60, -20, 20); ctx.curve_to(-10, 50, 10, 50, 20, 0)
    ctx.arc(40, -10, 24, math.pi, math.pi * 3); ctx.curve_to(70, 40, 90, 50, 105, 30); ctx.stroke()
    for x in (-90, -60, -30, 0, 30, 60, 90):
        ctx.move_to(x, 60); ctx.line_to(x, 85)
    ctx.set_line_width(2.5); ctx.stroke()
    ctx.save(); ctx.translate(-62, -40); ctx.rotate(-0.6); rrect(ctx, -12, -8, 24, 14, 4); fill_stroke(ctx, RED, 2.5); ctx.restore()
    text(ctx, "?", 95, -60, 40, RED)
    ctx.restore()

def scene_cabin(ctx, t):
    lt = t - T_CABIN
    BOIL['f'] = int(t * 8)
    ctx.set_source_rgb(*hx('#efe6d8')); ctx.paint()
    for wx in (180, 540, 900):
        ctx.save(); ctx.translate(wx, 560); ctx.scale(0.72, 1); ctx.arc(0, 0, 110, 0, 6.3); ctx.restore()
        ctx.save(); ctx.clip()
        g = cairo.LinearGradient(0, 450, 0, 670)
        g.add_color_stop_rgb(0, *hx('#4ea8de')); g.add_color_stop_rgb(1, *hx('#cdeefd'))
        ctx.rectangle(0, 420, W, 300); ctx.set_source(g); ctx.fill()
        for k in range(4):
            cx_ = ((wx + 200 * k - lt * 420) % 600) + wx - 300
            ctx.arc(cx_, 520 + k * 40, 34, 0, 6.3); ctx.arc(cx_ + 34, 512 + k * 40, 26, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.95); ctx.fill()
        ctx.restore()
        ctx.save(); ctx.translate(wx, 560); ctx.scale(0.72, 1); ctx.arc(0, 0, 110, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*hx('#b8b2a7')); ctx.set_line_width(14); ctx.stroke()
    ctx.rectangle(0, 0, W, 330); ctx.set_source_rgb(*hx('#dfe3e8')); ctx.fill()
    ctx.rectangle(0, 330, W, 16); ctx.set_source_rgb(*hx('#ffe8b0')); ctx.fill()
    seats = [('lola', 300, N_LOLA), ('sid', 560, N_SID), ('ziggy', 820, N_ZIG)]
    for key, x, f in seats:
        rrect(ctx, x - 132, 1020, 264, 700, 50); fill_stroke(ctx, hx('#1d3557'), 5)
        rrect(ctx, x - 100, 1038, 200, 84, 16); fill_stroke(ctx, WHITE, 3)
    ctx.rectangle(0, 1720, W, H - 1720); ctx.set_source_rgb(*hx('#5c677d')); ctx.fill()
    talking = None
    for st, who, key, txt_ in DIALOG:
        if st <= lt <= st + DUR[key] + 0.15:
            talking = who
    heads = {}
    for key, x, f in seats:
        ff = dict(f)
        if key == 'sid':
            ff = dict(f, sack=False)
        if talking == key and int(lt * 9) % 2 == 0:
            ff['mood'] = 'o'
        u = 7.2 if not f.get('kid') else 9.4
        bob = 6 * math.sin(lt * 9) if talking == key else 0
        person(ctx, x, 1720 + bob, u, ff, t, pose='sit', sid=8000 + x, act=('lolly' if key == 'ziggy' else None))
        heads[key] = (x, 1720 - 57 * u * (0.7 if f.get('kid') else 1) + 30)
    # Sid's swag sack on the floor -> Whiskers pops out at the end
    sx, sy = 690, 1830
    pop = ease_out((lt - POP_T) / 0.35)
    if pop > 0:
        cat_top(ctx, sx, sy - 40 - 80 * pop, 6.0, W_CAT, t, sid=8100)
    ctx.save(); ctx.translate(sx, sy)
    wob_path(ctx, ell_pts(0, -40, 70, 80, 24), 8101, 1.2); ink(ctx, hx('#b08954'), 5)
    text(ctx, "$", 0, -30, 70, INK); ctx.restore()
    # Bandit in the aisle with the wallet
    bd = dict(BAN, wallet=(lt < DROP_T))
    dog_top(ctx, 960, 1890, 4.2, bd, t, facing=-1, sid=8200)
    if lt >= DROP_T:
        k = clamp((lt - DROP_T) / 0.35)
        wx_, wy_ = 880 - 60 * k, 1810 + 60 * k
        ctx.save(); ctx.translate(wx_, wy_); rrect(ctx, -32, -18, 64, 36, 6); fill_stroke(ctx, hx('#5a3825'), 3); ctx.restore()
        k2 = ease_out((lt - DROP_T - 0.35) / 0.6)
        if k2 > 0:
            mx = wx_ + (520 - wx_) * k2; my = wy_ + (640 - wy_) * k2
            flip = clamp((lt - FLIP_T) / 0.5)
            sxs = abs(math.cos(flip * math.pi))
            ctx.save(); ctx.translate(mx, my); ctx.scale(max(0.03, sxs), 1); ctx.translate(-mx, -my)
            if flip < 0.5:
                map_piece(ctx, mx, my, 0.4 + 1.1 * k2, glow_a=k2)
            else:
                coaster_back(ctx, mx, my, 1.5)
            ctx.restore()
    if lt >= DROP_T + 0.8:
        tb = back_out((lt - DROP_T - 0.8) / 0.35)
        ctx.save(); ctx.translate(210, 400); ctx.scale(tb, tb)
        rrect(ctx, -170, -46, 340, 92, 46); fill_stroke(ctx, NAVY, 5)
        text(ctx, "MAP PIECES 1/6", 0, 0, 38, YEL); ctx.restore()
    if lt < 2.0:
        a = ease_out(lt / 0.3) * (1 - clamp((lt - 1.7) / 0.3))
        rrect(ctx, 140, 520, 800, 100, 50); ctx.set_source_rgba(*NAVY, 0.92 * a); ctx.fill()
        text(ctx, "MEANWHILE, ON THE PLANE...", W / 2, 570, 46, YEL, alpha=a)
    for st, who, key, txt_ in DIALOG:
        if st <= lt <= st + DUR[key] + 0.35:
            hx_, hy_ = heads[who]
            a = back_out((lt - st) / 0.25) * (1 - clamp((lt - st - DUR[key] - 0.2) / 0.15))
            nl = len(wrap(txt_))
            speech(ctx, hx_, max(360, hy_ - 120 - (58 * nl + 40)), hx_, hy_ - 70, txt_, max(0.01, a))
    if lt >= POP_T + 0.2:
        speech(ctx, 640, 1460, 690, 1640, "Meow.", back_out((lt - POP_T - 0.2) / 0.25))
    fl = 1 - clamp(lt / 0.25)
    if fl > 0:
        ctx.set_source_rgba(0, 0, 0, fl); ctx.paint()
    fo = clamp((t - (T_TEASE - 0.25)) / 0.25)
    if fo > 0:
        ctx.set_source_rgba(*NAVY, fo); ctx.paint()

# ---------------- s8: map + scoreboard ----------------
def scene_score(ctx, t):
    lt = t - T_SCORE
    BOIL['f'] = int(t * 8)
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.35)
    a = back_out((lt - 0.05) / 0.35)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 150); ctx.scale(a, a)
        text(ctx, "MAP PIECES 1 / 6", 0, 0, 80, YEL, outline=INK, olw=12); ctx.restore()
    for i in range(6):
        col, row = i % 3, i // 3
        cx, cy = 230 + col * 310, 400 + row * 240
        k = back_out((lt - 0.15 - i * 0.07) / 0.3)
        if k <= 0:
            continue
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        if i == 0:
            map_piece(ctx, 0, 0, 0.95, glow_a=0.6 + 0.4 * math.sin(t * 5))
        else:
            rrect(ctx, -125, -95, 250, 190, 18); ctx.set_source_rgba(1, 1, 1, 0.08); ctx.fill_preserve()
            ctx.set_dash([14, 10]); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(5); ctx.stroke(); ctx.set_dash([])
            text(ctx, "?", 0, 0, 100, (1, 1, 1), alpha=0.55)
        ctx.restore()
    k = back_out((lt - 0.6) / 0.35)
    if k > 0:
        ctx.save(); ctx.translate(W / 2, 1080); ctx.scale(k, k)
        rrect(ctx, -470, -200, 940, 400, 30); fill_stroke(ctx, hx('#101418'), 8)
        rrect(ctx, -445, -175, 890, 350, 20); ctx.set_source_rgb(*hx('#1b2129')); ctx.fill()
        text(ctx, "SCOREBOARD", 0, -125, 52, YEL)
        text(ctx, "SLY FAMILY", -220, -40, 44, WHITE); text(ctx, "OFFICER PIP", 220, -40, 44, WHITE)
        text(ctx, "1", -220, 80, 170, hx('#ff6b6b'), outline=INK, olw=8); text(ctx, "-", 0, 70, 110, WHITE)
        text(ctx, "0", 220, 80, 170, hx('#4cc9f0'), outline=INK, olw=8); ctx.restore()
    p = ease_out((lt - 0.8) / 0.5)
    if p > 0:
        person(ctx, 270, 1900 + (1 - p) * 500, 4.2, PIPN, t, sid=9000, act=('wave' if lt > 2.2 else None))
    if lt > 2.2:
        speech(ctx, 700, 1420, 400, 1660, "I'll catch them next time!", back_out((lt - 2.2) / 0.3))
    fo = clamp((t - (T_END - 0.2)) / 0.2)
    if fo > 0:
        ctx.set_source_rgba(*NAVY, fo); ctx.paint()

# ---------------- s9: end card ----------------
def scene_end(ctx, t):
    lt = t - T_END
    BOIL['f'] = int(t * 8)
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.5)
    text(ctx, "SPOT THE SUSPECTS", W / 2, 230, 80, YEL, outline=INK, olw=12)
    a = back_out((lt - 0.1) / 0.4)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 520); ctx.scale(a, a)
        text(ctx, "HOW MANY", 0, -70, 130, WHITE, outline=INK, olw=16)
        text(ctx, "DID YOU FIND?", 0, 70, 110, WHITE, outline=INK, olw=16); ctx.restore()
    for i, (name, kind, f) in enumerate(CREW):
        k = back_out((lt - 0.4 - i * 0.12) / 0.35)
        if k <= 0:
            continue
        cx = 120 + i * 210; cy = 900
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        ctx.arc(0, 0, 92, 0, 6.3); fill_stroke(ctx, PAPER, 6)
        ctx.save(); ctx.arc(0, 0, 86, 0, 6.3); ctx.clip(); ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug_new(ctx, kind, f, 0, 4, 130, t); ctx.restore(); ctx.restore()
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
        text(ctx, "NEXT: THE THEME PARK", W / 2, y, 50, WHITE, alpha=c)

SCENES = [('s0', 0.0, T_COLD, scene_news), ('s1', T_COLD, T_WANTED, scene_cold), ('s2', T_WANTED, T_SEARCH, scene_wanted),
          ('s3', T_SEARCH, T_REVEAL, scene_search), ('s4', T_REVEAL, T_CHASE, scene_reveal),
          ('s5', T_CHASE, T_ESCAPE, scene_chase), ('s6', T_ESCAPE, T_CABIN, scene_takeoff),
          ('s7', T_CABIN, T_TEASE, scene_cabin), ('s8', T_SCORE, T_END, scene_score), ('s9', T_END, T_TOTAL, scene_end)]
LAST = 's9'

VT = {'news': 0.3, 'intro3': T_COLD + 0.15, 'sid': NAME_T[0], 'lola': NAME_T[1], 'ziggy': NAME_T[2], 'bandit': NAME_T[3],
      'whiskers': NAME_T[4], 'remember': T_REMEMBER, 'go3': T_SEARCH + 0.12, 'ten': COUNT_START + 5,
      'courier': THEFT + 2.55, 'timesup': COUNT_START + COUNT_LEN + 0.05,
      'pip1': T_CHASE + 2.05, 'chase3': T_CHASE + 0.25, 'pip2': T_CHASE + SLIP_LT + 0.02,
      'escape4': T_ESCAPE + 0.25, 'tease5': T_SCORE + 0.1, 'pip3': T_SCORE + 2.3, 'end4': T_END + 0.15}
for _i, _k in enumerate(_lines):
    VT[_k] = REVEAL_T[_i]
for _st, _who, _key, _txt in DIALOG:
    VT[_key] = T_CABIN + _st
for _k in range(5):
    VT[str(5 - _k)] = COUNT_START + COUNT_LEN - 5 + _k
SFX_T = {'woof': T_CABIN + DROP_T - 0.1, 'meow': T_CABIN + POP_T + 0.2, 'map': T_CABIN + DROP_T + 0.4,
         'diamond': T_CABIN + FLIP_T, 'ding': T_CABIN + 0.1}

CAPS = [(0.3, 0.3 + D['news'], None, 0)]
CAPS = [(T_COLD + 0.15, T_COLD + 1.7, "5 crooks are hiding here...", 1850), (T_COLD + 1.7, T_COLD + 3.3, "Can you spot them all?", 1850)]
for _i, (_k, _txt) in enumerate(zip(_lines, ["Sid, behind the newspaper!", "Lola, taking selfies at the cafe!",
                                             "Ziggy, shaking the vending machine!", "Bandit, under the seats!",
                                             "Whiskers, hiding in a suitcase!"])):
    CAPS.append((VT[_k], VT[_k] + D[_k] + 0.15, _txt, 1845))
CAPS.append((VT['chase3'], VT['chase3'] + D['chase3'] + 0.15, "Officer Pip is right behind them!", 385))

def draw_caps(ctx, t):
    for t0, t1, s_, y in CAPS:
        if s_ and t0 - 0.05 <= t <= t1:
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
