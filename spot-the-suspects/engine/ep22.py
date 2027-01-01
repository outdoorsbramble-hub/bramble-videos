"""E16 (1 Jan 2027): THE WAVE - a motion puzzle (wildcard). 22.5 s.
Frame 0: close-up of a fan in a teal home kit hugging the match ball under his shirt while the fans round him stand
and cheer; big top words "HE'S HIDING THE / MATCH BALL!". Hard cut under a white flash at 1.75 s to the whole stand.
Search 1.9-15.9 s (14 s): four Mexican waves sweep the stand (left->right, right->left, faster, faster); every fan
stands as a wave passes except him. Four wave pips tick off in the band; the bar has notches where waves start.
TIME'S UP, ring, zoom, he stands up and the ball drops out and bounces down the steps. Ending (3.4 s) "HOW MANY WAVES
DID YOU NEED? / COMMENT 1, 2, 3 OR 4", camera flies back to the frame-0 close-up (loop)."""
import math, json
import cairocffi as cairo
from ep4 import text, rrect, fill_stroke, back_out, ease_out, ease_io, clamp, INK, RED, YEL, WHITE
import stands as A
from overhead2 import BOIL
from base import hx
from ep21 import words, ring, glow, dim_except, track_col, appear, clamp_cam, lerp_cam, SCR_TOP, ANCH, W, H, FPS

D = json.load(open('dur.json'))

# ---------------- timeline ----------------
T_JUMP = 1.75
S0 = 1.9
SEARCH = 14.0
S1 = S0 + SEARCH                 # 15.9
WAVES = [(2.1, 2.9, 1), (5.6, 2.9, -1), (9.0, 2.3, 1), (12.2, 2.3, -1)]
A.WAVES[:] = WAVES
WT = [w[0] for w in WAVES]
T_RING = 16.4
Z_IN = (16.6, 17.3)
A.CFG['stand_t'] = 17.1
A.CFG['ball_in_scene'] = False
T_END = 19.1
Z_BACK = (21.9, 22.5)
T_TOTAL = 22.5

ZOOM = 1.1
CAM = (540, 360 + (ANCH - SCR_TOP) / ZOOM, ZOOM)
TX, TY = A.HIDE_AT
HOOK = (TX + 10, TY - 40, 3.2)
ZCAM = (TX + 40, TY + 10, 2.6)

VT = {'w_hook': 0.1, 'w_go': 1.95, 'w_2': WT[1] + 0.05, 'w_3': WT[2] + 0.05, 'w_4': WT[3] + 0.05,
      'w_real': T_RING + 0.05, 'w_end': T_END + 0.05}

def cam_at(t):
    if t < T_JUMP:
        return clamp_cam(*HOOK)
    if t < Z_IN[0]:
        return clamp_cam(*CAM)
    if t < Z_BACK[0]:
        return lerp_cam(CAM, ZCAM, ease_io(clamp((t - Z_IN[0]) / (Z_IN[1] - Z_IN[0]))))
    return lerp_cam(ZCAM, HOOK, ease_io(clamp((t - Z_BACK[0]) / (Z_BACK[1] - Z_BACK[0]))))

def to_screen(x, y, cam):
    cx, cy, z = cam
    return 540 + (x - cx) * z, ANCH + (y - cy) * z

def world(ctx, t, cam):
    cx, cy, z = cam
    A.CFG['hook'] = t < T_JUMP
    ctx.save(); ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.clip()
    ctx.translate(540, ANCH); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene_stands(ctx, t)
    ctx.restore()

NIGHT1, NIGHT2, GOLD, GREEN = hx('#07142b'), hx('#0b4a52'), hx('#ffd23f'), hx('#2bd576')
TEALB = hx('#35e0d2')

def wave_n(t):
    n = 1
    for i, w in enumerate(WT):
        if t >= w - 0.05: n = i + 1
    return n

def band(ctx, t):
    g = cairo.LinearGradient(0, 0, W, SCR_TOP)
    g.add_color_stop_rgb(0, *NIGHT1); g.add_color_stop_rgb(1, *NIGHT2)
    ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(g); ctx.fill()
    # floodlight beams in the band
    for q in range(5):
        x = 110 + q * 215
        gg = cairo.RadialGradient(x, -30, 5, x, -30, 260)
        gg.add_color_stop_rgba(0, 1, 1, 0.85, 0.16 + 0.04 * math.sin(t * 3 + q)); gg.add_color_stop_rgba(1, 1, 1, 0.85, 0)
        ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(gg); ctx.fill()
    ctx.rectangle(0, SCR_TOP - 6, W, 6); ctx.set_source_rgb(*GOLD); ctx.fill()
    gg = cairo.LinearGradient(0, SCR_TOP, 0, SCR_TOP + 24)
    gg.add_color_stop_rgba(0, *GOLD, 0.35); gg.add_color_stop_rgba(1, *GOLD, 0)
    ctx.rectangle(0, SCR_TOP, W, 24); ctx.set_source(gg); ctx.fill()
    for tc in WT[1:]:
        if 0 <= t - tc < 0.35:
            ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source_rgba(1, 1, 1, 0.5 * (1 - (t - tc) / 0.35)); ctx.fill()

