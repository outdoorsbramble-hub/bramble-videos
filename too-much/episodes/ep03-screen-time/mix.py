import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP); r=random.Random(4)
def ding(m=84,d=.7): return xyl(m,d)+.5*xyl(m+12,d)
def ring(d,f=1850): t=np.arange(int(d*SR))/SR; return ((np.sin(2*np.pi*f*t)+.7*np.sin(2*np.pi*f*1.34*t)+.4*np.sin(2*np.pi*f*2.1*t))*(.55+.45*np.sign(np.sin(2*np.pi*17*t)))*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.05)*.35).astype(np.float32)
def snore(d=1.1): t=np.arange(int(d*SR))/SR; x=bp(rng.standard_normal(len(t)).astype(np.float32),120,900)*(.5+.5*np.sign(np.sin(2*np.pi*27*t))); return (x*np.sin(np.pi*t/d)**1.5*1.6).astype(np.float32)
def creak(d=.6): t=np.arange(int(d*SR))/SR; f=210+90*t/d+40*np.sin(2*np.pi*3*t); return lp((sg.sawtooth(2*np.pi*np.cumsum(f)/SR)*(np.sin(2*np.pi*23*t)>.1)).astype(np.float32),1800)*np.sin(np.pi*t/d).astype(np.float32)**.5*.5
def clocks(t0,dt,n,base=72,g=.42):
    sc=[0,2,4,7,9]
    for i in range(n): S.fx(t0+i*dt+.1,pop(),g); S.fx(t0+i*dt+.12,ding(base+12*(i//5%3)+sc[i%5],.4),g*.55)
# music: calm, with a breath after every step
S.m(0,sting([45,52,57,60,64,69]),1.); S.sec(.9,2.8,'tip'); S.sec(2.95,5.8,'tip',-3); S.sec(6.05,9.6,'bounce'); S.sec(10.3,14.7,'tip',2); S.sec(15.3,18.9,'tip',4); S.sec(19.5,22.4,'bounce',-3); S.sec(22.8,25.6,'tip',0); S.sec(28.4,32.6,'tip',-5); S.sec(33.4,36.8,'bounce',2); S.sec(37.3,39.1,'tip'); S.sec(41.0,41.8,'tip'); S.sec(45.15,45.8,'panic',5); S.sec(47.95,56.4,'bounce',5); S.sec(56.7,59.0,'tip',3); S.m(59.1,sting([48,55,60,64],.7),.8)
for c in (2.9,6,10.2,15.2,19.4,22.7,28.3,33.3,37.2,47.8,52.8,56.6): S.fx(c-.16,whoosh(.34),.28)
# hook: eyes pop square, slapped round again
S.fx(0,rumble(2.8),.3); [S.fx(x,boing(.55),.6) for x in(.5,.95)]; [S.fx(x,pop(),.8) for x in(.5,.95)]; S.fx(1.75,squeak(300,.25),.25); S.fx(4.4,thud(95,.12),1.); S.fx(4.42,squeak(520,.2),.4); [S.fx(x,plop(),.45) for x in(4.8,4.88)]; S.fx(5.1,slide(300,420,.18),.25)
# 1 hour
clocks(6.35,.1,1); S.fx(8.1,whoosh(.3),.3); S.fx(8.25,slide(400,900,.35),.2); S.fx(8.62,pop(),.7); S.fx(8.64,boing(.3),.35); S.fx(9.12,plop(),.8); S.fx(9.14,squeak(620,.16),.4); S.fx(9.45,quack(300,.18),.35)
# 3 hours: desert, creaky blink
clocks(10.6,.28,3); S.fx(10.2,spray(4.8),.05); [S.fx(12.9+.36*i,bp(rng.standard_normal(int(.12*SR)).astype(np.float32),900,4000)*env(int(.12*SR),.01,.05),.4) for i in range(6)]; S.fx(12.6,squeak(240,.5),.18)
S.fx(16.65,creak(.5),.5); S.fx(17.3,slide(240,180,.25),.2); S.fx(17.55,creak(.4),.55); S.fx(17.9,thud(80,.12),.8); S.fx(18.2,pop(),.6); S.fx(18.22,spray(.5),.3); S.fx(18.45,ding(88,.5),.3)
# 6 hours: neck
clocks(19.75,.14,6); S.fx(21.35,creak(.35),.3); S.fx(22.0,creak(.45),.35); S.fx(22.8,creak(.8),.3); S.fx(25.38,slide(1100,240,.36),.35); S.fx(25.75,thud(42,.55),1.5); S.fx(25.76,ring(.35,700),.3); S.fx(25.8,squeak(200,.35),.4); S.fx(26.4,groan(1.6,80),.4); S.fx(25.95,quack(380,.16),.4)
# 12 hours: the phone eats his sleep
clocks(28.55,.09,12,g=.36); S.fx(29.3,rumble(.7),.6); S.fx(29.85,thud(60,.2),.8)
for h in(30.35,31.05,31.75): S.fx(h-.5,slide(500,820,.4),.13); S.fx(h,munch(),.8); S.fx(h+.02,thud(110,.08),.6)
S.fx(32.02,gulp(),.7); S.fx(32.5,burp(.42),.75)
# 24 hours: the pile
clocks(33.55,.068,24,g=.32); [S.fx(33.55+x,boing(.3),.25) for x in(.45,.85,1.2,1.45,1.6)]; S.fx(35.9,groan(.9,95),.2)
# naps
S.fx(39.2,pop(),.7); S.fx(39.22,boing(.5),.5); S.fx(39.7,snore(1.0),.55); S.fx(40.75,pop(),.8); S.fx(40.76,slide(400,1200,.2),.4); S.fx(41.85,pop(),.7); S.fx(41.87,boing(.5),.5)
[S.fx(42.25+1.55*i,snore(1.05),.5) for i in range(2)]; S.fx(43.62,pop(),.6)
# alarms, collapse, last clock on the head
for i in range(4): S.fx(44.6,ring(.58,1500+260*i),.32)
S.fx(45.15,thud(45,.4),1.2); S.fx(45.2,slide(1000,200,.6),.45)
for i in range(26): S.fx(r.uniform(45.3,46.7),thud(r.uniform(90,190),.06),r.uniform(.3,.7)); S.fx(r.uniform(45.3,46.7),ding(r.choice((76,79,83,86,91)),.35),r.uniform(.12,.3))
S.fx(45.82,thud(42,.5),1.4); S.fx(45.85,boing(.7),.5); S.fx(46.35,slide(1300,500,.38),.3); S.fx(46.75,thud(130,.1),1.1); S.fx(46.76,ring(.4,2100),.5); S.fx(46.78,boing(.6),.5); [S.fx(47.0+.2*i,ding(95+i%2*3,.3),.14) for i in range(4)]
# seaside
S.fx(47.8,fall(11.9),.07); S.fx(48.35,slide(1200,400,.75),.2); S.fx(49.15,plop(),1.); S.fx(49.17,spray(.35),.4); S.fx(49.55,whoosh(.25),.3); S.fx(49.8,click(),.8); S.fx(50.15,slide(400,800,.28),.25); [S.fx(51.2+.07*i,xyl(84+q,.5),.4) for i,q in enumerate((0,4,7,12))]
S.fx(53.35,whoosh(.4),.3); S.fx(54.9,quack(330,.2),.3); S.fx(55.3,quack(300,.2),.25); S.fx(55.0,ding(79,.6),.2)
S.fx(56.7,boing(.4),.35); S.fx(57.1,pop(),.5); [S.fx(x,squeak(700,.12),.18) for x in(57.55,58.2)]; S.fx(58.0,plop(),.5); S.fx(58.96,quack(360,.2),.5)
S.write()
