import numpy as np, wave, json, math
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from ep23 import S0, S1, T_RED, T_FAST, T_NUM, T_ANS, T_RING, T_TRAIL, Z_HOOK, Z_IN, T_END, Z_BACK, T_TOTAL, VT
import square as A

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




# ---------------- music (E17): a sneaky swing 'shell game' - walking pizzicato bass, finger snaps, muted trumpet ----------------
def pizz(t0, f, g=0.3):
    t = tt(0.45)
    s = (np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 2 * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t)) * env(t, 0.004, 0.16)
    add(music, lp(s, 1200), t0, g)
def snap(t0, g=0.1):
    t = tt(0.08); s = hp(rng.standard_normal(len(t)), 2500) * env(t, 0.0005, 0.012)
    add(music, s, t0, g, 0.35)
def mute_tp(t0, f, d=0.22, g=0.06, pan=-0.25):
    t = tt(d + 0.15)
    s = np.zeros(len(t))
    for h in range(1, 7):
        s += np.sin(2 * np.pi * f * h * t * (1 + 0.003 * np.sin(2 * np.pi * 5.5 * t))) / h ** 1.2
    s = lp(s, 1600) * np.minimum(t / 0.02, 1) * np.exp(-np.maximum(t - d, 0) * 25)
    add(music, s, t0, g, pan)
def brush(t0, g=0.03):
    t = tt(0.12); add(music, hp(rng.standard_normal(len(t)), 4000) * env(t, 0.01, 0.05), t0, g, -0.3)

