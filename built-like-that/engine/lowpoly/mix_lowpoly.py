"""Generic mixer for low-poly episodes (added ep04). Run from the episode folder after render.js:
    python3 ../../engine/lowpoly/mix_lowpoly.py            -> mix.wav
Reads timing.json (written by render.js: frame-rounded scene lengths, LEAD, and SFX cues from CONFIG.sfx) and
voice/v_<key>.wav. Before ep04 every episode copied a mix.py that imported timings from the old 2D render.py.
SFX kinds: thud, crash, horn, screech, clack, creak, fizz, clank, wind, rumble, rain, whoosh, squeal, grind, roll, spray, road, hum, zap, crack, splash, squelch, gravel, slam, glass, cabin, torrent, snap, crowd, aeolian, pop, hiss (ep20), boom, rush (ep21), ping, thunder (ep22), whoomph (ep23), ice, click (ep24), snip, clink (ep25), rip (ep26), dent (ep27) (all synthesised, no samples, no copyright).
(ep05) wind = 2.6 s gust swell of band-limited noise; rumble = 3.5 s low collapse roar with crackle.
(ep06) rain = 6 s bed of hiss with random drop ticks on glass; whoosh = 0.9 s rising swish for fast camera moves.
(ep09) hum = 4 s overhead-line mains buzz with corona crackle; zap = 1.6 s electric arc / flashover (crack, stuttering buzz, crackle).
(ep10) crack = 1.2 s brittle concrete snap + grit; splash = 2.2 s slab plunging into water (thump, white water, droplets).
Music: engine/lowpoly/music.py (mood from CONFIG.music, default tension), ducked under the voice; whoosh on every cut."""
import json, numpy as np, soundfile as sf
SR = 48000
J = json.load(open("timing.json")); ORDER, LEAD, T = J["order"], J["lead"], J["T"]
starts, t = {}, 0.0
for k in ORDER: starts[k] = t; t += T[k]
total = t
out = np.zeros(int(total * SR) + 2 * SR, np.float32)
rng = np.random.default_rng(4)
for k in ORDER:
    a, sr = sf.read(f"voice/v_{k}.wav", dtype="float32")
    if a.ndim > 1: a = a.mean(1)
    a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a).astype(np.float32)
    a *= 0.89 / max(1e-6, np.abs(a).max())
    i = int((starts[k] + LEAD) * SR); out[i:i + len(a)] += a
n = len(out); tt = np.arange(n) / SR
# (2026-12-17) soundtrack: synthesised music bed that follows the scenes and ducks under the voice (engine/lowpoly/music.py).
# Replaces the old 0.028-gain drone, which the owner found too quiet in the gaps ("a little bit quiet when nothing's happening").
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from music import make_music
mood = (J.get("music") or {}).get("mood", "tension")
out[:int(total * SR)] += 0.55 * make_music(total, starts, ORDER, out.copy(), mood)
for k in ORDER[1:]:
    i = int(starts[k] * SR) - int(0.15 * SR); L = int(0.4 * SR)
    w = np.convolve(rng.standard_normal(L).astype(np.float32), np.ones(40) / 40, "same") * np.sin(np.linspace(0, np.pi, L)) ** 2
    out[i:i + L] += 0.1 * w / np.abs(w).max()

