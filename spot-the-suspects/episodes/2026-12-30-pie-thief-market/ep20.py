"""E14 (30 Dec 2026): "He stole the prize pie. Where did he go?" - crime-cam cold open.
21.5 s. Frame 0: close-up of the thief holding the prize pie over his head at the bakery, big top words
"HE JUST STOLE / THE PRIZE PIE". 1.45-2.0 s whip zoom-out with a white flash (the scene clock jumps, so he has vanished
into the crowd). Search 1.9-13.9 s (12 s) with a green -> gold -> red tracker. TIME'S UP, a trail of crumbs from the
bakery to where he hid (the HOT PIES queue), zoom in, ending "HOW FAST WERE YOU?", then the camera returns to the
bakery close-up so the last frame matches frame 0 (loop)."""
import math, json
import cairocffi as cairo
from ep4 import text, rrect, fill_stroke, back_out, ease_out, ease_io, clamp, INK, RED, YEL, WHITE
import market2 as A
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
SEARCH = 12.0
S1 = S0 + SEARCH                 # 13.9 TIME'S UP
T_TRAIL = (14.3, 15.2)           # crumbs drawn from the bakery to him
T_RING = 15.0
Z_IN = (15.5, 16.3)
T_END = 18.1
Z_BACK = (20.65, 21.5)           # back to the frame-0 close-up
T_TOTAL = 21.5

SCR_TOP = 250
ANCH = (SCR_TOP + H) / 2.0
ZOOM = 1.1
CAM = (540, 360 + (ANCH - SCR_TOP) / ZOOM, ZOOM)          # world y 360 .. 1878
HOOK = (536, 650, 3.5)
ZCAM = (A.HIDE_AT[0], A.HIDE_AT[1] - 40, 2.7)

VT = {'hook': 0.1, 'find': 2.05, 'real': T_RING + 0.05, 'end': T_END + 0.1}

def scene_t(t):
    return t + 2.0 if t < T_JUMP else t + 6.0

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
    A.scene_market(ctx, scene_t(t))
    ctx.restore()

NAVY1, NAVY2, GOLD, GREEN = hx('#0b1026'), hx('#1b2350'), hx('#ffc93c'), hx('#2bd576')

def words(ctx, s_, x, y, size, col, a=1.0, anchor='c', maxw=1000):
    ctx.select_font_face(WF); ctx.set_font_size(size)
    tw = ctx.text_extents(s_)[2]
    if tw > maxw:
        size *= maxw / tw
    text(ctx, s_, x, y, size, col, font=WF, outline=INK, olw=max(6, size * 0.09), anchor=anchor, alpha=a)

def band(ctx, t):
    g = cairo.LinearGradient(0, 0, 0, SCR_TOP)
    g.add_color_stop_rgb(0, *NAVY1); g.add_color_stop_rgb(1, *NAVY2)
    ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(g); ctx.fill()
    ctx.rectangle(0, SCR_TOP - 5, W, 5); ctx.set_source_rgb(*GOLD); ctx.fill()
    gg = cairo.LinearGradient(0, SCR_TOP, 0, SCR_TOP + 26)
    gg.add_color_stop_rgba(0, *GOLD, 0.35); gg.add_color_stop_rgba(1, *GOLD, 0)
    ctx.rectangle(0, SCR_TOP, W, 26); ctx.set_source(gg); ctx.fill()

def portrait(ctx, t, found=0.0):
    cx, cy, r = 122, 125, 98
    ctx.arc(cx, cy, r, 0, 6.3); fill_stroke(ctx, GOLD, 6)
    ctx.save(); ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.clip(); ctx.set_source_rgb(*hx('#f3e2c3')); ctx.paint()
    u = 150 / 40.0
    person(ctx, cx, cy - 15 + 57 * u, u, A.THIEF, t, sid=777, view='front')
    ctx.restore()
    ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    if found > 0:
        a = back_out(found)
        ctx.save(); ctx.translate(196, 200); ctx.scale(a, a)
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
    p = clamp(rem / SEARCH)
    x0, y0, w, h = 250, 160, 640, 50
    rrect(ctx, x0, y0, w, h, 25); ctx.set_source_rgba(1, 1, 1, 0.12); ctx.fill()
    if p > 0:
        col = track_col(p)
        rrect(ctx, x0 + 6, y0 + 6, max(38, (w - 12) * p), h - 12, 19); ctx.set_source_rgb(*col); ctx.fill()
    urgent = 0 < rem <= 3
    val = min(int(SEARCH), max(0, math.ceil(rem - 1e-6)))
    sc = 1 + (0.25 * math.exp(-((SEARCH - rem) % 1.0) * 6) if urgent else 0)
    ctx.save(); ctx.translate(985, 182); ctx.scale(sc, sc)
    words(ctx, f"{val}", 0, 0, 104, RED if (urgent or rem <= 0) else WHITE); ctx.restore()

