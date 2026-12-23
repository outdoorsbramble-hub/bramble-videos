import numpy as np, soundfile as sf, json, librosa, math, random
src=open('/home/claude/tm/ep01v2/mix.py').read(); SR=48000
i=src.index("rng"); 
import re
body=src[src.index("def bp("):src.index("def geiger(")]
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter
import scipy.signal as sg
rng=np.random.default_rng(5)
imp=[l for l in src.split('\n') if l.startswith(('import','from')) and 'music' not in l]; exec('\n'.join(imp)); exec(body)
END=31.0; n=int(END*SR); voice=np.zeros(n,np.float32); sfx=np.zeros(n,np.float32); mus=np.zeros(n,np.float32)
def put(b,at,s,g=1.):
    a=int(at*SR); 
    if a<0: s=s[-a:]; a=0
    e=min(n,a+len(s)); 
    if e>a: b[a:e]+=s[:e-a]*g
VO=dict(n1=.2,n2=3.15,n3=5.35,n4=9.15,n5=13.8,n6=17.85,n7=21.8,n8=25.85,n9=28.85); dur=json.load(open('../voice/dur.json'))
for k,t in VO.items():
    x,r=sf.read(f'../voice/F_{k}.wav',dtype='float32'); x=librosa.resample(x,orig_sr=r,target_sr=SR); x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.14; put(voice,t,x)
hz=lambda m:440*2**((m-69)/12)
def pizz(m,d=.5,b=.5):
    f=hz(m); N=int(SR/f); L=int(d*SR); x=np.zeros(L); x[:N]=lp(rng.uniform(-1,1,N).astype(np.float32),2600+m*25,2); a=np.zeros(N+2); a[0]=1; a[N]=-.5*.992; a[N+1]=-.5*.992
    y=lfilter([1],a,x); return (y/np.abs(y).max()*np.exp(-np.arange(L)/SR*4)).astype(np.float32)
