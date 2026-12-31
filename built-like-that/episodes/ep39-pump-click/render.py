"""ep39 How does the petrol pump know your tank is full? HYBRID #2: 3D story shots (f3d/, rendered by lowpoly/scene.js) + blueprint cut-ins drawn here.
Story shape (new): two MYTHS busted right after the drop (a sensor? a tank-size brain?), then the real answer (a hole at the tip), a level race
through the quiet dip, and the diaphragm/latch/valve on the second drop; 3D payoff with the click, slogan + logo, a line after it, the question.
Captions (new for this episode): no pill; white bold words, key words on a coloured highlighter block. Timings come from voice/vo.json.
Usage: python3 render.py stills t1 t2 ... | video out.mp4 [t0 t1]"""
import sys, os, json, math, subprocess, re
import cairocffi as cairo
from PIL import Image as _Im
W, H, FPS = 1080, 1920, 30
NAVY = (0x0E/255, 0x27/255, 0x47/255); DARK = (0.02, 0.05, 0.10); INK = (0.918, 0.949, 1.0); DIM = (0.612, 0.769, 1.0)
ORANGE = (1.0, 0.541, 0.239); CYAN = (0.435, 0.827, 1.0); AMBER = (0.93, 0.70, 0.27); RED = (1.0, 0.32, 0.26); SG, MONO = "Space Grotesk", "JetBrains Mono"
HERE = os.path.dirname(os.path.abspath(__file__)); VO = json.load(open(f"{HERE}/voice/vo.json")); DUR = VO["end"]; BAR = VO["bar"]
DROP = 4 * BAR; DROP2 = 19 * BAR; QSTART = 54.9; BLACK = 6.85
LOGO = cairo.ImageSurface.create_from_png(f"{HERE}/../../brand/avatar_800.png")
def cl(x, a=0., b=1.): return max(a, min(b, x))
def ea(x): x = cl(x); return x * x * (3 - 2 * x)
def sg(t, a, b): return ea((t - a) / (b - a))
def mix(a, b, u): return a + (b - a) * u
def hsh(i, k): return (math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1
def bg():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_rgb(*NAVY); c.paint(); c.set_line_width(1.5)
    for i, step in enumerate((48, 240)):
        c.set_source_rgba(*DIM, 0.09 if i == 0 else 0.16)
        for x in range(0, W + 1, step): c.move_to(x + .5, 0); c.line_to(x + .5, H)
        for y in range(0, H + 1, step): c.move_to(0, y + .5); c.line_to(W, y + .5)
        c.stroke()
    c.set_source_rgba(*DIM, 0.55); c.set_line_width(2); c.rectangle(36, 36, W - 72, H - 72); c.stroke()
    c.select_font_face(MONO, 0, 0); c.set_font_size(26); c.set_source_rgba(*DIM, 0.95); c.move_to(72, 116); c.show_text("BUILT LIKE THAT")
    t = "DWG No. 039"; e = c.text_extents(t); c.move_to(W - 72 - e[4], 116); c.show_text(t); c.move_to(72, 132); c.line_to(W - 72, 132); c.stroke()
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
def busted(c, x, y, t, rot=-.14):
    """big red BUSTED stamp slammed down from 2.2x with an ink ring"""
    if t < 0: return
    k = mix(2.2, 1, ea(t / .14)) if t < .14 else 1 + .03 * math.exp(-(t - .14) * 8) * math.sin((t - .14) * 40)
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.select_font_face(MONO, 0, 1); c.set_font_size(110); w = c.text_extents("BUSTED")[4] + 70
    a = cl(t / .05); c.set_source_rgba(*NAVY, .75 * a); c.rectangle(-w / 2, -95, w, 150); c.fill()
    c.set_source_rgba(*RED, a); c.set_line_width(10); c.rectangle(-w / 2, -95, w, 150); c.stroke(); c.set_line_width(3); c.rectangle(-w / 2 + 14, -81, w - 28, 122); c.stroke()
    text(c, "BUSTED", 0, 18, 110, MONO, True, RED, a, "c"); c.restore()
    if .12 < t < .6:
        u = (t - .12) / .48; c.set_source_rgba(*RED, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, 230 + u * 220, 0, 2 * math.pi); c.stroke()
def leader(c, x1, y1, x2, y2, s, a=1., rgb=CYAN, size=28, anchor="l"):
    if a <= 0: return
    c.set_source_rgba(*rgb, a); c.set_line_width(3); c.move_to(x1, y1); c.line_to(x2, y2 + 8); c.stroke(); c.arc(x1, y1, 7, 0, 2 * math.pi); c.fill()
    c.select_font_face(MONO, 0, 1); c.set_font_size(size); w = c.text_extents(s)[4]; x = x2 - (w if anchor == "r" else w / 2 if anchor == "c" else 0)
    c.set_source_rgba(*NAVY, .85 * a); c.rectangle(x - 12, y2 - size - 6, w + 24, size + 22); c.fill(); text(c, s, x, y2 + 4, size, MONO, True, rgb, a)
def card(c, tag, line, t, y=300, rgb=ORANGE):
    """MYTH card at the top: small mono tag + the claim in quotes, slides in"""
    if t < 0: return
    u = ea(t / .25); c.save(); c.translate(0, -40 * (1 - u))
    label(c, tag, 540, y - 74, u, rgb, 34, "c", True)
    c.select_font_face(SG, 0, 1); c.set_font_size(76); tw = c.text_extents(line)[4]
    c.set_source_rgba(*DARK, .55 * u); c.rectangle(540 - tw / 2 - 30, y - 64, tw + 60, 96); c.fill()
    text(c, line, 540, y, 76, SG, True, INK, u, "c"); c.restore()
# ---------------- the nozzle, drawn in its own frame (tip at 0,0, spout pointing +x, y down) ----------------
def npath(c, pts):
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]
def nozzle(c, draw=1., xray=0., scan=None, hole=1., pipe=0., flow=None, air=None, T=0.):
    lw = 4.5; c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
    a = cl(draw)
    # hose stub
    c.set_source_rgba(*DIM, .8 * a); c.set_line_width(lw); c.rectangle(-1010, -100, 110, 58); c.stroke()
    for k in range(5): c.move_to(-1000 + k * 22, -100); c.line_to(-1000 + k * 22, -42)
    c.stroke()
    # grip (top) + valve housing + guard + trigger
    c.set_source_rgba(*INK, a); c.set_line_width(lw)
    c.new_sub_path(); c.arc(-860, -70, 30, math.pi / 2, 3 * math.pi / 2); c.line_to(-560, -100); c.line_to(-560, -40); c.close_path(); c.stroke()
    c.new_sub_path(); c.arc(-520, -100, 40, math.pi, 1.5 * math.pi); c.line_to(-390, -140); c.arc(-390, -100, 40, 1.5 * math.pi, 0); c.line_to(-350, 30); c.arc(-390, 30, 40, 0, math.pi / 2); c.line_to(-520, 70); c.arc(-520, 30, 40, math.pi / 2, math.pi); c.close_path(); c.stroke()
    npath(c, [(-560, 40), (-610, 120), (-870, 110), (-900, -40)]); c.stroke()                  # guard
    c.set_source_rgba(*DIM, a); npath(c, [(-575, 20), (-840, 10)]); c.set_line_width(lw + 3); c.stroke()   # trigger lever
    # spout: two lines with a gentle bend down at the tip
    c.set_source_rgba(*INK, a); c.set_line_width(lw)
    npath(c, [(-350, -60), (-130, -60), (-20, -30), (12, -16)]); c.stroke(); npath(c, [(-350, -10), (-140, -10), (-30, 22), (6, 30)]); c.stroke()
    npath(c, [(12, -16), (6, 30)]); c.stroke()
    # (scan) an x-ray band sweeping: inside it there is nothing but a hollow tube and a spring
    if xray > 0:
        c.set_source_rgba(*DIM, .55 * xray); c.set_line_width(2.5); c.set_dash([10, 8]); npath(c, [(-350, -44), (-140, -44), (-28, -14)]); c.stroke(); npath(c, [(-350, -26), (-140, -26), (-30, 6)]); c.stroke(); c.set_dash([])
        for k in range(9): c.move_to(-500 + k * 12, -70); c.line_to(-494 + k * 12, 40)
        c.stroke()
    if scan is not None:
        x = mix(-1020, 60, scan); g = cairo.LinearGradient(x - 160, 0, x, 0); g.add_color_stop_rgba(0, *CYAN, 0); g.add_color_stop_rgba(1, *CYAN, .35); c.set_source(g); c.rectangle(x - 160, -200, 160, 360); c.fill()
        c.set_source_rgba(*CYAN, .95); c.set_line_width(5); c.move_to(x, -210); c.line_to(x, 170); c.stroke()
    # petrol flow (amber dashes through the spout)
    if flow is not None and flow > 0:
        c.set_source_rgba(*AMBER, .9 * flow); c.set_line_width(9); c.set_dash([26, 22], -T * 260); npath(c, [(-560, -35), (-350, -35), (-135, -35), (-25, -4), (20, 6)]); c.stroke(); c.set_dash([])
    # sensing pipe: thin line from the hole back to the handle
    if pipe > 0:
        pts = [(-26, -8), (-128, -50), (-350, -50), (-430, -50), (-470, -118)]; n = len(pts) - 1; m = pipe * n
        c.set_source_rgba(*CYAN, 1); c.set_line_width(5); c.move_to(*pts[0])
        for i in range(n):
            if m <= i: break
            f = min(1, m - i); c.line_to(mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f))
        c.stroke()
        if pipe >= 1: c.set_source_rgba(*CYAN, 1); c.arc(-470, -126, 16, 0, 2 * math.pi); c.stroke()
    if air is not None and air > 0:   # air dots going in at the hole and back up the pipe
        pts = [(-26, 40), (-26, -8), (-128, -50), (-350, -50), (-430, -50), (-470, -118)]
        L = [math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1)]; tot = sum(L)
        for k in range(14):
            d = ((T * 380 + k * tot / 14) % tot); i = 0
            while d > L[i]: d -= L[i]; i += 1
            f = d / L[i]; x, y = mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f); c.set_source_rgba(*CYAN, air); c.arc(x, y, 7, 0, 2 * math.pi); c.fill()
    # the hole
    if hole > 0:
        glow(c, -26, 14, 40, CYAN, .5 * hole); c.set_source_rgba(*CYAN, hole); c.set_line_width(4); c.arc(-26, 14, 10, 0, 2 * math.pi); c.stroke()
