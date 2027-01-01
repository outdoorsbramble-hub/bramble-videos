import sherpa_onnx as S,numpy as np,soundfile as sf,librosa,os
d='/home/claude/tm-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
st=S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(num_threads=2,supertonic=S.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin')),max_num_sentences=1))
os.makedirs('/home/claude/ep/lt',exist_ok=True)
for sid in range(0,10):
  for j,tx in enumerate(['<laugh>','Ha ha ha ha ha ha!','Hahahahaha!']):
    try:
        g=S.GenerationConfig(); g.sid=sid; g.num_steps=20; g.speed=1.1; g.extra={'lang':'en','seed':'1'}; a=st.generate(tx,g); x=np.asarray(a.samples,np.float32); x,_=librosa.effects.trim(x,top_db=40); sr=a.sample_rate
        f,_,_=librosa.pyin(x.astype(float),fmin=65,fmax=700,sr=sr); f=f[~np.isnan(f)]; e=librosa.feature.rms(y=x,hop_length=220)[0]; e=e/e.max(); pk=librosa.util.peak_pick(e,pre_max=5,post_max=5,pre_avg=10,post_avg=10,delta=.08,wait=6)
        sf.write(f'/home/claude/ep/lt/{sid}_{j}.wav',x,sr); print(sid,j,round(len(x)/sr,2),'f0',round(float(np.median(f)) if len(f) else 0),'sd',round(float(f.std()) if len(f) else 0),'peaks',np.round(pk*220/sr,2))
    except Exception as ex: print(sid,j,ex)
