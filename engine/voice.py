import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M=os.path.expanduser('~/kokoro'); k=Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
lines=json.load(open(sys.argv[1])); voice=sys.argv[2]; speed=float(sys.argv[3])
dur=json.load(open('dur.json')) if os.path.exists('dur.json') else {}
for key,txt in lines.items():
    a,sr=k.create(txt,voice=voice,speed=speed,lang='en-us'); a=np.asarray(a,np.float32)
    idx=np.where(np.abs(a)>0.01)[0]; a=a[max(0,idx[0]-200):idx[-1]+1200]
    sf.write(f'v_{key}.wav',a,sr); dur[key]=round(len(a)/sr,2)
json.dump(dur,open('dur.json','w'),indent=1); print(dur, sr)
