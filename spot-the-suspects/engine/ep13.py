"""S1E7 The Museum (series finale)."""
import math, random, json
import cairocffi as cairo
import ep4
from ep4 import (text, rrect, fill_stroke, police_lights, tape, back_out, ease_out, ease_io, clamp, speech, wrap,
                 map_piece, diamond, caption, INK, RED, YEL, WHITE, NAVY, NAVY2, PAPER, TITLE_FONT, BODY_FONT)
import museum as A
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

# ---------------- timeline: 3 rounds + bonus ----------------
ROUND_LEN, REV_LEN = 15.0, 2.4
BONUS_LEN = 7.0
CREW4 = [('Big Sid', 'person', N_SID), ('Lola', 'person', N_LOLA), ('Little Ziggy', 'person', N_ZIG), ('Bandit', 'dog', BAN)]
OFF = 2.0
R_LEN = [15.0, 12.0, 10.0, 0.0]
R_START = [OFF]
for _l in R_LEN[:3]:
    R_START.append(R_START[-1] + _l + REV_LEN)
R_END = [s + l for s, l in zip(R_START, R_LEN)]
R_CAM = [(540, 1170, 1.0)] * 4      # fixed full frame; the world is built at the final on-screen size
R_LABEL = ["ROUND 1 OF 3", "ROUND 2 OF 3", "ROUND 3 + BONUS", "BONUS!"]
R_FIND = ["FIND BIG SID!", "FIND LOLA!", "FIND ZIGGY!", "SPOT BANDIT TOO?"]
R_NARR = ['r1', 'r2', 'r3', None]
R_FOUND = ['f1', 'f2', 'f3', 'fb7']
THEFT = R_START[2] + 6.5
SID_FIND = R_START[0] + 11.0
T_CHASE = R_END[3] + 3.0
O_PIP, O_RUN, O_SLIP, O_SUN, O_CAB = T_CHASE, T_CHASE + 1.7, T_CHASE + 4.3, T_CHASE + 7.0, T_CHASE + 10.3
T_ESCAPE = O_SUN
SLIP_LT = (O_SLIP + 0.35) - T_CHASE
T_CABIN = O_CAB
CABIN_LEN = 12.7
T_TEASE = T_CABIN + CABIN_LEN
T_SCORE = T_TEASE
T_END = T_SCORE + 3.8
T_TOTAL = T_END + 3.8
DOG_T = R_START[2] + 3.0
A.CFG['dog_theft'] = DOG_T
A.CFG['theft'] = THEFT
A.CFG['lola_go'] = R_START[2] + 0.8
A.CFG['tmax'] = R_END[3] + 0.05
T_REVEAL = R_END[3]
COUNT_LEN = R_LEN[0]

def lola_x(t):
    return 590 + 40 * math.sin(min(t, A.CFG['tmax']) * 0.5)

def spot(i, t):
    if i == 0:
        x, y = A.sid_pos(t); return (x, y - 34, 32)
    if i == 1:
        x, y = A.lola_pos(t); return (x + 2, y - 34, 32)
    if i == 2:
        x, y = A.zig_pos(t); return (x, y - 32, 30)
    return (A.HIDE[0], A.HIDE[1] - 5, 20)

def ink_bg(ctx, col=None):
    ctx.set_source_rgb(*(col or hx('#f3ecdc'))); ctx.paint()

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

def clamp_cam(cx, cy, z):
    hw = 540 / z; up = 1170 / z; dn = (1920 - 1170) / z
    return min(max(cx, hw), 1080 - hw), min(max(cy, up), 1920 - dn), z

def world(ctx, t, cam):
    cx, cy, z = clamp_cam(*cam)
    ctx.save(); ctx.translate(540, 1170); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene_museum(ctx, t)
    ctx.restore()

def round_of(t):
    for i in range(3):
        if R_START[i] <= t < R_END[i] + REV_LEN:
            return i
    return 3

