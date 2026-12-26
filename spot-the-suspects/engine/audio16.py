import numpy as np, wave, json, math
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
from ep16 import (DOG_T, O_PIP, R_START, R_END, R_LEN, T_COLD, THEFT, T_WANTED, T_SEARCH, T_REVEAL, T_CHASE, T_END, T_TOTAL, NAME_T, T_REMEMBER,
                COUNT_START, COUNT_LEN, REVEAL_T, VT, T_ESCAPE, SLIP_LT, T_CABIN, T_TEASE, T_SCORE, SFX_T)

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

A, F, C, G, D, E = 55.0, 43.65, 65.41, 49.0, 73.42, 41.2
for _i in range(3):
    s_, e_ = R_START[_i], R_END[_i]
    groove(s_, e_ - 3, 124, [A, A, F, G], full=True, gain=0.85)
    groove(e_ - 3, e_, 150, [A, F], full=True, gain=1.0)
    groove(e_ + 0.3, e_ + 2.3, 112, [C, G], minor=False, full=False, gain=0.7)
groove(R_START[3] + 0.2, T_CHASE - 0.1, 112, [A, F], full=False, gain=0.7)
groove(T_CHASE, T_CHASE + SLIP_LT, 160, [A, C, G, A], full=True, gain=1.0)
groove(T_CHASE + SLIP_LT + 0.6, T_ESCAPE, 160, [A, C, G, A], full=True, gain=0.9)
groove(T_ESCAPE + 0.1, T_CABIN, 112, [F, G, C, C], minor=False, full=True, gain=0.8)
groove(T_CABIN + 0.3, T_TEASE, 96, [C, A, F, G], minor=False, full=False, gain=0.55)
groove(T_SCORE, T_TOTAL, 112, [C, G, F, C], minor=False, full=True, gain=0.75)

# ---------------- ambience ----------------
amb_t0, amb_t1 = T_COLD, T_CHASE
n = int((amb_t1 - amb_t0) * SR)
mur = lp(hp(rng.standard_normal(n), 250), 1400)
mod = lp(rng.standard_normal(n), 3) * 4 + 1
amb = mur * np.clip(mod, 0.3, 2) * 0.12
fade = np.minimum(np.minimum(np.arange(n) / (0.5 * SR), 1), np.minimum((n - np.arange(n)) / (0.5 * SR), 1))
add(sfx, amb * fade, amb_t0, 1.0, -0.2); add(sfx, amb[::-1] * fade, amb_t0, 1.0, 0.2)
for k in range(60):
    step(amb_t0 + rng.uniform(0, amb_t1 - amb_t0), 0.05)

# airport sfx synced to the animated events (search + reveal)
def in_world(x):
    return T_COLD < x < T_WANTED or T_SEARCH < x < T_CHASE - 0.3
# the aquarium: bubbling tanks, water lapping, dolphin clicks and whistles from the show pool, the touch-pool splashes,
# and Squawk's raid on the gift shop
import aquarium as _RK
def swish(t0, d=0.5, g=0.03, pan=0.0):
    q = tt(d); n_ = rng.standard_normal(len(q))
    s_ = hp(lp(n_, 5500), 1800) * np.sin(np.pi * q / d) ** 2
    add(sfx, s_, t0, g, pan)
def bubble(t0, g=0.03, pan=0.0):
    q = tt(0.07); f_ = rng.uniform(500, 1400) * (1 + 1.5 * q / 0.07)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f_) / SR) * env(q, 0.002, 0.025), t0, g, pan)
for k in range(220):
    ts = rng.uniform(0.3, T_CHASE - 0.5)
    if in_world(ts):
        bubble(ts, rng.uniform(0.012, 0.03), rng.uniform(-0.8, 0.8))
nl = int((T_CHASE - 0.3) * SR)
lap = lp(rng.standard_normal(nl), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * np.arange(nl) / SR))
add(sfx, lap * np.minimum(np.arange(nl) / SR / 0.5, 1), 0.3, 0.05, 0.3)
def dclick(t0, g=0.03):
    for j in range(8):
        q = tt(0.01); add(sfx, hp(rng.standard_normal(len(q)), 3000) * env(q, 0.0005, 0.002), t0 + j * 0.025, g, 0.6)
