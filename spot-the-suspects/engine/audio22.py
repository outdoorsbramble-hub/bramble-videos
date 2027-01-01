import numpy as np, wave, json, math
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from ep22 import S0, S1, SEARCH, WAVES, WT, T_JUMP, T_RING, Z_IN, T_END, Z_BACK, T_TOTAL, VT
import stands as A

SR = 48000
N = int(SR * T_TOTAL)
rng = np.random.default_rng(5)
music = np.zeros((N, 2)); sfx = np.zeros((N, 2)); voice = np.zeros((N, 2))

def tt(d): return np.arange(int(d * SR)) / SR
def env(t, a=0.005, d=0.3): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)

def add(buf, sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N or i < 0: return
    sig = sig[:N - i]
    buf[i:i + len(sig), 0] += sig * g * np.sqrt(0.5 * (1 - pan))
    buf[i:i + len(sig), 1] += sig * g * np.sqrt(0.5 * (1 + pan))

def boom(t0, g=0.8):
    t = tt(1.0); f = 40 + 90 * np.exp(-t * 8)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.003, 0.3)
    s += lp(rng.standard_normal(len(t)), 900) * env(t, 0.002, 0.05) * 0.6
    add(sfx, s, t0, g)

def whoosh(t0, d=0.6, g=0.3):
    t = tt(d); n = rng.standard_normal(len(t)); sh = np.sin(np.pi * t / d) ** 2
    s = (lp(n, 700) * (1 - t / d) + hp(lp(n, 6000), 1500) * (t / d)) * sh
    add(sfx, s, t0, g, -0.3); add(sfx, s, t0, g * 0.6, 0.4)

def blip(t0, f=880, g=0.22, d=0.12):
    t = tt(d + 0.1); fs = f * (1 + 0.5 * np.exp(-t * 40))
    add(sfx, np.sin(2 * np.pi * np.cumsum(fs) / SR) * env(t, 0.002, d / 2.5), t0, g)

def bell(buf, t0, f, g=0.3, d=0.9, pan=0.0):
    t = tt(d * 2.5)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)
         + 0.2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 12)) * env(t, 0.002, d)
    add(buf, s, t0, g, pan)

def tick(t0, f=2200, g=0.3):
    t = tt(0.06)
    s = hp(rng.standard_normal(len(t)), 1500) * env(t, 0.0005, 0.006) * 0.6 + np.sin(2 * np.pi * f * t) * env(t, 0.0005, 0.012)
    add(sfx, s, t0, g)

def buzzer(t0, g=0.25, d=0.7):
    t = tt(d); saw = 2 * ((t * 140) % 1) - 1 + 2 * ((t * 147) % 1) - 1
    add(sfx, lp(saw, 2500) * np.minimum(t / 0.01, 1) * np.minimum((d - t) / 0.08, 1), t0, g)

def whistle(t0, d=0.7, g=0.16):
    t = tt(d); f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 28 * t))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(t / 0.02, 1) * np.minimum((d - t) / 0.05, 1)
    s += hp(rng.standard_normal(len(t)), 3000) * 0.15
    add(sfx, s, t0, g)

def step(t0, g=0.18):
    t = tt(0.08)
    s = lp(rng.standard_normal(len(t)), 1200) * env(t, 0.001, 0.015) + np.sin(2 * np.pi * 90 * t) * env(t, 0.001, 0.03)
    add(sfx, s, t0, g, rng.uniform(-0.4, 0.4))

# ---------------- music ----------------
def bassnote(t0, f, g=0.35, d=0.2):
    t = tt(0.5)
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t)) * env(t, 0.008, d)
    add(music, lp(s, 900), t0, g)

def pluck(t0, f, g=0.12, pan=0.0):
    t = tt(0.4)
    s = (2 * ((t * f) % 1) - 1) * env(t, 0.002, 0.09)
    add(music, lp(s, 2400), t0, g, pan)

def hat(t0, g=0.05):
    t = tt(0.05); add(music, hp(rng.standard_normal(len(t)), 7000) * env(t, 0.0005, 0.01), t0, g)

def snare(t0, g=0.14):
    t = tt(0.2)
    s = hp(rng.standard_normal(len(t)), 1500) * env(t, 0.001, 0.05) + np.sin(2 * np.pi * 190 * t) * env(t, 0.001, 0.04)
    add(music, s, t0, g)

def kick(t0, g=0.45):
    t = tt(0.3); f = 50 + 100 * np.exp(-t * 30)
    add(music, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.001, 0.12), t0, g)

