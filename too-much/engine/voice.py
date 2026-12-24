"""Narrator. EPDIR/lines.json = {"n1":"What happens if you have too much water?",...}  ->  audio/nX.wav + audio/dur.json
Makes 5 takes per line, checks each with speech recognition, keeps the most expressive one heard correctly. A line may be ["text",speed].
   python voice.py EPDIR            make the lines (add keys to redo only those)
   python voice.py EPDIR hear       transcribe the finished mixn.wav to prove the words survive the music"""
import sherpa_onnx as S,numpy as np,soundfile as sf,librosa,json,re,sys,os
from num2words import num2words
EP=os.path.abspath(sys.argv[1]); T=os.environ.get('TM_MODELS','/home/claude/tm-models')+'/'; d=T+'sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'; W=T+'sherpa-onnx-whisper-small.en/small.en-'
asr=S.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',num_threads=2)
def hear(x,sr):
    s=asr.create_stream(); s.accept_waveform(16000,librosa.resample(x,orig_sr=sr,target_sr=16000) if sr!=16000 else x); asr.decode_stream(s); return s.result.text.strip()
if sys.argv[2:]==['hear']:
    x,_=librosa.load(EP+'/mixn.wav',sr=16000)
    for a in range(0,len(x),16000*12): print(hear(x[a:a+16000*13],16000))
    sys.exit()
def norm(z): z=re.sub(r'(?<=\d),(?=\d)','',z.lower()).replace('%',' percent'); z=re.sub(r'\d+',lambda m:' '+num2words(int(m[0]))+' ',z); return re.sub('[^a-z ]',' ',z.replace("'",'')).replace(' and ',' ').split()
st=S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(num_threads=2,supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin')),max_num_sentences=1))
os.makedirs(EP+'/audio',exist_ok=True); P=EP+'/audio/dur.json'; out=json.load(open(P)) if os.path.exists(P) else {}
for k,tx in json.load(open(EP+'/lines.json')).items():
    if sys.argv[2:] and k not in sys.argv[2:]: continue
    tx,sp=(tx,.95) if isinstance(tx,str) else tx; best=None
    for q in range(5):
        g=S.GenerationConfig(); g.sid=int(os.environ.get('TM_SID',1)); g.num_steps=20; g.speed=sp; g.extra={'lang':'en','seed':str(q+1)}
        a=st.generate(tx,g); x=np.asarray(a.samples,np.float32); sr=a.sample_rate; x,_=librosa.effects.trim(x,top_db=50)
        f,_,_=librosa.pyin(x.astype(float),fmin=65,fmax=500,sr=sr); f=f[~np.isnan(f)]; sd=float((12*np.log2(f/np.median(f))).std()); h=hear(x,sr); ok=''.join(norm(h))==''.join(norm(tx))
        if best is None or (ok,sd)>best[:2]: best=(ok,sd,x,h)
    x=best[2]; sf.write(f'{EP}/audio/{k}.wav',x,sr); e=librosa.feature.rms(y=x,hop_length=441)[0]; q=e<e.max()*.05; sil=[]; i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]: j+=1
            if (j-i)*441/sr>.1: sil.append((round(i*441/sr,2),round(j*441/sr,2)))
            i=j
        i+=1
    out[k]=dict(dur=len(x)/sr,sil=sil,text=tx,heard=best[3],ok=best[0]); print(k,'OK ' if best[0] else 'CHECK',round(len(x)/sr,2),'s  heard:',best[3],flush=True)
json.dump(out,open(P,'w'),indent=1)
