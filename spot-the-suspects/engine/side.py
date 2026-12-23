"""Side-on (profile) and back views for people."""
import math
import cairocffi as cairo
from base import rrect, fill_stroke, hx, INK, RED, YEL, WHITE, ground_shadow, text
from chars2 import (SHIRTS, STRIPES, HATC, HAIR, PANTS, GOLD, STUB, _arm, _shirt, prop_in_hand, draw_case)


def dark(c, k=0.78):
    return tuple(v * k for v in c)


def side_head(ctx, f, t=0.0, blink=False, closed=False):
    lw = 4.0
    hair = HAIR.get(f.get('hairc', 'brown'), HAIR['brown'])
    style = f.get('hair', 'short')
    hat = f.get('hat', 'none')
    if style == 'long':
        ctx.move_to(-6, -38); ctx.curve_to(-62, -32, -58, 44, -30, 64); ctx.line_to(-6, 36); ctx.close_path()
        fill_stroke(ctx, hair, lw)
    elif style == 'bob':
        rrect(ctx, -46, -40, 72, 66, 22); fill_stroke(ctx, hair, lw)
    elif style == 'bun':
        ctx.arc(-36, -28, 16, 0, 6.3); fill_stroke(ctx, hair, 3)
    # nose behind face outline so it reads as part of the head
    ctx.arc(36, 0, 9, 0, 6.3); fill_stroke(ctx, f['skin'], 3.5)
    ctx.arc(0, 0, 38, 0, 6.3); fill_stroke(ctx, f['skin'], lw)
    ctx.arc(33, 0, 7.5, -1.2, 1.2); ctx.set_source_rgb(*f['skin']); ctx.fill()
    if f.get('stubble'):
        ctx.save(); ctx.arc(0, 0, 36, 0, 6.3); ctx.clip()
        ctx.move_to(-4, 14); ctx.curve_to(10, 8, 28, 10, 40, 6); ctx.line_to(40, 40); ctx.line_to(-4, 40); ctx.close_path()
        ctx.set_source_rgba(*STUB, 0.33); ctx.fill(); ctx.restore()
    # ear
    ctx.save(); ctx.translate(-10, 6); ctx.scale(0.62, 1); ctx.arc(0, 0, 10, 0, 6.3); ctx.restore()
    ctx.set_source_rgb(*tuple(v * 0.9 for v in f['skin'])); ctx.fill()
    ctx.arc(-10, 6, 6, -1.9, 1.9); ctx.set_source_rgba(0, 0, 0, 0.55); ctx.set_line_width(2.2); ctx.stroke()
    if f.get('earrings'):
        ctx.arc(-10, 20, 6, 0, 6.3); ctx.set_source_rgb(*GOLD); ctx.set_line_width(3); ctx.stroke()
    if f.get('freckles'):
        ctx.set_source_rgba(0.6, 0.3, 0.15, 0.6)
        for fx, fy in ((14, 10), (20, 13), (10, 14)):
            ctx.arc(fx, fy, 1.8, 0, 6.3); ctx.fill()
    if style in ('short', 'bun', 'long', 'bob') and hat == 'none':
        ctx.arc(0, -3, 39, math.pi * 0.9, math.pi * 1.78)
        ctx.curve_to(10, -22, -6, -16, -14, -6); ctx.curve_to(-20, 4, -30, 14, -37, 12); ctx.close_path()
        fill_stroke(ctx, hair, 3)
    elif style == 'spiky' and hat == 'none':
        ctx.move_to(-38, -6)
        for i in range(6):
            a = math.pi * (1.0 + 0.75 * i / 5)
            ctx.line_to(48 * math.cos(a), 48 * math.sin(a) - 4)
            a2 = math.pi * (1.0 + 0.75 * (i + 0.5) / 5)
            ctx.line_to(33 * math.cos(a2), 33 * math.sin(a2) - 4)
        ctx.line_to(22, -26); ctx.line_to(-10, -10); ctx.close_path(); fill_stroke(ctx, hair, 3)
    if style == 'bob':
        ctx.move_to(-40, -10); ctx.arc(0, -12, 40, math.pi * 1.02, math.pi * 1.9)
        ctx.line_to(34, -6); ctx.curve_to(20, -10, 8, -10, -2, -8); ctx.close_path(); fill_stroke(ctx, hair, 3)
    # eye
    eyes = f.get('eyes', 'normal')
    if closed or blink:
        ctx.move_to(12, -2); ctx.curve_to(16, 2, 22, 2, 26, -2)
        ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    elif eyes == 'shifty':
        ctx.save(); ctx.translate(19, -3); ctx.scale(1, 0.62); ctx.arc(0, 0, 8, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
        look = 3 * math.sin(t * 1.6 + f.get('seed', 0))
        ctx.arc(21 + look, -2, 3.4, 0, 6.3); ctx.fill()
        ctx.move_to(10, -7); ctx.line_to(28, -8); ctx.set_line_width(3); ctx.stroke()
    else:
        ctx.arc(20, -3, 4.8, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    br = f.get('brows')
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgb(*INK)
    if br == 'angry':
        ctx.set_line_width(5); ctx.move_to(10, -19); ctx.line_to(28, -12); ctx.stroke()
    elif br == 'sly':
        ctx.set_line_width(5); ctx.move_to(10, -15); ctx.line_to(28, -21); ctx.stroke()
    elif br == 'uni':
        ctx.set_line_width(7); ctx.move_to(4, -15); ctx.line_to(32, -14); ctx.stroke()
    elif br == 'worried':
        ctx.set_line_width(5); ctx.move_to(10, -14); ctx.line_to(28, -19); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)
    if f.get('plaster') == 'nose':
        ctx.save(); ctx.translate(36, 0); ctx.rotate(0.6); rrect(ctx, -10, -3.5, 20, 7, 3)
        fill_stroke(ctx, hx('#f2c6a0'), 1.5); ctx.restore()
    elif f.get('plaster') == 'cheek':
        ctx.save(); ctx.translate(12, 14); ctx.rotate(-0.4); rrect(ctx, -9, -3.5, 18, 7, 3)
        fill_stroke(ctx, hx('#f2c6a0'), 1.5); ctx.restore()
    if f.get('mole'):
        ctx.arc(26, 12, 2.4, 0, 6.3); ctx.set_source_rgb(*INK); ctx.fill()
    m = f.get('mouth', 'smile')
    if f.get('mood') == 'scared':
        m = 'o'
    if closed:
        m = 'flat'
    ctx.set_source_rgb(*INK)
    if m == 'o':
        ctx.save(); ctx.translate(26, 18); ctx.scale(0.8, 1.2); ctx.arc(0, 0, 6, 0, 6.3); ctx.restore(); ctx.fill()
    elif m == 'lips':
        ctx.save(); ctx.translate(28, 16); ctx.scale(1, 0.55); ctx.arc(0, 0, 7, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
    elif m in ('gold', 'gap'):
        ctx.move_to(16, 13); ctx.curve_to(20, 24, 30, 22, 34, 12); ctx.close_path(); fill_stroke(ctx, (1, 1, 1), 2.5)
        ctx.rectangle(24, 13, 5, 5); ctx.set_source_rgb(*(GOLD if m == 'gold' else INK)); ctx.fill()
    elif m == 'smirk':
        ctx.move_to(18, 17); ctx.curve_to(24, 19, 30, 16, 33, 11); ctx.set_line_width(3.5); ctx.stroke()
    elif m == 'flat':
        ctx.move_to(20, 16); ctx.line_to(31, 16); ctx.set_line_width(3); ctx.stroke()
    else:
        ctx.move_to(19, 14); ctx.curve_to(23, 20, 29, 20, 33, 14); ctx.set_line_width(3); ctx.stroke()
    if f.get('stache'):
        ctx.save(); ctx.translate(30, 9); ctx.scale(1, 0.45); ctx.arc(0, 0, 12, 0, 6.3); ctx.restore()
        ctx.set_source_rgb(*f.get('stachec', hx('#3b2415'))); ctx.fill()
    if f.get('beard'):
        ctx.move_to(-6, 18); ctx.curve_to(4, 40, 30, 40, 38, 14); ctx.curve_to(28, 24, 12, 24, -6, 18); ctx.close_path()
        ctx.set_source_rgb(*hair); ctx.fill()
    g = f.get('glasses', 'none')
    if g in ('sun', 'cateye', 'round'):
        ctx.move_to(-2, -4); ctx.line_to(12, -4); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    if g == 'sun':
        rrect(ctx, 11, -11, 24, 15, 6); ctx.set_source_rgb(*INK); ctx.fill()
        ctx.move_to(16, -7); ctx.line_to(26, -7); ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(2); ctx.stroke()
    elif g == 'cateye':
        ctx.move_to(10, -10); ctx.line_to(34, -16); ctx.line_to(32, 2); ctx.curve_to(26, 6, 14, 6, 10, 0); ctx.close_path()
        ctx.set_source_rgb(*f.get('glassc', INK)); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(2.5); ctx.stroke()
    elif g == 'round':
        ctx.arc(21, -3, 10, 0, 6.3); ctx.set_source_rgb(*INK); ctx.set_line_width(3); ctx.stroke()
    hc = HATC.get(f.get('hatc'), INK)
    if hat == 'beanie':
        ctx.arc(-2, -17, 40, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, lw)
        rrect(ctx, -43, -30, 84, 17, 7); fill_stroke(ctx, dark(hc, 0.8), lw)
        if f.get('pom', True):
            ctx.arc(-4, -59, 10, 0, 6.3); fill_stroke(ctx, hc, 3)
    elif hat == 'cap':
        ctx.arc(0, -10, 38, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, lw)
        if f.get('back'):
            rrect(ctx, -64, -16, 44, 10, 5); fill_stroke(ctx, hc, 3)
        else:
            rrect(ctx, 20, -16, 44, 10, 5); fill_stroke(ctx, hc, 3)
    elif hat == 'flatcap':
        ctx.move_to(-40, -8); ctx.curve_to(-40, -44, 30, -48, 50, -18); ctx.line_to(56, -10); ctx.close_path()
        fill_stroke(ctx, hc, lw)
    elif hat == 'top':
        rrect(ctx, -26, -84, 52, 60, 4); fill_stroke(ctx, hc, lw)
        rrect(ctx, -44, -30, 88, 11, 5); fill_stroke(ctx, hc, lw)
    elif hat in ('police', 'pilot'):
        col = HATC['navy'] if hat == 'police' else HATC['black']
        ctx.move_to(-40, -24); ctx.line_to(-34, -58); ctx.line_to(34, -58); ctx.line_to(36, -24); ctx.close_path()
        fill_stroke(ctx, col, lw)
        if hat == 'police':
            ctx.rectangle(-38, -34, 74, 10); ctx.set_source_rgb(*WHITE); ctx.fill()
            for i in range(7):
                ctx.rectangle(-38 + i * 11, -34, 5.5, 10); ctx.set_source_rgb(*INK); ctx.fill()
        ctx.arc(22, -46, 7, 0, 6.3); fill_stroke(ctx, YEL, 2)
        rrect(ctx, 14, -28, 46, 9, 4); fill_stroke(ctx, INK, 2)
    elif hat == 'bucket':
        ctx.move_to(-30, -24); ctx.line_to(-24, -56); ctx.line_to(24, -56); ctx.line_to(30, -24); ctx.close_path()
        fill_stroke(ctx, hc, lw); rrect(ctx, -46, -30, 92, 12, 6); fill_stroke(ctx, hc, lw)
    elif hat == 'pillbox':
        rrect(ctx, -22, -58, 44, 22, 6); fill_stroke(ctx, hc, 3)
    elif hat == 'headphones':
        ctx.arc(-2, -4, 44, math.pi * 1.1, math.pi * 1.9); ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke()
        rrect(ctx, -14, -12, 20, 30, 8); fill_stroke(ctx, hc, 3)


def draw_side(ctx, x, fy, s, f, t=0.0, facing=1, mode='walk', phase=0.0, action=None, lean=0.0):
    """Profile view. facing +1 = right. mode: walk / run / stand / sit / tiptoe."""
    ctx.save(); ctx.translate(x, fy); ctx.scale(s * facing, s)
    if f.get('kid'):
        ctx.scale(0.72, 0.72)
    if not f.get('noshadow'):
        ground_shadow(ctx, 0, 2, 50, 12, 0.24)
    run = mode == 'run'; moving = mode in ('walk', 'run', 'tiptoe')
    amp = 0.75 if run else (0.5 if mode == 'walk' else (0.3 if mode == 'tiptoe' else 0.0))
    sw = math.sin(phase) * amp
    bob = abs(math.sin(phase)) * (12 if run else 6) if moving else abs(math.sin(t * 1.5 + f.get('seed', 0))) * 2
    bw = 30 if f.get('big') else (26 if f.get('wide') else 23)
    skin = f['skin']; pants = f.get('pants', PANTS[0])
    sh = SHIRTS.get(f.get('shirt'), SHIRTS['grey'])
    if f.get('stripes'):
        sh = STRIPES[f['stripes']][1]
    if f.get('coat'):
        sh = SHIRTS[f['coat']]
    if run:
        ctx.rotate(0.14)
    if lean:
        ctx.rotate(lean)
    sit = mode == 'sit'
    hip_y = -48 - bob * 0.3
    if sit:
        hip_y = -44
        for k_, dk in ((1, 0.75), (0, 1.0)):
            kick = math.sin(phase + k_ * math.pi) * (0.35 if f.get('scoot') else 0)
            col = dark(pants, dk)
            ctx.save(); ctx.translate(0, hip_y); ctx.rotate(-math.pi / 2 + 0.15)
            rrect(ctx, -10, -4, 20, 44, 9); fill_stroke(ctx, col, 3.5); ctx.restore()
            ctx.save(); ctx.translate(40, hip_y + 2); ctx.rotate(kick)
            rrect(ctx, -9, -4, 18, 44, 8); fill_stroke(ctx, col, 3.5)
            ctx.save(); ctx.translate(8, 42); ctx.scale(1.2, 0.55); ctx.arc(0, 0, 12, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(*INK); ctx.fill(); ctx.restore()
        ctx.translate(0, 4)
    else:
        for a, dk in ((-sw, 0.75), (sw, 1.0)):
            ctx.save(); ctx.translate(0, hip_y); ctx.rotate(a)
            rrect(ctx, -10, -4, 20, 50, 9); fill_stroke(ctx, dark(pants, dk), 3.5)
            ctx.save(); ctx.translate(8, 46); ctx.scale(1.25, 0.55); ctx.arc(0, 0, 12, 0, 6.3); ctx.restore()
            ctx.set_source_rgb(*INK); ctx.fill()
            ctx.restore()
    ctx.translate(0, -bob)
    shY = -118
    # arm targets
    a_back = sw * 1.1; a_front = -sw * 1.1
    if run:
        a_back = sw * 1.6; a_front = -sw * 1.6
    hb = (56 * math.sin(a_back) - 2, shY + 56 * math.cos(a_back))
    hf = (56 * math.sin(a_front) + 2, shY + 56 * math.cos(a_front))
    if run:
        hb = (hb[0], hb[1] - 18); hf = (hf[0], hf[1] - 18)
    props = []
    a = action
    if a == 'phone':
        hf = (26, -170); props.append(('phone', hf))
    elif a == 'text':
        hf = (40, -112); props.append(('phone', hf))
    elif a == 'selfie':
        hf = (78, -210); props.append(('phone', hf))
    elif a == 'coffee':
        hf = (40, -104); props.append(('cup', hf))
    elif a == 'icecream':
        hf = (36, -118); props.append(('cone', hf))
    elif a == 'pull':
        hb = (-58, -70)
    elif a == 'wave':
        hf = (40 + 10 * math.sin(t * 9), -228)
    elif a == 'point':
        hf = (86, -150)
    elif a == 'reach':
        hf = (90, -84); hb = (70, -92)
    elif a == 'armsup':
        hf = (20, -232); hb = (-10, -230)
    elif a == 'hug':
        hf = (58, -122); hb = (50, -128)
    elif a == 'gesture':
        hf = (50 + 14 * math.sin(t * 5), -120 + 20 * math.sin(t * 3.3))
    elif a == 'handbag':
        props.append(('handbag', hb))
    if f.get('sack'):
        ctx.save(); ctx.translate(-bw - 22, -150); ctx.rotate(0.15)
        ctx.move_to(-20, 0); ctx.curve_to(-56, 40, -48, 110, 0, 110); ctx.curve_to(46, 110, 50, 40, 18, 0)
        ctx.close_path(); fill_stroke(ctx, hx('#b08954'), 4)
        text(ctx, "$", 0, 64, 42, INK); ctx.restore()
        hb = (-bw - 14, -146)
    _arm(ctx, 0, shY, hb[0], hb[1], dark(sh, 0.8), dark(skin, 0.9))
    _shirt(ctx, f, bw, -130, 88)
    if f.get('big'):
        ctx.save(); ctx.translate(bw - 8, -78); ctx.scale(0.7, 1)
        ctx.arc(0, 0, 26, -math.pi / 2, math.pi / 2); ctx.restore()
        if f.get('stripes'):
            ctx.set_source_rgb(*STRIPES[f['stripes']][0])
        else:
            ctx.set_source_rgb(*sh)
        ctx.fill()
    if f.get('apron'):
        rrect(ctx, bw - 14, -112, 18, 70, 6); fill_stroke(ctx, SHIRTS[f['apron']], 2.5)
    if f.get('badge'):
        ctx.arc(10, -100, 7, 0, 6.3); fill_stroke(ctx, YEL, 2)
    if f.get('tie'):
        ctx.move_to(bw - 4, -122); ctx.line_to(bw + 4, -92); ctx.line_to(bw - 2, -86); ctx.close_path()
        fill_stroke(ctx, HATC[f['tie']], 2)
    if f.get('necklace'):
        for i in range(5):
            ctx.arc(bw - 10 + i * 2.5, -126 + i * 4, 3, 0, 6.3)
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INK); ctx.set_line_width(1); ctx.stroke()
    _arm(ctx, 0, shY, hf[0], hf[1], sh, skin)
    ctx.translate(8, -165)
    draw_head = side_head
    draw_head(ctx, f, t, blink=((t + f.get('seed', 0)) % 3.7) < 0.12, closed=(a == 'sleep'))
    ctx.translate(-8, 165)
    for kind, pos in props:
        if kind == 'cone':
            x_, y_ = pos
            ctx.move_to(x_ - 9, y_ - 6); ctx.line_to(x_ + 9, y_ - 6); ctx.line_to(x_, y_ + 18); ctx.close_path()
            fill_stroke(ctx, hx('#e0a95f'), 2.5)
            ctx.arc(x_, y_ - 12, 11, 0, 6.3); fill_stroke(ctx, hx('#ffafcc'), 2.5)
        else:
            prop_in_hand(ctx, kind, pos[0], pos[1], t)
    ctx.restore()


def back_head(ctx, f, t=0.0):
    hair = HAIR.get(f.get('hairc', 'brown'), HAIR['brown'])
    style = f.get('hair', 'short'); hat = f.get('hat', 'none')
    for ex in (-38, 38):
        ctx.save(); ctx.translate(ex, 4); ctx.scale(0.6, 1); ctx.arc(0, 0, 9, 0, 6.3); ctx.restore()
        fill_stroke(ctx, f['skin'], 2.5)
    ctx.arc(0, 0, 38, 0, 6.3); fill_stroke(ctx, f['skin'], 4)
    if style != 'bald' or hat == 'none':
        if style == 'long':
            rrect(ctx, -42, -36, 84, 100, 30); fill_stroke(ctx, hair, 4)
        elif style == 'bob':
            rrect(ctx, -46, -38, 92, 66, 24); fill_stroke(ctx, hair, 4)
        elif style != 'bald':
            ctx.arc(0, -2, 38.5, math.pi * 0.92, math.pi * 2.08); ctx.close_path(); fill_stroke(ctx, hair, 4)
            if style == 'bun':
                ctx.arc(0, -38, 16, 0, 6.3); fill_stroke(ctx, hair, 3)
    hc = HATC.get(f.get('hatc'), INK)
    if hat == 'beanie':
        ctx.arc(0, -17, 40, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, 4)
        rrect(ctx, -42, -30, 84, 17, 7); fill_stroke(ctx, dark(hc, 0.8), 4)
    elif hat in ('cap', 'flatcap', 'bucket'):
        ctx.arc(0, -10, 38, math.pi, 2 * math.pi); ctx.close_path(); fill_stroke(ctx, hc, 4)
        if hat == 'cap' and f.get('back'):
            rrect(ctx, -22, -14, 44, 10, 5); fill_stroke(ctx, hc, 3)
    elif hat in ('police', 'pilot'):
        col = HATC['navy'] if hat == 'police' else HATC['black']
        ctx.move_to(-44, -26); ctx.line_to(-36, -58); ctx.line_to(36, -58); ctx.line_to(44, -26); ctx.close_path()
        fill_stroke(ctx, col, 4)
    elif hat == 'top':
        rrect(ctx, -26, -84, 52, 60, 4); fill_stroke(ctx, hc, 4); rrect(ctx, -44, -30, 88, 11, 5); fill_stroke(ctx, hc, 4)
    elif hat == 'pillbox':
        rrect(ctx, -22, -58, 44, 22, 6); fill_stroke(ctx, hc, 3)
    elif hat == 'headphones':
        ctx.arc(0, -4, 44, math.pi * 1.05, math.pi * 1.95); ctx.set_source_rgb(*INK); ctx.set_line_width(7); ctx.stroke()
