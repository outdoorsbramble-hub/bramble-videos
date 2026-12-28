"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; S=Mix(END,J['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=np.pad(m,(0,max(0,n-len(m))))[:n]
def seg(a,b,f,x=.03):
    "cross-fade a filtered copy of the music in between a and b"
    global m
    t=np.arange(n)/SR; w=np.clip((t-a)/x,0,1)*np.clip((b-t)/x,0,1); m=(m*(1-w)+f(m)*w).astype(np.float32)
P=json.load(open(EP+'/plan.json')); Bt=.4583333333; T0={n_:(x[1]+0)*Bt for x in P['shots'] for n_ in [x[0]]}; EN={x[0]:x[2]*Bt for x in P['shots']}
OLD=dict(h1=0,h2=4,h3=6,h4=8,a1=12,a2=16,a3=20,a4=24,a5=30,a6=34,a7=38,a8=43,a9=47,a10=50,a11=55,a12=58,a13=64,a14=68,a15=72,b1=72,a16=78,a17=80,a18=83,a19=86,a20=93,a21=97,a22=101,a23=108,a24=116); C_={x[0]:(OLD[x[0]]+x[3])*Bt for x in P['shots']}   # C_ = the moment T=0 of each shot
bl=C_['a22']+2.35
seg(T0['a9'],EN['a9']-.05,lambda z:lp(z,300,4)*1.5)      # everything sounds muffled
seg(bl-1.25,bl-.02,lambda z:z*0)                          # sound stops being sound
seg(bl,EN['a22'],lambda z:lp(z,240,4)*.8)
def ding(k=84,d=.7): return xyl(k,d)+.5*xyl(k+12,d)
def clap(): x=rng.standard_normal(int(.16*SR)).astype(np.float32); return bp(x,900,4200)*env(len(x),.001,.04)*1.1
def boom(): t=tt(1.8); return (np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*9))/SR)*np.exp(-t*2.4)*1.3).astype(np.float32)+lp(rng.standard_normal(len(t)).astype(np.float32),1400)*np.exp(-t*3.2).astype(np.float32)*1.6
def tinn(d): t=tt(d); return (np.sin(2*np.pi*5200*t)*np.minimum(1,t/.05)*np.exp(-t*1.4)*.16).astype(np.float32)
def cluck(f=520): return np.concatenate([quack(f,.07),np.zeros(int(.04*SR),np.float32),quack(f*1.25,.11)])
for w in J['whip']: S.fx(w-.17,whoosh(.36),.75)
def knob(t,k=6): [S.fx(t+i*.045,click(),1.) for i in range(k)]
c=C_
S.fx(0,rumble(2.8),.9); S.fx(0,spray(2.7),.10); [S.fx(.05+i*.17,squeak(420+30*(i%4),.1),.09) for i in range(15)]
[S.fx(T0['h2']+.1+i*.09,click(),.9) for i in range(12)]; S.fx(c['h3']+.1,pop(),1.); S.fx(T0['h4'],rumble(1.7),.5); [S.fx(T0['h4']+.25+i*.12,tick(),.35) for i in range(12)]
knob(c['a1']+.15,3); S.fx(c['a1']+.1,thud(90,.12),1.); S.fx(c['a3']+.03,pop(),.8); knob(c['a4']+.05); [S.fx(c['a4']+.15+i*.034,thud(120-1.5*i,.06),.45) for i in range(25)]
e4,e7,e23=json.load(open(EP+'/delays.json')); S.fx(c['a4']+e4,pop(),.9); S.fx(c['a7']+e7,pop(),.9)
for x in(.1,.95,1.8): S.fx(c['a5']+x,slide(300,520,.4),.18); S.fx(c['a5']+x+.42,slide(520,300,.4),.18)
for x in(.12,1.0,1.87): S.fx(c['a6']+x,slide(190,310,.42),.22); S.fx(c['a6']+x+.42,slide(310,190,.42),.22)
knob(c['a7']+.08); S.fx(c['a7'],rumble(1.1),1.)
for i in range(9): S.fx(c['a8']+.78+i*.08,pizz(88-(i*5)%17,.3),.6); S.fx(c['a8']+.78+i*.08,click(),.9)
S.fx(c['a9'],plop(),.7); S.fx(c['a9']+.05,tinn(2.),.5); knob(c['a10']+.08); S.fx(c['a10'],rumble(1.8),1.1); [S.fx(c['a10']+.08+i*.045,thud(95,.05),.35) for i in range(24)]
for i,x in enumerate((.1,.35,.57)): S.fx(c['a11']+x,slide(520-60*i,140,.45),.35); S.fx(c['a11']+x+.45,plop(),.5)
S.fx(T0['a12']+.05,cluck(),.45); S.fx(c['a12']+1.3,slide(200,330,.25),.25); S.fx(c['a12']+2.3,cluck(600),.5)
[S.fx(T0['a13']+.05+i*.41,heart(),.5) for i in range(int((c['a14']+.85-T0['a13'])/.41))]; L=c['a14']+.86; S.fx(L,pop(),1.1); t_=tt(.9); S.fx(L+.03,(bp(sg.sawtooth(2*np.pi*np.cumsum(420-230*t_/.9+35*np.sin(2*np.pi*23*t_))/SR).astype(np.float32),250,2600)*np.minimum(1,(.9-t_)/.1)).astype(np.float32),.12)
S.fx(c['a15']+.25,click(),1.); S.fx(c['a15']+.27,pop(),.5); S.fx(c['b1']+1.0,pop(),.8); S.fx(c['b1']+1.03,slide(420,200,.4),.2); S.fx(c['b1']+2.4,click(),1.); S.fx(c['b1']+2.45,ding(84,.8),.3); knob(T0['a16']+.15,12)
S.fx(c['a17'],thud(48,.3),1.); [S.fx(c['a18']+.70-.36*i,thud(44,.2),1.) for i in range(1,8)]; S.fx(c['a18']+.70,thud(150,.08),2.); S.fx(c['a18']+.70,clap(),1.6); S.fx(c['a18']+.72,tinn(.8),.6)
S.fx(c['a19']+.05,boom(),.8); S.fx(c['a19']+1.02,boom()*.8,.7); [S.fx(c['a19']+x,slide(330+60*i,250+40*i,.4),.2) for i,x in enumerate((1.05,1.15,1.25))]
[S.fx(c['a20']-.1+.07*i,plop(),.45) for i in range(10)]; S.fx(bl-1.35,slide(420,90,1.3),.35); S.fx(bl-1.05,plop(),.3)
S.fx(bl,boom(),2.6); S.fx(bl+.04,fall(1.1),.45); S.fx(bl+.06,slide(300,1900,.7),.35); [S.fx(bl+.4+i*.08,thud(130,.05),.4) for i in range(8)]; S.fx(bl+.5,tinn(1.4),.6)
S.fx(c['a23']+.1,plop(),.5); knob(c['a23']+.8,9); S.fx(c['a23']+2.45+e23,plop(),.6); [S.fx(T0['a24']+.4+i*.33,click(),.45) for i in range(13)]
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>7.4)&(q<bl-2)&~((q>T0['a9'])&(q<EN['a9']))&~((q>T0['a13'])&(q<T0['a17'])); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<7.3,1.9,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<7))-db(m2,mk&(q<7)),1),'music in gaps',round(db(m2,(d<.2)&(q>7.4)&(q<bl-2)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
