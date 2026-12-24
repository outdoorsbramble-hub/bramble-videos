import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP); r=random.Random(4)
def drops(a,b,n,g): [S.fx(r.uniform(a,b),plop(),g*r.uniform(.4,1)) for _ in range(n)]
# music
S.m(0,sting([48,55,60,63,66,72]),1.); S.sec(.5,1.85,'panic'); S.sec(1.95,3.95,'tip'); S.sec(4.17,6.5,'bounce'); S.sec(6.6,8.6,'panic',2); S.sec(8.67,13.1,'panic',-3); S.sec(13.2,17.0,'tip'); S.sec(15.4,17.0,'panic',-5); S.sec(17.1,18.9,'tip',-2); S.m(18.95,sting([41,48,53,54]),.8); S.sec(19.2,20.8,'panic',1); S.sec(20.9,22.6,'tip',3); S.m(22.68,sting([54,60,66,72],.9),1.); S.sec(23.75,28.85,'bounce',5); S.sec(28.95,30.9,'tip'); S.m(31.0,sting([48,55,60,63],1.),.8); S.sec(31.1,31.95,'panic')
for c in (4.17,6.58,8.67,13.17,17.08,20.83,23.75,27.17,28.92): S.fx(c-.18,whoosh(.36),.35)
# s1-2 balloon
S.fx(0,thud(45,.6),1.); S.fx(0,spray(2.9),.42); S.fx(.05,boing(.7),.45); S.fx(1.0,boing(.6),.35); drops(0,3,22,.25); S.fx(2.95,slide(500,160,.25),.35); [S.fx(3.12+.16*i,plop(),.5) for i in range(2)]; S.fx(3.5,spray(.66),.6); S.fx(3.5,boing(.6),.45)
# s3 drink
[S.fx(5.05+.2*i,gulp(),.8) for i in range(3)]; S.fx(5.66,xyl(84,.6),.5); S.fx(5.76,xyl(88,.6),.5); S.fx(5.86,xyl(91,.6),.5); S.fx(5.7,slide(400,900,.25),.25)
# s4 chug
[S.fx(6.62+.095*i,gulp(),.75) for i in range(19)]; [S.fx(6.75+.19*i,pop(),.35) for i in range(9)]; S.fx(7.4,slide(160,420,1.1),.25); [S.fx(x,boing(.4),.3) for x in(7.5,8.2)]
# s5-6 flood
S.fx(8.6,fall(4.55),.62); S.fx(8.6,rumble(4.5),.6)
for i in range(6): S.fx(8.67+.36*i+.08,plop(),.7); S.fx(8.67+.36*i+.2,whoosh(.25),.35); S.fx(8.67+.36*i+.42,plop(),.4)
S.fx(10.9,pop(),.6); S.fx(11.1,thud(80,.15),.8); S.fx(11.55,thud(65,.15),.8); S.fx(12.5,slide(700,260,.4),.4); drops(10.8,13.1,14,.4)
# s7 cells
drops(13.2,16.9,34,.32); [S.fx(14.3+.26*i,squeak(420+45*i,.2),.28) for i in range(10)]; S.fx(14.6,slide(150,520,2.2),.22); S.fx(16.27,pop(),.6)
# s8 brain
S.fx(17.25,pop(),.4); [S.fx(17.3+.35*i,tick(),.9) for i in range(4)]; S.fx(18.6,squeak(260,.6),.4); S.fx(18.98,thud(50,.35),1.); S.fx(19.2,groan(1.5,75),.5); [S.fx(19.2+.25*i,squeak(520+60*i,.18),.3) for i in range(6)]
# s9 muddle
[S.fx(20.95+.242*i,thud(48,.16),.9) for i in range(4)]; S.fx(21.78,slide(900,300,.25),.35); S.fx(21.97,plop(),.8); S.fx(21.98,boing(.6),.5); [S.fx(x,slide(600,900,.25),.16) for x in(22.1,22.35)]
for i in range(5): S.fx(22.68+.2*i,slide(*((700,1000) if i%2==0 else (1000,700)),.2),.4)
# s10 calm
S.fx(23.78,spray(.6),.6); S.fx(23.9,burp(.45),.55); S.fx(23.9,slide(900,220,.5),.35); S.fx(24.35,boing(.4),.35)
S.fx(24.45,xyl(84,.5),.4); [S.fx(25.2+.2*i,gulp(),.7) for i in range(3)]; S.fx(25.9,slide(250,200,.1),.2); S.fx(26.1,whoosh(.3),.4); S.fx(26.2,thud(90,.12),.7); S.fx(26.24,plop(),.9); [S.fx(26.2+.05*i,click(),.5) for i in range(4)]; S.fx(26.6,xyl(84,.4),.35)
# s11 pool
S.fx(27.6,xyl(91,.4),.3); S.fx(27.62,xyl(96,.4),.3); drops(27.2,28.8,6,.3); S.fx(27.95,pop(),.4)
# s12 queue: hops, rattling door, the duck
[S.fx(28.92+i/2.1,thud(95,.09),.8) for i in range(1,5)]; [S.fx(28.92+i/2.1+.05,boing(.25),.25) for i in range(4)]; [S.fx(29.8+.08*i,thud(130,.05),.6) for i in range(5)]
S.fx(30.2,slide(300,520,.22),.35); S.fx(30.24,thud(70,.14),.8); S.fx(30.62,quack(),.75); S.fx(30.84,quack(300),.65); S.fx(30.99,spray(1.),.7); S.fx(30.99,boing(.8),.5); drops(31.1,32,10,.4)
S.write()