def noise(L, k=40): return np.convolve(rng.standard_normal(L), np.ones(k) / k, "same")
def synth(kind):
    if kind in ("thud", "crash"):
        L = int((1.4 if kind == "crash" else 1.0) * SR); x = np.arange(L) / SR
        s = np.sin(2 * np.pi * (90 - 50 * x) * x) * np.exp(-x * 5)
        nz = noise(L, 80 if kind == "thud" else 12) * np.exp(-x * (9 if kind == "thud" else 4))
        cl = sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in ((523, 5), (1187, 7), (1931, 9), (2711, 11)))
        return s + 0.8 * nz / np.abs(nz).max() + (0.5 if kind == "crash" else 0.2) * cl / 4
    if kind == "horn":   # two-tone horn, 1.1 s
        L = int(1.1 * SR); x = np.arange(L) / SR
        h = sum(np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + np.sin(2 * np.pi * f * x) for f in (311, 370))
        return np.convolve(h, np.ones(12) / 12, "same") * np.minimum(1, x / 0.05) * np.minimum(1, (1.1 - x) / 0.15)
    if kind == "screech":   # brakes: band-limited squeal, 1.8 s
        L = int(1.8 * SR); x = np.arange(L) / SR
        sq = np.sin(2 * np.pi * (2400 + 300 * np.sin(2 * np.pi * 7 * x)) * x) * 0.5 + noise(L, 6) * 2
        return sq * np.minimum(1, x / 0.1) * np.exp(-x * 0.8)
    if kind == "clack":   # wheel over a rail joint
        L = int(0.18 * SR); x = np.arange(L) / SR
        return (np.sin(2 * np.pi * 180 * x) + 0.6 * np.sin(2 * np.pi * 760 * x) + 0.4 * noise(L, 4) * 3) * np.exp(-x * 40)
    if kind == "creak":   # steel under compression
        L = int(1.6 * SR); x = np.arange(L) / SR
        return np.sin(2 * np.pi * (120 + 60 * x + 25 * np.sin(2 * np.pi * 1.3 * x)) * x) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * x)) * np.sin(np.pi * x / 1.6) ** 2
    if kind == "fizz":   # weld sparks
        L = int(1.5 * SR); x = np.arange(L) / SR
        return noise(L, 3) * (0.6 + 0.4 * (rng.random(L) > 0.97)) * np.sin(np.pi * x / 1.5)
    if kind == "clank":   # clamp going on
        L = int(0.4 * SR); x = np.arange(L) / SR
        return sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in ((880, 14), (1990, 18), (3150, 22))) + 0.3 * noise(L, 3) * np.exp(-x * 30)
    if kind == "wind":   # (ep05) a gust: low-passed noise swelling and dying, with a whistle on top
        L = int(2.6 * SR); x = np.arange(L) / SR
        env = np.sin(np.pi * x / 2.6) ** 1.5
        return (noise(L, 60) * 3 + 0.15 * np.sin(2 * np.pi * (620 + 90 * np.sin(2 * np.pi * 0.7 * x)) * x)) * env
    if kind == "rumble":   # (ep05) a structure coming down: deep roar + crackle of breaking concrete
        L = int(3.5 * SR); x = np.arange(L) / SR
        roar = noise(L, 300) * 6 + np.sin(2 * np.pi * (48 - 8 * x) * x) * 0.6
        crk = noise(L, 3) * (rng.random(L) > 0.985) * 3
        return (roar + crk) * np.minimum(1, x / 0.08) * np.exp(-x * 0.7)
    if kind == "rain":   # (ep06) rain on glass: soft hiss (high-passed noise) + random drop ticks, fades in/out over 6 s
        L = int(6.0 * SR); x = np.arange(L) / SR
        w = rng.standard_normal(L); hiss = w - np.convolve(w, np.ones(8) / 8, "same")
        ticks = np.convolve((rng.random(L) > 0.9993) * rng.standard_normal(L), np.exp(-np.arange(200) / 25), "same")
        return (0.5 * hiss + 2.5 * ticks) * np.minimum(1, x / 0.6) * np.minimum(1, (6.0 - x) / 1.0)
    if kind == "whoosh":   # (ep06) fast camera move: band-passed noise sweeping up then fading
        L = int(0.9 * SR); x = np.arange(L) / SR
        n1 = noise(L, 6) - noise(L, 60)
        return n1 * np.sin(np.pi * x / 0.9) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * x))
    if kind == "squeal":   # (ep07) wheel-flange squeal on a tight bend: stick-slip tones that wander and stutter, 2.6 s
        L = int(2.6 * SR); x = np.arange(L) / SR
        f0 = 3100 + 180 * np.sin(2 * np.pi * 0.9 * x) + 60 * np.sin(2 * np.pi * 13 * x)
        ph = 2 * np.pi * np.cumsum(f0) / SR
        tone = np.sin(ph) + 0.45 * np.sin(2 * ph + 0.3) + 0.2 * np.sin(3.02 * ph)
        stut = 0.65 + 0.35 * np.sign(np.sin(2 * np.pi * 23 * x + 2 * np.sin(2 * np.pi * 1.7 * x)))
        return tone * np.convolve(stut, np.ones(200) / 200, "same") * np.minimum(1, x / 0.06) * np.minimum(1, (2.6 - x) / 0.5)
    if kind == "grind":   # (ep07) steel grinding on steel: harsh band noise with crackle, 2.4 s
        L = int(2.4 * SR); x = np.arange(L) / SR
        hiss = noise(L, 3) - noise(L, 18)
        crk = (rng.random(L) > 0.992) * rng.standard_normal(L) * 4
        return (hiss * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * x)) + np.convolve(crk, np.exp(-np.arange(120) / 20), "same")) * np.minimum(1, x / 0.05) * np.minimum(1, (2.4 - x) / 0.4)
    if kind == "roll":   # (ep07) a metro rolling through a tunnel: low rumble + steady wheel beats, 4 s
        L = int(4.0 * SR); x = np.arange(L) / SR
        rum = noise(L, 400) * 8 + 0.4 * np.sin(2 * np.pi * 52 * x)
        beats = np.zeros(L); bt = 0.11
        while bt < 4.0: beats[int(bt * SR):int(bt * SR) + 1] = 1; bt += 0.55 if int(bt / 0.55) % 2 else 0.18
        thump = np.convolve(beats, np.sin(2 * np.pi * 95 * np.arange(int(0.08 * SR)) / SR) * np.exp(-np.arange(int(0.08 * SR)) / SR * 40), "same")
        return (rum + 0.8 * thump) * np.minimum(1, x / 0.3) * np.minimum(1, (4.0 - x) / 0.8)
    if kind == "spray":   # (ep08) tyres through standing water: wet hiss with a swelling sheet of spray + droplet patter, 2.5 s
        L = int(2.5 * SR); x = np.arange(L) / SR
        sheet = (noise(L, 2) - noise(L, 10)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * x) ** 2)
        pat = np.convolve((rng.random(L) > 0.996) * rng.standard_normal(L), np.exp(-np.arange(160) / 18), "same")
        return (sheet + 1.6 * pat) * np.minimum(1, x / 0.08) * np.minimum(1, (2.5 - x) / 0.7)
    if kind == "road":   # (ep08) car on a wet road: low tyre roar + engine drone, 4 s bed
        L = int(4.0 * SR); x = np.arange(L) / SR
        roar = noise(L, 60) * 3 + 0.25 * (noise(L, 4) - noise(L, 20))
        drone = 0.3 * np.sin(2 * np.pi * (78 + 3 * np.sin(2 * np.pi * 0.4 * x)) * x)
        return (roar + drone) * np.minimum(1, x / 0.3) * np.minimum(1, (4.0 - x) / 0.8)
    if kind == "hum":   # (ep09) overhead-line hum: 100 Hz mains buzz + harmonics with a slow corona crackle, 4 s bed
        L = int(4.0 * SR); x = np.arange(L) / SR
        buzz = sum(a * np.sin(2 * np.pi * f * x) for f, a in ((100, 1.0), (200, 0.5), (300, 0.3), (500, 0.15)))
        crk = np.convolve((rng.random(L) > 0.9985) * rng.standard_normal(L), np.exp(-np.arange(90) / 12), "same")
        return (0.5 * buzz + 1.2 * crk) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.6 * x)) * np.minimum(1, x / 0.4) * np.minimum(1, (4.0 - x) / 0.8)
    if kind == "zap":   # (ep09) electric arc / flashover: sharp crack, buzzing arc that stutters, then crackle tail, 1.6 s
        L = int(1.6 * SR); x = np.arange(L) / SR
        crack = noise(L, 2) * np.exp(-x * 30) * 3
        arc = np.sign(np.sin(2 * np.pi * 100 * x)) * (0.5 + 0.5 * (rng.random(L) > 0.4)) * np.exp(-x * 2.5) * (x < 0.9)
        tail = noise(L, 3) * (rng.random(L) > 0.99) * 2 * np.exp(-x * 2)
        return crack + 0.6 * np.convolve(arc, np.ones(6) / 6, "same") + tail
    if kind == "crack":   # (ep10) concrete snapping: a dry brittle crack (very short broadband burst), a second split, then grit trickling, 1.2 s
        L = int(1.2 * SR); x = np.arange(L) / SR
        c1 = (noise(L, 1) - noise(L, 6)) * np.exp(-x * 60) * 3
        c2 = np.roll((noise(L, 1) - noise(L, 8)) * np.exp(-x * 45) * 1.8, int(0.07 * SR))
        low = np.sin(2 * np.pi * (140 - 60 * x) * x) * np.exp(-x * 14) * 0.8
        grit = np.convolve((rng.random(L) > 0.993) * rng.standard_normal(L), np.exp(-np.arange(40) / 6), "same") * np.exp(-x * 3) * 1.5
        return c1 + c2 + low + grit
    if kind == "splash":   # (ep10) a slab dropping into a stream: low plunge thump, a burst of white water, falling droplets, 2.2 s
        L = int(2.2 * SR); x = np.arange(L) / SR
        plunge = np.sin(2 * np.pi * (75 - 25 * x) * x) * np.exp(-x * 7)
        burst = (noise(L, 2) - noise(L, 14)) * np.exp(-x * 5) * 1.6
        drops = np.convolve((rng.random(L) > 0.995) * rng.standard_normal(L), np.exp(-np.arange(120) / 14) * np.sin(np.arange(120) * 0.35), "same") * np.exp(-x * 1.4) * 2.2
        return (plunge + burst + drops) * np.minimum(1, x / 0.01)
    if kind == "squelch":   # (ep11) wet mud pumped out under a sleeper: low suction gulp with a falling pitch, a wet slap, then sticky drips, 1.0 s
        L = int(1.0 * SR); x = np.arange(L) / SR
        gulp = np.sin(2 * np.pi * (110 - 70 * x) * x + 3 * np.sin(2 * np.pi * 9 * x)) * np.exp(-x * 9) * np.minimum(1, x / 0.02)
        slap = np.roll((noise(L, 3) - noise(L, 20)) * np.exp(-x * 30) * 1.4, int(0.06 * SR))
        drips = np.convolve((rng.random(L) > 0.997) * rng.standard_normal(L), np.exp(-np.arange(200) / 30) * np.sin(np.arange(200) * 0.12), "same") * np.exp(-x * 3) * 1.6
        return gulp + slap + drips
    if kind == "gravel":   # (ep11) stones shifting / crunching (ballast poured, shoved or tamped): dense clicky grains over a low crunch, 1.4 s
        L = int(1.4 * SR); x = np.arange(L) / SR; env = np.sin(np.pi * np.minimum(1, x / 1.4)) ** 0.7
        clicks = np.convolve((rng.random(L) > 0.985) * rng.standard_normal(L), np.exp(-np.arange(30) / 4), "same") * 1.4
        crunch = (noise(L, 4) - noise(L, 40)) * 0.9
        return (clicks + crunch) * env
    if kind == "slam":   # (2026-12-22) logo stamp slammed down: deep body thump + sharp rubber-stamp slap + short room tail, 0.9 s
        L = int(0.9 * SR); x = np.arange(L) / SR
        thump = np.sin(2 * np.pi * (70 - 30 * x) * x) * np.exp(-x * 11) * 1.3
        slap = (noise(L, 1) - noise(L, 5)) * np.exp(-x * 70) * 2.2
        tail = (noise(L, 6) - noise(L, 60)) * np.exp(-x * 9) * 0.35
        return thump + slap + tail
    if kind == "glass":   # (ep12) a window pane cracking: sharp high snap, a ringing glassy ping, then fine crackle as the crack runs, 1.3 s
        L = int(1.3 * SR); x = np.arange(L) / SR
        snap = (noise(L, 1) - noise(L, 3)) * np.exp(-x * 90) * 3
        ping = (np.sin(2 * np.pi * 3100 * x) + 0.6 * np.sin(2 * np.pi * 4730 * x) + 0.4 * np.sin(2 * np.pi * 6210 * x)) * np.exp(-x * 9) * 0.5
        run = np.convolve((rng.random(L) > 0.99) * rng.standard_normal(L), np.exp(-np.arange(20) / 3), "same") * np.exp(-x * 4) * (x < 0.8) * 1.4
        return snap + ping + run
    if kind == "cabin":   # (ep12) airliner cabin at cruise: steady low engine/air roar with a faint fan whine, 4 s bed (soft in, soft out)
        L = int(4.0 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.4) * np.minimum(1, (4.0 - x) / 0.6)
        roar = noise(L, 60) * 1.2 + noise(L, 200) * 1.5
        whine = 0.04 * np.sin(2 * np.pi * 410 * x + 0.5 * np.sin(2 * np.pi * 0.3 * x))
        return (roar / np.abs(roar).max() + whine) * env
    if kind == "torrent":   # (ep13) a dam breach / flood: a deep surging roar with a white-water hiss on top and rolling boulder knocks, 4 s (sharp in, long tail)
        L = int(4.0 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.08) * np.exp(-np.maximum(0, x - 1.2) * 0.7)
        roar = noise(L, 120) * 2.0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * x + 2 * np.sin(2 * np.pi * 0.4 * x)))
        hiss = (noise(L, 2) - noise(L, 10)) * 0.9
        knocks = np.convolve((rng.random(L) > 0.9993) * rng.standard_normal(L), np.exp(-np.arange(600) / 90) * np.sin(np.arange(600) * 0.05), "same") * 2.5
        return (roar / np.abs(roar).max() + hiss / np.abs(hiss).max() * 0.5 + knocks) * env
    if kind == "snap":   # (ep14) a steel hoist rope parting: sharp crack, a twangy metallic ring that falls in pitch, then a whip-swish, 1.1 s
        L = int(1.1 * SR); x = np.arange(L) / SR
        crack = (noise(L, 1) - noise(L, 4)) * np.exp(-x * 80) * 3
        twang = (np.sin(2 * np.pi * (520 - 260 * x) * x) + 0.5 * np.sin(2 * np.pi * (1370 - 500 * x) * x)) * np.exp(-x * 6) * 0.7
        whip = (noise(L, 3) - noise(L, 25)) * np.exp(-((x - 0.18) / 0.09) ** 2) * 1.2
        return crack + twang + whip
    if kind == "crowd":   # (ep14) a crowd gasping then cheering: many detuned voice-band murmurs swelling, with claps, 2.6 s
        L = int(2.6 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.35) * np.minimum(1, (2.6 - x) / 0.9)
        mur = sum(np.sin(2 * np.pi * (180 + 37 * j) * x + 3 * np.sin(2 * np.pi * (2.1 + 0.4 * j) * x)) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.7 + 0.13 * j) * x + j)) for j in range(9)) / 9
        breath = (noise(L, 6) - noise(L, 40)) * 0.6
        claps = np.convolve((rng.random(L) > 0.9985) * rng.standard_normal(L), np.exp(-np.arange(240) / 30), "same") * 1.6 * (x > 0.6)
        return (mur * 0.6 + breath + claps) * env
    if kind == "aeolian":   # (ep15) vortex-shedding hum round a swaying steel chimney: a low droning tone whose loudness pulses with each swirl, wind hiss underneath, 4 s bed
        L = int(4.0 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.5) * np.minimum(1, (4.0 - x) / 0.8)
        puls = 0.55 + 0.45 * np.sin(2 * np.pi * 1.25 * x) ** 2
        tone = (np.sin(2 * np.pi * 62 * x + 0.3 * np.sin(2 * np.pi * 1.25 * x)) + 0.5 * np.sin(2 * np.pi * 124 * x) + 0.25 * np.sin(2 * np.pi * 187 * x + 1)) * puls
        hiss = (noise(L, 8) - noise(L, 60)) * 1.4 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.35 * x))
        return (tone / np.abs(tone).max() * 0.8 + hiss / np.abs(hiss).max() * 0.5) * env
    if kind == "gush":   # (ep16) thick oil pouring out of a torn hull: a low glugging pour (burbles at a wandering rate) over a dark liquid rush, 3 s
        L = int(3.0 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.15) * np.minimum(1, (3.0 - x) / 0.9)
        rate = 5 + 2 * np.sin(2 * np.pi * 0.7 * x); ph = 2 * np.pi * np.cumsum(rate) / SR
        glug = np.sin(2 * np.pi * (70 + 25 * np.sin(ph)) * x) * (0.5 + 0.5 * np.sin(ph)) ** 3
        rush = noise(L, 18) - noise(L, 120) * 0.6
        return (glug / np.abs(glug).max() * 0.9 + rush / np.abs(rush).max() * 0.55) * env
    if kind == "crunch":   # (ep18) a car body crumpling into a barrier: a heavy low impact, then a fast run of tearing metal crinkles and
        # pops (sheet steel folding), a short metallic ring and tinkling bits, 1.6 s
        L = int(1.6 * SR); x = np.arange(L) / SR
        hit = np.sin(2 * np.pi * (55 + 40 * np.exp(-x * 20)) * x) * np.exp(-x * 7)
        crink = np.zeros(L)
        for j in range(70):
            t0 = 0.01 + 0.55 * (j / 70) ** 1.3 + 0.01 * rng.random(); i0 = int(t0 * SR); m = int((0.004 + 0.012 * rng.random()) * SR)
            if i0 + m < L: crink[i0:i0 + m] += rng.standard_normal(m) * np.hanning(m) * (1.0 - 0.6 * j / 70)
        ring = np.sin(2 * np.pi * 820 * x) * np.sin(2 * np.pi * 1310 * x) * np.exp(-x * 5) * 0.25
        tink = np.zeros(L)
        for j in range(12):
            i0 = int((0.35 + 1.0 * rng.random()) * SR); m = int(0.03 * SR)
            if i0 + m < L: tink[i0:i0 + m] += np.sin(2 * np.pi * (2500 + 2500 * rng.random()) * np.arange(m) / SR) * np.exp(-np.arange(m) / SR * 120) * 0.3
        return hit / np.abs(hit).max() + 0.9 * crink / max(1e-6, np.abs(crink).max()) + ring + tink
    if kind == "beep":   # (ep18) test-hall warning beeps: three short 1 kHz pips, 0.9 s
        L = int(0.9 * SR); x = np.arange(L) / SR; s = np.zeros(L)
        for j in range(3):
            a, b = int(j * 0.3 * SR), int((j * 0.3 + 0.12) * SR); s[a:b] = np.sin(2 * np.pi * 1000 * x[a:b]) * np.hanning(b - a) ** 0.3
        return s
    if kind == "bump":   # (ep19) airliner turbulence jolt: a deep body thump with a rattle of trays/bins and a short air-roar swell, 1.2 s
        L = int(1.2 * SR); x = np.arange(L) / SR
        thump = np.sin(2 * np.pi * (48 + 30 * np.exp(-x * 15)) * x) * np.exp(-x * 6)
        rat = np.zeros(L)
        for j in range(40):
            i0 = int((0.02 + 0.45 * rng.random()) * SR); m = int((0.003 + 0.008 * rng.random()) * SR)
            if i0 + m < L: rat[i0:i0 + m] += np.sin(2 * np.pi * (900 + 1600 * rng.random()) * np.arange(m) / SR) * np.hanning(m) * (1 - x[i0])
        roar = noise(L, 60) * np.exp(-((x - 0.25) / 0.25) ** 2)
        return thump / np.abs(thump).max() + 0.45 * rat / max(1e-6, np.abs(rat).max()) + 0.5 * roar / np.abs(roar).max()
    if kind == "pop":   # (ep20) a plastic bottle base snapping outward: hollow low thunk + a bright plastic click + short rattle, 0.6 s
        L = int(0.6 * SR); x = np.arange(L) / SR
        thunk = np.sin(2 * np.pi * (140 + 160 * np.exp(-x * 40)) * x) * np.exp(-x * 14)
        click = noise(L, 2) * np.exp(-x * 90)
        ring = (np.sin(2 * np.pi * 1450 * x) + 0.6 * np.sin(2 * np.pi * 2380 * x)) * np.exp(-x * 30) * 0.3
        return thunk / np.abs(thunk).max() + 0.7 * click / np.abs(click).max() + ring
    if kind == "hiss":   # (ep20) carbonation: soft high hiss with tiny bubble ticks, 1.6 s
        L = int(1.6 * SR); x = np.arange(L) / SR
        h = noise(L, 2) - noise(L, 9); tk = np.zeros(L)
        for j in range(120):
            i0 = int(1.55 * rng.random() * SR); m = int(0.004 * SR)
            if i0 + m < L: tk[i0:i0 + m] += np.sin(2 * np.pi * (3000 + 3000 * rng.random()) * np.arange(m) / SR) * np.hanning(m)
        return (0.6 * h / np.abs(h).max() + 0.5 * tk / max(1e-6, np.abs(tk).max())) * np.sin(np.pi * x / 1.6) ** 1.2
    if kind == "boom":   # (ep21) tunnel boom: a sharp pressure crack with a deep low-frequency thump (~25-40 Hz), a window/door rattle and a valley echo, 2.2 s
        L = int(2.2 * SR); x = np.arange(L) / SR
        crack = (noise(L, 1) - noise(L, 6)) * np.exp(-x * 60) * 2.5
        thump = np.sin(2 * np.pi * (48 - 20 * np.minimum(x, 0.8)) * x) * np.exp(-x * 3.2) * 1.6
        body = noise(L, 300) * np.exp(-x * 4) * 3.0
        rattle = (noise(L, 3) - noise(L, 12)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 23 * x))) * np.exp(-((x - 0.35) / 0.25) ** 2) * 0.7
        echo = np.zeros(L); d = int(0.55 * SR); echo[d:] = (crack[:L - d] * 0.3 + thump[:L - d] * 0.35)
        return crack + thump + body / max(1e-6, np.abs(body).max()) * 0.8 + rattle + echo
    if kind == "rush":   # (ep21) a high-speed train passing close: rising roar to a peak with a pressure 'whump' as the nose goes by, then a falling hiss, 2.4 s
        L = int(2.4 * SR); x = np.arange(L) / SR
        env = np.exp(-((x - 0.8) / 0.45) ** 2) + 0.5 * np.exp(-np.maximum(0, x - 0.8) * 1.8) * (x > 0.8)
        roar = (noise(L, 25) * 1.5 + (noise(L, 2) - noise(L, 8)) * 0.6) * env
        whump = np.sin(2 * np.pi * 55 * x) * np.exp(-((x - 0.78) / 0.06) ** 2) * 0.8
        hum = 0.15 * np.sin(2 * np.pi * (330 - 90 * np.tanh((x - 0.8) * 6)) * x) * env
        return roar / max(1e-6, np.abs(roar).max()) + whump + hum
    if kind == "ping":   # (ep22) a steel bolt shearing: hard click, a high bright metallic ring that wobbles, a tiny tumbling rattle, 0.9 s
        L = int(0.9 * SR); x = np.arange(L) / SR
        click = (noise(L, 1) - noise(L, 5)) * np.exp(-x * 120) * 3
        ring = sum(a * np.sin(2 * np.pi * f * x * (1 + 0.004 * np.sin(2 * np.pi * 9 * x))) * np.exp(-x * d) for f, a, d in ((2150, 1, 5), (3530, 0.6, 7), (5170, 0.35, 9)))
        rat = np.convolve((rng.random(L) > 0.9975) * rng.standard_normal(L), np.exp(-np.arange(60) / 8), "same") * (x > 0.25) * np.exp(-(x - 0.25) * 5)
        return click + 0.8 * ring + 0.8 * rat
    if kind == "thunder":   # (ep22) close thunder: sharp crack, then a long low rolling rumble that swells and fades, 3.2 s
        L = int(3.2 * SR); x = np.arange(L) / SR
        crack = (noise(L, 1) - noise(L, 6)) * np.exp(-x * 25) * 2
        roll = noise(L, 300) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * x + 1)) * np.minimum(1, x / 0.25) * np.exp(-x * 0.9)
        return crack / max(1e-6, np.abs(crack).max()) * 0.7 + roll / max(1e-6, np.abs(roll).max())
    if kind == "ice":   # (ep24) ice cracking under strain: a sharp high snap, a glassy ringing 'tink' sweep, then fine crystalline crackle, 1.3 s
        L = int(1.3 * SR); x = np.arange(L) / SR
        snap = (noise(L, 1) - noise(L, 3)) * np.exp(-x * 80) * 3
        tink = sum(np.sin(2 * np.pi * f * x * (1 - 0.08 * x)) * np.exp(-x * (9 + j * 3)) for j, f in enumerate((2900, 4100, 5600))) * 0.35
        crk = np.convolve((rng.random(L) > 0.985) * rng.standard_normal(L), np.exp(-np.arange(24) / 3), "same") * np.exp(-x * 2.5) * 1.2
        return snap + tink + crk
    if kind == "click":   # (ep24) a lock opening: two quick metallic clicks and a springy shackle 'thunk', 0.7 s
        L = int(0.7 * SR); x = np.arange(L) / SR
        def clk(t0, f, g):
            y = np.clip(x - t0, 0, None); on = (x >= t0)
            return on * g * ((noise(L, 1) - noise(L, 4)) * np.exp(-y * 120) * 2 + np.sin(2 * np.pi * f * y) * np.exp(-y * 40))
        thunk = (x >= 0.09) * np.sin(2 * np.pi * 180 * np.clip(x - 0.09, 0, None)) * np.exp(-np.clip(x - 0.09, 0, None) * 18) * 0.7
        return clk(0.0, 3200, 1.0) + clk(0.05, 2400, 0.8) + thunk
    if kind == "whoomph":   # (ep23) dust deflagration / fireball: fast-swelling roar (not a sharp crack), a deep chest thump, then a crackling burn-off and a low tail, 2.4 s
        L = int(2.4 * SR); x = np.arange(L) / SR
        env = np.minimum(1, x / 0.07) * np.exp(-np.maximum(0, x - 0.07) * 2.2)
        roar = (noise(L, 18) * 1.4 + noise(L, 120) * 2.2) * env
        thump = np.sin(2 * np.pi * (62 - 30 * np.minimum(x, 0.6)) * x) * np.exp(-x * 4) * 1.4
        crackle = np.convolve((rng.random(L) > 0.996) * rng.standard_normal(L), np.exp(-np.arange(90) / 12), "same") * np.exp(-x * 1.5) * (x > 0.12)
        return roar / max(1e-6, np.abs(roar).max()) + thump + 0.9 * crackle
    if kind == "snip":   # (ep25) metal shears cutting through a coin: a short scraping 'shk' of blade on blade, a hard metallic bite and a tiny ring, 0.45 s
        L = int(0.45 * SR); x = np.arange(L) / SR
        scrape = (noise(L, 2) - noise(L, 9)) * np.minimum(1, x / 0.02) * np.exp(-x * 30) * (1 + 0.6 * np.sin(2 * np.pi * 90 * x))
        bite = (x >= 0.045) * (noise(L, 1) - noise(L, 3)) * np.exp(-np.clip(x - 0.045, 0, None) * 90) * 2.2
        ring = (x >= 0.045) * sum(np.sin(2 * np.pi * f * np.clip(x - 0.045, 0, None)) * np.exp(-np.clip(x - 0.045, 0, None) * d) for f, d in ((3700, 22), (5300, 30))) * 0.3
        return scrape / max(1e-6, np.abs(scrape).max()) * 0.8 + bite + ring
    if kind == "clink":   # (ep25) silver coins dropping on a pile: several bright inharmonic metallic tings with tiny rattles, 0.9 s
        L = int(0.9 * SR); x = np.arange(L) / SR; y = np.zeros(L)
        for j, (t0, f) in enumerate(((0.0, 4200), (0.07, 5100), (0.16, 3600), (0.27, 4700), (0.4, 5600))):
            u = np.clip(x - t0, 0, None); on = x >= t0
            y += on * (0.9 ** j) * (sum(np.sin(2 * np.pi * f * r * u) * np.exp(-u * (14 + 6 * i)) for i, r in enumerate((1, 1.51, 2.27))) * 0.5 + (noise(L, 1) - noise(L, 4)) * np.exp(-u * 160))
        return y
    if kind == "rip":   # (ep26) heavy cloth tearing: a fast run of fibre snaps (dense crackle) under a rising, rough band of noise that cuts off, then a soft flap, 0.8 s
        L = int(0.8 * SR); x = np.arange(L) / SR; env = np.minimum(1, x / 0.03) * (x < 0.5) * (1 + 0.8 * x) + (x >= 0.5) * np.exp(-(x - 0.5) * 30) * 1.4
        rough = (noise(L, 3) - noise(L, 12)) * (1 + 0.7 * np.sign(np.sin(2 * np.pi * (60 + 140 * x) * x))) * env
        snaps = np.convolve((rng.random(L) > (0.985 - 0.01 * np.minimum(1, x / 0.4))) * rng.standard_normal(L), np.exp(-np.arange(40) / 5), "same") * env
        flap = (x >= 0.52) * np.sin(2 * np.pi * 110 * np.clip(x - 0.52, 0, None)) * np.exp(-np.clip(x - 0.52, 0, None) * 25) * 0.6
        return rough / max(1e-6, np.abs(rough).max()) * 0.8 + snaps / max(1e-6, np.abs(snaps).max()) * 0.9 + flap
    if kind == "dent":   # (ep27) a thin steel can wall caving in ("oil-canning"): a hollow metallic BONK with a falling pitch, a short crinkle of buckling tin, a dull body thud, 0.6 s
        L = int(0.6 * SR); x = np.arange(L) / SR
        f = 420 * np.exp(-x * 3) + 180; ph = 2 * np.pi * np.cumsum(f) / SR
        bonk = (np.sin(ph) + 0.5 * np.sin(2.76 * ph) + 0.3 * np.sin(5.4 * ph)) * np.exp(-x * 11)
        crin = np.convolve((rng.random(L) > 0.992) * rng.standard_normal(L), np.exp(-np.arange(30) / 4), "same") * np.exp(-x * 18) * (x < 0.2)
        body = np.sin(2 * np.pi * 75 * x) * np.exp(-x * 20)
        return bonk / max(1e-6, np.abs(bonk).max()) + 0.7 * crin / max(1e-6, np.abs(crin).max()) + 0.6 * body
    raise ValueError(kind)

def add(at, sig, g):
    sig = np.asarray(sig, np.float32); i = int(at * SR); m = min(len(sig), len(out) - i)
    if m > 0 and i >= 0: out[i:i + m] += g * sig[:m] / max(1e-6, np.abs(sig).max())
for k, at, kind, g in J["sfx"]:
    add(starts[k] + at, synth(kind), 0.45 * g)
out = out[:int(total * SR)]
out *= 0.95 / np.abs(out).max()
sf.write("mix.wav", out, SR)
print(round(total, 2), "s,", len(J["sfx"]), "sfx")
