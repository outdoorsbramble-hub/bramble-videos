"""E17 (2 Jan 2027): "He Joined the Tour Group. Can You Keep Your Eyes on Him?" - a TRACKING puzzle (shell game with people).
Frame 0: close-up of a pickpocket in the tour's yellow cap and shirt tucking a purple wallet away, the victim behind him
patting her empty bag; words "HE STOLE HER WALLET / AND JOINED THE TOUR". 1.2-1.85 s zoom out (no scene jump: he is
ringed the whole way so you can lock on). 2.9-16.2 s the 8 identical members shuffle (slow, a red tour runs through the
middle, then FASTER), a dot tracker counts down. Freeze for a group photo, numbers 1-8 pop over the heads,
"WHICH ONE IS HE?" 3-2-1. Answer: his path replays as a glowing trail, ring, he waves the wallet. Ending 3.9 s:
"WHICH NUMBER DID YOU PICK? COMMENT IT", then back to the frame-0 close-up."""
import math, json
import cairocffi as cairo
from ep4 import text, rrect, fill_stroke, back_out, ease_out, ease_io, clamp, INK, RED, YEL, WHITE
import square as A
from overhead2 import BOIL
from base import hx

W, H, FPS = 1080, 1920, 30
WF = "Anton"

# ---------------- timeline ----------------
Z_HOOK = (1.2, 1.85)
S0, S1 = A.S0, A.S1                # 2.9, 16.2
SEARCH = S1 - S0
T_RED = A.RED['t0']                # 6.7 the red tour runs through
T_FAST = S0 + 8.2                  # 11.1
T_NUM = S1 + 0.05                  # numbers pop
T_ANS = S1 + 2.8                   # 19.0 answer
T_TRAIL = (T_ANS, T_ANS + 0.9)
T_RING = T_ANS + 0.3
Z_IN = (T_ANS + 0.95, T_ANS + 1.55)
T_END = T_ANS + 1.9
T_TOTAL = round(T_ANS + 3.9, 2)    # 22.9
Z_BACK = (T_TOTAL - 0.8, T_TOTAL)
A.CFG['reveal'] = T_ANS + 0.5
A.CFG['photo'] = S1 - 0.2

SCR_TOP = 250
ANCH = (SCR_TOP + H) / 2.0
CAM = (540, 1100, 1.45)            # world x 168..912, y 524..1676
TH0 = A.thief_pos(0.0)
HOOK = (TH0[0] - 15, TH0[1] - 48, 3.3)
THF = A.thief_pos(S1)
ZCAM = (THF[0], THF[1] - 40, 2.3)
HOOK_END = (THF[0] - 15, THF[1] - 48, 3.3)      # the last frame frames him like frame 0 does (loop)

VT = {'t_hook': 0.1, 't_go': 2.35, 't_red': T_RED + 0.05, 't_fast': T_FAST + 0.05, 't_which': S1 + 0.1,
      't_real': T_RING, 't_end': T_END + 0.1}

def clamp_cam(cx, cy, z):
    hw = 540 / z; up = (ANCH - SCR_TOP) / z; dn = (H - ANCH) / z
    return min(max(cx, hw), 1080 - hw), min(max(cy, up), 1920 - dn), z

def lerp_cam(a, b, k):
    a = clamp_cam(*a); b = clamp_cam(*b)
    if k <= 0: return a
    if k >= 1: return b
    z = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * k)
    w = (1 / a[2] - 1 / z) / (1 / a[2] - 1 / b[2]) if b[2] != a[2] else k
    return a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, z

def cam_at(t):
    if t < Z_HOOK[1]:
        return lerp_cam(HOOK, CAM, ease_io(clamp((t - Z_HOOK[0]) / (Z_HOOK[1] - Z_HOOK[0]))))
    if t < Z_IN[0]:
        return clamp_cam(*CAM)
    if t < Z_BACK[0]:
        return lerp_cam(CAM, ZCAM, ease_io(clamp((t - Z_IN[0]) / (Z_IN[1] - Z_IN[0]))))
    return lerp_cam(ZCAM, HOOK_END, ease_io(clamp((t - Z_BACK[0]) / (Z_BACK[1] - Z_BACK[0]))))

def to_screen(x, y, cam):
    cx, cy, z = cam
    return 540 + (x - cx) * z, ANCH + (y - cy) * z

def world(ctx, t, cam):
    cx, cy, z = cam
    ctx.save(); ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.clip()
    ctx.translate(540, ANCH); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene_square(ctx, t)
    ctx.restore()

PLUM1, PLUM2, GOLD, GREEN, PINK = hx('#240b33'), hx('#4a1763'), hx('#ffd60a'), hx('#2bd576'), hx('#ff70a6')

def words(ctx, s_, x, y, size, col, a=1.0, anchor='c', maxw=1000):
    ctx.select_font_face(WF); ctx.set_font_size(size)
    tw = ctx.text_extents(s_)[2]
    if tw > maxw:
        size *= maxw / tw
    text(ctx, s_, x, y, size, col, font=WF, outline=INK, olw=max(6, size * 0.09), anchor=anchor, alpha=a)

