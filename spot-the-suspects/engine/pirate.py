"""Series 2 cast kit: pirate accessories (tricorn, oversized captain's hat, bandana, eye patch, bushy beard,
hoop earring, neckerchief, coat buttons, belt), held props (telescope, banana, lettuce), and the animal sprites
(Squawk the parrot, gorilla, giraffe, elephant, penguin, flamingo, monkey) plus the gold doubloon.
rig.py and overhead2.py call head_front / head_side / torso so every figure renderer gets the same looks."""
import math
from overhead import shape, ell_pts, rect_pts, poly_pts, ink, wob_path, shadow_ell, hx, INKC

GOLD = hx('#f2b705'); GOLD_D = hx('#b8860b')

# ---------------------------------------------------------------- heads
def head_front(ctx, f, hy, back, sd, dx=0.0):
    hat = f.get('hat', 'none'); hc = f.get('hatc', hx('#1b1b1f'))
    ey = hy + 2
    if not back:
        if f.get('bigbeard'):
            hair = f['hair']
            shape(ctx, ell_pts(0, hy + 5, 10.8, 12.5, 16, -0.15, math.pi + 0.15), hair, sd + 47, 0.6, 1.6)
            for sx in (-1, 1):
                shape(ctx, ell_pts(sx * 3.6, hy + 5.2, 3.6, 1.9, 8), tuple(c * 0.85 for c in hair), sd + 48 + sx, 0.2, 1.0)
            ctx.move_to(-2.2, hy + 8.6); ctx.line_to(2.2, hy + 8.6); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.0); ctx.stroke()
        if f.get('patch'):
            ctx.move_to(-10.4, hy - 4.5); ctx.line_to(10.4, hy - 1.0)
            ctx.set_source_rgb(*INKC); ctx.set_line_width(1.1); ctx.stroke()
            ctx.save(); ctx.translate(3.6 + dx, ey); ctx.scale(1, 0.85); ctx.arc(0, 0, 3.0, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(*hx('#111114')); ctx.fill()
        if f.get('hoop'):
            ctx.arc(-10.6, hy + 5.5, 2.3, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.set_line_width(1.2); ctx.stroke()
    if f.get('ptail'):
        shape(ctx, ell_pts(12.5 if not back else 0, hy + 7 if not back else hy + 10, 3.4, 7, 10), f['hair'], sd + 51, 0.3, 1.2)
    if f.get('tufts') and hat != 'none':
        for sx in (-1, 1):
            shape(ctx, ell_pts(sx * 10, hy + 1, 3.2, 4.2, 8), f['hair'], sd + 49 + sx, 0.3, 1.1)
    if hat == 'tricorn':
        pts = [(-18, hy - 2), (-12, hy - 9), (-6, hy - 17), (6, hy - 17), (12, hy - 9), (18, hy - 2), (8, hy - 5.5),
               (0, hy - 4.5), (-8, hy - 5.5)]
        shape(ctx, pts, hc, sd + 46, 0.3, 1.8)
        ctx.move_to(-17, hy - 2.6); ctx.line_to(-8, hy - 5.8); ctx.line_to(0, hy - 4.9); ctx.line_to(8, hy - 5.8); ctx.line_to(17, hy - 2.6)
        ctx.set_source_rgb(*GOLD); ctx.set_line_width(1.5); ctx.stroke()
        if not back:
            ctx.arc(0, hy - 11, 2.4, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
            ctx.rectangle(-1.2, hy - 9.2, 2.4, 1.6); ctx.fill()
            for ex in (-0.9, 0.9):
                ctx.new_sub_path(); ctx.arc(ex, hy - 11.2, 0.55, 0, 6.3)
            ctx.set_source_rgb(*INKC); ctx.fill()
    elif hat == 'captain':
        slip = f.get('slip', 0.45)
        by = hy - 3.0 + 5.0 * slip
        shape(ctx, ell_pts(0, by - 1, 14.5, 13.5, 16, math.pi, 2 * math.pi), hc, sd + 46, 0.35, 1.8)
        ctx.rectangle(-14, by - 4.5, 28, 3); ctx.set_source_rgb(*GOLD); ctx.fill()
        if not back:
            shape(ctx, ell_pts(0, by - 0.5, 13.5, 3.8, 12, 0, math.pi), hc, sd + 47, 0.2, 1.3)
            ctx.arc(0, by - 9, 2.6, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.fill()
            ctx.move_to(0, by - 11); ctx.line_to(0, by - 7); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.7); ctx.stroke()
    elif hat == 'bandana':
        shape(ctx, ell_pts(0, hy - 2.5, 11.4, 10.2, 14, math.pi * 0.98, math.pi * 2.02), hc, sd + 46, 0.3, 1.6)
        if f.get('bspots'):
            for (sx, sy) in ((-6, -7), (0, -9.5), (6, -7), (-3, -4.2), (3.5, -4.2)):
                ctx.new_sub_path(); ctx.arc(sx, hy + sy, 1.1, 0, 6.3)
            ctx.set_source_rgb(*f['bspots']); ctx.fill()
        kx = 0 if back else 11
        shape(ctx, [(kx, hy - 3), (kx + (4 if not back else -4), hy + 5), (kx + (7 if not back else 2), hy + 3)], hc, sd + 47, 0.1, 1.1)

def head_side(ctx, f, sd):
    """Called inside rig._head's side branch (head centre at 0,0, already mirrored to face +x)."""
    hat = f.get('hat', 'none'); hc = f.get('hatc', hx('#1b1b1f'))
    if f.get('bigbeard'):
        shape(ctx, ell_pts(3, 5, 8.5, 11, 14, -0.4, math.pi + 0.2), f['hair'], sd + 47, 0.5, 1.5)
    if f.get('patch'):
        ctx.move_to(-9.5, -5); ctx.line_to(4, -1.5); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.1); ctx.stroke()
        ctx.arc(5.6, 0, 2.8, 0, 6.3); ctx.set_source_rgb(*hx('#111114')); ctx.fill()
    if f.get('hoop'):
        ctx.arc(-1.5, 5, 2.2, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.set_line_width(1.2); ctx.stroke()
    if f.get('tufts') and hat != 'none':
        shape(ctx, ell_pts(-6, 2, 3.5, 4.5, 8), f['hair'], sd + 49, 0.3, 1.1)
    if hat == 'tricorn':
        shape(ctx, [(-15, -3), (-9, -9), (-3, -16), (7, -15), (13, -7), (15, -2), (0, -5)], hc, sd + 46, 0.3, 1.8)
        ctx.move_to(-14, -3.4); ctx.line_to(0, -5.6); ctx.line_to(14, -2.6); ctx.set_source_rgb(*GOLD); ctx.set_line_width(1.4); ctx.stroke()
    elif hat == 'captain':
        slip = f.get('slip', 0.45); by = -3.0 + 5.0 * slip
        shape(ctx, ell_pts(-0.5, by - 1, 13.5, 13, 14, math.pi, 2 * math.pi), hc, sd + 46, 0.3, 1.8)
        ctx.rectangle(-13.5, by - 4.5, 27, 3); ctx.set_source_rgb(*GOLD); ctx.fill()
        shape(ctx, rect_pts(6, by - 1.5, 11, 3, 4), hc, sd + 47, 0.1, 1.1)
    elif hat == 'bandana':
        shape(ctx, ell_pts(-0.5, -2.5, 10.8, 10, 12, math.pi * 0.95, math.pi * 2.0), hc, sd + 46, 0.25, 1.6)
        if f.get('bspots'):
            for (sx, sy) in ((-5, -6), (1, -9), (5, -5)):
                ctx.new_sub_path(); ctx.arc(sx, sy, 1.1, 0, 6.3)
            ctx.set_source_rgb(*f['bspots']); ctx.fill()
        shape(ctx, [(-10, -3), (-16, 3), (-13, 5)], hc, sd + 47, 0.1, 1.1)

def torso(ctx, f, w, top, bot, back, side, facing, sd):
    if back:
        return
    if f.get('kerchief'):
        cx = facing * 3 if side else 0
        shape(ctx, [(cx - 7, top + 0.5), (cx + 7, top + 0.5), (cx, top + 11)], f['kerchief'], sd + 50, 0.15, 1.1)
    if f.get('belt'):
        ctx.rectangle(-w - 1, bot - 7, 2 * w + 2, 3.4); ctx.set_source_rgb(*hx('#2b1d14')); ctx.fill()
        bx = facing * 3 if side else 0
        ctx.rectangle(bx - 2.4, bot - 7.6, 4.8, 4.6); ctx.set_source_rgb(*GOLD); ctx.fill()
    if f.get('buttons') and not side:
        for yy in (top + 8, top + 16, top + 24):
            for sx in (-4.5, 4.5):
                ctx.new_sub_path(); ctx.arc(sx, yy, 1.4, 0, 6.3)
        ctx.set_source_rgb(*GOLD); ctx.fill()

# ---------------------------------------------------------------- held props
def held(ctx, kind, x, y, f, sd, t):
    if kind == 'telescope':
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5)
        ctx.rectangle(-2, -3, 15, 6); ink(ctx, hx('#8b5a2b'), 1.0)
        ctx.rectangle(11, -3.8, 4, 7.6); ink(ctx, GOLD, 0.9)
        ctx.rectangle(-5, -2.2, 4, 4.4); ink(ctx, GOLD, 0.8)
        ctx.restore()
        return True
    if kind == 'banana':
        ctx.move_to(x - 2, y + 2); ctx.curve_to(x - 1, y - 8, x + 4, y - 12, x + 7, y - 12)
        ctx.curve_to(x + 5, y - 9, x + 2, y - 4, x + 2, y + 2); ctx.close_path(); ink(ctx, hx('#ffd60a'), 0.9)
        return True
    if kind == 'lettuce':
        for q in range(4):
            a = q * 1.6
            ctx.new_sub_path(); ctx.arc(x + 3 * math.cos(a), y - 4 + 2.5 * math.sin(a), 3.6, 0, 6.3)
        ink(ctx, hx('#80b918'), 0.8)
        return True
    if kind == 'bucket':
        wob_path(ctx, [(x - 5, y - 2), (x + 5, y - 2), (x + 4, y + 8), (x - 4, y + 8)], sd + 80, 0.2); ink(ctx, hx('#48cae4'), 1)
        return True
    if kind == 'balloons':
        for q, col in enumerate(('#e63946', '#ffd60a', '#3a86ff', '#ff70a6', '#90be6d')):
            bx_, by_ = x - 14 + q * 7, y - 34 - (q % 2) * 7 + 1.5 * math.sin(t * 2 + q)
            ctx.move_to(x, y); ctx.line_to(bx_, by_ + 5); ctx.set_source_rgba(*INKC, 0.6); ctx.set_line_width(0.6); ctx.stroke()
            ctx.save(); ctx.translate(bx_, by_); ctx.scale(1, 1.2); ctx.arc(0, 0, 4.4, 0, 6.3); ctx.restore(); ink(ctx, hx(col), 0.8)
        return True
    return False

# ---------------------------------------------------------------- the doubloon
def doubloon(c, x, y, r, t=0.0, pic=None, glow=0.0, a=1.0):
    c.save(); c.translate(x, y)
    if glow > 0:
        import cairocffi as cairo
        g = cairo.RadialGradient(0, 0, r * 0.5, 0, 0, r * 2.6)
        g.add_color_stop_rgba(0, 1, 0.85, 0.3, 0.55 * glow); g.add_color_stop_rgba(1, 1, 0.85, 0.3, 0)
        c.arc(0, 0, r * 2.6, 0, 6.3); c.set_source(g); c.fill()
    c.arc(0, 0, r, 0, 6.3); c.set_source_rgba(*GOLD, a); c.fill_preserve()
    c.set_source_rgba(*GOLD_D, a); c.set_line_width(max(0.8, r * 0.12)); c.stroke()
    c.arc(0, 0, r * 0.74, 0, 6.3); c.set_source_rgba(*GOLD_D, a * 0.8); c.set_line_width(max(0.5, r * 0.05)); c.stroke()
    for q in range(16):
        ang = q * math.pi / 8
        c.new_sub_path(); c.arc(r * 0.87 * math.cos(ang), r * 0.87 * math.sin(ang), max(0.3, r * 0.035), 0, 6.3)
    c.set_source_rgba(*GOLD_D, a); c.fill()
    lw = max(0.6, r * 0.07)
    if pic == 'snowflake':
        c.set_source_rgba(1, 1, 1, a); c.set_line_width(lw * 1.2)
        for q in range(6):
            ang = q * math.pi / 3
            ex, ey = r * 0.6 * math.cos(ang), r * 0.6 * math.sin(ang)
            c.move_to(0, 0); c.line_to(ex, ey)
            for s_ in (-1, 1):
                mx, my = r * 0.36 * math.cos(ang), r * 0.36 * math.sin(ang)
                c.move_to(mx, my); c.line_to(mx + r * 0.16 * math.cos(ang + s_ * 0.9), my + r * 0.16 * math.sin(ang + s_ * 0.9))
        c.stroke()
        c.set_source_rgba(*hx('#3a86ff'), a); c.set_line_width(lw * 0.5)
        for q in range(6):
            ang = q * math.pi / 3
            c.move_to(0, 0); c.line_to(r * 0.6 * math.cos(ang), r * 0.6 * math.sin(ang))
        c.stroke()
    elif pic == 'fish':
        # S2E2 clue: a fish (leads to the aquarium)
        c.save(); c.scale(r, r)
        c.move_to(-0.42, 0); c.curve_to(-0.25, -0.32, 0.2, -0.34, 0.38, 0); c.curve_to(0.2, 0.34, -0.25, 0.32, -0.42, 0)
        c.close_path(); c.set_source_rgba(*hx('#48cae4'), a); c.fill_preserve()
        c.set_source_rgba(*hx('#0077b6'), a); c.set_line_width(0.05); c.stroke()
        c.move_to(0.36, 0); c.line_to(0.6, -0.22); c.line_to(0.6, 0.22); c.close_path()
        c.set_source_rgba(*hx('#0077b6'), a); c.fill()
        c.arc(-0.24, -0.05, 0.06, 0, 6.3); c.set_source_rgba(1, 1, 1, a); c.fill()
        c.arc(-0.24, -0.05, 0.03, 0, 6.3); c.set_source_rgba(0, 0, 0, a); c.fill()
        for q in range(3):
            c.new_sub_path(); c.arc(-0.5 - q * 0.04, -0.3 - q * 0.14, 0.04 + q * 0.015, 0, 6.3)
        c.set_source_rgba(1, 1, 1, a * 0.9); c.set_line_width(0.03); c.stroke()
        c.restore()
    elif pic == 'market':
        # S2E3 clue: a pumpkin and two apples (leads to the food market)
        c.save(); c.scale(r, r)
        for dx_ in (-0.17, 0.0, 0.17):
            c.save(); c.translate(dx_, 0.02); c.scale(0.55, 1); c.arc(0, 0, 0.3, 0, 6.3); c.restore()
            c.set_source_rgba(*hx('#f77f00'), a); c.fill_preserve(); c.set_source_rgba(*hx('#9c4a00'), a); c.set_line_width(0.03); c.stroke()
        c.rectangle(-0.035, -0.36, 0.07, 0.1); c.set_source_rgba(*hx('#386641'), a); c.fill()
        for ax, ay in ((-0.42, 0.26), (0.42, 0.26)):
            c.arc(ax, ay, 0.17, 0, 6.3); c.set_source_rgba(*hx('#d62828'), a); c.fill_preserve()
            c.set_source_rgba(*hx('#7d0000'), a); c.set_line_width(0.025); c.stroke()
            c.move_to(ax, ay - 0.15); c.line_to(ax + 0.03, ay - 0.24); c.set_source_rgba(*hx('#582f0e'), a); c.set_line_width(0.03); c.stroke()
            c.save(); c.translate(ax + 0.08, ay - 0.2); c.rotate(-0.5); c.scale(1, 0.5); c.arc(0, 0, 0.06, 0, 6.3); c.restore()
            c.set_source_rgba(*hx('#55a630'), a); c.fill()
        c.restore()
    elif pic == 'book':
        # S2E4 clue: an open book (leads to the library)
        c.save(); c.scale(r, r)
        for s_ in (-1, 1):
            c.move_to(0, -0.22); c.curve_to(s_ * 0.18, -0.3, s_ * 0.4, -0.3, s_ * 0.52, -0.22)
            c.line_to(s_ * 0.52, 0.3); c.curve_to(s_ * 0.4, 0.22, s_ * 0.18, 0.22, 0, 0.3); c.close_path()
            c.set_source_rgba(*hx('#fdf6e3'), a); c.fill_preserve(); c.set_source_rgba(*hx('#6b3e26'), a); c.set_line_width(0.04); c.stroke()
            for q in range(4):
                yy = -0.12 + q * 0.1
                c.move_to(s_ * 0.1, yy); c.line_to(s_ * 0.42, yy)
            c.set_source_rgba(*hx('#8d99ae'), a); c.set_line_width(0.025); c.stroke()
        c.move_to(-0.56, 0.3); c.curve_to(-0.3, 0.4, -0.1, 0.36, 0, 0.36); c.curve_to(0.1, 0.36, 0.3, 0.4, 0.56, 0.3)
        c.set_source_rgba(*hx('#9d0208'), a); c.set_line_width(0.08); c.stroke()
        c.move_to(0, -0.22); c.line_to(0, 0.32); c.set_source_rgba(*hx('#6b3e26'), a); c.set_line_width(0.04); c.stroke()
        c.restore()
    elif pic == 'anchor':
        # S2E5 clue: a ship's anchor (leads to the harbour)
        c.save(); c.scale(r, r)
        col = hx('#1d3557')
        c.set_source_rgba(*col, a); c.set_line_width(0.09); c.set_line_cap(cairo_round())
        c.move_to(0, -0.36); c.line_to(0, 0.42); c.stroke()
        c.move_to(-0.24, -0.2); c.line_to(0.24, -0.2); c.stroke()
        c.arc(0, -0.45, 0.1, 0, 6.3); c.set_line_width(0.07); c.stroke()
        c.set_line_width(0.09)
        c.arc(0, 0.04, 0.4, math.pi * 0.12, math.pi * 0.88); c.stroke()
        for s_ in (-1, 1):
            ex, ey = s_ * 0.4 * math.cos(math.pi * 0.12), 0.04 + 0.4 * math.sin(math.pi * 0.12)
            c.move_to(ex, ey); c.line_to(ex + s_ * 0.12, ey - 0.12); c.line_to(ex - s_ * 0.04, ey - 0.1); c.close_path(); c.fill()
        c.set_line_cap(0)
        c.restore()
    else:
        # a stamped skull and crossbones
        c.set_source_rgba(*GOLD_D, a); c.set_line_width(lw)
        c.move_to(-r * 0.42, r * 0.38); c.line_to(r * 0.42, -r * 0.05); c.move_to(r * 0.42, r * 0.38); c.line_to(-r * 0.42, -r * 0.05)
        c.stroke()
        c.arc(0, -r * 0.15, r * 0.26, 0, 6.3); c.fill()
        c.set_source_rgba(*GOLD, a)
        for ex in (-0.1, 0.1):
            c.new_sub_path(); c.arc(r * ex, -r * 0.17, r * 0.06, 0, 6.3)
        c.fill()
    sh = 0.5 + 0.5 * math.sin(t * 5)
    c.move_to(-r * 0.55, -r * 0.35); c.line_to(-r * 0.25, -r * 0.65)
    c.set_source_rgba(1, 1, 0.9, a * (0.4 + 0.5 * sh)); c.set_line_width(max(0.6, r * 0.1)); c.stroke()
    c.restore()

# ---------------------------------------------------------------- Squawk and the animals
PARROT = dict(body=hx('#2b9348'), head=hx('#e63946'), wing=hx('#1e6f3a'), tip=hx('#3a86ff'), tail=hx('#e63946'), beak=hx('#ffd166'))

def parrot(c, x, y, s, t, mode='perch', facing=1, has=False, col=None, sd=0):
    """Squawk (or another bird with col=...): green body, red head, yellow beak. Feet at (x, y)."""
    p = dict(PARROT); p.update(col or {})
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    if mode == 'perch':
        bob = 0.6 * math.sin(t * 3.3 + sd)
        shape(c, [(-3, -3), (-7, 10), (-4, 11), (-1, -2)], p['tail'], sd + 1, 0.2, 1.0)
        shape(c, [(-1, -3), (-4, 11), (-1.5, 11.5), (1, -2)], p['tip'], sd + 2, 0.1, 0.9)
        shape(c, ell_pts(0, -8 + bob * 0.3, 5.2, 7.8, 12), p['body'], sd + 3, 0.3, 1.3)
        shape(c, ell_pts(-1.6, -8 + bob * 0.3, 3.4, 5.6, 10), p['wing'], sd + 4, 0.2, 1.0)
        c.move_to(-3.5, -4); c.line_to(-1, -3.2); c.set_source_rgb(*p['tip']); c.set_line_width(1.2); c.stroke()
        hy = -16 + bob
        shape(c, ell_pts(1, hy, 4.6, 4.4, 12), p['head'], sd + 5, 0.2, 1.3)
        shape(c, [(4.5, hy - 1.5), (8.8, hy + 0.5), (5.5, hy + 3.5)], p['beak'], sd + 6, 0.1, 1.0)
        c.arc(2.6, hy - 1.2, 1.5, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
        c.arc(2.9, hy - 1.1, 0.75, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        c.move_to(-1.5, 0); c.line_to(-2, 1.5); c.move_to(1.5, 0); c.line_to(2, 1.5)
        c.set_source_rgb(*hx('#6c757d')); c.set_line_width(1.1); c.stroke()
        if has == 'clip':
            hairclip(c, 9.5, hy + 2.5, 1.0, t)
        elif has == 'shell':
            shell(c, 9.5, hy + 3.0, 1.1, t)
        elif has == 'teapot':
            teapot(c, 10.5, hy + 5.0, 0.9, t)
        elif has:
            doubloon(c, 9.5, hy + 2.5, 2.8, t)
    else:
        fl = math.sin(t * 22 + sd)
        shape(c, [(-5, -1), (-14, 3), (-13, 0.5), (-5, -4)], p['tail'], sd + 1, 0.2, 1.0)
        shape(c, ell_pts(0, -3, 7.5, 4.2, 12), p['body'], sd + 3, 0.3, 1.3)
        wy = -3 - 9 * fl
        shape(c, [(-3, -4), (3, -4), (1, wy - 2), (-6, wy)], p['wing'], sd + 4, 0.2, 1.0)
        c.move_to(-6, wy); c.line_to(1, wy - 2); c.set_source_rgb(*p['tip']); c.set_line_width(1.5); c.stroke()
        shape(c, ell_pts(7.5, -5, 4.2, 4, 10), p['head'], sd + 5, 0.2, 1.3)
        shape(c, [(10.5, -6.5), (14.5, -4.5), (11, -2.5)], p['beak'], sd + 6, 0.1, 1.0)
        c.arc(8.6, -6.2, 1.4, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
        c.arc(8.9, -6.1, 0.7, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
        if has == 'clip':
            hairclip(c, 15, -3, 1.0, t)
        elif has == 'shell':
            shell(c, 15, -2.5, 1.1, t)
        elif has == 'teapot':
            teapot(c, 16, 0.5, 0.9, t)
        elif has:
            doubloon(c, 15, -3, 2.8, t)
    c.restore()

def hairclip(c, x, y, s, t=0.0):
    """S2E2: a skater's glittery pink hairclip (Squawk's loot)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(-3.2, -1.4); c.line_to(3.2, -1.4); c.line_to(2.6, 1.4); c.line_to(-2.6, 1.4); c.close_path()
    c.set_source_rgb(*hx('#ff4fa3')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.5); c.stroke()
    for q in range(3):
        k = 0.5 + 0.5 * math.sin(t * 9 + q * 2.1)
        c.new_sub_path(); c.arc(-1.8 + q * 1.8, 0, 0.45 + 0.35 * k, 0, 6.3)
    c.set_source_rgb(1, 1, 0.85); c.fill()
    c.restore()

def shell(c, x, y, s, t=0.0):
    """S2E3: a shiny pearly scallop shell (Squawk's loot at the aquarium gift shop)."""
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(0, 2.4)
    for q in range(6):
        a0 = math.pi + q * math.pi / 6; a1 = a0 + math.pi / 6
        c.line_to(3.6 * math.cos(a0 + 0.26) * 1.0, 2.4 + 4.6 * math.sin(a0 + 0.26) * 1.0 - 0.6 * (q % 2 == 0))
    c.line_to(3.6, 1.6); c.close_path()
    c.set_source_rgb(*hx('#ffd6e8')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.45); c.stroke()
    c.set_source_rgba(*hx('#e5989b'), 0.9); c.set_line_width(0.35)
    for q in range(5):
        a = math.pi + (q + 0.5) * math.pi / 5
        c.move_to(0, 2.4); c.line_to(3.2 * math.cos(a), 2.4 + 4.0 * math.sin(a))
    c.stroke()
    c.rectangle(-1.2, 2.0, 2.4, 1.0); c.set_source_rgb(*hx('#f4acb7')); c.fill()
    k = 0.5 + 0.5 * math.sin(t * 8)
    c.new_sub_path(); c.arc(-1.2, -0.6, 0.5 + 0.5 * k, 0, 6.3); c.set_source_rgba(1, 1, 0.92, 0.6 + 0.4 * k); c.fill()
    c.restore()

def dolphin(c, x, y, s, ang=0.0, col=None, sd=0):
    """A side-view dolphin centred on (x, y), nose along +x, rotated by ang."""
    col = col or hx('#8fa3b8')
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    shape(c, [(-14, 0), (-6, -4.5), (6, -4.6), (12, -2), (17, -1), (12, 1.2), (4, 3.4), (-8, 2.6)], col, sd, 0.2, 1.2)
    shape(c, [(-1, -4.4), (-4, -9), (3, -4.6)], col, sd + 1, 0.1, 1.0)
    shape(c, [(-13, 0), (-19, -4.5), (-17, 0), (-19, 4.5)], col, sd + 2, 0.1, 1.0)
    c.move_to(-6, 1.6); c.curve_to(0, 3.4, 8, 2.6, 12, 0.8); c.set_source_rgba(1, 1, 1, 0.55); c.set_line_width(1.2); c.stroke()
    c.arc(9.5, -1.8, 0.8, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    c.restore()

def shark(c, x, y, s, facing=1, sd=0, t=0.0):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    sw = 0.15 * math.sin(t * 4 + sd)
    shape(c, [(-20, 0), (-8, -5), (8, -5.5), (18, -1.5), (21, 0.5), (16, 2.5), (4, 4.5), (-10, 3.2)], hx('#6c7a89'), sd, 0.2, 1.2)
    shape(c, [(-2, -5.2), (-6, -12), (4, -5.4)], hx('#5a6775'), sd + 1, 0.1, 1.0)
    shape(c, [(-19, 0), (-27, -7 + 3 * sw), (-24, 0.5), (-27, 6 + 3 * sw)], hx('#5a6775'), sd + 2, 0.1, 1.0)
    shape(c, [(2, 3), (-3, 8), (6, 4)], hx('#5a6775'), sd + 3, 0.1, 0.9)
    c.move_to(-8, 2.2); c.curve_to(0, 4.2, 10, 3.6, 17, 1.6); c.set_source_rgba(1, 1, 1, 0.5); c.set_line_width(1.4); c.stroke()
    c.arc(13, -1.6, 0.9, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    for q in range(3):
        c.move_to(7 - q * 1.6, -1.5); c.line_to(6.4 - q * 1.6, 1.5)
    c.set_source_rgba(*INKC, 0.6); c.set_line_width(0.5); c.stroke()
    c.restore()

def fish(c, x, y, s, col, facing=1, t=0.0, sd=0):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    w = 0.6 * math.sin(t * 9 + sd)
    c.move_to(-4, 0); c.curve_to(-2, -2.6, 2.5, -2.6, 4.5, 0); c.curve_to(2.5, 2.6, -2, 2.6, -4, 0); c.close_path()
    c.set_source_rgb(*col); c.fill()
    c.move_to(-3.6, 0); c.line_to(-6.6, -2.2 + w); c.line_to(-6.6, 2.2 + w); c.close_path(); c.fill()
    c.arc(2.4, -0.5, 0.55, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    c.restore()

def starfish(c, x, y, s, col, ang=0.0):
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s)
    c.move_to(0, -5)
    for q in range(1, 10):
        r = 5 if q % 2 == 0 else 2.0
        c.line_to(r * math.sin(q * math.pi / 5), -r * math.cos(q * math.pi / 5))
    c.close_path(); c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgba(*INKC, 0.7); c.set_line_width(0.4); c.stroke()
    c.restore()

def crab(c, x, y, s, t=0.0, sd=0):
    c.save(); c.translate(x + 1.5 * math.sin(t * 2 + sd), y); c.scale(s, s)
    c.set_source_rgb(*hx('#e85d04')); c.set_line_width(0.8)
    for q in (-1, 1):
        for k in range(3):
            c.move_to(q * 2, k - 1); c.line_to(q * 4.5, k * 1.4 - 0.5)
        c.stroke()
        c.arc(q * 4.2, -2.6, 1.3, 0, 6.3); c.fill()
    c.save(); c.scale(1, 0.7); c.arc(0, 0, 3, 0, 6.3); c.restore(); c.fill()
    c.restore()

def jelly(c, x, y, s, t=0.0, col=None, sd=0):
    col = col or hx('#ff8fab')
    p = 1 + 0.12 * math.sin(t * 2.4 + sd)
    c.save(); c.translate(x, y + 2 * math.sin(t * 1.2 + sd)); c.scale(s, s)
    c.save(); c.scale(p, 1 / p); c.arc(0, 0, 4, math.pi, 0); c.restore(); c.close_path()
    c.set_source_rgba(*col, 0.8); c.fill()
    c.set_source_rgba(*col, 0.6); c.set_line_width(0.5)
    for q in range(4):
        x0 = -2.4 + q * 1.6
        c.move_to(x0, 0); c.curve_to(x0 + math.sin(t * 3 + q) * 1.2, 3, x0 - math.sin(t * 3 + q) * 1.2, 5, x0, 7.5)
    c.stroke()
    c.restore()

def pigeon(c, x, y, s, t, sd=0, facing=1):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    peck = max(0.0, math.sin(t * 2.5 + sd * 1.7)) ** 6
    shape(c, ell_pts(0, -4, 5, 3.4, 10), hx('#8d99ae'), sd, 0.2, 1.0)
    shape(c, ell_pts(4 + peck, -7.5 + 4 * peck, 2.4, 2.3, 8), hx('#6c7a89'), sd + 1, 0.1, 0.9)
    c.move_to(6 + peck, -7.5 + 4 * peck); c.line_to(8 + peck, -7 + 4 * peck); c.set_source_rgb(*hx('#f4a261')); c.set_line_width(1); c.stroke()
    c.restore()

def gorilla(c, x, y, s, t, mode='sit', sd=0, facing=1):
    """Front-ish gorilla. mode: sit / beat (chest drum) / eat / walk."""
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    fur, face = hx('#2f2f35'), hx('#6c6670')
    shadow_ell(c, 0, 1, 22, 5)
    ph = t * 2 + sd
    bob = 0.8 * math.sin(ph * 2) if mode == 'walk' else 0
    for sx in (-1, 1):
        shape(c, ell_pts(sx * 10, -6, 8, 7, 10), fur, sd + 1 + sx, 0.4, 1.6)
    shape(c, ell_pts(0, -22 + bob, 17, 17, 16), fur, sd + 3, 0.6, 1.8)
    shape(c, ell_pts(0, -24 + bob, 9, 8, 12), hx('#46464e'), sd + 4, 0.3, 1.0)
    hy = -44 + bob
    shape(c, ell_pts(0, hy, 9.5, 9, 14), fur, sd + 5, 0.4, 1.6)
    shape(c, ell_pts(0, hy + 2.5, 6.5, 5.5, 12), face, sd + 6, 0.2, 1.0)
    for ex in (-2.6, 2.6):
        c.new_sub_path(); c.arc(ex, hy, 1.0, 0, 6.3)
    c.set_source_rgb(*INKC); c.fill()
    c.arc(-1.2, hy + 3.5, 0.7, 0, 6.3); c.fill(); c.arc(1.2, hy + 3.5, 0.7, 0, 6.3); c.fill()
    if mode == 'beat':
        k = math.sin(t * 14 + sd)
        hands = [(-7, -30 + 3 * k), (7, -30 - 3 * k)]
    elif mode == 'eat':
        k = max(0.0, math.sin(t * 1.6 + sd)) ** 2
        hands = [(-16, -6), (6, -24 - 14 * k)]
    else:
        hands = [(-19, -2 + bob), (19, -2 - bob)]
    for sx, (hx_, hy_) in zip((-1, 1), hands):
        c.move_to(sx * 14, -32 + bob); c.line_to(hx_, hy_)
        c.set_source_rgb(*INKC); c.set_line_width(10); c.stroke()
        c.move_to(sx * 14, -32 + bob); c.line_to(hx_, hy_)
        c.set_source_rgb(*fur); c.set_line_width(8); c.stroke()
    if mode == 'eat':
        held(c, 'banana', hands[1][0], hands[1][1], {}, sd, t)
    c.restore()

def giraffe(c, x, y, s, t, sd=0, facing=1, reach=0.0):
    """Side-view giraffe, feet at (x, y). reach 0..1 bends the neck toward a feeding platform."""
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    hide, spot = hx('#f4c95d'), hx('#a0522d')
    shadow_ell(c, 0, 1, 26, 5)
    sw = math.sin(t * 1.5 + sd) * 2
    for k, lx in enumerate((-16, -10, 12, 18)):
        c.move_to(lx, -48); c.line_to(lx + (sw if k % 2 else -sw) * 0.3, 0)
        c.set_source_rgb(*INKC); c.set_line_width(5); c.stroke()
        c.move_to(lx, -48); c.line_to(lx + (sw if k % 2 else -sw) * 0.3, 0)
        c.set_source_rgb(*hide); c.set_line_width(3.4); c.stroke()
    c.move_to(-22, -56); c.curve_to(-30, -50, -32, -40, -30, -34); c.set_source_rgb(*INKC); c.set_line_width(1.4); c.stroke()
    shape(c, ell_pts(0, -56, 25, 12, 16), hide, sd + 1, 0.4, 1.6)
    # neck: from the shoulders up and forward; reach tilts it toward the platform
    ang = -1.25 + 0.55 * reach + 0.06 * math.sin(t * 0.9 + sd)
    L = 70
    nx, ny = 18 + L * math.cos(ang), -60 + L * math.sin(ang)
    c.move_to(14, -62); c.line_to(nx, ny); c.set_source_rgb(*INKC); c.set_line_width(13); c.stroke()
    c.move_to(14, -62); c.line_to(nx, ny); c.set_source_rgb(*hide); c.set_line_width(11); c.stroke()
    c.save(); c.rectangle(-30, -75, 60, 25); c.clip()
    for (px, py) in ((-14, -60), (-2, -64), (10, -58), (-8, -52), (4, -50), (16, -54)):
        c.new_sub_path(); c.arc(px, py, 3.2, 0, 6.3)
    c.set_source_rgb(*spot); c.fill(); c.restore()
    for q in range(4):
        k = (q + 0.5) / 4
        c.new_sub_path(); c.arc(14 + (nx - 14) * k, -62 + (ny + 62) * k, 2.4, 0, 6.3)
    c.set_source_rgb(*spot); c.fill()
    c.save(); c.translate(nx, ny); c.rotate(ang + 1.3)
    shape(c, ell_pts(4, 0, 8, 4.6, 12), hide, sd + 2, 0.2, 1.3)
    for ox in (-1, 3):
        c.move_to(ox, -3); c.line_to(ox - 1, -8); c.set_source_rgb(*INKC); c.set_line_width(1.5); c.stroke()
        c.arc(ox - 1, -8.5, 1.3, 0, 6.3); c.fill()
    c.arc(4, -1.5, 0.9, 0, 6.3); c.fill()
    chew = 0.6 * math.sin(t * 8 + sd) if reach > 0.5 else 0
    c.move_to(9, 2 + chew); c.line_to(12, 1.5); c.set_line_width(0.9); c.stroke()
    c.restore()
    c.restore()

def elephant(c, x, y, s, t, sd=0, facing=1, spray=False):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    g = hx('#9a9a9f')
    shadow_ell(c, 0, 1, 34, 6)
    sw = math.sin(t * 1.2 + sd) * 1.5
    for k, lx in enumerate((-22, -10, 10, 22)):
        shape(c, rect_pts(lx - 5, -26 + (sw if k % 2 else -sw) * 0.2, 10, 26, 6), tuple(q * (0.9 if k in (0, 2) else 1) for q in g), sd + k, 0.2, 1.3)
    shape(c, ell_pts(0, -34, 32, 18, 16), g, sd + 5, 0.5, 1.8)
    c.move_to(-30, -38); c.line_to(-36, -24); c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
    shape(c, ell_pts(30, -40, 13, 12, 14), g, sd + 6, 0.3, 1.6)
    flap = 1 + 0.12 * math.sin(t * 3 + sd)
    shape(c, ell_pts(24, -40, 9 * flap, 11, 12), tuple(q * 0.88 for q in g), sd + 7, 0.3, 1.3)
    tr = math.sin(t * 1.4 + sd) * 0.4 + (-1.1 if spray else 0)
    pts = [(38, -40), (42 + 6 * math.cos(tr), -24 + 6 * math.sin(tr)), (44 + 10 * math.cos(tr), -12 + 12 * math.sin(tr))]
    c.move_to(*pts[0]); c.curve_to(*pts[1], *pts[1], *pts[2])
    c.set_source_rgb(*INKC); c.set_line_width(7); c.stroke()
    c.move_to(*pts[0]); c.curve_to(*pts[1], *pts[1], *pts[2]); c.set_source_rgb(*g); c.set_line_width(5); c.stroke()
    c.arc(34, -44, 1.3, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    if spray:
        for q in range(9):
            k = ((t * 1.8 + q / 9) % 1.0)
            ex, ey = pts[2]
            c.new_sub_path(); c.arc(ex + 4 + 34 * k, ey - 40 * k + 46 * k * k, 1.6 + k, 0, 6.3)
        c.set_source_rgba(0.6, 0.85, 1, 0.8); c.fill()
    c.restore()

def penguin(c, x, y, s, t, sd=0, facing=1, mode='stand'):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    if mode == 'swim':
        k = math.sin(t * 3 + sd)
        c.save(); c.scale(1, 0.55); c.arc(0, 0, 8, 0, 6.3); c.restore()
        c.set_source_rgba(1, 1, 1, 0.35); c.set_line_width(1); c.stroke()
        shape(c, ell_pts(0, -1, 6, 2.6, 10), hx('#1b1b1f'), sd, 0.1, 0.9)
        c.arc(4.5, -2, 2.2, 0, 6.3); c.set_source_rgb(*hx('#1b1b1f')); c.fill()
        c.move_to(6, -2); c.line_to(8.5 + 0.5 * k, -1.5); c.set_source_rgb(*hx('#f4a261')); c.set_line_width(1.2); c.stroke()
        c.restore(); return
    wad = 0.18 * math.sin(t * 7 + sd) if mode == 'walk' else 0.04 * math.sin(t * 2 + sd)
    c.rotate(wad)
    shadow_ell(c, 0, 1, 6, 2)
    shape(c, ell_pts(0, -8, 5.2, 8, 12), hx('#1b1b1f'), sd, 0.2, 1.0)
    shape(c, ell_pts(0.8, -7, 3.4, 6.2, 10), hx('#f8f9fa'), sd + 1, 0.1, 0.6)
    c.arc(0, -16, 3.6, 0, 6.3); c.set_source_rgb(*hx('#1b1b1f')); c.fill()
    c.arc(1.3, -16.6, 0.8, 0, 6.3); c.set_source_rgb(1, 1, 1); c.fill()
    c.move_to(3, -15.5); c.line_to(5.6, -15); c.set_source_rgb(*hx('#f4a261')); c.set_line_width(1.4); c.stroke()
    c.move_to(-2, 0); c.line_to(-3.5, 0.5); c.move_to(2, 0); c.line_to(3.5, 0.5); c.stroke()
    c.restore()

def flamingo(c, x, y, s, t, sd=0, facing=1):
    c.save(); c.translate(x, y); c.scale(s * facing, s)
    pk = hx('#ff8fab')
    c.move_to(0, -14); c.line_to(0, 0); c.set_source_rgb(*hx('#e5989b')); c.set_line_width(1.2); c.stroke()
    c.move_to(0, -8); c.line_to(-3, -10); c.line_to(0, -12); c.stroke()
    shape(c, ell_pts(-1, -17, 6, 3.6, 10), pk, sd, 0.2, 1.0)
    dip = max(0.0, math.sin(t * 0.8 + sd)) ** 3
    hx_, hy_ = 5, -29 + 16 * dip
    c.move_to(4, -18); c.curve_to(8, -24, 2, -26, hx_, hy_); c.set_source_rgb(*INKC); c.set_line_width(2.6); c.stroke()
    c.move_to(4, -18); c.curve_to(8, -24, 2, -26, hx_, hy_); c.set_source_rgb(*pk); c.set_line_width(1.6); c.stroke()
    c.arc(hx_, hy_, 2, 0, 6.3); c.set_source_rgb(*pk); c.fill()
    c.move_to(hx_ + 1.5, hy_); c.line_to(hx_ + 4, hy_ + 2); c.set_source_rgb(*INKC); c.set_line_width(1.3); c.stroke()
    c.restore()

def monkey(c, x, y, s, t, sd=0, facing=1, hat=None, swing=0.0):
    """A cheeky monkey hanging by one arm from (x, y) (the branch). hat: draw a police hat on its head."""
    c.save(); c.translate(x, y); c.scale(s * facing, s); c.rotate(swing)
    fur, face = hx('#7f5539'), hx('#e6ccb2')
    c.move_to(0, 0); c.line_to(0, 16); c.set_source_rgb(*INKC); c.set_line_width(4.6); c.stroke()
    c.move_to(0, 0); c.line_to(0, 16); c.set_source_rgb(*fur); c.set_line_width(3.2); c.stroke()
    c.move_to(-4, 34); c.curve_to(-16, 40, -20, 26, -12, 20); c.set_source_rgb(*INKC); c.set_line_width(3.2); c.stroke()
    c.move_to(-4, 34); c.curve_to(-16, 40, -20, 26, -12, 20); c.set_source_rgb(*fur); c.set_line_width(2); c.stroke()
    shape(c, ell_pts(0, 27, 7, 10, 12), fur, sd, 0.3, 1.3)
    for sx in (-1, 1):
        c.move_to(sx * 3, 35); c.line_to(sx * 5, 44); c.set_source_rgb(*INKC); c.set_line_width(4.4); c.stroke()
        c.move_to(sx * 3, 35); c.line_to(sx * 5, 44); c.set_source_rgb(*fur); c.set_line_width(3); c.stroke()
    c.move_to(5, 20); c.line_to(10, 28); c.set_source_rgb(*INKC); c.set_line_width(4.4); c.stroke()
    c.move_to(5, 20); c.line_to(10, 28); c.set_source_rgb(*fur); c.set_line_width(3); c.stroke()
    for sx in (-1, 1):
        shape(c, ell_pts(sx * 8, 13, 3, 3, 8), face, sd + 2 + sx, 0.1, 1.0)
    shape(c, ell_pts(0, 13, 7, 6.6, 12), fur, sd + 1, 0.2, 1.3)
    shape(c, ell_pts(0.5, 14.5, 4.8, 4.2, 10), face, sd + 4, 0.1, 0.9)
    for ex in (-1.8, 2.2):
        c.new_sub_path(); c.arc(ex, 13, 0.9, 0, 6.3)
    c.set_source_rgb(*INKC); c.fill()
    c.arc(0.4, 16.2, 1.6, 0.2, math.pi - 0.2); c.set_line_width(0.8); c.stroke()
    if hat:
        c.save(); c.translate(0, 6.5); c.rotate(-0.2)
        shape(c, ell_pts(0, 0, 8.5, 4, 10), hx('#1d2c5e'), sd + 9, 0.1, 1.0)
        c.rectangle(-7, 0, 14, 1.8); c.set_source_rgb(1, 1, 1); c.fill()
        c.restore()
    c.restore()


# ---------------------------------------------------------------- S2E4 food market props
def teapot(c, x, y, s, t=0.0, col=None):
    """S2E4: a shiny silver teapot (Squawk's loot at the antiques stall). Base at (x, y)."""
    col = col or hx('#ced4da')
    c.save(); c.translate(x, y); c.scale(s, s)
    c.move_to(3.4, -3.4); c.curve_to(6, -4, 6.5, -7, 8, -8); c.set_source_rgb(*INKC); c.set_line_width(1.6); c.stroke()
    c.move_to(3.4, -3.4); c.curve_to(6, -4, 6.5, -7, 8, -8); c.set_source_rgb(*col); c.set_line_width(0.9); c.stroke()
    c.arc(-4.2, -3.6, 2.2, math.pi * 0.5, math.pi * 1.5); c.set_source_rgb(*INKC); c.set_line_width(1.0); c.stroke()
    c.save(); c.translate(0, -3.4); c.scale(1, 0.82); c.arc(0, 0, 4.2, 0, 6.3); c.restore()
    c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
    c.rectangle(-2.2, -7.4, 4.4, 1.0); c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.4); c.stroke()
    c.arc(0, -8.0, 0.9, 0, 6.3); c.set_source_rgb(*hx('#ffd166')); c.fill()
    k = 0.5 + 0.5 * math.sin(t * 8)
    c.new_sub_path(); c.arc(-1.6, -4.6, 0.6 + 0.6 * k, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.6 + 0.4 * k); c.fill()
    c.restore()

def cheese(c, x, y, r, col=None, bite=False, wedge=False, sd=0):
    """A top-down-ish wheel of cheese (ellipse with a rind). bite: a chunk taken out of the front."""
    col = col or hx('#ffd166')
    c.save(); c.translate(x, y)
    c.save(); c.scale(1, 0.55); c.arc(0, r * 0.35, r, 0, math.pi); c.restore()
    c.set_source_rgb(*hx('#e09f3e')); c.fill()
    c.save(); c.scale(1, 0.55); c.arc(0, 0, r, 0, 6.3); c.restore()
    c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(max(0.6, r * 0.08)); c.stroke()
    if wedge:
        c.move_to(0, 0); c.line_to(r, 0); c.line_to(r * 0.7, r * 0.4); c.close_path(); c.set_source_rgb(*hx('#e09f3e')); c.fill()
    if bite:
        for q in range(3):
            c.new_sub_path(); c.arc(-r * 0.25 + q * r * 0.25, r * 0.5, r * 0.18, 0, 6.3)
        c.set_source_rgb(*hx('#c9a36a')); c.fill()
    c.restore()

def melon(c, x, y, r, col=None, ang=0.0):
    """A striped watermelon-green melon, rolling (ang)."""
    col = col or hx('#52b788')
    c.save(); c.translate(x, y); c.rotate(ang)
    c.arc(0, 0, r, 0, 6.3); c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(max(0.6, r * 0.1)); c.stroke()
    c.set_source_rgb(*hx('#1b4332')); c.set_line_width(max(0.5, r * 0.12))
    for q in (-0.55, 0, 0.55):
        c.move_to(q * r, -r * 0.92); c.curve_to(q * r * 1.5, -r * 0.3, q * r * 1.5, r * 0.3, q * r, r * 0.92)
    c.stroke()
    c.arc(-r * 0.35, -r * 0.4, r * 0.18, 0, 6.3); c.set_source_rgba(1, 1, 1, 0.35); c.fill()
    c.restore()

def cairo_round():
    import cairocffi as cairo
    return cairo.LINE_CAP_ROUND

def owl(c, x, y, s, t=0.0, col=None, sd=0):
    """S2E5: a carved wooden owl statue (a bird decoy on top of a bookcase). Feet at (x, y)."""
    col = col or hx('#8d6e4f')
    c.save(); c.translate(x, y); c.scale(s, s)
    shape(c, ell_pts(0, -8, 5.6, 8.4, 12), col, sd + 1, 0.2, 1.2)
    shape(c, ell_pts(0, -5, 3.4, 4.6, 10), hx('#d4a373'), sd + 2, 0.1, 0.8)
    for ex in (-2.3, 2.3):
        c.arc(ex, -12.5, 2.1, 0, 6.3); c.set_source_rgb(*hx('#ffd166')); c.fill_preserve()
        c.set_source_rgb(*INKC); c.set_line_width(0.6); c.stroke()
        c.arc(ex, -12.5, 0.9, 0, 6.3); c.set_source_rgb(*INKC); c.fill()
    c.move_to(-4.5, -15.5); c.line_to(-5.5, -19); c.line_to(-2.5, -16.5); c.move_to(4.5, -15.5); c.line_to(5.5, -19); c.line_to(2.5, -16.5)
    c.set_source_rgb(*col); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.5); c.stroke()
    c.move_to(-0.9, -11); c.line_to(0.9, -11); c.line_to(0, -9.2); c.close_path(); c.set_source_rgb(*hx('#e09f3e')); c.fill()
    c.restore()
