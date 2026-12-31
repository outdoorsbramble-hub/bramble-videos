"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; P_=json.load(open(EP+'/plan.json')); S=Mix(END,P_['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=m[int(.8333333*SR):]; m=np.pad(m,(0,max(0,n-len(m))))[:n]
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
BT_=5/12

def stretch(d=.5): t=tt(d); return (np.sin(2*np.pi*np.cumsum(180+520*(t/d)**2)/SR)*.35*np.minimum(1,t/.05)*(.7+.3*np.sin(2*np.pi*38*t))+bp(rng.standard_normal(len(t)).astype(np.float32),500,2600)*.18*(t/d)).astype(np.float32)
def bpop(): t=tt(.30); x=bp(rng.standard_normal(len(t)).astype(np.float32),300,7000); return (x*np.exp(-t*34)*2.6+np.sin(2*np.pi*np.cumsum(90+420*np.exp(-t*45))/SR)*np.exp(-t*16)*1.1).astype(np.float32)
def chew(d,g=.5): [None for _ in ()]; return None
def sq(t0,d,step=BT_,g=.22): [F(t0+i*step,squeak(230+40*(i%3),.10),g) or F(t0+i*step+.02,plop(),g*1.3) for i in range(int(d/step))]
for w in J['bub']: F(w-.42,stretch(.42),.45); F(w-.01,bpop(),1.)
F(c['h2'],stretch(1.22),.55); F(c['a1']-.01,bpop(),1.1)
seg(c['i1'],c['i2'],lambda x:lp(x,1200)*1.1,.05); seg(c['i2']+.05,c['e1']-.40,lambda x:lp(x,380)*.55,.05)
for k in list(c)[1:]:
    if k not in('a1','b1','c1','d1','e1','i2','zq','h2'): F(c[k]-.12,whoosh(.24),.16)
