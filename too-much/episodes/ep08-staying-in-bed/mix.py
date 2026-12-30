"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; P_=json.load(open(EP+'/plan.json')); S=Mix(END,P_['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=m[int(.9166667*SR):]; m=np.pad(m,(0,max(0,n-len(m))))[:n]
def seg(a,b,f,x=.03):
    "cross-fade a filtered copy of the music in between a and b"
    global m
    t=np.arange(n)/SR; w=np.clip((t-a)/x,0,1)*np.clip((b-t)/x,0,1); m=(m*(1-w)+f(m)*w).astype(np.float32)
def ding(k=84,d=.7): return xyl(k,d)+.5*xyl(k+12,d)
def clap(): x=rng.standard_normal(int(.16*SR)).astype(np.float32); return bp(x,900,4200)*env(len(x),.001,.04)*1.1
def boom(): t=tt(1.8); return (np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*9))/SR)*np.exp(-t*2.4)*1.3).astype(np.float32)+lp(rng.standard_normal(len(t)).astype(np.float32),1400)*np.exp(-t*3.2).astype(np.float32)*1.6
def tinn(d): t=tt(d); return (np.sin(2*np.pi*5200*t)*np.minimum(1,t/.05)*np.exp(-t*1.4)*.16).astype(np.float32)
def cluck(f=520): return np.concatenate([quack(f,.07),np.zeros(int(.04*SR),np.float32),quack(f*1.25,.11)])
for w in J['whip']: S.fx(w-.17,whoosh(.36),.75)
def knob(t,k=6): [S.fx(t+i*.045,click(),1.) for i in range(k)]
ns={}; exec([l for l in open(EP+'/shots.py').read().split('\n') if l.startswith('SH=')][0],ns); C_={k:v[0] for k,v in ns['SH'].items()}; EN={k:v[1] for k,v in ns['SH'].items()}
def crunch(): n_=int(.13*SR); return bp(rng.standard_normal(n_).astype(np.float32),900,6500)*env(n_,.003,.03)
def fire(d,g=1.): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return ((bp(x,120,900)*1.6+bp(x,1800,6000)*.35)*(.7+.3*np.sin(2*np.pi*7.3*t)*np.sin(2*np.pi*3.1*t))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12)*g).astype(np.float32)
def alarm(d): t=tt(d); f=np.where((t*4)%1<.5,880,660); return (np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.13*np.minimum(1,(d-t)/.05)).astype(np.float32)
def zapp(): t=tt(.35); return (bp(rng.standard_normal(len(t)).astype(np.float32),900,9000)*np.exp(-t*9)*(np.sin(2*np.pi*61*t)>0)*1.6).astype(np.float32)
c=C_; F=S.fx
seg(c['e1'],c['f1'],lambda x:lp(x,900)*1.25,.05); seg(c['f1'],c['f2']-.02,lambda x:x*.10,.05); seg(c['f3']+.6,c['g1']-.05,lambda x:lp(x,500),.4)

def snore(): x=groan(.9,58); return x*np.sin(np.linspace(0,np.pi,len(x))).astype(np.float32)
def wob_(d): t=tt(d); return (np.sin(2*np.pi*np.cumsum(260+120*np.sin(2*np.pi*3.1*t))/SR)*.5*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.1)).astype(np.float32)
for k in list(c)[1:]:
    if k not in('a1','b1','c1','d1','e1','f1','f3','g1'): F(c[k]-.12,whoosh(.24),.16)