def swing(t0, t1, bpm, root, gain=1.0, lead=True):
    beat = 60 / bpm; sw = beat * 0.66          # swung eighth
    # a walking line over i - iv - v - i (minor blues)
    walk = [0, 3, 5, 6, 7, 5, 3, 2]
    prog = [0, 0, 5, 0, 7, 5, 0, 7]
    b = 0; t = t0
    lead_pat = [(0, 12), (1.5, 15), (2, 17), (2.66, 15), (3, 12)]
    while t < t1 - 1e-6:
        r = root * 2 ** (prog[(b // 1) % len(prog)] / 12)
        for i in range(4):
            tb = t + i * beat
            if tb >= t1: break
            pizz(tb, r * 2 ** (walk[(b * 4 + i) % 8] / 12), 0.3 * gain)
            brush(tb, 0.03 * gain); brush(tb + sw, 0.02 * gain)
            if i in (1, 3): snap(tb, 0.11 * gain)
        if lead and b % 2 == 0:
            for (off, st) in lead_pat:
                tb = t + off * beat
                if tb < t1: mute_tp(tb, r * 2 * 2 ** (st / 12) / 2, 0.16, 0.05 * gain)
        t += beat * 4; b += 1

def shutter(t0, g=0.35):
    t = tt(0.12)
    s = hp(rng.standard_normal(len(t)), 1800) * (env(t, 0.0005, 0.01) + np.roll(env(t, 0.0005, 0.012), int(0.05 * SR)) * 0.8)
    add(sfx, s, t0, g)
def clock(t0, g=0.28, hi=True):
    t = tt(0.08)
    s = np.sin(2 * np.pi * (1800 if hi else 1300) * t) * env(t, 0.0005, 0.01) + hp(rng.standard_normal(len(t)), 3000) * env(t, 0.0003, 0.004) * 0.6
    add(sfx, s, t0, g)
def cymbal(t0, g=0.18, d=1.2):
    t = tt(d); add(sfx, hp(rng.standard_normal(len(t)), 5000) * env(t, 0.002, d / 3), t0, g)

# 0 - hook: a plucky sneak (tiptoe pizzicato) with a sting on "wallet"
for k, (tb, f) in enumerate([(0.05, 110), (0.45, 130.8), (0.85, 146.8), (1.25, 155.6)]):
    pizz(tb, f, 0.3); snap(tb + 0.2, 0.07)
mute_tp(0.55, 311.1, 0.35, 0.06)
q = tt(0.6); rs = hp(rng.standard_normal(len(q)), 2000) * (q / 0.6) ** 2
add(sfx, rs, Z_HOOK[0] - 0.4, 0.18)
# the lock-on: a held trumpet note and heartbeat bass while the arrow bobs
pizz(Z_HOOK[1], 55, 0.35); pizz(Z_HOOK[1] + 0.5, 55, 0.25)
mute_tp(Z_HOOK[1] + 0.1, 220, 0.8, 0.05)
# the search: 112 bpm swing in A minor; red tour: a key up; FASTER: 138 bpm, up again
swing(S0, T_RED, 112, 110.0, 0.95)
swing(T_RED, T_FAST, 112, 123.5, 0.95)
swing(T_FAST, S1, 138, 130.8, 1.0)
tq = S1 - 3
while tq < S1 - 1e-6:
    hat(tq, 0.06); tq += (60 / 138) / 2
# freeze: shutter, music stops, a clock ticks 3-2-1
shutter(S1, 0.4); boom(S1 + 0.01, 0.5)
per = (T_ANS - S1) / 3
for k in range(3):
    clock(S1 + 0.15 + k * per, 0.3, True); clock(S1 + 0.15 + k * per + per / 2, 0.2, False)
q = tt(T_ANS - S1); rs = hp(rng.standard_normal(len(q)), 1500) * (q / (T_ANS - S1)) ** 3
add(music, lp(rs, 7000), S1, 0.1)
# answer: cymbal, trail whoosh, a brass 'ta-da', then a bright swing to the end
boom(T_ANS, 0.8); cymbal(T_ANS, 0.16)
whoosh(T_TRAIL[0], T_TRAIL[1] - T_TRAIL[0] + 0.1, 0.3)
for i, f_ in enumerate([392.0, 493.9, 587.3, 784.0]):
    bell(sfx, T_RING + 0.05 + i * 0.07, f_, 0.1, 0.7)
    mute_tp(T_RING + 0.05 + i * 0.07, f_ / 2, 0.3, 0.045, 0.0)
swing(T_RING + 0.4, T_TOTAL, 126, 98.0 * 1.0, 0.7, lead=False)
for i in range(6):
    tb = T_END + 0.1 + i * 0.42
    if tb < T_TOTAL - 0.3:
        bell(music, tb, [587.3, 784.0, 659.3, 880.0, 784.0, 987.8][i], 0.05, 0.45, -0.3 if i % 2 else 0.3)
whoosh(Z_IN[0] - 0.1, 0.7, 0.22); whoosh(Z_BACK[0], 0.8, 0.22)

# ---------------- piazza ambience: chatter bed, pigeons, fountain, the red tour's running feet ----------------
n = int(T_TOTAL * SR)
mur = lp(hp(rng.standard_normal(n), 250), 1800) * np.clip(lp(rng.standard_normal(n), 2) * 3 + 1, 0.4, 1.8) * 0.06
fade = np.minimum(np.arange(n) / (0.1 * SR), 1)
add(sfx, mur * fade, 0.0, 1.0, -0.4); add(sfx, mur[::-1] * fade, 0.0, 1.0, 0.4)
fnt = lp(hp(rng.standard_normal(n), 1500), 6000) * 0.02
add(sfx, fnt, 0.0, 1.0, 0.5)
for k in range(8):
    tc = 1.0 + k * 2.7
    q = tt(0.35); f = 400 + 60 * np.sin(2 * np.pi * 7 * q)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(q, 0.02, 0.12) * 0.5, tc, 0.05, -0.5)
tr = A.RED
for k in range(40):
    tb = tr['t0'] + k * 0.11
    if tb < tr['t0'] + 4.4: step(tb, 0.12)
def wah(t0, g=0.05):
    q = tt(0.5); f = 330 * (1 - 0.15 * q / 0.5)
    s = (lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 900) * (1 - np.sin(np.pi * q / 0.5)) + lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 2300) * np.sin(np.pi * q / 0.5)) * np.minimum(q / 0.02, 1) * np.minimum((0.5 - q) / 0.05, 1)
    add(sfx, s, t0, g, -0.4)
wah(T_RED - 0.05, 0.07); wah(T_RED + 0.45, 0.06)
boom(0.02, 0.45)
whoosh(T_FAST - 0.3, 0.35, 0.22); boom(T_FAST, 0.5)
for k in range(8):      # a blip as each number pops
    blip(T_NUM + 0.07 * k, 660 + 60 * k, 0.12, 0.08)

# ---------------- voice ----------------
for key, t0 in VT.items():
    a, sr = sf.read(f'v_{key}.wav')
    a = resample_poly(a, SR, sr)
    a = hp(a, 90)
    add(voice, a, t0, 1.0)
venv = lp(np.abs(voice[:, 0]) + np.abs(voice[:, 1]), 4)
venv = np.clip(venv / (venv.max() * 0.25), 0, 1)
duck = 1 - 0.55 * venv
mix = music * 0.9 * duck[:, None] + sfx * 0.9 + voice * 1.6
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
mix /= np.abs(mix).max() / 0.85
fo = np.minimum(np.arange(N)[::-1] / (0.25 * SR), 1)
mix *= fo[:, None]
with wave.open('audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
d = json.load(open('dur.json'))
iv = sorted((t0, t0 + d[k], k) for k, t0 in VT.items())
for a_, b_ in zip(iv, iv[1:]):
    if a_[1] > b_[0]:
        print('overlap', a_[2], b_[2], round(a_[1] - b_[0], 2))
print('audio ok')