def groove(t0, t1, bpm, roots, minor=True, full=True, gain=1.0):
    beat = 60 / bpm; bar = beat * 4; t = t0; b = 0
    while t < t1 - 1e-6:
        r = roots[b % len(roots)]
        third = r * (2 ** ((3 if minor else 4) / 12)); fifth = r * 1.5
        for i in range(8):
            tb = t + i * beat / 2
            if tb >= t1: break
            bassnote(tb, r if i % 4 != 3 else fifth / 2, 0.32 * gain)
            if full:
                hat(tb + beat / 4, 0.04 * gain)
                if i % 2 == 0: kick(tb, 0.35 * gain)
                if i in (2, 6): snare(tb, 0.11 * gain)
            arp = [r * 2, third * 2, fifth * 2, third * 2][i % 4]
            pluck(tb, arp, 0.08 * gain, -0.3 if i % 2 else 0.3)
        t += bar; b += 1




# ---------------- music (E16): stadium drums and brass stabs; a crowd roar rolls across with every wave ----------------
def brass(t0, freqs, g=0.08, d=0.35, pan=0.0):
    t = tt(d + 0.3); s = np.zeros(len(t))
    for f in freqs:
        s += (2 * ((t * f) % 1) - 1) + 0.6 * (2 * ((t * f * 1.004) % 1) - 1)
    s = lp(s, 2200) * np.minimum(t / 0.02, 1) * np.exp(-np.maximum(t - d, 0) * 14)
    add(music, s, t0, g, pan)
def bigdrum(t0, g=0.5):
    t = tt(0.6); f = 55 + 60 * np.exp(-t * 20)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.002, 0.22) + lp(rng.standard_normal(len(t)), 500) * env(t, 0.001, 0.04) * 0.5
    add(music, s, t0, g)
def clap(t0, g=0.12):
    t = tt(0.15); s = np.zeros(len(t))
    for k in range(3):
        i = int(k * 0.008 * SR); s[i:] += hp(rng.standard_normal(len(t) - i), 900) * env(t[:len(t) - i], 0.001, 0.02)
    add(music, s, t0, g, rng.uniform(-0.3, 0.3))
def roar(t0, d, d_pan, g=0.22):
    """a crowd 'woooah' that swells and sweeps across (pan -1 -> +1 for a left-to-right wave)"""
    t = tt(d + 0.6); n = rng.standard_normal(len(t))
    sh = np.sin(np.pi * np.clip(t / (d + 0.6), 0, 1)) ** 1.5
    vow = np.zeros(len(t))
    for f0 in (220, 277, 330, 415):
        ph = np.cumsum(f0 * (1 + 0.15 * t / (d + 0.6)) * (1 + 0.004 * rng.standard_normal(len(t)))) / SR
        vow += np.sin(2 * np.pi * ph) * 0.12
    s = (lp(hp(n, 300), 2600) * 0.8 + lp(vow, 1500)) * sh
    k = len(t); pan = np.linspace(-0.85, 0.85, k) * d_pan
    i = int(t0 * SR); m = min(k, N - i)
    music[i:i + m, 0] += s[:m] * g * np.sqrt(0.5 * (1 - pan[:m]))
    music[i:i + m, 1] += s[:m] * g * np.sqrt(0.5 * (1 + pan[:m]))

# 0 - 1.75: low crowd murmur, a heartbeat drum and a sneaky two-note bass
for k, tb in enumerate((0.05, 0.5, 0.95, 1.4)):
    bigdrum(tb, 0.35 if k % 2 == 0 else 0.22)
bassnote(0.05, 55.0, 0.3, 0.3); bassnote(0.95, 51.9, 0.26, 0.3)
q = tt(0.5); rs = hp(rng.standard_normal(len(q)), 2000) * (q / 0.5) ** 2
add(sfx, rs, T_JUMP - 0.5, 0.22)
# the drop: a 112 bpm stadium groove with brass stabs, a step up for each wave, faster for waves 3-4
bpm_w = [112, 112, 120, 120]; key_w = [0, 2, 3, 5]
bounds = WT + [S1]
roots = [55.0 * 2, 43.65 * 2, 49.0 * 2, 41.2 * 2]
for w in range(4):
    a0 = S0 if w == 0 else bounds[w]; a1 = bounds[w + 1]
    st_ = key_w[w]; bpm = bpm_w[w]; bt = 60 / bpm
    groove(a0, a1, bpm, [r * 2 ** (st_ / 12) for r in roots], minor=True, full=True, gain=0.85)
    tb = a0; i = 0
    while tb < a1 - 1e-6:
        if i % 4 == 0: bigdrum(tb, 0.32)
        if i % 4 == 2: clap(tb, 0.12)
        tb += bt; i += 1
    r = roots[0] * 2 ** (st_ / 12) * 2
    brass(a0, [r, r * 1.189, r * 1.498], 0.07, 0.3)
    brass(a0 + bt * 1.5, [r * 1.122, r * 1.335, r * 1.682], 0.06, 0.2)
# each wave: a roar that sweeps the way the wave goes
for (t0, dur, d) in WAVES:
    roar(t0 - 0.2, dur + 0.4, d, 0.2)
