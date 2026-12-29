"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; S=Mix(END,J['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=np.pad(m,(0,max(0,n-len(m))))[:n]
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
for k in ('h2','j2','j3','j4','j5','k2','k3','k4','g2','g3','g4','r2','r3','r4','m2','m3','m4','m5'): F(c[k]-.12,whoosh(.24),.18)
F(0,fire(1.9),.55); F(0,groan(1.6,95),.2); F(c['h2'],alarm(1.75),.35); F(c['h2'],fire(1.8),.4)
F(c['j1']+1.75,crunch(),1.3); [F(c['j1']+2.0+i*.24,munch(),.4) for i in range(3)]; F(c['j1']+2.75,ding(84,.7),.3)
for i,x in enumerate((.55,.83,1.11)): F(c['j2']+x-.35,slide(900,300,.32),.2); [F(c['j2']+x+j*.37,click(),1.2) for j in range(3)]; F(c['j2']+x,boing(.25),.3); F(c['j2']+x,ding(88+i*3,.4),.25)
F(c['j3']+.12,alarm(2.1),.6); F(c['j3']+.1,fire(2.1),.35)
F(c['j4']+.35,slide(300,1100,.7),.25); [F(c['j4']+.5+i*.11,ding(76+[0,4,7,12,16][i%5],.5),.16) for i in range(16)]; [F(c['j5']+.1+i*.22,ding(79+[0,4,7,12][i%4],.7),.13) for i in range(8)]
def eatfx(k,te): F(c[k]+te,crunch(),1.3); [F(c[k]+te+.15+i*.2,munch(),.4) for i in range(2)]
eatfx('k1',1.15); F(c['k1']+1.75,slide(400,2200,.7),.3); F(c['k1']+1.8,spray(.9),.3); F(c['k1']+1.85,groan(.8,120),.2)
F(c['k2']+.2,slide(180,900,1.4),.3); [F(c['k2']+.25+i*.09,tick(),.4) for i in range(14)]; F(c['k2']+1.6,pop(),1.3); F(c['k2']+1.6,ding(91,.8),.5); F(c['k2']+1.62,spray(.6),.3)
[F(c['k3']+i*.277,heart(),.75) for i in range(5)]; [F(c['k3']+i*.12,thud(120,.04),.4) for i in range(11)]
F(c['k4']+.2,spray(2.3),.35); F(c['k4']+.2,fall(2.4),.2); [F(c['k4']+.5+i*.19,plop(),.35) for i in range(11)]
eatfx('g1',.75); F(c['g1']+1.2,gulp(),1.2); F(c['g2'],fire(1.75),.6); F(c['g2'],rumble(1.8),.6); [F(c['g2']+.1+i*.35,plop(),.4) for i in range(5)]
F(c['g3']+.35,alarm(.95),.3); F(c['g3']+.2,groan(1.2,62),.4); [F(c['g3']+1.45+i*.28,slide(260+30*i%90,520,.2),.25) for i in range(11)]; [F(c['g3']+1.5+i*.28,squeak(420,.12),.2) for i in range(11)]; F(c['g3'],rumble(4.4),.6)
F(c['g4']+.5,groan(.5,70),.35); F(c['g4']+1.05,fire(2.1),1.); F(c['g4']+1.05,boom(),1.); F(c['g4']+1.1,slide(200,900,.35),.35)
F(c['r1']+.1,boom()*.7,.8); [F(c['r1']+.2+i*.42,heart(),.4) for i in range(4)]
[F(c['r2']+.05+i*.13,clap(),.12) for i in range(9)]; eatfx('r2',1.05); F(c['r2']+1.55,ding(84,.6),.4); [F(c['r2']+1.5+i*.06,clap(),.2) for i in range(6)]
F(c['r3']+.2,rumble(1.),.9); F(c['r3']+1.3,boom(),2.2); [F(c['r3']+x,zapp(),1.1) for x in(1.3,1.6,1.92,2.25)]; F(c['r3']+1.45,tinn(1.3),.6)
[F(c['r4']+.1+i*.45,heart(),.55) for i in range(10)]; F(c['r4']+1.25,slide(500,170,1.),.3); [F(c['r4']+1.3+i*.3,squeak(260-15*(i%4),.28),.22) for i in range(9)]
[F(c['m1']+.25+i*.018*2,plop(),.4) for i in range(13)]; F(c['m1']+.9,thud(70,.15),1.)
[F(c['m2']+.5+i*.12,plop(),.6) for i in range(5)]; F(c['m2']+.55,alarm(.9),.3); F(c['m2']+.9,groan(1.2,58),.5); [F(c['m2']+1.05+i*.12,boing(.25),.2) for i in range(5)]
F(c['m3']+.1,groan(.5,80),.35); F(c['m3']+.72,burp(.6),1.1); F(c['m3']+1.2,burp(.5),.9); F(c['m3']+.75,fall(1.),.22)
F(c['m4']+.1,slide(120,420,.85),.35); zz=tt(.4); F(c['m4']+.93,(bp(rng.standard_normal(len(zz)).astype(np.float32),500,5000)*np.exp(-zz*7)*2.2).astype(np.float32),.9); F(c['m4']+.95,thud(90,.2),1.6); F(c['m4']+1.0,tinn(1.),.4)
[F(c['m5']+.15+i*.9,ding(81,.25),.22) for i in range(5)]; [F(c['m5']+1.0+i*.075,click(),1.) for i in range(22)]; F(c['m5']+2.7,ding(88,.9),.45)
F(c['zq']+.1,pop(),.4)
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>3.8)&(q<36); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<3.6,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<3.5))-db(m2,mk&(q<3.5)),1),'music in gaps',round(db(m2,(d<.2)&(q>4)&(q<36)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
