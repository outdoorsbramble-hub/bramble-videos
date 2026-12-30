"""Generate narration clips with the free local Kokoro voice, with exact phrase timing for captions.
Usage: python3 make_voice.py lines.json [voice] [speed]
lines.json: {key: "caption text"} or {key: {"cap": "caption text", "say": "spoken text"}}.
"cap" and "say" are split into phrases at , . ? ! : ; and must give the same number of phrases
(write numbers as digits in cap, as words in say). Each phrase is voiced separately and joined with a
short pause, so the caption for each phrase is known to the frame (ep02 improvement; ep01 guessed
timings from character counts).
Writes v_<key>.wav, dur.json (seconds per line) and phrases.json ({key: [[start, end, caption], ...]})
into the current folder. Downloads the model from GitHub on first use into ~/kokoro (about 350 MB)."""
import sys, os, re, json, subprocess
import numpy as np, soundfile as sf
M = os.path.expanduser('~/kokoro'); os.makedirs(M, exist_ok=True)
BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
    if not os.path.exists(f'{M}/{f}'):
        subprocess.run(['curl', '-sSL', '-o', f'{M}/{f}', BASE + f], check=True)
from kokoro_onnx import Kokoro

def split(s):
    # (ep08) a dot or comma between two digits (1.6, 10,000) is part of the number, not a phrase break
    return [p.strip() for p in re.findall(r'(?:\d[.,]\d|[^,.?!:;])+[,.?!:;]*', s) if p.strip(' ,.?!:;')]

GAP = {',': 0.16, ':': 0.22, ';': 0.22, '.': 0.30, '?': 0.30, '!': 0.30}

if __name__ == '__main__':
    k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
    lines = json.load(open(sys.argv[1]))
    voice = sys.argv[2] if len(sys.argv) > 2 else 'am_michael'
    speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.08
    only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
    dur = json.load(open('dur.json')) if os.path.exists('dur.json') else {}
    phr = json.load(open('phrases.json')) if os.path.exists('phrases.json') else {}
    for key, v in lines.items():
        if only and key not in only: continue
        cap, say = (v, v) if isinstance(v, str) else (v['cap'], v.get('say', v['cap']))
        cp, sp = split(cap), split(say)
        assert len(cp) == len(sp), f'{key}: {len(cp)} caption phrases vs {len(sp)} spoken'
        parts, spans, t, sr = [], [], 0.0, 24000
        for c_, s_ in zip(cp, sp):
            a, sr = k.create(s_, voice=voice, speed=speed, lang='en-us')
            a = np.asarray(a, np.float32); idx = np.where(np.abs(a) > 0.01)[0]
            a = a[max(0, idx[0] - 200): idx[-1] + 600]
            spans.append([round(t, 3), round(t + len(a) / sr, 3), c_])
            gap = GAP.get(c_[-1], 0.12)
            parts += [a, np.zeros(int(gap * sr), np.float32)]; t += len(a) / sr + gap
        a = np.concatenate(parts[:-1])
        sf.write(f'v_{key}.wav', a, sr); dur[key] = round(len(a) / sr, 2); phr[key] = spans
    json.dump(dur, open('dur.json', 'w'), indent=1)
    json.dump(phr, open('phrases.json', 'w'), indent=1)
    print(dur, round(sum(dur.values()), 1))
