import numpy as np, json, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; T = 66.0; N = int(SR * T)
rng = np.random.default_rng(3)
SC = {'hook': (0, 5.4), 'trek': (5.4, 12.6), 'probe': (12.6, 18.5), 'dig': (18.5, 25.0), 'science': (25.0, 31.8),
      'vent': (31.8, 38.0), 'inside': (38.0, 46.4), 'night': (46.4, 52.6), 'hoof': (52.6, 58.2), 'morning': (58.2, 66.0)}
VO = {'hook': 0.4, 'trek': 5.8, 'probe': 12.9, 'dig': 18.9, 'science': 25.4, 'vent': 32.1, 'inside': 38.4, 'forgot': 44.3, 'night': 46.8,
      'whoa': 52.95, 'moose': 54.4, 'morning': 58.6}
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

# ---------- wind ----------
n = rng.standard_normal((N, 2)); brown = np.cumsum(n, axis=0); brown -= lp(brown, 0.5); brown /= np.abs(brown).max()
t = np.arange(N) / SR
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + 1) * np.sin(2 * np.pi * 0.07 * t) + 0.25 * np.sin(2 * np.pi * 0.43 * t)
howl = bp(n, 380, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.23 * t))[:, None] * 0.6
wind_bright = (lp(brown, 1400) * 1.5 + howl) * gust[:, None]
wind_muffle = lp(brown, 220) * 2.0 * gust[:, None]
wb = gain_curve({'hook': 0.55, 'trek': 0.22, 'probe': 0.2, 'dig': 0.18, 'science': 0.05, 'vent': 0.22, 'night': 0.5, 'morning': 0.08})
wm = gain_curve({'inside': 0.35, 'hoof': 0.3, 'science': 0.15})
amb += wind_bright * wb[:, None] + wind_muffle * wm[:, None]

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

# hook
boom(0.0, 0.5); whoosh(0.0, 1.2, 0.35); blip(0.45, 660, 0.18)
# trek: footsteps and sled hiss
a = SC['trek'][0]
for k in range(13): crunch(a + 0.3 + k * np.pi / 5.2, 0.32, 0.16, 1800, 0.1 * (-1) ** k)
scrape(a, 7.2, 0.04, (1500, 5000)); blip(a + 3.2, 760)
# probe
a = SC['probe'][0]; scrape(a + 0.9, 2.6, 0.16, (500, 2500)); blip(a + 0.6, 600); blip(a + 4.9, 990, 0.2); thud(a + 3.5, 0.25)
# dig: scoop crunch + throw whoosh + landing thud
a = SC['dig'][0]
for k in range(12):
    tk = a + k * 0.55
    if tk - a > 5.4: break
    crunch(tk + 0.41, 0.34, 0.14, 2200); whoosh(tk + 0.55, 0.3, 0.12, (-1) ** k * 0.6); thud(tk + 1.05, 0.12, 90)
scrape(a + 5.55, 0.9, 0.12, (300, 1500)); blip(a + 0.3, 520, 0.15); blip(a + 0.8, 700); blip(a + 3.0, 880)
# science
a = SC['science'][0]; whoosh(a, 0.6, 0.2); blip(a + 0.1, 700); blip(a + 0.8, 880); blip(a + 3.2, 600)
# vent pokes
a = SC['vent'][0]
for p in (0.9, 1.6, 2.3): crunch(a + p + 0.08, 0.4, 0.1, 3000)
blip(a + 2.4, 880, 0.18); blip(a + 3.9, 600)
scrape(a + 2.8, 2.0, 0.03, (2000, 6000))
# inside: candle crackles, card pops
a = SC['inside'][0]
for k in range(30): add(sfx, hp(rng.standard_normal(200), 3000) * np.exp(-np.arange(200) / 30), a + rng.random() * 6, 0.05 + rng.random() * 0.05)
blip(a + 2.2, 740); blip(a + 4.2, 520); blip(a + 3.0, 1100, 0.1)
boom(a + 6.1, 0.35); whoosh(a + 5.9, 0.5, 0.2)
# night: clock tick, heavy moose steps, snort
a = SC['night'][0]; blip(a + 0.25, 1200, 0.15)
for k in range(13):
    ts = a + 0.2 + k * 0.37
    if ts - a > 5.6: break
    crunch(ts, 0.28, 0.2, 1200); thud(ts, 0.2, 55)
