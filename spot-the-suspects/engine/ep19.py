"""E13 (29 Dec 2026): "One pirate is hiding in this harbour" - the one-target format.
27 s: the search starts at frame 0 (15 s timer), TIME'S UP, a fake-out ring on a look-alike ("Was it him? NOPE!"),
the real reveal with a zoom-in, then a 3.8 s loop ending: "His parrot is hiding too. Did you see it?" (never ringed)."""
import math, json
import cairocffi as cairo
from ep4 import text, rrect, fill_stroke, back_out, ease_out, ease_io, clamp, INK, RED, YEL, WHITE, TITLE_FONT
import harbour as A
import pirate
from crew2 import REDBEARD
from overhead2 import person, BOIL
from base import hx

W, H, FPS = 1080, 1920, 30
D = json.load(open('dur.json'))

# ---------------- timeline ----------------
SEARCH = 15.0
T_UP = SEARCH                     # TIME'S UP banner
T_FAKE = 15.55                    # ring on the look-alike: "HIM?"
T_NOPE = 16.75                    # red cross: "NOPE!"
T_REAL = 17.55                    # dim + ring on Redbeard
Z_IN = (18.35, 19.15)             # zoom in on him (the search is over, so the camera may move)
Z_OUT = (22.25, 23.0)             # back to the full view for the loop ending
T_END = 23.0                      # ending: the parrot question (3.8 s)
T_TOTAL = 26.8

SCR_TOP = 236                     # header height; the world fills the screen below it
ANCH = (SCR_TOP + H) / 2.0        # screen y of the camera centre
ZOOM = 1.1                        # owner, 24 Dec 2026: people at U = 1.01, shown 10 % closer
CAM = (540, 330 + (ANCH - SCR_TOP) / ZOOM, ZOOM)     # world y 330 .. 1866 visible, x 49 .. 1031
ZCAM = (A.RB[0] - 10, A.RB[1] - 40, 2.7)

VT = {'hook': 0.12, 'ten': 5.0, 'fake': T_FAKE + 0.12, 'nope': T_NOPE + 0.05, 'real': T_REAL + 0.45, 'end': T_END + 0.2}

def clamp_cam(cx, cy, z):
    hw = 540 / z; up = (ANCH - SCR_TOP) / z; dn = (H - ANCH) / z
    return min(max(cx, hw), 1080 - hw), min(max(cy, up), 1920 - dn), z

def cam_at(t):
    a = clamp_cam(*CAM); b = clamp_cam(*ZCAM)
    if t < Z_IN[0] or t >= Z_OUT[1]:
        return a
    if t < Z_IN[1]:
        k = ease_io((t - Z_IN[0]) / (Z_IN[1] - Z_IN[0]))
    elif t < Z_OUT[0]:
        k = 1.0
    else:
        k = 1 - ease_io((t - Z_OUT[0]) / (Z_OUT[1] - Z_OUT[0]))
    # interpolate in log-zoom so the move feels even
    z = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * k)
    w = (1 / a[2] - 1 / z) / (1 / a[2] - 1 / b[2]) if b[2] != a[2] else k
    return a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, z

def to_screen(x, y, cam):
    cx, cy, z = cam
    return 540 + (x - cx) * z, ANCH + (y - cy) * z

def world(ctx, t, cam):
    cx, cy, z = cam
    ctx.save(); ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.clip()
    ctx.translate(540, ANCH); ctx.scale(z, z); ctx.translate(-cx, -cy)
    A.scene_harbour(ctx, t)
    ctx.restore()

def mug(ctx, kind, cx, cy, size, t):
    if kind == 'pirate':
        u = size / 40.0
        person(ctx, cx, cy - 0.1 * size + 57 * u, u, REDBEARD, t, sid=777)
    else:
        u = size / 26.0
        pirate.parrot(ctx, cx - 2 * u, cy + 14 * u, u, t, sd=780)

TEAL1, TEAL2, FOAM = hx('#05445e'), hx('#0b7a86'), hx('#f1faee')

