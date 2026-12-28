import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP); r=random.Random(5); BT=60/126
def ding(m=84,d=.7): return xyl(m,d)+.5*xyl(m+12,d)
# ---- one dance tune on one beat grid from t=0 (the pictures pump on the same grid); more layers = more speakers
def kick(): t=tt(.24); return (np.sin(2*np.pi*np.cumsum(48+130*np.exp(-t*38))/SR)*np.exp(-t*13)).astype(np.float32)*1.2
def clap(): x=rng.standard_normal(int(.16*SR)).astype(np.float32); return bp(x,900,4200)*env(len(x),.001,.04)*1.1
def saw(m,d,cut=900): t=tt(d); f=hz(m); return lp((sg.sawtooth(2*np.pi*f*t)+.7*sg.sawtooth(2*np.pi*f*1.006*t)).astype(np.float32),cut,2)*np.minimum(1,t/.006).astype(np.float32)*np.minimum(1,(d-t)/.03).astype(np.float32)*.42
def lead(m,d): t=tt(d); f=hz(m); return ((np.sign(np.sin(2*np.pi*f*t))*.22+np.sin(2*np.pi*f*t)*.3)*np.exp(-t*7)*np.minimum(1,t/.004)).astype(np.float32)
RT=[45,41,48,43]; HK=[0,None,7,12,None,10,7,None,5,None,7,10,None,7,5,3]
tune=np.zeros(S.n+SR,np.float32); bass=np.zeros_like(tune); drums=np.zeros_like(tune)
def put(b,at,x,g): a=int(at*SR); e=min(len(b),a+len(x)); b[a:e]+=x[:e-a]*g
for i in range(int(J['END']/BT*4)):
    t=i*BT/4; bar=(i//16)%4; root=RT[bar]
    if i%4==0: put(drums,t,kick(),.95)
    if i%8==4: put(drums,t,clap(),.45)
    if i%4==2: put(drums,t,shak(),.4)
    if i%4!=0: put(bass,t,saw(root,BT/4*.95),.62)
    q=HK[i%16]
    if q is not None: put(tune,t,lead(root+24+q,.26),.55)
    if i%8==6: [put(tune,t,saw(root+24+c,.16,2600),.25) for c in(0,3 if bar==0 else 4,7)]
def lay(a,b,gt,gb,gd,flt=None,fade=.05):
    i,j=int(a*SR),int(b*SR); x=tune[i:j]*gt+bass[i:j]*gb+drums[i:j]*gd
    if flt=='tin': x=bp(x,450,3800)*1.5
    if flt=='muf': x=lp(x,330,4)*1.7
    if flt=='far': x=lp(x,700,3)*.9
    n=len(x); f=np.minimum(1,np.minimum(np.arange(n),np.arange(n)[::-1])/(fade*SR)); S.m(a,x*f.astype(np.float32),1.)
lay(0,2.7,.8,1.,1.1); lay(2.85,5.9,.6,.2,.25,'tin'); lay(6.0,8.2,.65,.6,.55); lay(8.75,13.9,.7,.85,.9)
lay(14.4,15.7,.8,1.1,1.1); lay(15.7,19.1,.35,.9,.9); lay(19.1,21.2,.8,1.1,1.1,'muf'); lay(21.2,22.55,.8,1.15,1.15); lay(22.55,24.4,.2,.8,.8,'far'); lay(26.5,28.4,.95,1.,1.05)
lay(28.4,31.35,.1,1.35,1.2,'far'); lay(35.4,36.65,.9,1.2,1.2); lay(36.65,38.6,.15,1.2,1.3,'far'); lay(42.7,44.48,.9,1.25,1.25); lay(45.4,46.45,.2,1.2,1.3,'far'); lay(47.35,48.5,.9,1.2,1.2); lay(51.3,55.8,.55,.4,.4,'far',.5); S.mu[int(51.3*SR):int(55.8*SR)]*=.45; lay(55.8,58.2,.95,1.,1.05)
for c in J['cuts']: S.fx(c-.14,whoosh(.28),.2)
def snap(): return click()*1.1+np.pad(xyl(r.choice((91,93,96,98)),.12),(0,0))[:len(click())]*0 
def twang(m): return pizz(m,.3)
def crick(d): t=tt(d); return (np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t)>.2)*(np.sin(2*np.pi*1.5*t)>.1)*.10).astype(np.float32)
def tinn(d): t=tt(d); return (np.sin(2*np.pi*5200*t)*np.minimum(1,t/.05)*np.exp(-t*1.4)*.16).astype(np.float32)
def boom(): t=tt(1.8); return (np.sin(2*np.pi*np.cumsum(38+60*np.exp(-t*9))/SR)*np.exp(-t*2.4)*1.3).astype(np.float32)+lp(rng.standard_normal(len(t)).astype(np.float32),1400)*np.exp(-t*3.2).astype(np.float32)*1.6
# 1 hook: wind, wobble
S.fx(0,spray(2.6),.16); S.fx(0,slide(180,520,.5),.3); [S.fx(.05+i*.17,squeak(420+30*(i%4),.1),.12) for i in range(14)]
# 2-5
S.fx(2.98,thud(90,.12),1.2); S.fx(3.0,boing(.3),.25)
for i in range(10): S.fx(6.15+i*.085,thud(110-4*i,.09),.95); S.fx(6.16+i*.085,xyl(67+[0,2,4,7,9][i%5]+12*(i//5),.2),.3)
for i in range(0,100,3): S.fx(8.48+i*.0105,thud(120-.5*i,.06),.5)
S.fx(8.2,slide(900,300,.5),.2); S.fx(9.55,thud(50,.25),1.1)
for x in(10.75,11.7,12.7): S.fx(x,slide(300,190,.5),.28); S.fx(x+.45,slide(190,310,.5),.28)
# 6-8 a thousand; threads
S.fx(13.95,rumble(1.),1.); S.fx(14.0,slide(120,700,.55),.35); S.fx(14.5,thud(48,.3),1.2)
for i in range(12): S.fx(17.3+i*.11,twang(88-(i*5)%17),.6); S.fx(17.3+i*.11,click(),.9)
S.fx(19.15,plop(),.7); S.fx(19.2,tinn(1.9),.6)
# 9-11
S.fx(21.0,rumble(1.4),1.1); [S.fx(21.2+i*.04,thud(95,.05),.35) for i in range(24)]
for i,x in enumerate((23.1,23.45,23.8)): S.fx(x,slide(520-60*i,140,.55),.4); S.fx(x+.55,plop(),.6)
[S.fx(24.6+i*.3,tick(),.35) for i in range(5)]; S.fx(24.9,sting([45,48,52],1.4),.35)
def cluck(f=520): return np.concatenate([quack(f,.07),np.zeros(int(.04*SR),np.float32),quack(f*1.25,.11)])
S.fx(26.55,cluck(),.45); S.fx(27.75,cluck(560),.6); S.fx(28.05,cluck(620),.5)
# 12-13 lungs
[S.fx(28.5+i*.12,squeak(260+20*(i%3),.08),.14) for i in range(23)]; S.fx(28.5,rumble(2.9),.8)
S.fx(31.36,pop(),1.2); t_=tt(1.15); S.fx(31.4,(bp(sg.sawtooth(2*np.pi*np.cumsum(420-230*t_/1.15+35*np.sin(2*np.pi*23*t_))/SR).astype(np.float32),250,2600)*np.minimum(1,(1.15-t_)/.1)).astype(np.float32),.13); S.fx(31.4,spray(1.2),.04)
S.fx(32.95,click(),1.); S.fx(32.97,pop(),.5); S.fx(32.8,slide(180,420,.8),.22); S.fx(33.65,ding(84,.8),.45); S.sec(33.4,35.3,'tip',0)
# 14-16
S.fx(35.45,slide(200,900,.7),.3); [S.fx(35.45+i*.03,pop(),.15) for i in range(24)]
for i in range(5): S.fx(36.7+i*.40,thud(44,.22),1.3)
S.fx(36.7,slide(160,760,1.95),.32); S.fx(38.63,thud(150,.08),2.2); S.fx(38.63,clap(),1.8); S.fx(38.65,tinn(.8),.8)
S.fx(39.4,fall(3.3),.10); S.fx(39.42,boom(),1.0); S.fx(40.35,boom()*.8,.9); [S.fx(x,slide(330+60*i,250+40*i,.4),.28) for i,x in enumerate((40.45,40.55,40.65))]; [S.fx(39.5+i*1.1,squeak(150,.5),.08) for i in range(3)]
# 17-19 sound breaks
S.fx(42.7,rumble(1.8),1.2); S.fx(42.8,slide(90,420,1.65),.35); [S.fx(42.62+.07*i,plop(),.5) for i in range(10)]; S.fx(44.48,thud(60,.2),1.); S.fx(44.48,clap(),1.3); [S.fx(44.49+.035*i+.02*r.random(),xyl(r.choice((88,91,95,98,100,103)),.3),.42*(1-i/26)) for i in range(20)]
S.fx(45.45,slide(240,980,1.0),.25); S.fx(46.45,click(),1.4); S.fx(46.47,tinn(.8),.5)
S.fx(48.5,slide(420,150,.45),.35); S.fx(48.95,plop(),.4); S.fx(49.1,slide(90,55,.6),.4)
S.fx(49.72,boom(),2.6); S.fx(49.74,fall(1.2),.5); S.fx(49.78,slide(300,1900,.9),.4); [S.fx(50.35+i*.09,thud(130,.05),.4) for i in range(8)]; S.fx(50.4,tinn(1.6),.8)
# 20-21
S.fx(51.0,crick(4.7),.7); S.fx(53.75,plop(),.8); S.fx(54.4,ding(79,.8),.25)
S.fx(55.85,cluck(),.5); S.fx(57.05,cluck(600),.45); S.fx(57.27,pop(),1.1); S.fx(57.38,thud(120,.06),.9); S.fx(57.5,boing(.4),.4)
S.write()
