"""E15 (31 Dec 2026): "He stole the star off the tree" - clues drop DURING the search.
24.3 s. Frame 0: close-up of the rink's Christmas tree with the thief seen from behind, holding its gold star over his
head; big top words "HE STOLE THE STAR / OFF THE TREE!". 1.45-2.0 s whip zoom-out with a white flash (scene clock jumps,
he is now on the ice). Search 1.9-16.9 s (15 s): CLUE 1 red bobble hat, CLUE 2 (7.4 s) green scarf, CLUE 3 (12.4 s)
on skates. A wanted silhouette in the band fills in with each clue. TIME'S UP, spotlight ring, he holds the star up,
zoom in, ending "WHICH CLUE DID YOU NEED? / COMMENT 1, 2 OR 3", then the camera returns to the tree close-up (loop)."""
import math, json
import cairocffi as cairo
from ep4 import text, rrect, fill_stroke, back_out, ease_out, ease_io, clamp, INK, RED, YEL, WHITE
import rink2 as A
from overhead2 import BOIL
from rig import person
from base import hx

W, H, FPS = 1080, 1920, 30
D = json.load(open('dur.json'))
WF = "Anton"

# ---------------- timeline ----------------
T_JUMP = 1.75                    # scene clock jumps under the flash
Z_HOOK = (1.45, 2.0)             # whip zoom-out
S0 = 1.9                         # search starts (timer)
SEARCH = 15.0
C2 = S0 + 5.5                    # 7.4  clue 2
C3 = S0 + 10.5                   # 12.4 clue 3
S1 = S0 + SEARCH                 # 16.9 TIME'S UP
T_RING = 17.45
Z_IN = (17.8, 18.6)
T_END = 20.3
Z_BACK = (23.45, 24.3)           # back to the frame-0 close-up
T_TOTAL = 24.3

SCR_TOP = 250
ANCH = (SCR_TOP + H) / 2.0
ZOOM = 1.1
CAM = (540, 360 + (ANCH - SCR_TOP) / ZOOM, ZOOM)          # world y 360 .. 1878
HOOK = (205, 1590, 3.2)
ZCAM = (A.HIDE_AT[0], A.HIDE_AT[1] - 40, 2.7)

VT = {'hook': 0.1, 'c1': 2.05, 'c2': C2 + 0.05, 'c3': C3 + 0.05, 'real': T_RING + 0.05, 'end': T_END + 0.05}

def scene_t(t):
    return t + 2.0 if t < T_JUMP else t + 6.0
A.STAR_SHOW = scene_t(T_RING - 0.05)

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
    return lerp_cam(ZCAM, HOOK, ease_io(clamp((t - Z_BACK[0]) / (Z_BACK[1] - Z_BACK[0]))))

def to_screen(x, y, cam):
    cx, cy, z = cam
    return 540 + (x - cx) * z, ANCH + (y - cy) * z

def world(ctx, t, cam):
    cx, cy, z = cam
    ctx.save(); ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.clip()
    ctx.translate(540, ANCH); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene_rink(ctx, scene_t(t))
    ctx.restore()

NAVY1, NAVY2, GOLD, GREEN = hx('#120a2e'), hx('#2b1a63'), hx('#ffc93c'), hx('#2bd576')
ICE = hx('#7ae7ff')
SIL = dict(A.THIEF, skin=hx('#3a3550'), hair=hx('#3a3550'), shirt=hx('#3a3550'), pants=hx('#3a3550'), scarf=None)

def words(ctx, s_, x, y, size, col, a=1.0, anchor='c', maxw=1000):
    ctx.select_font_face(WF); ctx.set_font_size(size)
    tw = ctx.text_extents(s_)[2]
    if tw > maxw:
        size *= maxw / tw
    text(ctx, s_, x, y, size, col, font=WF, outline=INK, olw=max(6, size * 0.09), anchor=anchor, alpha=a)