def wave_icon(ctx, x, y, s, state, t):
    """state 0 = to come, 1 = now, 2 = done."""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.arc(0, 0, 26, 0, 6.3)
    col = TEALB if state == 1 else (hx('#3d5a80') if state == 0 else hx('#1b3b4f'))
    fill_stroke(ctx, col, 3.5)
    # three little people, arms up, in a wave
    for k in range(3):
        px = -13 + k * 13
        lift = (math.sin(t * 9 - k * 1.2) * 0.5 + 0.5) * 5 if state == 1 else (2 if state == 2 else 0)
        ctx.arc(px, -6 - lift, 3.6, 0, 6.3); ctx.set_source_rgb(*(INK if state else hx('#8fa3bf'))); ctx.fill()
        ctx.move_to(px, -2 - lift); ctx.line_to(px, 10 - lift * 0.3)
        ctx.move_to(px - 5, -11 - lift); ctx.line_to(px, -1 - lift); ctx.line_to(px + 5, -11 - lift)
        ctx.set_line_width(2.6); ctx.stroke()
    if state == 2:
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.arc(0, 0, 24, 0, 6.3); ctx.fill()
    ctx.restore()

def tracker(ctx, rem):
    p = clamp(rem / SEARCH)
    x0, y0, w, h = 40, 196, 860, 34
    rrect(ctx, x0, y0, w, h, 17); ctx.set_source_rgba(1, 1, 1, 0.14); ctx.fill()
    if p > 0:
        rrect(ctx, x0 + 5, y0 + 5, max(24, (w - 10) * p), h - 10, 12); ctx.set_source_rgb(*track_col(p)); ctx.fill()
    for tc in WT[1:]:
        xn = x0 + 5 + (w - 10) * (S1 - tc) / SEARCH
        ctx.rectangle(xn - 2.5, y0 - 4, 5, h + 8); ctx.set_source_rgb(*WHITE); ctx.fill()
    urgent = 0 < rem <= 3
    val = min(int(SEARCH), max(0, math.ceil(rem - 1e-6)))
    sc = 1 + (0.25 * math.exp(-((SEARCH - rem) % 1.0) * 6) if urgent else 0)
    ctx.save(); ctx.translate(985, 208); ctx.scale(sc, sc)
    words(ctx, f"{val}", 0, 0, 80, RED if (urgent or rem <= 0) else WHITE); ctx.restore()

BIG = ["FIND HIM!", "WAVE TWO!", "FASTER!", "LAST WAVE!"]
BIGC = [GOLD, TEALB, GOLD, RED]