def nview(c, cx, cy, z, fx, fy, rot=.32):
    """place the nozzle frame: focus point (fx, fy) of the nozzle at screen (cx, cy), zoom z, tilt rot (tip goes down-right)"""
    c.translate(cx, cy); c.rotate(rot); c.scale(z, z); c.translate(-fx, -fy)
def nscreen(c, x, y):
    return c.user_to_device(x, y)
# ---------------- vehicles for MYTH 2 ----------------
def moped(c, x, y, s, a=1.):
    c.save(); c.translate(x, y); c.scale(s, s); c.set_source_rgba(*INK, a); c.set_line_width(4 / s)
    for wx in (-90, 95): c.arc(wx, 60, 42, 0, 2 * math.pi); c.stroke(); c.arc(wx, 60, 10, 0, 2 * math.pi); c.stroke()
    npath(c, [(-90, 60), (-40, -10), (60, -10), (95, 60)]); c.stroke(); npath(c, [(60, -10), (80, -90), (60, -110), (100, -110)]); c.stroke()
    npath(c, [(-60, -20), (-60, -40), (30, -40), (30, -20)]); c.stroke(); c.restore()
def van(c, x, y, s, a=1.):
    c.save(); c.translate(x, y); c.scale(s, s); c.set_source_rgba(*INK, a); c.set_line_width(4 / s)
    for wx in (-120, 120): c.arc(wx, 70, 40, 0, 2 * math.pi); c.stroke(); c.arc(wx, 70, 12, 0, 2 * math.pi); c.stroke()
    npath(c, [(-190, 70), (-190, -120), (90, -120), (150, -40), (190, -30), (190, 70), (160, 70)]); c.stroke(); npath(c, [(-80, 70), (80, 70)]); c.stroke(); npath(c, [(-160, 70), (-150, 70)]); c.stroke()
    npath(c, [(95, -110), (140, -45), (95, -45), (95, -110)]); c.stroke(); c.restore()
