from sets10 import *
BT=.5
SH={n:(a*.5,b*.5) for n,a,b in (('h1',0,3),('h2',3,6),('a1',6,9),('a2',9,14),('a3',14,20),('b1',20,27),('b2',27,32),('b3',32,36),('b4',36,41),('c1',41,45),('c2',45,52),('c3',52,56),('c4',56,61),('d1',61,64),('d2',64,67),('d3',67,75),('d4',75,81),('d5',81,86),('e1',86,90),('e2',90,94),('e3',94,102),('e4',102,107),('e5',107,112),('e6',112,117),('e7',117,121),('e8',121,126),('zq',126,135))}
def A(n): return SH[n][0]
def L(n): return SH[n][1]-SH[n][0]
def push(cam,q,a=1.0,x=0.,look=(0,0,3.3),d=12.6,foc=(0,-.4,3.3),up=.35): q=q if q<=1 else 1+(q-1)*.3; z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,look[2]+up),look,foc)
def sit(b,t,k,a=1.,**kw): d=dict(hip=(0,.15,1.12),lf=(-.42,-.75,.18),rf=(.42,-.75,.18),lh=(-1.15,-1.15,1.95+.16*ha(k)),rh=(1.15,-1.15,1.95+.16*ha(k+1))); d.update(kw); lol(b,t,k,a,**d)
# ------------ hook
def h1():
    g,tv=diner(); b=gag(Benny()); T_=Tears(b.head); sp=Spag(); cam=camera(46,6)
    def f(t,k):
        T=t-A('h1'); tv.data.energy=300+160*math.sin(k*2.4); sw=.5+.5*math.sin(T*6.3); hb=ha(k); up=2.25+.75*abs(math.sin(T*2*math.pi)); sit(b,t,k,1.25,twist=.10*math.sin(T*5.2),head=(-.26+.16*hb,.12*math.sin(T*5.2),0),lh=(-1.35,-1.1,1.95+.9*abs(math.sin(T*math.pi/.25))*(T<1.3)),rh=(1.30,-1.05,2.9-.9*abs(math.sin(T*math.pi/.25))),hair=.35); T_.update(t,1.1); sp.g.location=(0,-1.45,1.72+.09*hb); sp.splat(-1)
        camset(cam,(.5-.5*T,-12.2+1.1*T,3.95),(0,0,3.72),(0,-.6,3)); cam.rotation_euler.rotate_axis('Z',.03*math.sin(T*5))
    return f
def h2():
    g,tv=diner(); b=gag(Benny()); sp=Spag(); T_=Tears(b.head); cam=camera(46,7); M=clay; hl=ball('hole',(3.4,2.6,.05),M('void','#120a1c',var=0),None,(0,-.6,.03),seg=40,lmp=.10); cr=[Tube('ck',.06,M('void','#120a1c',var=0),None,n=4,radii=[1.6,1.1,.9,.2]) for _ in range(8)]; top=empty('tp')
    for o in (sp.g,b.root): o.parent=top
    def f(t,k):
        T=t-A('h2'); q=ease(T/.14); dz=-11*max(0,T-1.06)**1.6*1.6; jo=.12*math.exp(-max(0,T-.13)*7)*math.sin(T*55)*(T>.13); rum=.05*ease((T-.55)/.3)*(1 if k%2 else -1)
        b.pose(hip=(0,.10,1.05),lean=.05+.72*q,lf=(-.42,-.75,.18),rf=(.42,-.75,.18),lh=(-1.55,-1.5,1.85+.25*math.exp(-max(0,T-.14)*6)*(T>.1)),rh=(1.55,-1.5,1.85+.25*math.exp(-max(0,T-.14)*6)*(T>.1)),head=(-.15+.78*q,.0,0),mouth='laugh',cheek=.92,hair=.1,k=k); b.happy(True); T_.update(t,0)
        sp.splat(T-.12 if T<1.06 else 9); top.location=(rum,0,dz+abs(jo)*.5); g.location=(rum,0,dz+abs(jo)*.4); g.rotation_euler=(0,.10*max(0,T-1.06)*3,0); hl.hide_render=T<1.02; hl.scale=(min(1,.3+4*max(0,T-1.0)),)*3
        for i,c in enumerate(cr): a=i*.785+.3; e=ease((T-.5-.02*i)/.35); c.o.hide_render=e<.05; c.update([(math.cos(a)*R*3.6*e+.15*(-1)**j,-1.2+math.sin(a)*R*2.0*e,.03) for j,R in enumerate((.1,.45,.75,1.))])
        camset(cam,(.0,-11.1+.1*T,4.1+jo*.5),(0,0,3.45+jo),(0,-1.4,2.2)); cam.rotation_euler.rotate_axis('Z',rum*.3)
    return f
# ------------ one laugh
def a1():
    F=Fall('1 LAUGH','#1d7f6d','#ffc53a',1.16,floor_='#c9552f'); flight((1,.94,.80)); M=clay; [rbox('st',(.55,.12,7),M('ys','#ffd66a'),None,(-5.6+i*1.6,3.3,3.1),bev=.05,sub=1) for i in range(8)]; b=gag(Benny()); T_=Tears(b.head); cam=camera(46,6)
    ball('bg',(2.0,1.3,.75),M('bbag','#e8452e',bump=.8),None,(0,.35,.45),seg=44,lmp=.05)
    def f(t,k):
        T=t-A('a1'); F.update(T,cam); w=T-F.LAND; b.root.location=(0,0,F.z(T)+.35)
        if w<0: F.flail(b,t,k,T); T_.update(t,1.)
        else: s=.22*math.exp(-w*7)*math.cos(w*26); lol(b,t,k,1.2,hip=(0,.1,.78-.10*ha(k)-s*.4),sq=1-s-.08*ha(k)+.04,lf=(-.75,-1.35,.25+.45*ha(k)),rf=(.75,-1.35,.25+.45*ha(k+1)),lh=(-.60,-.98,1.25),rh=(.60,-.98,1.25)); T_.update(t,.9)
    return f
def a2():
    cavern('#8a2848',(1,.90,.80),((1,.6,.25),(.5,.5,1))); S=Lungs(); cam=camera(46,5); ky=[]
    for sx,g,fc,o in S.l: pass
    def f(t,k):
        T=t-A('a2'); q=kf(T,(0,.0),(.45,0)) if T<.45 else (1.,.72,.38)[k%3]*ease((T-.42)/.1); q=q if T>.45 else 0; S.update(q,t,1. if T>.45 else 0.,3.35+.05*math.sin(t*9)); push(cam,T/L('a2'),1.5,.5,(0,0,3.95),13.8,(0,-1,3.4))
    return f