def header(ctx, t, mode='pirate', rem=None):
    g = cairo.LinearGradient(0, 0, 0, SCR_TOP)
    g.add_color_stop_rgb(0, *TEAL1); g.add_color_stop_rgb(1, *TEAL2)
    ctx.rectangle(0, 0, W, SCR_TOP); ctx.set_source(g); ctx.fill()
    # a wavy foam edge
    ctx.move_to(0, SCR_TOP - 6)
    for x in range(0, W + 20, 20):
        ctx.line_to(x, SCR_TOP - 6 + 5 * math.sin(x / 40 + t * 3))
    ctx.line_to(W, SCR_TOP + 4); ctx.line_to(0, SCR_TOP + 4); ctx.close_path(); ctx.set_source_rgb(*FOAM); ctx.fill()
    # round portrait
    cx, cy, r = 128, 116, 96
    ctx.arc(cx, cy, r, 0, 6.3); fill_stroke(ctx, YEL, 6)
    ctx.save(); ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.clip(); ctx.set_source_rgb(*hx('#f2d6a2')); ctx.paint()
    mug(ctx, mode, cx, cy + 14, 150 if mode == 'pirate' else 120, t); ctx.restore()
    ctx.arc(cx, cy, r - 9, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    if mode == 'pirate':
        text(ctx, "FIND THE PIRATE", 625, 70, 74, WHITE, outline=INK, olw=10)
        L = SEARCH
        rr = L if rem is None else rem
        prog = clamp(rr / L)
        urgent = 0 < rr <= 3
        rrect(ctx, 250, 138, 640, 46, 23); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
        if prog > 0:
            rrect(ctx, 256, 144, max(34, 628 * prog), 34, 17); ctx.set_source_rgb(*(RED if urgent else YEL)); ctx.fill()
        val = max(0, math.ceil(rr - 1e-6))
        sc = 1 + (0.22 * math.exp(-((L - rr) % 1.0) * 6) if urgent else 0)
        ctx.save(); ctx.translate(985, 161); ctx.scale(sc, sc)
        text(ctx, f"{val}s", 0, 0, 56, RED if urgent else WHITE, outline=INK, olw=7); ctx.restore()
    else:
        text(ctx, "AND HIS PARROT?", 625, 72, 70, YEL, outline=INK, olw=10)
        text(ctx, "It's in the picture too", 625, 158, 40, WHITE, outline=INK, olw=6)

def ring(ctx, sx, sy, rr, k, col):
    ctx.arc(sx, sy, rr, -math.pi / 2, -math.pi / 2 + 2 * math.pi * k)
    ctx.set_source_rgb(*WHITE); ctx.set_line_width(12); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(7); ctx.stroke()

def label(ctx, s_, sx, sy, rr, k, bg, fg=INK, size=50):
    if k <= 0:
        return
    tw = len(s_) * size * 0.72 + 70
    ty_ = sy - rr - 52 if sy - rr - 52 > SCR_TOP + 60 else sy + rr + 52
    lx = min(max(sx, tw / 2 + 14), W - tw / 2 - 14)
    ctx.save(); ctx.translate(lx, ty_); ctx.scale(k, k)
    rrect(ctx, -tw / 2, -40, tw, 80, 40); fill_stroke(ctx, bg, 5)
    text(ctx, s_, 0, 0, size, fg); ctx.restore()

def dim_except(ctx, sx, sy, rr, a):
    ctx.save(); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
    ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.new_sub_path(); ctx.arc(sx, sy, rr, 0, 6.3)
    ctx.set_source_rgba(0, 0, 0, a); ctx.fill(); ctx.restore()

def loop_icon(ctx, x, y, r, t):
    ang = t * 2.2
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    ctx.arc(0, 0, r, 0.4, 2 * math.pi - 0.2); ctx.set_source_rgb(*INK); ctx.set_line_width(9); ctx.stroke()
    ex, ey = r * math.cos(-0.2), r * math.sin(-0.2)
    ctx.move_to(ex + 14, ey - 4); ctx.line_to(ex - 2, ey + 16); ctx.line_to(ex - 14, ey - 8); ctx.close_path(); ctx.fill()
    ctx.restore()

def caption(ctx, s_, y, a):
    size = 44
    ctx.select_font_face(TITLE_FONT); ctx.set_font_size(size)
    tw = ctx.text_extents(s_)[2]
    if tw > 960:
        size = 44 * 960 / tw; ctx.set_font_size(size); tw = ctx.text_extents(s_)[2]
    rrect(ctx, W / 2 - tw / 2 - 28, y - 38, tw + 56, 76, 38); ctx.set_source_rgba(0, 0, 0, 0.72 * a); ctx.fill()
    text(ctx, s_, W / 2, y, size, WHITE, alpha=a)

CAPS = [(VT['hook'], VT['hook'] + D['hook'] + 0.15, "One pirate is hiding in this harbour. Find him!"),
        (VT['ten'], VT['ten'] + D['ten'] + 0.25, "Ten seconds!"),
        (VT['fake'], VT['fake'] + D['fake'] + 0.2, "Was it him?"),
        (VT['nope'], VT['nope'] + D['nope'] + 0.3, "Nope!"),
        (VT['real'], VT['real'] + D['real'] + 0.3, "There he is, pinching chips!"),
        (VT['end'], VT['end'] + D['end'] + 0.25, "And his parrot is hiding too. Did you see it?")]

def draw_caps(ctx, t):
    for t0, t1, s_ in CAPS:
        if t0 - 0.05 <= t <= t1:
            a = min(1, (t - t0 + 0.05) / 0.12, (t1 - t) / 0.12)
            caption(ctx, s_, SCR_TOP + 62, max(0, a))

def render_frame(t):
    surf = cairo.ImageSurface(cairo.FORMAT_RGB24, W, H)
    ctx = cairo.Context(surf)
    BOIL['f'] = int(t * 8)
    cam = cam_at(t)
    world(ctx, t, cam)
    searching = t < SEARCH
    if searching:
        rem = SEARCH - t
        if rem <= 3:
            ph_ = rem % 1.0; a = 0.5 * math.exp(-(1 - ph_) * 3.5)
            gg = cairo.RadialGradient(W / 2, 1100, 380, W / 2, 1100, 1100)
            gg.add_color_stop_rgba(0, 0.9, 0.1, 0.15, 0); gg.add_color_stop_rgba(1, 0.9, 0.1, 0.15, a)
            ctx.rectangle(0, SCR_TOP, W, H - SCR_TOP); ctx.set_source(gg); ctx.fill()
        header(ctx, t, 'pirate', rem)
    elif t < T_END:
        # the fake-out
        if T_FAKE <= t < T_REAL:
            fx, fy = to_screen(A.FAKE[0], A.FAKE[1] - 32, cam)
            rr = 34 * cam[2] * 1.5
            k = ease_out((t - T_FAKE) / 0.35)
            ring(ctx, fx, fy, rr, k, YEL if t < T_NOPE else RED)
            if t < T_NOPE:
                label(ctx, "HIM?", fx, fy, rr, back_out((t - T_FAKE - 0.2) / 0.3), YEL)
            else:
                kx = back_out((t - T_NOPE) / 0.25)
                ctx.save(); ctx.translate(fx, fy); ctx.scale(kx, kx)
                for sgn in (1, -1):
                    ctx.move_to(-rr * 0.6, -rr * 0.6 * sgn); ctx.line_to(rr * 0.6, rr * 0.6 * sgn)
                ctx.set_source_rgb(*WHITE); ctx.set_line_width(22); ctx.stroke_preserve()
                ctx.set_source_rgb(*RED); ctx.set_line_width(13); ctx.stroke(); ctx.restore()
                sh = 8 * math.sin((t - T_NOPE) * 50) * math.exp(-(t - T_NOPE) * 5)
                label(ctx, "NOPE!", fx + sh, fy, rr, kx, RED, WHITE)
            if t > T_REAL - 0.2:
                ctx.set_source_rgba(0, 0, 0, 0)
        # the real reveal
        if t >= T_REAL:
            x, y = to_screen(A.RB[0], A.RB[1] - 32, cam)
            rr = max(40, 34 * cam[2] * 1.45)
            d = ease_out((t - T_REAL) / 0.3)
            if t > Z_OUT[0]:
                d *= 1 - clamp((t - Z_OUT[0]) / 0.5)
            dim_except(ctx, x, y, rr, 0.62 * d)
            k = ease_out((t - T_REAL - 0.05) / 0.4)
            if t < Z_OUT[0] + 0.3:
                ring(ctx, x, y, rr, k, RED)
                lab = back_out((t - T_REAL - 0.3) / 0.3)
                if t > Z_OUT[0]:
                    lab *= 1 - clamp((t - Z_OUT[0]) / 0.3)
                label(ctx, "PIRATE!", x, y, rr, lab, YEL, size=56)
                if Z_IN[1] - 0.2 < t < Z_OUT[0]:
                    # sparkles round him once the camera is close
                    for q in range(6):
                        ang = q * 1.047 + t * 1.6
                        px, py = x + math.cos(ang) * rr * 1.25, y + math.sin(ang) * rr * 1.25
                        s = 9 + 4 * math.sin(t * 8 + q)
                        ctx.move_to(px, py - s); ctx.line_to(px + s * 0.3, py); ctx.line_to(px, py + s); ctx.line_to(px - s * 0.3, py); ctx.close_path()
                        ctx.set_source_rgb(*YEL); ctx.fill()
        # TIME'S UP banner
        rt = t - T_UP
        if rt < 0.55:
            k = back_out(rt / 0.22) * (1 - clamp((rt - 0.4) / 0.15))
            k = max(0.01, k)
            ctx.save(); ctx.translate(W / 2, 1100); ctx.rotate(-0.06); ctx.scale(1, k)
            ctx.rectangle(-W, -85, 2 * W, 170); ctx.set_source_rgb(*RED); ctx.fill()
            text(ctx, "TIME'S UP!", 0, 0, 124, WHITE, outline=INK, olw=12); ctx.restore()
        header(ctx, t, 'pirate', 0.0)
        # a tick in the portrait once found
        if t > T_REAL + 0.3:
            a = back_out((t - T_REAL - 0.3) / 0.3)
            ctx.save(); ctx.translate(205, 196); ctx.scale(a, a)
            ctx.arc(0, 0, 30, 0, 6.3); fill_stroke(ctx, hx('#2a9d8f'), 4)
            ctx.move_to(-13, 0); ctx.line_to(-3, 11); ctx.line_to(14, -10); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(7); ctx.stroke()
            ctx.restore()
    else:
        lt = t - T_END
        header(ctx, t, 'parrot')
        b = back_out((lt - 0.9) / 0.35)
        if b > 0:
            ctx.save(); ctx.translate(W / 2, 1150); ctx.scale(b, b); ctx.rotate(-0.03)
            rrect(ctx, -360, -62, 720, 124, 62); fill_stroke(ctx, YEL, 6)
            text(ctx, "WATCH AGAIN", 45, 2, 60, INK)
            loop_icon(ctx, -282, 0, 30, t)
            ctx.restore()
        c = ease_out((lt - 1.6) / 0.35)
        if c > 0:
            ctx.save(); ctx.translate(W / 2, 1290 + (1 - c) * 40)
            rrect(ctx, -320, -42, 640, 84, 42); ctx.set_source_rgba(*RED, c); ctx.fill()
            text(ctx, "Comment where it is!", 0, 0, 40, WHITE, alpha=c); ctx.restore()
    draw_caps(ctx, t)
    return surf

SEGS = [('a', 0.0, 13.4), ('b', 13.4, T_TOTAL)]
