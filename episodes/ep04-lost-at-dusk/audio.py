import numpy as np, json, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; T = 59.0; N = int(SR * T)
rng = np.random.default_rng(11)
SC = {'hook': (0, 5.6), 'q1': (5.6, 12.9), 'a1': (12.9, 19.3), 'q2': (19.3, 23.8), 'a2': (23.8, 31.85),
      'q3': (31.85, 36.5), 'a3': (36.5, 47.9), 'bright': (47.9, 53.0), 'end': (53.0, 59.0)}
VO = {'hook': 0.2, 'b_way': 5.7, 'q1': 8.4, 'a1': 13.0, 'q2': 19.4, 'a2': 23.9, 'q3': 31.95, 'a3': 36.6, 'b_three': 45.6, 'a3b': 48.0, 'end': 53.1}
music = np.zeros((N, 2)); sfx = np.zeros((N, 2)); voice = np.zeros((N, 2)); amb = np.zeros((N, 2))

def tt(d): return np.arange(int(d * SR)) / SR
def env(t, a=0.005, d=0.3): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x, axis=0)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
def add(buf, sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i]
    buf[i:i + len(sig), 0] += sig * g * np.sqrt(0.5 * (1 - pan)); buf[i:i + len(sig), 1] += sig * g * np.sqrt(0.5 * (1 + pan))
def gain_curve(levels, ramp=0.12):
    g = np.zeros(N); t = np.arange(N) / SR
    for k, (a, b) in SC.items():
        lv = levels.get(k, 0); g += lv * (np.clip((t - a) / ramp + 0.5, 0, 1) * np.clip((b - t) / ramp + 0.5, 0, 1))
    return g

# ---------- ambience: light wind, distant lake-ice booms, stream ----------
n = rng.standard_normal((N, 2)); brown = np.cumsum(n, axis=0); brown -= lp(brown, 0.5); brown /= np.abs(brown).max()
t = np.arange(N) / SR
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t + 1) * np.sin(2 * np.pi * 0.05 * t)
wind = lp(brown, 900) * 1.4 * gust[:, None]
wg = gain_curve({'hook': 0.12, 'q1': 0.12, 'a1': 0.1, 'q2': 0.2, 'a2': 0.22, 'q3': 0.18, 'a3': 0.14, 'bright': 0.16, 'end': 0.12})
amb += wind * wg[:, None]
# ---------- sfx ----------
def crunch(t0, g=0.3, d=0.12, f=2500, pan=0.0):
    tt_ = tt(d + 0.05); s = bp(rng.standard_normal(len(tt_)), 300, f) * env(tt_, 0.004, d / 3)
    s *= (0.6 + 0.4 * (rng.random(len(tt_)) > 0.7)); add(sfx, s, t0, g, pan)
def thud(t0, g=0.3, f=70):
    tt_ = tt(0.4); s = np.sin(2 * np.pi * f * tt_ * (1 + np.exp(-tt_ * 30))) * env(tt_, 0.002, 0.08) + lp(rng.standard_normal(len(tt_)), 500) * env(tt_, 0.002, 0.03)
    add(sfx, s, t0, g)
def whoosh(t0, d=0.5, g=0.25, pan=0.0):
    tt_ = tt(d); x = rng.standard_normal(len(tt_)); sh = np.sin(np.pi * tt_ / d) ** 2
    add(sfx, bp(x, 400, 3000) * sh, t0, g, pan)
def blip(t0, f=880, g=0.16):
    tt_ = tt(0.25); fs = f * (1 + 0.6 * np.exp(-tt_ * 35)); add(sfx, np.sin(2 * np.pi * np.cumsum(fs) / SR) * env(tt_, 0.002, 0.06), t0, g)
def boom(t0, g=0.7):
    tt_ = tt(1.4); f = 38 + 80 * np.exp(-tt_ * 7); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(tt_, 0.003, 0.45)
    s += lp(rng.standard_normal(len(tt_)), 1200) * env(tt_, 0.002, 0.08) * 0.7; add(sfx, s, t0, g)
def scrape(t0, d, g=0.12, f=(800, 3500)):
    tt_ = tt(d); s = bp(rng.standard_normal(len(tt_)), *f) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * tt_)) * np.minimum(tt_ / 0.05, 1) * np.minimum((d - tt_) / 0.1, 1)
    add(sfx, s, t0, g)
def snort(t0, g=0.35):
    tt_ = tt(0.7); s = lp(rng.standard_normal(len(tt_)), 700) * np.sin(np.pi * tt_ / 0.7) ** 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * tt_))
    s += np.sin(2 * np.pi * (85 - 25 * tt_) * tt_) * np.sin(np.pi * tt_ / 0.7) * 0.5; add(sfx, s, t0, g)
