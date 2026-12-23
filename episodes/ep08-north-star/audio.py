import numpy as np, json, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; T = 43.2; N = int(SR * T)
rng = np.random.default_rng(17)
SC = {'hook': (0, 5.8), 'march': (5.8, 9.6), 'myth': (9.6, 15.3), 'sirius': (15.3, 22.4), 'find': (22.4, 30.8), 'still': (30.8, 37.1), 'end': (37.1, 43.2)}
VO = {'hook': 0.2, 'march': 5.9, 'myth': 9.7, 'sirius': 15.4, 'find': 22.5, 'still': 30.9, 'end': 37.2}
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
wg = gain_curve({'hook': 0.16, 'march': 0.14, 'myth': 0.12, 'sirius': 0.14, 'find': 0.12, 'still': 0.12, 'end': 0.06})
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

def sniff(t0, g=0.08):
    for k in range(3): tw = tt(0.07); add(sfx, bp(rng.standard_normal(len(tw)), 2000, 7000) * np.sin(np.pi * tw / 0.07), t0 + k * 0.11, g)
def rustle(t0, d=0.6, g=0.12):
    tw = tt(d); add(sfx, bp(rng.standard_normal(len(tw)), 1500, 6500) * np.sin(np.pi * tw / d) * (0.6 + 0.4 * (rng.random(len(tw)) > 0.6)), t0, g)
def sizzle(a_, b_, g=0.08):
    tw = tt(b_ - a_); s_ = hp(rng.standard_normal(len(tw)), 3500) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.1 * tw) * np.sin(2 * np.pi * 0.7 * tw + 1)))
    s_ *= np.minimum(tw / 0.2, 1) * np.minimum((b_ - a_ - tw) / 0.3, 1); add(sfx, s_, a_, g)
def psst(t0, d=1.3, g=0.3):
    tw = tt(d); s_ = bp(rng.standard_normal(len(tw)), 1800, 9000) * np.minimum(tw / 0.03, 1) * np.exp(-tw / (d * 0.4)); add(sfx, s_, t0, g)
def whump(t0, g=0.5):
    thud(t0, g, 55); tw = tt(0.5); add(sfx, lp(rng.standard_normal(len(tw)), 1400) * env(tw, 0.003, 0.12), t0, g * 0.8); crunch(t0 + 0.02, g * 0.5, 0.2, 2500)
def logthunk(t0, g=0.22): thud(t0, g, 140); add(sfx, bp(rng.standard_normal(2400), 300, 1500) * np.exp(-np.arange(2400) / 300), t0, g * 0.6)
def ignite(t0, g=0.25):
    tw = tt(0.9); s_ = lp(rng.standard_normal(len(tw)), 700) * np.minimum(tw / 0.15, 1) * np.exp(-tw / 0.4); add(sfx, s_, t0, g)
def snore(t0, g=0.06):
    tw = tt(1.1); s_ = lp(rng.standard_normal(len(tw)), 500) * np.sin(np.pi * tw / 1.1) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * tw)); add(sfx, s_, t0, g, -0.2)