def header(ctx, t):
    band(ctx, t)
    if t < S0 - 0.05:
        words(ctx, "HE'S HIDING THE", W / 2, 70, 100, WHITE)
        sh = 4 * math.sin(t * 40) * math.exp(-t * 3)
        words(ctx, "MATCH BALL!", W / 2 + sh, 180, 140, GOLD)
        return
    if t < S1:
        n = wave_n(t); t0 = max(S0, WT[n - 1] - 0.05)
        words(ctx, "HE NEVER STANDS FOR THE WAVE", 40, 46, 50, TEALB, anchor='l', maxw=700)
        k = back_out(clamp((t - t0) / 0.28))
        ctx.save(); ctx.translate(40, 128); ctx.scale(max(0.01, k), max(0.01, k))
        words(ctx, BIG[n - 1], 0, 0, 104, BIGC[n - 1], anchor='l', maxw=600); ctx.restore()
        for i in range(4):
            st = 2 if i < n - 1 else (1 if i == n - 1 else 0)
            kk = back_out(clamp((t - WT[i] + 0.05) / 0.3)) if i == n - 1 else 1.0
            wave_icon(ctx, 700 + i * 92, 122, (1.0 + 0.25 * (1 - kk)) if st == 1 else 0.82, st, t)
        tracker(ctx, S1 - t)
        return
    if t < T_RING:
        k = back_out((t - S1) / 0.22)
        ctx.save(); ctx.translate(540, 125); ctx.scale(max(0.01, k), max(0.01, k))
        words(ctx, "TIME'S UP!", 0, 0, 150, RED); ctx.restore()
    elif t < T_END:
        a1 = appear(t, VT['w_real'] - 0.05); a2 = appear(t, A.CFG['stand_t'] + 0.3)
        if a1 > 0: words(ctx, "THERE HE IS!", 540, 74, 96, WHITE, a=a1, maxw=960)
        if a2 > 0:
            ctx.save(); ctx.translate(540, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "AND THERE'S THE BALL!", 0, 0, 104, GOLD, a=a2, maxw=980); ctx.restore()
    else:
        a1 = appear(t, VT['w_end'] - 0.05); a2 = appear(t, VT['w_end'] + 1.3)
        if a1 > 0: words(ctx, "HOW MANY WAVES DID YOU NEED?", 540, 74, 82, WHITE, a=a1, maxw=1000)
        if a2 > 0:
            ctx.save(); ctx.translate(540, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "COMMENT 1, 2, 3 OR 4", 0, 0, 110, GOLD, a=a2, maxw=980); ctx.restore()

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    BOIL['f'] = int(t * 8)
    cam = cam_at(t)
    world(ctx, t, cam)
    if t < T_JUMP:
        sx, sy = to_screen(TX, TY - 30, cam)
        glow(ctx, sx, sy, 150, 0.45 + 0.15 * math.sin(t * 9))
    elif S0 <= t < S1:
        # a soft floodlight sweep that rides with each wave, so the eye follows it on a small phone screen
        for (t0, dur, d) in WAVES:
            q = (t - t0) / dur
            if -0.1 < q < 1.25:
                xf = q * 1200 - 60 - 0.25 / dur * 1200
                xw = xf if d > 0 else 1080 - xf
                sx = 540 + (xw - 540) * cam[2]
                a = 0.18 * min(1, (q + 0.1) / 0.15, (1.25 - q) / 0.15)
                gg = cairo.LinearGradient(sx - 190, 0, sx + 190, 0)
                gg.add_color_stop_rgba(0, 1, 1, 0.85, 0); gg.add_color_stop_rgba(0.5, 1, 1, 0.85, a); gg.add_color_stop_rgba(1, 1, 1, 0.85, 0)
                ctx.rectangle(sx - 190, SCR_TOP, 380, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
        rem = S1 - t
        if rem <= 3:
            ph_ = rem % 1.0; a = 0.5 * math.exp(-(1 - ph_) * 3.5)
            gg = cairo.RadialGradient(W / 2, 1100, 380, W / 2, 1100, 1100)
            gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
    elif t >= S1:
        up_ = 8 if t >= A.CFG['stand_t'] else 0
        x, y = to_screen(TX, TY - 38 - up_, cam)
        rr = max(56, 46 * cam[2] * 1.2)
        fade = 1 - clamp((t - Z_BACK[0]) / 0.35)
        d = ease_out((t - T_RING) / 0.3) * fade
        if d > 0:
            dim_except(ctx, x, y, rr, 0.55 * d)
        if t >= T_RING and fade > 0:
            glow(ctx, x, y, rr, d * 0.8)
            ring(ctx, x, y, rr, ease_out((t - T_RING) / 0.4), RED)
        b = A.ball_at(t)
        if b and fade > 0:      # a little gold trail behind the bouncing ball
            bx, by = to_screen(b[0], b[1], cam)
            gg = cairo.RadialGradient(bx, by, 4, bx, by, 60)
            gg.add_color_stop_rgba(0, *GOLD, 0.5 * fade); gg.add_color_stop_rgba(1, *GOLD, 0)
            ctx.arc(bx, by, 60, 0, 6.3); ctx.set_source(gg); ctx.fill()
            A.football(ctx, bx, by, 7.5 * cam[2], b[2])
        rt = t - S1
        if rt < 0.5:
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source_rgba(0.85, 0.05, 0.1, 0.35 * (1 - rt / 0.5)); ctx.fill()
    fa = 0.0
    if 1.6 <= t < T_JUMP: fa = (t - 1.6) / (T_JUMP - 1.6)
    elif T_JUMP <= t < 2.0: fa = 1 - (t - T_JUMP) / (2.0 - T_JUMP)
    if fa > 0:
        ctx.rectangle(0, 0, W, H); ctx.set_source_rgba(1, 1, 1, min(1, fa) * 0.95); ctx.fill()
    header(ctx, t)
    return surf

SEGS = [('a', 0.0, 11.3), ('b', 11.3, T_TOTAL)]