def tankgauge(c, x, y, w, h, lvl, full_t, T, name):
    """a tank outline filling with petrol; at FULL a cyan tick flashes"""
    c.set_source_rgba(*INK, 1); c.set_line_width(4); c.rectangle(x - w / 2, y - h, w, h); c.stroke()
    hh = h * cl(lvl) * .9; c.set_source_rgba(*AMBER, .85); c.rectangle(x - w / 2 + 6, y - 6 - hh, w - 12, hh); c.fill()
    c.set_source_rgba(*DIM, .7); c.set_line_width(2); c.set_dash([8, 6]); c.move_to(x - w / 2 - 14, y - h * .9 - 6); c.line_to(x + w / 2 + 14, y - h * .9 - 6); c.stroke(); c.set_dash([])
    label(c, "FULL", x + w / 2 + 22, y - h * .9, 1, DIM, 24)
    label(c, name, x, y + 50, 1, DIM, 26, "c", True)
    if T >= full_t:
        u = T - full_t; burst(c, x, y - h * .9 - 6, u, 70, CYAN); c.set_source_rgba(*CYAN, cl(u / .1)); c.set_line_width(8); c.move_to(x - 26, y - h - 40); c.line_to(x - 8, y - h - 22); c.line_to(x + 26, y - h - 64); c.stroke()
