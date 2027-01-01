"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; P_=json.load(open(EP+'/plan.json')); S=Mix(END,P_['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=m[int(1.0*SR):]; m=np.pad(m,(0,max(0,n-len(m))))[:n]
def seg(a,b,f,x=.03):
    "cross-fade a filtered copy of the music in between a and b"
    global m
    t=np.arange(n)/SR; w=np.clip((t-a)/x,0,1)*np.clip((b-t)/x,0,1); m=(m*(1-w)+f(m)*w).astype(np.float32)
def ding(k=84,d=.7): return xyl(k,d)+.5*xyl(k+12,d)
def clap(): x=rng.standard_normal(int(.16*SR)).astype(np.float32); return bp(x,900,4200)*env(len(x),.001,.04)*1.1
def boom(): t=tt(1.8); return (np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*9))/SR)*np.exp(-t*2.4)*1.3).astype(np.float32)+lp(rng.standard_normal(len(t)).astype(np.float32),1400)*np.exp(-t*3.2).astype(np.float32)*1.6
def tinn(d): t=tt(d); return (np.sin(2*np.pi*5200*t)*np.minimum(1,t/.05)*np.exp(-t*1.4)*.16).astype(np.float32)
def cluck(f=520): return np.concatenate([quack(f,.07),np.zeros(int(.04*SR),np.float32),quack(f*1.25,.11)])
def knob(t,k=6): [S.fx(t+i*.045,click(),1.) for i in range(k)]
ns={}; exec([l for l in open(EP+'/shots.py').read().split('\n') if l.startswith('SH=')][0],ns); C_={k:v[0] for k,v in ns['SH'].items()}; EN={k:v[1] for k,v in ns['SH'].items()}
def crunch(): n_=int(.13*SR); return bp(rng.standard_normal(n_).astype(np.float32),900,6500)*env(n_,.003,.03)
def fire(d,g=1.): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return ((bp(x,120,900)*1.6+bp(x,1800,6000)*.35)*(.7+.3*np.sin(2*np.pi*7.3*t)*np.sin(2*np.pi*3.1*t))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12)*g).astype(np.float32)
def alarm(d): t=tt(d); f=np.where((t*4)%1<.5,880,660); return (np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.13*np.minimum(1,(d-t)/.05)).astype(np.float32)
def zapp(): t=tt(.35); return (bp(rng.standard_normal(len(t)).astype(np.float32),900,9000)*np.exp(-t*9)*(np.sin(2*np.pi*61*t)>0)*1.6).astype(np.float32)
c=C_; F=S.fx
BT_=.5


# ---- laughs: real voice syllables (the free TTS saying ha), cut up and put back on the eighth-note grid
LT='/home/claude/ep/lt/'
def bank(f,pk,st):
    x,r_=sf.read(LT+f,dtype='float32'); x=librosa.resample(x,orig_sr=r_,target_sr=SR); out=[]
    for p in pk:
        y=x[max(0,int((p-.075)*SR)):int((p+.105)*SR)].copy(); m_=len(y); y*=np.minimum(1,np.arange(m_)/(.012*SR))*np.minimum(1,(m_-np.arange(m_))/(.03*SR)); y=librosa.effects.pitch_shift(y,sr=SR,n_steps=st,n_fft=1024) if st else y; out.append((y/np.sqrt((y**2).mean()+1e-9)*.13).astype(np.float32))
    return out