def appear(t, t0, d=0.18):
    return clamp((t - t0) / d)

def header(ctx, t):
    band(ctx, t)
    if t < S0 - 0.05:
        # hook: complete on frame 0
        words(ctx, "HE JUST STOLE", W / 2, 70, 96, WHITE)
        sh = 4 * math.sin(t * 40) * math.exp(-t * 3)
        words(ctx, "THE PRIZE PIE", W / 2 + sh, 178, 132, GOLD)
        return
    if t < S1:
        portrait(ctx, t)
        words(ctx, "FIND HIM", 250, 82, 104, WHITE, anchor='l', maxw=640)
        tracker(ctx, S1 - t)
        return
    found = clamp((t - T_RING - 0.3) / 0.3)
    portrait(ctx, t, found)
    if t < T_RING:
        k = back_out((t - S1) / 0.22)
        ctx.save(); ctx.translate(640, 125); ctx.scale(max(0.01, k), max(0.01, k))
        words(ctx, "TIME'S UP!", 0, 0, 150, RED); ctx.restore()
    elif t < T_END:
        a1 = appear(t, VT['real'] - 0.05); a2 = appear(t, VT['real'] + 0.75)
        if a1 > 0: words(ctx, "HE JOINED THE QUEUE", 640, 74, 84, WHITE, a=a1, maxw=780)
        if a2 > 0:
            ctx.save(); ctx.translate(640, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "FOR MORE PIES!", 0, 0, 118, GOLD, a=a2, maxw=780); ctx.restore()
    else:
        a1 = appear(t, VT['end'] - 0.05); a2 = appear(t, VT['end'] + 1.15)
        if a1 > 0: words(ctx, "HOW FAST WERE YOU?", 640, 74, 88, WHITE, a=a1, maxw=780)
        if a2 > 0:
            ctx.save(); ctx.translate(640, 182); s = 1 + 0.25 * (1 - ease_out(a2)); ctx.scale(s, s)
            words(ctx, "COMMENT YOUR TIME", 0, 0, 110, GOLD, a=a2, maxw=780); ctx.restore()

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

# his route from the bakery to the pie queue (world coords)
ROUTE = [(536, 640), (580, 690), (640, 760), (690, 840), (720, 930), (752, 1010), (776, 1056)]
def route_pts(n=60):
    pts = []
    for i in range(n + 1):
        u = i / n * (len(ROUTE) - 1); j = min(int(u), len(ROUTE) - 2); f = u - j
        p0 = ROUTE[max(0, j - 1)]; p1 = ROUTE[j]; p2 = ROUTE[j + 1]; p3 = ROUTE[min(len(ROUTE) - 1, j + 2)]
        def cr(a, b, c, d):
            return 0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f ** 3)
        pts.append((cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])))
    return pts
RP = route_pts()

def crumbs(ctx, t, cam, a=1.0):
    k = clamp((t - T_TRAIL[0]) / (T_TRAIL[1] - T_TRAIL[0]))
    if k <= 0: return
    n = int(len(RP) * ease_io(k))
    for i, (x, y) in enumerate(RP[:n]):
        if i % 2: continue
        sx, sy = to_screen(x, y, cam)
        r = 6.5 + 1.5 * math.sin(i)
        ctx.arc(sx, sy, r + 2.5, 0, 6.3); ctx.set_source_rgba(*INK, a); ctx.fill()
        ctx.arc(sx, sy, r, 0, 6.3); ctx.set_source_rgba(*GOLD, a); ctx.fill()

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
            sx, sy = to_screen(x, y - 50, cam)
            glow(ctx, sx, sy, 150, 0.7 + 0.2 * math.sin(t * 9))
    elif t < S1:
        rem = S1 - t
        if rem <= 3:
            ph_ = rem % 1.0; a = 0.5 * math.exp(-(1 - ph_) * 3.5)
            gg = cairo.RadialGradient(W / 2, 1100, 380, W / 2, 1100, 1100)
            gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
    else:
        x, y = to_screen(A.HIDE_AT[0], A.HIDE_AT[1] - 30, cam)
        rr = max(44, 34 * cam[2] * 1.45)
        fade = 1 - clamp((t - Z_BACK[0]) / 0.35)
        d = ease_out((t - T_RING) / 0.3) * fade
        if d > 0:
            dim_except(ctx, x, y, rr, 0.6 * d)
        crumbs(ctx, t, cam, fade)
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

SEGS = [('a', 0.0, 10.8), ('b', 10.8, T_TOTAL)]