# ---------------- handle cutaway for the second drop ----------------
def cutaway(c, T):
    t0 = DROP2
    # flow pipe with a venturi throat, valve seat, spring, poppet
    c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*INK, 1); c.set_line_width(5)
    top = [(80, 980), (330, 980), (420, 1020), (520, 1020), (610, 980), (1000, 980)]; bot = [(80, 1160), (330, 1160), (420, 1120), (520, 1120), (610, 1160), (1000, 1160)]
    npath(c, top); c.stroke(); npath(c, bot); c.stroke()
    shut = sg(T, 40.37, 40.55)     # valve snaps shut on "snaps shut"
    # amber petrol: flows left->right; after the valve shuts, nothing passes
    flowa = 1 - sg(T, 40.5, 40.9)
    c.set_source_rgba(*AMBER, .9); c.set_line_width(14); c.set_dash([34, 26], -T * 300 * flowa); c.move_to(110, 1070); c.line_to(330, 1070); c.stroke()
    c.set_source_rgba(*AMBER, .9 * flowa); c.move_to(330, 1070); c.line_to(990, 1070); c.stroke(); c.set_dash([])
    label(c, "PETROL IN", 100, 1230, 1, AMBER, 26, "l", True); label(c, "TO THE SPOUT", 990, 1230, flowa, AMBER, 26, "r", True)
    # valve: poppet disc on a stem, seat at x 300; spring behind it
    px = mix(250, 300, shut); c.set_source_rgba(*INK, 1); c.set_line_width(5); c.move_to(300, 990); c.line_to(300, 1030); c.move_to(300, 1110); c.line_to(300, 1150); c.stroke()
    c.set_source_rgba(*ORANGE if shut > .5 else INK, 1); c.set_line_width(12); c.move_to(px, 1030); c.line_to(px, 1110); c.stroke(); c.set_line_width(5); c.move_to(px, 1070); c.line_to(px - 160, 1070); c.stroke()
    c.set_source_rgba(*DIM, 1); c.set_line_width(4); c.move_to(px - 30, 1070)
    for k in range(9): c.line_to(px - 30 - (k + .5) * (110 + 30 * shut) / 9 * (1 - .25 * (1 - shut)), 1070 + (22 if k % 2 else -22))
    c.stroke()
    if T >= 40.45: burst(c, 300, 1070, T - 40.45, 120, ORANGE)
    # sensing pipe from the spout tip (enters at right, high) into the chamber; a passage from the chamber down to the throat
    c.set_source_rgba(*CYAN, 1); c.set_line_width(6); npath(c, [(1000, 640), (700, 640), (640, 640)]); c.stroke(); label(c, "FROM THE HOLE", 990, 610, 1, CYAN, 26, "r", True)
    npath(c, [(470, 760), (470, 1020)]); c.stroke()
    # chamber with the diaphragm
    c.set_source_rgba(*INK, 1); c.set_line_width(5); c.rectangle(330, 560, 310, 200); c.stroke()
    pull = sg(T, 37.3, 37.75)      # diaphragm yanked in on "yanks"
    c.set_source_rgba(*ORANGE, 1); c.set_line_width(8); c.move_to(330, 640); c.curve_to(420, 640 + 70 * pull, 550, 640 + 70 * pull, 640, 640); c.stroke()
    # air dots in the chamber stop once the hole is covered
    air = 1 - sg(T, 34.2, 34.9)
    for k in range(6):
        u = (T * .9 + k / 6) % 1; c.set_source_rgba(*CYAN, air); c.arc(mix(1000, 640, u), 640, 7, 0, 2 * math.pi); c.fill()
    # SUCTION meter jumps on "suction jumps"
    sv = .12 + .85 * sg(T, 35.9, 36.5)
    label(c, "SUCTION", 120, 560, sg(T, 35.6, 35.9), DIM, 26, "l", True)
    c.set_source_rgba(*DIM, sg(T, 35.6, 35.9)); c.set_line_width(3); c.rectangle(120, 580, 150, 180); c.stroke()
    if T > 35.6: c.set_source_rgba(*(ORANGE if sv > .6 else CYAN), 1); c.rectangle(126, 754 - 168 * sv, 138, 168 * sv); c.fill()
    # plunger rod from the diaphragm up to the latch; the latch holds the trigger pivot
    rod = 40 * pull; c.set_source_rgba(*INK, 1); c.set_line_width(7); c.move_to(485, 640 + 70 * pull); c.line_to(485, 440 + rod); c.stroke()
    trip = sg(T, 39.5, 39.75); ang = -.9 * trip
    c.save(); c.translate(485, 440 + rod); c.rotate(ang); c.set_source_rgba(*CYAN, 1); c.set_line_width(9); c.move_to(0, 0); c.line_to(0, -90); c.line_to(70, -90); c.stroke(); c.restore()
    c.set_source_rgba(*DIM, 1); c.set_line_width(7); lx = 555 + 90 * trip; c.move_to(lx, 350 + 60 * trip); c.line_to(860, 300); c.stroke(); c.arc(860, 300, 12, 0, 2 * math.pi); c.fill()
    label(c, "TRIGGER", 880, 280, 1, DIM, 24, "l", True)
    leader(c, 560, 650 + 55 * pull, 760, 520, "DIAPHRAGM", sg(T, 38.1, 38.4), ORANGE, 30)
    leader(c, 520, 360 + rod, 230, 330, "LATCH", sg(T, 39.5, 39.8), CYAN, 30)
    leader(c, 300, 1030, 170, 900, "VALVE", sg(T, 39.95, 40.3), ORANGE, 30)
