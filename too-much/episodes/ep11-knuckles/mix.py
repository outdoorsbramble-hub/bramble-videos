"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; P_=json.load(open(EP+'/plan.json')); S=Mix(END,P_['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=m[int(1.75*SR):]; m=np.pad(m,(0,max(0,n-len(m))))[:n]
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
BT_=7/12
# ---- bone crack: three tiny snaps, a hollow body and a little air
def crk(g=1.,n=3,f=1.,seed=1):
    q=np.random.default_rng(seed); d=int(.32*SR); y=np.zeros(d,np.float32)
    for i in range(n):
        o=int((i*.017+q.uniform(0,.006))*SR); L=int(.05*SR); t=np.arange(L)/SR; x=q.standard_normal(L).astype(np.float32); z=bp(x,900*f,8500)*np.exp(-t*190)*(1.6-.3*i)+np.sin(2*np.pi*(430-60*i)*f*t)*np.exp(-t*85)*.9+np.sin(2*np.pi*1250*f*t)*np.exp(-t*140)*.5; y[o:o+L]+=z.astype(np.float32)
    t=np.arange(d)/SR; y+=(bp(q.standard_normal(d).astype(np.float32),300,2600)*np.exp(-t*26)*.16).astype(np.float32); return (y*g*1.5).astype(np.float32)
def crash(d=.9): t=tt(d); x=rng.standard_normal(len(t)).astype(np.float32); return (bp(x,120,2200)*np.exp(-t*7)*1.5+bp(x,1500,7000)*np.exp(-t*11)*.6+np.sin(2*np.pi*np.cumsum(50+90*np.exp(-t*20))/SR)*np.exp(-t*6)*1.3).astype(np.float32)
def creak(d=.7,f0=70,f1=190): t=tt(d); p=np.cumsum(f0+(f1-f0)*(t/d)**2+14*np.sin(2*np.pi*3.1*t))/SR; return (bp(((p%1)<.12).astype(np.float32)-.1,300,2800)*.55*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.03)).astype(np.float32)
def fw(d=1.2,seed=3): t=tt(d); q=np.random.default_rng(seed); x=q.standard_normal(len(t)).astype(np.float32); pops=(q.random(len(t))>.9992).astype(np.float32); return (bp(x,80,900)*np.exp(-t*9)*1.6+bp(np.convolve(pops,np.exp(-np.arange(300)/40),'same').astype(np.float32)*x,1800,9000)*np.exp(-t*2.6)*1.8).astype(np.float32)
def ratchet(a,b,n,g=.9):
    for i in range(n): u=i/(n-1); S.fx(a+(b-a)*(1-(1-u)**1.7),click(),g); S.fx(a+(b-a)*(1-(1-u)**1.7),thud(240,.03),.28*g)
def clunk(t,g=1.): S.fx(t,thud(95,.12),1.3*g); S.fx(t+.01,click(),2.*g); S.fx(t+.05,tinn(.35),.8*g)
def snore(d=1.15,up=True): t=tt(d); f=62+(18 if up else -10)*t/d; p=np.cumsum(f)/SR; return (bp((((p%1)*2-1)+.5*rng.standard_normal(len(t))).astype(np.float32),140,900)*np.sin(np.pi*t/d)**1.2*.55).astype(np.float32)
def buzz(d): t=tt(d); return ((np.sign(np.sin(2*np.pi*100*t))*.10+bp(rng.standard_normal(len(t)).astype(np.float32),2500,8000)*.10)*np.minimum(1,(d-t)/.02)).astype(np.float32)
def aww(f=300,d=.35): return quack(f,d)
B0=c['a1']
seg(c['e5']+.05,c['e6']-.05,lambda x:lp(x,420)*.55,.05); seg(c['e4'],c['e5'],lambda x:lp(x,1100)*.8,.08)
for k in c:
    if k not in('h1','h2','a1','b1','c1','d1','e1','e5','e6'): F(c[k]-.12,whoosh(.24),.13)
