import numpy as np, json, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000; T = 59.8; N = int(SR * T)
rng = np.random.default_rng(3)
SC = {'hook': (0, 4.9), 'rewind': (4.9, 13.2), 'measure': (13.2, 21.4), 'chart': (21.4, 27.3), 'mistake': (27.3, 34.4),
      'stop': (34.4, 40.8), 'inlet': (40.8, 47.6), 'dog': (47.6, 53.9), 'end': (53.9, 59.8)}
VO = {'hook': 0.3, 'rewind': 5.1, 'measure': 13.4, 'b_easy': 19.2, 'chart': 21.6, 'mistake': 27.5, 'b_tea': 31.9, 'stop': 34.6,
      'inlet': 41.0, 'b_good': 44.75, 'dog': 47.8, 'end': 54.1}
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
wg = gain_curve({'hook': 0.25, 'rewind': 0.16, 'measure': 0.12, 'mistake': 0.15, 'stop': 0.2, 'inlet': 0.18, 'dog': 0.1, 'end': 0.06})
amb += wind * wg[:, None]
stream = bp(rng.standard_normal((N, 2)), 900, 4000) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 3.1 * t) * np.sin(2 * np.pi * 1.7 * t + 2)))[:, None]
amb += stream * gain_curve({'inlet': 0.1, 'stop': 0.025, 'hook': 0.03})[:, None]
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

# hook
boom(0.0, 0.45); icecrack(0.05, 0.4, -0.2); icecrack(0.55, 0.3, 0.3, 2600); icecrack(1.15, 0.28, -0.4, 4200); icecrack(1.9, 0.2, 0.2); whine(0.9, 0.16)
blip(0.5, 660, 0.14); blip(1.0, 880, 0.12)
# rewind
a = SC['rewind'][0]; rewindfx(a, 0.8)
for k in range(8): crunch(a + 0.3 + k * 0.56, 0.24, 0.14, 1800, 0.1 * (-1) ** k)
for k in range(10): crunch(a + 0.45 + k * 0.4, 0.07, 0.05, 2500, -0.3)
blip(a + 4.3, 520, 0.18)
# measure: auger grind
a = SC['measure'][0]
for k in range(8): scrape(a + 0.4 + k * 0.48, 0.42, 0.14, (600, 3200))
blip(a + 0.3, 700); blip(a + 1.0, 880, 0.12); blip(a + 2.0, 600); thud(a + 4.25, 0.15, 100)
for k in range(6): blip(a + 3.4 + k * 0.25, 500 + k * 90, 0.07)
blip(a + 4.85, 1180, 0.2); chirp(a + 6.1, 0.05, 0.3)
# chart
a = SC['chart'][0]; whoosh(a, 0.5, 0.2); thud(a + 0.05, 0.3, 80); blip(a + 0.1, 700); thud(a + 0.95, 0.3, 70); blip(a + 1.0, 600)
blip(a + 2.3, 440, 0.18); whoosh(a + 3.6, 0.5, 0.25); thud(a + 4.4, 0.4, 60); blip(a + 4.0, 990, 0.2)
# mistake: confident steps on ice
a = SC['mistake'][0]
for k in range(13): step_ice(a + 0.2 + k * 0.52, 0.2, 0.15 * (-1) ** k)
blip(a + 0.3, 440, 0.18); blip(a + 1.2, 520)
# stop
a = SC['stop'][0]
for k in range(4): step_ice(a + 0.15 + k * 0.52, 0.2)
scrape(a + 1.25, 0.35, 0.2, (1500, 6000)); blip(a + 1.3, 1200, 0.15); whine(a + 1.5, 0.2, 0.9)
tw = tt(0.25); add(sfx, np.sin(2 * np.pi * 180 * tw) * env(tw, 0.002, 0.06), a + 2.05, 0.3)
boom(a + 2.25, 0.5)
for k, (dt_, pan, f0) in enumerate([(0.0, 0, 3400), (0.35, 0.4, 2800), (0.7, -0.3, 4300), (1.2, 0.2, 3000), (1.7, -0.5, 3800)]): icecrack(a + 2.25 + dt_, 0.38 - k * 0.04, pan, f0)
blip(a + 2.6, 700); blip(a + 4.1, 440, 0.18)
# inlet
a = SC['inlet'][0]; whoosh(a + 0.35, 0.5, 0.2); blip(a + 0.4, 880); blip(a + 1.9, 440, 0.18); icecrack(a + 1.0, 0.12, -0.6)
blip(a + 3.95, 990, 0.18)
for k in range(5): crunch(a + 4.2 + k * 0.5, 0.16, 0.07, 3000)
# dog
a = SC['dog'][0]; blip(a + 0.4, 660); blip(a + 2.4, 520); blip(a + 3.3, 880, 0.14); blip(a + 4.3, 440, 0.16)
for k in range(10): thud(a + 0.5 + k * 0.45, 0.05, 140)
# end
a = SC['end'][0]; crackle(a, SC['end'][1], 0.07); blip(a + 0.3, 700); blip(a + 1.3, 520)
tw = tt(0.5); add(sfx, bp(rng.standard_normal(len(tw)), 400, 2000) * np.sin(np.pi * tw / 0.5) * 0.4, a + 1.2, 0.2)
blip(a + 3.0, 660, 0.18); blip(a + 3.5, 990, 0.15)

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
# light adventurous loop (A major-ish, 100 bpm) for the set-up
beat = 60 / 100; chords = [[45, 52, 57, 61], [42, 49, 54, 57], [38, 45, 50, 54], [40, 47, 52, 56]]
arp = [[69, 73, 76, 81], [66, 69, 73, 78], [62, 66, 69, 74], [64, 68, 71, 76]]
tcur = 0.0; i = 0
while tcur < 34.4:
    c = i % 4; pad(tcur, beat * 4 + 0.6, chords[c], 0.026)
    for k in range(8):
        tk = tcur + k * beat / 2
        if tk < 34.4: pluck(tk, arp[c][(k * 3) % 4] + (12 if k == 7 else 0), 0.045, 0.3 * ((-1) ** k))
    tcur += beat * 4; i += 1
# tension: thin ice
pad(34.4, 10.4, [33, 40, 46], 0.05)
for k in range(18): pluck(34.6 + k * 0.55, 76 if k % 2 else 75, 0.028)
# warm resolve: back on shore, campfire
pad(44.8, 15.0, [45, 52, 57, 61, 64], 0.03)
for k, m in enumerate([69, 73, 76, 81, 76, 73, 69, 73, 76, 81, 85, 81, 76, 81, 88, 85, 81, 76, 81, 85, 88, 93, 88, 85, 81, 76, 81, 85, 88, 93, 93, 88, 85, 81, 76]):
    pluck(45.0 + k * 0.42, m, 0.042, 0.3 * ((-1) ** k))

# ---------- voice ----------
for k, t0 in VO.items():
    a_, sr = sf.read(f'v_{k}.wav'); a_ = resample_poly(a_, SR, sr); add(voice, a_, t0, 1.0)
# duck music + ambience under the voice
vl = np.abs(voice[:, 0]); env_v = lp(np.convolve(vl, np.ones(4800) / 4800, mode='same'), 5)
duck = 1 - 0.6 * np.clip(env_v / 0.04, 0, 1)
mix = voice * 1.25 + sfx + (music * 1.0 + amb) * duck[:, None]
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
fade = np.ones(N); fl = int(0.4 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade[:, None]
mix *= 0.89 / np.abs(mix).max()
sf.write('mix.wav', mix.astype(np.float32), SR)
print('ok', np.abs(mix).max())