def dwhistle(t0, g=0.04):
    q = tt(0.35); f_ = 4200 + 1600 * np.sin(np.pi * q / 0.35)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f_) / SR) * np.sin(np.pi * q / 0.35), t0, g, 0.6)
def splash(t0, g=0.08, pan=0.5, d=0.5):
    q = tt(d); add(sfx, hp(lp(rng.standard_normal(len(q)), 5000), 400) * env(q, 0.01, d / 3), t0, g, pan)
for k in range(32):
    ts = k * 2.5
    if in_world(ts + 1.55):
        splash(ts + 1.55, 0.05, 0.55)
    if in_world(ts + 0.2) and k % 2 == 0:
        dwhistle(ts + 0.2, 0.03)
    if in_world(ts + 0.8):
        dclick(ts + 0.8, 0.025)
def squawk(t0, g=0.12, pan=0.2):
    q = tt(0.28); f_ = 1300 + 700 * np.sin(np.pi * q / 0.28) + 300 * np.sign(np.sin(2 * np.pi * 45 * q))
    s_ = np.sign(np.sin(2 * np.pi * np.cumsum(f_) / SR)) * 0.5 + np.sin(2 * np.pi * np.cumsum(f_ * 2) / SR) * 0.3
    add(sfx, lp(hp(s_, 600), 4500) * env(q, 0.01, 0.12), t0, g, pan)
squawk(DOG_T - 1.3, 0.1, -0.5); squawk(DOG_T + 0.1, 0.12, -0.5)
for i, f_ in enumerate([1318.5, 1567.98, 2093.0, 2637.0]):
    bell(sfx, DOG_T + 0.05 + i * 0.07, f_, 0.07, 0.6, -0.5)
for j in range(5):
    q = tt(0.05); add(sfx, hp(rng.standard_normal(len(q)), 3000) * env(q, 0.001, 0.02), DOG_T - 1.2 + j * 0.25, 0.05, -0.4)
# Barney rummaging in the touch pool, then the doubloon coming out
tq = _RK.CFG['reach'] + 0.2
while tq < _RK.CFG['grab']:
    splash(tq, 0.035, -0.2, 0.25); tq += 0.5
splash(_RK.CFG['grab'], 0.08, -0.2, 0.6)
for i, f_ in enumerate([1046.5, 1318.5, 1567.98]):
    bell(sfx, _RK.CFG['grab'] + 0.1 + i * 0.06, f_, 0.06, 0.5, -0.2)
n2 = int((T_CHASE - T_SEARCH) * SR)
hum = lp(rng.standard_normal(n2), 120) * 0.6
add(sfx, hum * np.minimum(np.arange(n2) / SR / 0.5, 1), T_SEARCH, 0.2, 0.4)

# ---------------- sfx ----------------
t = tt(3.4); fr = 720 + 260 * np.sin(2 * np.pi * 1.4 * t)
siren = (np.sin(2 * np.pi * np.cumsum(fr) / SR)) * np.minimum(t / 0.2, 1) * np.minimum((3.4 - t) / 0.4, 1)
add(sfx, lp(siren, 3000), T_COLD, 0.06)
whoosh(0.0, 0.7, 0.3); boom(0.55, 0.8)
whoosh(T_COLD - 0.3, 0.5, 0.3); boom(T_COLD + 0.15, 0.7); boom(T_COLD + 0.35, 0.8)
for i in range(5): blip(T_COLD + 0.9 + i * 0.1, 500 + i * 90, 0.12)
blip(T_COLD + 0.75, 660, 0.18)
whoosh(T_WANTED - 0.45, 0.5, 0.3)
boom(T_WANTED + 0.05, 0.6)
for nt in NAME_T: boom(nt, 0.35); blip(nt + 0.02, 760, 0.12)
boom(T_REMEMBER, 0.85)
whoosh(T_SEARCH - 0.45, 0.7, 0.35)
bell(sfx, T_SEARCH + 0.15, 659.25, 0.22, 0.8); bell(sfx, T_SEARCH + 0.55, 523.25, 0.22, 1.0)
boom(COUNT_START, 0.6)
for _i in range(3):
    for k in range(int(R_LEN[_i])):
        t0 = R_START[_i] + k
        if k >= R_LEN[_i] - 3: blip(t0, 1046, 0.28, 0.2)
        else: tick(t0, 2200 if k % 2 == 0 else 1600, 0.26); tick(t0 + 0.5, 1300, 0.1)
    buzzer(R_END[_i], 0.22, 0.5)
    whoosh(R_START[_i] - 0.25, 0.5, 0.25); blip(R_START[_i] + 0.05, 660, 0.15); blip(R_START[_i] + 0.15, 990, 0.12)