BEN=bank('3_1.wav',(.11,.24,.37,.53,.68),5); BEN2=bank('3_1.wav',(.11,.24,.37,.53,.68),7); MAN=bank('9_1.wav',(.20,.38,.56,.74),0); G1=bank('0_1.wav',(.12,.25,.41,.58,.76),7); G2=bank('2_1.wav',(.13,.27,.42,.59,.76),6); G3=bank('4_2.wav',(.10,.26,.44,.59),8); WO=bank('0_1.wav',(.12,.25,.41,.58,.76),2); M2=bank('5_1.wav',(.16,.31,.47,.64,.82),0)
def laugh(a,b,K,g=.8,step=.25,off=0.,swell=True,jit=0.,seed=1):
    q=random.Random(seed); i=0; t=a
    while t<b-.1:
        n_=i%9; e=(1-.055*n_) if swell else 1.; 
        if n_!=8: S.fx(t+off+q.uniform(-jit,jit),K[(i*2+i//5)%len(K)],g*e*(1.15 if n_==0 else 1))
        t+=step; i+=1
def crowd_(a,b,g=.3,n=12,seed=3):
    q=random.Random(seed); Bk=(WO,M2,G1,MAN,G2,BEN,G3,WO)
    for j in range(n): laugh(a+q.uniform(0,.22),b-q.uniform(0,.3),Bk[j%8],g*q.uniform(.6,1.1),q.choice((.19,.21,.23,.25)),0.,True,.015,seed*10+j)
def gasp(d=.55): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return (bp(x,700,3600)*(t/d)**1.3*np.minimum(1,(d-t)/.03)*1.1+np.sin(2*np.pi*np.cumsum(300+500*(t/d)**2)/SR)*.10*(t/d)).astype(np.float32)
def crash(d=.9): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return (bp(x,120,2200)*np.exp(-t*7)*1.5+bp(x,1500,7000)*np.exp(-t*11)*.6+np.sin(2*np.pi*np.cumsum(50+90*np.exp(-t*20))/SR)*np.exp(-t*6)*1.3).astype(np.float32)
def steam(d): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return ((bp(x,2500,9000)*.5+np.sin(2*np.pi*np.cumsum(1500+700*(t/d))/SR)*.10)*np.minimum(1,t/(d*.6))**1.5*np.minimum(1,(d-t)/.05)).astype(np.float32)
LAND=.72
seg(c['d4']+.45,c['d4']+.95,lambda x:lp(x,500)*.8); seg(c['d4']+1.45,c['d4']+1.95,lambda x:lp(x,500)*.8); seg(c['d4']+2.45,c['d5'],lambda x:lp(x,500)*.8)   # the music faints with him
seg(c['d5']+1.66,c['e1'],lambda x:lp(x,260)*.5,.06); seg(c['e7']-.02,c['zq']-.06,lambda x:lp(x,300)*.42,.05)
for k in c:
    if k not in('h1','h2','a1','b1','c1','d1','e1','d5','e7'): F(c[k]-.12,whoosh(.24),.14)
# hook
laugh(0.,1.45,BEN,.85); F(0,spray(1.4),.10); [F(.02+i*.5,thud(150,.06),.8) for i in range(3)]
F(c['h2']+.11,crash(.5),.75); F(c['h2']+.12,plop(),1.6); [F(c['h2']+.2+i*.07,plop(),.45) for i in range(7)]; F(c['h2']+.13,tinn(.7),1.1); F(c['h2']+.45,rumble(.9),.9); [F(c['h2']+.5+i*.09,click(),1.6) for i in range(6)]; F(c['h2']+1.06,slide(900,220,.5),.35)
# the falls
for i,k in enumerate(('a1','b1','c1','d1','e1')):
    g=1. if k!='e1' else .55; F(c[k]+.03,crash(1.),1.15*g); [F(c[k]+.1+j*.055,thud(160-9*j,.05),.55*g) for j in range(9)]; F(c[k]+.18,slide(1100,380,.50),.22*g); F(c[k]+LAND,thud(62,.25),2.0*g); F(c[k]+LAND+.02,boing(.5),.5*g if k!='e1' else 0)
laugh(c['a1']+1.0,c['a2']-.02,BEN,.62)
S_=c['a2']+.5; [F(S_+i*.25,squeak(190+30*(i%2),.16),.16) or F(S_+i*.25,(tuba(55+(0,4,7)[i%3],.2)+.7*tuba(59+(0,4,7)[i%3],.2)),.22) for i in range(8)]; laugh(S_,c['a3'],BEN,.34)
laugh(c['a3'],c['a3']+1.35,BEN,.75); [F(c['a3']+i*.25,pop(),.7) for i in range(6)]; F(c['a3']+1.38,gasp(1.0),.75)
laugh(c['b1']+.9,c['b2'],BEN,.50); F(c['b1']+1.25,boing(.7),.5); [F(c['b1']+1.4+i*.24,slide(260-40*(i%2),340,.2),.14) for i in range(8)]
F(c['b2']+.45,slide(900,170,1.45),.34); [F(c['b2']+.55+i*.23,click(),2.) or F(c['b2']+.55+i*.23,ding(84-3*i,.2),.20) for i in range(6)]; laugh(c['b2']+.1,c['b3'],G3,.28)
laugh(c['b3'],c['b3']+1.0,G2,.40); F(c['b3']+.98,pop(),1.6); F(c['b3']+1.02,spray(1.0),.75); F(c['b3']+1.05,fall(.95),.7); F(c['b3']+1.1,groan(.8,200),.10)
F(c['b4'],spray(.9),.25); [F(c['b4']+.1+i*.16,plop(),.5) for i in range(7)]; F(c['b4']+.9,quack(430,.14),.4); F(c['b4']+1.15,squeak(520,.14),.25)
laugh(c['c1']+.9,c['c2'],BEN,.55); laugh(c['c1']+.85,c['c2'],WO,.34,off=.06,seed=4); laugh(c['c1']+.85,c['c2'],M2,.30,off=.12,seed=5); [F(c['c1']+LAND+.03+i*.03,pop(),.45) for i in range(16)]
[F(c['c2']+.3+i*.11,xyl(84+[0,2,4,7,9,12,14,16][i%8]+(i//8)*2,.3),.22) for i in range(26)]; [F(c['c2']+.3+i*.20,pop(),1.) for i in range(7)]; F(c['c2']+1.9,slide(300,700,.18),.3)
F(c['c3']+.05,slide(1200,500,.3),.25); F(c['c3']+.38,plop(),1.4); F(c['c3']+.38,tinn(1.5),.8); [F(c['c3']+.42+i*.05,click(),1.2) for i in range(4)]; laugh(c['c3']+.5,c['c4'],BEN,.45)
[F(c['c4']+i*.083,tick(),.8) for i in range(8)]; F(c['c4']+.02,slide(260,620,.58),.16); F(c['c4']+.62,slide(420,1300,.25),.38); F(c['c4']+.62,groan(.6,260),.22); F(c['c4']+1.5,thud(90,.15),1.2); F(c['c4']+1.52,tinn(.5),.9); F(c['c4']+.68,slide(620,900,.45),.22); F(c['c4']+1.05,ding(88,.9),.55); F(c['c4']+1.05,ding(93,.9),.35); laugh(c['c4'],c['d1'],BEN,.36)
laugh(c['d1']+.9,c['d2'],BEN,.55); [F(c['d1']+LAND+.02+i*.1,thud(190,.06),.7) for i in range(2)]
F(c['d2']+.02,slide(300,800,.45),.25); F(c['d2']+.50,plop(),2.2); F(c['d2']+.50,thud(120,.12),1.5); F(c['d2']+.58,quack(300,.25),.45); crowd_(c['d2']+.60,c['d3']+.35,.20,14)
[F(c['d3']+i*BT_,heart(),.7*(1 if i<3 else .5)) for i in range(8)]; [F(c['d3']+.1+i*.13,plop(),.25) for i in range(10)]; F(c['d3']+1.4,squeak(240,.45),.35); F(c['d3']+1.5,groan(1.4,90),.14)
for i in range(3): a_=c['d4']+i; laugh(a_,a_+.42,MAN,.75); F(a_+.42,slide(700,180,.22),.35); F(a_+.62,thud(68,.22),2.2); F(a_+.64,ding(72+5*i,.6),.35); F(a_+.66,tinn(.3),.7)
laugh(c['d5'],c['d5']+.9,MAN,.45); F(c['d5']+.92,slide(900,160,.72),.35); F(c['d5']+1.66,crash(.6),.9); F(c['d5']+1.66,plop(),2.4); [F(c['d5']+1.75+i*.09,plop(),.45) for i in range(5)]
# sixteen days
[F(c['e1']+1.1+i*.5,tick(),.5) for i in range(2)]
F(c['e2'],squeak(1900,.07),.05); [F(c['e2']+.3+i*.37,squeak(2100+300*(i%3),.06),.05) for i in range(5)]
laugh(c['e3']+1.0,c['e4'],G1,.50); F(c['e3']+.62,squeak(700,.12),.16); F(c['e3']+.8,squeak(820,.1),.16); laugh(c['e3']+2.05,c['e4'],G2,.42,off=.07,seed=6); laugh(c['e3']+2.45,c['e4'],G3,.42,off=.13,seed=7)
for i,(a_,g_) in enumerate(((0,.16),(.5,.20),(1.,.24),(1.5,.26))): crowd_(c['e4']+a_,c['e5']+.1,g_*.7,9,20+i)
laugh(c['e5'],c['e6'],G2,.36); crowd_(c['e5'],c['e6'],.07,8,31); [F(c['e5']+.1+i*.131,click(),1.5) or F(c['e5']+.1+i*.131,whoosh(.10),.20) for i in range(16)]
crowd_(c['e6'],c['e6']+.5,.16,10,41); F(c['e6']+.33,crash(.8),1.1); F(c['e6']+.34,thud(50,.3),2.2); F(c['e6']+.76,thud(110,.1),1.4); [F(c['e6']+.95+i*.48,squeak(980-60*i,.20),.12) for i in range(3)]; F(c['e6']+1.05,whoosh(1.2),.35)
F(c['e8']+.1,steam(2.3),.30); [F(c['e8']+.3+i*.16,tinn(.06) if i%2 else click(),1.2) for i in range(12)]; F(c['e8']+.2,rumble(2.2),.45)
T0=c['zq']; [F(T0+1.55+i*.42,squeak(330+60*i,.13),.20) for i in range(5)]; F(T0+1.5,groan(1.6,210),.05); F(END-.38,bp(rng.standard_normal(int(.10*SR)).astype(np.float32),300,3000)*1.6,.9); laugh(END-.33,END,BEN,.9)
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>3.4)&(q<43); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<3.0,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<2.6))-db(m2,mk&(q<2.6)),1),'music in gaps',round(db(m2,(d<.2)&(q>3)&(q<42)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
