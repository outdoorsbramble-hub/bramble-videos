import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP); r=random.Random(4)
def ding(m=84,d=.7): return xyl(m,d)+.5*xyl(m+12,d)
def bigquack(d=.42): return quack(165,d)*1.1
def step(g=1.): return thud(105,.05)*g
def steps(a,b,dt,g=.35,f=step):
    t=a
    while t<b: S.fx(t,f(),g*r.uniform(.8,1.1)); t+=dt
def crunch(): return bp(rng.standard_normal(int(.13*SR)).astype(np.float32),900,5000)*env(int(.13*SR),.01,.04)
def owl(): return np.concatenate([slide(390,360,.28)*.8,np.zeros(int(.1*SR),np.float32),slide(380,330,.5)])
def baa(d=.55): t=np.arange(int(d*SR))/SR; f=310*(1-.12*t/d)*(1+.05*np.sin(2*np.pi*15*t)); return bp((sg.sawtooth(2*np.pi*np.cumsum(f)/SR)*(.65+.35*np.sin(2*np.pi*15*t))).astype(np.float32),400,2600)*np.sin(np.pi*t/d).astype(np.float32)**.5*1.6
def twang(m=52): return pizz(m,.6)*1.0
def cheer(d): x=rng.standard_normal(int(d*SR)).astype(np.float32); t=np.arange(len(x))/SR; return (bp(x,500,1500)+.7*bp(x,1500,3800))*(.8+.2*np.sin(2*np.pi*5*t))*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.5)
def flags(t0,dt,n,g=.4,base=72):
    sc=[0,2,4,7,9]
    for i in range(n):
        if n>40 and i%2: continue
        S.fx(t0+i*dt+.08,pop(),g*.8); S.fx(t0+i*dt+.1,ding(base+12*(i//5%3 if n<=26 else i*3//n)+sc[i%5],.35),g*.55)
def wind(d): t=np.arange(int(d*SR))/SR; return bp(rng.standard_normal(len(t)).astype(np.float32),200,900)*(.6+.4*np.sin(2*np.pi*.35*t))*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)
# music, with a breath after every step
S.m(0,sting([45,52,57,60,64,69]),1.); S.sec(.7,2.5,'tip',-3); S.sec(2.7,5.4,'tip',-3); S.sec(5.75,9.0,'bounce',0); S.sec(9.5,11.7,'bounce',2); S.sec(11.9,14.1,'tip',2); S.sec(14.8,16.6,'bounce',4); S.sec(17.2,19.0,'tip',0); S.sec(19.6,22.9,'bounce',-3)
S.sec(23.4,25.0,'bounce',5); S.sec(26.6,28.9,'tip',4); S.sec(29.4,30.1,'tip',0); S.sec(32.7,33.1,'tip',0); S.sec(33.6,37.9,'bounce',-5); S.sec(38.4,41.1,'tip',-5); S.sec(41.3,43.3,'tip',-2); S.sec(46.4,50.2,'bounce',5); S.sec(50.5,52.05,'bounce',2); S.m(55.1,sting([48,55,60,64],.9),.8)
for c in (2.6,5.6,9.2,14.2,16.9,23.2,26.5,29.2,33.2,38.2,43.4,46.2,50.4): S.fx(c-.16,whoosh(.34),.28)
# hook: night, duck
S.fx(0,wind(5.6),.14); [S.fx(x,bigquack(.4),.8) for x in(.3,1.15)]; steps(.25,2.6,.525,.4); [S.fx(x,thud(48,.18),.8) for x in(.47,.95,1.42,1.9,2.37)]
S.fx(3.1,slide(180,260,.8),.12); S.fx(4.15,boing(.35),.3); S.fx(5.0,bigquack(.4),.8)
# 1 mile
steps(5.8,9.1,.475,.3); flags(6.15,.1,1,.6); [S.fx(x,xyl(m,.2),.2) for x,m in((6.9,91),(7.0,93),(8.5,91),(8.6,95))]; S.fx(8.45,baa(),.28)
# 5 miles
steps(9.4,11.7,.525,.35,crunch); flags(9.6,.2,5,.5); S.fx(11.75,squeak(620,.25),.5)
for i in range(4): h=11.75+i/1.9; S.fx(h,squeak(500+60*i,.14),.3); S.fx(h+.33,crunch(),.6); S.fx(h+.33,thud(90,.08),.5)
[S.fx(14.22+.24*i,squeak(420+30*(i%2),.2),.35) for i in range(3)]; S.fx(14.75,slide(200,720,.38),.4); S.fx(15.1,pop(),.6); S.fx(15.12,boing(.5),.4)
# 10 miles: feet
flags(17.25,.1,10,.42); S.fx(18.25,rumble(1.0),.5); S.fx(18.25,slide(140,430,1.0),.3); [S.fx(18.4+.2*i,squeak(240+45*i,.16),.22) for i in range(4)]
S.fx(19.25,thud(48,.4),1.4); S.fx(19.25,pop(),1.); S.fx(19.3,boing(.7),.5); S.fx(19.3,slide(500,1500,.5),.2); [S.fx(19.7+.24*i,squeak(330+40*(i%3),.1),.18) for i in range(6)]
S.fx(21.25,spray(.45),.3); S.fx(21.25,slide(700,220,.42),.35); S.fx(21.55,pop(),.7); S.fx(21.58,ding(84,.6),.4)
# 26 miles
flags(23.4,.045,26,.26); steps(23.3,25.0,.36,.35); S.fx(23.2,cheer(3.3),.17); S.fx(24.25,xyl(84,.4),.4); S.fx(24.25,spray(.3),.25); [S.fx(24.25+.08*i,xyl(84+q,.5),.35) for i,q in enumerate((0,4,7,12))]
S.fx(25.1,boing(.7),.55); [S.fx(25.45+.24*i,click(),.5) for i in range(4)]; S.fx(25.5,slide(260,150,.8),.2)
for x,m in((27.25,57),(27.65,52),(28.0,55),(28.3,48)): S.fx(x,twang(m),1.1); S.fx(x,crunch(),.4); S.fx(x+.02,squeak(700,.12),.25)
[S.fx(28.55+.12*i,plop(),.6) for i in range(4)]
# stairs
S.fx(29.3,groan(.9,85),.25); S.fx(30.18,ding(100,.3),.4); S.fx(30.2,slide(700,1500,.35),.4); S.fx(30.2,squeak(900,.4),.3); S.fx(30.85,slide(400,250,.2),.2)
for i,x in enumerate((31.3,31.65,32.0,32.35)): S.fx(x,thud(62+4*i,.16),1.2); S.fx(x+.02,squeak(420-40*i,.14),.4)
S.fx(32.65,groan(.5,75),.2)
# 100 miles
S.fx(33.2,wind(13.),.14); flags(33.55,.024,100,.26); steps(33.4,38.1,.625,.35); S.fx(36.2,owl(),.22)
steps(38.4,41.3,.6,.35); S.fx(39.4,owl(),.25); S.fx(40.4,slide(330,250,.5),.12)
for i,x in enumerate((41.15,41.45,41.7,41.9,42.05)): S.fx(x,pop(),.6); S.fx(x+.02,xyl(76-i*2,.3),.4)
S.fx(42.75,squeak(300,.2),.12)
S.fx(43.55,rumble(1.0),1.); S.fx(43.6,slide(90,300,.85),.45); S.fx(44.45,sting([53,57,60,65],1.2),1.6); S.fx(45.5,bigquack(.4),1.)
# garden: seven socks, blister shrinks
flags(46.65,.36,7,.5,79); [S.fx(46.75+.36*i,slide(500-35*i,330-25*i,.2),.14) for i in range(7)]; S.fx(49.4,pop(),.7); [S.fx(49.42+.06*i,xyl(88+q,.4),.3) for i,q in enumerate((0,4,7))]; S.fx(48.5,quack(420,.12),.2)
# the ride home
[S.fx(50.5+.4*i,thud(52,.12),.6) for i in range(4)]; S.fx(51.45,bigquack(.35),.8); S.fx(52.12,pop(),1.1); S.fx(52.12,spray(.5),.55); S.fx(53.62,slide(1300,260,.48),.45); S.fx(54.11,thud(44,.45),1.5); S.fx(54.14,squeak(260,.3),.4); S.fx(55.0,baa(.6),.45)
S.write()