def xyl(m,d=.35): t=np.arange(int(d*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*14)+.35*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*40)).astype(np.float32)
def tuba(m,d=.3): t=np.arange(int(d*SR))/SR; f=hz(m); y=sum(np.sin(2*np.pi*f*k*t)/k**1.3 for k in range(1,7)); return (y*np.minimum(1,t/.02)*np.exp(-t*5)*.5).astype(np.float32)
def shak(): x=rng.standard_normal(int(.06*SR)).astype(np.float32); return bp(x,5000,11000)*np.exp(-np.arange(len(x))/SR*60).astype(np.float32)
def sting(ms,d=1.2): t=np.arange(int(d*SR))/SR; return sum(sum(np.sin(2*np.pi*hz(m)*k*t*(1+.002*j))/k for k in range(1,9)) for j,m in enumerate(ms)).astype(np.float32)*np.minimum(1,t/.01).astype(np.float32)*np.exp(-t*2.5).astype(np.float32)*.12
def boing(d=.6): t=np.arange(int(d*SR))/SR; f=170+190*t/d+45*np.sin(2*np.pi*13*t); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4)).astype(np.float32)
def groan(d,f0=70): t=np.arange(int(d*SR))/SR; f=f0*(1+.35*np.sin(2*np.pi*2.3*t)+.2*np.sin(2*np.pi*5.7*t)); p=np.cumsum(f)/SR; s=sg.sawtooth(2*np.pi*p)*(.6+.4*np.sin(2*np.pi*21*t)); return lp(s.astype(np.float32),420,3)*np.sin(np.pi*t/d).astype(np.float32)**.5*1.4
def burp(d=.42): t=np.arange(int(d*SR))/SR; f=105-35*t/d+8*rng.standard_normal(1)[0]; g=(sg.sawtooth(2*np.pi*np.cumsum(f*(1+.06*np.sign(np.sin(2*np.pi*33*t))))/SR)*(.55+.45*np.sign(np.sin(2*np.pi*36*t)))).astype(np.float32); return bp(g,120,1500)*np.sin(np.pi*np.minimum(1,t/d*1.02)).astype(np.float32)**.4*2
def slide(a,b,d): t=np.arange(int(d*SR))/SR; f=a*(b/a)**(t/d); return (np.sin(2*np.pi*np.cumsum(f)/SR+.8*np.sin(2*np.pi*6*t))*np.sin(np.pi*t/d)**.6).astype(np.float32)
# --- score, 126 bpm
bt=60/126; prog=[(48,0),(45,1),(53,0),(55,0)]; mel=[72,76,79,76,74,72,71,67, 72,74,76,79,81,79,76,72]
def sec(a,b,kind,step=0):
    t=a;i=0
    while t<b-.05:
        root,mi=prog[(i//8)%4]; root+=step; tri=[0,3 if mi else 4,7,12]
        if kind=='bounce':
            if i%4==0: put(mus,t,tuba(root-12),.8)
            if i%4==2: put(mus,t,tuba(root-5),.6); [put(mus,t,pizz(root+12+q),.28) for q in tri[:3]]
            if i%2==0: put(mus,t,xyl(mel[(i//2)%16]+step),.22)
            put(mus,t,shak(),.12 if i%2 else .05)
        if kind=='tip':
            if i%4==0: put(mus,t,pizz([57,56,57,60][(i//4)%4]+step),.6)
            if i%8==6: put(mus,t,xyl([84,83,80,81][(i//8)%4]+step),.2)
        if kind=='panic':
            put(mus,t,pizz(root+12+tri[i%4]+(i//8)),.5); 
            if i%2==0: put(mus,t,tuba(root-12+(i//8)),.7)
            put(mus,t,shak(),.14)
        t+=bt/2; i+=1
put(mus,0,sting([48,55,60,63,66,72]),1.); sec(.95,2.85,'panic',0); sec(2.95,5.05,'bounce'); sec(5.15,6.8,'tip'); sec(8.95,11.6,'panic',2); put(mus,11.75,sting([41,48,53]),.6)
sec(13.45,17.5,'panic',-3); sec(17.65,19.2,'tip'); sec(21.55,25.5,'tip',-2); put(mus,25.85,sting([48,52,55,60,64,72],2),1.2); sec(26.4,28.5,'bounce',5); sec(28.65,30.5,'bounce',5); put(mus,30.62,sting([60,64,67,72],.4),.7)
# --- effects
cuts=[2.9,5.1,8.9,13.4,17.6,21.5,28.6]
for c in cuts: put(sfx,c-.18,whoosh(.36),.35)
r=random.Random(4)
def rain(a,b,m,g): 
    for _ in range(m): put(sfx,r.uniform(a,b),plop() if r.random()<.7 else thud(r.uniform(70,130),.12),g*r.uniform(.4,1))
put(sfx,0,thud(45,.6),1.); put(sfx,0,rumble(2.9),.35); rain(0,2.9,45,.16); put(sfx,.05,slide(500,1150,.3),.12)
put(sfx,2.95,pop(),.45); put(sfx,3.85,munch(),.95); [put(sfx,4.1+.16*i,munch(),.35) for i in range(6)]; put(sfx,4.62,pop(),.3)
put(sfx,5.15,pop(),.45); put(sfx,5.95,slide(420,170,.22),.3); put(sfx,6.6,groan(1.5,62),.75); put(sfx,8.0,groan(.85,80),.6); [put(sfx,x,boing(.5),.3) for x in(6.85,7.5,8.2)]
put(sfx,9.2,slide(1500,500,.35),.2); rain(9.45,11.7,110,.24); put(sfx,9.4,rumble(2.4),.5); put(sfx,11.65,thud(50,.45),1.); put(sfx,11.65,xyl(84,.6),.5); [put(sfx,x,plop(),.5) for x in(11.92,12.75)]; put(sfx,12.9,slide(260,200,.35),.2)
t=0
while t<4.2:
    ph=1.6*t+.25*t*t
    if int(1.6*(t+.01)+.25*(t+.01)**2+.88)>int(ph+.88): put(sfx,13.4+t,heart(),1.25)
    t+=.01
rain(13.5,17.6,50,.16); put(sfx,14.9,slide(600,900,.25),.15)
t=17.8
while t<21.45: put(sfx,t,click(),.55); t+=r.expovariate(4 if t<18.98 else 38)
put(sfx,18.98,boing(.7),.55); put(sfx,18.98,slide(500,1500,.3),.22); put(sfx,18.98,sting([54,60,66,72],.8),1.)
put(sfx,22.5,rumble(3.3),.7); [put(sfx,22.8+i*.21,thud(r.uniform(60,110),.12),.2+.02*i) for i in range(13)]; rain(22.8,25.6,30,.2); put(sfx,23.8,pop(),.5); put(sfx,24.6,slide(180,900,1.2),.13)
put(sfx,25.83,thud(34,1.0),1.4); put(sfx,25.83,rumble(2.6),.8); put(sfx,25.83,whoosh(.9),.8); rain(25.9,28.6,110,.24); [put(sfx,r.uniform(26.0,27.6),tick(),.5) for _ in range(40)]; put(sfx,26.0,slide(400,1300,.6),.16)
rain(28.6,31,16,.13); put(sfx,29.0,plop(),.7); put(sfx,30.33,burp(),.75)
# duck
ev=np.convolve(np.abs(voice),np.ones(4800)/4800,'same'); d=np.clip(ev/.03,0,1); d=np.convolve(d,np.ones(7200)/7200,'same')
m=voice+sfx*.42*(1-.55*d)+mus*.5*(1-.5*d); m=np.tanh(m*1.6)/1.6; m/=np.abs(m).max()/.95; sf.write('mix.wav',m,SR)
rv=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voice',rv(voice[np.abs(voice)>.002]),'sfx',rv(sfx*.5),'mus',rv(mus*.32))