def a3():
    M=clay; rbox('bk',(26,.6,28),M('a3b','#ff8a2e',scale=.6,bump=.6),None,(0,5,5)); rays=[rbox('ry',(.9,.2,18),M('a3r','#ffab4a',scale=.6,bump=.5),None,(0,4.6,3.2),bev=.05,sub=1,rot=(0,i*math.pi/7,0)) for i in range(7)]; b=gag(Benny()); T_=Tears(b.head); world('#ffd9a0',.45); area((-4,-8,8),(0,0,3),2.6,850,(1,.92,.8)); area((5,-6,4),(0,0,3),3,300,(.8,.85,1)); rim(p=420); cam=camera(46,7); H=[]
    for i in range(7): g=empty('hg'); n=num('HA',('#ffd23c','#fff6e4','#3fd0e8')[i%3],1.0,g); n.data.extrude=.16; n.data.bevel_depth=.02; H.append(g)
    def f(t,k):
        T=t-A('a3'); inh=T>1.35; h=ha(k)
        for i,r_ in enumerate(rays): r_.rotation_euler=(0,i*math.pi/7+T*.25,0)
        if not inh: lol(b,t,k,1.3,lh=(-1.25,-.7,1.5+.3*h),rh=(1.25,-.7,1.5+.3*h),root=None) if 0 else lol(b,t,k,1.3,lh=(-1.25,-.7,1.5+.3*h),rh=(1.25,-.7,1.5+.3*h),head=(-.12+.14*h,.08*math.sin(t*5),0)); T_.update(t,.8)
        else: u=T-1.35; j=.05*math.sin(k*2.7); b.happy(False); b.pose(hip=(0,.05,1.05+.05*math.sin(u*8)),sq=1.0+.10*ease(u/.3)+.16*ease(u/1.5)+.03*math.sin(u*16),lh=(-.50,-.95,2.05+j),rh=(.50,-.95,2.05-j),head=(-.14,j,0),mouth='o',cheek=1.02,eye=1.15+.25*ease(u/1.3),pup=.5,brow=(-1,-1),browh=.24,look=(.5*math.sin(u*7),.35),hair=.55+.1*math.sin(t*20),belly=.95-.28*ease(u/1.4),k=k); T_.update(t,0)
        for i,g in enumerate(H):
            dr=(-1,1,-.4,.7,-.8,.35,1.1)[i]; u=(T-.02-i*.25*(1 if not 0 else 1))/.95; show(g,0<u<1 and i*.25<1.45); u=max(0,min(1,u)); g.location=(dr*(.5+2.3*u)+(.3 if dr>0 else -.3),-1.35-3.4*u,2.15-.35*u+(.9*u if i%3==0 else -.7*u)); s_=.55+1.05*u; g.scale=(s_,)*3; g.rotation_euler=(0,dr*.35,-dr*.25)
        camset(cam,(0,-9.6+.35*T,3.75),(0,0,3.72),(0,-1,3.2))
    return f
# ------------ one minute
def b1():
    F=Fall('1 MINUTE','#ffc53a','#2aa7b0',1.10,floor_='#f0ead8'); flight((1,.94,.84)); M=clay; [rbox('wt',(1.02,.12,1.02),M(('ba1','ba2')[(i+j)%2],('#3fb9c2','#52c8d0')[(i+j)%2]),None,(-5.4+i*1.08,3.32,.6+j*1.08),bev=.04,seg=2,sub=1) for i in range(11) for j in range(5)]; loo((1.75,1.7,0),-.25,.86); b=gag(Benny()); N_=Noodle(b); T_=Tears(b.head); cam=camera(46,7); rbox('mat',(3.0,1.7,.12),M('bmat2','#ff7a5a',bump=1.),None,(-.5,-.7,.06),bev=.05)
    def f(t,k):
        T=t-A('b1'); F.update(T,cam,3.95); w=T-F.LAND; b.root.location=(-.45,-.3,F.z(T))
        if w<0: F.flail(b,t,k,T); hip=(0,0,1.15); lf,rf=(-.5,-.6,.2),(.5,-.6,.2); N_.update(hip,lf,rf,t,.1,1.2); T_.update(t,1)
        else:
            j=ease((w-.55)/.9); z=1.12-.30*j+.10*j*math.sin(T*7); hip=(.28*j*math.sin(T*4.4),.05,z); lf=(-.55-.35*j+.2*j*math.sin(T*5),-.25,.18); rf=(.55+.35*j+.2*j*math.sin(T*5+1),-.25,.18)
            lol(b,t,k,1.1,hip=hip,twist=.16*j*math.sin(T*4.4+1),lf=lf,rf=rf,lfr=(0,-.5*j,-.4*j),rfr=(0,.5*j,.4*j),lh=(-1.35,-.5,1.9+.5*math.sin(T*9)*j-.3*(1-j)),rh=(1.35,-.5,1.9-.5*math.sin(T*9)*j-.3*(1-j)),head=(-.16+.12*ha(k),.12*math.sin(T*4.4+2),0)); N_.update(hip,lf,rf,t,.12+.42*j,1.9,10.,-.06,.16*j*math.sin(T*4.4+1)); T_.update(t,.9)
    return f
def b2():
    cavern('#27306e',(1,.90,.78),((.3,.7,1),(1,.45,.3))); S=NerveDesk(); cam=camera(46,5)
    def f(t,k): T=t-A('b2'); S.update(kf(T,(0,1.),(.45,1.),(1.9,.40)),t,k); push(cam,T/L('b2'),1.2,-.7,(.1,0,3.85),14.0,(0,-.5,3.6))
    return f
def b3():
    cavern('#1f6a78',(1,.92,.80),((.3,1,.8),(1,.5,.4))); S=Bladder(); rbox('fl',(16,12,.4),clay('b3f','#2a8a94',scale=.6),None,(0,0,-.2)); s_=Sea(15,13,-9,60,S.Y); cam=camera(46,5)
    def f(t,k): T=t-A('b3'); S.update(t,k,1.,T-1.02); s_.update(-.25+.85*ease((T-1.15)/.9),t,.10); push(cam,T/L('b3'),1.3,.5,(0,0,3.95),14.4,(0,-.8,3.8))
    return f