def clue_n(t):
    return 1 if t < C2 else 2 if t < C3 else 3

def band(ctx, t):
    g = cairo.LinearGradient(0, 0, W, SCR_TOP)
    g.add_color_stop_rgb(0, *NAVY1); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(g); ctx.fill()
    # a few frosty sparkles in the band
    for q in range(14):
        x = (q * 173 + 40) % W; y = 20 + (q * 61) % (SCR_TOP - 40)
        a = 0.25 + 0.25 * math.sin(t * 2.3 + q * 1.7)
        ctx.arc(x, y, 2.2, 0, 6.3); ctx.set_source_rgba(1, 1, 1, a); ctx.fill()
    ctx.rectangle(0, SCR_TOP - 5, W, 5); ctx.set_source_rgb(*ICE); ctx.fill()
    gg = cairo.LinearGradient(0, SCR_TOP, 0, SCR_TOP + 26)
    gg.add_color_stop_rgba(0, *ICE, 0.4); gg.add_color_stop_rgba(1, *ICE, 0)
    ctx.rectangle(0, SCR_TOP, W, 26); ctx.set_source(gg); ctx.fill()
    # a white flash on the band as each clue lands
    for tc in (C2, C3):
        if 0 <= t - tc < 0.35:
            ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source_rgba(1, 1, 1, 0.55 * (1 - (t - tc) / 0.35)); ctx.fill()

def skate_icon(ctx, x, y, s):
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    ctx.arc(0, 0, 34, 0, 6.3); fill_stroke(ctx, ICE, 4)
    ctx.move_to(-14, -18); ctx.line_to(-2, -18); ctx.line_to(0, -2); ctx.line_to(16, 2); ctx.line_to(17, 8); ctx.line_to(-14, 8); ctx.close_path()
    ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
    ctx.move_to(-17, 16); ctx.line_to(18, 16); ctx.curve_to(23, 16, 23, 11, 20, 10)
    ctx.set_source_rgb(*INK); ctx.set_line_width(3.5); ctx.stroke()
    for q in (-8, 8):
        ctx.move_to(q, 8); ctx.line_to(q, 16)
    ctx.set_line_width(2.5); ctx.stroke()
    ctx.restore()

def portrait(ctx, t, found=0.0, full=False):
    """The wanted silhouette: only what the clues have told us is in colour."""
    cx, cy, r = 122, 125, 98
    ctx.arc(cx, cy, r, 0, 6.3); fill_stroke(ctx, ICE, 6)
    ctx.save(); ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.clip(); ctx.set_source_rgb(*hx('#d9e7f2')); ctx.paint()
    n = 3 if full else clue_n(t)
    f = dict(A.THIEF) if full else dict(SIL, scarf=(A.GSCARF if n >= 2 else None))
    if not full:
        f.update(mood=None)
    u = 150 / 40.0
    person(ctx, cx, cy - 15 + 57 * u, u, f, t, sid=777, view='front')
    if not full:
        ctx.select_font_face(WF); ctx.set_font_size(64)
        text(ctx, "?", cx, cy + 4, 70, WHITE, font=WF, outline=INK, olw=6, anchor='c', alpha=0.85)
    ctx.restore()
    ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    if n >= 3:
        k = 1.0 if full else back_out(clamp((t - C3) / 0.3))
        skate_icon(ctx, 196, 196, max(0.01, k))
    if found > 0:
        a = back_out(found)
        ctx.save(); ctx.translate(48, 196); ctx.scale(a, a)
        ctx.arc(0, 0, 32, 0, 6.3); fill_stroke(ctx, hx('#2a9d8f'), 4)
        ctx.move_to(-14, 0); ctx.line_to(-3, 12); ctx.line_to(15, -11); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(7); ctx.stroke()
        ctx.restore()

