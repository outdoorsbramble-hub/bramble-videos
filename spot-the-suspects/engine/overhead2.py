"""Spot the Suspects, hand-inked high-angle style, v2: dense working airport."""
import math, random
import cairocffi as cairo
from overhead import (W, H, INKC, hx, nz, BOIL, wob_path, ell_pts, rect_pts, poly_pts, ink, shape, hatch_clip,
                      shadow_ell, PAL, SKINS, HAIRS, CLOTH, plane_top, box, floor)
import pirate

PANTS = [hx(c) for c in ('#3d3d3d', '#2f3e5c', '#5c4a3a', '#6b7280', '#24324a', '#4a5d3a', '#7a5c3e')]
BW = (hx('#f4f4f4'), hx('#1f1f26')); RB = (hx('#e63946'), hx('#1f1f26'))

def txt(ctx, s, x, y, size, col, font="Archivo Black", anchor='c'):
    ctx.select_font_face(font); ctx.set_font_size(size)
    xb, yb, tw, th, _, _ = ctx.text_extents(s)
    px = x - tw / 2 - xb if anchor == 'c' else x - xb
    ctx.move_to(px, y - yb - th / 2); ctx.set_source_rgb(*col); ctx.show_text(s)

def limb(ctx, x0, y0, x1, y1, col, w=4.6):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(x0, y0); ctx.line_to(x1, y1)
    ctx.set_source_rgb(*INKC); ctx.set_line_width(w + 3); ctx.stroke_preserve()
    ctx.set_source_rgb(*col); ctx.set_line_width(w); ctx.stroke()
    ctx.set_line_cap(cairo.LINE_CAP_BUTT)