tq = S1 - 3
while tq < S1 - 1e-6:
    hat(tq, 0.07); tq += (60 / 120) / 4
q = tt(3.0); rs = hp(rng.standard_normal(len(q)), 1500) * (q / 3.0) ** 2
add(music, lp(rs, 7000), S1 - 3, 0.12)
for k in range(3):
    blip(S1 - 3 + k, 1046, 0.3, 0.2)
# reveal: a big major groove and a goal-style cheer when the ball drops out
groove(T_RING, T_END, 116, [65.41 * 2, 87.31 * 2, 98.0 * 2, 65.41 * 2], minor=False, full=True, gain=0.7)
ST = A.CFG['stand_t']
roar(ST + 0.25, 1.6, 0, 0.3)
for i, f_ in enumerate([523.25, 659.25, 783.99, 1046.5]):
    brass(ST + 0.3 + i * 0.09, [f_ / 2, f_ / 2 * 1.26], 0.05, 0.25)
b_t = []
k = ST + 0.35
for d_ in (0.42, 0.34, 0.28, 0.22, 0.18):
    k += d_; b_t.append(k)
for i, tb in enumerate(b_t):           # the ball bouncing on the concrete
    q = tt(0.15); s = np.sin(2 * np.pi * 180 * q) * env(q, 0.001, 0.03) + lp(rng.standard_normal(len(q)), 2500) * env(q, 0.001, 0.01)
    add(sfx, s, tb, 0.35 * (0.8 ** i), 0.2)
for i in range(7):
    tb = T_END + 0.15 + i * 0.45
    if tb < T_TOTAL - 0.3:
        bell(music, tb, [659.25, 830.61, 987.77, 830.61, 659.25, 1108.73, 987.77][i], 0.06, 0.5, -0.3 if i % 2 else 0.3)
for k, tb in enumerate((Z_BACK[0] + 0.05, Z_BACK[0] + 0.5)):
    bigdrum(tb, 0.3)

# ---------------- stadium ambience: a crowd bed that never stops, chant-claps, a far-off horn ----------------
n = int(T_TOTAL * SR)
mur = lp(hp(rng.standard_normal(n), 200), 2200) * np.clip(lp(rng.standard_normal(n), 2) * 4 + 1, 0.4, 2) * 0.13
fade = np.minimum(np.arange(n) / (0.15 * SR), 1)
add(sfx, mur * fade, 0.0, 1.0, -0.4); add(sfx, mur[::-1] * fade, 0.0, 1.0, 0.4)
def horn(t0, g=0.04):
    q = tt(0.8); s = lp(2 * ((q * 233) % 1) - 1 + 2 * ((q * 236) % 1) - 1, 1200) * np.minimum(q / 0.05, 1) * np.minimum((0.8 - q) / 0.1, 1)
    add(sfx, s, t0, g, 0.6)
horn(3.4); horn(11.0, 0.035)

# ---------------- stings ----------------
boom(0.02, 0.5)
whistle(S0 - 0.1, 0.5, 0.14)                     # ref's whistle: the search starts
boom(T_JUMP, 0.9)
for tc in WT[1:]:
    whoosh(tc - 0.3, 0.35, 0.22); boom(tc, 0.55)
buzzer(S1, 0.22, 0.5); boom(S1 + 0.02, 0.8); whoosh(S1 - 0.25, 0.45, 0.3)
boom(T_RING, 0.85)
for i, f_ in enumerate([523.25, 659.25, 783.99, 1046.5]):
    bell(sfx, T_RING + 0.05 + i * 0.08, f_, 0.12, 0.8)
whoosh(Z_IN[0] - 0.1, 0.8, 0.28); whoosh(Z_BACK[0], 0.8, 0.25)

# ---------------- voice ----------------
for key, t0 in VT.items():
    a, sr = sf.read(f'v_{key}.wav')
    a = resample_poly(a, SR, sr)
    a = hp(a, 90)
    add(voice, a, t0, 1.0)

# duck music under voice
venv = lp(np.abs(voice[:, 0]) + np.abs(voice[:, 1]), 4)
venv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * venv
mix = music * 0.9 * duck[:, None] + sfx * 0.9 + voice * 1.6
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix /= np.abs(mix).max() / 0.85   # S2E3 peaked at -0.2 dB after AAC; 0.85 lands nearer -1 dB
fo = np.minimum(np.arange(N)[::-1] / (0.25 * SR), 1)
mix *= fo[:, None]
with wave.open('audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
# report voice overlaps
d = json.load(open('dur.json'))
iv = sorted((t0, t0 + d[k], k) for k, t0 in VT.items())
for a_, b_ in zip(iv, iv[1:]):
    if a_[1] > b_[0]:
        print('overlap', a_[2], b_[2], round(a_[1] - b_[0], 2))
print('audio ok')