def game_cam(t):
    return (540, 1170, 1.0)

def _old_game_cam(t):
    i = round_of(t)
    base = R_CAM[i]
    drift = (base[0] + 10 * math.sin(t * 0.4), base[1] + 6 * math.sin(t * 0.3), base[2] + 0.02 * math.sin(t * 0.25))
    sx, sy, _ = spot(i, t)
    zoom = (sx, sy, 2.3)
    if t < R_END[i]:
        if i > 0 and t < R_START[i] + 0.55:
            k = ease_io((t - R_START[i]) / 0.55)
            px, py, _ = spot(i - 1, R_END[i - 1])
            prev = (px, py, 2.3)
            a_ = clamp_cam(*prev); b_ = clamp_cam(*drift)
            return tuple(a_[j] + (b_[j] - a_[j]) * k for j in range(3))
        return drift
    k = ease_io((t - R_END[i]) / 0.45)
    a_ = clamp_cam(*drift); b_ = clamp_cam(*zoom)
    if i == 3:
        px, py, _ = spot(2, R_END[2]); a_ = clamp_cam(px, py, 2.3)
        k = ease_io((t - R_END[i]) / 0.7)
    return tuple(a_[j] + (b_[j] - a_[j]) * k for j in range(3))

def header_round(ctx, t, i, rem, found):
    g = cairo.LinearGradient(0, 0, 0, 330)
    g.add_color_stop_rgb(0, *NAVY); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, 330); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, 322, W, 10); ctx.set_source_rgb(*YEL); ctx.fill()
    name, kind, f = CREW4[i]
    rrect(ctx, 24, 20, 250, 290, 16); fill_stroke(ctx, PAPER, 5)
    text(ctx, "WANTED", 149, 48, 34, RED)
    ctx.save(); rrect(ctx, 38, 70, 222, 196, 10); ctx.clip()
    ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
    mug_new(ctx, kind, f, 149, 168, 150, t)
    ctx.restore()
    rrect(ctx, 38, 70, 222, 196, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    text(ctx, name.upper(), 149, 288, 30 if len(name) < 10 else 26, INK)
    if found:
        a = back_out(found / 0.3)
        ctx.save(); ctx.translate(244, 52); ctx.scale(a, a)
        ctx.arc(0, 0, 30, 0, 6.3); fill_stroke(ctx, hx('#2a9d8f'), 4)
        ctx.move_to(-13, 0); ctx.line_to(-3, 11); ctx.line_to(14, -10); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(7); ctx.stroke()
        ctx.restore()
    text(ctx, R_LABEL[i], 670, 62, 46, YEL, outline=INK, olw=8)
    text(ctx, R_FIND[i], 670, 140, 66, WHITE, outline=INK, olw=10)
    L = max(R_LEN[i], 0.001)
    if i == 3:
        rem = 0.0
    prog = clamp(rem / L) if rem is not None else 1.0
    urgent = rem is not None and 0 < rem <= 3
    rrect(ctx, 300, 205, 640, 40, 20); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    if prog > 0:
        rrect(ctx, 305, 210, max(30, 630 * prog), 30, 15); ctx.set_source_rgb(*(RED if urgent else YEL)); ctx.fill()
    val = max(0, math.ceil((rem if rem is not None else L) - 1e-6))
    sc = 1 + (0.18 * math.exp(-((L - rem) % 1.0) * 6) if urgent else 0)
    ctx.save(); ctx.translate(1005, 225); ctx.scale(sc, sc)
    text(ctx, f"{val}s", 0, 0, 50, RED if urgent else WHITE, outline=INK, olw=7); ctx.restore()
    for k in range(4):
        x = 360 + k * 170; y = 284
        done = (k < i) or (k == i and found)
        cur = k == i or (k == 3 and i == 2 and int(t * 3) % 2 == 0)
        ctx.arc(x, y, 17, 0, 6.3)
        fill_stroke(ctx, hx('#2a9d8f') if done else (YEL if cur else hx('#3d4a6b')), 3)
        if done:
            ctx.move_to(x - 8, y); ctx.line_to(x - 2, y + 6); ctx.line_to(x + 9, y - 6)
            ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(4); ctx.stroke()
        else:
            text(ctx, ["1", "2", "3", "B"][k], x, y + 1, 20, INK, font=BODY_FONT, bold=True)

EP_NUM = 7
EP_LOC = 'THE MUSEUM'
def scene_lineup(ctx, t):
    """First frame doubles as the thumbnail: episode, location and all four suspects, fully drawn from frame 0."""
    BOIL['f'] = int(t * 8)
    world(ctx, t, R_CAM[0])
    fo = clamp((t - (OFF - 0.3)) / 0.3)
    a = 1 - fo
    if a <= 0:
        return
    ctx.set_source_rgba(0.04, 0.06, 0.14, 0.6 * a); ctx.paint()
    # title banner
    ctx.save(); ctx.translate(0, -340 * fo)
    ctx.rectangle(0, 0, W, 360); ctx.set_source_rgb(*hx('#14213d')); ctx.fill()
    ctx.rectangle(0, 352, W, 10); ctx.set_source_rgb(*YEL); ctx.fill()
    text(ctx, "SPOT THE SUSPECTS", W / 2, 66, 40, YEL)
    rrect(ctx, W / 2 - 230, 104, 460, 64, 32); fill_stroke(ctx, RED, 5)
    text(ctx, "EPISODE %d: FINALE" % EP_NUM, W / 2, 137, 40, WHITE)
    sz = 96 if len(EP_LOC) <= 12 else (80 if len(EP_LOC) <= 15 else 64)
    text(ctx, EP_LOC, W / 2, 262, sz, YEL, outline=INK, olw=12)
    ctx.restore()
    ctx.save(); ctx.translate(0, 120 * fo)
    text(ctx, "CAN YOU FIND", W / 2, 520, 84, WHITE, outline=INK, olw=12, alpha=a)
    text(ctx, "THE SLY FAMILY?", W / 2, 615, 84, YEL, outline=INK, olw=12, alpha=a)
    for j, (name, kind, f) in enumerate(CREW4):
        cx = 150 + j * 260; cy = 1010 + 8 * math.sin(t * 3 + j)
        ctx.save(); ctx.translate(cx, cy); ctx.rotate((-0.04, 0.03, -0.03, 0.05)[j]); ctx.scale(1.08, 1.08)
        rrect(ctx, -115, -150, 230, 300, 16); fill_stroke(ctx, PAPER, 5)
        ctx.save(); rrect(ctx, -100, -136, 200, 200, 10); ctx.clip(); ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug_new(ctx, kind, f, 0, -36, 150, t); ctx.restore()
        rrect(ctx, -100, -136, 200, 200, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        text(ctx, name.replace('Little ', '').replace('Big ', '').upper(), 0, 100, 34, INK)
        if j == 3:
            rrect(ctx, -60, -178, 120, 40, 20); fill_stroke(ctx, RED, 3); text(ctx, "BONUS", 0, -158, 24, WHITE)
        ctx.restore()
    rrect(ctx, W / 2 - 330, 1240, 660, 70, 35); fill_stroke(ctx, RED, 5)
    text(ctx, "BEAT THE CLOCK!", W / 2, 1276, 44, WHITE)
    ctx.restore()

def scene_game(ctx, t):
    BOIL['f'] = int(t * 8)
    i = round_of(t)
    cam = game_cam(t)
    world(ctx, t, cam)
    searching = t < R_END[i]
    rem = R_END[i] - t if searching else 0.0
    if searching and rem <= 3:
        ph_ = (rem % 1.0); a = 0.5 * math.exp(-(1 - ph_) * 3.5)
        gg = cairo.RadialGradient(W / 2, 1150, 380, W / 2, 1150, 1100)
        gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
        ctx.rectangle(0, 330, W, H - 330); ctx.set_source(gg); ctx.fill()
    lt = t - R_START[i]
    if searching and lt < 1.4:
        b = back_out(lt / 0.3) * (1 - clamp((lt - 1.1) / 0.3))
        if b > 0:
            ctx.save(); ctx.translate(W / 2, 1100); ctx.scale(b, b)
            hh = 200 if i == 2 else 140
            rrect(ctx, -380, -70, 760, hh, 30); fill_stroke(ctx, YEL, 6)
            text(ctx, R_LABEL[i], 0, -20, 52, INK)
            text(ctx, R_FIND[i], 0, 38, 44, RED)
            if i == 2:
                text(ctx, "+ SPOT BANDIT TOO?", 0, 96, 40, INK)
            ctx.restore()
    found = 0.0
    if not searching:
        rt = t - R_END[i]
        cx, cy, z = clamp_cam(*cam)
        x, y, r = spot(i, t)
        sx, sy = 540 + (x - cx) * z, 1170 + (y - cy) * z
        rr = max(30, r * z * 1.5)
        d = ease_out((rt - 0.25) / 0.3)
        if d > 0:
            ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
            ctx.rectangle(0, 330, W, H - 330); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
            ctx.set_source_rgba(0, 0, 0, 0.6 * d); ctx.fill(); ctx.restore()
            ring = ease_out((rt - 0.3) / 0.4)
            ctx.arc(sx, sy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * ring)
            ctx.set_source_rgb(*WHITE); ctx.set_line_width(11); ctx.stroke_preserve()
            ctx.set_source_rgb(*RED); ctx.set_line_width(6); ctx.stroke()
            lab = back_out((rt - 0.45) / 0.3)
            if lab > 0:
                nm = CREW4[i][0].replace('Little ', '').replace('Big ', '').upper()
                ty_ = sy + rr + 48 if sy < 1500 else sy - rr - 48
                ctx.save(); ctx.translate(sx, ty_); ctx.scale(lab, lab)
                tw = len(nm) * 32 + 70
                rrect(ctx, -tw / 2, -36, tw, 72, 36); fill_stroke(ctx, YEL, 5)
                text(ctx, nm, 0, 0, 46, INK); ctx.restore()
        found = max(0.0, rt - 0.3)
        if rt < 0.5 and i < 3:
            k = back_out(rt / 0.25) * (1 - clamp((rt - 0.35) / 0.15))
            k = max(0.01, k)
            ctx.save(); ctx.translate(W / 2, 1150); ctx.rotate(-0.06); ctx.scale(1, k)
            ctx.rectangle(-W, -80, 2 * W, 160); ctx.set_source_rgb(*RED); ctx.fill()
            text(ctx, "TIME'S UP!", 0, 0, 120, WHITE, outline=INK, olw=12); ctx.restore()
    header_round(ctx, t, i, rem if searching else 0.0, found)
    if i == 3 and t > T_CHASE - 0.2:
        fl = clamp((t - (T_CHASE - 0.2)) / 0.2)
        ctx.set_source_rgba(1, 1, 1, fl); ctx.paint()

# ---------------- cinematic outro ----------------
import cine, cine13 as cine2
def scene_cine(ctx, t):
    if t < O_RUN:
        cine2.shot_pip_cu(ctx, t - O_PIP, t, PIPN)
    elif t < O_SLIP:
        crew = [(N_ZIG, 380, 0.0), (N_LOLA, 700, 0.18), (N_SID, 540, 0.36)]
        cine2.shot_run(ctx, t - O_RUN, t, crew, PIPN, BAN)
    elif t < O_SUN:
        cine2.shot_slip(ctx, t - O_SLIP, t, PIPN, N_SID, N_LOLA, N_ZIG, BAN)
    elif t < O_CAB:
        cine2.shot_caught(ctx, t - O_SUN, t, PIPN)
    else:
        cine2.shot_cell(ctx, t - O_CAB, t, N_SID, N_LOLA, N_ZIG, BAN, DUR)

def coaster_back(ctx, cx, cy, s):
    import ep5
    ep5.coaster_back(ctx, cx, cy, s)

# ---------------- s8: map + scoreboard ----------------
def scene_score(ctx, t):
    lt = t - T_SCORE
    BOIL['f'] = int(t * 8)
    ctx.set_source_rgb(*NAVY); ctx.paint()
    police_lights(ctx, t, 0.35)
    a = back_out((lt - 0.05) / 0.35)
    if a > 0:
        ctx.save(); ctx.translate(W / 2, 150); ctx.scale(a, a)
        text(ctx, "MAP PIECES 6 / 6", 0, 0, 80, YEL, outline=INK, olw=12); ctx.restore()
    for i in range(6):
        col, row = i % 3, i // 3
        cx, cy = 230 + col * 310, 400 + row * 240
        k = back_out((lt - 0.15 - i * 0.07) / 0.3)
        if k <= 0:
            continue
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        if i < 6:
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
        text(ctx, "6", -220, 80, 170, hx('#ff6b6b'), outline=INK, olw=8); text(ctx, "-", 0, 70, 110, WHITE)
        fl = clamp((lt - 1.25) / 0.25)
        sy_ = abs(math.cos(fl * math.pi)) if fl < 1 else 1.0
        ctx.save(); ctx.translate(220, 20); ctx.scale(1, max(0.02, sy_))
        text(ctx, "0" if fl < 0.5 else "1", 0, 60, 170, hx('#4cc9f0'), outline=INK, olw=8); ctx.restore()
        ctx.restore()
    st = clamp((lt - 1.7) / 0.18)
    if st > 0:
        sc = 1.0 + 1.6 * (1 - st)
        ctx.save(); ctx.translate(W / 2, 520); ctx.rotate(-0.16); ctx.scale(sc, sc)
        rrect(ctx, -390, -66, 780, 132, 16); ctx.set_source_rgba(1, 0.97, 0.9, 0.92 * st); ctx.fill()
        rrect(ctx, -390, -66, 780, 132, 16); ctx.set_source_rgba(0.85, 0.1, 0.12, 0.92 * st); ctx.set_line_width(12); ctx.stroke()
        text(ctx, "CASE CLOSED", 0, 4, 84, hx('#e63946'), alpha=st)
        ctx.restore()
    p = ease_out((lt - 0.8) / 0.5)
    if p > 0:
        person(ctx, 270, 1900 + (1 - p) * 500, 4.2, PIPN, t, sid=9000, act=('cheer' if lt > 2.2 else 'wave'))
    if lt > 2.2:
        speech(ctx, 700, 1420, 400, 1660, "Told you I'd catch them!", back_out((lt - 2.2) / 0.3))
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
        text(ctx, "DID YOU GET?", 0, 70, 116, WHITE, outline=INK, olw=16); ctx.restore()
    for i, (name, kind, f) in enumerate(CREW4):
        k = back_out((lt - 0.4 - i * 0.12) / 0.35)
        if k <= 0:
            continue
        cx = 225 + i * 210; cy = 900
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k)
        ctx.arc(0, 0, 92, 0, 6.3); fill_stroke(ctx, PAPER, 6)
        ctx.save(); ctx.arc(0, 0, 86, 0, 6.3); ctx.clip(); ctx.set_source_rgb(*hx('#e7d3a8')); ctx.paint()
        mug_new(ctx, kind, f, 0, 4, 130, t); ctx.restore(); ctx.restore()
        text(ctx, ["1", "2", "3", "B"][i], cx, cy + 128, 44, YEL, outline=INK, olw=6)
    b = ease_out((lt - 1.0) / 0.4)
    if b > 0:
        y = 1240 + (1 - b) * 60
        rrect(ctx, 80, y - 70, W - 160, 140, 70); ctx.set_source_rgba(*YEL, b); ctx.fill()
        text(ctx, "Comment your score out of 4!", W / 2, y, 54, INK, alpha=b)
    c = ease_out((lt - 1.5) / 0.4)
    if c > 0:
        y = 1440 + (1 - c) * 60
        rrect(ctx, 140, y - 56, W - 280, 112, 56); ctx.set_source_rgba(*RED, c); ctx.fill()
        text(ctx, "NEW SUSPECTS NEXT TIME!", W / 2, y, 44, WHITE, alpha=c)

SCENES = [('g_line', 0.0, OFF, scene_lineup)]
for _i in range(4):
    SCENES.append((f'g{_i}', R_START[_i], (R_START[_i + 1] if _i < 3 else T_CHASE), scene_game))
SCENES += [('c1', O_PIP, O_SUN, scene_cine), ('c2', O_SUN, O_CAB, scene_cine), ('c3', O_CAB, T_TEASE, scene_cine),
           ('s8', T_SCORE, T_END, scene_score), ('s9', T_END, T_TOTAL, scene_end)]
LAST = 's9'

VT = {'guard': THEFT + 1.0, 'pip1': O_PIP + 0.25, 'pipA': O_SLIP + 1.15,
      'nocatch': O_SUN + 1.5, 'tease8': T_SCORE + 0.1, 'pip4': T_SCORE + 2.3, 'end9': T_END + 0.15,
      'lolaJ': O_CAB + 1.0, 'sidJ': O_CAB + 5.35, 'zigJ': O_CAB + 9.45}
for _i in range(4):
    if R_NARR[_i]:
        VT[R_NARR[_i]] = R_START[_i] + 0.15
    VT[R_FOUND[_i]] = R_END[_i] + (0.4 if _i < 3 else 0.5)
SFX_T = {'woof': O_CAB + 4.6, 'meow': -10, 'map': -10, 'diamond': O_CAB + 8.55, 'ding': -10, 'clang': O_CAB + 0.45}
# compatibility names for the audio script
T_WANTED = R_START[0]; T_SEARCH = 0.0; NAME_T = []; T_REMEMBER = -10; COUNT_START = 0.0; REVEAL_T = list(R_END); T_COLD = 0.0

_r = VT['r1']
CAPS = [(_r, _r + 2.25, "The map led the Sly Family to the museum...", 1850),
        (_r + 2.25, _r + 3.6, "...and the Blue Moon Diamond!", 1850),
        (_r + 3.6, _r + 5.7, "Round 1: find Big Sid!", 1850),
        (VT['guard'], VT['guard'] + D['guard'] + 0.2, "GUARD: The diamond! It's gone!", 1850)]
for _i, (_k, _txt) in enumerate(zip(R_FOUND, ["There's Sid, frozen like a statue!", "Lola, posing with the paintings!",
                                            "Ziggy, hiding in a suit of armour!", "Did you spot Bandit? He pinched a dino bone!"])):
    CAPS.append((VT[_k], VT[_k] + D[_k] + 0.15, _txt, 1845))

def draw_caps(ctx, t):
    for t0, t1, s_, y in CAPS:
        if s_ and t0 - 0.05 <= t <= t1:
            a = min(1, (t - t0 + 0.05) / 0.12, (t1 - t) / 0.12)
            caption(ctx, s_, 470, max(0, a))

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    for name, a, b, fn in SCENES:
        if a <= t < b or (name == LAST and t >= b):
            fn(ctx, t)
            break
    if not (O_PIP <= t < T_TEASE):
        draw_caps(ctx, t)
    if O_PIP <= t < T_TEASE:
        cine.post(surf, t)
    return surf