def chirp(t0, g=0.06, pan=0.0):
    for k in range(3):
        tt_ = tt(0.08); f = 3200 + 1400 * np.sin(np.pi * tt_ / 0.08); add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / 0.08), t0 + k * 0.11, g, pan)

def bark(t0, g=0.35):
    tt_ = tt(0.18); f = 520 + 300 * np.exp(-tt_ * 25); s = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + bp(rng.standard_normal(len(tt_)), 500, 2500)) * env(tt_, 0.004, 0.05)
    add(sfx, lp(s, 3000), t0, g, -0.3)
def icecrack(t0, g=0.3, pan=0.0, f0=3400):
    # lake ice "pew": sharp click + descending resonant chirp
    tt_ = tt(0.6); f = f0 * np.exp(-tt_ * 9) + 260; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(tt_, 0.001, 0.14)
    s += hp(rng.standard_normal(len(tt_)), 2000) * env(tt_, 0.0005, 0.01) * 1.5; add(sfx, s, t0, g, pan)
def whine(t0, g=0.18, d=0.7):
    tt_ = tt(d); f = 900 + 250 * np.sin(np.pi * tt_ / d) - 200 * tt_ / d; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / d) ** 1.5
    s += 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.sin(np.pi * tt_ / d) ** 2; add(sfx, lp(s, 2500), t0, g, 0.2)
def step_ice(t0, g=0.22, pan=0.0): crunch(t0, g, 0.07, 3500, pan); thud(t0, g * 0.5, 120)
def crackle(a, b, g=0.06):
    for k in range(int((b - a) * 14)): add(sfx, hp(rng.standard_normal(220), 2500) * np.exp(-np.arange(220) / 35), a + rng.random() * (b - a), g * (0.5 + rng.random()), rng.uniform(-0.4, 0.4))
def rewindfx(t0, d=0.8, g=0.3):
    tt_ = tt(d); f = 2400 - 1800 * tt_ / d; s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 + bp(rng.standard_normal(len(tt_)), 1500, 6000) * 0.7
    add(sfx, s * np.sin(np.pi * tt_ / d), t0, g)

def clank(t0, g=0.25):
    tt_ = tt(0.8); s = sum(np.sin(2 * np.pi * f * tt_) * np.exp(-tt_ * d) for f, d in [(1180, 9), (1830, 12), (2950, 16), (640, 7)]) * 0.3
    s += hp(rng.standard_normal(len(tt_)), 3000) * env(tt_, 0.001, 0.01); add(sfx, s, t0, g, 0.1)
def plink(t0, f=1500, g=0.12, pan=0.0):
    tt_ = tt(0.25); fs = f * (1 + 0.8 * np.exp(-tt_ * 40)); add(sfx, np.sin(2 * np.pi * np.cumsum(fs) / SR) * env(tt_, 0.001, 0.05), t0, g, pan)
def pourfx(t0, d, g=0.18):
    tt_ = tt(d); s = bp(rng.standard_normal(len(tt_)), 500, 2600) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 7 * tt_ + np.sin(2 * np.pi * 2.3 * tt_))))
    add(sfx, s * np.minimum(tt_ / 0.08, 1) * np.minimum((d - tt_) / 0.15, 1), t0, g)
def bubbles(a_, b_, g=0.1, rate=22):
    for k in range(int((b_ - a_) * rate)):
        f = rng.uniform(140, 420); tt_ = tt(0.09); s = np.sin(2 * np.pi * f * (1 + 2.5 * tt_) * tt_) * np.sin(np.pi * tt_ / 0.09)
        add(sfx, s, a_ + rng.random() * (b_ - a_), g * (0.5 + rng.random()), rng.uniform(-0.3, 0.3))
def chatter(a_, b_, g=0.05):
    tc = a_
    while tc < b_: add(sfx, hp(rng.standard_normal(120), 3500) * np.exp(-np.arange(120) / 20), tc, g * (0.6 + 0.4 * rng.random())); tc += 0.055 + rng.random() * 0.02
def sweep(t0, d, f0, f1, g=0.1):
    tt_ = tt(d); f = f0 + (f1 - f0) * tt_ / d; add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / d) ** 0.5, t0, g)
def lap(a_, b_, g=0.06):
    tc = a_
    while tc < b_: tt_ = tt(0.06); add(sfx, bp(rng.standard_normal(len(tt_)), 900, 3000) * np.sin(np.pi * tt_ / 0.06), tc, g, 0.3); tc += 0.143

def tick(t0, g=0.12): add(sfx, hp(rng.standard_normal(500), 2000) * np.exp(-np.arange(500) / 60), t0, g); blip(t0, 1800, g * 0.5)
def ding(t0, g=0.16):
    for k, m in enumerate([1046.5, 1568.0]): tt_ = tt(0.7); add(sfx, (np.sin(2 * np.pi * m * tt_) + 0.3 * np.sin(4 * np.pi * m * tt_)) * env(tt_, 0.002, 0.25), t0 + k * 0.09, g)
