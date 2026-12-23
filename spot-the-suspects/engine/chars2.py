"""Character drawing v2: people with actions, crook features, pets."""
import math
import cairocffi as cairo
from base import rrect, fill_stroke, hx, INK, RED, YEL, WHITE, SKINS, text, BODY_FONT, ground_shadow

SHIRTS = {'purple': hx('#8e44ad'), 'red': hx('#e63946'), 'blue': hx('#3a86ff'),
          'green': hx('#2a9d8f'), 'yellow': hx('#f4c430'), 'grey': hx('#7d8597'),
          'pink': hx('#ff70a6'), 'orange': hx('#ff8c1a'), 'navy': hx('#1d2c5e'),
          'white': hx('#f1f1f1'), 'brown': hx('#8a5a3b'), 'beige': hx('#d8c29d'),
          'black': hx('#2a2a33'), 'teal': hx('#118ab2'), 'hivis': hx('#d4f20f'),
          'maroon': hx('#7a1f3d'), 'lilac': hx('#a78bfa'), 'olive': hx('#6b7f3a')}
STRIPES = {'bw': (hx('#f4f4f4'), hx('#1f1f26')), 'rb': (hx('#e63946'), hx('#1f1f26')),
           'bluew': (hx('#f4f4f4'), hx('#3a86ff')), 'redw': (hx('#f4f4f4'), hx('#e63946')),
           'navyw': (hx('#f4f4f4'), hx('#1d2c5e')), 'gy': (hx('#2a9d8f'), hx('#f4c430'))}
HATC = {'orange': hx('#ff7b00'), 'red': hx('#d62828'), 'blue': hx('#1d4ed8'),
        'green': hx('#2d6a4f'), 'black': hx('#22222b'), 'pink': hx('#ff4d8d'),
        'yellow': hx('#ffcc00'), 'white': hx('#f4f4f4'), 'navy': hx('#14213d'), 'grey': hx('#6b7280'),
        'brown': hx('#7a4e2d'), 'beige': hx('#cdb58b')}
PANTS = [hx(c) for c in ['#2f3e5c', '#3d3d3d', '#5c4a3a', '#24324a', '#6b7280', '#4a5d3a']]
CASEC = [hx(c) for c in ['#e63946', '#3a86ff', '#2a9d8f', '#ffb703', '#8338ec', '#444b59', '#fb5607', '#06d6a0']]
HAIR = {'red': hx('#c1440e'), 'black': hx('#16161a'), 'brown': hx('#5a3825'),
        'blonde': hx('#e0b84a'), 'grey': hx('#a7a9ac'), 'pink': hx('#ff8fab')}
GOLD = hx('#f5c518')
STUB = (0.2, 0.22, 0.3)


def _arm(ctx, sx, sy, hx_, hy_, col, skin, lw=18):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(sx, sy); ctx.line_to(hx_, hy_)
    ctx.set_source_rgb(*INK); ctx.set_line_width(lw + 7); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(lw); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    ctx.arc(hx_, hy_, 9.5, 0, 6.3); fill_stroke(ctx, skin, 3)


