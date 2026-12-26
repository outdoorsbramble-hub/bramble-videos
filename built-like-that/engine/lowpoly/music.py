"""Built Like That soundtrack generator (added 2026-12-17 after owner feedback on ep06: "a little bit quiet when nothing's happening").
Everything is synthesised here in numpy: no samples, no stock or copyrighted music, so no Content ID claims and nothing that
would count as reused content.

make_music(total, starts, order, voice, mood) -> float32 mono track at 48 kHz, already ducked under the narration:
- A chord loop per mood (4 chords, one per bar) built from layers that come in and out scene by scene:
  pad (detuned, slowly filtered), pulse bass (8ths), pluck arpeggio (16ths), soft kick + hats, and a riser into the last scene.
- Intensity follows the story: hook = tension (pad + pulse + low hit on frame 0), explanation = groove (all layers),
  callback/slogan = lift (brighter arpeggio, then a stop and hit on the slogan bar), end card = light groove that fades out.
- Sidechain ducking: the music dips about 10 dB under the voice and swells back in the gaps between lines, so quiet
  stretches never feel empty and the voice is never fighting the track.
Moods: tension (A minor, 100 bpm), wonder (D major/lydian, 96 bpm), storm (E minor, 110 bpm), bright (C major, 104 bpm).
Pick per episode with CONFIG.music = {mood: '...'} in scene.js (render.js writes it into timing.json); default: tension.
"""
import numpy as np

SR = 48000
MOODS = {   # bpm, chord roots (MIDI) + chord quality per bar
    "tension": (100, [(57, "m"), (53, "M"), (48, "M"), (55, "M")]),     # Am F C G
    "wonder":  (96,  [(50, "M"), (52, "M7"), (47, "m"), (55, "M")]),     # D E(lyd) Bm G
    "storm":   (110, [(52, "m"), (48, "M"), (55, "M"), (50, "M")]),     # Em C G D
    "bright":  (104, [(48, "M"), (55, "M"), (57, "m"), (53, "M")]),     # C G Am F
}
Q = {"m": [0, 3, 7], "M": [0, 4, 7], "M7": [0, 4, 7, 11]}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def _env(n, a, r):   # attack/release envelope in samples
    e = np.ones(n, np.float32); a = min(a, n); r = min(r, n)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e


def _lp(x, k):   # cheap low-pass (moving average)
    return np.convolve(x, np.ones(k) / k, "same") if k > 1 else x