def buzz(t0, g=0.08): tt_ = tt(0.3); add(sfx, lp(np.sign(np.sin(2 * np.pi * 110 * tt_)), 1500) * env(tt_, 0.004, 0.15), t0, g)
def pea(t0, d=0.28, g=0.22):  # pea whistle: ~2.9 kHz tone with the pea's rattle
    tt_ = tt(d); f = 2900 + 60 * np.sin(2 * np.pi * 7 * tt_); am = 0.65 + 0.35 * np.sin(2 * np.pi * 34 * tt_)
    s_ = np.sin(2 * np.pi * np.cumsum(f) / SR) * am + 0.15 * bp(rng.standard_normal(len(tt_)), 2500, 4000)
    add(sfx, s_ * np.minimum(tt_ / 0.012, 1) * np.minimum((d - tt_) / 0.03, 1), t0, g)
def howl(t0, d=1.2, g=0.2):
    tt_ = tt(d); f = 480 + 260 * np.sin(np.pi * np.minimum(tt_ / (d * 0.6), 1)) - 120 * np.clip((tt_ - d * 0.6) / (d * 0.4), 0, 1) + 9 * np.sin(2 * np.pi * 6 * tt_)
    ph = 2 * np.pi * np.cumsum(f) / SR; s_ = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph) + 0.08 * bp(rng.standard_normal(len(tt_)), 600, 2500)
    add(sfx, lp(s_ * np.sin(np.pi * tt_ / d) ** 0.7, 3500), t0, g, 0.25)
def owl(t0, g=0.06, pan=-0.6):
    for k, (dt, dd) in enumerate([(0, 0.35), (0.55, 0.2), (0.8, 0.5)]):
        tt_ = tt(dd); f = 370 - 25 * tt_ / dd; add(sfx, lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / dd), 900), t0 + dt, g, pan)

# hook: dusk birds, Bramble shuffling, name pops
chirp(0.6, 0.05, 0.5); chirp(2.4, 0.04, -0.4); blip(0.5, 660, 0.12); blip(1.0, 880, 0.12); blip(3.4, 990, 0.14)
for k in range(4): crunch(0.4 + k * 0.9, 0.08, 0.06, 2500)
# q1: confident march, freeze, cards, countdown
a = SC['q1'][0]; whoosh(a - 0.1, 0.35, 0.2)
for k in range(7): crunch(a + 0.85 + k * 0.29, 0.16, 0.07, 3000, 0.1 * (-1) ** k)
blip(a + 0.3, 740, 0.12); blip(a + 2.8, 880, 0.14); blip(a + 3.05, 990, 0.14)
for k in range(3): tick(a + 6.3 + k * 0.33)
# a1: right answer, sits on the log, map rustle, STOP letters
a = SC['a1'][0]; ding(a + 0.05); buzz(a + 0.15, 0.05); thud(a + 0.7, 0.2, 90); crunch(a + 0.7, 0.12, 0.1, 2000)
tw = tt(0.5); add(sfx, bp(rng.standard_normal(len(tw)), 1500, 6000) * np.sin(np.pi * tw / 0.5) * 0.5, a + 2.6, 0.12)
thud(a + 1.4, 0.35, 60); blip(a + 1.8, 600, 0.1)
for k, t0 in enumerate([4.0, 4.55, 5.1, 5.6]): blip(a + t0, [660, 740, 830, 990][k], 0.13)
# q2: blue hour, first owl, countdown
a = SC['q2'][0]; whoosh(a - 0.1, 0.35, 0.2); owl(a + 0.6); blip(a + 0.15, 880, 0.14); blip(a + 0.4, 990, 0.14)
for k in range(3): tick(a + 3.5 + k * 0.33)
# a2: settles under the big pine, search map sweeps
a = SC['a2'][0]; ding(a + 0.05); buzz(a + 0.15, 0.05); thud(a + 0.9, 0.25, 70); crunch(a + 0.9, 0.12, 0.12, 2000)
blip(a + 1.5, 700, 0.12); blip(a + 3.4, 880, 0.12); click = [3.9, 5.5, 7.1]
for c in click: sweep(a + c, 1.1, 500, 900, 0.05)
blip(a + 5.3, 990, 0.12); buzz(a + 8.3 - 0.1, 0.0)
owl(a + 6.0, 0.05, 0.6)
# q3: night, a shout-ish beat, countdown
a = SC['q3'][0]; whoosh(a - 0.1, 0.4, 0.15); blip(a + 0.2, 520, 0.1); blip(a + 1.2, 880, 0.14); blip(a + 1.45, 990, 0.14)
for k in range(3): tick(a + 3.65 + k * 0.33)
# a3: whistle reveal, bars, three blasts, Biscuit howls, tail wag
a = SC['a3'][0]; ding(a + 0.05); buzz(a + 0.15, 0.05); sweep(a + 1.8, 1.4, 300, 1200, 0.05); blip(a + 3.4, 880, 0.12); blip(a + 6.3, 990, 0.14)
for b_ in [6.7, 7.1, 7.5]: pea(a + b_, 0.28, 0.22)
howl(a + 7.8, 1.3, 0.2)
# bright: bonus pops, cloth flutter
a = SC['bright'][0]; whoosh(a - 0.1, 0.35, 0.2); blip(a + 0.05, 1100, 0.14); blip(a + 0.3, 880, 0.12)
for k in range(3): blip(a + 0.9 + k * 0.12, 700 + k * 120, 0.08)
tw = tt(1.2); add(sfx, bp(rng.standard_normal(len(tw)), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * tw)) * np.sin(np.pi * tw / 1.2), a + 0.6, 0.08)
blip(a + 2.6, 990, 0.14)
# end: distant searchers answer with a whistle, score chips
a = SC['end'][0]; pea(a + 1.2, 0.22, 0.05); pea(a + 1.5, 0.22, 0.05); pea(a + 1.8, 0.22, 0.05); owl(a + 2.6, 0.04, 0.5)
blip(a + 0.1, 700, 0.12); blip(a + 0.9, 880, 0.12); blip(a + 1.9, 990, 0.12)
for k in range(4): blip(a + 3.7 + k * 0.15, [660, 740, 830, 990][k], 0.12)
blip(a + 4.6, 1100, 0.12)