notes = [523.25, 587.33, 659.25, 783.99, 1046.5]
for i, rt in enumerate(REVEAL_T):
    whoosh(rt + 0.05, 0.45, 0.25); bell(sfx, rt + 0.6, notes[i], 0.24, 0.7, -0.4 + i * 0.2); blip(rt + 0.6, 400, 0.1)
whoosh(T_CHASE - 0.3, 0.5, 0.35)
whistle(T_CHASE + 0.7, 0.5); whistle(T_CHASE + 1.3, 0.9)
tq = T_CHASE
while tq < T_ESCAPE - 0.6:
    step(tq, 0.12); tq += 0.11 + rng.uniform(-0.02, 0.02)
from ep16 import O_RUN, O_SLIP, O_SUN, O_CAB
ts_ = O_SLIP
def squeak(t0, g=0.12):
    q = tt(0.22); f_ = 1800 - 1400 * (q / 0.22)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f_) / SR) * env(q, 0.003, 0.12), t0, g, 0.1)
def boing(t0, g=0.12):
    q = tt(0.45); f_ = 220 + 160 * np.sin(2 * np.pi * 9 * q) * np.exp(-q * 5)
    add(sfx, np.sin(2 * np.pi * np.cumsum(f_) / SR) * env(q, 0.003, 0.2), t0, g)
# the dolphin gag: Pip's running steps, dolphin chatter (EEK EEK!), the SPLOOSH, and dripping
for j in range(6):
    step(ts_ + j * 0.1, 0.12)
q = tt(0.25); add(sfx, hp(rng.standard_normal(len(q)), 2500) * env(q, 0.005, 0.08), ts_ + 0.6, 0.08, 0.0)
for j in range(4):
    dwhistle(ts_ + 0.5 + j * 0.13, 0.08)
dclick(ts_ + 0.45, 0.06)
splash(ts_ + 0.5, 0.1, 0.4, 0.4)
boom(ts_ + 1.05, 0.7)
splash(ts_ + 1.03, 0.35, 0.0, 1.2); splash(ts_ + 1.1, 0.25, -0.4, 1.0); splash(ts_ + 1.15, 0.25, 0.4, 1.0)
for j in range(12):
    q = tt(0.05)
    add(sfx, np.sin(2 * np.pi * rng.uniform(700, 1300) * q) * env(q, 0.002, 0.015), ts_ + 1.6 + j * 0.09, 0.05, rng.uniform(-0.3, 0.3))
whoosh(T_ESCAPE - 0.35, 0.5, 0.3)
# the sub's horn as it pulls away, the propeller churning, then the dive
for j in range(2):
    q = tt(0.3); add(sfx, lp(np.sign(np.sin(2 * np.pi * 196 * q)) + np.sign(np.sin(2 * np.pi * 247 * q)), 1500) * env(q, 0.02, 0.2), T_ESCAPE + 0.3 + j * 0.4, 0.07, 0.3)
squawk(T_ESCAPE + 1.2, 0.08, 0.5)
dr = T_CABIN - T_ESCAPE
q = tt(dr); churn = lp(rng.standard_normal(len(q)), 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * q)) * np.minimum(q / 0.3, 1) * np.maximum(0, 1 - q / dr) ** 0.5
add(sfx, churn, T_ESCAPE + 0.2, 0.25)
for j in range(30):
    bubble(T_ESCAPE + 1.8 + j * 0.045, 0.06, rng.uniform(-0.4, 0.6))