# ---------------- captions: highlighter style (new this episode) ----------------
CAPS = VO["lines"]
def wsplit(w):
    m = re.match(r'^([a-z]):(.*)$', w)
    return (m.group(1), m.group(2)) if m else ('', w)
def caption(c, T, y=1420):
    cur = [l for l in CAPS if l["t0"] - .05 <= T < l["t1"] + .25 and not l["q"]]
    if not cur: return
    l = cur[-1]; words = l["cap"].split(); c.select_font_face(SG, 0, 1); size = 74; c.set_font_size(size)
    plain = [wsplit(w)[1].replace("_", " ") for w in words]; sp = c.text_extents("a a")[4] - c.text_extents("aa")[4]
    widths = [c.text_extents(p)[4] for p in plain]; tw = sum(widths) + sp * (len(plain) - 1)
    if tw > 900: size *= 900 / tw; c.set_font_size(size); widths = [c.text_extents(p)[4] for p in plain]; sp *= size / 74; tw = sum(widths) + sp * (len(plain) - 1)
    x = 540 - tw / 2
    for w, p, ww, t0 in zip(words, plain, widths, l["w"]):
        k = wsplit(w)[0]; u = cl((T - t0) / .1)
        if u <= 0: x += ww + sp; continue
        hi = {"o": ORANGE, "r": ORANGE, "y": ORANGE, "c": CYAN, "g": CYAN}.get(k)
        c.save(); c.translate(x + ww / 2, y); k2 = 1 + .18 * (1 - u); c.scale(k2, k2)
        if hi: c.set_source_rgba(*hi, .95 * u); c.rectangle(-ww / 2 - 12, -size * .86, ww + 24, size * 1.12); c.fill()
        c.move_to(-ww / 2, 0); c.text_path(p)
        if not hi: c.set_line_width(size * .16); c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_source_rgba(*DARK, .95 * u); c.stroke_preserve()
        c.set_source_rgba(*((0.04, 0.08, 0.14) if hi else INK), u); c.fill(); c.restore(); x += ww + sp
