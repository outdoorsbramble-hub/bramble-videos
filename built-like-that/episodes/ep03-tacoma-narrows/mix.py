"""Narration + pulsing bed + whooshes + thud on every KICK, a low boom on each collapse, steel creak + wind under
the twisting scenes. ep03."""
import numpy as np, soundfile as sf
from render import SCENE_T, ORDER, LEAD, FPS, P, KICKS, _kt
SR = 48000
starts, t = {}, 0.0
for k in ORDER: starts[k] = t; t += round(SCENE_T[k] * FPS) / FPS
total = t
out = np.zeros(int(total * SR) + 2 * SR, np.float32)
rng = np.random.default_rng(2)
for k in ORDER:
    a, sr = sf.read(f"voice/v_{k}.wav", dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a).astype(np.float32)
    a *= 0.89 / max(1e-6, np.abs(a).max())
    i = int((starts[k] + LEAD) * SR); out[i:i + len(a)] += a
n = len(out); tt = np.arange(n) / SR
# pulsing bed (more energy than ep01's pad): low chord + soft 120 bpm pulse
bed = np.zeros(n, np.float32)
for f, g in ((98, .5), (98.5, .5), (146.8, .35), (196, .2), (246.9, .12)):
    bed += g * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6))
pulse = np.exp(-((tt % 0.5) * 9))
bed *= 0.45 + 0.55 * pulse
env = np.minimum(1, tt / 0.5) * np.minimum(1, (total - tt).clip(0) / 1.5)
out += 0.03 * bed * env
for k in ORDER[1:]:
    i = int(starts[k] * SR) - int(0.15 * SR); L = int(0.4 * SR)
    w = np.convolve(rng.standard_normal(L).astype(np.float32), np.ones(40) / 40, "same")
    w *= np.sin(np.linspace(0, np.pi, L)) ** 2
    out[i:i + L] += 0.1 * w / np.abs(w).max()
def add(at, sig, g):
    i = int(at * SR); m = min(len(sig), len(out) - i)
    if m > 0: out[i:i + m] += g * sig[:m] / np.abs(sig).max()
def thud(strength):
    L = int(1.0 * SR); x = np.arange(L) / SR
    s = np.sin(2 * np.pi * (90 - 50 * x) * x) * np.exp(-x * 5)
    nz = np.convolve(rng.standard_normal(L), np.ones(80) / 80, "same") * np.exp(-x * 9)
    cl = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in ((523, 5), (1187, 7), (1931, 9)))
    return (s + 0.7 * nz / np.abs(nz).max() + 0.25 * strength * cl).astype(np.float32)
for k, at, st in KICKS:
    add(starts[k] + _kt(k, at), thud(st), 0.25 + 0.25 * st)
L = int(1.6 * SR); x = np.arange(L) / SR  # blast boom
boom = np.sin(2 * np.pi * (60 - 30 * x) * x) * np.exp(-x * 2.5) + 0.9 * np.convolve(rng.standard_normal(L), np.ones(150) / 150, "same") * 8 * np.exp(-x * 4)
for k, at in (("h", 1.2 + 0.94), ("s5", P("s5", 1, 0.05) + 0.94)):
    add(starts[k] + at, boom.astype(np.float32), 0.45)
# wind hiss (band-limited noise, swelling) under the storm scenes; steel creak while the deck twists
for k, g in (("h", 0.05), ("q", 0.03), ("s3", 0.06), ("s4", 0.05), ("s5", 0.05)):
    L = int(SCENE_T[k] * SR); x = np.arange(L) / SR
    nz = np.convolve(rng.standard_normal(L), np.ones(30) / 30, "same") * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * x))
    nz *= np.minimum(1, x / 0.4) * np.minimum(1, (L / SR - x) / 0.4)
    add(starts[k], nz.astype(np.float32), g)
for k, a0 in (("h", 0.0), ("s3", P("s3", 5, 0)), ("s5", 0.0)):
    L = int(2.2 * SR); x = np.arange(L) / SR
    cr = np.sin(2 * np.pi * (140 + 40 * np.sin(2 * np.pi * 0.9 * x)) * x) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * x)) * np.sin(np.pi * x / 2.2) ** 2
    add(starts[k] + a0, cr.astype(np.float32), 0.07)
out = out[:int(total * SR)]
out *= 0.95 / np.abs(out).max()
sf.write("mix.wav", out, SR)
print(round(total, 2), "s")