def puff(t0, g=0.1): tw = tt(0.5); add(sfx, bp(rng.standard_normal(len(tw)), 300, 1800) * np.sin(np.pi * tw / 0.5) ** 2, t0, g)
# hook: phone low-battery beeps, power-down, distant owl, Sirius shimmer
blip(0.95, 1250, 0.12); blip(1.12, 1250, 0.12); sweep(1.3, 0.45, 900, 150, 0.09); blip(0.4, 740, 0.08); owl(1.9, 0.05, -0.6)
whoosh(2.55, 0.5, 0.1)
for k in range(6): plink(3.3 + k * 0.13, 2600 + 300 * (k % 3), 0.05, 0.4)
blip(3.5, 880, 0.1)
# march: crunchy steps, NOPE chip, the leash yank (boing + scuffle), ?!
a = SC['march'][0]; YK = 1.75
for k in range(6): crunch(a + 0.2 + k * 0.27, 0.22, 0.1, 2800, 0.2 * (-1) ** k)
blip(a + 0.7, 700, 0.1); sweep(a + YK - 0.02, 0.28, 260, 900, 0.12); thud(a + YK, 0.3, 90); whoosh(a + YK, 0.35, 0.12)
crunch(a + YK + 0.15, 0.3, 0.15, 2500); crunch(a + YK + 0.35, 0.25, 0.12, 2500); blip(a + YK + 1.1, 1180, 0.12)
# myth: happy Biscuit, steps back, MYTH stamp, chips, 48th
a = SC['myth'][0]; blip(a + 0.15, 990, 0.1); sniff(a + 0.5, 0.07)
for k in range(6): crunch(a + 1.0 + k * 0.27, 0.18, 0.1, 2800, -0.1 * (-1) ** k)
thud(a + 1.0, 0.35, 70); buzz(a + 1.05, 0.07); blip(a + 1.6, 820, 0.1); ding(a + 3.4, 0.11)
# sirius: twinkle, labels, overhead map arrow, WRONG WAY
a = SC['sirius'][0]
for k in range(16): plink(a + 0.2 + k * 0.2, 2400 + 700 * rng.random(), 0.035, rng.uniform(-0.5, 0.5))
blip(a + 0.3, 880, 0.1); blip(a + 1.0, 990, 0.1); blip(a + 2.0, 760, 0.09); whoosh(a + 3.45, 0.5, 0.1)
scrape(a + 3.7, 0.9, 0.05, (600, 2400)); blip(a + 4.0, 660, 0.1); blip(a + 4.6, 990, 0.1); thud(a + 5.5, 0.3, 70); buzz(a + 5.55, 0.08)
# find: lines drawn star to star, pointer rings, five ticks up to Polaris
a = SC['find'][0]
for k in range(7): plink(a + 0.3 + k * 0.19, 1300 + k * 110, 0.06, 0.2)
blip(a + 0.9, 880, 0.1); blip(a + 2.9, 1046, 0.09); blip(a + 3.1, 1175, 0.09); whoosh(a + 2.75, 0.45, 0.08); whoosh(a + 5.55, 0.45, 0.08)
for i, tk in enumerate([5.85, 6.2, 6.5, 6.85, 7.25]): plink(a + tk, 1046 * 2 ** (i / 6), 0.1)
blip(a + 5.9, 990, 0.09); ding(a + 7.45, 0.13)
# still: timelapse swirl, NORTH stamp, steps + paws setting off
a = SC['still'][0]; sweep(a + 0.1, 2.8, 180, 520, 0.05); scrape(a + 0.2, 2.6, 0.03, (3000, 8000)); blip(a + 0.1, 880, 0.09); blip(a + 1.2, 760, 0.09)
thud(a + 3.9, 0.3, 70); ding(a + 3.95, 0.12); bark(a + 4.2, 0.18)
for k in range(4): crunch(a + 5.25 + k * 0.27, 0.18, 0.1, 2800)
# end: campfire crackle, steps in, Biscuit flops down, question chips
a = SC['end'][0]; crackle(a, T, 0.06); ignite(a, 0.12)
for k in range(7): crunch(a + 0.1 + k * 0.29, 0.16, 0.1, 2800, 0.15 * (-1) ** k)
ding(a + 0.5, 0.12); thud(a + 1.95, 0.25, 60); puff(a + 2.1, 0.07); blip(a + 3.1, 880, 0.12); blip(a + 3.6, 990, 0.12); blip(a + 4.4, 1100, 0.1)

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
# hook→dump: A minor, 96 bpm, curious/tense; fix→end: C major, warm, fuller
def loop(t0, t1, chords, arp, gain=1.0, oct_=0, bpm=96):
    beat = 60 / bpm; tc = t0; i = 0
    while tc < t1 - 0.2:
        c = i % 4; pad(tc, min(beat * 4 + 0.6, t1 - tc + 0.4), chords[c], 0.022 * gain)
        for k in range(8):
            tk = tc + k * beat / 2
            if tk < t1: pluck(tk, arp[c][(k * 3) % 4] + oct_ + (12 if k == 7 else 0), 0.034 * gain, 0.3 * ((-1) ** k))
        tc += beat * 4; i += 1
AM = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]; AMa = [[69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79], [64, 68, 71, 76]]
CM = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]; CMa = [[72, 76, 79, 84], [69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79]]
loop(0.0, 15.3, AM, AMa, 0.75, 0, 88); loop(15.3, 30.8, AM, AMa, 0.85, 0, 100); loop(30.8, T, CM, CMa, 1.0, 0, 96)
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