def b4():
    M=clay; rbox('fl',(18,12,.3),M('ff#f0ead8','#f0ead8',scale=.6),None,(0,-1,-.15)); tiles(10); loo((1.75,1.3,0),-.25,.95); flight((1,.94,.84)); rim(p=300); b=gag(Benny()); cam=camera(46,6); Y=gloss('pee','#ffd52e',.08); pu=ball('pud',(1.,.62,.07),Y,None,(-.6,-1.5,.05),seg=44,lmp=.0,shape=lambda p:Vector((p.x*(1+.12*math.sin(3*math.atan2(p.y,p.x))),p.y*(1+.10*math.sin(4*math.atan2(p.y,p.x)+1)),p.z))); dk=inst(items()['duck'],(0,0,0),(0,0,.3),.62)
    def f(t,k):
        T=t-A('b4'); g=ease(T/1.3); pu.scale=(.9+1.9*g,.9+1.5*g,1); dk.location=(.95+.5*g+.05*math.sin(t*4),-2.5-.1*g,.50+.05*math.sin(t*5)); dk.rotation_euler=(0,.10*math.sin(t*4.4),.3+.3*g); dk.hide_render=T<.35
        b.happy(False); b.root.location=(-.85,-.8,0); b.pose(hip=(0,.1,.95),sq=.98+.02*math.sin(t*5),lf=(-.24,-.15,.18),rf=(.24,-.15,.18),lfr=(0,0,.45),rfr=(0,0,-.45),lh=kf(T,(0,(-.80,-1.05,2.55)),(1.3,(-.80,-1.05,2.55)),(1.5,(-1.45,-.7,2.15)),(1.75,(-1.35,-.7,1.9))),rh=kf(T,(0,(.80,-1.05,2.55)),(1.3,(.80,-1.05,2.55)),(1.5,(1.45,-.7,2.15)),(1.75,(1.35,-.7,1.9))),head=(.04,.05*math.sin(t*3)+.16*ease((T-1.3)/.25),0),mouth='grit' if T<1.15 else 'grin',cheek=1.1,eye=1.15,pup=.8,look=kf(T,(0,(0,-.5)),(.6,(0,-.5)),(.8,(.8,.1)),(1.25,(.8,.1)),(1.45,(.05,.05)),(2.5,(.05,.05))),brow=(-1,-1),browh=.14,k=k); camset(cam,(.35-.3*T,-12.4+.5*T,4.1),(.05,0,3.75),(0,-1.5,2.4))
    return f
# ------------ fifteen minutes
def c1():
    F=Fall('15 MINUTES','#2aa7b0','#43246f',.84,floor_='#2c1a4a'); flight((1,.86,.74),.95,'#8a70d8',.5); M=clay; [rbox('cu',(.62,.14,7),M(('cn1','cn2')[i%2],('#56308c','#4a2a7c')[i%2]),None,(-5.9+i*.66,3.3,3.1),bev=.06,sub=1) for i in range(19)]; seats(0.,3,1.0); b=gag(Benny()); p1=person('#8a5636','#1d1516','puffs','#ffb02e','#3a4a7a'); p2=person('#f2c09a','#d9a441','curls','#3fb7a5','#3a4a7a'); C_=Corn(64); T_=Tears(b.head); cam=camera(46,7); rim((.4,.6,1),(1,.4,.7),380,5.5,2.4)
    def f(t,k):
        T=t-A('c1'); F.update(T,cam); w=T-F.LAND; b.root.location=(0,-.25,F.z(T)+.12)
        if w<0: F.flail(b,t,k,T)
        else: s=.2*math.exp(-w*7)*math.cos(w*26); lol(b,t,k,1.2,hip=(0,.25,1.32-.08*ha(k)-s*.4),sq=1-s-.08*ha(k)+.04,lf=(-.5,-1.25,.55+.4*ha(k)),rf=(.5,-1.25,.55+.4*ha(k+1)))
        T_.update(t,.9*(w>0)); C_.update(w,(0,-1.3,1.7),.12,6.2,3.4)
        for i,p in enumerate((p1,p2)): sx=(-1,1)[i]; p.root.location=(sx*2.35,-.05,.12); hp=.16*math.exp(-max(0,w)*5)*abs(math.sin(w*12))*(w>0); lol(p,t,k+1+i,.9,hip=(0,.25,1.32+hp),lf=(-.42,-1.0,.3),rf=(.42,-1.0,.3),eyes=w>.1,mouth='laugh')
    return f
def c2():
    brainroom('#1d6f86'); B_=Brain(); E=[Endo(i) for i in range(7)]; me=IB().se((0,0,0),(.2,.2,.2),'#ffcf33',k=14).done('egb'); r=random.Random(2); sm=[(inst(me,(0,0,0),(0,0,0),r.uniform(.6,1.2)),r.random(),r.uniform(-1,1),r.uniform(.6,1.1)) for _ in range(46)]; cam=camera(46,5); rim((1,.8,.3),(.4,.8,1),520,6,2.5); gl=area((0,-.6,6.6),(0,0,2.5),1.,120,(1,.8,.3))
    def f(t,k):
        T=t-A('c2'); w=math.sin(T*2*math.pi/BT/2); bb=abs(math.sin(T*math.pi/BT)); go=ease((T-.15)/.2)
        B_.pose((0,0,2.35+.10*bb),(0,.07*w,0),.98,1+.06*bb-.03,hands=((-2.0,-1.0,.9+.45*w),(2.0,-1.0,.9-.45*w)),shades=int(T>1.9),mouth='smile' if T<.25 else 'open',mo=(1.4,1.+.2*bb),eye=1.1,brow=.2,browh=.1)
        for i,e in enumerate(E):
            u=(T-.30-i*.20)/.85; a=(-1)**i*(.5+.42*(i%4)); x1=a*1.15; z1=(4.70,4.25,4.45,1.0,1.15,3.5,5.0)[i]; x1=(-1.15,1.25,2.0,-1.75,1.8,-2.05,0.05)[i]; show(e.g,u>0); q=max(0,min(1,u)); y=-1.2-.9*(i in(3,4)); e.pose((x1*q,.0+y*q,3.4+(z1-3.4)*q+1.5*math.sin(math.pi*q)*(1-q*.5)+.14*math.sin(T*6.3+i)*(q>=1)),.95*min(1,.3+q),(0,.15*math.sin(T*6.3+i),0),.6+.4*math.sin(T*12+i))
        for o,u,x,v in sm: q=(T*.9+u)%1; o.location=(x*(.4+3.0*q),-.3-1.2*q,3.5+5.2*v*q-5.2*q*q); o.hide_render=T*.9+u<1.05 or go<1
        push(cam,T/L('c2'),1.3,.5,(0,0,3.75),14.4,(0,-1.3,3.2))
    return f