def band(ctx, t):
    g = cairo.LinearGradient(0, 0, 0, SCR_TOP)
    g.add_color_stop_rgb(0, *PLUM1); g.add_color_stop_rgb(1, *PLUM2)
    ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, SCR_TOP - 6, W, 6); ctx.set_source_rgb(*GOLD); ctx.fill()

def appear(t, t0, d=0.18):
    return clamp((t - t0) / d)

def dots(ctx, rem):
    """13 dots, one per second, going out green -> gold -> red."""
    n = int(round(SEARCH))
    lit = rem / SEARCH * n
    for i in range(n):
        x = 90 + i * (900 / (n - 1)); y = 200
        on = clamp(lit - i)
        p = i / n
        col = GREEN if p > 0.5 else (GOLD if p > 0.25 else RED)
        col = RED if rem <= 3 else col
        ctx.arc(x, y, 17, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.13); ctx.fill()
        if on > 0:
            ctx.arc(x, y, 17 * (0.55 + 0.45 * on), 0, 6.3); ctx.set_source_rgb(*col); ctx.fill()
            ctx.arc(x, y, 17 * (0.55 + 0.45 * on), 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()

def pulse_word(ctx, s_, x, y, size, col, t0, t):
    k = back_out(clamp((t - t0) / 0.25))
    ctx.save(); ctx.translate(x, y); ctx.scale(max(0.01, k), max(0.01, k))
    words(ctx, s_, 0, 0, size, col, maxw=980); ctx.restore()

def header(ctx, t):
    band(ctx, t)
    if t < Z_HOOK[1]:
        words(ctx, "HE STOLE HER WALLET", W / 2, 72, 92, WHITE)
        sh = 4 * math.sin(t * 40) * math.exp(-t * 3)
        words(ctx, "AND JOINED THE TOUR", W / 2 + sh, 182, 112, GOLD)
        return
    if t < S0:
        words(ctx, "KEEP YOUR EYES", W / 2, 72, 96, WHITE)
        pulse_word(ctx, "ON HIM!", W / 2, 182, 124, GOLD, Z_HOOK[1] - 0.1, t)
        return
    if t < S1:
        if T_RED <= t < T_RED + 1.6:
            pulse_word(ctx, "ANOTHER TOUR!", W / 2, 92, 128, RED, T_RED, t)
        elif T_FAST <= t < T_FAST + 1.6:
            pulse_word(ctx, "FASTER!", W / 2, 92, 140, RED, T_FAST, t)
        else:
            words(ctx, "DON'T LOSE HIM", W / 2, 92, 122, WHITE)
        dots(ctx, S1 - t)
        return
    if t < T_ANS:
        words(ctx, "WHICH ONE IS HE?", 470, 125, 118, GOLD, maxw=800)
        rem = T_ANS - t
        val = max(1, math.ceil(rem / (T_ANS - S1) * 3 - 1e-6))
        sc = 1 + 0.3 * math.exp(-((T_ANS - S1) / 3 - ((rem) % ((T_ANS - S1) / 3))) * 6)
        ctx.save(); ctx.translate(985, 128); ctx.scale(sc, sc)
        words(ctx, f"{val}", 0, 0, 150, RED); ctx.restore()
        return
    if t < T_END:
        pulse_word(ctx, "NUMBER 6!", W / 2, 88, 140, GOLD, T_RING, t)
        a2 = appear(t, T_RING + 0.6)
        if a2 > 0: words(ctx, "WALLET AND ALL", W / 2, 200, 84, WHITE, a=a2)
        return
    a1 = appear(t, T_END); a2 = appear(t, T_END + 0.8)
    if a1 > 0: words(ctx, "WHICH NUMBER DID YOU PICK?", W / 2, 74, 86, WHITE, a=a1, maxw=1000)
    if a2 > 0:
        ctx.save(); ctx.translate(W / 2, 184); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
        words(ctx, "COMMENT IT!", 0, 0, 120, GOLD, a=a2); ctx.restore()

def ring(ctx, sx, sy, rr, k, col, lw=7):
    ctx.arc(sx, sy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * k)
    ctx.set_source_rgb(*WHITE); ctx.set_line_width(lw + 5); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(lw); ctx.stroke()

def glow(ctx, sx, sy, rr, a):
    ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.arc(sx, sy, rr * 2.0, 0, 6.3); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
    g = cairo.RadialGradient(sx, sy, rr, sx, sy, rr * 2.0)
    g.add_color_stop_rgba(0, *GOLD, 0.7 * a); g.add_color_stop_rgba(1, *GOLD, 0)
    ctx.set_source(g); ctx.fill(); ctx.restore()

def dim_except(ctx, sx, sy, rr, a):
    ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
    ctx.set_source_rgba(0, 0, 0, a); ctx.fill(); ctx.restore()

def arrow(ctx, sx, sy, t, a=1.0):
    b = 10 * math.sin(t * 9)
    y = sy - 30 + b
    ctx.move_to(sx, y); ctx.line_to(sx - 30, y - 40); ctx.line_to(sx - 12, y - 40); ctx.line_to(sx - 12, y - 80)
    ctx.line_to(sx + 12, y - 80); ctx.line_to(sx + 12, y - 40); ctx.line_to(sx + 30, y - 40); ctx.close_path()
    ctx.set_source_rgba(*RED, a); ctx.fill_preserve(); ctx.set_source_rgba(1, 1, 1, a); ctx.set_line_width(5); ctx.stroke()

# his whole path, for the replay trail
PATH = [A.thief_pos(1.9 + i * (S1 - 1.9) / 240) for i in range(241)]
ORDER = sorted(range(8), key=lambda i: A.member_pos(i, S1)[0])      # numbers 1-8 left to right
NUM = {m: k + 1 for k, m in enumerate(ORDER)}
assert NUM[0] == 6, NUM

def trail(ctx, t, cam, a=1.0):
    k = clamp((t - T_TRAIL[0]) / (T_TRAIL[1] - T_TRAIL[0]))
    if k <= 0: return
    n = max(2, int(len(PATH) * ease_io(k)))
    pts = [to_screen(x, y - 8, cam) for (x, y) in PATH[:n]]
    for lw, col, al in ((14, INK, 0.5), (7, GOLD, 0.95)):
        ctx.move_to(*pts[0])
        for p in pts[1:]: ctx.line_to(*p)
        ctx.set_source_rgba(*col, al * a); ctx.set_line_width(lw); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke()
    x, y = pts[-1]
    ctx.arc(x, y, 14, 0, 6.3); ctx.set_source_rgba(*WHITE, a); ctx.fill()
    x0, y0 = pts[0]
    ctx.arc(x0, y0, 12, 0, 6.3); ctx.set_source_rgba(*PINK, a); ctx.fill_preserve(); ctx.set_source_rgba(*INK, a); ctx.set_line_width(3); ctx.stroke()

def numbers(ctx, t, cam, fade=1.0):
    for m in range(8):
        k = NUM[m]
        a = back_out(clamp((t - (T_NUM + 0.07 * (k - 1))) / 0.25))
        if a <= 0: continue
        x, y = A.member_pos(m, t)
        sx, sy = to_screen(x, y - 88, cam)
        dimmed = t >= T_RING and m != 0
        if m == 0 and t >= T_RING + 0.35:
            a *= 1 - clamp((t - T_RING - 0.35) / 0.2)      # his number fades so the wallet shows
            if a <= 0.01: continue
        r = 30 * a * (cam[2] / 1.45) ** 0.5
        if dimmed: r *= 0.85
        ctx.arc(sx, sy, r, 0, 6.3)
        ctx.set_source_rgba(*(hx('#5a5a66') if dimmed else (GOLD if (m == 0 and t >= T_RING) else WHITE)), fade); ctx.fill_preserve()
        ctx.set_source_rgba(*INK, fade); ctx.set_line_width(4); ctx.stroke()
        words(ctx, str(k), sx, sy + 2, 44 * a * (cam[2] / 1.45) ** 0.5, INK if not dimmed else hx('#cfcfd6'), a=fade)

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    BOIL['f'] = int(t * 8)
    cam = cam_at(t)
    world(ctx, t, cam)
    tx, ty = A.thief_pos(t)
    sx, sy = to_screen(tx, ty - 32, cam)
    if t < Z_HOOK[0] + 0.15:
        glow(ctx, sx, sy, 48 * cam[2], 0.55 + 0.2 * math.sin(t * 9))
        vx, vy = to_screen(795, 900, cam)
        words(ctx, "MY WALLET!", vx + 30, vy - 215, 64, PINK)
    elif t < S0:
        a = 1 - clamp((t - (S0 - 0.25)) / 0.25)
        ring(ctx, sx, sy, 34 * cam[2] / 1.45 * 1.45, ease_out(clamp((t - Z_HOOK[0]) / 0.4)), RED)
        arrow(ctx, sx, sy - 40, t, a)
    elif t < S1:
        rem = S1 - t
        if rem <= 3:
            ph_ = rem % 1.0; a = 0.45 * math.exp(-(1 - ph_) * 3.5)
            gg = cairo.RadialGradient(W / 2, 1100, 420, W / 2, 1100, 1100)
            gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
    else:
        fade = 1 - clamp((t - Z_BACK[0]) / 0.35)
        if t < T_ANS:
            # freeze flash for the photo
            ft = t - S1
            if ft < 0.3:
                ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source_rgba(1, 1, 1, 0.8 * (1 - ft / 0.3)); ctx.fill()
        else:
            rr = 36 * cam[2]
            d = ease_out((t - T_RING) / 0.3) * fade
            if d > 0:
                dim_except(ctx, sx, sy, rr, 0.5 * d)
            trail(ctx, t, cam, fade)
            if t >= T_RING and fade > 0:
                glow(ctx, sx, sy, rr, d)
                ring(ctx, sx, sy, rr, ease_out((t - T_RING) / 0.4), RED)
        numbers(ctx, t, cam, fade)
    header(ctx, t)
    return surf

SEGS = [('a', 0.0, 11.4), ('b', 11.4, T_TOTAL)]