# ---------------- head ----------------
def draw_head(ctx, f, t=0.0, blink=False, closed=False):
    lw = 4.0
    hair = HAIR.get(f.get('hairc', 'brown'), HAIR['brown'])
    style = f.get('hair', 'short')
    if style == 'bob':
        ctx.move_to(-50, 26); ctx.line_to(-50, -10)
        ctx.arc(0, -10, 50, math.pi, 2 * math.pi)
        ctx.line_to(50, 26); ctx.close_path()
        fill_stroke(ctx, hair, lw)
    elif style == 'long':
        ctx.move_to(-46, 50); ctx.curve_to(-60, 0, -52, -50, 0, -48)
        ctx.curve_to(52, -50, 60, 0, 46, 50); ctx.close_path()
        fill_stroke(ctx, hair, lw)
    elif style == 'bun':
        ctx.arc(0, -46, 17, 0, 6.3); fill_stroke(ctx, hair, 3)
    if f.get('earrings'):
        for ex in (-37, 37):
            ctx.arc(ex, 14, 7, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.set_line_width(3.5); ctx.stroke()
    ctx.arc(0, 0, 38, 0, 2 * math.pi)
    fill_stroke(ctx, f['skin'], lw)
    if f.get('stubble'):
        ctx.save(); ctx.arc(0, 0, 36, 0, 6.3); ctx.clip()
        ctx.move_to(-38, 4); ctx.curve_to(-30, 14, -16, 8, 0, 10); ctx.curve_to(16, 8, 30, 14, 38, 4)
        ctx.line_to(38, 40); ctx.line_to(-38, 40); ctx.close_path()
        ctx.set_source_rgba(*STUB, 0.33); ctx.fill()
        ctx.restore()
    if f.get('freckles'):
        ctx.set_source_rgba(0.6, 0.3, 0.15, 0.6)
        for fx, fy in ((-20, 8), (-15, 12), (-24, 13), (20, 8), (15, 12), (24, 13)):
            ctx.arc(fx, fy, 1.8, 0, 6.3); ctx.fill()
    # hair on top
    hat = f.get('hat', 'none')
    if style in ('short', 'bun', 'long') and hat == 'none':
        ctx.arc(0, -4, 36.5, math.pi * 1.05, math.pi * 1.95)
        ctx.arc_negative(0, -12, 27, math.pi * 1.98, math.pi * 1.02)
        ctx.close_path(); fill_stroke(ctx, hair, 3)
    elif style == 'bald':
        pass
    elif style == 'spiky' and hat == 'none':
        ctx.move_to(-34, -14)
        for i in range(7):
            a = math.pi * (1.05 + 0.9 * i / 6)
            ctx.line_to(46 * math.cos(a), 46 * math.sin(a) - 4)
            a2 = math.pi * (1.05 + 0.9 * (i + 0.5) / 6)
            ctx.line_to(32 * math.cos(a2), 32 * math.sin(a2) - 4)
        ctx.line_to(34, -14); ctx.close_path(); fill_stroke(ctx, hair, 3)
    # eyes
    eyes = f.get('eyes', 'normal')
    look = 0.0
    if eyes == 'shifty':
        look = 4.0 * math.sin(t * 1.6 + f.get('seed', 0))
        look = max(-4, min(4, look * 1.8))
    for ex in (-13, 13):
        if closed or blink:
            ctx.move_to(ex - 6, -2); ctx.curve_to(ex - 3, 2, ex + 3, 2, ex + 6, -2)
            ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        elif eyes == 'shifty':
            ctx.save(); ctx.translate(ex, -2); ctx.scale(1, 0.62)
            ctx.arc(0, 0, 8, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
            ctx.arc(ex + look, -1, 3.6, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
            ctx.move_to(ex - 9, -5); ctx.line_to(ex + 9, -6)
            ctx.set_line_width(3); ctx.stroke()
        else:
            ctx.save(); ctx.translate(ex, -2); ctx.arc(0, 0, 5, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgb(*INK); ctx.fill()
    # brows
    br = f.get('brows')
    ctx.set_source_rgb(*(HAIR.get(f.get('hairc', 'black'), INK) if br != 'uni' else INK))
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(5)
    if br == 'angry':
        ctx.move_to(-22, -18); ctx.line_to(-6, -12); ctx.move_to(22, -18); ctx.line_to(6, -12); ctx.stroke()
    elif br == 'sly':
        ctx.move_to(-22, -14); ctx.line_to(-6, -13); ctx.move_to(6, -16); ctx.line_to(21, -22); ctx.stroke()
    elif br == 'uni':
        ctx.set_line_width(7)
        ctx.move_to(-24, -15); ctx.curve_to(-10, -10, 10, -10, 24, -15); ctx.stroke()
    elif br == 'worried':
        ctx.move_to(-22, -12); ctx.line_to(-7, -18); ctx.move_to(22, -12); ctx.line_to(7, -18); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    # nose plaster
    if f.get('plaster') == 'nose':
        ctx.save(); ctx.translate(0, 5); ctx.rotate(0.5)
        rrect(ctx, -12, -4, 24, 8, 3); fill_stroke(ctx, hx('#f2c6a0'), 1.5); ctx.restore()
        ctx.save(); ctx.translate(0, 5); ctx.rotate(-0.5)
        rrect(ctx, -12, -4, 24, 8, 3); fill_stroke(ctx, hx('#f2c6a0'), 1.5); ctx.restore()
    elif f.get('plaster') == 'cheek':
        ctx.save(); ctx.translate(22, 14); ctx.rotate(-0.4)
        rrect(ctx, -10, -4, 20, 8, 3); fill_stroke(ctx, hx('#f2c6a0'), 1.5)
        ctx.move_to(-2, -4); ctx.line_to(-2, 4); ctx.move_to(2, -4); ctx.line_to(2, 4)
        ctx.set_source_rgba(0, 0, 0, 0.3); ctx.set_line_width(1); ctx.stroke(); ctx.restore()
    if f.get('scar'):
        ctx.move_to(-28, -8); ctx.line_to(-18, 12)
        ctx.set_source_rgb(*hx('#a8434a')); ctx.set_line_width(2.5); ctx.stroke()
        for k in range(3):
            yy = -4 + k * 6; xx = -26 + k * 3.3
            ctx.move_to(xx - 4, yy + 1); ctx.line_to(xx + 4, yy - 1)
        ctx.stroke()
    if f.get('mole'):
        ctx.arc(18, 12, 2.6, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    # mouth
    m = f.get('mouth', 'smile')
    if f.get('mood') == 'scared':
        m = 'o'
    if closed:
        m = 'flat'
    if m == 'smirk':
        ctx.move_to(-10, 15); ctx.curve_to(-2, 19, 8, 18, 15, 9)
        ctx.set_source_rgb(*INK); ctx.set_line_width(3.5); ctx.stroke()
    elif m == 'gold':
        ctx.move_to(-16, 11); ctx.curve_to(-8, 26, 8, 26, 16, 11); ctx.close_path()
        fill_stroke(ctx, (1, 1, 1), 3)
        ctx.rectangle(2, 12, 7, 6); ctx.set_source_rgb(*GOLD); ctx.fill()
        ctx.move_to(-14, 13); ctx.line_to(14, 13); ctx.set_source_rgb(*INK); ctx.set_line_width(1.5); ctx.stroke()
    elif m == 'gap':
        ctx.move_to(-14, 11); ctx.curve_to(-6, 25, 6, 25, 14, 11); ctx.close_path()
        fill_stroke(ctx, (1, 1, 1), 3)
        ctx.rectangle(-3, 12, 6, 7); ctx.set_source_rgb(*INK); ctx.fill()
    elif m == 'lips':
        ctx.save(); ctx.translate(0, 15); ctx.scale(1, 0.5)
        ctx.arc(0, 0, 10, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
        ctx.move_to(-9, 15); ctx.line_to(9, 15); ctx.set_source_rgb(*hx('#7a001c')); ctx.set_line_width(1.5); ctx.stroke()
    elif m == 'o':
        ctx.save(); ctx.translate(0, 17); ctx.scale(1, 1.3); ctx.arc(0, 0, 7, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*INK); ctx.fill()
    elif m == 'flat':
        ctx.move_to(-7, 15); ctx.line_to(7, 15); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    else:
        ctx.arc(0, 12, 10, math.pi * 0.2, math.pi * 0.8)
        ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    if f.get('stache'):
        for sx in (-1, 1):
            ctx.save(); ctx.translate(sx * 10, 9); ctx.rotate(sx * -0.25); ctx.scale(1.0, 0.5)
            ctx.arc(0, 0, 12, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgb(*f.get('stachec', hx('#3b2415'))); ctx.fill()
    if f.get('beard'):
        ctx.save(); ctx.arc(0, 0, 37, 0.1, math.pi - 0.1); ctx.arc_negative(0, 12, 16, math.pi - 0.2, 0.2)
        ctx.close_path(); ctx.set_source_rgb(*HAIR.get(f.get('hairc', 'brown'))); ctx.fill(); ctx.restore()
    if style == 'bob':
        # fringe
        ctx.move_to(-40, -4); ctx.line_to(-40, -14)
        ctx.arc(0, -14, 40, math.pi, 2 * math.pi); ctx.line_to(40, -4)
        ctx.line_to(-40, -10); ctx.close_path()
        ctx.move_to(-40, -16); ctx.arc(0, -16, 40, math.pi, 2 * math.pi); ctx.line_to(40, -14)
        ctx.curve_to(20, -8, -20, -8, -40, -14); ctx.close_path()
        ctx.new_path()
        ctx.arc(0, -14, 41, math.pi, 2 * math.pi)
        ctx.curve_to(30, -6, 10, -14, 0, -13); ctx.curve_to(-10, -14, -30, -6, -41, -14); ctx.close_path()
        fill_stroke(ctx, hair, 3)
    g = f.get('glasses', 'none')
    if g == 'sun':
        ctx.set_source_rgb(*INK)
        for ex in (-13, 13):
            rrect(ctx, ex - 12, -10, 24, 16, 6); ctx.fill()
        ctx.move_to(-2, -4); ctx.line_to(2, -4); ctx.set_line_width(3); ctx.stroke()
        ctx.set_source_rgba(1, 1, 1, 0.55); ctx.set_line_width(2)
        ctx.move_to(-18, -6); ctx.line_to(-8, -6); ctx.stroke(); ctx.move_to(8, -6); ctx.line_to(18, -6); ctx.stroke()
    elif g == 'cateye':
        for sx in (-1, 1):
            ctx.move_to(sx * 2, -8); ctx.line_to(sx * 30, -15); ctx.line_to(sx * 26, 2)
            ctx.curve_to(sx * 20, 6, sx * 6, 6, sx * 2, -2); ctx.close_path()
            ctx.set_source_rgb(*f.get('glassc', INK)); ctx.fill_preserve()
            ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
        ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(2)
        ctx.move_to(-22, -9); ctx.line_to(-12, -9); ctx.stroke(); ctx.move_to(12, -9); ctx.line_to(22, -9); ctx.stroke()
    elif g == 'round':
        ctx.set_source_rgb(*INK); ctx.set_line_width(3)
        for ex in (-13, 13):
            ctx.arc(ex, -2, 10, 0, 2 * math.pi); ctx.stroke()
        ctx.move_to(-3, -2); ctx.line_to(3, -2); ctx.stroke()
    if f.get('mask'):
        ctx.move_to(-38, -6); ctx.curve_to(-30, -18, 30, -18, 38, -6)
        ctx.curve_to(30, 8, 8, 6, 0, 2); ctx.curve_to(-8, 6, -30, 8, -38, -6); ctx.close_path()
        ctx.set_source_rgb(*INK); ctx.fill()
        for ex in (-13, 13):
            ctx.save(); ctx.translate(ex, -4); ctx.scale(1, 0.6); ctx.arc(0, 0, 7, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(1, 1, 1); ctx.fill()
            ctx.arc(ex + 2, -4, 3, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    hc = HATC.get(f.get('hatc'), INK)
    if hat == 'beanie':
        ctx.arc(0, -17, 39.5, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, lw)
        rrect(ctx, -42, -30, 84, 17, 7); fill_stroke(ctx, tuple(c * 0.8 for c in hc), lw)
        ctx.set_source_rgba(1, 1, 1, 0.12); ctx.set_line_width(2)
        for i in range(-3, 4):
            ctx.move_to(i * 11, -28); ctx.line_to(i * 11, -16)
        ctx.stroke()
        if f.get('pom', True):
            ctx.arc(0, -59, 10, 0, 2 * math.pi); fill_stroke(ctx, hc, 3)
    elif hat == 'cap':
        ctx.arc(0, -10, 37, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, lw)
        if f.get('back'):
            rrect(ctx, -30, -18, 22, 9, 4); fill_stroke(ctx, hc, 3)
            ctx.arc(0, -44, 4, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
        else:
            rrect(ctx, 8, -16, 46, 11, 5); fill_stroke(ctx, hc, 3)
    elif hat == 'flatcap':
        ctx.move_to(-40, -10); ctx.curve_to(-40, -44, 30, -50, 48, -18)
        ctx.line_to(52, -10); ctx.close_path(); fill_stroke(ctx, hc, lw)
    elif hat == 'top':
        rrect(ctx, -26, -84, 52, 60, 4); fill_stroke(ctx, hc, lw)
        ctx.rectangle(-26, -40, 52, 9); ctx.set_source_rgb(*(RED if hc != RED else WHITE)); ctx.fill()
        rrect(ctx, -44, -30, 88, 11, 5); fill_stroke(ctx, hc, lw)
    elif hat in ('police', 'pilot'):
        col = HATC['navy'] if hat == 'police' else HATC['black']
        ctx.move_to(-44, -26); ctx.line_to(-36, -58); ctx.line_to(36, -58); ctx.line_to(44, -26)
        ctx.close_path(); fill_stroke(ctx, col, lw)
        if hat == 'police':
            ctx.rectangle(-40, -34, 80, 10); ctx.set_source_rgb(*WHITE); ctx.fill()
            for i in range(8):
                ctx.rectangle(-40 + i * 10, -34, 5, 10); ctx.set_source_rgb(*INK); ctx.fill()
        else:
            ctx.rectangle(-40, -34, 80, 6); ctx.set_source_rgb(*GOLD); ctx.fill()
        ctx.arc(0, -46, 8, 0, 2 * math.pi); fill_stroke(ctx, YEL, 2)
        rrect(ctx, -40, -26, 80, 9, 4); fill_stroke(ctx, INK, 2)
    elif hat == 'bucket':
        ctx.move_to(-30, -24); ctx.line_to(-24, -56); ctx.line_to(24, -56); ctx.line_to(30, -24)
        ctx.close_path(); fill_stroke(ctx, hc, lw)
        rrect(ctx, -46, -30, 92, 12, 6); fill_stroke(ctx, hc, lw)
    elif hat == 'pillbox':
        rrect(ctx, -22, -58, 44, 22, 6); fill_stroke(ctx, hc, 3)
    elif hat == 'headphones':
        ctx.arc(0, -4, 44, math.pi * 1.05, math.pi * 1.95)
        ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke()
        for ex in (-41, 41):
            rrect(ctx, ex - 9, -16, 18, 28, 7); fill_stroke(ctx, hc, 3)


# ---------------- body ----------------
def _shirt(ctx, f, bw, top, h):
    st = f.get('stripes')
    if f.get('coat'):
        cc = SHIRTS[f['coat']]
        rrect(ctx, -bw - 4, top, 2 * bw + 8, h + 26, 26); fill_stroke(ctx, cc, 4)
        ctx.move_to(-10, top + 4); ctx.line_to(-6, top + h + 26); ctx.move_to(10, top + 4); ctx.line_to(6, top + h + 26)
        ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(3); ctx.stroke()
        ctx.move_to(-18, top + 2); ctx.line_to(0, top + 34); ctx.line_to(18, top + 2)
        ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        rrect(ctx, -bw - 2, top + h - 30, 2 * bw + 4, 12, 4); fill_stroke(ctx, tuple(c * 0.7 for c in cc), 2.5)
        return
    rrect(ctx, -bw, top, 2 * bw, h, 28)
    if st:
        a, b = STRIPES[st]
        ctx.save(); ctx.clip_preserve()
        ctx.set_source_rgb(*a); ctx.fill_preserve()
        ctx.new_path(); ctx.set_source_rgb(*b)
        y = top + 6
        while y < top + h:
            ctx.rectangle(-bw - 2, y, 2 * bw + 4, 9); y += 19
        ctx.fill()
        ctx.restore()
        ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke()
    else:
        fill_stroke(ctx, SHIRTS[f['shirt']], 4)
    if f.get('vest'):
        ctx.save(); rrect(ctx, -bw, top, 2 * bw, h, 28); ctx.clip()
        ctx.rectangle(-bw, top, 2 * bw, h); ctx.set_source_rgba(*SHIRTS['hivis'], 1); ctx.fill()
        ctx.rectangle(-bw, top + h * 0.5, 2 * bw, 8); ctx.set_source_rgb(0.85, 0.85, 0.85); ctx.fill()
        ctx.restore()
        rrect(ctx, -bw, top, 2 * bw, h, 28); ctx.set_source_rgb(*INK); ctx.set_line_width(4); ctx.stroke()
    ctx.move_to(-14, top + 4); ctx.line_to(0, top + 18); ctx.line_to(14, top + 4)
    ctx.set_line_width(3); ctx.set_source_rgb(*INK); ctx.stroke()
    if f.get('tie'):
        ctx.move_to(0, top + 16); ctx.line_to(-6, top + 50); ctx.line_to(0, top + 58); ctx.line_to(6, top + 50)
        ctx.close_path(); fill_stroke(ctx, HATC[f['tie']], 2)


def prop_in_hand(ctx, kind, x, y, t, s=1.0):
    if kind == 'phone':
        rrect(ctx, x - 9, y - 18, 18, 30, 4); fill_stroke(ctx, hx('#222222'), 2.5)
        ctx.rectangle(x - 6, y - 14, 12, 20); ctx.set_source_rgb(*hx('#7fd1ff')); ctx.fill()
    elif kind == 'cup':
        ctx.move_to(x - 10, y - 18); ctx.line_to(x + 10, y - 18); ctx.line_to(x + 7, y + 8); ctx.line_to(x - 7, y + 8)
        ctx.close_path(); fill_stroke(ctx, WHITE, 2.5)
        ctx.rectangle(x - 9, y - 10, 18, 8); ctx.set_source_rgb(*hx('#8a5a3b')); ctx.fill()
        for i in range(2):
            a = (t * 0.8 + i * 0.5) % 1.0
            ctx.arc(x - 3 + i * 6 + math.sin(t * 3 + i) * 3, y - 26 - a * 30, 4 + a * 5, 0, 6.3)
            ctx.set_source_rgba(1, 1, 1, 0.7 * (1 - a)); ctx.fill()
    elif kind == 'sandwich':
        ctx.move_to(x - 16, y + 6); ctx.line_to(x + 16, y + 6); ctx.line_to(x, y - 14); ctx.close_path()
        fill_stroke(ctx, hx('#f4d58d'), 2.5)
        ctx.move_to(x - 12, y + 2); ctx.line_to(x + 12, y + 2); ctx.set_source_rgb(*hx('#6ab04c')); ctx.set_line_width(3); ctx.stroke()
    elif kind == 'lolly':
        ctx.move_to(x, y); ctx.line_to(x + 6, y - 28); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(3); ctx.stroke()
        ctx.arc(x + 7, y - 36, 11, 0, 6.3); fill_stroke(ctx, hx('#ff4d8d'), 2.5)
        ctx.arc(x + 7, y - 36, 5, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(2); ctx.stroke()
    elif kind == 'handbag':
        ctx.arc(x, y + 6, 12, math.pi, 0); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        rrect(ctx, x - 20, y + 4, 40, 30, 6); fill_stroke(ctx, hx('#c9184a'), 3)
        ctx.arc(x, y + 14, 3, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.fill()
    elif kind == 'passport':
        rrect(ctx, x - 10, y - 14, 20, 26, 3); fill_stroke(ctx, hx('#1d3557'), 2)
    elif kind == 'balloon':
        ctx.move_to(x, y); ctx.curve_to(x + 10, y - 40, x - 10, y - 80, x + 4 * math.sin(t * 2), y - 120)
        ctx.set_source_rgb(*INK); ctx.set_line_width(1.5); ctx.stroke()
        ctx.save(); ctx.translate(x + 4 * math.sin(t * 2), y - 145); ctx.scale(0.85, 1)
        ctx.arc(0, 0, 26, 0, 6.3); ctx.restore(); fill_stroke(ctx, hx('#ff4d6d'), 3)
        ctx.arc(x - 6 + 4 * math.sin(t * 2), y - 154, 6, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.fill()
    elif kind == 'watch':
        ctx.arc(x, y + 4, 10, 0, 6.3); fill_stroke(ctx, GOLD, 2.5)
        ctx.arc(x, y + 4, 6, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
        if (t * 3) % 1.0 < 0.4:
            for k in range(4):
                an = k * math.pi / 2 + 0.4
                ctx.move_to(x + 14 * math.cos(an), y + 4 + 14 * math.sin(an)); ctx.line_to(x + 24 * math.cos(an), y + 4 + 24 * math.sin(an))
            ctx.set_source_rgb(*GOLD); ctx.set_line_width(2.5); ctx.stroke()
    elif kind == 'map':
        rrect(ctx, x - 30, y - 22, 60, 40, 3); fill_stroke(ctx, hx('#f1e3b5'), 2.5)
        ctx.move_to(x - 20, y - 8); ctx.line_to(x + 18, y + 6); ctx.set_source_rgb(*RED); ctx.set_line_width(2); ctx.stroke()


def draw_person(ctx, x, fy, s, f, t=0.0, mode='stand', phase=0.0, action=None, blink=False):
    """Feet at (x, fy). mode: stand/walk/run/sit."""
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    if f.get('kid'):
        ctx.scale(0.72, 0.72)
    if mode != 'sit' and not f.get('noshadow'):
        ground_shadow(ctx, 8, 2, 58, 13, 0.24)
    run = mode == 'run'; moving = mode in ('walk', 'run')
    amp = 0.75 if run else (0.42 if moving else 0.0)
    sw = math.sin(phase) * amp
    bob = abs(math.sin(phase)) * (12 if run else 6) if moving else abs(math.sin(phase * 0.5)) * 2.5
    bw = 46 if f.get('big') else (40 if f.get('wide') else 36)
    skin = f['skin']
    pants = f.get('pants', PANTS[0])
    if f.get('skirt'):
        pants = skin
    sit = mode == 'sit'
    if run:
        ctx.rotate(0.08)
    if sit:
        for side in (-1, 1):
            rrect(ctx, side * 16 - 12, -40, 24, 40, 10); fill_stroke(ctx, f.get('pants', PANTS[0]), 3.5)
            ctx.save(); ctx.translate(side * 16 + 2, 0); ctx.scale(1, 0.55); ctx.arc(0, 0, 13, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(*INK); ctx.fill()
        ctx.translate(0, 18)
    else:
        for side, a in ((-1, sw), (1, -sw)):
            ctx.save(); ctx.translate(side * 14, -48 - bob * 0.3); ctx.rotate(a)
            rrect(ctx, -10, -4, 20, 50, 9); fill_stroke(ctx, pants, 3.5)
            ctx.save(); ctx.translate(4, 46); ctx.scale(1, 0.55)
            ctx.arc(0, 0, 13, 0, 2 * math.pi); ctx.restore()
            ctx.set_source_rgb(*INK); ctx.fill()
            ctx.restore()
    ctx.translate(0, -bob)
    sh = SHIRTS.get(f.get('shirt'), SHIRTS['grey'])
    if f.get('stripes'):
        sh = STRIPES[f['stripes']][1]
    if f.get('coat'):
        sh = SHIRTS[f['coat']]
    if f.get('skirt'):
        ctx.move_to(-bw + 4, -60); ctx.line_to(bw - 4, -60); ctx.line_to(bw + 6, -30); ctx.line_to(-bw - 6, -30)
        ctx.close_path(); fill_stroke(ctx, SHIRTS[f['skirt']], 3.5)
    # sack behind
    if f.get('sack'):
        ctx.save(); ctx.translate(-bw - 22, -146); ctx.rotate(-0.25)
        ctx.move_to(-20, 0); ctx.curve_to(-58, 40, -50, 110, 0, 112); ctx.curve_to(50, 110, 52, 40, 18, 0)
        ctx.close_path(); fill_stroke(ctx, hx('#b08954'), 4)
        text(ctx, "$", 0, 66, 46, INK)
        ctx.move_to(-20, 2); ctx.line_to(18, 2); ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
        ctx.restore()
    shL, shR = (-bw + 6, -118), (bw - 6, -118)
    # default hands
    hL = (-bw - 8 - math.sin(phase) * amp * 26, -66 - (8 if run else 0))
    hR = (bw + 8 + math.sin(phase) * amp * 26, -66 - (8 if run else 0))
    if run:
        hL = (-bw - 18 + math.sin(phase) * 30, -100 + math.cos(phase) * 14)
        hR = (bw + 18 - math.sin(phase) * 30, -100 - math.cos(phase) * 14)
    props = []
    closed = False; head_rot = 0.0; zz = False
    a = action
    if f.get('sack') and a is None:
        hL = (-bw - 20, -142)
    if a == 'phone':
        hR = (30, -172); props.append(('phone', hR))
    elif a == 'text':
        hR = (10, -108); hL = (-12, -100); props.append(('phone', (0, -110)))
    elif a in ('paper', 'paper_swipe'):
        lift = 0.5 + 0.5 * math.cos(t * 1.3 + f.get('seed', 0))
        top = -172 + (1 - lift) * 40
        hL = (-48, top + 40); hR = (48, top + 40)
        props.append(('paper', top))
        if a == 'paper_swipe':
            k_ = max(0.0, math.sin(t * 0.9 + 0.5))
            if k_ > 0.05:
                hL = (-48 - 90 * k_, top + 40 + 40 * k_)
                props.append(('watch', hL))
    elif a == 'selfie':
        hR = (78, -238); props.append(('selfie', hR))
    elif a == 'coffee':
        k = max(0.0, math.sin(t * 1.1 + f.get('seed', 0)))
        hR = (24 - 18 * k, -100 - 62 * k); props.append(('cup', hR))
    elif a == 'eat':
        k = max(0.0, math.sin(t * 1.5 + f.get('seed', 0)))
        hR = (20 - 14 * k, -96 - 60 * k); props.append(('sandwich', hR))
    elif a == 'sleep':
        closed = True; head_rot = 0.25; zz = True
    elif a == 'laptop':
        hL = (-24, -74 + 4 * math.sin(t * 14)); hR = (24, -74 + 4 * math.sin(t * 13 + 1))
        props.append(('laptop', None))
    elif a == 'wave':
        hR = (64 + 14 * math.sin(t * 9), -220)
    elif a == 'wand':
        hR = (54, -110 + 40 * math.sin(t * 3)); props.append(('wand', hR))
    elif a == 'mop':
        mx = 30 * math.sin(t * 2.2)
        hL = (-10 + mx * 0.3, -130); hR = (14 + mx * 0.5, -90)
        props.append(('mop', mx))
    elif a == 'serve':
        hR = (40 + 10 * math.sin(t * 2), -96 + 14 * math.sin(t * 4)); hL = (-38, -96 - 10 * math.sin(t * 3))
    elif a == 'push':
        hL = (-24, -96); hR = (24, -96)
    elif a == 'point':
        hR = (88, -150)
    elif a == 'stretch':
        k = 0.5 + 0.5 * math.sin(t * 0.9)
        hL = (-40 - 10 * k, -200 - 40 * k); hR = (40 + 10 * k, -200 - 40 * k)
        closed = k > 0.6
    elif a == 'lolly':
        hR = (24, -112); props.append(('lolly', hR))
    elif a == 'handbag':
        hL = (-bw - 10, -70); props.append(('handbag', hL))
    elif a == 'passport':
        hR = (40, -128); props.append(('passport', hR))
    elif a == 'balloon':
        hR = (bw + 12, -120); props.append(('balloon', hR))
    elif a == 'map':
        hL = (-30, -120); hR = (30, -120); props.append(('map', (0, -126)))
    elif a == 'grab':
        k = 0.5 + 0.5 * math.sin(t * 2 + f.get('seed', 0))
        hR = (40, -60 + 30 * k); hL = (-40, -60 + 30 * k)
    elif a == 'shoulder_kid':
        hL = (-30, -228); hR = (30, -228)
    elif a == 'cheer':
        hL = (-56, -230 + 10 * math.sin(t * 8)); hR = (56, -230 + 10 * math.sin(t * 8 + 1))
    if f.get('carry') and a is None:
        props.append((f['carry'], hR))
    if f.get('carryL') and a not in ('paper', 'laptop', 'push', 'map'):
        props.append((f['carryL'], hL))
    _shirt(ctx, f, bw, -130, 88)
    if f.get('necklace'):
        for i in range(9):
            ang = math.pi * (0.15 + 0.7 * i / 8)
            ctx.arc(22 * math.cos(ang), -130 + 14 * math.sin(ang), 3.4, 0, 6.3)
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(1); ctx.stroke()
    if f.get('badge'):
        ctx.arc(-18, -98, 8, 0, 2 * math.pi); fill_stroke(ctx, YEL, 2)
    if f.get('wings'):
        rrect(ctx, -30, -106, 24, 8, 3); fill_stroke(ctx, GOLD, 1.5)
    if f.get('lanyard'):
        ctx.move_to(-12, -128); ctx.line_to(0, -90); ctx.line_to(12, -128)
        ctx.set_source_rgb(*HATC['blue']); ctx.set_line_width(3); ctx.stroke()
        rrect(ctx, -9, -92, 18, 22, 3); fill_stroke(ctx, WHITE, 2)
    if f.get('whistle'):
        ctx.move_to(0, -148); ctx.line_to(20, -112)
        ctx.set_source_rgb(*YEL); ctx.set_line_width(3); ctx.stroke()
    if f.get('scarf'):
        rrect(ctx, -bw + 4, -134, 2 * bw - 8, 16, 8); fill_stroke(ctx, HATC[f['scarf']], 3)
    if f.get('apron'):
        rrect(ctx, -bw + 8, -112, 2 * bw - 16, 76, 10); fill_stroke(ctx, SHIRTS[f['apron']], 3)
    for kind, arg in props:
        if kind == 'laptop':
            ctx.move_to(-46, -66); ctx.line_to(46, -66); ctx.line_to(36, -120); ctx.line_to(-36, -120); ctx.close_path()
            fill_stroke(ctx, hx('#b8c0cc'), 3)
            ctx.arc(0, -94, 6, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    _arm(ctx, shL[0], shL[1], hL[0], hL[1], sh, skin)
    _arm(ctx, shR[0], shR[1], hR[0], hR[1], sh, skin)
    for kind, arg in props:
        if kind in ('handbag', 'balloon', 'map', 'watch'):
            prop_in_hand(ctx, kind, arg[0], arg[1], t)
        elif kind == 'wand':
            ctx.move_to(arg[0], arg[1]); ctx.line_to(arg[0] + 10, arg[1] - 56)
            ctx.set_source_rgb(*INK); ctx.set_line_width(10); ctx.stroke()
            ctx.arc(arg[0] + 10, arg[1] - 58, 6, 0, 6.3)
            ctx.set_source_rgb(*(RED if math.sin(t * 6) > 0 else hx('#06d6a0'))); ctx.fill()
        elif kind == 'mop':
            mx = arg
            ctx.move_to(-14 + mx * 0.2, -150); ctx.line_to(30 + mx, 40)
            ctx.set_source_rgb(*hx('#c9a66b')); ctx.set_line_width(7); ctx.stroke()
            ctx.save(); ctx.translate(30 + mx, 46)
            for i in range(-4, 5):
                ctx.move_to(i * 4, -8); ctx.line_to(i * 7, 8)
            ctx.set_source_rgb(*hx('#e5e5e5')); ctx.set_line_width(5); ctx.stroke(); ctx.restore()
    ctx.translate(0, -165)
    if head_rot:
        ctx.rotate(head_rot)
    if f.get('backview'):
        from side import back_head
        back_head(ctx, f, t)
    else:
        draw_head(ctx, f, t, blink, closed)
    if a == 'selfie' or any(k == 'paper' for k, _ in props):
        pass
    for kind, arg in props:
        if kind == 'paper':
            top = arg + 165
            ctx.save(); ctx.rotate(-head_rot)
            ctx.rectangle(-62, top, 124, 96); fill_stroke(ctx, hx('#f4f1e8'), 3)
            ctx.move_to(0, top); ctx.line_to(0, top + 96); ctx.set_source_rgba(0, 0, 0, 0.3); ctx.set_line_width(2); ctx.stroke()
            text(ctx, f.get("paper_head", "NEWS"), -31 if not f.get("paper_head") else 0, top + 16, 18 if not f.get("paper_head") else 15, INK if not f.get("paper_head") else RED)
            ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(3)
            for i in range(4):
                ctx.move_to(-54, top + 34 + i * 14); ctx.line_to(-8, top + 34 + i * 14)
                ctx.move_to(8, top + 20 + i * 14); ctx.line_to(54, top + 20 + i * 14)
            ctx.stroke()
            ctx.rectangle(10, top + 74, 42, 16); ctx.set_source_rgba(0, 0, 0, 0.25); ctx.fill()
            ctx.restore()
        elif kind == 'selfie':
            ph_ = (t * 0.6 + f.get('seed', 0)) % 1.0
            if ph_ < 0.06:
                ctx.save(); ctx.translate(arg[0], arg[1] + 165)
                for i in range(8):
                    an = i * math.pi / 4
                    ctx.move_to(0, 0); ctx.line_to(46 * math.cos(an), 46 * math.sin(an))
                ctx.set_source_rgba(1, 1, 0.8, 0.9); ctx.set_line_width(5); ctx.stroke()
                ctx.arc(0, 0, 18, 0, 6.3); ctx.set_source_rgba(1, 1, 1, 0.95); ctx.fill()
                ctx.restore()
    for kind, arg in props:
        if kind in ('phone', 'cup', 'sandwich', 'lolly', 'passport'):
            ctx.save(); ctx.rotate(-head_rot); prop_in_hand(ctx, kind, arg[0], arg[1] + 165, t); ctx.restore()
    if zz:
        for i in range(3):
            a_ = (t * 0.5 + i / 3) % 1.0
            text(ctx, "z", 40 + a_ * 40, -30 - a_ * 70, 20 + a_ * 22, hx('#3a86ff'), outline=WHITE, olw=4,
                 alpha=1 - a_)
    ctx.restore()


def draw_case(ctx, x, fy, s, col, tilt=0.0, handle=True, lying=False):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s, s)
    ground_shadow(ctx, 0, 0, 46, 9, 0.2)
    ctx.rotate(tilt)
    if lying:
        rrect(ctx, -40, -30, 80, 30, 8); fill_stroke(ctx, col, 3.5)
        ctx.move_to(-10, -30); ctx.line_to(-10, -36); ctx.line_to(10, -36); ctx.line_to(10, -30)
        ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
        ctx.restore(); return
    if handle:
        ctx.move_to(0, -64); ctx.line_to(0, -104)
        ctx.set_source_rgb(*INK); ctx.set_line_width(5); ctx.stroke()
    rrect(ctx, -24, -66, 48, 60, 8); fill_stroke(ctx, col, 3.5)
    ctx.move_to(-8, -60); ctx.line_to(-8, -12); ctx.move_to(8, -60); ctx.line_to(8, -12)
    ctx.set_source_rgba(0, 0, 0, 0.25); ctx.set_line_width(3); ctx.stroke()
    for wx in (-14, 14):
        ctx.arc(wx, -3, 5, 0, 2 * math.pi); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.restore()


# ---------------- pets ----------------
DOGC = {'brown': hx('#a0673a'), 'tan': hx('#d9a066'), 'white': hx('#f2efe9'),
        'black': hx('#2b2b2b'), 'grey': hx('#9aa0a6'), 'golden': hx('#e3b04b')}
CATC = {'ginger': hx('#f08a24'), 'grey': hx('#8d939b'), 'black': hx('#2a2a2a'),
        'white': hx('#f4f1ea'), 'cream': hx('#e9cf9f'), 'slate': hx('#6c7a89')}


def draw_dog(ctx, x, fy, s, f, phase=0.0, moving=False, run=False, facing=1, t=0.0):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s * facing, s)
    ground_shadow(ctx, 6, 2, 70, 12, 0.22)
    col = DOGC[f['coat']]
    amp = 0.7 if run else (0.4 if moving else 0.0)
    bob = abs(math.sin(phase)) * (8 if run else 3)
    wag = math.sin(phase * 3 if (moving or run) else t * 9) * 0.4
    ctx.save(); ctx.translate(-44, -58 - bob); ctx.rotate(-0.9 + wag)
    rrect(ctx, -6, -30, 12, 34, 6); fill_stroke(ctx, col, 3); ctx.restore()
    for i, lx in enumerate((-30, -16, 20, 34)):
        a = math.sin(phase + (0 if i % 2 == 0 else math.pi)) * amp
        ctx.save(); ctx.translate(lx, -36 - bob); ctx.rotate(a)
        rrect(ctx, -6, 0, 12, 38, 6); fill_stroke(ctx, col, 3); ctx.restore()
    ctx.translate(0, -bob)
    ctx.save(); ctx.translate(0, -52); ctx.scale(1, 0.5)
    ctx.arc(0, 0, 50, 0, 2 * math.pi); ctx.restore()
    fill_stroke(ctx, col, 3.5)
    if f.get('scruffy'):
        ctx.move_to(-30, -74)
        for i in range(6):
            ctx.line_to(-24 + i * 10, -84 + (i % 2) * 8)
        ctx.line_to(30, -72); ctx.close_path(); fill_stroke(ctx, col, 2.5)
    if f.get('spots'):
        ctx.arc(-14, -58, 10, 0, 6.3); ctx.set_source_rgb(*DOGC[f['spots']]); ctx.fill()
    if f.get('vest'):
        ctx.save(); ctx.translate(-4, -56); ctx.scale(1, 0.55)
        ctx.arc(0, 0, 30, 0, 6.3); ctx.restore(); fill_stroke(ctx, SHIRTS['hivis'], 2.5)
        text(ctx, "K9", -4, -58, 16, INK)
    ctx.save(); ctx.translate(40, -72); ctx.rotate(0.5)
    rrect(ctx, -6, -14, 12, 28, 5); fill_stroke(ctx, HATC[f['collar']], 2.5)
    if f.get('studs'):
        for k in (-8, 0, 8):
            ctx.arc(0, k, 2.5, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.fill()
    ctx.restore()
    ctx.translate(52, -86)
    ctx.arc(0, 0, 26, 0, 2 * math.pi); fill_stroke(ctx, col, 3.5)
    ctx.save(); ctx.translate(24, 8); ctx.scale(1, 0.7)
    ctx.arc(0, 0, 15, 0, 2 * math.pi); ctx.restore(); fill_stroke(ctx, col, 3)
    ctx.arc(37, 4, 5, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    if f.get('mask'):
        ctx.move_to(-14, -14); ctx.curve_to(0, -20, 20, -18, 28, -12); ctx.curve_to(26, 0, 12, 2, 4, -2)
        ctx.curve_to(-4, 2, -12, 0, -14, -14); ctx.close_path(); ctx.set_source_rgb(*INK); ctx.fill()
        ctx.save(); ctx.translate(10, -8); ctx.scale(1.2, 0.8); ctx.arc(0, 0, 4.5, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(1, 1, 1); ctx.fill()
        ctx.arc(12, -8, 2.5, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
        ctx.move_to(-2, -18); ctx.line_to(18, -22); ctx.set_line_width(3); ctx.stroke()
    else:
        ctx.arc(8, -7, 4.5, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    if f.get('wallet'):
        ctx.save(); ctx.translate(32, 18); ctx.rotate(0.2)
        rrect(ctx, -14, -8, 30, 20, 3); fill_stroke(ctx, hx('#5a3825'), 2.5)
        ctx.rectangle(-6, -12, 18, 6); ctx.set_source_rgb(*hx('#6ab04c')); ctx.fill()
        ctx.restore()
    if f.get('bone'):
        ctx.save(); ctx.translate(30, 18)
        rrect(ctx, -18, -4, 36, 8, 4); fill_stroke(ctx, WHITE, 2)
        for bx in (-18, 18):
            for by in (-4, 4):
                ctx.arc(bx, by, 5, 0, 6.3); fill_stroke(ctx, WHITE, 2)
        ctx.restore()
    ear = DOGC.get(f.get('ear', f['coat']))
    ctx.save(); ctx.translate(-14, -6); ctx.rotate(0.3 + math.sin(phase + t * 2) * 0.15)
    rrect(ctx, -9, -6, 18, 34, 9); fill_stroke(ctx, ear, 3); ctx.restore()
    ctx.restore()


def draw_cat(ctx, x, fy, s, f, phase=0.0, moving=False, run=False, facing=1, sit=False, t=0.0):
    ctx.save(); ctx.translate(x, fy); ctx.scale(s * facing, s)
    ground_shadow(ctx, 0, 2, 46, 10, 0.22)
    col = CATC[f['coat']]
    amp = 0.7 if run else (0.4 if moving else 0.0)
    bob = abs(math.sin(phase)) * (7 if run else 2)
    sway = math.sin(phase * 0.8 + t * 1.5) * 0.25
    ctx.save(); ctx.translate(-30, -40 - bob); ctx.rotate(-0.5 + sway)
    ctx.move_to(0, 0); ctx.curve_to(-20, -20, -10, -50, 6, -60)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_source_rgb(*INK); ctx.set_line_width(14); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(8); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT); ctx.restore()
    if sit:
        ctx.save(); ctx.translate(0, -34); ctx.scale(0.8, 1)
        ctx.arc(0, 0, 34, 0, 2 * math.pi); ctx.restore(); fill_stroke(ctx, col, 3.5)
        hx_, hy_ = 6, -78
    else:
        for i, lx in enumerate((-22, -10, 14, 26)):
            a = math.sin(phase + (0 if i % 2 == 0 else math.pi)) * amp
            ctx.save(); ctx.translate(lx, -26 - bob); ctx.rotate(a)
            rrect(ctx, -5, 0, 10, 28, 5); fill_stroke(ctx, col, 3); ctx.restore()
        ctx.save(); ctx.translate(0, -38 - bob); ctx.scale(1, 0.48)
        ctx.arc(0, 0, 38, 0, 2 * math.pi); ctx.restore(); fill_stroke(ctx, col, 3.5)
        hx_, hy_ = 36, -64 - bob
    if f.get('stripes'):
        ctx.save(); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(4)
        for sx in (-12, 0, 12):
            if sit:
                ctx.move_to(sx, -50); ctx.line_to(sx - 3, -36)
            else:
                ctx.move_to(sx, -54 - bob); ctx.line_to(sx - 3, -40 - bob)
        ctx.stroke(); ctx.restore()
    ctx.translate(hx_, hy_)
    for ex in (-1, 1):
        ctx.move_to(ex * 20, -6); ctx.line_to(ex * 16, -30); ctx.line_to(ex * 4, -16); ctx.close_path()
        fill_stroke(ctx, col, 3)
    if f.get('torn'):
        ctx.move_to(14, -27); ctx.line_to(18, -20); ctx.line_to(11, -21); ctx.close_path()
        ctx.set_source_rgb(*hx('#cfd8e3')); ctx.fill()
    ctx.arc(0, 0, 22, 0, 2 * math.pi); fill_stroke(ctx, col, 3.5)
    if f.get('stripes'):
        ctx.set_source_rgba(0, 0, 0, 0.35); ctx.set_line_width(4)
        for sx in (-6, 0, 6):
            ctx.move_to(sx, -21); ctx.line_to(sx, -12)
        ctx.stroke()
    for ex in (-8, 8):
        if f.get('patch') and ex > 0:
            ctx.arc(ex, -2, 7, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
            ctx.move_to(-20, -12); ctx.line_to(20, -10); ctx.set_line_width(2); ctx.stroke()
            continue
        ctx.save(); ctx.translate(ex, -2); ctx.scale(0.7, 1); ctx.arc(0, 0, 4.5, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*(hx('#9be15d') if f.get('green_eyes') else INK)); ctx.fill()
        if f.get('green_eyes'):
            ctx.rectangle(ex - 0.8, -5, 1.6, 6); ctx.set_source_rgb(*INK); ctx.fill()
    ctx.move_to(-3, 6); ctx.line_to(3, 6); ctx.line_to(0, 9); ctx.close_path()
    ctx.set_source_rgb(*hx('#ff8fab')); ctx.fill()
    if f.get('smirk'):
        ctx.move_to(-6, 13); ctx.curve_to(-2, 15, 4, 15, 9, 10); ctx.set_source_rgb(*INK); ctx.set_line_width(2); ctx.stroke()
    ctx.set_source_rgba(0, 0, 0, 0.6); ctx.set_line_width(1.5)
    for sy in (6, 10):
        ctx.move_to(-8, sy); ctx.line_to(-24, sy - 2); ctx.move_to(8, sy); ctx.line_to(24, sy - 2)
    ctx.stroke()
    if f.get('bandana'):
        c = HATC[f['bandana']]
        ctx.move_to(-17, 14); ctx.line_to(17, 14); ctx.line_to(0, 32); ctx.close_path(); fill_stroke(ctx, c, 2.5)
        for dx, dy in ((-6, 19), (5, 20), (0, 25)):
            ctx.arc(dx, dy, 1.8, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    elif f.get('bow'):
        c = HATC[f['bow']]
        ctx.move_to(0, 22); ctx.line_to(-14, 14); ctx.line_to(-14, 30); ctx.close_path(); fill_stroke(ctx, c, 2.5)
        ctx.move_to(0, 22); ctx.line_to(14, 14); ctx.line_to(14, 30); ctx.close_path(); fill_stroke(ctx, c, 2.5)
    elif f.get('collar'):
        rrect(ctx, -16, 18, 32, 7, 3); fill_stroke(ctx, HATC[f['collar']], 2)
    ctx.restore()


# ---------------- the Sly Family ----------------
SID = dict(name='Big Sid', kind='person', big=True, skin=SKINS[1], hair='bald', hat='beanie', hatc='black',
           pom=False, stripes='bw', stubble=True, brows='uni', eyes='shifty', plaster='nose', mouth='gold',
           sack=True, pants=PANTS[1], hairc='black', seed=0.0)
LOLA = dict(name='Lola', kind='person', skin=SKINS[0], hair='bob', hairc='black', glasses='cateye',
            glassc=hx('#7b1fa2'), mouth='lips', mole=True, earrings=True, coat='purple', necklace=True,
            brows='sly', pants=PANTS[1], hat='none', seed=1.3)
ZIGGY = dict(name='Little Ziggy', kind='person', kid=True, skin=SKINS[0], hat='cap', hatc='black', back=True,
             stripes='rb', freckles=True, mouth='gap', plaster='cheek', eyes='shifty', brows='angry',
             hairc='red', pants=PANTS[0], carry='lolly', seed=2.1)
BANDIT = dict(name='Bandit', kind='dog', coat='grey', mask=True, collar='black', studs=True, ear='black',
              scruffy=True, wallet=True)
WHISKERS = dict(name='Whiskers', kind='cat', coat='black', patch=True, torn=True, bandana='red',
                smirk=True, green_eyes=True)
FAMILY = [SID, LOLA, ZIGGY, BANDIT, WHISKERS]
PIP = dict(name='Officer Pip', kind='person', skin=SKINS[1], hat='police', shirt='navy', badge=True,
           whistle=True, pants=PANTS[3], hairc='brown', brows='angry')


def mug(ctx, f, cx, cy, hb, t=0.0):
    k = f['kind']
    if k == 'person':
        se = 0.2 * hb / 38
        sp = se / (0.72 if f.get('kid') else 1)
        head_y = cy - 0.02 * hb
        draw_person(ctx, cx, head_y + 165 * se, sp, f, t, blink=((t % 2.9) < 0.1))
    elif k == 'dog':
        s = hb / 150 * 0.95
        draw_dog(ctx, cx - 28 * s, cy + 0.36 * hb, s, f, t=t)
    else:
        s = hb / 130
        draw_cat(ctx, cx + 2 * s, cy + 0.42 * hb, s, f, sit=True, t=t)
