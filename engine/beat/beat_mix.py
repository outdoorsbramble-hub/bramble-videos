"""beat_mix.py — voice over music: run in the voice folder after beat_voice.py + beat_music.py; writes mix.wav.
Music sits low and steps down about 5 dB more (plus a dip in the speech range) whenever he talks, so the hits only bloom in the gaps
(owner 2026-12-27: narration always, music quieter). OWNER 2026-12-29: 'you can barely hear it' -> target voice only 4-6 dB above the music under him
(music must be clearly audible and catchy; still never over him).
Usage: python3 beat_mix.py [music_gain]  (e.g. 1.3 if the printed gap is over 9 dB)."""
import numpy as np, subprocess, sys
MG=float(sys.argv[1]) if len(sys.argv)>1 else 1.0   # (ep31) music gain: raise/lower the whole track to land voice 6-9 dB above the music under him
from scipy.io import wavfile
from scipy.signal import resample_poly, butter, sosfilt
sr,m=wavfile.read('track.wav'); m=m/32768.*MG; vsr,v=wavfile.read('vo.wav'); v=v/32768. if v.dtype==np.int16 else v
v=resample_poly(v,147,80); n=len(m); v=np.pad(v,(0,max(0,n-len(v))))[:n]
v=sosfilt(butter(2,85/(sr/2),'high',output='sos'),v); v+=.35*sosfilt(butter(1,[2500/(sr/2),6000/(sr/2)],'band',output='sos'),v)
# gentle compression of the voice, then peak
e=np.sqrt(np.convolve(v**2,np.ones(882)/882,'same')); v*=np.minimum(1,(.12/np.maximum(e,1e-4))**.45)*2.1; v=np.tanh(v)
# music: quieter overall, and it steps down further whenever he speaks (fast down, slow back up)
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*sr))/int(.12*sr),'same')>.05).astype(float)
g=np.zeros(n); x=0; ad,ar=np.exp(-1/(.05*sr)),np.exp(-1/(.22*sr))
act=np.maximum(act,np.roll(act,-int(.05*sr)))
st=64; a2=act[::st]; o=np.zeros(len(a2)); 
for i in range(len(a2)):
    k=ad**st if a2[i]>x else ar**st; x=a2[i]+(x-a2[i])*k; o[i]=x
duck=np.interp(np.arange(n),np.arange(len(o))*st,o)
bar=1.8; base=np.full(n,.50)
low=sosfilt(butter(2,[700/(sr/2),4500/(sr/2)],'band',output='sos'),m,axis=0)   # also dip the speech range under him
m2=(m-.35*low*duck[:,None])*(base*(1-duck*.40))[:,None]   # (ep33) lighter ducking: music stays audible under him
mix=m2+(v*.80)[:,None]; mix/=max(1,np.abs(mix).max()/.97)
wavfile.write('mix.wav',sr,(mix*32767).astype(np.int16))
rm=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9)
mk=duck>.8; print('voice',round(rm(v*.8,mk),1),'music under voice',round(rm(m2.mean(1),mk),1),'music in gaps',round(rm(m2.mean(1),duck<.2),1))
