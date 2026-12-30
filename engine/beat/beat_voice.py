"""beat_voice.py — narration placed on the bar grid + word-timed captions + the held question at the end.
Usage (in episodes/epNN/voice): python3 ../../../engine/beat/beat_voice.py beat.json
beat.json "lines": [{"at": bar (float), "cap": "short line|next line", "say": "spoken words"}, ...]; the LAST line is the viewer question.
cap: '|' starts a new caption (keep each under ~24 characters), y: r: g: o: c: colour a word, '_' joins words. Digits in cap, words in say.
A line that would overlap waits for the previous one; "late" over 0.5 s means the picture is ahead of him: shorten the line or move its shot.
OWNER 2026-12-27: the question must be captioned and stay on screen after he has asked it. This script sets "bars" so that the video runs at
least "hold" (default 2.2) seconds after the last word, and refuses less than 2.
Writes vo.wav, vo.json, dur.json, phrases.json and "bars" in beat.json."""
import sys,os,json,re,math,numpy as np,soundfile as sf
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); import make_voice as mv
from kokoro_onnx import Kokoro
import subprocess
for f in ('kokoro-v1.0.onnx','voices-v1.0.bin'):
    if not os.path.exists(f'{mv.M}/{f}'): subprocess.run(['curl','-sSL','-o',f'{mv.M}/{f}',mv.BASE+f],check=True)
P=sys.argv[1]; G=json.load(open(P)); BAR=G['frames_per_bar']/30; SR=24000; hold=G.get("hold",2.2); assert hold>=2,'hold the question for at least 2 s'
k=Kokoro(f'{mv.M}/kokoro-v1.0.onnx',f'{mv.M}/voices-v1.0.bin'); clips=[]; res=[]; pe=0
for i,l in enumerate(G['lines']):
    a,_=k.create(l['say'],voice=G.get('voice','am_michael'),speed=l.get('speed',G.get('speed',1.08)),lang='en-us'); a=np.asarray(a,float); ix=np.where(abs(a)>.01)[0]; a=a[max(0,ix[0]-200):ix[-1]+900]; a/=np.sqrt((a**2).mean())/.1
    s=l['at']*BAR; st=max(s,pe+.07); d=len(a)/SR; pe=st+d; clips.append((st,a))
    ws=l['cap'].replace('|',' ').split(); w=[len(x.split(':')[-1].replace('_',' '))+(8 if re.search(r'\d',x) else 1.5) for x in ws]; cum=np.cumsum([0]+w[:-1])/sum(w)*d; n=0
    for pt in l['cap'].split('|'):
        k0=n; n+=len(pt.split()); res.append(dict(t0=round(st+cum[k0]-.04,3),t1=round(st+(cum[n] if n<len(cum) else d),3),cap=pt.strip(),w=[round(st+x-.04,3) for x in cum[k0:n]],q=i==len(G['lines'])-1))
    print(f"{i:2d} bar {st/BAR:5.2f}-{pe/BAR:5.2f} ({st:5.1f}s) late {st-s:4.2f} {'<<<' if st-s>.5 else ''} {l['say']}")
HIT=G['intro']*BAR   # owner 2026-12-27: pre-drop while he sets up the story, THE DROP exactly on the first shot of the story proper
bad=[(l['say'],round(st,2),round(st+len(a)/SR,2)) for (st,a),l in zip(clips,G['lines']) if st<HIT+.3 and st+len(a)/SR>HIT-.1]
assert not bad, f'a line runs over the drop at {HIT:.2f} s: {bad}. Shorten the hook, move the line, or change "intro" (bars before the drop)'
assert any(st<HIT for st,_ in clips), 'the pre-drop needs the spoken hook'
N=math.ceil((pe+hold)/BAR); G['bars']=N; json.dump(G,open(P,'w'),indent=1,ensure_ascii=False)
out=np.zeros(int(N*BAR*SR)+SR)
for st,a in clips: i=int(st*SR); out[i:i+len(a)]+=a
sf.write('vo.wav',np.clip(out[:int(N*BAR*SR)],-1,1),SR); json.dump(dict(bar=BAR,bars=N,end=N*BAR,lines=res),open('vo.json','w'),ensure_ascii=False)
ks=[f'b{i:02d}' for i in range(N)]; json.dump({x:BAR for x in ks},open('dur.json','w')); json.dump({x:[] for x in ks},open('phrases.json','w'))
print(f'{N} bars = {N*BAR:.1f} s; question ends {pe:.1f} s and stays up {N*BAR-pe:.1f} s')
