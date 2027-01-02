"""E17 tracking puzzle planner: 8 identical tour-group members shuffle between formations.
Searches permutations so the thief (member 0) never overlaps anyone (fair to track), but has several
near passes (confusing), and ends 6th from the left in the photo line. Writes plan23.json."""
import math, random, json
S0 = 2.9
# formations: 8 slots each (world coords, feet)
def arc(cx, cy, rx, ry, a0, a1, n=8):
    return [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / (n - 1))), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / (n - 1)))) for i in range(n)]
F0 = arc(540, 960, 245, 190, 165, 15)          # a fan below the guide; slot 7 = right end
F1 = [(540 + 185 * math.cos(a), 1075 + 130 * math.sin(a)) for a in [i * math.pi / 4 + 0.39 for i in range(8)]]
ROW_T, ROW_B = 968, 1200
F2 = [(x, ROW_T) for x in (330, 455, 580, 705)] + [(x, ROW_B) for x in (385, 510, 635, 760)]
F5 = [(400, 985), (540, 985), (680, 985), (470, 1085), (610, 1085), (400, 1185), (540, 1185), (680, 1185)]
F6 = [(540 + 190 * math.cos(a), 1085 + 140 * math.sin(a)) for a in [i * math.pi / 4 for i in range(8)]]
LINE_X = [300, 369, 437, 506, 574, 643, 711, 780]
F7 = [(x, 1080 + 0.0009 * (x - 540) ** 2) for x in LINE_X]       # a gentle smile-shaped photo line
# transitions (t0, t1, target formation, bow limit, constraint)
T = [
    (S0 + 0.0, S0 + 1.8, F1, 45, None),
    (S0 + 2.3, S0 + 3.9, F2, 45, None),
    (S0 + 4.9, S0 + 6.4, F2, 40, 'rows'),      # during the red tour's run through the corridor
    (S0 + 6.7, S0 + 7.9, F2, 40, 'rows'),
    (S0 + 8.2, S0 + 9.2, F5, 40, None),        # FASTER
    (S0 + 9.35, S0 + 10.35, F6, 40, None),
    (S0 + 10.5, S0 + 11.5, F5, 40, None),
    (S0 + 11.65, S0 + 12.9, F7, 40, 'final'),
]
S1 = S0 + 13.3
RED = dict(t0=S0 + 3.8, y=1086, speed=255, n=7, gap=62, x0=90)

def red_pos(t):
    out = []
    for i in range(RED['n']):
        x = RED['x0'] + (t - RED['t0']) * RED['speed'] - i * RED['gap']
        if 100 < x < 1000: out.append((x, RED['y'] + (8 if i % 2 else -8)))
    return out

def bez(a, b, bow, k):
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
    cx, cy = mx - dy / L * bow, my + dx / L * bow
    return ((1 - k) ** 2 * a[0] + 2 * (1 - k) * k * cx + k * k * b[0], (1 - k) ** 2 * a[1] + 2 * (1 - k) * k * cy + k * k * b[1])

def ease(k):
    return k * k * (3 - 2 * k)

def dist(p, q):
    return max(abs(p[0] - q[0]) / 30.0, abs(p[1] - q[1]) / 48.0)

def check(starts, ends, bows, t0, t1, red=False):
    """returns (ok, near) where near = number of other members passing close to the thief"""
    near = set(); n = 24
    for s in range(n + 1):
        k = ease(s / n); tt = t0 + (t1 - t0) * s / n
        P = [bez(starts[i], ends[i], bows[i], k) for i in range(8)]
        for i in range(8):
            for j in range(i + 1, 8):
                d = dist(P[i], P[j])
                lim = 1.0 if i == 0 else 0.62
                if d < lim: return False, 0
                if i == 0 and d < 1.55: near.add(j)
        if red:
            for q in red_pos(tt):
                for i in range(8):
                    if dist(P[i], q) < (1.0 if i == 0 else 0.7): return False, 0
    return True, len(near)

rng = random.Random(23)
cur = list(F0)  # member i at F0[i]? thief (member 0) at the right end F0[7]
order = [7, 0, 1, 2, 3, 4, 5, 6]
cur = [F0[o] for o in order]
plan = {'S0': S0, 'S1': S1, 'RED': RED, 'start': cur, 'moves': []}
for (t0, t1, F, bl, cons) in T:
    best = None
    for trial in range(40000):
        perm = list(range(8)); rng.shuffle(perm)
        if cons == 'rows':
            rowof = [0 if abs(p[1] - ROW_T) < 5 else 1 for p in cur]
            top = [i for i in range(8) if rowof[i] == 0]; bot = [i for i in range(8) if rowof[i] == 1]
            a = [0, 1, 2, 3]; b = [4, 5, 6, 7]; rng.shuffle(a); rng.shuffle(b)
            for i, s_ in zip(top, a): perm[i] = s_
            for i, s_ in zip(bot, b): perm[i] = s_
        if cons == 'rows':
            # each member stays in its row (top slots 0-3, bottom 4-7), and does move
            rowof = [0 if abs(p[1] - ROW_T) < 5 else 1 for p in cur]
            if any((perm[i] < 4) != (rowof[i] == 0) for i in range(8)): continue
        if cons == 'final' and perm[0] != 5: continue
        ends = [F[perm[i]] for i in range(8)]
        if math.hypot(ends[0][0] - cur[0][0], ends[0][1] - cur[0][1]) < 80: continue      # the thief always travels
        moved = sum(1 for i in range(8) if math.hypot(ends[i][0] - cur[i][0], ends[i][1] - cur[i][1]) > 40)
        if moved < (6 if cons == 'rows' else 7): continue
        bows = [rng.uniform(-bl, bl) for _ in range(8)]
        if cons == 'rows':
            bows = [(-rng.choice((0, 150)) if cur[i][1] < 1080 else rng.choice((0, 150))) * (1 if ends[i][0] > cur[i][0] else -1) for i in range(8)]
        ok, near = check(cur, ends, bows, t0, t1, red=(t0 < RED['t0'] + 6 and t1 > RED['t0']))
        if not ok: continue
        L = math.hypot(ends[0][0] - cur[0][0], ends[0][1] - cur[0][1])
        score = near * 100 + L * 0.1 + rng.random()
        if best is None or score > best[0]:
            best = (score, ends, bows, near)
        if near >= 3 and trial > 4000: break
    assert best, f"no plan for {t0}"
    _, ends, bows, near = best
    plan['moves'].append({'t0': t0, 't1': t1, 'from': cur, 'to': ends, 'bow': bows})
    print(f"{t0:5.2f}-{t1:5.2f} near passes {near}  thief {cur[0][0]:.0f},{cur[0][1]:.0f} -> {ends[0][0]:.0f},{ends[0][1]:.0f}")
    cur = ends
json.dump(plan, open('plan23.json', 'w'))
# the thief's number in the photo line
xs = sorted(p[0] for p in cur); print('thief number', xs.index(cur[0][0]) + 1)