def track_col(p):
    """p = fraction of time left: green -> gold -> red."""
    def mix(a, b, k): return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))
    if p > 0.5: return mix(GOLD, GREEN, (p - 0.5) / 0.5)
    if p > 0.25: return mix(RED, GOLD, (p - 0.25) / 0.25)
    return RED

def tracker(ctx, rem):
    """A bar in three parts (one per clue) that empties right to left, and the seconds left."""
    p = clamp(rem / SEARCH)
    x0, y0, w, h = 250, 192, 800, 36
    rrect(ctx, x0, y0, w, h, 18); ctx.set_source_rgba(1, 1, 1, 0.14); ctx.fill()
    if p > 0:
        rrect(ctx, x0 + 5, y0 + 5, max(26, (w - 10) * p), h - 10, 13); ctx.set_source_rgb(*track_col(p)); ctx.fill()
    for tc in (C2, C3):           # notches where the next clues land
        xn = x0 + 5 + (w - 10) * (S1 - tc) / SEARCH
        ctx.rectangle(xn - 2.5, y0 - 4, 5, h + 8); ctx.set_source_rgb(*WHITE); ctx.fill()
    urgent = 0 < rem <= 3
    val = min(int(SEARCH), max(0, math.ceil(rem - 1e-6)))
    sc = 1 + (0.25 * math.exp(-((SEARCH - rem) % 1.0) * 6) if urgent else 0)
    ctx.save(); ctx.translate(1000, 58); ctx.scale(sc, sc)
    words(ctx, f"{val}", 0, 0, 84, RED if (urgent or rem <= 0) else WHITE); ctx.restore()

def appear(t, t0, d=0.18):
    return clamp((t - t0) / d)

CLUES = [("CLUE 1 OF 3", "RED BOBBLE HAT", RED), ("CLUE 2 OF 3", "+ GREEN SCARF", GREEN), ("CLUE 3 OF 3", "+ HE'S ON SKATES", ICE)]

def header(ctx, t):
    band(ctx, t)
    if t < S0 - 0.05:
        # hook: complete on frame 0
        words(ctx, "HE STOLE THE STAR", W / 2, 70, 96, WHITE)
        sh = 4 * math.sin(t * 40) * math.exp(-t * 3)
        words(ctx, "OFF THE TREE!", W / 2 + sh, 178, 132, GOLD)
        return
    if t < S1:
        n = clue_n(t); t0 = (S0, C2, C3)[n - 1]
        portrait(ctx, t)
        small, big, col = CLUES[n - 1]
        words(ctx, small, 250, 52, 56, ICE, anchor='l', maxw=560)
        k = back_out(clamp((t - t0) / 0.28))
        ctx.save(); ctx.translate(250, 128); ctx.scale(max(0.01, k), max(0.01, k))
        words(ctx, big, 0, 0, 98, col, anchor='l', maxw=800); ctx.restore()
        tracker(ctx, S1 - t)
        return
    found = clamp((t - T_RING - 0.3) / 0.3)
    portrait(ctx, t, found, full=t >= T_RING)
    if t < T_RING:
        k = back_out((t - S1) / 0.22)
        ctx.save(); ctx.translate(640, 125); ctx.scale(max(0.01, k), max(0.01, k))
        words(ctx, "TIME'S UP!", 0, 0, 150, RED); ctx.restore()
    elif t < T_END:
        a1 = appear(t, VT['real'] - 0.05); a2 = appear(t, VT['real'] + 0.6)
        if a1 > 0: words(ctx, "THERE HE IS!", 640, 74, 92, WHITE, a=a1, maxw=780)
        if a2 > 0:
            ctx.save(); ctx.translate(640, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "STILL GOT THE STAR!", 0, 0, 104, GOLD, a=a2, maxw=780); ctx.restore()
    else:
        a1 = appear(t, VT['end'] - 0.05); a2 = appear(t, VT['end'] + 1.25)
        if a1 > 0: words(ctx, "WHICH CLUE DID YOU NEED?", 640, 74, 80, WHITE, a=a1, maxw=790)
        if a2 > 0:
            ctx.save(); ctx.translate(640, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "COMMENT 1, 2 OR 3", 0, 0, 110, GOLD, a=a2, maxw=790); ctx.restore()