def held(ctx, kind, x, y, f, sd, t):
    if pirate.held(ctx, kind, x, y, f, sd, t):
        return
    if kind == 'phone':
        ctx.rectangle(x - 2.6, y - 7, 5.2, 8.5); ink(ctx, hx('#222222'), 1)
        ctx.rectangle(x - 1.6, y - 6, 3.2, 6); ctx.set_source_rgb(*hx('#8fd3ff')); ctx.fill()
    elif kind == 'cup':
        wob_path(ctx, [(x - 3.5, y - 9), (x + 3.5, y - 9), (x + 2.6, y + 1), (x - 2.6, y + 1)], sd + 61, 0.2)
        ink(ctx, hx('#ffffff'), 1.1)
        ctx.rectangle(x - 3, y - 6, 6, 3); ctx.set_source_rgb(*hx('#8a5a3b')); ctx.fill()
    elif kind == 'paper':
        wob_path(ctx, rect_pts(x - 16, y - 16, 32, 22, 6), sd + 62, 0.3); ink(ctx, hx('#f4f1e8'), 1.2)
        ctx.set_source_rgba(*INKC, 0.5); ctx.set_line_width(0.9)
        for k in range(4):
            ctx.move_to(x - 13, y - 11 + k * 4.5); ctx.line_to(x - 2, y - 11 + k * 4.5)
            ctx.move_to(x + 2, y - 11 + k * 4.5); ctx.line_to(x + 13, y - 11 + k * 4.5)
        ctx.stroke()
        if f.get('headline'):
            ctx.rectangle(x - 15, y - 16, 30, 5); ctx.set_source_rgb(*hx('#d62828')); ctx.fill()
    elif kind == 'finger':
        ctx.move_to(x, y + 4); ctx.line_to(x, y - 4); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.5); ctx.stroke()
        shape(ctx, [(x - 6, y), (x + 6, y), (x + 7, y - 12), (x + 2, y - 13), (x + 2, y - 26), (x - 2, y - 27), (x - 3, y - 13), (x - 7, y - 11)],
              hx(f.get('fingerc', '#ffd60a')), sd + 71, 0.3, 1.2)
    elif kind == 'hotdog':
        c_ = ctx; c_.save(); c_.translate(x, y - 3); c_.rotate(-0.4)
        shape(c_, ell_pts(0, 0, 8, 3.4, 8), hx('#e9c46a'), sd + 72, 0.2, 1)
        shape(c_, ell_pts(0, -1, 9.5, 1.8, 8), hx('#c8553d'), sd + 73, 0.1, 0.8)
        c_.move_to(-6, -2); c_.curve_to(-3, -4, 0, 0, 3, -2); c_.set_source_rgb(*hx('#ffd60a')); c_.set_line_width(1); c_.stroke()
        c_.restore()
    elif kind == 'flag':
        ctx.move_to(x, y + 4); ctx.line_to(x, y - 30); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.4); ctx.stroke()
        wv = 2 * math.sin(t * 7 + sd)
        shape(ctx, [(x, y - 30), (x + 18, y - 28 + wv), (x + 17, y - 18 + wv), (x, y - 20)], hx(f.get('flagc', '#2a9d8f')), sd + 74, 0.3, 1.1)
        ctx.rectangle(x + 1, y - 26 + wv * 0.5, 16, 2.5); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    elif kind == 'hdtray':
        ctx.move_to(x - 14, y - 2); ctx.line_to(x - 6, y - 28); ctx.move_to(x + 14, y - 2); ctx.line_to(x + 6, y - 28)
        ctx.set_source_rgb(*hx('#6c584c')); ctx.set_line_width(1.6); ctx.stroke()
        shape(ctx, rect_pts(x - 17, y - 6, 34, 10, 3), hx('#ffffff'), sd + 75, 0.3, 1.3)
        for q in range(4):
            ctx.save(); ctx.translate(x - 11 + q * 7.5, y - 3)
            shape(ctx, ell_pts(0, 0, 3, 5.5, 8), hx('#e9c46a'), sd + 76 + q, 0.1, 0.8)
            ctx.rectangle(-1, -5, 2, 10); ctx.set_source_rgb(*hx('#c8553d')); ctx.fill()
            ctx.restore()
    elif kind == 'parkmap':
        wob_path(ctx, rect_pts(x - 17, y - 16, 34, 23, 6), sd + 62, 0.3); ink(ctx, hx('#fdf0d5'), 1.2)
        for (mx, my, mr, col) in ((-9, -9, 5, '#90be6d'), (7, -10, 4, '#4cc9f0'), (-2, 0, 4.5, '#f9c74f'), (10, 1, 3.5, '#f94144')):
            ctx.arc(x + mx, y + my, mr, 0, 6.3); ctx.set_source_rgb(*hx(col)); ctx.fill()
        ctx.set_source_rgba(*INKC, 0.6); ctx.set_line_width(1)
        ctx.move_to(x - 14, y + 4); ctx.curve_to(x - 4, y - 14, x + 4, y + 6, x + 14, y - 12); ctx.stroke()
        ctx.arc(x + 4, y - 4, 1.8, 0, 6.3); ctx.set_source_rgb(*hx('#d62828')); ctx.fill()
    elif kind == 'floss':
        ctx.move_to(x, y); ctx.line_to(x + 1, y - 12); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(1.4); ctx.stroke()
        shape(ctx, ell_pts(x + 1, y - 19, 7, 8, 10), hx('#ffafcc'), sd + 67, 0.6, 1)
    elif kind == 'icecream':
        ctx.move_to(x - 3, y - 6); ctx.line_to(x + 3, y - 6); ctx.line_to(x, y + 3); ctx.close_path(); ink(ctx, hx('#e0a96d'), 1)
        shape(ctx, ell_pts(x, y - 8, 4, 3.6, 8), hx(f.get('icec', '#ffd6e0')), sd + 68, 0.3, 1)
    elif kind == 'hammer':
        ctx.move_to(x, y + 4); ctx.line_to(x, y - 22); ctx.set_source_rgb(*hx('#8d5524')); ctx.set_line_width(2.4); ctx.stroke()
        shape(ctx, rect_pts(x - 8, y - 30, 16, 9, 4), hx('#e63946'), sd + 69, 0.3, 1.2)
    elif kind == 'book':
        wob_path(ctx, rect_pts(x - 7, y - 8, 14, 10, 5), sd + 63, 0.2); ink(ctx, f.get('bookc', hx('#e76f51')), 1.1)
    elif kind == 'bag':
        wob_path(ctx, rect_pts(x - 6, y, 12, 13, 5), sd + 64, 0.3); ink(ctx, f.get('bagc', hx('#f4a261')), 1.2)
        ctx.move_to(x - 3, y); ctx.curve_to(x - 3, y - 5, x + 3, y - 5, x + 3, y); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.2); ctx.stroke()
    elif kind == 'passport':
        ctx.rectangle(x - 3, y - 6, 6, 8); ink(ctx, hx('#7b2d26'), 1)
    elif kind == 'wallet':
        # E17: a fat purple wallet with a gold clasp and notes poking out
        ctx.rectangle(x - 3, y - 12, 3, 4); ctx.rectangle(x + 1, y - 13, 3, 5); ctx.set_source_rgb(*hx('#7bd389')); ctx.fill()
        ctx.rectangle(x - 6, y - 9, 12, 9); ink(ctx, hx('#8e44ad'), 1.1)
        ctx.rectangle(x - 1.6, y - 6, 3.2, 3); ctx.set_source_rgb(*hx('#ffc93c')); ctx.fill()
    elif kind == 'lolly':
        ctx.move_to(x, y); ctx.line_to(x + 1, y - 11); ctx.set_source_rgb(1, 1, 1); ctx.set_line_width(1.4); ctx.stroke()
        ctx.arc(x + 1, y - 14, 3.6, 0, 6.3); ink(ctx, hx('#ff4d8d'), 1)
    elif kind == 'sandwich':
        wob_path(ctx, [(x - 6, y + 2), (x + 6, y + 2), (x, y - 6)], sd + 65, 0.2); ink(ctx, hx('#f4d58d'), 1.1)
    elif kind == 'basket':
        wob_path(ctx, rect_pts(x - 8, y - 2, 16, 9, 5), sd + 66, 0.3); ink(ctx, hx('#e63946'), 1.2)
    elif kind == 'boardingpass':
        ctx.rectangle(x - 4, y - 7, 8, 9); ink(ctx, hx('#ffffff'), 1)
    elif kind == 'magnifier':
        ctx.move_to(x, y); ctx.line_to(x + 6, y + 8); ctx.set_source_rgb(*hx('#5a3825')); ctx.set_line_width(2.6); ctx.stroke()
        ctx.arc(x - 3, y - 4, 7, 0, 6.3); ctx.set_source_rgba(0.7, 0.9, 1, 0.6); ctx.fill_preserve()
        ctx.set_source_rgb(*hx('#f5c518')); ctx.set_line_width(2.2); ctx.stroke()
    elif kind == 'watch':
        ctx.arc(x, y - 2, 3, 0, 6.3); ink(ctx, hx('#f5c518'), 1.2)

