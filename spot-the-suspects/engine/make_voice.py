"""Generate narration clips with the free local Kokoro voice.
Usage: python3 make_voice.py lines.json [voice] [speed]
Writes v_<key>.wav for each line and dur.json (seconds) into the current folder.
Downloads the model from GitHub on first use into ~/kokoro (about 350 MB)."""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
M = os.path.expanduser('~/kokoro'); os.makedirs(M, exist_ok=True)
BASE = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
for f in ('kokoro-v1.0.onnx', 'voices-v1.0.bin'):
    if not os.path.exists(f'{M}/{f}'):
        subprocess.run(['curl', '-sSL', '-o', f'{M}/{f}', BASE + f], check=True)
from kokoro_onnx import Kokoro
k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
lines = json.load(open(sys.argv[1]))
voice = sys.argv[2] if len(sys.argv) > 2 else 'af_heart'
speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.1
dur = json.load(open('dur.json')) if os.path.exists('dur.json') else {}
for key, txt in lines.items():
    a, sr = k.create(txt, voice=voice, speed=speed, lang='en-us')
    a = np.asarray(a, np.float32); idx = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, idx[0] - 200): idx[-1] + 1200]
    sf.write(f'v_{key}.wav', a, sr); dur[key] = round(len(a) / sr, 2)
json.dump(dur, open('dur.json', 'w'), indent=1)
print(dur)