def ring(ctx, sx, sy, rr, k, col):
    ctx.arc(sx, sy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * k)
    ctx.set_source_rgb(*WHITE); ctx.set_line_width(12); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(7); ctx.stroke()

def glow(ctx, sx, sy, rr, a):
    """A gold halo OUTSIDE radius rr, so the person inside stays clear."""
    ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.arc(sx, sy, rr * 2.0, 0, 6.3); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
    g = cairo.RadialGradient(sx, sy, rr, sx, sy, rr * 2.0)
    g.add_color_stop_rgba(0, *GOLD, 0.7 * a); g.add_color_stop_rgba(1, *GOLD, 0)
    ctx.set_source(g); ctx.fill(); ctx.restore()

def dim_except(ctx, sx, sy, rr, a):
    ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
    ctx.set_source_rgba(0, 0, 0, a); ctx.fill(); ctx.restore()

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    st = scene_t(t)
    BOIL['f'] = int(st * 8)
    cam = cam_at(t)
    world(ctx, t, cam)
    if t < S0:
        # hook: a gold glow round the thief and the pie in the close-up
        if t < Z_HOOK[0] + 0.1:
            x, y = A.thief_pos(st)
            sx, sy = to_screen(x, y - 101, cam)
            glow(ctx, sx, sy, 64, 0.55 + 0.2 * math.sin(t * 9))
    elif t < S1:
        rem = S1 - t
        if rem <= 3:
            ph_ = rem % 1.0; a = 0.5 * math.exp(-(1 - ph_) * 3.5)
            gg = cairo.RadialGradient(W / 2, 1100, 380, W / 2, 1100, 1100)
            gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
    else:
        x, y = to_screen(A.HIDE_AT[0], A.HIDE_AT[1] - 57, cam)
        rr = max(60, 49 * cam[2] * 1.45)
        fade = 1 - clamp((t - Z_BACK[0]) / 0.35)
        d = ease_out((t - T_RING) / 0.3) * fade
        if d > 0:
            dim_except(ctx, x, y, rr, 0.6 * d)
        if t >= T_RING and fade > 0:
            glow(ctx, x, y, rr, d)
            ring(ctx, x, y, rr, ease_out((t - T_RING) / 0.4), RED)
            if Z_IN[1] - 0.2 < t:
                for q in range(6):
                    ang = q * 1.047 + t * 1.6
                    px, py = x + math.cos(ang) * rr * 1.25, y + math.sin(ang) * rr * 1.25
                    s = (9 + 4 * math.sin(t * 8 + q)) * fade
                    ctx.move_to(px, py - s); ctx.line_to(px + s * 0.3, py); ctx.line_to(px, py + s); ctx.line_to(px - s * 0.3, py); ctx.close_path()
                    ctx.set_source_rgb(*GOLD); ctx.fill()
        # TIME'S UP red pulse
        rt = t - S1
        if rt < 0.5:
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source_rgba(0.85, 0.05, 0.1, 0.35 * (1 - rt / 0.5)); ctx.fill()
    # flash over the scene-clock jump
    fa = 0.0
    if 1.6 <= t < T_JUMP: fa = (t - 1.6) / (T_JUMP - 1.6)
    elif T_JUMP <= t < 1.98: fa = 1 - (t - T_JUMP) / (1.98 - T_JUMP)
    if fa > 0:
        ctx.rectangle(0, 0, W, H); ctx.set_source_rgba(1, 1, 1, min(1, fa) * 0.95); ctx.fill()
    header(ctx, t)
    return surf

SEGS = [('a', 0.0, 12.3), ('b', 12.3, T_TOTAL)]
