"""voice + beat track (engine/beat/beat_music.py) + small story sounds. Voice 6-9 dB over the music (Built Like That rule)."""
import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); END=J['END']; S=Mix(END,J['VO'],EP); r=random.Random(5); n=S.n
m,_=librosa.load(EP+'/track.wav',sr=SR,mono=True); m=np.pad(m,(0,max(0,n-len(m))))[:n]
def seg(a,b,f,x=.03):
    "cross-fade a filtered copy of the music in between a and b"
    global m
    t=np.arange(n)/SR; w=np.clip((t-a)/x,0,1)*np.clip((b-t)/x,0,1); m=(m*(1-w)+f(m)*w).astype(np.float32)
seg(21.5,22.9,lambda z:lp(z,300,4)*1.5)                 # everything goes muffled
seg(47.45,48.62,lambda z:z*0)                           # sound stops being sound
seg(48.66,49.5,lambda z:lp(z,240,4)*.8)
def ding(k=84,d=.7): return xyl(k,d)+.5*xyl(k+12,d)
def clap(): x=rng.standard_normal(int(.16*SR)).astype(np.float32); return bp(x,900,4200)*env(len(x),.001,.04)*1.1
def boom(): t=tt(1.8); return (np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*9))/SR)*np.exp(-t*2.4)*1.3).astype(np.float32)+lp(rng.standard_normal(len(t)).astype(np.float32),1400)*np.exp(-t*3.2).astype(np.float32)*1.6
def tinn(d): t=tt(d); return (np.sin(2*np.pi*5200*t)*np.minimum(1,t/.05)*np.exp(-t*1.4)*.16).astype(np.float32)
def cluck(f=520): return np.concatenate([quack(f,.07),np.zeros(int(.04*SR),np.float32),quack(f*1.25,.11)])
for w in J['whip']: S.fx(w-.17,whoosh(.36),.75)
def knob(t,k=6): [S.fx(t+i*.045,click(),1.) for i in range(k)]
S.fx(0,rumble(1.9),.9); S.fx(0,spray(1.8),.10); [S.fx(.05+i*.15,squeak(420+30*(i%4),.1),.10) for i in range(11)]
[S.fx(1.9+i*.07,click(),.9) for i in range(11)]; S.fx(2.86,pop(),1.); S.fx(3.67,rumble(1.7),.5); [S.fx(3.9+i*.12,tick(),.35) for i in range(12)]
knob(5.65,3); S.fx(5.6,thud(90,.12),1.); S.fx(9.2,pop(),.8); knob(11.05); [S.fx(11.15+i*.0085*4,thud(120-1.5*i,.06),.45) for i in range(25)]; S.fx(12.35,pop(),.9)
for x in(13.85,14.7): S.fx(x,slide(300,520,.4),.22); S.fx(x+.42,slide(520,300,.4),.22)
for x in(15.7,16.55): S.fx(x,slide(190,310,.42),.25); S.fx(x+.42,slide(310,190,.42),.25)
knob(17.5); S.fx(17.4,rumble(.9),1.); S.fx(18.42,pop(),.9)
for i in range(9): S.fx(20.45+i*.08,pizz(88-(i*5)%17,.3),.6); S.fx(20.45+i*.08,click(),.9)
S.fx(21.55,plop(),.7); S.fx(21.6,tinn(1.3),.5); knob(23.0); S.fx(22.9,rumble(1.4),1.1); [S.fx(23.0+i*.045,thud(95,.05),.35) for i in range(22)]
for i,x in enumerate((25.25,25.5,25.72)): S.fx(x,slide(520-60*i,140,.45),.35); S.fx(x+.45,plop(),.5)
S.fx(26.6,cluck(),.45); S.fx(28.75,cluck(600),.5); S.fx(27.9,slide(200,330,.25),.25)
[S.fx(29.4+i*.41,heart(),.55) for i in range(6)]; S.fx(32.03,pop(),1.1); t_=tt(.9); S.fx(32.06,(bp(sg.sawtooth(2*np.pi*np.cumsum(420-230*t_/.9+35*np.sin(2*np.pi*23*t_))/SR).astype(np.float32),250,2600)*np.minimum(1,(.9-t_)/.1)).astype(np.float32),.16)
S.fx(33.25,click(),1.); S.fx(33.27,pop(),.5); S.fx(33.95,ding(84,.8),.35); knob(35.9,12)
S.fx(36.67,thud(48,.3),1.); S.fx(38.70,thud(150,.08),2.); S.fx(38.70,clap(),1.6); S.fx(38.72,tinn(.6),.6)
S.fx(39.5,boom(),.7); S.fx(40.45,boom()*.8,.7); [S.fx(x,slide(330+60*i,250+40*i,.4),.22) for i,x in enumerate((40.45,40.55,40.65))]
[S.fx(42.6+.07*i,plop(),.45) for i in range(10)]; S.fx(47.3,slide(420,90,1.3),.35); S.fx(47.6,plop(),.3)
S.fx(48.66,boom(),2.6); S.fx(48.7,fall(.9),.45); S.fx(48.72,slide(300,1900,.7),.35); [S.fx(49.0+i*.08,thud(130,.05),.4) for i in range(7)]; S.fx(49.2,tinn(1.4),.6)
S.fx(49.6,plop(),.5); knob(50.3,9); S.fx(51.95,plop(),.6); [S.fx(53.6+i*.33,click(),.5) for i in range(10)]
v=S.v; v=sosfilt(butter(2,85/(SR/2),'high',output='sos'),v).astype(np.float32); pr=sosfilt(butter(1,[2500/(SR/2),6000/(SR/2)],'band',output='sos'),v); v=v+.3*pr
act=(np.convolve((np.abs(v)>.02).astype(float),np.ones(int(.12*SR))/int(.12*SR),'same')>.05).astype(float); act=np.maximum(act,np.roll(act,-int(.06*SR))); st=64; o=np.zeros(len(act)//st+1); x=0
for i,a in enumerate(act[::st]): k=np.exp(-st/((.05 if a>x else .22)*SR)); x=a+(x-a)*k; o[i]=x
d=np.interp(np.arange(n),np.arange(len(o))*st,o); low=sosfilt(butter(2,[700/(SR/2),4500/(SR/2)],'band',output='sos'),m)
db=lambda z,mk:20*np.log10(np.sqrt((z[mk]**2).mean())+1e-9); mk=d>.8
m2=(m-.45*low*d)*(1-.54*d); q=t_=np.arange(n)/SR; body=mk&(q>5.6)&(q<47); G=10**((db(v,body)-7.5-db(m2,body))/20); m2=m2*G; m2=m2*np.where(q<5.45,1.9,1.)*np.where((q>44.3)&(q<46.4),.75,1.)
fx=S.s*.42*(1-.5*d); y=v+m2+fx; y[-int(.45*SR):]*=np.linspace(1,0,int(.45*SR)); print('voice over music',round(db(v,body)-db(m2,body),1),'dB; hook',round(db(v,mk&(q<5))-db(m2,mk&(q<5)),1),'music in gaps',round(db(m2,(d<.2)&(q>5.5)&(q<47)),1),'voice',round(db(v,mk),1))
y=np.tanh(y*1.5)/1.5; y/=np.abs(y).max()/.95; sf.write(EP+'/mix.wav',y.astype(np.float32),SR); subprocess.run(['ffmpeg','-v','error','-y','-i',EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',EP+'/mixn.wav'],check=True)