def question(c, T):
    q = [l for l in CAPS if l["q"]]
    if not q or T < q[0]["t0"] - .05: return
    y = 640; c.select_font_face(SG, 0, 1)
    for l in q:
        if T < l["t0"] - .05: continue
        words = l["cap"].split(); plain = [wsplit(w)[1] for w in words]; c.set_font_size(96); tw = c.text_extents(" ".join(plain))[4]; x = 540 - tw / 2
        for w, p in zip(words, plain):
            col = ORANGE if w.startswith(("o:", "r:")) else INK; c.set_source_rgba(*col, cl((T - l["t0"]) / .15)); c.move_to(x, y); c.show_text(p); x += c.text_extents(p + " ")[4]
        y += 124
    c.set_source_rgba(*DIM, .7 * cl((T - q[0]["t0"]) / .3)); c.set_line_width(3); c.move_to(240, y - 40); c.line_to(840, y - 40); c.stroke()
    label(c, "TELL ME IN THE COMMENTS", 540, y + 24, cl((T - q[-1]["t1"]) / .3), CYAN, 32, "c")
def logo(c, t, x, y, h):
    if t < 0: return
    k = mix(2.4, 1, ea(t / .16)) if t < .16 else 1; c.save(); c.translate(x, y); c.rotate(-.08); c.scale(k * h / 800, k * h / 800); c.arc(0, 0, 330, 0, 2 * math.pi); c.clip(); c.set_source_surface(LOGO, -400, -400); c.paint_with_alpha(cl(t / .06)); c.restore()
    if .16 < t < .7:
        u = (t - .16) / .54; c.set_source_rgba(*ORANGE, 1 - u); c.set_line_width(8 * (1 - u)); c.arc(x, y, h * .5 + u * 200, 0, 2 * math.pi); c.stroke()
