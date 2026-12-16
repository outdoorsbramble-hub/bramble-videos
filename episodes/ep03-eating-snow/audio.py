import numpy as np, json, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; T = 54.3; N = int(SR * T)
rng = np.random.default_rng(5)
SC = {'hook': (0, 5.7), 'myth': (5.7, 10.6), 'cold': (10.6, 21.0), 'air': (21.0, 27.9), 'fix': (27.9, 34.8),
      'yellow': (34.8, 41.1), 'boil': (41.1, 46.7), 'end': (46.7, 54.3)}
VO = {'hook': 0.25, 'b_free': 5.85, 'myth': 8.45, 'cold': 10.75, 'air': 21.15, 'fix': 28.05, 'b_not': 35.5, 'yellow': 37.25,
      'boil': 41.25, 'b_warm': 46.95, 'end': 48.3}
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
wg = gain_curve({'hook': 0.16, 'myth': 0.14, 'cold': 0.32, 'air': 0.0, 'fix': 0.08, 'yellow': 0.12, 'boil': 0.05, 'end': 0.05})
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

# hook: scoop, lift, curious pup
crunch(0.25, 0.3, 0.18, 1800); crunch(0.6, 0.22, 0.12, 2200); whoosh(1.6, 0.6, 0.12); blip(0.6, 660, 0.14); blip(1.1, 880, 0.12)
whine(3.6, 0.12, 0.6); blip(3.6, 990, 0.12)
# myth: chewing, then the MYTH stamp
a = SC['myth'][0]; whoosh(a - 0.1, 0.35, 0.22)
for k in range(7): crunch(a + 0.2 + k * 0.33, 0.16, 0.07, 3000)
thud(a + 2.6, 0.55, 60); boom(a + 2.6, 0.3); blip(a + 0.2, 700, 0.12)
# cold: wind, chattering teeth, temperature falling
a = SC['cold'][0]; chatter(a + 0.3, a + 9.8, 0.045); thud(a + 0.2, 0.3, 70); blip(a + 0.6, 700); blip(a + 1.4, 600)
blip(a + 3.6, 520, 0.12); sweep(a + 3.8, 3.2, 900, 300, 0.07); blip(a + 7.6, 440, 0.18); blip(a + 7.75, 440, 0.15)
# air: slices stack, melt drips, reveal
a = SC['air'][0]; whoosh(a - 0.1, 0.35, 0.22); thud(a + 0.1, 0.3, 70)
for i in range(12): thud(a + 0.2 + i * 0.07, 0.12, 110 + i * 6)
blip(a + 1.2, 880, 0.14)
for k in range(14): plink(a + 3.3 + k * 0.12 + rng.random() * 0.05, rng.uniform(1100, 2200), 0.08, rng.uniform(-0.4, 0.4))
blip(a + 4.6, 520, 0.16); blip(a + 5.4, 990, 0.14)
# fix: pup trots in with the pot, clank, pour, snow in
a = SC['fix'][0]; thud(a + 0.15, 0.3, 70); blip(a + 0.2, 700, 0.12); crackle(a, SC['boil'][1], 0.05)
for k in range(9): crunch(a + 0.1 + k * 0.24, 0.08, 0.05, 3000, -0.2)
clank(a + 2.3, 0.2); blip(a + 1.6, 990, 0.12); clank(a + 3.0, 0.16)
pourfx(a + 3.55, 1.2, 0.2); blip(a + 3.3, 700, 0.12); thud(a + 5.4, 0.18, 150); crunch(a + 5.4, 0.15, 0.1, 2500); blip(a + 5.0, 440, 0.16)
# yellow: sniff, NOPE, scoop clean snow
a = SC['yellow'][0]; whoosh(a - 0.1, 0.35, 0.22); snort(a + 0.1, 0.12); snort(a + 0.45, 0.1)
thud(a + 0.65, 0.4, 70); whine(a + 1.1, 0.12, 0.5)
for k in range(3): crunch(a + 2.9 + k * 0.5, 0.2, 0.12, 2000)
blip(a + 2.5, 880, 0.12); blip(a + 3.6, 520, 0.14); blip(a + 4.4, 440, 0.14)
# boil: rolling boil, timer
a = SC['boil'][0]; thud(a + 0.2, 0.4, 60); bubbles(a + 0.3, SC['end'][1], 0.06, 26)
for k in range(7): blip(a + 1.0 + k * 0.23, 1400, 0.05)
blip(a + 2.6, 990, 0.16); blip(a + 2.4, 700, 0.12); blip(a + 3.8, 880, 0.14)
# end: sip, fogged glasses, pup lapping water, outro
a = SC['end'][0]; crackle(a, SC['end'][1], 0.06); pourfx(a + 0.35, 0.5, 0.08)
tw = tt(0.5); add(sfx, bp(rng.standard_normal(len(tw)), 400, 2000) * np.sin(np.pi * tw / 0.5) * 0.4, a + 0.9, 0.2)
lap(a + 0.2, a + 6.5, 0.05)
for k, t0 in enumerate([1.7, 2.4, 3.0, 3.5]): blip(a + t0, [660, 740, 830, 990][k], 0.13)
blip(a + 4.5, 660, 0.16); blip(a + 5.0, 990, 0.14)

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
# playful loop (G major, 104 bpm) for the hook + myth
beat = 60 / 104; chords = [[43, 50, 55, 59], [40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 54]]
arp = [[67, 71, 74, 79], [64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74]]
def loop(t0, t1, gain=1.0, oct_=0):
    tc = t0; i = 0
    while tc < t1:
        c = i % 4; pad(tc, min(beat * 4 + 0.6, t1 - tc + 0.6), chords[c], 0.024 * gain)
        for k in range(8):
            tk = tc + k * beat / 2
            if tk < t1: pluck(tk, arp[c][(k * 3) % 4] + oct_ + (12 if k == 7 else 0), 0.042 * gain, 0.3 * ((-1) ** k))
        tc += beat * 4; i += 1
loop(0.0, 8.25)
# stamp hit: short silence, then cold minor pad
pad(8.6, 12.6, [40, 47, 52, 55], 0.045)
for k in range(16): pluck(10.8 + k * 0.62, [76, 74, 71, 67][k % 4], 0.026)
# studio + fix: curious bounce back in
loop(21.0, 41.1, 0.85)
# warm campfire resolve
pad(41.1, 13.4, [43, 50, 55, 59, 62], 0.03)
for k, m in enumerate([67, 71, 74, 79, 74, 71, 67, 71, 74, 79, 83, 79, 74, 79, 86, 83, 79, 74, 79, 83, 86, 91, 86, 83, 79, 74, 79, 83, 86, 91]):
    pluck(41.3 + k * 0.43, m, 0.04, 0.3 * ((-1) ** k))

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
