import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP); r=random.Random(5)
def ding(m=84,d=.7): return xyl(m,d)+.5*xyl(m+12,d)
def crunch(): n=int(.11*SR); return bp(rng.standard_normal(n).astype(np.float32),1200,6000)*env(n,.005,.035)
def cube(): return click()*1.2+.5*crunch()[:len(click())] if 0 else crunch()*.9
def cubes(t0,dt,n,g=.4,base=72):
    sc=[0,2,4,7,9]
    for i in range(n):
        if n>40 and i%3: continue
        S.fx(t0+i*dt+.06,crunch(),g*.7); S.fx(t0+i*dt+.07,xyl(base+12*(i//5%3 if n<30 else i*3//n)+sc[i%5],.3),g*.55)
def bubble(): return slide(r.uniform(240,360),r.uniform(520,800),.09)
def creak(d=.4): t=np.arange(int(d*SR))/SR; return bp(sg.sawtooth(2*np.pi*np.cumsum(170+70*t/d+20*np.sin(2*np.pi*9*t))/SR).astype(np.float32),300,2400)*np.sin(np.pi*t/d).astype(np.float32)**.5
def pfft(d=.4,f=95): t=np.arange(int(d*SR))/SR; g=sg.sawtooth(2*np.pi*np.cumsum(f*(1+.25*t/d+.05*np.sin(2*np.pi*19*t)))/SR).astype(np.float32)*(.6+.4*np.sign(np.sin(2*np.pi*41*t))); return bp(g.astype(np.float32),110,1300)*np.sin(np.pi*np.minimum(1,t/d)).astype(np.float32)**.5*1.8
def snore(d=.8): t=np.arange(int(d*SR))/SR; return bp(rng.standard_normal(len(t)).astype(np.float32),180,900)*(.5+.5*np.sign(np.sin(2*np.pi*26*t)))*np.sin(np.pi*t/d).astype(np.float32)*1.6
def smack(): return pop()*.8
# music: a breath after each step
S.m(0,sting([45,52,57,60,64,69]),1.); S.sec(.6,2.4,'panic',-5); S.sec(2.75,4.5,'bounce',0); S.sec(4.8,8.7,'tip',0); S.sec(9.2,13.2,'bounce',2); S.sec(13.5,16.15,'panic',2); S.sec(17.0,18.2,'tip',-3)
S.sec(19.8,21.2,'tip',3); S.sec(22.3,23.3,'panic',5); S.sec(23.6,27.3,'tip',-2); S.sec(27.7,30.9,'bounce',5); S.sec(33.7,35.7,'panic',-2); S.sec(35.9,38.1,'bounce',3); S.sec(38.3,40.4,'tip',5); S.sec(40.8,44.0,'tip',-4)
S.sec(44.4,46.9,'tip',-6); S.sec(47.2,50.3,'panic',-7); S.sec(51.8,55.3,'bounce',0); S.sec(55.7,57.2,'bounce',5); S.sec(58.45,59.0,'panic',3); S.m(59.35,sting([48,55,60,64],.8),.8)
for c in list(J['cuts']): S.fx(c-.16,whoosh(.32),.26)
# 1 hook
for x,a in((.0,130),(.42,110),(.84,85)): S.fx(x,slide(a*1.6,a*3.6,.28),.5); S.fx(x,creak(.3),.35); S.fx(x+.22,boing(.4),.35)
S.fx(.45,groan(.6,95),.35); S.fx(1.05,slide(300,620,.8),.18)
# 2 one cube
S.fx(2.72,crunch(),.8); S.fx(2.74,ding(84,.6),.4); S.fx(3.75,pop(),.3)
# 3 in the blood
[S.fx(4.7+i*.6,heart(),.38) for i in range(7)]; [S.fx(x,bubble(),.25) for x in(5.0,5.2,5.5,6.6,7.3)]; S.fx(7.7,ding(79,.6),.3)
# 4 nine
cubes(9.45,.13,9,.55); S.fx(9.15,spray(.7),.18); S.fx(10.95,ding(88,.4),.25); S.fx(11.5,slide(700,260,.4),.35); S.fx(11.6,boing(.5),.35); S.fx(12.5,groan(.5,110),.14)
# 5 twenty-five
cubes(13.55,.035,25,.4); S.fx(14.4,slide(200,1100,1.75),.35); [S.fx(14.5+i*.085,squeak(500+20*i,.07),.18) for i in range(20)]
# 6 nope
S.fx(16.22,slide(900,120,.55),.6); S.fx(17.05,slide(420,220,.75),.35); S.fx(18.05,slide(420,140,.3),.3); S.fx(18.32,thud(60,.2),1.1); S.fx(18.33,plop(),1.2); S.fx(18.35,spray(.3),.25); S.fx(18.75,snore(.75),.55)
# 7 a hundred
cubes(19.7,.0105,100,.33); S.fx(20.3,boing(.5),.2); S.fx(21.55,gulp(),.7); S.fx(22.25,whoosh(1.1),.9); [S.fx(22.4+.034*i,pop(),.35) for i in range(25)]; S.fx(23.1,gulp(),1.)
# 8 water
for i in range(6): S.fx(23.95+.16*i,slide(300+40*i,120,.3),.25); S.fx(24.1+.16*i,fall(3.3-.16*i),.16)
S.fx(24.0,rumble(3.4),.35); [S.fx(24.6+.27*i,r.choice((plop,bubble))(),.4) for i in range(11)]; [S.fx(x,gulp(),.55) for x in(24.9,25.6,26.3,27.1)]
# 9 germs
[S.fx(27.65+.11*i,munch(),.3) for i in range(0,12,2)]; [S.fx(x,boing(.25),.2) for x in(27.9,28.5,29.1,29.7,30.3)]; S.fx(28.95,burp(.5),.8); S.fx(29.6,burp(.38),.55); S.fx(30.25,burp(.55),.6); [S.fx(28.8+.12*i,bubble(),.28) for i in range(17)]
# 10 bathroom
S.fx(31.05,groan(.5,60),.5); S.fx(31.1,rumble(2.3),.5)
for x,d,g in((31.55,.4,.9),(32.15,.5,1.),(32.7,.85,1.3)): S.fx(x,pfft(d,100-20*d),g); S.fx(x+d+.03,thud(70,.16),.9); S.fx(x+d+.04,squeak(300,.12),.25)
S.fx(31.45,tick(),.4); [S.fx(31.5+.09*i,tick(),.3) for i in range(18)]
# 11 blood floods
S.fx(33.6,rumble(2.1),1.); [S.fx(33.68+.028*i,crunch(),r.uniform(.2,.5)) for i in range(38)]; [S.fx(33.7+i*.36,heart(),.6) for i in range(6)]; [S.fx(x,squeak(520+80*i,.22),.28) for i,x in enumerate((34.3,34.55,34.8,35.2,35.5))]
# 12 kidneys
for i in range(6): x=36.0+.4*i; S.fx(x,whoosh(.25),.3); S.fx(x+.26,plop(),1.); S.fx(x+.27,spray(.22),.28)
# 13 ants on the flask
[S.fx(38.25+.055*i,tick(),.35) for i in range(26)]; S.fx(39.7,ding(84,.8),.35); S.fx(39.85,ding(88,.6),.25); [S.fx(x,squeak(1100,.07),.14) for x in(39.0,39.5,40.1)]
# 14 doctor
S.fx(40.95,bubble(),.4); S.fx(41.05,slide(260,330,.25),.15); [S.fx(x,gulp(),.9) for x in(42.55,42.8,43.02)]; S.fx(43.25,smack(),.9); S.fx(43.3,ding(84,.7),.55); S.fx(43.4,ding(91,.7),.4)
# 15 toaster
[(S.fx(44.2+x,click(),1.5),S.fx(44.22+x,slide(300+90*i,420+110*i,.12),.35)) for i,x in enumerate((.55,.95,1.35,1.75))]; S.fx(46.9,thud(120,.08),1.2); S.fx(46.95,click(),1.2); S.fx(46.93,slide(500,180,.22),.4); [S.fx(47.2+.25*i,tick(),.6) for i in range(13)]; S.fx(47.1,rumble(3.3),.3)
S.fx(47.3,fall(3.1),.05); S.fx(50.47,thud(80,.2),1.5); S.fx(50.47,boing(.8),.7); S.fx(50.48,ding(88,1.),.9); S.fx(50.5,slide(400,1200,.3),.25); S.fx(51.1,thud(75,.14),.9); S.fx(51.28,plop(),.9)
# 16 clean-up
for n in range(24): S.fx(52.35+n*.092,pop(),.4); S.fx(52.36+n*.092,xyl(72+[0,2,4,7,9][n%5]+12*(n//8),.25),.22)
S.fx(54.65,ding(84,.8),.45); S.fx(54.8,ding(88,.8),.35); [S.fx(51.7+i*.62,heart(),.28) for i in range(6)]
# 17 the doctor again
S.fx(56.0,plop(),.4); S.fx(56.35,munch(),.35); S.fx(56.8,slide(120,420,.35),.5); S.fx(57.0,boing(.4),.35); S.fx(57.85,gulp(),.6); S.fx(58.3,squeak(700,.2),.5); S.fx(58.32,whoosh(.5),.9); [S.fx(58.36+.06*i,thud(110,.04),.6) for i in range(8)]; S.fx(59.0,bubble(),.4); S.fx(59.3,ding(91,.5),.5); S.fx(59.33,pop(),.5)
S.write()