F(0,groan(1.2,74),.40); [F(.08+i*.2,squeak(260+50*i,.16),.20) for i in range(5)]; [F(.1+i*.25,plop(),.35) for i in range(4)]
def crank(k,n,dt): [F(c[k]+i*.06,click(),1.) for i in range(5)]; [F(c[k]+.08+.30+i*dt,pop(),.9) or F(c[k]+.10+.30+i*dt,ding(76+[0,2,4,7,9][i%5]+12*(i//5)//1,.35),.20) for i in range(n)]
crank('a1',1,.05); crank('b1',5,.09); crank('c1',10,.075); crank('d1',15,.06)
[F(c['a2']+.02+i*BT_,ding(91,1.1),.42) for i in range(5)]; [F(c['a2']+.22+i*BT_,ding(88,.7),.20) for i in range(4)]
F(c['a3']+.02,spray(2.),.50); F(c['a3']+.02,fall(2.),.50); F(c['a3'],rumble(2.),.4); [F(c['a3']+.1+i*.15,plop(),.45) for i in range(12)]; F(c['a3']+.25,groan(.9,190),.14)
[F(c['a4']+.05+i*BT_,thud(140,.05),.7) for i in range(4)]; [F(c['a4']+.08+i*BT_,ding(95,.2),.15) for i in range(4)]; F(c['a4']+.25,spray(2.1),.28); [F(c['a4']+.4+i*.17,plop(),.28) for i in range(12)]; F(c['a4']+2.35,slide(520,170,.8),.35); F(c['a4']+2.95,thud(120,.08),.9)
sq(c['b2'],1.2); [F(c['b2']+.05+i*.10,tick(),.7) for i in range(11)]
[F(c['b3']+i*BT_,squeak(150,.16),.30) or F(c['b3']+.2+i*BT_,thud(180,.05),.9) for i in range(5)]; F(c['b3']+.5,groan(1.3,80),.16)
b0=c['b4']; [F(np.ceil(b0/BT_+i)*BT_,thud(70,.16),1.9) or F(np.ceil(b0/BT_+i)*BT_,ding(67,.4),.22) for i in range(4)]
[F(c['b5']+.02*i,pop(),.35) for i in range(0,30,2)]; t1=P_['D']['b3']*.61+.30; [F(c['b5']+t1+i*.055,ding(72+[0,4,7,12][i%4]+(i//4)*2,.35),.16) for i in range(19)]; F(c['b5']+.7,groan(1.6,70),.12); [F(c['b5']+.5+i*.17,squeak(260+40*(i%4),.08),.12) for i in range(8)]; [F(c['b5']+1.95+i*.024,pop(),.7) for i in range(0,30,2)]
[F(c['c2']+.60+i*.066,xyl(90+(i*5)%9,.12),.30) for i in range(27)]; [F(c['c2']+.47+i*.25,plop(),.9) for i in range(3)]; F(c['c2']+1.0,groan(1.2,110),.18)
[F(c['c3']+.05+i*.14,munch(),.55) for i in range(7)]; F(c['c3']+.85,stretch(1.),.35); [F(c['c3']+1.0+i*.13,plop(),.30) for i in range(8)]; F(c['c3']+1.75,burp(),.45)
F(c['c4']+.02,ding(79,.9),.28); F(c['c4']+.05,squeak(300,.3),.22); F(c['c4']+.45,burp()*1.,.0); F(c['c4']+.45,(lambda t:(np.sign(np.sin(2*np.pi*np.cumsum(92+22*np.sin(2*np.pi*9*t)-26*t)/SR))*.30*np.minimum(1,t/.02)*np.minimum(1,(1.-t)/.15)*(.75+.25*np.sin(2*np.pi*27*t))).astype(np.float32))(tt(1.)),.85); F(c['c4']+.95,groan(.8,200),.18)
[F(c['d2']+.12+i*.055,click(),.7) for i in range(15)]; sq(c['d2'],1.); F(c['d2']+1.05,stretch(.9),.35); F(c['d2']+2.15,bpop(),.7)
F(c['d3']+.02,slide(180,420,.22),.4); F(c['d3']+.24,bpop(),.7); F(c['d3']+.24,spray(1.85),.6); F(c['d3']+.24,fall(1.85),.6); F(c['d3']+.2,rumble(1.8),.5)
[F(c['d4']+i*BT_,whoosh(.3),.45) or F(c['d4']+i*BT_+.30,thud(95,.12),1.3) for i in range(8)]; [F(c['d4']+.15+i*.23,ding(74+i,.2),.20) for i in range(12)]; F(c['d4']+1.2,flush(1.8),.28)
[F(c['i1']+.3+i*.33,squeak(420+90*i,.10),.18) for i in range(5)]; [F(c['i1']+.2+i*BT_,tick(),.6) for i in range(5)]
F(c['i2']+.10,click(),3.); F(c['i2']+.10,thud(60,.3),1.8); F(c['i2']+.24,click(),2.4); F(c['i2']+.95,squeak(620,.35),.30)
[F(c['e1']+.22+i*.026,xyl(72+[0,2,4,7,9,12,14][i%7]+(i//7)*2,.10),.26) for i in range(49)]; F(c['e1'],boom()*.7,.7)
[F(c['e2']+.44+i*.090,gulp(),.55) for i in range(17)]; F(c['e2']+.3,stretch(1.6),.22); F(c['e2']+1.95,burp(),.4)
[F(c['e3']+.05+i*.227,squeak(900+160*(i%2),.06),.16) or F(c['e3']+.05+i*.227,thud(210,.04),.5) for i in range(9)]; [F(c['e3']+.72*i+.02,ding(84+4*i,.5),.25) for i in range(3)]; F(c['e3']+2.9,whoosh(.35),.4)
[F(c['e4']+.35+i*.055,plop(),.50) for i in range(24)]; F(c['e4']+.1,stretch(1.4),.30); F(c['e4']+1.55,boom()*.8,1.); F(c['e4']+1.6,groan(1.2,52),.40)
[F(c['e5']+.05+i*.35,stretch(.33),.32) for i in range(6)]; F(c['e5']+.1,groan(1.8,95),.14); F(c['e5']+2.05,bpop(),1.3); F(c['e5']+2.08,slide(300,900,.25),.35); F(c['e5']+2.28,thud(60,.2),2.); F(c['e5']+2.60,boing(.6),.55)
sq(c['zq'],2.1,g=.16); F(c['zq']+2.18,gulp(),2.6); F(c['zq']+2.75,plop(),1.0); F(c['zq']+2.8,boing(.5),.35); F(END-.42,groan(.4,120),.35); F(END-.40,squeak(500,.3),.25)
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>2.9)&(q<42); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<2.7,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<2.6))-db(m2,mk&(q<2.6)),1),'music in gaps',round(db(m2,(d<.2)&(q>3)&(q<42)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