def sleeve(n=9):
    "frozen sleeve for a forearm, along z: pale ice with snow cuffs and icicles"
    I_=gloss('ice10','#9fdcff',.06,.18); S_=clay('snow','#ffffff'); g=empty('slv'); Tube('sv',.40,I_,g,n=3,radii=[1.05,1.12,1.0]).update([(0,0,-.62),(0,0,0),(0,0,.55)])
    for z in(-.62,.52): [ball('sn',.17,S_,g,(.40*math.cos(a),.40*math.sin(a),z+.05*math.sin(a*3)),seg=12,lmp=.1) for a in [i*2*math.pi/n for i in range(n)]]
    [Tube('ic',.085,I_,g,n=2,radii=[1.3,.1]).update([(x,-.18,-.60),(x*1.05,-.18,-1.15-.25*(i%2))]) for i,x in enumerate((-.30,-.05,.22))]; return g
class Snow:
    def __init__(s,n=46): r=random.Random(5); s.o=[(ball('sf',r.uniform(.04,.10),clay('snow','#ffffff'),None,seg=8,lmp=0),r.uniform(-3.4,3.4),r.uniform(-3.5,1.5),r.random(),r.uniform(.25,.55)) for _ in range(n)]
    def update(s,t):
        for o,x,y,u,v in s.o: q=(t*v+u)%1; o.location=(x+.35*math.sin(t*2+u*9),y,8.2-8.2*q)
def c3():
    "close on Benny: the frozen sleeve goes on his arm and he only laughs harder"
    M=clay; rbox('bk',(26,.5,26),M('c3bk','#2f6fd8',scale=.6,bump=.7),None,(0,4.5,5)); [Tube('bic',.42,gloss('ice10','#9fdcff',.06,.18),None,n=2,radii=[1.3,.1]).update([(-4.6+1.15*i,2.6,10.5),(-4.6+1.15*i,2.6,7.4-.9*(i%3)*.8)]) for i in range(9)]; b=gag(Benny()); g=sleeve(); T_=Tears(b.head); sn=Snow(); world('#a8ccff',.5); area((-3.5,-9,7),(0,0,3),3,760,(1,.93,.84)); area((4,-7,4),(0,0,3),3,300,(.75,.88,1)); rim((.5,.85,1),(.6,.7,1),620,6,2.5); cam=camera(46,7); pf=[(ball('br',r_,M('air','#dff4ff'),None,seg=14,lmp=.08),i/8) for i,r_ in enumerate((.16,.22,.13,.19)*2)]
    def f(t,k):
        T=t-A('c3'); on=ease((T-.12)/.28); h=ha(k); sh=.045*math.sin(k*2.9)*on; H=Vector((-.88+sh,-1.30,2.72+.05*h)); sn.update(t)
        if T<.55: b.happy(False); b.pose(hip=(0,.05,1.05),lh=tuple(H),rh=(1.0,-.6,1.5),mouth='grit' if T>.3 else 'grin',cheek=1.05,eye=1.15+.2*on,pup=1-.45*on,brow=(-1,-1),browh=.1+.14*on,hair=.7*on,look=(-.55,-.35),head=(0,.05+sh,0),k=k); T_.update(t,0)
        else: lol(b,t,k,1.15,lh=tuple(H),rh=(1.15,-.7,1.7+.25*h),head=(-.14+.13*h,.06*math.sin(t*5)+sh,0),hair=.35); T_.update(t,.75)
        g.location=H+Vector((-.10,.05,-.80+3.1*(1-on))); g.rotation_euler=(.10,-.22,0)
        for o,u in pf: v=(t*1.3+u)%1; o.location=(.1+1.3*v+.2*math.sin(u*40),-1.5-.7*v,2.75+.9*v); o.scale=(max(.001,(.4+1.1*v)*(1-v)**.4),)*3; o.hide_render=T<.55
        camset(cam,(-.5+.3*T,-10.3+.45*T,3.75),(-.15,0,3.62),(0,-1,3))
    return f
def c4():
    "two people in frozen sleeves, a bar behind each showing how long they last: the one who laughed gets 10 % further"
    M=clay; rbox('fl',(18,12,.3),M('c3f','#8fa8d8',scale=.6),None,(0,0,-.15)); rbox('w1',(9,.4,18),M('c3a','#3450b8',scale=.6),None,(-4.5,3.8,8)); rbox('w2',(9,.4,18),M('c3b','#ff8f3a',scale=.6),None,(4.5,3.8,8)); rbox('dv',(.26,7.0,12),M('white','#f7f3ea'),None,(0,0.6,5.9),bev=.08); b=gag(Benny()); o_=person('#c98050','#3a2418','bun','#8a5ad0','#3a4a7a'); specs(o_); world('#dfe8ff',.5); area((-3.5,-9,8),(0,0,2.8),3,820,(1,.94,.84)); area((4,-8,5),(0,0,2.8),3.5,380,(.85,.9,1)); cam=camera(46,8); SL=[sleeve(),sleeve()]; D_=Drops(22,3,(.06,.13),M('snow','#ffffff'))
    fr=[rbox('bf',(2.5,.3,6.5),M('dk','#23243a'),None,(x,2.9,3.2),bev=.22,seg=5) for x in(-1.62,1.62)]; B1=rbox('b1',(2.1,.3,1),gloss('barr','#ff4a38',.35,.45),None,(0,2.66,0),bev=.10,lmp=0); B2=rbox('b2',(2.1,.3,1),gloss('barg','#5ddb6a',.35,.45),None,(0,2.66,0),bev=.10,lmp=0); ex=rbox('b3',(2.1,.36,1),gloss('bary','#ffd23c',.35,.7),None,(0,2.62,0),bev=.10,lmp=0); sg=empty('sgn'); rbox('sb',(2.3,.24,1.0),M('red','#d8352e'),sg,bev=.14); n=num('+10%','#fff6e4',.80,sg); n.location=(0,-.18,0)
    def bar(o,x,z0,z1): h=max(.02,z1-z0); o.scale=(1,1,h); o.location=(x,o.location.y,z0+h/2)
    def f(t,k):
        T=t-A('c4'); off=T-.62; sh=.06*math.sin(k*2.9); H1=5.3; o_.root.location=(-1.62,.2,0); b.root.location=(1.62,.2,0); g=ease(min(1,(T+.5)/1.12)); bar(B1,-1.62,.12,.12+(H1-.12)*min(1,(T+.5)/1.12)); bar(B2,1.62,.12,.12+(H1-.12)*min(1,(T+.5)/1.12)); q=ease((T-.68)/.45); ex.hide_render=q<.02; bar(ex,1.62,H1,H1+.53*q)
        if off<0: o_.happy(False); o_.pose(hip=(sh,.05,.98),sq=.97,lh=(-.9,-.6,1.6+sh),rh=(.55,-1.15,1.95+sh),head=(.05,sh*1.4,0),mouth='grit',cheek=1.05,eye=1.25,pup=.5,brow=(-1,-1),browh=.14,look=(.3,-.4),k=k)
        else: a=math.sin(off*22)*.35; o_.happy(False); o_.pose(hip=(0,.05,1.0+.75*abs(math.sin(off*5.5))*math.exp(-off*.9)),lf=(-.45,-.1,.2+.75*abs(math.sin(off*5.5))*math.exp(-off*.9)),rf=(.45,-.1,.2+.75*abs(math.sin(off*5.5))*math.exp(-off*.9)),lh=(-1.15,-.5,2.7+a),rh=(1.05,-.5,2.7-a),head=(-.1,.14*math.sin(off*14),0),mouth='scream',cheek=1.,eye=1.3,pup=.45,brow=(-1,-1),browh=.22,k=k)
        lol(b,t,k,1.1,lh=(-.55,-1.15,1.95+.06*ha(k)),rh=(1.0,-.6,1.6+.2*ha(k+1)),eyes=not .85<T<1.35,look=(-.85,.05))
        for i,s_ in enumerate(SL):
            if i==0 and off>=0: s_.location=(-1.3+.5*off,-1.6-2.*off,2.1+5.2*off-9*off*off); s_.rotation_euler=(off*9,1.2+off*5,0)
            else: x=(-1.62,1.62)[i]; sx=(1,-1)[i]; h=Vector((x+sx*.55,-.95,1.95+(sh if i==0 else .06*ha(k)))); s_.location=h+Vector((sx*.34,.12,-.60)); s_.rotation_euler=(.35,-sx*.55,0)
        p=back((T-1.05)/.25) if T>1.05 else 0; show(sg,p>0); sg.scale=(max(.001,.84*p),)*3; sg.location=(1.60,1.9,H1+.53+.28); sg.rotation_euler=(0,.06*math.sin(T*9),0); D_.burst(off,(-1.2,-1.4,2.2),2.8,4.)
        camset(cam,(0,-14.5+.35*T,4.5),(0,0,3.95),(0,-.6,2.8))
    return f