# ================= THE FILM =================
R3D = [(0, BLACK), (41.9, 49.3), (QSTART, 99)]
from PIL import ImageFilter as _IF
def bg3d(c, T):
    i = int(round(T * FPS)); f = f"{HERE}/f3d/{i:05d}.jpg"
    if not os.path.exists(f): c.set_source_rgb(.3, .3, .3); c.paint(); return
    im = _Im.open(f).convert('RGB').resize((W, H))
    if T >= QSTART: im = im.resize((W // 8, H // 8)).filter(_IF.GaussianBlur(4)).resize((W, H))   # question: the ticking pump only as a soft glow, nothing readable behind the words
    im.putalpha(255); b = bytearray(im.tobytes('raw', 'BGRA'))
    sf = cairo.ImageSurface.create_for_data(b, cairo.FORMAT_ARGB32, W, H, W * 4); c.set_source_surface(sf); c.paint()
def frame(T):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
    if any(a <= T < b for a, b in R3D):
        bg3d(c, T)
        if T >= QSTART:
            c.set_source_rgba(*NAVY, .8); c.paint(); question(c, T); return s
        if 47.0 <= T: logo(c, T - 47.63, 540, 520, 340)
        caption(c, T); return s
    if T < DROP:                                    # black before the drop (silence + riser end)
        c.set_source_rgb(0, 0, 0); c.paint(); return s
    if T < 13.65:     # MYTH 1: "it's a sensor": x-ray scan of the nozzle, nothing electronic inside -> BUSTED
        q = T - DROP; c.save(); z = mix(1.0, 1.05, q / 6.4); nview(c, 545, 930, z, -500, -40)
        scan = sg(T, 9.45, 10.6) if 9.45 <= T < 10.75 else None
        nozzle(c, 1., xray=sg(T, 9.9, 10.6), scan=scan, hole=0., T=T); c.restore()
        card(c, "MYTH 01", "\u201cIt's a sensor.\u201d", q, 300)
        items = [("WIRES", 10.67), ("CHIP", 11.37), ("BATTERY", 12.0)]
        for i, (nm, t0) in enumerate(items):
            if T >= t0:
                a = cl((T - t0) / .12); y = 1180 + i * 62; label(c, f"{nm}", 300, y, a, INK, 40, "l", True); label(c, "NONE", 780, y, a, ORANGE, 40, "r", True)
                c.set_source_rgba(*DIM, .5 * a); c.set_line_width(2); c.set_dash([4, 8]); c.move_to(300 + 20 + len(nm) * 25, y - 12); c.line_to(660, y - 12); c.stroke(); c.set_dash([])
        if T < DROP + .25: glow(c, 540, 960, 700, CYAN, .3 * (1 - (T - DROP) / .25))
        busted(c, 540, 820, T - 12.92)
    elif T < 19.7:    # MYTH 2: "it knows your tank size": a moped and a van, both stop at full -> BUSTED
        q = T - 13.65; card(c, "MYTH 02", "\u201cIt knows your tank.\u201d", q, 300)
        a1 = sg(T, 14.1, 14.5); moped(c, 290, 820, 1.0, a1); van(c, 790, 800, 1.0, sg(T, 14.5, 14.9))
        if T > 15.7:
            tankgauge(c, 290, 1170, 120, 150, sg(T, 15.75, 17.3), 17.3, T, "SMALL TANK")
            tankgauge(c, 790, 1170, 260, 260, sg(T, 15.75, 18.6), 18.6, T, "BIG TANK")
        label(c, "SAME NOZZLE", 540, 560, sg(T, 15.71, 16.0), CYAN, 30, "c", True)
        busted(c, 540, 900, T - 18.87, .1)
    elif T < 29.4:    # THE HOLE: zoom into the tip; the pipe; petrol rushing through sucks air in at the hole
        z = mix(.86, 2.4, sg(T, 20.6, 21.6)); z = mix(z, 1.35, sg(T, 23.4, 24.6)); z = mix(z, 1.7, sg(T, 26.2, 27.2))
        fx = mix(-500, -26, sg(T, 20.6, 21.6)); fx = mix(fx, -260, sg(T, 23.4, 24.6)); fy = mix(-40, 14, sg(T, 20.6, 21.6)); fy = mix(fy, -40, sg(T, 23.4, 24.6))
        c.save(); nview(c, 540, 900, z, fx, fy)
        nozzle(c, 1., hole=sg(T, 20.6, 20.9), pipe=sg(T, 23.5, 25.4), flow=sg(T, 26.2, 26.6), air=sg(T, 27.95, 28.25), T=T)
        hx, hy = c.user_to_device(-26, 14); c.restore()
        label(c, "THE REAL ANSWER", 540, 260, sg(T, 19.76, 20.0), CYAN, 34, "c", True)
        leader(c, hx, hy + 18, hx - 120, hy + 200, "SENSING HOLE", sg(T, 21.4, 21.7) * (1 - sg(T, 23.2, 23.5)), CYAN, 30, "c")
        if 24.4 < T < 26.2: label(c, "THIN PIPE \u2192 HANDLE", 540, 1260, sg(T, 24.4, 24.7), CYAN, 32, "c", True)
        if T > 26.24: label(c, "PETROL RUSHING THROUGH", 540, 1220, sg(T, 26.24, 26.5), AMBER, 30, "c", True)
        if T > 27.95: label(c, "PULLS AIR IN AT THE HOLE", 540, 1268, sg(T, 27.95, 28.2), CYAN, 30, "c", True)
    elif T < DROP2:   # QUIET DIP: inside the filler neck; the level rises to the hole. Darker, slower.
        c.set_source_rgba(0, 0, 0, .35); c.paint()
        # filler neck (vertical tube) + tank below
        c.set_source_rgba(*INK, .9); c.set_line_width(5); c.move_to(400, 300); c.line_to(400, 1080); c.line_to(150, 1080); c.line_to(150, 1330); c.line_to(930, 1330); c.line_to(930, 1080); c.line_to(680, 1080); c.line_to(680, 300); c.stroke()
        label(c, "FILLER NECK", 700, 420, 1, DIM, 24, "l", True); label(c, "TANK", 180, 1310, 1, DIM, 24, "l", True)
        lvl = mix(1290, 905, sg(T, 29.5, 33.25)) if T < 33.25 else 905 - 18 * sg(T, 33.25, 34.0)
        c.set_source_rgba(*AMBER, .8)
        if lvl > 1080: c.rectangle(156, lvl, 768, 1324 - lvl); c.fill()
        else: c.rectangle(156, 1086, 768, 238); c.fill(); c.rectangle(406, lvl, 268, 1086 - lvl); c.fill()
        wav = 6 * math.sin(T * 7); c.set_source_rgba(*AMBER, 1); c.set_line_width(4); xs = (406, 674) if lvl <= 1080 else (156, 924); c.move_to(xs[0], lvl + wav); c.line_to(xs[1], lvl - wav); c.stroke()
        # the spout coming down the neck, tip near 880 with the hole
        c.save(); nview(c, 540, 860, 1.25, -26, 14, math.pi / 2 - .12); nozzle(c, 1., hole=1., air=1 - sg(T, 33.1, 33.4), T=T)
        hx, hy = c.user_to_device(-26, 14); c.restore()
        gap = max(0, lvl - hy); cov = T >= 33.1
        if not cov:
            c.set_source_rgba(*ORANGE, .9); c.set_line_width(3); c.move_to(hx + 60, hy); c.line_to(hx + 60, lvl); c.stroke(); arrow(c, hx + 60, lvl, hx + 60, hy + 20, ORANGE, .9, 3, 14)
            label(c, "GAP", hx + 80, (hy + lvl) / 2 + 10, sg(T, 29.6, 30.0), ORANGE, 30, "l", True)
        else:
            burst(c, hx, hy, T - 33.1, 80, ORANGE); label(c, "HOLE COVERED", hx + 90, hy + 10, sg(T, 33.2, 33.45), ORANGE, 32, "l", True)
    else:             # SECOND DROP: the handle cutaway: no air -> suction jumps -> diaphragm -> latch -> valve snaps shut
        if T < DROP2 + .25: glow(c, 540, 900, 700, ORANGE, .3 * (1 - (T - DROP2) / .25))
        label(c, "INSIDE THE HANDLE", 540, 260, 1, DIM, 34, "c", True)
        cutaway(c, T)
    if T >= 49.3 and T < QSTART:   # FULL: back at the hole, petrol at it, the word lands
        pass
    caption(c, T)
    return s
def frame_full(T):
    if 49.3 <= T < QSTART:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); c.set_source_surface(BG); c.paint()
        c.save(); nview(c, 540, 860, 2.2, -26, 14, .32); nozzle(c, 1., hole=1., air=1 - sg(T, 51.5, 51.9), T=T); hx, hy = c.user_to_device(-26, 14); c.restore()
        lv = mix(1500, hy - 10, sg(T, 49.5, 51.6)); c.set_source_rgba(*AMBER, .55); c.rectangle(36, lv, W - 72, H - 36 - lv); c.fill(); c.set_source_rgba(*AMBER, 1); c.set_line_width(4); c.move_to(36, lv); c.line_to(W - 36, lv); c.stroke()
        if T >= 52.55:
            u = T - 52.55; k = mix(2.0, 1, ea(u / .14)); c.save(); c.translate(hx + 180, hy - 220); c.scale(k, k); c.select_font_face(MONO, 0, 1); c.set_font_size(120)
            c.set_source_rgba(*CYAN, cl(u / .06)); c.set_line_width(8); w = c.text_extents("FULL")[4] + 60; c.rectangle(-w / 2, -110, w, 150); c.stroke(); text(c, "FULL", 0, 4, 120, MONO, True, CYAN, cl(u / .06), "c"); c.restore()
            c.set_source_rgba(*CYAN, cl(u / .1)); c.set_line_width(4); c.move_to(hx + 20, hy - 20); c.line_to(hx + 120, hy - 140); c.stroke()
        caption(c, T); return s
    return frame(T)
def write(s, fh): fh.write(bytes(s.get_data()))
if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        os.makedirs(f"{HERE}/st", exist_ok=True)
        for t in sys.argv[2:]: frame_full(float(t)).write_to_png(f"{HERE}/st/{float(t):05.2f}.png")
    else:
        out = sys.argv[2]; a = float(sys.argv[3]) if len(sys.argv) > 3 else 0; b = float(sys.argv[4]) if len(sys.argv) > 4 else DUR
        n0, n1 = int(round(a * FPS)), int(round(b * FPS))
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                              "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(n0, n1): write(frame_full(i / FPS), p.stdin)
        p.stdin.close(); p.wait(); print("done", out)