snort(a + 5.7, 0.4); blip(a + 1.6, 500)
# hoof: impact, debris, snort
a = SC['hoof'][0]
boom(a + 0.22, 0.9); crunch(a + 0.22, 0.6, 0.5, 4000); crunch(a + 0.27, 0.4, 0.35, 2500)
for k in range(14): crunch(a + 0.35 + rng.random() * 1.0, 0.12, 0.06, 3000, rng.uniform(-0.5, 0.5))
scrape(a + 1.7, 0.5, 0.15, (400, 2000)); snort(a + 3.1, 0.45)
def bark(t0, g=0.35):
    tt_ = tt(0.18); f = 520 + 300 * np.exp(-tt_ * 25); s = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + bp(rng.standard_normal(len(tt_)), 500, 2500)) * env(tt_, 0.004, 0.05)
    add(sfx, lp(s, 3000), t0, g, -0.3)
for k in range(5): bark(a + 0.5 + k * 0.32)
# morning
a = SC['morning'][0]; scrape(a, 1.6, 0.1, (300, 1500)); blip(a + 2.0, 880); thud(a + 2.05, 0.2)
for k, p in enumerate((1.2, 2.6, 3.9, 5.5)): chirp(a + p, 0.05, (-0.6, 0.5, -0.2, 0.7)[k])
blip(a + 4.8, 660, 0.18); blip(a + 5.3, 990, 0.15)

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
# adventurous section 0..43.2 (D major-ish, 96 bpm)
beat = 60 / 96; chords = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 57, 61]]
arp = [[62, 66, 69, 74], [59, 62, 66, 71], [55, 59, 62, 67], [57, 61, 64, 69]]
tcur = 0.0; i = 0
while tcur < 44.2:
    c = i % 4; pad(tcur, beat * 4 + 0.6, chords[c], 0.028)
    for k in range(8):
        tk = tcur + k * beat / 2
        if tk < 44.0: pluck(tk, arp[c][(k * 3) % 4] + (12 if k == 7 else 0), 0.05, 0.3 * ((-1) ** k))
    tcur += beat * 4; i += 1
# tension 43.2..48.8
pad(44.2, 8.6, [38, 45, 51], 0.05)
for k in range(15): pluck(44.5 + k * 0.55, 74 if k % 2 else 73, 0.03)
# morning resolve
pad(58.4, 7.6, [50, 57, 62, 66, 69], 0.035)
for k, m in enumerate([62, 66, 69, 74, 78, 74, 69, 66, 69, 74, 78, 81, 78, 74, 78, 86]): pluck(58.6 + k * 0.42, m, 0.055, 0.3 * ((-1) ** k))

# ---------- voice ----------
for k, t0 in VO.items():
    a_, sr = sf.read(f'v_{k}.wav'); a_ = resample_poly(a_, SR, sr); add(voice, a_, t0, 1.0)
# duck music + ambience under the voice
vl = np.abs(voice[:, 0]); env_v = lp(np.convolve(vl, np.ones(4800) / 4800, mode='same'), 5)
duck = 1 - 0.55 * np.clip(env_v / 0.04, 0, 1)
mix = voice * 1.25 + sfx + (music * 1.0 + amb) * duck[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = np.ones(N); fl = int(0.4 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade[:, None]
mix *= 0.89 / np.abs(mix).max()
sf.write('mix.wav', mix.astype(np.float32), SR)
print('ok', np.abs(mix).max())