# ------------ thirty minutes
def d1():
    F=Fall('30 MINUTES','#43246f','#2f8a4a',.84,floor_='#7c3f2c'); flight((1,.88,.72),.95,'#c8b8ff',.42); M=clay; [ball('wp',(.30,.06,.30),M('gp','#46a561'),None,(-5.2+i*1.3+.65*(j%2),3.33,.8+j*1.2),seg=14,lmp=0) for i in range(9) for j in range(5)]; rbox('rug',(5.4,3.6,.14),M('rug10','#f0b02f',bump=1.),None,(0,-.6,.07),bev=.06); rbox('sb',(5.0,.9,2.6),M('sofa10','#d8452e',bump=.8),None,(0,1.9,1.7),bev=.4,seg=6,lmp=.05); rbox('ss',(4.8,2.2,.9),M('sofa10','#d8452e',bump=.8),None,(0,.75,.75),bev=.28,seg=6); [rbox('sa',(.8,2.5,1.6),M('sofa10','#d8452e',bump=.8),None,(sx*2.6,.7,1.0),bev=.36,seg=6) for sx in(-1,1)]; b=gag(Benny()); T_=Tears(b.head); cam=camera(46,7); cu=[rbox('cush',(1.1,.45,1.0),M('cush%d'%i,c,bump=.8),None,bev=.2,seg=5) for i,c in enumerate(('#ffd23c','#3fb7f0'))]
    def f(t,k):
        T=t-A('d1'); F.update(T,cam); w=T-F.LAND; b.root.location=(0,-.45,F.z(T)+.12)
        if w<0: F.flail(b,t,k,T)
        else: s=.2*math.exp(-w*7)*math.cos(w*26); lol(b,t,k,1.2,hip=(0,.25,1.30-.08*ha(k)-s*.4),sq=1-s-.08*ha(k)+.04,lf=(-.5,-1.25,.55+.4*ha(k)),rf=(.5,-1.25,.55+.4*ha(k+1)))
        T_.update(t,.9*(w>0))
        for i,c in enumerate(cu): sx=(-1,1)[i]; u=max(0,w); q=min(u,.62); c.location=(sx*(1.5+1.1*q),.1-1.0*q,1.75+5.2*q-7.6*q*q if u>0 else 1.75); c.rotation_euler=(.2+q*3*sx,sx*.3+q*4,0)
    return f
def d2():
    M=clay; rbox('w',(18,.4,16),M('d2w','#2f8a4a',scale=.6),None,(0,3.6,7.8)); [ball('wp',(.30,.06,.30),M('gp','#46a561'),None,(-5.2+i*1.3+.65*(j%2),3.38,.8+j*1.2),seg=14,lmp=0) for i in range(9) for j in range(8)]; rbox('st',(6.4,2.2,.5),M('wood2','#a8622f'),None,(0,.6,1.0),bev=.12); rbox('st2',(5.6,1.9,.9),M('wood3','#8a4a26'),None,(0,.7,.45),bev=.1); tv=Telly((.1,0,3.45)); world('#6a5aa0',.42); area((-4.2,-8,8),(0,0,2.8),2.6,620,(1,.86,.66)); area((4,-7,4),(0,0,3),3,260,(.7,.8,1)); area((0,-2.6,3.6),(0,-8,3),2.,90,(1,.6,.6)); rim(p=380); cam=camera(46,6); D_=Drops(24,3,(.06,.16),M('cream2','#fff8ea'))
    def f(t,k): T=t-A('d2'); tv.update(T,.50); D_.burst(T-.50,(-.1,-1.3,3.3),3.6,3.4); push(cam,T/L('d2'),1.2,.4,(0,0,3.85),13.2,(0,-.8,3.2))
    return f