# hook
for i,x in enumerate((.25,.58,.92)): F(x,pop(),1.3); F(x,crk(.7,2,1.1,i+5),.9)
F(.02,rumble(1.6),.25); F(c['h2']+.02,creak(.80,60,240),1.0); F(c['h2']+.02,slide(260,900,.80),.20); F(c['h2']+.84,crk(1.,4,.8,2),2.2); F(c['h2']+.84,crash(.3),.5)
# one
t=c['a1']; F(t+.05,creak(.5,70,160),.6); F(t+BT_,crk(1.,3,1.,3),2.0); clunk(t+BT_+.16,.9); F(t+1.30,slide(420,760,.18),.22); [F(t+1.42+i*.17,squeak(620,.07),.12) for i in range(4)]
t=c['a2']; F(t+.25,creak(1.1,50,130),.8); F(t+.3,groan(1.5,80),.12); F(t+2.1,slide(220,700,.36),.28); F(t+2.45,plop(),1.8); F(t+2.47,ding(79,.8),.5)
t=c['a3']; F(t+.05,slide(900,300,.45),.18); F(t+BT_,pop(),2.0); F(t+BT_,crk(1.,3,1.2,7),1.3); [F(t+BT_*(1+i),fw(1.2,3+i),(1.25,.8,.8)[i]) for i in range(3)]; [F(t+BT_*(1+i)+.05,slide(1600,700,.3),.08) for i in(1,2)]
# two
t=c['b1']; F(t+.05,creak(.5,70,150),.6); F(t+BT_,aww(210,.22),.45); F(t+BT_+.02,spray(.18),.18); clunk(t+BT_+.16,.6); [F(t+1.36+i*.29,squeak(300+40*i,.16),.30) for i in range(3)]; [F(t+1.40+i*.29,creak(.18,90,140),.5) for i in range(3)]
t=c['b2']; [F(t+.15+i*.25,tick(),.9) for i in range(10)]; F(t+.75,slide(620,1500,1.9),.14); [F(t+.8+i*.3,plop(),.35) for i in range(6)]; F(t+2.64,pop(),1.1); F(t+2.66,ding(91,.5),.35)
# five a day
t=c['c1']; [F(t+.30+.29*i,crk(1.,3,.9+.07*i,20+i),1.7) for i in range(5)]; F(t+.60,bp(rng.standard_normal(int(.9*SR)).astype(np.float32),2500,9000)*env(int(.9*SR),.1,.5),.40); F(t+.75,aww(260,.18),.3); F(t+.95,aww(330,.18),.3)
t=c['c2']; r2=random.Random(4); [F(t+.15+i*.055+r2.uniform(-.015,.015),crk(1.,2,r2.uniform(.8,1.4),40+i),.42) for i in range(35)]
t=c['c3']; F(t+.55,slide(180,420,.35),.35); F(t+.62,boing(.5),.55); [F(t+.97+BT_*(i+.02),boing(.35),.35) for i in range(2)]; F(t+2.15,snore(1.1),.8)
# ten years
t=c['d1']; ratchet(t+.25,t+2.18,46,.9); [F(t+.25+.1664*i,crk(1.,2,1.+.1*(i%3),60+i),.9) for i in range(12)]; F(t+.25,slide(200,800,1.95),.14); F(t+2.2,ding(84,1.),.7); F(t+2.2,ding(88,1.),.5); F(t+2.2,crash(.5),.5); F(t+2.55,slide(300,520,.3),.2)
t=c['d2']; F(t+.38,slide(160,500,.22),.5); F(t+.42,boing(.6),.7); F(t+.44,plop(),1.3)
t=c['d3']; F(t+.05,groan(.65,95),.30); F(t+.05,creak(.6,60,120),.6); F(t+.84,thud(60,.25),2.6); F(t+.86,crash(.35),.6); F(t+1.0,aww(480,.2),.3)
t=c['d4']; F(t+.05,creak(1.6,60,330),1.1); F(t+.1,slide(180,760,1.5),.26); F(t+.1,groan(1.4,120),.15)
t=c['d5']; F(t,creak(.55,160,420),1.); F(t+BT_,zap_ if 0 else crk(1.,4,.7,9),1.8); F(t+BT_,bp(rng.standard_normal(int(.25*SR)).astype(np.float32),500,5000)*env(int(.25*SR),.002,.06),1.1); F(t+BT_+.02,boing(.9),.6); F(t+BT_+.1,slide(900,240,.5),.3); F(t+1.45,slide(300,620,.25),.22); F(t+1.85,slide(700,260,.3),.26)
# 36,500
t=c['e1']; ratchet(t+.1,t+1.44,44,1.); [F(t+.1+.0833*3*i,crk(1.,2,.8+.05*i,80+i),1.0) for i in range(6)]; F(t+.1,slide(240,1100,1.34),.16); F(t+1.46,crash(.8),1.0); [F(t+1.46+i*.07,ding(84+[0,4,7,12,16][i],.9),.45) for i in range(5)]; F(t+1.48,fw(1.3,9),.9)
t=c['e2']; r2=random.Random(8); [F(t+.05+i*.15,aww(r2.choice((360,430,520,300)),.11),.22) for i in range(13)]
t=c['e3']; [F(t+BT_*i+.17,crk(1.,3,(1.25,1.,.8)[i],90+i),2.0) for i in range(3)]
t=c['e4']; F(t+.0,snore(1.1),1.2); F(t+1.17,snore(1.1,False),1.0); F(t+1.38,tick(),.8)
t=c['e5']; F(t+.58,buzz(.08),1.); F(t+.83,buzz(.08),1.); F(t+1.17,buzz(1.6),.42); F(t+1.17,thud(120,.1),.8); [F(t+1.3+i*BT_/2,heart(),.55) for i in range(5)]
t=c['e6']; [F(t+x,ding(k,1.),.75) for x,k in((.10,86),(.13,90),(1.22,88),(1.25,93))]; F(t+.1,fw(.9,11),.6); F(t+1.22,fw(.9,12),.6); [F(t+.35+i*BT_/2,crk(1.,2,1.5,120+i),.45) for i in range(6)]
t=c['e7']; [F(t+.02+i*.041+random.Random(i).uniform(0,.03),clap(),.34) for i in range(66)]; F(t+.1,sting([62,66,69,74]),.22)
t=c['e8']; [F(t+.02+i*.05,clap(),.14) for i in range(10)]; F(t+.55,whoosh(.2),.3); F(t+1.5,groan(.5,190),.14); F(t+1.55,squeak(300,.2),.14)
t=c['zq']; F(t+1.55,slide(500,300,.3),.12); F(t+2.6,creak(1.1,60,230),.7); F(END-.34,crk(1.,4,.8,2),2.2); F(END-.30,pop(),1.)
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>3.4)&(q<46); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<3.0,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<2.6))-db(m2,mk&(q<2.6)),1),'music in gaps',round(db(m2,(d<.2)&(q>3)&(q<42)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