def person(ctx, x, y, u, f, t=0.0, pose='stand', view='front', walk=None, sid=0, act=None, stride=1.0):
    """Feet at (x, y). Hand-inked figure seen from a high front angle."""
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u)
    sd = sid * 3.17 + 1
    kid = f.get('kid'); big = f.get('big')
    if kid:
        ctx.scale(0.7, 0.7)
    if pose == 'lie':
        ctx.rotate(-math.pi / 2 * 0.97); ctx.translate(-30, 10)
    bw = 15 if big else 12.5
    sit = pose == 'sit'
    back = view == 'back'
    act = act if act is not None else f.get('act')
    if pose not in ('sit', 'lie'):
        shadow_ell(ctx, 6, 1, 17, 5)
    # --- gait: phase-driven, two legs in anti-phase, body bob/sway, counter-swinging arms ---
    back = view == 'back'
    fwd = -1 if back else 1
    if walk is not None and pose not in ('sit', 'lie'):
        ph = walk
        cph = math.cos(ph); sph = math.sin(ph)
        bob = -1.7 * stride * (1 - abs(cph)) + 0.5 * stride   # highest as the legs pass each other
        sway = 0.9 * sph
        tilt = 0.035 * sph * min(stride, 1.4)
        gait = True
    else:
        # idle: breathing and the odd weight shift, different for everyone
        ph = 0.0; cph = 0.0
        br = math.sin(t * 2.1 + sid * 1.7)
        ws = math.sin(t * 0.55 + sid * 2.3)
        bob = -0.45 * br if pose not in ('lie',) else 0
        sway = (0.9 * ws * ws * ws) if pose == 'stand' else 0
        tilt = 0.02 * ws * ws * ws if pose == 'stand' else 0
        gait = False
    pants = f.get('pants', PANTS[0])
    lift = 0
    if sit:
        for k, lx in enumerate((-6, 6)):
            shape(ctx, rect_pts(lx - 4, -16, 8, 9, 4), pants, sd + k, 0.3, 1.6)
            shape(ctx, rect_pts(lx - 3.5, -9, 7, 8, 4), pants, sd + 2 + k, 0.3, 1.6)
            shape(ctx, ell_pts(lx, -1, 4.5, 2.6, 8), INKC, sd + 4 + k, 0.2, 1)
        lift = 9
    else:
        legc = pants if not f.get('skirt') else f['skin']
        legs = []
        for k, lx in enumerate((-5, 5)):
            if gait:
                pk = ph + k * math.pi
                fy = fwd * math.cos(pk) * 3.4 * stride            # foot forward/back (toward/away from camera)
                fl = max(0.0, math.sin(pk)) * 3.8 * stride         # foot lifts while it swings through
                fx = lx + sway * 0.3
            else:
                fy = 0; fl = 0
                fx = lx + (0.6 * sway if (k == 0) == (sway > 0) else 0.2 * sway)
            legs.append((fy, k, lx, fx, fl))
        # draw the leg that is further back first
        for fy, k, lx, fx, fl in sorted(legs):
            hipx, hipy = lx * 0.9 + sway, -16 + bob
            fty = -1 + fy - fl
            pts = [(hipx - 3.6, hipy), (hipx + 3.6, hipy), (fx + 3.4, fty - 1), (fx - 3.4, fty - 1)]
            shape(ctx, poly_pts(pts, 4), legc, sd + k, 0.35, 1.7)
            shape(ctx, ell_pts(fx, fty, 4.6, 2.6 - 0.5 * min(1, fl / 3), 8), f.get('shoes', INKC), sd + 4 + k, 0.2, 1)
    ctx.translate(sway, lift * 0.6 + bob)
    ctx.rotate(tilt)
    # back items
    if f.get('sack'):
        shape(ctx, ell_pts(-bw - 9, -32, 10, 13, 12), hx('#b08954'), sd + 9, 0.6, 2)
        txt(ctx, "$", -bw - 9, -30, 11, INKC)
    if back and f.get('backpack'):
        pass
    top, bot = -47, (-9 if f.get('coat') else -14)
    if f.get('skirt'):
        bot = -12
    pts = poly_pts([(-bw + 1, top), (bw - 1, top), (bw + 1.5, bot), (-bw - 1.5, bot)], 6)
    st = f.get('stripes')
    wob_path(ctx, pts, sd + 11, 0.45)
    if st:
        ctx.save(); ctx.clip_preserve(); ctx.set_source_rgb(*st[0]); ctx.fill_preserve(); ctx.new_path()
        ctx.set_source_rgb(*st[1]); yy = top + 3
        while yy < bot:
            ctx.rectangle(-bw - 3, yy, 2 * bw + 6, 3.2); yy += 6.4
        ctx.fill(); ctx.restore()
        wob_path(ctx, pts, sd + 11, 0.45); ctx.set_source_rgb(*INKC); ctx.set_line_width(2); ctx.stroke()
    else:
        ink(ctx, f['shirt'], 2)
    sh = st[1] if st else f['shirt']
    # outfit details
    if f.get('jacket') and not back:
        jc = f['jacket']
        for side in (-1, 1):
            wob_path(ctx, poly_pts([(side * (bw - 1), top), (side * 4, top), (side * 3, bot), (side * (bw + 1.5), bot)], 5), sd + 12 + side, 0.3)
            ink(ctx, jc, 1.6)
        sh = jc
    if f.get('vest'):
        ctx.save(); wob_path(ctx, pts, sd + 11, 0.45); ctx.clip()
        ctx.rectangle(-bw - 3, top, 2 * bw + 6, bot - top); ctx.set_source_rgb(*hx('#d4f20f')); ctx.fill()
        ctx.rectangle(-bw - 3, top + 16, 2 * bw + 6, 3); ctx.set_source_rgb(0.85, 0.85, 0.85); ctx.fill()
        ctx.restore(); wob_path(ctx, pts, sd + 11, 0.45); ctx.set_source_rgb(*INKC); ctx.set_line_width(2); ctx.stroke()
    if f.get('coat') and not back:
        ctx.move_to(0, top + 4); ctx.line_to(0, bot); ctx.set_source_rgba(*INKC, 0.55); ctx.set_line_width(1.2); ctx.stroke()
        ctx.rectangle(-bw - 1, -24, 2 * bw + 2, 3); ctx.set_source_rgba(*INKC, 0.3); ctx.fill()
    if f.get('tie') and not back:
        wob_path(ctx, [(0, top + 2), (-2, top + 14), (0, top + 17), (2, top + 14)], sd + 14, 0.2); ink(ctx, f['tie'], 1)
    if f.get('lanyard') and not back:
        ctx.move_to(-5, top + 1); ctx.line_to(0, top + 14); ctx.line_to(5, top + 1)
        ctx.set_source_rgb(*hx('#277da1')); ctx.set_line_width(1.4); ctx.stroke()
        ctx.rectangle(-3, top + 13, 6, 6); ink(ctx, hx('#ffffff'), 0.9)
    if f.get('badge') and not back:
        ctx.arc(-6, top + 10, 2.4, 0, 6.3); ink(ctx, hx('#f5c518'), 0.9)
    if f.get('pearls') and not back:
        for i in range(5):
            ctx.arc(-6 + i * 3, top + 3 + abs(i - 2) * 1.2, 1.4, 0, 6.3); ctx.set_source_rgb(1, 1, 1); ctx.fill()
    if f.get('scarf'):
        shape(ctx, rect_pts(-bw + 1, top - 1, 2 * bw - 2, 5, 5), f['scarf'], sd + 15, 0.3, 1.4)
        if not back:
            shape(ctx, rect_pts(bw - 8, top + 3, 4, 11, 4), f['scarf'], sd + 16, 0.2, 1.2)
    pirate.torso(ctx, f, bw, top, bot, back, False, 1, sd)
    if f.get('backpack'):
        if back:
            shape(ctx, rect_pts(-9, top + 4, 18, 22, 5), f['backpack'], sd + 17, 0.4, 1.8)
            shape(ctx, rect_pts(-6, top + 16, 12, 7, 4), tuple(c * 0.8 for c in f['backpack']), sd + 18, 0.2, 1.2)
        else:
            for side in (-1, 1):
                ctx.move_to(side * 7, top + 1); ctx.line_to(side * 8, top + 18)
            ctx.set_source_rgb(*f['backpack']); ctx.set_line_width(2.4); ctx.stroke()
    # arms
    hands = {}
    if gait:
        sw = cph * 4.2 * min(stride, 1.6) * fwd
        L = (-bw - 2 - abs(sw) * 0.15, -24 - sw); R = (bw + 2 + abs(sw) * 0.15, -24 + sw)
    else:
        L = (-bw - 2, -24); R = (bw + 2, -24)
    if sit:
        L, R = (-bw + 2, -20), (bw - 2, -20)
    a = act
    if a == 'phone':
        R = (6, -52); hands['R'] = 'phone'
    elif a == 'text':
        R = (4, -30); L = (-4, -30); hands['R'] = 'phone'
    elif a == 'selfie':
        R = (bw + 9, -72); hands['R'] = 'phone'
    elif a == 'wave':
        R = (bw + 8, -68 + math.sin(t * 9) * 3)
    elif a in ('cup', 'coffee'):
        R = (bw - 1, -32); hands['R'] = 'cup'
    elif a == 'drink':
        k = max(0, math.sin(t * 1.3 + sid))
        R = (bw - 1 - 6 * k, -32 - 20 * k); hands['R'] = 'cup'
    elif a == 'paper':
        L, R = (-13, -36), (13, -36); hands['P'] = 'paper'
    elif a == 'parkmap':
        L, R = (-14, -36), (14, -36); hands['P'] = 'parkmap'
    elif a in ('floss', 'icecream'):
        hands['R'] = a
    elif a == 'hammer':
        L, R = (-3, -44), (3, -44); hands['H'] = 1
    elif a == 'book':
        L, R = (-5, -26), (5, -26); hands['C'] = 'book'
    elif a == 'laptop':
        L, R = (-7, -18 + math.sin(t * 13) * 1), (7, -18 + math.sin(t * 11) * 1); hands['LAP'] = 1
    elif a == 'eat':
        k = max(0, math.sin(t * 1.6 + sid))
        R = (bw - 2 - 6 * k, -28 - 22 * k); hands['R'] = 'sandwich'
    elif a == 'bag':
        hands['L'] = 'bag'
    elif a == 'passport':
        R = (bw + 4, -38); hands['R'] = 'passport'
    elif a == 'boardingpass':
        R = (bw + 6, -42); hands['R'] = 'boardingpass'
    elif a == 'basket':
        L = (-bw - 3, -22); hands['L'] = 'basket'
    elif a == 'reach':
        L, R = (-8, -46), (8, -46)
    elif a == 'serve':
        L = (-8, -34 + math.sin(t * 3) * 3); R = (8 + math.sin(t * 2) * 4, -32)
    elif a == 'type':
        L, R = (-6, -30 + math.sin(t * 12) * 1), (6, -30 + math.sin(t * 11 + 1) * 1)
    elif a == 'lolly':
        hands['R'] = 'lolly'
    elif a == 'point':
        R = (bw + 16, -46)
    elif a == 'stretch':
        L, R = (-bw - 3, -80), (bw + 3, -80)
    elif a == 'wand':
        R = (bw + 6, -34 + math.sin(t * 4) * 8)
    elif a == 'shake':
        L, R = (-8 + math.sin(t * 20) * 2, -44), (8 + math.sin(t * 20) * 2, -44)
    elif a == 'rummage':
        k = math.sin(t * 7 + sid)
        L, R = (-7 + k * 2, -8 + k * 3), (7 - k * 2, -8 - k * 3)
    elif a == 'magnify':
        R = (bw + 9, -18 + math.sin(t * 2) * 3); hands['R'] = 'magnifier'
    elif a == 'tray':
        L, R = (-8, -38), (8, -38)
    elif a == 'hdtray':
        L, R = (-13, -22), (13, -22); hands['TR'] = 1
    elif a in ('finger', 'flag'):
        R = (bw + 4, -50 + 2 * math.sin(t * 6 + sd)); hands['R'] = a
    elif a == 'hotdog':
        hands['R'] = 'hotdog'
    elif a == 'watch':
        L = (-bw - 8, -26); hands['L'] = 'watch'
    for side, (hxp, hyp) in (('L', L), ('R', R)):
        sx_ = (-1 if side == 'L' else 1) * (bw - 1)
        limb(ctx, sx_, top + 3, hxp, hyp, sh)
        ctx.arc(hxp, hyp, 2.7, 0, 6.3); ink(ctx, f['skin'], 1.1)
        if side in hands:
            held(ctx, hands[side], hxp, hyp - (0 if hands[side] != 'bag' else -1), f, sd, t)
    if a == 'wand':
        limb(ctx, R[0], R[1], R[0] + 3, R[1] - 12, INKC, 2)
    # head
    hy = -57
    hair = f['hair']; style = f.get('hstyle', 'short'); hat = f.get('hat', 'none')
    if style == 'long':
        shape(ctx, ell_pts(0, hy + 7, 12.5, 15, 14), hair, sd + 21, 0.5, 2)
    elif style == 'bob':
        shape(ctx, rect_pts(-12.5, hy - 6, 25, 18, 5), hair, sd + 22, 0.5, 2)
    elif style == 'pony' and back:
        shape(ctx, ell_pts(0, hy + 10, 4, 9, 10), hair, sd + 26, 0.3, 1.6)
    elif style == 'afro':
        shape(ctx, ell_pts(0, hy - 3, 15, 14, 16), hair, sd + 27, 0.7, 2)
    shape(ctx, ell_pts(0, hy, 10.5, 10.5, 14), f['skin'], sd + 23, 0.35, 2)
    if back:
        if style not in ('bald',) and hat == 'none':
            shape(ctx, ell_pts(0, hy - 1, 10.8, 10.4, 14), hair, sd + 24, 0.4, 1.8)
    elif hat == 'none' and style not in ('bald',):
        shape(ctx, ell_pts(0, hy - 2, 10.8, 9.5, 12, math.pi * 0.95, math.pi * 2.05), hair, sd + 24, 0.4, 1.8)
        if style == 'bob':
            shape(ctx, rect_pts(-10.5, hy - 9, 21, 6, 5), hair, sd + 25, 0.3, 1.5)
        if style == 'pony':
            shape(ctx, ell_pts(0, hy - 12, 4, 3.5, 8), hair, sd + 28, 0.2, 1.2)
        if style == 'bun':
            shape(ctx, ell_pts(0, hy - 12, 5, 4.5, 8), hair, sd + 29, 0.2, 1.4)
    if not back:
        ey = hy + 2
        closed = a == 'sleep' or pose == 'lie'
        if f.get('shades'):
            ctx.rectangle(-7.5, ey - 2.2, 6, 3.4); ctx.rectangle(1.5, ey - 2.2, 6, 3.4); ctx.set_source_rgb(*f['shades']); ctx.fill()
        elif closed:
            for ex in (-3.5, 3.5):
                ctx.move_to(ex - 2, ey); ctx.line_to(ex + 2, ey)
            ctx.set_source_rgb(*INKC); ctx.set_line_width(1.2); ctx.stroke()
        else:
            look = 1.2 * math.sin(t * 1.4 + sid) if f.get('shifty') else 0
            for ex in (-3.5, 3.5):
                ctx.arc(ex + look, ey, 1.3, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
            if f.get('glasses'):
                for ex in (-3.5, 3.5):
                    ctx.arc(ex, ey, 2.8, 0, 6.3)
                ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
        if f.get('brows'):
            ctx.move_to(-6, ey - 4.5); ctx.line_to(-1.5, ey - 3); ctx.move_to(6, ey - 4.5); ctx.line_to(1.5, ey - 3)
            ctx.set_source_rgb(*INKC); ctx.set_line_width(1.3); ctx.stroke()
        if f.get('stubble'):
            ctx.save(); ctx.translate(0, hy + 6.5); ctx.scale(1, 0.5); ctx.arc(0, 0, 7.5, 0, 6.3); ctx.restore()
            ctx.set_source_rgba(0.2, 0.22, 0.3, 0.35); ctx.fill()
        if f.get('beard'):
            ctx.save(); ctx.translate(0, hy + 6.5); ctx.scale(1, 0.6); ctx.arc(0, 0, 7.5, 0, math.pi); ctx.restore()
            ctx.set_source_rgb(*hair); ctx.fill()
        if f.get('stache'):
            ctx.rectangle(-3.5, hy + 4.5, 7, 1.8); ctx.set_source_rgb(*hair); ctx.fill()
        if f.get('lips'):
            ctx.arc(0, hy + 6.5, 1.8, 0, 6.3); ctx.set_source_rgb(*hx('#d00030')); ctx.fill()
        elif f.get('mood') == 'grin':
            ctx.move_to(-5, hy + 4.5); ctx.curve_to(-3, hy + 9.5, 3, hy + 9.5, 5, hy + 4.5); ctx.close_path()
            ctx.set_source_rgb(1, 1, 1); ctx.fill_preserve(); ctx.set_source_rgb(*INKC); ctx.set_line_width(0.9); ctx.stroke()
            if f.get('sack'):
                ctx.rectangle(0.8, hy + 4.8, 1.8, 1.8); ctx.set_source_rgb(*hx('#f5c518')); ctx.fill()
        elif f.get('mood') == 'smile':
            ctx.arc(0, hy + 4, 3.5, 0.3, math.pi - 0.3); ctx.set_source_rgb(*INKC); ctx.set_line_width(1.0); ctx.stroke()
        elif a == 'sleep' or f.get('mood') == 'o':
            ctx.arc(0, hy + 6.5, 1.4, 0, 6.3); ctx.set_source_rgb(*INKC); ctx.fill()
        if f.get('freckles'):
            for fx_ in (-5, -4, 4, 5):
                ctx.arc(fx_, hy + 4.5, 0.6, 0, 6.3)
            ctx.set_source_rgba(0.6, 0.3, 0.15, 0.7); ctx.fill()
    if f.get('pillow'):
        shape(ctx, ell_pts(0, hy + 10, 11, 4, 12, -0.2, math.pi + 0.2), f['pillow'], sd + 30, 0.3, 1.6)
    if f.get('headphones'):
        ctx.arc(0, hy - 1, 11.5, math.pi * 1.05, math.pi * 1.95); ctx.set_source_rgb(*INKC); ctx.set_line_width(2.2); ctx.stroke()
        for ex in (-11, 11):
            ctx.arc(ex, hy + 1, 3.2, 0, 6.3); ink(ctx, f['headphones'], 1)
    hc = f.get('hatc', PAL['black'])
    if hat == 'beanie':
        shape(ctx, ell_pts(0, hy - 3, 11.5, 9.5, 12, math.pi, 2 * math.pi), hc, sd + 31, 0.35, 2)
        shape(ctx, rect_pts(-11.5, hy - 5, 23, 4.5, 6), tuple(c * 0.8 for c in hc), sd + 32, 0.3, 1.6)
        if f.get('pom'):
            shape(ctx, ell_pts(0, hy - 14, 3.5, 3.2, 8), hc, sd + 33, 0.2, 1.2)
    elif hat == 'cap':
        shape(ctx, ell_pts(0, hy - 3, 11, 9, 12, math.pi, 2 * math.pi), hc, sd + 33, 0.35, 2)
        if f.get('capback') or back:
            shape(ctx, rect_pts(-6, hy - 15, 12, 5, 5), hc, sd + 34, 0.3, 1.5)
        else:
            shape(ctx, ell_pts(0, hy - 1, 9, 4, 10, 0, math.pi), hc, sd + 34, 0.3, 1.5)
    elif hat == 'top':
        shape(ctx, ell_pts(0, hy - 6, 14, 5, 12), hc, sd + 35, 0.3, 1.6)
        shape(ctx, rect_pts(-8, hy - 22, 16, 15, 5), hc, sd + 36, 0.3, 1.8)
    elif hat == 'bucket':
        shape(ctx, ell_pts(0, hy - 3, 14, 6, 12), hc, sd + 38, 0.3, 1.6)
        shape(ctx, ell_pts(0, hy - 7, 9, 7, 10), hc, sd + 39, 0.3, 1.6)
    elif hat == 'flat':
        shape(ctx, ell_pts(1, hy - 5, 12, 7, 12), hc, sd + 40, 0.3, 1.6)
    elif hat in ('police', 'pilot', 'peak'):
        col = PAL['navy'] if hat != 'pilot' else hx('#1b1b1b')
        shape(ctx, ell_pts(0, hy - 6, 13, 6.5, 12), col, sd + 41, 0.3, 1.6)
        ctx.rectangle(-11, hy - 6, 22, 2.5)
        ctx.set_source_rgb(*((1, 1, 1) if hat == 'police' else hx('#f5c518'))); ctx.fill()
        if not back:
            shape(ctx, ell_pts(0, hy - 1, 9, 3, 10, 0, math.pi), INKC, sd + 42, 0.2, 1.2)
    elif hat == 'pillbox':
        shape(ctx, ell_pts(0, hy - 9, 6.5, 3.5, 8), hc, sd + 43, 0.2, 1.3)
    elif hat == 'hood':
        shape(ctx, ell_pts(0, hy, 13, 12.5, 14, math.pi * 0.85, math.pi * 2.15), hc, sd + 44, 0.4, 1.8)
    pirate.head_front(ctx, f, hy, back, sd)
    if hands.get('P'):
        held(ctx, hands['P'] if isinstance(hands['P'], str) else 'paper', 0, -40, f, sd, t)
    if hands.get('H'):
        held(ctx, 'hammer', 0, -42, f, sd, t)
    if hands.get('TR'):
        held(ctx, 'hdtray', 0, -20, f, sd, t)
    if hands.get('C'):
        held(ctx, 'book', 0, -24, f, sd, t)
    if hands.get('LAP'):
        wob_path(ctx, rect_pts(-12, -24, 24, 12, 6), sd + 70, 0.3); ink(ctx, hx('#adb5bd'), 1.4)
        ctx.rectangle(-9, -22, 18, 7); ctx.set_source_rgb(*hx('#8fd3ff')); ctx.fill()
    if a == 'sleep' or pose == 'lie':
        for k in range(2):
            ap = (t * 0.6 + k * 0.5) % 1.0
            txt(ctx, "z", 12 + ap * 10, hy - 8 - ap * 18, 8 + ap * 5, hx('#277da1'))
    ctx.restore()

# ---------------- people generation ----------------
HAIR_STYLES = ['short', 'short', 'short', 'long', 'bob', 'bald', 'pony', 'bun', 'afro']
HATS = ['none'] * 7 + ['beanie', 'cap', 'bucket', 'flat', 'hood']
SHADES = [INKC, hx('#7b1fa2'), hx('#c9184a'), hx('#264653')]

def rand_person(rng, **over):
    while True:
        f = dict(skin=rng.choice(SKINS), hair=rng.choice(HAIRS), hstyle=rng.choice(HAIR_STYLES),
                 shirt=rng.choice(CLOTH), pants=rng.choice(PANTS), hat=rng.choice(HATS),
                 hatc=rng.choice(CLOTH + [PAL['black']] * 3), kid=rng.random() < 0.12, big=rng.random() < 0.18,
                 coat=rng.random() < 0.22, pom=rng.random() < 0.5)
        if rng.random() < 0.17:
            f['stripes'] = rng.choice([BW, RB, (hx('#f4f4f4'), hx('#277da1')), (hx('#f4f4f4'), hx('#e63946')), (hx('#2a9d8f'), hx('#e9c46a'))])
            f['shirt'] = f['stripes'][1]
        if rng.random() < 0.2:
            f['jacket'] = rng.choice(CLOTH + [hx('#3d3d3d')])
        if rng.random() < 0.14:
            f['shades'] = rng.choice(SHADES)
        elif rng.random() < 0.12:
            f['glasses'] = True
        if rng.random() < 0.28:
            f['backpack'] = rng.choice(CLOTH)
        if rng.random() < 0.12:
            f['scarf'] = rng.choice(CLOTH)
        if rng.random() < 0.1:
            f['pillow'] = rng.choice(CLOTH)
        if rng.random() < 0.1:
            f['headphones'] = rng.choice(CLOTH)
        if not f['kid']:
            r = rng.random()
            if r < 0.12:
                f['beard'] = True
            elif r < 0.22:
                f['stubble'] = True
            elif r < 0.27:
                f['stache'] = True
        if f['kid'] and rng.random() < 0.4:
            f['freckles'] = True
        if rng.random() < 0.1:
            f['skirt'] = True
        f.update(over)
        if f.get('stripes') in (BW, RB):
            f['stripes'] = (hx('#f4f4f4'), hx('#277da1')); f['shirt'] = f['stripes'][1]
        if f['hat'] == 'beanie' and f['hatc'] == PAL['black']:
            f['hatc'] = hx('#e9c46a')
        if f.get('shades') == hx('#7b1fa2'):
            f['shades'] = INKC
        sid_like = f.get('stripes') == BW and f['hat'] == 'beanie' and f['hatc'] == PAL['black'] and f.get('big')
        lola_like = f['hstyle'] == 'bob' and f.get('coat') and f['shirt'] == hx('#8e44ad') and f['hair'] == hx('#16161a')
        zig_like = f.get('kid') and f.get('stripes') == RB and f['hat'] == 'cap' and f['hatc'] == PAL['black']
        if not (sid_like or lola_like or zig_like):
            return f

STAFF = {
    'checkin': dict(shirt=hx('#264653'), scarf=hx('#e76f51'), hat='pillbox', hatc=hx('#e76f51'), lanyard=True),
    'security': dict(shirt=hx('#f6f4ee'), jacket=hx('#2b2d42'), hat='none', lanyard=True, badge=True),
    'cleaner': dict(shirt=hx('#577590'), vest=True, hat='cap', hatc=hx('#577590')),
    'barista': dict(shirt=hx('#3d3d3d'), hat='cap', hatc=hx('#e76f51')),
    'pilot': dict(shirt=hx('#f6f4ee'), jacket=hx('#1b1b1b'), tie=hx('#1b1b1b'), hat='pilot'),
    'crew': dict(shirt=hx('#264653'), scarf=hx('#e63946'), hat='pillbox', hatc=hx('#e63946'), skirt=True),
    'gate': dict(shirt=hx('#264653'), scarf=hx('#e9c46a'), hat='none', lanyard=True),
    'porter': dict(shirt=hx('#e9c46a'), vest=True, hat='cap', hatc=hx('#264653')),
    'police': dict(shirt=hx('#1d2c5e'), hat='police', badge=True),
    'shop': dict(shirt=hx('#c1121f'), lanyard=True, hat='none'),
}

def staff(rng, role, **over):
    f = rand_person(rng, kid=False, stripes=None, coat=False, backpack=None, pillow=None, headphones=None, skirt=False)
    f.pop('stripes', None); f.pop('jacket', None)
    f.update(STAFF[role]); f.update(over)
    return f

# ---------------- the crooks ----------------
SID = dict(skin=SKINS[1], hair=HAIRS[0], hstyle='bald', hat='beanie', hatc=PAL['black'], stripes=BW, shirt=BW[1],
           pants=hx('#3d3d3d'), big=True, stubble=True, sack=True, brows=True, shifty=True, headline=True)
LOLA = dict(skin=SKINS[0], hair=hx('#16161a'), hstyle='bob', shirt=hx('#8e44ad'), coat=True, pants=hx('#2b2d42'),
            shades=hx('#7b1fa2'), lips=True, pearls=True)
ZIGGY = dict(skin=SKINS[0], hair=hx('#a33b1b'), hat='cap', hatc=PAL['black'], capback=True, stripes=RB, shirt=RB[1],
             pants=hx('#2f3e5c'), kid=True, freckles=True, shifty=True, brows=True)