# ---------- music ----------
def note(f): return 440 * 2 ** ((f - 69) / 12)
def pad(t0, d, notes, g=0.05):
    tt_ = tt(d); s = np.zeros(len(tt_))
    for m in notes:
        for det in (-0.12, 0.12): s += np.sin(2 * np.pi * note(m + det) * tt_) + 0.3 * np.sin(2 * np.pi * note(m + det) * 2 * tt_)
    s *= np.minimum(tt_ / 0.6, 1) * np.minimum((d - tt_) / 0.6, 1); add(music, lp(s, 1800), t0, g)
def pluck(t0, m, g=0.07, pan=0.0):
    tt_ = tt(0.9); f = note(m); s = (np.sin(2 * np.pi * f * tt_) + 0.4 * np.sin(2 * np.pi * 2 * f * tt_) * np.exp(-tt_ * 8)) * env(tt_, 0.002, 0.35)
    add(music, s, t0, g, pan)
# quiz loop: A minor, 96 bpm, plucky and curious; drops out for the countdowns, brighter after reveals
beat = 60 / 96; chords = [[45, 52, 57, 60], [41, 48, 53, 57], [36, 43, 48, 52], [43, 50, 55, 59]]
arp = [[69, 72, 76, 81], [65, 69, 72, 77], [64, 67, 72, 76], [67, 71, 74, 79]]
def loop(t0, t1, gain=1.0, oct_=0):
    tc = t0; i = 0
    while tc < t1 - 0.2:
        c = i % 4; pad(tc, min(beat * 4 + 0.6, t1 - tc + 0.4), chords[c], 0.022 * gain)
        for k in range(8):
            tk = tc + k * beat / 2
            if tk < t1: pluck(tk, arp[c][(k * 3) % 4] + oct_ + (12 if k == 7 else 0), 0.038 * gain, 0.3 * ((-1) ** k))
        tc += beat * 4; i += 1
loop(0.0, 11.9); loop(12.9, 22.8, 0.9); loop(23.8, 35.5, 0.8, -12)
pad(36.5, 11.5, [45, 52, 57, 60, 64], 0.026)
for k in range(24): pluck(36.6 + k * 0.48, [76, 72, 69, 72][k % 4], 0.03, 0.3 * ((-1) ** k))
loop(47.9, 59.0, 0.9)
# ---------- voice ----------
for k, t0 in VO.items():
    a_, sr = sf.read(f'v_{k}.wav'); a_ = resample_poly(a_, SR, sr); add(voice, a_, t0, 1.0)
# duck music + ambience under the voice
vl = np.abs(voice[:, 0]); env_v = lp(np.convolve(vl, np.ones(4800) / 4800, mode='same'), 5)
duck = 1 - 0.6 * np.clip(env_v / 0.04, 0, 1)
mix = voice * 1.25 + sfx + (music * 1.0 + amb) * duck[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = np.ones(N); fl = int(0.6 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade[:, None]
mix *= 0.89 / np.abs(mix).max()
sf.write('mix.wav', mix.astype(np.float32), SR)
print('ok', np.abs(mix).max())