whoosh(T_CABIN - 0.3, 0.5, 0.25)
# hint chime + heartbeat in last 5s
for k in range(5):
    for d_, g_ in ((0, 0.6), (0.22, 0.4)):
        th = tt(0.25); add(sfx, np.sin(2 * np.pi * 52 * th) * env(th, 0.004, 0.07), COUNT_START + COUNT_LEN - 5 + k + 0.5 + d_, g_)
for i in range(5): blip(T_END + 0.4 + i * 0.12, 700 + i * 80, 0.12)
# cabin: engine hum, seatbelt ding, woof, meow, map + diamond chimes
nc = int((T_TEASE - T_CABIN) * SR)
eng = lp(rng.standard_normal(nc), 70) * 0.5
eng *= np.minimum(np.minimum(np.arange(nc) / (0.4 * SR), 1), np.minimum((nc - np.arange(nc)) / (0.4 * SR), 1))
add(sfx, eng, T_CABIN, 0.2)
for j in range(40):
    bubble(T_CABIN + rng.uniform(0.5, T_TEASE - T_CABIN - 0.3), 0.02, rng.uniform(-0.7, 0.7))
q = tt(1.2); cl = 0 * (np.sin(2 * np.pi * 180 * q) + 0.7 * np.sin(2 * np.pi * 431 * q) + 0.5 * np.sin(2 * np.pi * 977 * q)) * env(q, 0.001, 0.25)
add(sfx, cl + lp(rng.standard_normal(len(q)), 2000) * env(q, 0.001, 0.03), SFX_T['clang'], 0.35)
bell(sfx, SFX_T['ding'], 1174.7, 0.2, 0.5); bell(sfx, SFX_T['ding'] + 0.35, 880, 0.2, 0.6)
def woof(t0, g=0.5):
    tw = tt(0.22); f = 260 + 340 * np.exp(-tw * 18)
    s = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * lp(rng.standard_normal(len(tw)), 1500)) * env(tw, 0.004, 0.07)
    add(sfx, lp(s, 2200), t0, g)
squawk(SFX_T['squawk'], 0.12, 0.0); squawk(SFX_T['squawk'] + 0.35, 0.1, 0.0)
tm = tt(0.7); fm = 620 + 260 * np.sin(np.pi * np.minimum(tm / 0.6, 1)) - 200 * (tm / 0.7)
meow = np.sin(2 * np.pi * np.cumsum(fm) / SR) * np.minimum(tm / 0.05, 1) * np.minimum((0.7 - tm) / 0.25, 1)
meow = meow + 0.35 * np.sin(2 * 2 * np.pi * np.cumsum(fm) / SR) * np.minimum(tm / 0.05, 1) * np.minimum((0.7 - tm) / 0.25, 1)
add(sfx, lp(meow, 3000), SFX_T['meow'], 0.22)
for i, f in enumerate([523.25, 659.25, 783.99, 1046.5, 1318.5]):
    bell(sfx, SFX_T['map'] + i * 0.07, f, 0.13, 0.8, -0.4 + i * 0.2)
for i, f in enumerate([1568, 2093, 2637]):
    bell(sfx, SFX_T['diamond'] + i * 0.09, f, 0.1, 0.9)
# scoreboard buzz + tease whoosh
boom(T_SCORE + 0.05, 0.6)
blip(T_SCORE + 1.25, 880, 0.15); blip(T_SCORE + 1.4, 1320, 0.15); boom(T_SCORE + 1.75, 0.9)
for i, f_ in enumerate([523.25, 659.25, 783.99, 1046.5]):
    bell(sfx, T_SCORE + 1.8 + i * 0.12, f_, 0.12, 0.9)
whoosh(T_TEASE - 0.2, 0.5, 0.25)
for i in range(5): boom(T_WANTED + 0.0, 0.0)
bell(sfx, T_END + 1.0, 783.99, 0.15); bell(sfx, T_END + 1.5, 1046.5, 0.15)

# cinematic cuts + line-up sting
for tc in (O_RUN, O_SLIP, O_SUN, O_CAB):
    whoosh(tc - 0.25, 0.45, 0.3)
boom(T_CHASE + 0.02, 0.9)
for i in range(4): blip(0.2 + i * 0.1, 620 + i * 110, 0.14)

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
fo = np.minimum(np.arange(N)[::-1] / (0.5 * SR), 1)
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
