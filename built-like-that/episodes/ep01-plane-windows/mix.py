import json, numpy as np, soundfile as sf
from render import SCENE_T, ORDER, LEAD, FPS
SR = 48000
# scene starts on exact frame boundaries
starts, t = {}, 0.0
for k in ORDER: starts[k] = t; t += round(SCENE_T[k] * FPS) / FPS
total = t
out = np.zeros(int(total * SR) + SR, np.float32)
rng = np.random.default_rng(1)
# narration
for k in ORDER:
    a, sr = sf.read(f"voice/v_{k}.wav", dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a).astype(np.float32)
    a *= 0.89 / max(1e-6, np.abs(a).max())
    i = int((starts[k] + LEAD) * SR); out[i:i + len(a)] += a
# soft pad bed: two detuned low chords
n = len(out); tt = np.arange(n) / SR
bed = np.zeros(n, np.float32)
for f, g in ((110, .5), (110.6, .5), (164.8, .35), (220, .2), (277.2, .12)):
    bed += g * np.sin(2 * np.pi * f * tt + rng.uniform(0, 6))
bed *= 0.55 + 0.45 * np.sin(2 * np.pi * tt / 9.0) ** 2
env = np.minimum(1, tt / 1.5) * np.minimum(1, (total - tt).clip(0) / 1.5)
out += 0.022 * bed * env
# soft whoosh at each scene change
for k in ORDER[1:]:
    i = int(starts[k] * SR) - int(0.15 * SR); L = int(0.45 * SR)
    w = rng.standard_normal(L).astype(np.float32)
    w = np.convolve(w, np.ones(40) / 40, "same")
    w *= np.sin(np.linspace(0, np.pi, L)) ** 2
    out[i:i + L] += 0.09 * w / np.abs(w).max()
out = out[:int(total * SR)]
out *= 0.95 / np.abs(out).max()
sf.write("mix.wav", out, SR)
print(round(total, 2), "s")