def d3():
    cavern('#7a1f33',(1,.88,.78),((1,.45,.3),(.4,.5,1))); V=Vein(5.55,10.8,4.15); H=Heart(); cup=inst(cup10(),(0,0,0),(0,0,0),1.25); dr=[ball('dp',(.13,.13,.18),gloss('bloodj','#f01828',.2,.55),None,seg=14) for _ in range(3)]; cam=camera(46,6)
    def f(t,k):
        T=t-A('d3'); sq=ease((T-1.35)/.35); p=sq*(.90+.10*ha(k)); V.update(t,p); b_=math.exp(-((t/BT)%1)*6)*(1-.6*sq); sad=sq
        wz=ease((T-1.9)/.7); H.pose((.10*wz*math.sin(t*5),-.1,1.75-.12*wz),T*1.2,.35*wz,b_*.6,(0,.05*math.sin(t*4)*(1-wz)+.20*wz*math.sin(t*5),.10*wz*math.sin(t*5+1)),lid=.50*wz,look=(.5*wz*math.sin(t*6),.75-.3*sad*math.sin(t*3)-.55*wz),eye=1.1+.2*sad,pup=1-.25*sad,brow=.3-1.3*sad,browh=.12,mouth='open' if sad<.3 else 'sad',mo=(1.2,.9))
        for i,o in enumerate(dr): u=((t*(2.2 if sq<.5 else .9)+i/3)%1); o.location=(.02*i,-.35,4.1-1.1*u); o.hide_render=u>.95 or (sq>.5 and i>0) or 1
        cup.hide_render=True; push(cam,T/L('d3'),1.5,-.5,(0,0,4.25),15.2,(0,-.8,4))
    return f
def cup10(): return IB().lathe([(0,0),(.36,0),(.42,.6),(.36,.6),(.32,.06),(0,.05)],'#fdfaf2',k=26).done('cup10')
def man(): m=person('#e9b48c','#c9ccd6','bald','#3a6fb0','#5a4a3a'); specs(m); return m
def d4():
    g,tv=diner('#2f8a4a','#389a55','#ffe9c8'); m=man(); T_=Tears(m.head); sp=Spag(); cam=camera(46,6); bd=empty('bd',None,(1.75,-2.0,2.35)); rbox('bb',(1.35,.2,1.25),clay('sun','#ffd23c'),bd,bev=.14); nm=num('1','#d8352e',1.05,bd); nm.location=(0,-.16,0); ST=[ball('sz',.13,gloss('zap','#ffe04a',.4,2.0),m.head,seg=10) for _ in range(5)]
    def f(t,k):
        T=t-A('d4'); tv.data.energy=300+160*math.sin(k*2.4); i=min(2,int(T/1.0)); u=T-i; q=ease((u-.38)/.22); S_=(-1,1,-1)[i]; sp.splat(-1)
        if q<=0: sit(m,t,k,1.2); T_.update(t,1.)
        else:
            kw=[dict(twist=-.62*q,head=(.15,-.55*q,0),lh=(-1.5,-.6,1.1),rh=(.6,-1.2,2.0)),dict(twist=.62*q,head=(.15,.55*q,0),rh=(1.5,-.6,1.1),lh=(-.6,-1.2,2.0)),dict(lean=-.50*q,head=(-.60*q,.1,0),lh=(-1.3,.2,1.2),rh=(1.3,.2,1.2))][i]; m.happy(True); m.pose(**{**dict(hip=(0,.15,1.12),lf=(-.42,-.75,.18),rf=(.42,-.75,.18),mouth='wavy',cheek=1.,brow=(0,0),browh=.05,k=k),**kw}); T_.update(t,0)
        for j,o in enumerate(ST): a=t*7+j*1.257; o.location=(1.25*math.cos(a),.9*math.sin(a),1.25+.1*math.sin(a*2)); o.hide_render=q<.9
        nm.data.body=str(i+1); e=back((u-.38)/.2) if u>.38 else (1 if i else 0); bd.scale=(max(.001,e if (i==0 and u<.6) else 1+.25*math.sin(math.pi*min(1,max(0,(u-.38)/.25)))),)*3; show(bd,T>.38); bd.scale=tuple(.85*v for v in bd.scale); 
        if i and u<.38: nm.data.body=str(i)
        bd.location=(0,-2.72,1.12); camset(cam,((.9,-.9,0)[i]*.6,-12.6+.5*u,4.15),(0,0,3.6),(0,-.8,3))
    return f
def d5():
    "from inside the plate: his face comes down on us"
    M=clay; rbox('ce',(40,.4,40),M('ceil','#f2dcb4',scale=.5),None,(0,9,3.6)); ball('lp',(1.6,1.0,1.6),gloss('lampsh','#ffb347',.6,1.5),None,(2.9,7.5,7.6),seg=26); m=man(); cam=camera(40,11); world('#d8b890',.5); area((-3,-13,8),(0,-5,3.6),2.6,800,(1,.9,.76)); area((4,-10,2),(0,-4,3.6),3,300,(.9,.85,1)); rim(p=300); Y=clay('pasta','#ffd76a',rough=.4,bump=.3); R_=clay('sauce','#e0301c',rough=.25); r=random.Random(3); N_=[]
    for i in range(26): a=i*2*math.pi/26; q=r.uniform(1.0,1.25); N_.append((Tube('nr',.075,Y,None,n=6),a,q,r.uniform(0,6)))
    mb=[ball('mr',.34,clay('mball','#8a4326',bump=.9),None,p,seg=22,lmp=.06) for p in((-.52,-9.6,2.45),(.60,-9.55,2.30))]; sp=ball('sq',1.,R_,None,(0,-9.6,3.5),seg=60,lmp=.06); D_=Drops(30,4,(.05,.13),R_); T_=Tears(m.head)
    def f(t,k):
        T=t-A('d5'); q=max(0,min(1,(T-.95)/.72)); e=q**2.1; y=-3.2+.5*ease(T/.8)-5.55*e; lau=T<.9; h=ha(k)
        m.root.location=(0,y,.15-.05*e); m.root.rotation_euler=(0,0,0)
        if lau: lol(m,t,k,1.2,lh=(-1.3,-.8,2.0+.4*h),rh=(1.3,-.8,2.4-.4*h)); T_.update(t,.9)
        else: m.happy(True); T_.update(t,0); m.pose(hip=(0,0,1.1),lean=.10,lh=(-1.7,.3,1.9+.3*e),rh=(1.7,.3,1.9+.3*e),head=(.10,.14*math.sin(T*3),0),mouth='wavy' if T<1.25 else 'o',cheek=1.,browh=.05,k=k)
        for tb,a,rr,ph in N_: tb.update([(.72*rr*math.cos(a+.16*(j-2.5))*(1+.035*math.sin(j*1.3+ph)),-9.7+.08*math.sin(j*1.1+ph),3.5+1.36*rr*math.sin(a+.16*(j-2.5))*(1+.03*math.cos(j*1.1+ph))) for j in range(6)])
        s=max(0,T-1.66); show(sp,s>0); sp.location=(0,-10.2,3.5); z=1.9+12*s; sp.scale=(min(3.2,z),.10,min(3.6,z*1.2)); D_.burst(s if s>0 else -1,(0,-10.6,3.5),5.,4.,6.,.9)
        camset(cam,(0,-13.0,3.5),(0,0,3.5),(0,max(-9.,y-1),3.5)); cam.rotation_euler.rotate_axis('Z',.10*math.sin(T*2.2))
    return f
