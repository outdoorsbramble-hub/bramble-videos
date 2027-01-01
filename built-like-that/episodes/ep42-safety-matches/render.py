"""ep42 Why do matches only light on the box? TRY-FAIL RELAY ON THE DROP. (header below is ep41's, see the FILM section for ep42)
3D (f3d/, rendered by lowpoly/scene.js): hook 0-5.35, calm plug + secret 4 (man pulls it half out, macro) 5.55-13.3, secret 3 macro 17.73-22.8, calm room 31.8-35.47,
the dip (lamp cable warming) 38.0-42.9, exploded plug turntable 50.67-58.27, payoff + question background 58.27-end. Drawn here (cairo): sleeve section (13.3-17.73),
earth pin + shutters section (22.8-31.8), the ring (35.47-38.0), the fuse blowing (43.07-50.67), the SECRETS FOUND 0/4 tracker + secret title slams (NEW), slide-up captions
with a cyan ticker bar (NEW), checklist + logo on the turntable, the 1-2-3-4 question.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im, ImageFilter as _IF
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); RED = (1.0, 0.32, 0.26); WATER = (0.45, 0.72, 0.95); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 3 * BAR; DROP2 = 18 * BAR; QSTART = 57.08
LOGO = cairo.ImageSurface.create_from_png(f"{HERE}/../../brand/avatar_800.png")
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ea(x): x = cl(x); return x * x * (3 - 2 * x)
def sg(t, a, b): return ea((t - a) / (b - a))
def mix(a, b, u): return a + (b - a) * u
def bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_rgb(*NAVY); c.paint(); c.set_line_width(1.5)
    for i, step in enumerate((48, 240)):
        c.set_source_rgba(*DIM, 0.09 if i == 0 else 0.16)
        for x in range(0, W + 1, step): c.move_to(x + .5, 0); c.line_to(x + .5, H)
        for y in range(0, H + 1, step): c.move_to(0, y + .5); c.line_to(W, y + .5)
        c.stroke()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(2); c.rectangle(36, 36, W - 72, H - 72); c.stroke()
    c.select_font_face(MONO, 0, 0); c.set_font_size(26); c.set_source_rgba(*DIM, 0.95); c.move_to(72, 116); c.show_text("BUILT LIKE THAT")
    t = "DWG No. 042"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
    return s
BG = bg()
def text(c, s, x, y, size, face=SG, bold=True, rgb=INK, a=1., anchor="l"):
    if a <= 0: return 0
    c.select_font_face(face, 0, 1 if bold else 0); c.set_font_size(size); e = c.text_extents(s)
    if anchor == "c": x -= e[4] / 2
    elif anchor == "r": x -= e[4]
    c.set_source_rgba(*rgb, a); c.move_to(x, y); c.show_text(s); c.new_path(); return e[4]
def label(c, s, x, y, a=1., rgb=DIM, size=26, anchor="l", bold=False): text(c, s, x, y, size, MONO, bold, rgb, a, anchor)
def glow(c, x, y, r, rgb, a):
    if r <= 1 or a <= 0: return
    c.new_path(); g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, *rgb, a); g.add_color_stop_rgba(.35, *rgb, a * .45); g.add_color_stop_rgba(1, *rgb, 0)
    c.set_source(g); c.arc(x, y, r, 0, 2 * math.pi); c.fill()
def arrow(c, x1, y1, x2, y2, rgb, a=1., lw=5, head=22):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.move_to(x1, y1); c.line_to(x2, y2); c.stroke(); g = math.atan2(y2 - y1, x2 - x1)
    c.move_to(x2, y2); c.line_to(x2 - head * math.cos(g - .45), y2 - head * math.sin(g - .45)); c.line_to(x2 - head * math.cos(g + .45), y2 - head * math.sin(g + .45)); c.close_path(); c.fill()
def burst(c, x, y, u, r=90, rgb=ORANGE, n=12):
    if u < 0 or u > .45: return
    k = 1 - u / .45; R = r * (.6 + .8 * ea(u / .15))
    glow(c, x, y, R * 1.3, rgb, .55 * k); c.set_source_rgba(*rgb, k); c.set_line_width(6)
    for i in range(n):
        a = i / n * 2 * math.pi + .2; c.move_to(x + math.cos(a) * R * .45, y + math.sin(a) * R * .45); c.line_to(x + math.cos(a) * R * (1.0 if i % 2 else .75), y + math.sin(a) * R * (1.0 if i % 2 else .75))
    c.stroke()
def leader(c, x1, y1, x2, y2, s, a=1., rgb=CYAN, size=28, anchor="l"):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(3); c.move_to(x1, y1); c.line_to(x2, y2 + 8); c.stroke(); c.arc(x1, y1, 7, 0, 2 * math.pi); c.fill()
    c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4]; x = x2 - (w if anchor == "r" else w / 2 if anchor == "c" else 0)
    c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x - 12, y2 - size - 6, w + 24, size + 22); c.fill(); text(c, s, x, y2 + 4, size, MONO, True, rgb, a)
def stamp(c, s, x, y, t, rgb=ORANGE, size=110, rot=-.1):
    if t < 0: return
    k = mix(2.2, 1, ea(t / .14)) if t < .14 else 1 + .03 * math.exp(-(t - .14) * 8) * math.sin((t - .14) * 40)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4] + 70
    a = cl(t / .05); c.set_source_rgba(*NAVY, .8 * a); c.rectangle(-w / 2, -size * .86, w, size * 1.36); c.fill()
    c.set_source_rgba(*rgb, a); c.set_line_width(10); c.rectangle(-w / 2, -size * .86, w, size * 1.36); c.stroke(); text(c, s, 0, size * .16, size, MONO, True, rgb, a, "c"); c.restore()
    if .12 < t < .6:
        u = (t - .12) / .48; c.set_source_rgba(*rgb, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, 230 + u * 220, 0, 2 * math.pi); c.stroke()
def mix3(a, b, u): return tuple(mix(a[i], b[i], u) for i in range(3))
def hatch(c, x, y, w, h, rgb, a=1., step=14):
    c.save(); c.rectangle(x, y, w, h); c.clip(); c.set_source_rgba(*rgb, .55 * a); c.set_line_width(3)
    for k in range(-int(h), int(w) + int(h), step): c.move_to(x + k, y + h); c.line_to(x + k + h, y)
    c.stroke(); c.restore()
def rect(c, x, y, w, h, rgb=INK, a=1., lw=5, fill=None):
    if fill: c.set_source_rgba(*fill, a); c.rectangle(x, y, w, h); c.fill()
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.rectangle(x, y, w, h); c.stroke()
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
# =====================================================================================================================
# ep42 FILM: 3D hook 0-5.2, black 5.2-5.4, 3D calm box 5.4-7.2, DROP 7.2: 3D relay (rock / jeans / log / box) 7.2-13.4 with the ROCK-JEANS-LOG-BOX scoreboard (NEW),
# 3D macro flame 13.4-15.6 -> blueprint: the head 15.6-20.6, the strip 20.6-25.2, the strike slowed down 25.2-32.75, no strip 32.75-36.0 (HEAD + STRIP = FIRE bar, NEW);
# dip: old matches 36.0-39.1, sepia replay of the hook 39.1-41.0, toxic 41.0-42.7, black 42.7-43.2; DROP 2 43.2: Pasch splits it 43.2-49.1, red vs white 49.1-51.2;
# 3D campfire whoosh + logo 51.2-55.0, cowboy payoff 55.0-57.08, question over the blurred fire with an 18__ guess box (NEW). Sticker captions (NEW).
YEL = (1.0, 0.82, 0.25); WHT = (1, 1, 1); BROWN = (0.55, 0.3, 0.22); REDP = (0.86, 0.22, 0.2); CREAM = (0.98, 0.96, 0.9)
def hs(i, k): return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1
def title(c, s, T, t0, rgb=CYAN): label(c, s, 540, 330, sg(T, t0, t0 + .3), rgb, 34, "c", True)
def ell(c, x, y, rx, ry, rgb, a=1., lw=5, fill=None):
    c.save(); c.translate(x, y); c.scale(rx, ry); c.arc(0, 0, 1, 0, 2 * math.pi); c.restore()
    if fill: c.set_source_rgba(*fill, a); c.fill_preserve()
    c.set_source_rgba(*rgb, a); c.set_line_width(lw); c.stroke()
def dots(c, x, y, rx, ry, n, rgb, a, seed, r=9, u=1.):
    for i in range(n):
        if hs(i, seed + 9) > u: continue
        ang = hs(i, seed) * 2 * math.pi; d = math.sqrt(hs(i, seed + 1)) * .82
        c.set_source_rgba(*rgb, a); c.arc(x + math.cos(ang) * d * rx, y + math.sin(ang) * d * ry, r, 0, 2 * math.pi); c.fill()
def flame(c, x, y, s, a=1., T=0.):
    if a <= 0: return
    f = 1 + .08 * math.sin(T * 23) + .05 * math.sin(T * 37)
    for rgb, k in ((ORANGE, 1.), (YEL, .62), (CREAM, .3)):
        h = 260 * s * k * f; w = 95 * s * k; c.set_source_rgba(*rgb, a); c.move_to(x, y - h); c.curve_to(x + w * .9, y - h * .45, x + w, y, x, y + 20 * s * k); c.curve_to(x - w, y, x - w * .9, y - h * .45, x, y - h); c.fill()
def matchv(c, x, y, a=1., head=ORANGE, rx=70, ry=92, stick=430, ang=0.):   # a match drawn upright: head centre (x, y)
    c.save(); c.translate(x, y); c.rotate(ang); rect(c, -17, ry - 12, 34, stick, INK, a, 5, NAVY); hatch(c, -17, ry - 12, 34, stick, DIM, a * .5, 16); ell(c, 0, 0, rx, ry, INK, a, 6, NAVY); c.restore()
def strip(c, x0, x1, y, h, a=1., rgb=BROWN, seed=3, n=60, col=REDP):
    rect(c, x0, y, x1 - x0, h, INK, a, 5, NAVY); hatch(c, x0, y, x1 - x0, h, rgb, a, 12)
    for i in range(n): c.set_source_rgba(*col, a); c.arc(x0 + 10 + hs(i, seed) * (x1 - x0 - 20), y + 8 + hs(i, seed + 1) * (h - 16), 6, 0, 2 * math.pi); c.fill()
# ---------------- HALF 1: the head ----------------
def head(c, T):
    title(c, "HALF 1 \u00b7 THE HEAD", T, 15.6); u = sg(T, 15.6, 16.2)
    c.save(); c.rectangle(0, 0, W, 380 + 1100 * u); c.clip(); matchv(c, 540, 720, 1, rx=170, ry=220, stick=560); c.restore()
    dots(c, 540, 720, 170, 220, 60, ORANGE, sg(T, 16.6, 17.0), 11, 14, sg(T, 16.6, 17.4))
    leader(c, 450, 680, 250, 470, "POTASSIUM CHLORATE", sg(T, 16.7, 17.0), ORANGE, 28, "c")
    if T > 17.8:   # oxygen bubbles out
        for i in range(10):
            p = ((T - 17.8) * .6 + i / 10) % 1; x = 540 + (hs(i, 4) - .5) * 260 + 40 * math.sin(p * 6 + i); y = 760 - 120 - p * 420
            c.set_source_rgba(*CYAN, (1 - p) * sg(T, 17.8, 18.2)); c.set_line_width(4); c.arc(x, y, 14 + 10 * p, 0, 2 * math.pi); c.stroke()
        label(c, "GIVES OFF OXYGEN (O2)", 540, 420, sg(T, 18.2, 18.5), CYAN, 30, "c", True)
    dots(c, 540, 720, 170, 220, 40, YEL, sg(T, 19.3, 19.6), 23, 10, sg(T, 19.3, 19.9))
    leader(c, 640, 820, 820, 1080, "SULFUR \u00b7 FUEL", sg(T, 19.4, 19.7), YEL, 28, "c")
# ---------------- HALF 2: the strip on the box ----------------
def boxstrip(c, T):
    title(c, "HALF 2 \u00b7 ON THE BOX", T, 20.6); u = sg(T, 20.6, 21.1)
    x0, y0, w, h = 170, 1000, 740, 230
    rect(c, x0, y0, w * u, h, INK, 1, 6, NAVY); label(c, "MATCHBOX", 540, y0 + h + 50, u, DIM, 26, "c", True)
    if u > .9: strip(c, x0, x0 + w, y0 + h - 70, 70, sg(T, 21.2, 21.6), BROWN, 5, 70)
    label(c, "STRIKER", x0 + w - 10, y0 - 20, sg(T, 21.4, 21.7), ORANGE, 26, "r", True)
    m = sg(T, 22.3, 22.7)
    if m > 0:
        cx, cy, r = 540, 640, 250 * m
        c.set_source_rgba(*DIM, m); c.set_line_width(3); c.move_to(cx - r * .7, cy + r * .7); c.line_to(600, y0 + h - 60); c.move_to(cx + r * .7, cy + r * .7); c.line_to(680, y0 + h - 60); c.stroke()
        ell(c, cx, cy, r, r, INK, m, 6, NAVY); c.save(); c.arc(cx, cy, r - 4, 0, 2 * math.pi); c.clip(); hatch(c, cx - r, cy - r, 2 * r, 2 * r, BROWN, m * .6, 14)
        for i in range(34): c.set_source_rgba(*REDP, m * sg(T, 22.5, 22.9)); c.arc(cx + (hs(i, 31) - .5) * 2 * r, cy + (hs(i, 32) - .5) * 2 * r, 16, 0, 2 * math.pi); c.fill()
        g = sg(T, 23.9, 24.3)
        for i in range(16):
            x = cx + (hs(i, 41) - .5) * 1.7 * r; y = cy + (hs(i, 42) - .5) * 1.7 * r; s = 18 + 10 * hs(i, 43); c.set_source_rgba(*CYAN, g * .85)
            c.move_to(x, y - s); c.line_to(x + s * .8, y + s * .3); c.line_to(x - s * .5, y + s * .7); c.close_path(); c.fill()
        c.restore()
        leader(c, cx - 120, cy - 60, 250, 370, "RED PHOSPHORUS", sg(T, 22.6, 22.9), REDP if False else ORANGE, 28, "c")
        leader(c, cx + 110, cy + 80, 830, 370, "GROUND GLASS", sg(T, 24.0, 24.3), CYAN, 28, "c")
# ---------------- the strike, slowed down ----------------
def strike(c, T):
    title(c, "THE STRIKE \u00b7 SLOWED DOWN", T, 25.2); y = 1100
    strip(c, 90, 990, y, 90, 1, BROWN, 7, 80)
    hx = mix(230, 640, sg(T, 25.5, 27.0)); hy = y - 95
    matchv(c, hx, hy, 1, rx=80, ry=100, stick=420, ang=-.55)
    heat = sg(T, 26.3, 27.0) * (1 - .5 * sg(T, 30.5, 31.5)); glow(c, hx + 20, y, 190, ORANGE, .6 * heat)
    label(c, "FRICTION = HEAT", 300, y + 160, sg(T, 26.5, 26.8) * (1 - sg(T, 28.0, 28.3)), ORANGE, 30, "c", True)
    wx, wy = hx + 40, y + 18; w = sg(T, 27.6, 28.2)
    if w > 0 and T < 29.95:
        glow(c, wx, wy, 90, WHT, .7 * w); c.set_source_rgba(*mix3(REDP, WHT, w), 1); c.arc(wx, wy, 11 + 6 * w, 0, 2 * math.pi); c.fill()
        leader(c, wx, wy + 10, 700, 1330, "A SPECK OF WHITE PHOSPHORUS", sg(T, 28.2, 28.5), WHT, 28, "c")
    if T >= 29.9: burst(c, wx, wy, T - 29.9, 160, YEL, 14); glow(c, wx, wy, 260, YEL, .5 * (1 - sg(T, 29.9, 31.0)))
    label(c, "BURSTS ALIGHT IN AIR", 540, 440, sg(T, 30.0, 30.3) * (1 - sg(T, 31.2, 31.4)), YEL, 34, "c", True)
    fl = sg(T, 31.35, 31.6)
    if fl > 0:
        c.save(); c.translate(hx, hy); c.rotate(-.55); flame(c, 0, -60, 1.1 * fl * (1 + .4 * math.exp(-(T - 31.35) * 5)), 1, T); c.restore(); glow(c, hx - 30, hy - 120, 330, ORANGE, .45 * fl)
    stamp(c, "HEAD FIRES", 540, 440, T - 31.5 if T < 32.75 else -1, ORANGE, 80, -.06)
# ---------------- no strip ----------------
def nostrip(c, T):
    title(c, "NO STRIP?", T, 32.75, ORANGE); y = 1100
    c.set_source_rgba(*DIM, 1); c.set_line_width(6); c.move_to(90, y)
    for i in range(18): c.line_to(90 + i * 53, y + (20 if i % 2 else -6) + 14 * hs(i, 5))
    c.line_to(990, y + 90); c.line_to(90, y + 90); c.close_path(); c.set_source_rgba(*NAVY, 1); c.fill_preserve(); c.set_source_rgba(*DIM, 1); c.stroke(); hatch(c, 90, y + 20, 900, 70, DIM, .6)
    label(c, "ROCK \u00b7 JEANS \u00b7 LOG", 540, y + 160, 1, DIM, 28, "c", True)
    hx = mix(230, 700, sg(T, 32.9, 33.7)); matchv(c, hx, y - 95, 1, rx=80, ry=100, stick=420, ang=-.55)
    stamp(c, "NO PHOSPHORUS", 540, 560, T - 33.55, ORANGE, 70, -.05) if T < 34.4 else stamp(c, "NO FLAME", 540, 560, T - 34.45, ORANGE, 90, .05)
# ---------------- the dip: older matches ----------------
def oldmatch(c, T):
    title(c, "OLDER MATCHES \u00b7 1800s", T, 36.0, ORANGE)
    u = sg(T, 36.1, 36.6); c.save(); c.rectangle(0, 0, W, 380 + 1100 * u); c.clip(); matchv(c, 540, 720, 1, rx=170, ry=220, stick=560); c.restore()
    dots(c, 540, 720, 170, 220, 46, ORANGE, sg(T, 36.4, 36.8), 11, 12)
    w = sg(T, 37.3, 37.9); dots(c, 540, 720, 170, 220, 40, WHT, w, 57, 12, w); glow(c, 540, 720, 260, WHT, .18 * w)
    leader(c, 620, 640, 800, 440, "WHITE PHOSPHORUS", sg(T, 37.5, 37.8), WHT, 28, "c")
    label(c, "ALL IN THE HEAD", 540, 1370, sg(T, 38.2, 38.5) * (1 - sg(T, 40.8, 41.0)), INK, 32, "c", True)
    if T > 41.0: stamp(c, "TOXIC", 540, 1130, T - 41.15, ORANGE, 110, -.08)
def sepia(c, T, T3):   # the hook replayed as an old film
    i = int(round(T3 * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .25, .2); c.paint(); return
    im = _Im.open(f).convert('L').resize((W, H)); from PIL import ImageOps
    im = ImageOps.colorize(im, (30, 20, 10), (250, 225, 180)).convert('RGB'); im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
    g = cairo.RadialGradient(540, 960, 300, 540, 960, 1150); g.add_color_stop_rgba(0, 0, 0, 0, 0); g.add_color_stop_rgba(1, 0, 0, 0, .75); c.set_source(g); c.paint()
    for k in range(40):
        c.set_source_rgba(1, 1, 1, .25 * hs(k, int(T * 30))); c.rectangle(hs(k, int(T * 30) + 1) * W, hs(k, int(T * 30) + 2) * H, 3, 3 + 40 * hs(k, 3)); c.fill()
    c.set_source_rgba(0, 0, 0, .7); c.rectangle(250, 170, 580, 70); c.fill(); label(c, "ON ALMOST ANYTHING", 540, 218, 1, CREAM, 38, "c", True)
# ---------------- drop 2: Pasch splits it ----------------
def split(c, T):
    title(c, "1844 \u00b7 GUSTAF ERIK PASCH", T, 43.2, ORANGE); y = 1180
    matchv(c, 540, 650, 1, rx=150, ry=195, stick=400)
    s = sg(T, 45.8, 46.8); dots(c, 540, 650, 150, 195, 40, ORANGE, 1, 11, 12)
    if s > .02: rect(c, 160, y, 760, 90, INK, s, 5, NAVY); hatch(c, 160, y, 760, 90, BROWN, s * .8, 12)
    for i in range(34):   # the phosphorus drops out of the head onto a separate strip
        ang = hs(i, 57) * 2 * math.pi; d = math.sqrt(hs(i, 58)) * .82; x0, y0 = 540 + math.cos(ang) * d * 150, 650 + math.sin(ang) * d * 195
        x1, y1 = 170 + hs(i, 59) * 740, y + 20 + hs(i, 60) * 50; x = mix(x0, x1, s); yy = mix(y0, y1, s) - 180 * math.sin(s * math.pi) * (.5 + hs(i, 61))
        c.set_source_rgba(*mix3(WHT, REDP, s), 1); c.arc(x, yy, 12, 0, 2 * math.pi); c.fill()
    stamp(c, "SPLIT IN TWO", 540, 960, T - 46.0 if T < 49.1 else -1, CYAN, 86, -.06)
    label(c, "HEAD: CHLORATE + SULFUR", 540, 400, sg(T, 47.0, 47.3), ORANGE, 30, "c", True)
    label(c, "STRIP: RED PHOSPHORUS", 540, y + 160, sg(T, 47.6, 47.9), REDP, 30, "c", True)
def redwhite(c, T):
    title(c, "RED vs WHITE PHOSPHORUS", T, 49.1); a = sg(T, 49.15, 49.5)
    for x, col, name in ((300, WHT, "WHITE"), (780, REDP, "RED")):
        rect(c, x - 200, 560, 400, 520, INK, a, 5, NAVY); dots(c, x, 760, 150, 150, 40, col, a, 71 if x < 500 else 73, 14); label(c, name, x, 1020, a, col, 40, "c", True)
    if T > 49.5: stamp(c, "TOXIC", 300, 760, T - 49.6, ORANGE, 70, -.1)
    if T > 50.3: stamp(c, "NOT POISONOUS", 780, 760, T - 50.4, CYAN, 46, .06)
# ---------------- overlays on the 3D ----------------
RELAY = [(8.15, "ROCK"), (9.35, "JEANS"), (10.65, "LOG"), (12.08, "BOX")]
def relay(c, T):
    if T < DROP or T >= 13.4: return
    a = sg(T, DROP, DROP + .25) * (1 - sg(T, 13.1, 13.4))
    for i, (ts, s) in enumerate(RELAY):
        x = 180 + i * 240; y = 190; on = T >= ts; ok = i == 3
        c.set_source_rgba(*DARK, .82 * a); c.rectangle(x - 105, y, 210, 150); c.fill()
        c.set_source_rgba(*((CYAN if ok else ORANGE) if on else DIM), a); c.set_line_width(4); c.rectangle(x - 105, y, 210, 150); c.stroke()
        label(c, s, x, y + 46, a, INK, 30, "c", True)
        if on:
            t = T - ts; k = mix(1.8, 1, ea(t / .12)) if t < .12 else 1; c.save(); c.translate(x, y + 102); c.scale(k, k); c.set_line_width(12); c.set_line_cap(cairo.LINE_CAP_ROUND)
            if ok: c.set_source_rgba(*CYAN, a); c.move_to(-34, 0); c.line_to(-8, 24); c.line_to(38, -26); c.stroke()
            else: c.set_source_rgba(*ORANGE, a); c.move_to(-26, -26); c.line_to(26, 26); c.move_to(26, -26); c.line_to(-26, 26); c.stroke()
            c.restore()
            if t < .4: glow(c, x, y + 100, 120 * (1 - t / .4) + 20, CYAN if ok else ORANGE, .5 * (1 - t / .4))
def eqbar(c, T):   # HEAD + STRIP = FIRE (fills as each half is shown)
    if T < 15.6 or T >= 36.0: return
    a = sg(T, 15.6, 15.9); y = 170; parts = [("HEAD", 16.4, ORANGE), ("+", 0, DIM), ("STRIP", 21.2, ORANGE), ("=", 0, DIM), ("FIRE", 31.4, YEL)]
    if T >= 32.75: parts = [("HEAD", 0, ORANGE), ("+", 0, DIM), ("NO STRIP", 32.8, ORANGE), ("=", 0, DIM), ("NOTHING", 34.4, ORANGE)]
    c.select_font_face(MONO, 0, 1); c.set_font_size(34); ws = [c.text_extents(p[0])[4] + (40 if p[1] or p[0] == "HEAD" else 0) for p in parts]; x = 540 - (sum(ws) + 24 * 4) / 2
    c.set_source_rgba(*DARK, .8 * a); c.rectangle(x - 30, y - 6, sum(ws) + 24 * 4 + 60, 66); c.fill()
    for (s, t0, col), w in zip(parts, ws):
        on = T >= t0 if (t0 or s == "HEAD") else True; on = on and (s != "HEAD" or T >= 16.4 or T >= 32.75)
        if s in ("+", "="): text(c, s, x, y + 42, 34, MONO, True, DIM, a)
        else:
            c.set_source_rgba(*(col if on else DIM), a * (1 if on else .6)); c.set_line_width(3); c.rectangle(x, y + 4, w, 50); c.stroke()
            if on: c.set_source_rgba(*col, a * .22); c.rectangle(x, y + 4, w, 50); c.fill()
            text(c, s, x + 20, y + 42, 34, MONO, True, col if on else DIM, a)
        x += w + 24
# ---------------- sticker captions (NEW): a cream tile, slightly tilted, words popping in; key words on coloured tiles ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1455):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .3 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); plain = [wsplit(w)[1].replace("_", " ") for w in words]; size = 78
    c.select_font_face(SG, 0, 1); c.set_font_size(size); sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4] + 10; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    if tw > 800: size *= 800 / tw; c.set_font_size(size); sp = c.text_extents("a a")[4] - 2 * c.text_extents("a")[4] + 10; ws = [c.text_extents(p)[4] for p in plain]; tw = sum(ws) + sp * (len(ws) - 1)
    rot = -.025 if CAPS.index(l) % 2 else .02; u = 1. if l["t0"] < .3 else ea((T - l["t0"] + .05) / .14)
    c.save(); c.translate(540, y); c.rotate(rot); c.scale(.9 + .1 * u, .9 + .1 * u)
    pw, ph = tw + 70, size * 1.45; c.set_source_rgba(0, 0, 0, .35 * u); c.rectangle(-pw / 2 + 8, -ph / 2 + 10, pw, ph); c.fill()
    c.set_source_rgba(*CREAM, u); c.rectangle(-pw / 2, -ph / 2, pw, ph); c.fill()
    x = -tw / 2; base = size * .36
    for i, (w, p, ww) in enumerate(zip(words, plain, ws)):
        k = wsplit(w)[0]; t = T - l["w"][i] if i < len(l["w"]) else 1; v = 1. if l["t0"] < .3 else cl(t / .08 + .25)
        if k in ("o", "r", "y", "c", "g"):
            col = ORANGE if k in ("o", "r", "y") else CYAN; c.set_source_rgba(*col, v * u); c.rectangle(x - 8, -size * .58, ww + 16, size * 1.16); c.fill()
        c.set_source_rgba(*NAVY, v * u); c.move_to(x, base + 4 * (1 - v)); c.show_text(p); x += ww + sp
    c.restore()
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 560; c.select_font_face(SG, 0, 1); c.set_font_size(92); fs = min(92, min(92 * 900 / c.text_extents(" ".join(wsplit(w)[1] for w in l["cap"].split()))[4] for l in q))
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(fs); tw = c.text_extents(" ".join(plain))[4]
        x = 540 - tw / 2; a = cl((T - l["t0"]) / .15)
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, a); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 124
    a = cl((T - q[1]["t0"]) / .3) if len(q) > 1 else 1
    bx, by = 540, y + 110; rect(c, bx - 300, by - 95, 600, 190, CYAN, a, 6, NAVY)
    text(c, "18", bx - 200, by + 45, 130, MONO, True, INK, a)
    for j in range(2):
        c.set_source_rgba(*CYAN, a); c.rectangle(bx - 10 + j * 110, by + 50, 86, 10); c.fill(); text(c, "?", bx + 33 + j * 110, by + 40, 110, MONO, True, CYAN, a * (.55 + .45 * (math.sin(T * 6 + j) > 0)), "c")
    label(c, "COMMENT YOUR GUESS", 540, by + 180, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c", True)
# ================= THE FILM =================
R3D = [(0, 5.2), (5.4, 15.6), (51.2, 99)]
def bg3d(c, T, blur=False):
    i = int(round(T * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .3, .3); c.paint(); return
    im = _Im.open(f).convert('RGB').resize((W, H))
    if blur: im = im.resize((W // 8, H // 8)).filter(_IF.GaussianBlur(4)).resize((W, H))
    im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    if any(a <= T < b for a, b in R3D):
        bg3d(c, T, T >= QSTART)
        if T >= QSTART:
            c.set_source_rgba(*NAVY, .72); c.paint(); question(c, T); return s
        if T >= 15.2 and T < 15.6: c.set_source_rgba(1, .85, .6, sg(T, 15.2, 15.6)); c.paint()   # the flame blooms into the blueprint
        if T < 55.0: logo(c, T - 52.75, 540, 560, 400)
        relay(c, T)
    elif (5.2 <= T < 5.4) or (42.7 <= T < DROP2): c.set_source_rgb(0, 0, 0); c.paint()
    elif 39.1 <= T < 41.0: sepia(c, T, (T - 39.1) * .95 + .05)
    elif T < 15.9 + 4.7: head(c, T)
    elif T < 25.2: boxstrip(c, T)
    elif T < 32.75: strike(c, T)
    elif T < 36.0: nostrip(c, T)
    elif T < 42.7: oldmatch(c, T)
    elif T < 49.1: split(c, T)
    else: redwhite(c, T)
    if 15.6 <= T < 15.9: c.set_source_rgba(1, .85, .6, 1 - sg(T, 15.6, 15.9)); c.paint()
    eqbar(c, T); caption(c, T)
    return s
def write(s, fh): fh.write(bytes(s.get_data()))
if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/st", exist_ok=True)
        for t in sys.argv[2:]: frame(float(t)).write_to_png(f"{HERE}/st/{float(t):05.2f}.png")
    else:
        out = sys.argv[2]; a = float(sys.argv[3]) if len(sys.argv) > 3 else 0; b = float(sys.argv[4]) if len(sys.argv) > 4 else DUR
        n0, n1 = int(round(a * FPS)), int(round(b * FPS))
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                              "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(n0, n1): write(frame(i / FPS), p.stdin)
        p.stdin.close(); p.wait(); print("done", out)