F(0,wob_(1.3),.35); [F(.05+i*.21,boing(.3),.28) for i in range(5)]; F(c['h2']+.18,thud(60,.25),2.2); F(c['h2']+.2,squeak(500,.2),.3); [F(c['h2']+.45+i*.13,ding(88+[0,4,7][i%3],.3),.13) for i in range(6)]
[F(c['a1']+.35+i*1.15,snore(),.16) for i in range(2)]; F(c['a2']+.1,fall(2.7),.14); [F(c['a2']+.2+i*.13,plop(),.32) for i in range(20)]; F(c['a2']+2.95,slide(200,820,.4),.45); F(c['a2']+3.0,boing(.5),.5)
F(c['a3']+.1,slide(260,900,.4),.35); F(c['a3']+.5,ding(84,.7),.4); [F(c['a3']+.6+i*.14,squeak(700+60*(i%3),.08),.14) for i in range(6)]
def ticks(k,d,n): [F(c[k]+.1+i*d/n,tick(),.9) for i in range(n)]
ticks('b1',1.1,9); ticks('c1',2.0,22); ticks('d1',1.2,18); [F(c[k]+.2+i*.45,whoosh(.4),.14) for k,n_ in(('b1',2),('c1',4),('d1',2)) for i in range(n_)]
F(c['b2']+.05,fall(3.),.42); F(c['b2'],rumble(3.1),.5); [F(c['b2']+.2+i*.2,plop(),.4) for i in range(14)]; [F(c['b2']+i*.36,heart(),.4) for i in range(8)]
F(c['b3']+.15,slide(300,1250,1.7),.22); F(c['b3']+1.2,alarm(.8),.22); [F(c['b3']+1.95+i*.16,squeak(320+40*i,.14),.3) for i in range(4)]; F(c['b3']+2.12,spray(1.5),.45); F(c['b3']+2.12,fall(1.5),.35); F(c['b3']+2.6,ding(79,.9),.25)
F(c['b4']+.45,wob_(1.8),.45); F(c['b4']+.4,groan(1.8,64),.14); [F(c['b4']+.6+i*.19,ding(86+[0,3,7][i%3],.3),.10) for i in range(8)]
F(c['c2']+.5,slide(500,260,.8),.12); F(c['c2']+1.95,thud(120,.08),1.4); F(c['c2']+1.97,click(),2.); [F(c['c2']+2.35+i*.1,thud(170,.04),.6) for i in range(10)]; F(c['c2']+3.6,slide(900,190,.55),.5); F(c['c2']+3.65,squeak(900,.4),.3)
F(c['c3']+.05,whoosh(.35),.6); F(c['c3']+.5,boing(.5),.55); F(c['c3']+.6,wob_(1.1),.2)
[F(c['d2']+.25+i*.2,pop(),1.) for i in range(5)]; [F(c['d2']+.27+i*.2,ding(76+[0,3,5,7,12][i],.4),.22) for i in range(5)]
for x in(.55,1.55): F(c['d3']+x-.1,heart(),1.); F(c['d3']+x,slide(500,220,.3),.25); [F(c['d3']+x+.05+i*.06,plop(),.35) for i in range(5)]
F(c['d3']+2.9,plop(),.9); F(c['d3']+2.0,slide(420,180,.6),.22)
[F(c['d4']+.05+i*.217,thud(110,.05),.55) for i in range(10)]; [F(c['d4']+.1+i*.55,squeak(420,.1),.12) for i in range(4)]
F(c['d5']+2.5,slide(1500,300,.42),.35); F(c['d5']+2.95,thud(48,.35),2.6); F(c['d5']+2.95,boom()*.6,.8); F(c['d5']+3.0,slide(300,1500,.45),.4); F(c['d5']+3.05,boing(.7),.5); F(c['d5']+3.95,thud(90,.12),1.2)
F(c['e1']+.02,boom()*.7,.8); [F(c['e1']+.2+i*.9,tick(),.6) for i in range(12)]
[F(c['e2']+.95+i*.05,thud(150,.04),.42) for i in range(36)]; F(c['e2']+1.1,ding(88,.9),.35)
[F(c['e3']+1.35+i*.075,click(),.7) for i in range(24)]; F(c['e3']+1.2,groan(.7,90),.15); [F(c['e3']+1.6+i*.2,plop(),.3) for i in range(8)]
F(c['e4']+.02,flush(2.7),.55); [F(c['e4']+.2+i*.16,xyl(96-(i%5)*2,.1),.3) for i in range(14)]; F(c['e4']+2.2,gulp(),1.)
F(c['f1']+.38,thud(70,.15),1.5); F(c['f1']+.50,thud(70,.15),1.5); [F(c['f1']+.6+i*.09,squeak(200,.07),.10) for i in range(8)]
[F(c['f2']+i*.4,heart(),1.1) for i in range(8)]; F(c['f2']+.3,alarm(2.6),.28)
F(c['f3'],wob_(1.7),.35); F(c['f3']+.2,slide(700,90,1.6),.35); [F(c['f3']+i*.4,heart(),.6) for i in range(4)]
[F(c['g1']+.1+i*.286,thud(130,.05),.6) for i in range(11)]; [F(c['g1']+.1+i*.31+rng.random()*.1,squeak(1900+300*(i%3),.09),.10) for i in range(9)]; F(c['g1']+1.9,ding(84,1.),.35)
F(c['zq']+.2,pop(),.4); F(END-.5,whoosh(.4),.6); F(END-.42,boing(.4),.4)
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>2.9)&(q<42); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<2.7,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<2.6))-db(m2,mk&(q<2.6)),1),'music in gaps',round(db(m2,(d<.2)&(q>3)&(q<42)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