def make_music(total, starts, order, voice, mood="tension", seed=7):
    bpm, prog = MOODS.get(mood, MOODS["tension"])
    rng = np.random.default_rng(seed)
    n = int(total * SR); t = np.arange(n) / SR
    beat = 60.0 / bpm; bar = 4 * beat
    # --- scene intensity (0..1 per layer) ---
    lay = {k: np.zeros(n, np.float32) for k in ("pad", "bass", "arp", "drums")}
    last = order[-1]; slogan = order[-2] if len(order) > 2 else last
    for i, k in enumerate(order):
        a = int(starts[k] * SR); b = int((starts[order[i + 1]] if i + 1 < len(order) else total) * SR)
        if i == 0:   lv = dict(pad=0.9, bass=0.8, arp=0.0, drums=0.0)    # hook: tension
        elif i == 1: lv = dict(pad=0.9, bass=0.9, arp=0.35, drums=0.3)   # question
        elif k == last: lv = dict(pad=0.7, bass=0.6, arp=0.7, drums=0.45)
        elif k == slogan: lv = dict(pad=1.0, bass=1.0, arp=1.0, drums=0.9)
        else:        lv = dict(pad=0.8, bass=0.9, arp=0.75 if i % 2 else 0.6, drums=0.8)
        for L in lay: lay[L][a:b] = lv[L]
    sm = int(0.6 * SR)
    for L in lay: lay[L] = _lp(np.pad(lay[L], sm, mode="edge"), sm)[sm:-sm]
    out = np.zeros(n, np.float32)
    nb = int(np.ceil(total / bar)) + 1
    for bi in range(nb):
        root, q = prog[bi % len(prog)]; t0 = bi * bar; i0 = int(t0 * SR)
        if i0 >= n: break
        L_ = min(int(bar * SR), n - i0); tt = np.arange(L_) / SR
        notes = [root + iv for iv in Q[q]]
        # pad: 3 detuned voices per note, soft harmonics, slow swell per bar
        pad = np.zeros(L_)
        for m in notes:
            f = hz(m)
            for d in (-0.12, 0.0, 0.11):
                ph = rng.uniform(0, 6.28)
                pad += np.sin(2 * np.pi * f * (1 + d / 100) * tt + ph) + 0.3 * np.sin(4 * np.pi * f * (1 + d / 100) * tt + ph)
        pad *= (0.6 + 0.4 * np.sin(np.pi * tt / bar)) * _env(L_, int(0.25 * SR), int(0.25 * SR))
        out[i0:i0 + L_] += 0.05 * pad * lay["pad"][i0:i0 + L_]
        # pulse bass: root on 8ths, accent on beats
        for s in range(8):
            a = i0 + int(s * beat / 2 * SR); l = int(beat / 2 * SR * 0.9)
            if a >= n: break
            l = min(l, n - a); x = np.arange(l) / SR; f = hz(root - 12)
            v = (np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x)) * np.exp(-x * 5) * (1.0 if s % 2 == 0 else 0.6)
            out[a:a + l] += 0.22 * v * lay["bass"][a:a + l]
        # pluck arpeggio on 16ths (up-down through the chord, an octave up)
        seq = notes + [notes[1] + 12, notes[0] + 12] + notes[::-1]
        for s in range(16):
            a = i0 + int(s * beat / 4 * SR); l = int(0.35 * SR)
            if a >= n: break
            l = min(l, n - a); x = np.arange(l) / SR; f = hz(seq[s % len(seq)] + 12)
            v = (2 * np.abs(2 * ((f * x) % 1) - 1) - 1) * np.exp(-x * 14)       # triangle pluck
            out[a:a + l] += 0.05 * v * lay["arp"][a:a + l]
        # drums: soft kick on 1 and 3 (and the "and" of 4), hats on off-beats
        for s, kind in ((0, "k"), (1, "h"), (2, "k"), (3, "h"), (3.5, "k2"), (0.5, "h2"), (1.5, "h2"), (2.5, "h2")):
            a = i0 + int(s * beat * SR)
            if a >= n: continue
            if kind.startswith("k"):
                l = min(int(0.3 * SR), n - a); x = np.arange(l) / SR
                v = np.sin(2 * np.pi * (52 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 11) * (0.6 if kind == "k2" else 1)
                out[a:a + l] += 0.28 * v * lay["drums"][a:a + l]
            else:
                l = min(int(0.06 * SR), n - a)
                if l < 64: continue   # (ep23 fix) a hat in the last few samples crashed _lp (output longer than input)
                w = rng.standard_normal(l); w = w - _lp(w, 6)
                out[a:a + l] += (0.05 if kind == "h" else 0.025) * w * np.exp(-np.arange(l) / SR * 70) * lay["drums"][a:a + l]
    # hook impact on frame 0 + riser into the slogan scene + stop-and-hit on the slogan line
    def hit(at, g):
        a = int(at * SR); l = min(int(1.6 * SR), n - a)
        if l <= 0: return
        x = np.arange(l) / SR; w = _lp(rng.standard_normal(l), 30)
        out[a:a + l] += g * (np.sin(2 * np.pi * (40 + 40 * np.exp(-x * 8)) * x) + 0.5 * w / np.abs(w).max()) * np.exp(-x * 2.5)
    hit(0.0, 0.35)
    ts = starts[slogan]; a = int(max(0, ts - 2.0) * SR); l = int(2.0 * SR)
    if l > 0 and a + l <= n:
        x = np.arange(l) / SR; w = rng.standard_normal(l); w = w - _lp(w, 20)
        out[a:a + l] += 0.05 * w * (x / 2.0) ** 2
    hit(ts, 0.22)
    # --- sidechain ducking under the narration ---
    v = np.abs(voice[:n]) if len(voice) >= n else np.pad(np.abs(voice), (0, n - len(voice)))
    env = _lp(v, int(0.05 * SR)); env = env / (env.max() + 1e-9)
    att, rel = 1 - np.exp(-1 / (0.03 * SR)), 1 - np.exp(-1 / (0.35 * SR))
    g = np.empty(n, np.float32); s = 0.0
    for i in range(0, n, 48):   # 1 ms steps
        e = env[i]; k = att if e > s else rel; s += min(1.0, k * 48) * (e - s); g[i:i + 48] = s
    duck = 1.0 - 0.68 * np.clip(g * 3.0, 0, 1)          # about -10 dB while speaking
    fade = np.minimum(1, t / 0.05) * np.minimum(1, (total - t).clip(0) / 2.0)
    return (out * duck * fade).astype(np.float32)
