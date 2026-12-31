src = open('rink.py').read()
def R(a, b, n=1):
    global src
    assert src.count(a) == n, (a[:60], src.count(a)); src = src.replace(a, b)
R('"""S2E2: the City Ice Rink on Christmas Day.', '''"""E15 (31 Dec 2026): the rink on New Year's Eve with a STAR THIEF instead of the pirate crew (CFG crew=False).
Frame 0 (scene time < THIEF_HIDE): he stands beside the Christmas tree, seen from behind, holding its gold star over his
head. From THIEF_HIDE he wobbles on the ice at HIDE_AT (star hidden); from STAR_SHOW he holds the star up again (reveal).
Clues: red bobble hat, green scarf, on skates. Look-alikes share one or two of them, never all three.
Originally S2E2: the City Ice Rink on Christmas Day.''')
R('CFG = {"dog_theft": 37.3, "theft": 37.3, "tmax": 1e9, "marge_go": 36.4, "chip": 42.0}',
  '''CFG = {"dog_theft": 1e9, "theft": 1e9, "tmax": 1e9, "marge_go": 1e9, "chip": 1e9, "crew": False}

# ---------------------------------------------------------------- the star thief (E15)
NAVY = hx('#2b3a55'); RHAT = hx('#d62828'); GSCARF = hx('#2b9348')
THIEF = dict(skin=hx('#f1c27d'), hair=hx('#3b2416'), hstyle='short', shirt=NAVY, pants=hx('#1b1b1f'), coat=True,
             hat='beanie', hatc=RHAT, pom=True, scarf=GSCARF, stubble=False, kid=False, big=False)
THIEF_HIDE = 5.0                     # scene time from which he is on the ice
STAR_SHOW = 1e9                      # scene time from which he holds the star up again (set by the episode)
TH_START = (226, 1652)               # beside the tree, back to us, star over his head
HIDE_AT = (842, 1248)                # wobbling on the ice by the lower-right circle
def thief_state(st):
    if st >= THIEF_HIDE:
        return HIDE_AT[0], HIDE_AT[1], 'front', st >= STAR_SHOW
    return TH_START[0], TH_START[1], 'back', True
def thief_pos(st):
    s_ = thief_state(st); return s_[0], s_[1]
def is_red(c): return c is not None and c[0] > 0.6 and c[1] < 0.4 and c[2] < 0.4
def is_green(c): return c is not None and c[1] > c[0] + 0.12 and c[1] > c[2] - 0.02
def clean(f):
    """No random extra may match all three clues: a red bobble hat + green scarf loses the scarf."""
    if f.get('hat') == 'beanie' and is_red(f.get('hatc')) and is_green(f.get('scarf')):
        f = dict(f, scarf=None)
    return f
def big_star(c, x, y, s=1.0, rot=0.0, glow=0.0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s)
    if glow > 0:
        g = cairo.RadialGradient(0, 0, 4, 0, 0, 30)
        g.add_color_stop_rgba(0, 1, 0.9, 0.3, 0.8 * glow); g.add_color_stop_rgba(1, 1, 0.9, 0.3, 0)
        c.arc(0, 0, 30, 0, 6.3); c.set_source(g); c.fill()
    c.move_to(0, -14)
    for q in range(1, 10):
        rr = 14 if q % 2 == 0 else 6
        c.line_to(rr * math.sin(q * math.pi / 5), -rr * math.cos(q * math.pi / 5))
    c.close_path(); c.set_source_rgb(*hx('#ffd60a')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(1.3); c.stroke()
    c.move_to(-3, -7); c.line_to(-1, -2); c.set_source_rgba(1, 1, 1, 0.8); c.set_line_width(1.5); c.stroke()
    c.restore()''')
# the tree: no little star (the big one on top has been stolen); a bare wire spike on top
R('''    # a gold star tied lower on the tree (Squawk sits on the very top)
    c.save(); c.translate(x + 18, y - 120); c.rotate(0.3)
    c.move_to(0, -6)
    for q in range(1, 10):
        rr = 6 if q % 2 == 0 else 2.6
        c.line_to(rr * math.sin(q * math.pi / 5), -rr * math.cos(q * math.pi / 5))
    c.close_path(); c.set_source_rgb(*hx('#ffd60a')); c.fill_preserve(); c.set_source_rgb(*INKC); c.set_line_width(0.8); c.stroke()
    c.restore()''', '''    # the bare spike on top where the star was
    c.move_to(x, y - 194); c.line_to(x, y - 210); c.set_source_rgb(*hx('#adb5bd')); c.set_line_width(2.2); c.stroke()''')
# crew off
R('''    items.append((lambda tt: redbeard_pos(tt)[1], len(items), redbeard))''',
  '''    if CFG['crew']:
        items.append((lambda tt: redbeard_pos(tt)[1], len(items), redbeard))''')
R('''    items.append((lambda tt: marge_pos(tt)[1], len(items), marge))''',
  '''    if CFG['crew']:
        items.append((lambda tt: marge_pos(tt)[1], len(items), marge))''')
R('''    items.append((lambda tt: BN_Y, len(items), barney))''',
  '''    if CFG['crew']:
        items.append((lambda tt: BN_Y, len(items), barney))''')
