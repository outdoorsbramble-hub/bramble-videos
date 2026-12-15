"""Narration + soft pad + whooshes + event SFX (ep02: boom at the blast, clang as the square lid drops)."""
import json, numpy as np, soundfile as sf
from render import SCENE_T, ORDER, LEAD, FPS, P
SR = 48000
starts, t = {}, 0.0
for k in ORDER: starts[k] = t; t += round(SCENE_T[k] * FPS) / FPS
total = t
out = np.zeros(int(total * SR) + SR, np.float32)
rng = np.random.default_rng(2)
for k in ORDER:
    a, sr = sf.read(f"voice/v_{k}.wav", dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a).astype(np.float32)
    a *= 0.89 / max(1e-6, np.abs(a).max())
    i = int((starts[k] + LEAD) * SR); out[i:i + len(a)] += a
n = len(out); tt = np.arange(n) / SR
bed = np.zeros(n, np.float32)
for f, g in ((98, .5), (98.5, .5), (146.8, .35), (196, .2), (246.9, .12)):
    bed += g * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6))
bed *= 0.55 + 0.45 * np.sin(2 * np.pi * tt / 8.0) ** 2
env = np.minimum(1, tt / 1.5) * np.minimum(1, (total - tt).clip(0) / 1.5)
out += 0.022 * bed * env
for k in ORDER[1:]:
    i = int(starts[k] * SR) - int(0.15 * SR); L = int(0.45 * SR)
    w = np.convolve(rng.standard_normal(L).astype(np.float32), np.ones(40) / 40, "same")
    w *= np.sin(np.linspace(0, np.pi, L)) ** 2
    out[i:i + L] += 0.09 * w / np.abs(w).max()
def add(at, sig, g):
    i = int(at * SR); out[i:i + len(sig)] += g * sig[:max(0, len(out) - i)] / np.abs(sig).max()
# boom: low sine drop + filtered noise
L = int(1.4 * SR); x = np.arange(L) / SR
boom = np.sin(2 * np.pi * (70 - 35 * x) * x) * np.exp(-x * 3.2)
nz = np.convolve(rng.standard_normal(L), np.ones(120) / 120, "same") * np.exp(-x * 5)
add(starts["h"] + P("h", 1, 0.42), (boom + 0.8 * nz / np.abs(nz).max()).astype(np.float32), 0.38)
# metallic clang far down the shaft when the square lid falls
L = int(1.2 * SR); x = np.arange(L) / SR
clang = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in ((523, 4), (1187, 6), (1931, 8), (2733, 10)))
add(starts["s1"] + P("s1", 5, 0.95), clang.astype(np.float32), 0.16)
# soft tick on each PASS/FAIL stamp
for k, ph in (("s1", 5), ("s2", 6)):
    L = int(0.12 * SR); x = np.arange(L) / SR
    add(starts[k] + P(k, ph, 0.9 if k == "s2" else 1.0) + 0.1, (np.sin(2 * np.pi * 180 * x) * np.exp(-x * 40)).astype(np.float32), 0.25)
out = out[:int(total * SR)]
out *= 0.95 / np.abs(out).max()
sf.write("mix.wav", out, SR)
print(round(total, 2), "s")
