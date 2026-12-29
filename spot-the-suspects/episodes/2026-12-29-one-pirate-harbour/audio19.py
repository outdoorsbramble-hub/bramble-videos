import numpy as np, wave, json, math
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from ep19 import SEARCH, T_UP, T_FAKE, T_NOPE, T_REAL, Z_IN, Z_OUT, T_END, T_TOTAL, VT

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


# ---------------- music: a ticking tension pulse while searching (new for E13) ----------------
A1, E2, C2, F1, G1 = 55.0, 82.41, 65.41, 43.65, 49.0
def drone(t0, t1, f, g=0.08, rise=0.0):
    t = tt(t1 - t0); fr = f * (1 + rise * t / max(0.01, t1 - t0))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    s = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph + 0.3 * np.sin(t * 0.7)))
    s *= np.minimum(t / 0.4, 1) * np.minimum((t1 - t0 - t) / 0.2, 1)
    add(music, lp(s, 700), t0, g)
drone(0.0, SEARCH, A1, 0.10, rise=0.06)
drone(0.0, SEARCH, A1 * 1.5, 0.04, rise=0.06)
# tick-tock: on every half second, faster for the last 3 s
tq = 0.0
while tq < SEARCH - 1e-6:
    late = tq >= SEARCH - 3
    tick(tq, 2400 if int(round(tq * 2)) % 2 == 0 else 1700, 0.2 if not late else 0.26)
    tq += 0.25 if late else 0.5
# a sneaky plucked motif (minor), 100 bpm, quarter notes
motif = [220.0, 261.63, 246.94, 207.65, 220.0, 329.63, 311.13, 246.94]
beat = 0.6
for i in range(int(SEARCH / beat)):
    tb = i * beat
    pluck(tb, motif[i % 8], 0.07, -0.2 if i % 2 else 0.25)
    if i % 4 == 0:
        bassnote(tb, [A1, A1, F1, E2 / 2][(i // 4) % 4], 0.3, 0.35)
    if tb > SEARCH - 3:
        hat(tb + 0.3, 0.05)
for k in range(3):
    blip(SEARCH - 3 + k, 1046, 0.3, 0.2)
# reveal: bright major groove under the zoom, then a soft question loop for the ending
groove(T_REAL + 0.1, Z_OUT[1], 112, [C2, G1 * 2, F1 * 2, C2], minor=False, full=True, gain=0.75)
for i in range(6):
    tb = T_END + 0.3 + i * 0.6
    if tb < T_TOTAL - 0.3:
        bell(music, tb, [659.25, 783.99, 880.0, 783.99, 659.25, 987.77][i], 0.07, 0.5, -0.3 if i % 2 else 0.3)

# ---------------- harbour ambience ----------------
n = int(T_TOTAL * SR)
lap = lp(rng.standard_normal(n), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * np.arange(n) / SR)) * 0.5
mur = lp(hp(rng.standard_normal(n), 300), 1500) * np.clip(lp(rng.standard_normal(n), 3) * 4 + 1, 0.3, 2) * 0.08
fade = np.minimum(np.arange(n) / (0.3 * SR), 1)
add(sfx, (lap + mur) * fade, 0.0, 0.9, -0.3); add(sfx, (lap[::-1] + mur[::-1]) * fade, 0.0, 0.9, 0.3)
def gullcry(t0, g=0.05, pan=0.0):
    for j in range(3):
        q = tt(0.22); f_ = 1900 - 900 * q / 0.22
        s_ = np.sin(2 * np.pi * np.cumsum(f_) / SR) + 0.3 * np.sign(np.sin(2 * np.pi * np.cumsum(f_ * 1.5) / SR))
        add(sfx, lp(hp(s_, 700), 5000) * env(q, 0.01, 0.08), t0 + j * 0.26, g, pan)
for ts in (1.6, 6.3, 10.8, 13.9, 19.5, 24.6):
    gullcry(ts, 0.04, rng.uniform(-0.7, 0.7))
for k in range(18):
    bell(sfx, rng.uniform(0.5, T_TOTAL - 1), rng.uniform(2400, 3200), 0.012, 0.15, rng.uniform(-0.8, 0.8))   # rigging clinks
for k in range(40):
    step(rng.uniform(0.2, T_TOTAL - 0.5), 0.04)
t_ = tt(2.2); horn = (np.sin(2 * np.pi * 98 * t_) + 0.5 * np.sin(2 * np.pi * 147 * t_)) * np.minimum(t_ / 0.2, 1) * np.minimum((2.2 - t_) / 0.5, 1)
add(sfx, lp(horn, 600), 8.2, 0.05, 0.5)

# ---------------- stings ----------------
whoosh(0.0, 0.5, 0.2); boom(0.05, 0.55)
for i in range(3): blip(0.15 + i * 0.09, 700 + i * 140, 0.12)
buzzer(T_UP, 0.22, 0.5); boom(T_UP + 0.02, 0.8); whoosh(T_UP - 0.25, 0.45, 0.3)
for i, f_ in enumerate((520, 620, 760)):
    blip(T_FAKE + 0.05 + i * 0.08, f_, 0.15)
t_ = tt(0.55); wr = (2 * ((t_ * 110) % 1) - 1) * (np.sin(np.pi * t_ / 0.55) > 0) * np.minimum((0.55 - t_) / 0.05, 1) * (np.sin(2 * np.pi * 7 * t_) > -0.6)
add(sfx, lp(wr, 1800), T_NOPE, 0.18)
boom(T_REAL, 0.85)
for i, f_ in enumerate([523.25, 659.25, 783.99, 1046.5]):
    bell(sfx, T_REAL + 0.05 + i * 0.08, f_, 0.12, 0.8)
whoosh(Z_IN[0] - 0.1, 0.8, 0.28); whoosh(Z_OUT[0], 0.7, 0.22)
q = tt(0.3); add(sfx, hp(rng.standard_normal(len(q)), 3000) * env(q, 0.002, 0.04), Z_IN[1] + 0.5, 0.05)   # chip crunch
q = tt(0.3); add(sfx, hp(rng.standard_normal(len(q)), 3000) * env(q, 0.002, 0.04), Z_IN[1] + 1.4, 0.05)
for i, f_ in enumerate([783.99, 659.25, 880.0]):
    bell(sfx, T_END + 0.9 + i * 0.1, f_, 0.08, 0.6)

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