R('''    add(1764, pip)''', '''    if CFG['crew']:
        add(1764, pip)''')
R('''    items.append((lambda tt: (XTREE[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))''',
  '''    if CFG['crew']:
        items.append((lambda tt: (XTREE[1] + 1 if squawk_state(tt)[1] == 'perch' else 3000), len(items), squawk))''')
# sanitize random extras
R('''    def skater(rx, ry, th0, omega, f, act=None, stride=1.15, cx=CX, cy=CY):
        """Public skating: glides anticlockwise round the rink on an ellipse with a slow, long skating stride."""
        pid[0] += 1; s = pid[0]''', '''    def skater(rx, ry, th0, omega, f, act=None, stride=1.15, cx=CX, cy=CY):
        """Public skating: glides anticlockwise round the rink on an ellipse with a slow, long skating stride."""
        pid[0] += 1; s = pid[0]; f = clean(f)''')
R('''    def wobbler(x, y, f, s, amp=0.06):
        def fn(c):''', '''    def wobbler(x, y, f, s, amp=0.06):
        f = clean(f)
        def fn(c):''')
R('''        f = dict(P(kid=False), **FSK[k], **SKATE); pid[0] += 1; s = pid[0]''',
  '''        f = clean(dict(P(kid=False), **FSK[k], **SKATE)); pid[0] += 1; s = pid[0]''')
R('''        f = dict(P(kid=True), **PKF[k], **SKATE); pid[0] += 1; s = pid[0]''',
  '''        f = clean(dict(P(kid=True), **PKF[k], **SKATE)); pid[0] += 1; s = pid[0]''')
# keep the spot beside the tree clear for the hook, add the thief and look-alikes before the sort
R('''    res = []
    for d, i, fn in items:''', '''    def thief(c):
        x, y, v, star = thief_state(t)
        if v == 'back':
            person(c, x, y, U, THIEF, t, sid=9990, view='back', act='carry')
            big_star(c, x, y - 84 * U + 2.5 * math.sin(t * 7 * 2.5) * 0.3, 1.0 * U, 0.15 * math.sin(t * 3), 0.6)
        else:
            w_ = 0.06 * math.sin(t * 3.0) + 0.035 * math.sin(t * 7.1)
            c.save(); c.translate(x, y); c.rotate(w_)
            person(c, 0, 0, U, dict(THIEF, skates=True), t, sid=9990, view='front', act=('carry' if star else 'balance'))
            if star:
                big_star(c, 0, -84 * U, 1.0 * U, 0.15 * math.sin(t * 3), 0.8)
            c.restore()
    items.append((lambda tt: thief_pos(tt)[1], len(items), thief))
    # look-alikes: each shares one or two clues with him, never all three
    LA_ICE = [  # (x, y, face) wobbling on the ice
        ((612, 1300), dict(THIEF, scarf=hx('#ffd60a'), skin=hx('#c58c5c'), hstyle='long')),          # hat + skates
        ((228, 1004), dict(THIEF, hatc=hx('#577590'), hair=hx('#d4a373'))),                           # scarf + skates (blue hat)
        ((958, 1150), dict(THIEF, scarf=None, glasses=True, skin=hx('#e0ac69'), stubble=True)),       # hat + skates
        ((452, 1236), dict(THIEF, hat='cap', hatc=RHAT, pom=False, hair=hx('#16161a'))),             # scarf + skates (red CAP)
    ]
    for k, ((lx, ly), lf) in enumerate(LA_ICE):
        pid[0] += 1
        add(ly, wobbler(lx, ly, dict(lf, skates=True), pid[0], 0.05 + 0.015 * k))
    LA_OFF = [  # off the ice: hat + scarf but no skates
        ((496, 1450), dict(THIEF, skin=hx('#8d5524'), hstyle='bob', hair=hx('#16161a')), 'back', ['point', 'cheer', None]),
        ((962, 1630), dict(THIEF, shirt=hx('#6c757d'), skin=hx('#ffdbac'), beard=True), 'front', ['coffee', None, 'phone']),
        ((88, 1800), dict(THIEF, skin=hx('#c68642'), hair=hx('#16161a')), 'front', ['phone', 'bag', None]),
    ]
    for (lx, ly), lf, lv, la in LA_OFF:
        stander(lx, ly, lf, la, view=lv)
    # in the stands: red bobble hat, no scarf; and one with both (sitting, off the ice)
    for (sx_, sy_, lf) in ((356, 520, dict(THIEF, scarf=None, skin=hx('#e0ac69'))), (804, 470, dict(THIEF, hair=hx('#b08968'), hstyle='long'))):
        pid[0] += 1; s9 = pid[0]
        add(sy_ + 1, lambda c, sx_=sx_, sy_=sy_, lf=lf, s9=s9: person(c, sx_, sy_, U, lf, t, sid=s9, pose='sit', act='clap', view='front'))

    res = []
    for d, i, fn in items:''')
R('''    SUS = {'redbeard': redbeard, 'barney': barney, 'marge': marge, 'squawk': squawk}''',
  '''    SUS = {'redbeard': redbeard, 'barney': barney, 'marge': marge, 'squawk': squawk, 'thief': thief}''')
open('rink2.py', 'w').write(src)
print('ok')