# ------------ sixteen days
def e1():
    F=Fall('16 DAYS','#2f8a4a','#15122e',1.16,'#37204f','#ff5a46',floor_='#1c1838'); world('#1c1a44',.30); kl=area((-4.0,-9.5,9.4),(0,0,7.5),2.6,520,(1,.9,.8)); sp=area((0,-3.6,6.1),(0,-.3,.5),.5,520,(.82,.90,1)); area((1.5,-10,2.6),(0,0,2.6),2.5,230,(.8,.82,1)); rim((.3,.45,1),(.7,.35,.9),330,4.8,2.4); area((-2.5,-9,12.2),(0,0,9.3),2.6,520,(1,.93,.84)); b=gag(Benny()); cam=camera(46,6)
    def f(t,k):
        T=t-A('e1'); F.update(T,cam); w=T-F.LAND; b.root.location=(0,-.3,F.z(T)); b.happy(False)
        if w<0: F.flail(b,t,k,T)
        else: s=.16*math.exp(-w*7)*math.cos(w*22); b.pose(hip=(0,.05,1.0-s*.5),sq=1-s,lh=(-.95,-.45,1.15),rh=(.95,-.45,1.15),head=(.0,.0,.35*math.sin(w*3.2)),mouth='small',cheek=1.,eye=1.12,pup=.85,look=(.8*math.sin(w*4.2),.1),brow=(-.8,-.8),browh=.10,k=k)
    return f
def girls():
    P=[person('#7a4a2c','#1d1516','puffs','#f4efe2','#2f4f9a'),person('#8a5636','#1d1516','braids','#f4efe2','#2f4f9a'),person('#68402a','#1d1516','crop','#f4efe2','#2f4f9a')]
    for p in P: skirt(p)
    return P
def e2():
    schoolyard(); cam=camera(46,11); rbox('ptd',(.3,.3,2.6),clay('wood2','#a8622f'),None,(-1.9,.4,1.3),bev=.06) if 0 else None; me=[pupil_mesh(PSK[i],st,0) for i,st in((0,'puffs'),(1,'braids'),(2,'crop'))]; o=[inst(m,(0,0,0),(0,0,0),1.05) for m in me]
    def f(t,k):
        T=t-A('e2')
        for i,q in enumerate(o): ph=T*9+i; q.location=(-1.5+1.5*i+.1*math.sin(i*3),5.4-1.1*T-.5*(i==1),.10*abs(math.sin(ph))); q.rotation_euler=(0,.05*math.sin(ph),0)
        camset(cam,(-2.2+.9*T,-12.5+1.6*T,5.4-.3*T),(0,7,4.3),(0,6,2.5))
    return f
def e3():
    schoolyard(); P=girls(); cam=camera(46,7); TT=[Tears(p.head) for p in P]
    def f(t,k):
        T=t-A('e3'); st=(2.05,1.0,2.45)
        for i,p in enumerate(P):
            x=(-1.62,0,1.62)[i]; p.root.location=(x,.1-.9*(i==1),-.1*(i==2)); p.root.rotation_euler=(0,0,(.18,0,-.18)[i]); w=T-st[i]
            if w<0:
                near=T>.85 and i!=1; g=.5+.5*math.sin(T*18); p.happy(False)
                if i==1 and T>.45: p.pose(lh=(-.35,-1.0,2.35),rh=(.35,-1.0,2.35),hip=(0,0,1.0+.03*g),sq=1+.02*g,mouth='smile',cheek=1.1,eye=1.05,look=(.5*math.sin(T*9),0),browh=.12,head=(.06,.03*math.sin(T*16),0),k=k)
                else: p.pose(mouth='o' if near else 'smile',look=((.8,0,-.8)[i],0) if T>.4 else (0,0),browh=.08+.08*near,eye=1+.12*near,head=(0,0,(.35,0,-.35)[i]*ease((T-.5)/.3)),k=k)
                TT[i].update(t,0)
            else: pop_=.25*math.sin(math.pi*min(1,w/.25)); lol(p,t,k+i,1.05,hip=(0,.05,1.0+pop_-.05*ha(k+i)),lh=(-.60,-1.0,1.5) if i!=1 else (-1.2,-.5,1.9+.3*ha(k)),rh=(.60,-1.0,1.5) if i!=1 else (1.2,-.5,1.9+.3*ha(k+1)),twist=(.10,0,-.10)[i]*math.sin(t*5)); TT[i].update(t,.55*(w>.4))
        push(cam,T/L('e3'),1.3,-.6,(0,0,3.75),14.6,(0,-1,3))
    return f
def e4():
    schoolyard(trees=False); P=Pupils(95,7,1.18,1.42,-10.4); cam=camera(46,16)
    def f(t,k): T=t-A('e4'); P.update(t,k,1.5+17.*ease((T+.15)/2.2)**1.3); camset(cam,(0,-28.4-.9*T,15.4+.6*T),(0,-.2,2.0),(0,-4,1)); cam.rotation_euler.rotate_axis('Z',0)
    return f
def e5():
    M=clay; rbox('fl',(18,12,.3),M('e5f','#8a5a3a',scale=.6),None,(0,0,-.15)); rbox('w',(18,.4,16),M('e5w','#5a7fb8',scale=.6),None,(0,3.4,7.8)); fl=calendar((1.15,3.0,4.70)); p=person('#8a5636','#1d1516','braids','#f4efe2','#2f4f9a'); rbox('bed',(6.6,2.6,.6),M('e5b','#a8622f'),None,(0,.9,.8),bev=.15); rbox('bm',(6.3,2.5,.6),M('sheet','#e9e4f4'),None,(0,.85,1.2),bev=.25,seg=5); rbox('bq',(6.4,1.7,.5),M('e5q','#e8a02e',bump=.9),None,(0,-.05,1.35),bev=.22,seg=6,lmp=.05); T_=Tears(p.head); W_=None; world('#8fb0e0',.4); W_=C.scene.world.node_tree.nodes['Background']; k1=area((-4.2,-8,8),(0,0,2.8),2.6,800,(1,.9,.76)); k2=area((4.5,-7,5),(0,0,2.8),3.4,300,(.7,.8,1)); rim(p=380); cam=camera(46,7)
    def f(t,k):
        T=t-A('e5'); u=min(15.999,max(0,T-.1)*7.6); d=int(u)+1; fl(d if d>=16 else d+1 if u%1>.15 else d+1,1.0 if d>=16 else (u%1)) if 0 else fl(min(16,d),(u%1)*1.0 if d<16 else 1.); day=.5+.5*math.cos(u*2*math.pi/2); W_.inputs[1].default_value=.16+.30*day; k1.data.energy=330+560*day; mode=int(u/2.5)%2 if d<16 else 1; p.root.location=(-.95,-.15,.55)
        if mode==0: lol(p,t,k,1.1,hip=(0,.2,1.18),lf=(-.4,-1.35,.95),rf=(.4,-1.35,.95)); T_.update(t,.5)
        else: p.happy(False); p.pose(hip=(0,.2,1.12),sq=.95,lean=.10,lf=(-.4,-1.35,.95),rf=(.4,-1.35,.95),lh=(-.55,-.95,1.35),rh=(.55,-.95,1.35),mouth='wavy',lid=(.42,.42),look=(0,-.3),brow=(-1,-1),browh=.06,head=(.12,.08*math.sin(t*3),0),k=k); T_.update(t,0)
        camset(cam,(-.5+.3*T,-12.8+.4*T,4.35),(0,0,3.95),(-.6,-.6,3))
    return f
def e6():
    d,bd=schoolyard('#e8a06a',(1,.78,.55),.85); cl=empty('cls',None,(0,6.95,5.35)); rbox('cb',(4.2,.26,1.2),clay('red','#d8352e'),cl,bev=.1); n=num('CLOSED','#fff6e4',.76,cl); n.location=(0,-.19,0); pp=rbox('ppr',(.75,.04,.95),clay('white','#f7f3ea'),None,bev=.015,sub=2); pf=puff(16,'#f2c89a',.5); cam=camera(46,11); o=[inst(pupil_mesh(PSK[i%4],('puffs','braids','crop','bun','puffs')[i],1),(0,0,0),(0,0,0),1.05) for i in range(5)]
    def f(t,k):
        T=t-A('e6'); q=ease((T-.05)/.30)**2; d.rotation_euler=(0,0,-1.9*(1-q)); s=T-.35; j=.16*math.exp(-max(0,s)*7)*math.sin(s*50)*(s>0); w_=max(0,T-.77); cl.rotation_euler=(3.14*(1-ease((T-.55)/.22)),.13*math.sin(w_*6.5)*math.exp(-w_*.7)*(w_>0),0); show(cl,T>.50); show(bd,T<=.60); pf.update(s,(0,8.9,.6),2.2,.7); q_=(T-1.0)/1.4; pp.hide_render=q_<0; pp.location=(-3.6+6.8*q_,5.2,.9+1.5*abs(math.sin(q_*7.5))); pp.rotation_euler=(q_*9,q_*7,q_*3)
        for i,p in enumerate(o): x=(-3.0,-1.6,1.5,2.9,4.1)[i]; w=T*1.3; p.location=(x*(1+.45*w),6.2-2.2*w-(i%2)*.8,.18*ha(k+i)); p.rotation_euler=(-.12+.14*ha(k+i),.10*math.sin(t*6+i),.0)
        camset(cam,(0,-5.2+1.0*T,5.0+j),(0,9,4.55+j),(0,7,3))
    return f
def void(spot=620):
    M=clay; rbox('fl',(24,18,.2),M('vfl','#1c1838',scale=.6),None,(0,0,-.1)); rbox('w',(24,.4,18),M('vw','#15122e',scale=.6,bump=.8),None,(0,5,8)); world('#1c1a44',.26); rim((.3,.45,1),(.7,.35,.9),300,5.,2.4); area((1.5,-10,2.8),(0,0,2.9),2.5,230,(.85,.85,1)); return area((-.8,-5.5,9.5),(0,-.3,2.8),.7,spot,(.95,.93,1))
def e7():
    void(900); p=person('#7a4a2c','#1d1516','puffs','#f4efe2','#2f4f9a'); skirt(p); cam=camera(46,6); td=ball('tr',(.07,.05,.10),gloss('tear','#6fd0ff',.06),p.head,seg=14)
    def f(t,k):
        T=t-A('e7'); p.happy(False); p.pose(hip=(0,.05,.98+.015*math.sin(t*3)),sq=.98,lean=.04,lh=(-.95,-.35,.95),rh=(.95,-.35,.95),head=(.07,.04*math.sin(t*1.7),0),mouth='wavy',cheek=1.,lid=(.20+.8*(1.0<T<1.17),)*2,eye=1.05,look=(0,.05),brow=(-1,-1),browh=.10,k=k); q=max(0,min(1,(T-.35)/1.3)); td.location=hsurf(.40+.06*q,-.10-.42*q,push=.06); td.hide_render=T<.3; push(cam,T/L('e7'),.9,0,(0,0,3.85),10.4,(0,-1,3.2))
    return f
def e8():
    void(700); P=PotBrain(); rbox('sv',(6.6,3.2,.4),clay('stv','#2c2a4a'),None,(0,-.2,.10),bev=.12); cam=camera(46,6); gl=area((0,-2.5,.8),(0,0,3.),1.2,45,(1,.5,.15))
    def f(t,k): T=t-A('e8'); p=ease((T+.15)/1.5); P.update(t,k,p); push(cam,T/L('e8'),1.3,.4,(.1,0,3.85),14.2,(0,-1.2,3)); cam.location.x+=.04*p*math.sin(k*2.3)
    return f
def zq():
    g,tv=diner(); b=gag(Benny()); T_=Tears(b.head); sp=Spag(); cam=camera(46,6)
    def f(t,k):
        T=t-A('zq'); tv.data.energy=300+160*math.sin(k*2.4); E=L('zq'); sp.splat(-1); go=T-(E-.34)
        if go<0:
            q=ease((T-1.2)/(E-1.7)); j=.03*math.sin(k*2.6)*q; b.happy(False); b.pose(hip=(j,.15,1.12+.03*q),sq=1+.05*q,lf=(-.42,-.75,.18),rf=(.42,-.75,.18),lh=(-.95,-1.2,1.9) if T<1.5 else (-.42,-1.05,2.28),rh=(.95,-1.2,1.9) if T<1.5 else (.42,-1.05,2.28),head=(.02-.08*q,.05*math.sin(t*2.4)+j,0),mouth='smile' if T<1.1 else 'full',cheek=1.0+.62*q,eye=1+.25*q,pup=1-.35*q,look=(.0,0) if T<.9 else (.55*math.sin(T*3.1),0),brow=(0-.9*q,)*2,browh=.06+.16*q,hair=.3*q,k=k); T_.update(t,0)
        else: sit(b,t,k,1.25,head=(-.2+.16*ha(k),0,0)); T_.update(t,.8)
        camset(cam,(.5,-12.2+.0*T,3.95),(0,0,3.72),(0,-.6,3))
    return f
