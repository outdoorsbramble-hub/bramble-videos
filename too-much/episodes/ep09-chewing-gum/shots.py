import json
from sets9 import *
BT=5/12
SH={n:(a*5/12,b*5/12) for n,a,b in (('h1',0,3),('h2',3,6),('a1',6,9),('a2',9,14),('a3',14,19),('a4',19,28),('b1',28,31),('b2',31,34),('b3',34,39),('b4',39,43),('b5',43,57),('c1',57,61),('c2',61,67),('c3',67,72),('c4',72,77),('d1',77,81),('d2',81,87),('d3',87,92),('d4',92,102),('i1',102,108),('i2',108,114),('e1',114,119),('e2',119,124),('e3',124,132),('e4',132,139),('e5',139,147),('zq',147,159))}
def flap(k,a=1.,i=0): return a*math.sin(k*2.2+i*1.7)
SAFE=lambda q:q if q<=1 else 1+(q-1)*.3
def push(cam,q,a=1.0,x=0.,look=(0,0,3.3),d=12.6,foc=(0,-.4,3.3),up=.35): q=SAFE(q); z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,look[2]+up),look,foc)
def L(n): return SH[n][1]-SH[n][0]
def chewy(t,sp=1.): return .5+.5*math.sin(t*2*math.pi/BT*sp)
def strings(b,n=3): return [Tube('gst',.075,clay('gumm','#ff6fae',rough=.28,bump=.35),b.root,n=5,radii=[1.5,.9,.7,.9,1.5]) for _ in range(n)]
def hero(b,P,S_,t,k,T,sc=1.):
    "frame 0: tummy window full of gum monster, gum strings from his mouth to both hands"
    w=math.sin(t*9); lh=(-1.72,-1.15,2.30+.22*w); rh=(1.72,-1.15,2.30-.22*w); hip=(0,.10,1.12); hd=(.02,.09*math.sin(t*7),0)
    b.pose(hip=hip,sq=1+.035*math.sin(t*13),lh=lh,rh=rh,lf=(-.62,-.1,.2),rf=(.62,-.1,.2),mouth='scream',cheek=1.,eye=1.18+.04*w,pup=.62,brow=(-1,-1),browh=.16,look=(0,-.55),hair=.55,head=hd,belly=2.05,k=k)
    P.update(t,2.05,.30,-.98,.82,1+.05*math.sin(t*11),look=(.5*math.sin(t*4),.25),eye=1.05,mo=(1.6,.7+.2*math.sin(t*12)))
    m=Vector((0+hd[1]*.4,-1.02,hip[2]+1.2+.82-.60)); 
    for i,s in enumerate(S_): h=Vector((lh,rh,lh)[i]); a=m+Vector(((-.14,.14,-.04)[i],0,(-.02,-.02,-.12)[i])); s.update([a,a.lerp(h,.25)+Vector((0,-.25,-.12-.12*i)),a.lerp(h,.5)+Vector((0,-.3,-.30-.16*i+.05*w)),a.lerp(h,.75)+Vector((0,-.2,-.22-.10*i)),h+Vector((0,-.05,.18))])
def stage(b=True): candy(); Bb=Benny(); return Bb
def h1():
    b=stage(); P=Porthole(b,.98); S_=strings(b); cam=camera(46,6); gb=[gumball(i,.24+.05*(i%3),None,(random.Random(i).choice((-1,1))*random.Random(i+5).uniform(1.3,3.4),random.Random(i+9).uniform(-2.6,1.8),.24)) for i in range(26)]
    def f(t,k):
        T=t; hero(b,P,S_,t,k,T); j=.05*math.sin(t*31)*max(0,1-T*2); camset(cam,(.25*math.sin(t*2.2)+j,-13.0+1.2*T,3.7),(0,0,3.62),(0,-1.1,2.6)); cam.rotation_euler.rotate_axis('Z',.05*math.sin(t*4))
    return f
def h2():
    b=stage(); cam=camera(46,6); Bu=Bubble(b.head)
    def f(t,k):
        T=t-SH['h2'][0]; u=T/L('h2'); r=.10+.75*ease(u/.45)+3.4*max(0,(u-.38)/.62)**2.3; b.pose(hip=(0,.1,1.02),lh=(-1.15-.25*u,-.45,1.5+1.3*u+.08*flap(k)),rh=(1.15+.25*u,-.45,1.5+1.3*u-.08*flap(k)),mouth='o',cheek=1.55+.12*math.sin(t*15),eye=1.05+.25*u,pup=1-.4*u,look=(0,-.55),brow=(-.8,-.8),browh=.06+.12*u,hair=.2+.6*u,head=(-.04-.06*u,.05*math.sin(t*8),0),k=k); Bu.update(r,1,t)
        camset(cam,(.0,-10.2,3.7),(0,0,3.6),(0,-1.4,2.9))
    return f
# ------------ the machine, once per step
def mach(name,n,wall,stripe,floor_,camf,face,dt,k_=1.,shake=.3):
    def mk():
        candy(wall,stripe,floor_,True,k_); M=clay; rbox('ctr',(7.5,2.6,1.7),M('ctp','#7a4fd0'),None,(0,.25,.85),bev=.14); rbox('ctt',(7.8,2.9,.24),M('cream','#fff6e4'),None,(0,.2,1.75),bev=.1); m=Machine((-.72,.1,1.86)); tr=Tray((0,-2.15,1.35),.95,(-.72,-1.25,2.35)); b=Benny(); cam=camera(46,6.5)
        def f(t,k):
            T=t-SH[name][0]; m.update(t,ease(T/.35)+ease((T-.3)/.5)*(n>1),shake*(T<n*dt+.5),k); tr.update(T,n,.08,dt); b.root.location=(1.72,1.05,1.05); b.root.rotation_euler=(0,0,-.16); face(b,T,t,k); camf(cam,T/L(name),T)
        return f
    return mk
def fa(b,T,t,k): b.pose(lh=(-1.05,-.6,1.55),rh=(1.0,-.7,1.35),mouth='grin',look=(-.55,-.65),brow=(.5,.5),browh=.1,head=(.10,.05*math.sin(t*6),0),k=k)
def fb(b,T,t,k): c=chewy(t); b.pose(lh=(-1.2,-.7,1.75+.1*flap(k)),rh=(1.1,-.7,1.6-.1*flap(k)),mouth='grin',cheek=1.12,look=(-.5,-.6),eye=1.08,brow=(.3,.3),browh=.12,sq=1-.03*c,head=(.08,-.06*math.sin(t*7),0),k=k)
def fc(b,T,t,k): b.pose(lh=(-1.35,-.6,2.6+.2*flap(k)),rh=(1.35,-.6,2.6-.2*flap(k)),mouth='grin',cheek=1.1,look=(-.45,-.5),eye=1.2,pup=.75,brow=(-.2,.6),browh=.16,hair=.25,head=(.05,.10*math.sin(t*9),0),k=k)
def fd(b,T,t,k): b.pose(lh=(-1.3,-.7,2.4+.3*math.sin(t*16)),rh=(1.3,-.7,2.4-.3*math.sin(t*16)),mouth='scream',cheek=1.,look=(-.45,-.5),eye=1.25,pup=.55,brow=(-1,-1),browh=.18,hair=.6,head=(.04,.08*flap(k),0),k=k)
def ca(cam,u,T): camset(cam,(-1.3+.5*u,-13.2+1.3*u,4.6),(.10,0,3.75),(0,-2.1,1.8))
def cb(cam,u,T): camset(cam,(3.1-.6*u,-12.8+.5*u,4.2),(-.12,0,3.75),(0,-2.,2.))
def cc(cam,u,T): camset(cam,(-.2,-11.4+.3*u,8.6-.6*u),(.10,-.4,3.55),(0,-2.,1.8))
def cd(cam,u,T): j=.05*math.exp(-T*1.5); camset(cam,(.6*u+j*math.sin(T*50),-13.6+1.6*u,2.3+j*math.cos(T*43)),(.12,0,3.9),(0,-2.,2.)); cam.rotation_euler.rotate_axis('Z',-.12+.05*u)
a1=mach('a1',1,'#2fb39c','#52cbb5','#ff5f9e',ca,fa,.05,.8,.2)
b1=mach('b1',5,'#ffc93c','#ffdc78','#ff7f5a',cb,fb,.09,.8,.45)
c1=mach('c1',10,'#8460e0','#9d7dee','#2fb0d8',cc,fc,.075,.72,.8)
d1=mach('d1',15,'#ff6f7f','#ff93a0','#5a3fb0',cd,fd,.06,.8,1.2)
# ------------ one piece
def bib(parent,loc,s=1.):
    g=empty('bib',parent,loc); g.scale=(s,)*3; W_=clay('white','#f7f3ea'); ball('bb',(.95,.13,.85),W_,g,(0,0,-.55),seg=36,shape=lambda p:Vector((p.x*(.55-.5*p.z),p.y,p.z))); [ball('bk',(.20,.13,.15),W_,g,(x,-.03,.10),seg=16) for x in(-.2,.2)]; [rbox('br',(.34,.05,.30),clay('red','#d8352e'),g,(x,-.13,z),bev=.03,sub=1) for x,z in((-.34,-.60),(.34,-.60),(0,-.90),(0,-.32))]; return g
def fork(parent=None):
    g=empty('frk',parent); m=clay('metal','#cfd6de',rough=.25); Tube('fh',.085,m,g,n=2).update([(0,0,-.9),(0,0,.5)]); rbox('fb',(.56,.12,.18),m,g,(0,0,.58),bev=.05); [Tube('ft',.055,m,g,n=2).update([(x,0,.6),(x,0,1.15)]) for x in(-.21,0,.21)]; return g
def knife(parent=None):
    g=empty('knf',parent); Tube('kh',.10,clay('dk','#23243a'),g,n=2).update([(0,0,-.9),(0,0,.1)]); ball('kb',(.17,.06,.70),clay('metal','#cfd6de',rough=.25),g,(0,0,.72),seg=20); return g
def bell():
    g=empty('bel'); Y=gloss('bely','#ffc21f',.18); inst(IB().lathe([(0,.0),(.12,.0),(.34,-.12),(.46,-.55),(.72,-.92),(.74,-1.0),(.62,-1.0),(.38,-.6),(.2,-.2),(0,-.16)],'#ffc21f',k=36).done('bell9'),(0,0,0),(0,0,0),1.).parent=g; ball('cl',.17,Y,g,(0,0,-1.0),seg=16); Tube('bh',.10,clay('wood','#b9773f'),g,n=2).update([(0,0,0),(0,0,.65)]); ball('bk',.15,clay('wood','#b9773f'),g,(0,0,.7),seg=14); return g
def a2():
    brainroom('#ff9a3c'); setw=clay('brf','#3a3278'); B_=Brain(); bi=bib(B_.g,(0,-1.40,-.86),1.15); be=bell(); fk=fork(); cam=camera(46,5); rg=[inst(IB().torus(1,.045,'#fff1b0',rot=UP,k=40).done('brg'),(0,0,0),(0,0,0),1.) for _ in range(3)]; rim((1,.5,.3),(.5,.5,1),500,6,2.5)
    def f(t,k):
        T=t-SH['a2'][0]; a=back(T/.25); w=math.sin(T*2*math.pi/BT); hb=(1.95,-1.25,1.15+.10*abs(w)); jz=.14*abs(math.sin(T*math.pi/BT))
        B_.pose((-.15,0,2.75+jz),(0,.06*w,0),1.02,1+.03*w,hands=((-1.95,-1.15,.35+.2*w),hb),look=(.15*w,.15),eye=1.15,brow=.4,browh=.12,mouth='open',mo=(1.15,1.0+.25*abs(w))); bw=Vector((-.15,0,2.75+jz))+Vector(hb)*1.02; be.location=bw+Vector((0,-.1,.40)); be.rotation_euler=(0,.55*w,0); be.scale=(1.05,)*3
        fw=Vector((-.15,0,2.75+jz))+Vector((-1.95,-1.15,.35+.2*w))*1.02; fk.location=fw+Vector((0,-.18,.25)); fk.rotation_euler=(0,-.15+.12*w,0); bi.scale=(1.5*max(.01,a),1.1*max(.01,a),.95*max(.01,a))
        for i,o in enumerate(rg): u=(T*1.6+i/3)%1; o.location=bw+Vector((0,2.2,-.4)); o.scale=(.9+1.9*u,)*3; o.hide_render=u>.9
        push(cam,T/L('a2'),1.3,-.4,(.1,0,3.7),13.2,(0,-1.5,3))
    return f
def a3():
    mouth(); s_=Sea(9,22,-11,80,gloss('spit','#7fdcf5',.05)); G=Gum(); rg=inst(IB().torus(1.12,.34,'#ffd23c',k=44).done('rng9'),(0,0,0),(0,0,0),1.); J=[Tube('sj',.42,MATS['spit'],None,n=5,radii=[1.1,.9,.9,1.05,1.5]) for _ in range(4)]; D1=Drops(46,3,(.07,.22),MATS['spit']); D2=Drops(30,8,(.07,.2),MATS['spit']); cam=camera(46,5)
    def f(t,k):
        T=t-SH['a3'][0]; lv=kf(T,(0,1.0),(.25,1.25),(1.9,2.9)); s_.update(lv,t,.30); y=1.2-2.6*ease(T/2.); x=.55*math.sin(T*3.2); z=lv+.62+.30*math.sin(T*6.5); r=.20*math.sin(T*6.5+1)
        G.pose((x,y,z+.18),.86,(-.05,r,0),1+.05*math.sin(T*13),hands=((-1.55,-.5,.75+.35*math.sin(T*15)),(1.55,-.5,.75-.35*math.sin(T*15))),mouth='open',mo=(1.3,1.45),eye=1.22,pup=.55,brow=-1,browh=.04,look=(.3*math.sin(T*5),.1)); rg.location=(x,y,z-.28); rg.rotation_euler=(.08,r,0)
        on=ease(T/.18)
        for i,(j,px) in enumerate(zip(J,(-2.7,2.7,-1.9,1.9))): w=.08*math.sin(t*19+i); yy=(0,0,3.4,3.4)[i]; zt=6.4+.0*i; j.o.hide_render=on<.1; j.update([(px*1.15,yy+.2,zt),(px+w,yy-.05,zt-1.0*on),(px*.94-w,yy-.15,zt-2.1*on),(px*.90+w,yy-.2,zt-3.0*on),(px*.88,yy-.2,zt+(lv-.2-zt)*on)])
        D1.fountain(t,(-2.35,-.6,lv+.1),2.0,3.4,9.,.75,1.6,on>.5); D2.fountain(t+.3,(2.35,-.6,lv+.1),2.0,3.4,9.,.75,1.6,on>.5)
        camset(cam,(.10*math.sin(T*3),-11.8+.6*T,3.9+.15*math.sin(T*6)),(0,0,3.45),(0,y,3)); cam.rotation_euler.rotate_axis('Z',.05*math.sin(T*3.2))
    return f
def a4():
    cavern('#7a2f6a',(1,.88,.76),((.5,1,.3),(1,.6,.3))); S_=Tummy(); M=clay; rbox('tt',(5.6,1.7,.24),M('twood','#c98645'),None,(0,-1.9,1.35),bev=.09); rbox('tc',(4.6,1.9,.10),M('white','#f7f3ea'),None,(0,-1.95,1.48),bev=.04); [rbox('tq',(.55,.04,.40),M('red','#d8352e'),None,(x,-2.92,1.18),bev=.02,sub=1) for x in(-1.65,-.55,.55,1.65)]; rbox('tcf',(5.4,.10,4.4),M('white','#f7f3ea'),None,(0,-2.86,-.70),bev=.03); [rbox('tq2',(.55,.04,.40),M('red','#d8352e'),None,(-2.2+1.1*i+.55*(j%2),-2.93,.78-.40*j),bev=.02,sub=1) for i in range(5) for j in range(5)]
    inst(IB().lathe([(0,0),(.75,0),(.95,.12),(.92,.17),(.72,.07),(0,.07)],'#fff4e2',k=44).done('plt9'),(0,-2.05,1.55),(0,0,0),1.); Tube('cn',.13,M('cream','#fff6e4'),None,n=2).update([(1.95,-1.7,1.5),(1.95,-1.7,2.35)]); fl=Flames([(1.95,-1.7,2.55,.55)]); L_=area((1.95,-2.3,3.0),(0,-1,2.6),.4,60,(1,.7,.35)); bi=bib(S_.g,(0,-1.10,-.55),.85); fk=fork(); kn=knife(); ac=Sea(17,14,-1.0,60,gloss('acid','#8fe02e',.08,.12)); D_=Drops(34,5,(.07,.18),MATS['acid']); cam=camera(46,5); jet=[Tube('aj',.24,MATS['acid'],None,n=4,radii=[1,1,1.1,1.4]) for _ in(0,1)]
    def f(t,k):
        T=t-SH['a4'][0]; sad=ease((T-2.35)/.4); up=T<2.25; b_=abs(math.sin(T*math.pi/BT))*(1-ease((T-1.35)/.2)); ac.update(-.5+1.55*ease((T-.25)/1.8),t,.13); S_.pose((0,0,3.15-.10*sad),1+.04*b_-.06*sad,(0,.05*math.sin(T*3)*(1-sad),0),1.02,hands=((-1.75,-1.65,-.30+.40*b_-.35*sad),(1.75,-1.65,-.30+.40*b_-.35*sad)),look=kf(T,(0,(0,0)),(1.35,(0,0)),(1.6,(.25,.95)),(2.2,(.25,.95)),(2.5,(0,-.75)),(3.1,(0,-.75)),(3.3,(0,.1))),eye=1.15+.12*sad,pup=1+.12*sad,brow=.5-1.5*sad,browh=.10,lid=.28*sad,mouth='open' if T<1.3 else ('smile' if up else 'sad'),mo=(1.25,.9+.2*b_)); fl.update(t,1.-.0*sad)
        for i,(o,sx) in enumerate(((fk,-1),(kn,1))): p=Vector((0,0,3.15-.10*sad))+Vector((sx*1.75,-1.65,-.30+.40*b_-.35*sad))*1.02; o.location=p+Vector((0,-.22,.28)); o.rotation_euler=(0,sx*(.12+.75*sad),0)
        for i,j in enumerate(jet): on=.2<T<2.4; sx=(-1,1)[i]; j.o.hide_render=not on; w=.06*math.sin(t*21+i); j.update([(sx*3.4,1.4,5.2),(sx*2.9+w,1.2,4.9),(sx*2.65-w,1.1,3.4),(sx*2.55,1.0,.4)])
        D_.fountain(t,((-2.55 if k%2 else 2.55),.6,.9),1.3,2.8,9.,.7,1.5,T>.35); push(cam,T/L('a4'),1.9,.5,(0,0,3.55),13.6,(0,-1.4,3))
    return f
# ------------ five pieces
def cheeks(b,t,a=1.65):
    c=math.sin(t*2*math.pi/BT)
    for i,s in enumerate((1,-1)): q=1.18+(a-1.18)*(.5+.5*c*s); b.cheek[i].scale=(q,)*3; b.cheek[i].location=hsurf((-1,1)[i]*(.56+.12*(q-1)),-.36,push=-.24); b.blush[i].location=hsurf((-1,1)[i]*.68,-.27,push=max(0,q-1)*.42)
def b2():
    "five pieces in his cheeks while the sun and the moon go round"
    M=clay; gloss('bsky','#64b4f5',.95,.9); rbox('sk',(30,.3,30),MATS['bsky'],None,(0,12,6),lmp=0); su=ball('sun9',(1.35,.3,1.35),gloss('sunb','#ffd24a',.5,2.6),None,lmp=.03); mo=ball('mo9',(1.15,.3,1.15),gloss('moon','#fff0c2',.6,1.8),None,lmp=.03); [ball('hl',(6,1.6,2.8),M('h'+c,c,scale=.5,bump=.8),None,(x,9.5,-.2),lmp=.03,seg=44) for x,c in((-4,'#79c65a'),(4.5,'#5fb04e'))]; rbox('gr',(30,18,.4),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,1,-.2)); b=Benny(); world('#8cc8ff',.45); W_=C.scene.world.node_tree.nodes['Background']; k1=area((-4,-8,8),(0,0,3),3,900,(1,.92,.8)); area((5,-6,5),(0,0,3),3,300,(.7,.8,1)); rim(p=420); cam=camera(46,6)
    def f(t,k):
        T=t-SH['b2'][0]; d=.18+T*1.7; p=d%1; day=ease((math.sin(2*math.pi*p)+.25)/.7); a=2*math.pi*p; su.location=(-4.0*math.cos(a),11,3.6+4.0*math.sin(a)); mo.location=(4.0*math.cos(a),11,3.6-4.0*math.sin(a)); setcol('bsky',mix(srgb('#18205c'),srgb('#64b4f5'),day),.8); W_.inputs[1].default_value=.22+.33*day; k1.data.energy=430+520*day; c=math.sin(t*2*math.pi/BT)
        b.pose(hip=(0,.1,1.0),sq=1-.035*c,lh=(-.9,-.55,.95),rh=(.9,-.55,.95),mouth='wavy',look=(.75*math.cos(a)*-1,.35),lid=(.18+.2*ease(T),)*2,brow=(-.2,-.2),browh=.05,head=(0,.07*c,0),k=k); cheeks(b,t,1.72); camset(cam,(0,-8.4+.6*T,3.7),(0,0,3.55),(0,-1,3))
    return f
def b3():
    cavern('#2a4a9a',(1,.88,.76),((.3,.6,1),(1,.35,.3))); J=JawJoint(); cam=camera(46,5)
    def f(t,k):
        T=t-SH['b3'][0]; o=.5+.5*math.sin(t*2*math.pi/BT); h=ease(T/1.2); J.update(o,t,h,look=(-.3+.2*math.sin(T*6),-.35*o),eye=1.05+.15*h,pup=1-.35*h,brow=-.5-.5*h,browh=.08+.08*h,mouth='open' if o>.35 or h>.7 else 'wavy',mo=(1.15,.8+.5*o),lid=.22*(1-h)+.10); push(cam,T/L('b3'),2.0,-.6,(-.05+.55*ease(T/2),0,4.6-.15*ease(T/2)),15.0,(1,-1.4,3.4))
    return f
def b4():
    M=clay; rbox('bk',(24,.6,26),M('pbk','#c22a4a',scale=.6,bump=.7),None,(0,4,5)); rays=[rbox('ry',(.75,.2,16),M('pry','#e04560',scale=.6,bump=.5),None,(0,3.6,3.4),bev=.05,sub=1,rot=(0,i*math.pi/6,0)) for i in range(6)]; b=Benny(); hm=[hammer('#ffd23c'),hammer('#3fc8e8')]; world('#7a3a6a',.45); area((-4,-8,8),(0,0,3),2.6,900,(1,.9,.78)); area((5,-6,4),(0,0,3),3,280,(.8,.8,1)); rim(p=520); cam=camera(46,6); Z=[Tube('zp',.07,gloss('zap','#ffe04a',.4,2.4),None,n=4,radii=[1.2,1,1,.2]) for _ in range(6)]
    for z in Z: z.sp.order_u=2
    def f(t,k):
        T=t-SH['b4'][0]; ph=(t/BT)%1; hit=math.exp(-((ph-.0)/.13)**2)+math.exp(-((ph-1.)/.13)**2); side=int(t/BT+.5)%2; [setattr(r_,'rotation_euler',(0,i*math.pi/6+T*.35,0)) for i,r_ in enumerate(rays)]
        b.pose(hip=(0,.1,1.0),sq=1-.05*hit,lh=(-1.0,-.95,1.75),rh=(1.0,-.95,1.75),mouth='grit',cheek=1.05,eye=1.1+.16*hit,pup=.7-.2*hit,look=(0,0),brow=(-1,-1),browh=.06+.1*hit,hair=.15+.6*hit,head=(.02,(.13 if side==0 else -.13)*hit,0),k=k); b.neck.scale=(1+.07*hit,1+.07*hit,1-.06*hit)
        for i,h in enumerate(hm): sx=(-1,1)[i]; q=hit if side==i else 0; h.location=(sx*2.55,-.55,1.55); h.rotation_euler=(0,-sx*(-.12+.62*q),0); h.scale=(1.05,)*3
        for i,z in enumerate(Z): a=math.radians((150,120,95,85,60,30)[i]); r0=1.55+.25*hit; z.o.hide_render=hit<.3; c=Vector((0,-.6,3.25)); d=Vector((math.cos(a),0,math.sin(a))); n=Vector((-d.z,0,d.x)); z.update([c+d*r0,c+d*(r0+.28)+n*.13,c+d*(r0+.45)-n*.10,c+d*(r0+.85)])
        camset(cam,(.06*hit*(1 if side else -1),-10.8+.6*T,3.7),(0,0,3.62),(0,-1,3.2))
    return f
def b5():
    world('#5a62c8',.55); rbox('bk',(24,.4,26),clay('hbk','#2c3488',scale=.6),None,(0,1.2,4)); H_=heads(); area((-4,-9,9),(0,0,3),3,1250,(1,.92,.82)); area((5,-8,3),(0,0,3),3,420,(.8,.86,1)); cam=camera(46,9); order=random.Random(9).sample(range(30),19); t1=PL['D']['b3']*.61+.30; tq=1.95; GU=[ball('fg',1,gloss('bubm9','#ff6fb4',.12),None,seg=22,lmp=0) for _ in range(30)]; rr=random.Random(4); dv=[(rr.uniform(-1.6,1.6),rr.uniform(1.5,3.6),rr.random()) for _ in GU]
    def f(t,k):
        T=t-SH['b5'][0]
        for i,(g,h,fc,tn,z) in enumerate(H_):
            ap=back((T-.02*i)/.22) if T>.02*i else 0; j=order.index(i) if i in order else 99; q=ease((T-t1-j*.055)/.16); p=math.exp(-((T-t1-j*.055-.12)/.10)**2); g.scale=(max(.001,ap)*(1+.12*p),)*3; pu=abs(math.sin(t*math.pi/BT+i)); h.rotation_euler=(0,.09*math.sin(t*(3 if q>.5 else 7)+i),0); setcol(tn,mix(srgb('#4a56b8'),srgb('#ffd23c'),q),.1+.45*q); z.hide_render=q>.3 or (k//2+i)%3==0
            fc.pose(look=(.25*math.sin(t*2+i),0),eye=1.05+.1*q,brow=-1+1.4*q,browh=.05+.06*q,mouth=('full' if T<tq+.012*i else ('sad','wavy')[i%2]) if q<.5 else ('open' if i%3 else 'smile'),mo=(1.25,.95),lid=.22*(1-q))
        for i,o in enumerate(GU):
            g=H_[i][0].location; vx,vz,p=dv[i]; ph=(T*.85+p)%1; rd=(.05+.20*ease(ph/.75)) if ph<.86 else .05; h=T-tq-.012*i
            if h<0: o.location=(g.x,g.y-.62-rd*.7,g.z-.24); o.scale=(rd,)*3; o.hide_render=T<.02*i+.25
            else: o.location=(g.x+vx*h,g.y-.8-2.2*h,g.z-.24+vz*h-7.5*h*h); o.scale=(.15,)*3; o.hide_render=o.location.z<-2.2
        camset(cam,(.8-.8*ease(T/3),-16.4+.9*ease(T/5.8),4.4),(0,0,4.35),(0,-.5,3.2))
    return f
# ------------ ten pieces
def c2():
    M=clay; cavern('#1f7f8a',(1,.88,.78),((.3,1,.9),(1,.5,.6))); G=Guts(); r=random.Random(4); me=sweetmesh(); Q=[]
    for i in range(54): lay=i//9; Q.append((inst(me,(0,0,0),(0,0,0),r.uniform(.46,.60)),Vector((-2.5+.63*(i%9)+r.uniform(-.1,.1),-2.0+r.uniform(-.35,.35),.05+.38*lay+r.uniform(-.05,.05)+.10*abs(4-(i%9)))),r.uniform(0,6),.20+i*.033))
    sw=[Sweet() for _ in range(3)]; rbox('fl',(18,6,.4),M('gfl','#2f9aa3',scale=.6,bump=.8),None,(0,0,-.35)); cam=camera(46,5.5)
    def f(t,k):
        T=t-SH['c2'][0]; pa=ease((T-.45)/.7); G.update(t,[((T*.55+i*.33)%1.1)-.05 for i in range(3)],.7,.25+.75*pa,look=(.4*math.sin(T*5),.6-1.1*pa),eye=1.15+.15*pa,pup=.8-.25*pa,brow=-.4-.6*pa,browh=.10+.06*pa,mouth='wavy' if T<.40 else 'open',mo=(1.2,1.1))
        for i,(o,p,a,t0) in enumerate(Q): u=(T-t0)/.42; o.hide_render=u<=0; q=min(1,max(0,u)); o.location=p+Vector((0,-.2*(1-q),6.5*(1-q*q)+(.16*abs(math.sin((u-1)*6))*math.exp(-(u-1)*3) if u>1 else 0))); o.rotation_euler=(a+3*(1-q),a*2+2*(1-q),a)
        for i,s in enumerate(sw):
            t0=.05+i*.25; u=T-t0; q=min(1,u/.42) if u>0 else 0; x=(-1.55,1.6,.1)[i]; z=(1.75,1.95,1.05)[i]; b_=.45*abs(math.sin(max(0,u-.42)*6.5)); show(s.g,u>0); s.pose((x+.1*math.sin(T*3+i),-3.0-.1*i,z+5.5*(1-q*q)+(b_ if u>.42 else 0)),.60,(0,.25*math.sin(T*6+i*2),0),hands=((-1.25,-.4,.75),(1.25,-.4,.75)),mouth='open',mo=(1.2,.9),brow=.2,browh=.08,eye=1.1)
            if u<=0: s.g.location=(0,0,-60)
        push(cam,T/L('c2'),1.2,-.4,(0,0,4.0),14.2,(0,-1.4,2.8))
    return f
def c3():
    cavern('#3a2a7a',(1,.88,.78),((.4,1,.5),(1,.4,.7))); M=clay; rbox('fl',(18,8,.4),M('gfl2','#7a4fc0',scale=.6,bump=.8),None,(0,0,-.2)); cs=('#62c94f','#ff8a3a','#3fc8e8'); G=[Germ(c,None,i+1) for i,c in enumerate(cs)]; me=sweetmesh(); S_=[inst(me,(0,0,0),(0,0,0),.50) for _ in range(12)]; GB=[ball('gsb',1,gloss('gasb','#c9f26a',.12,.25),None,seg=30,lmp=0) for _ in range(14)]; MATS['gasb'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.72; cam=camera(46,5); X=((-1.75,.2),(1.75,.2),(0,-1.3)); r=random.Random(3); R=[(r.uniform(-2.6,2.6),r.uniform(-.6,1.),r.uniform(.22,.55),r.random()) for _ in GB]
    def f(t,k):
        T=t-SH['c3'][0]; sw=ease((T-.85)/1.0)
        for i,g in enumerate(G): mu=math.sin(t*2*math.pi/BT*1.5+i*2); x,y=X[i]; s=.86+.24*sw; z=s*.95+.12*abs(mu)+(1.55 if i<2 else 0)*.0+.35*sw; g.pose((x*(1+.04*sw),y,z+(.75 if i<2 else 0)),s,(0,.08*mu,0),1-.06*mu*(1-sw)+.05*sw,hands=((x-.55*s-.35*sw,y-1.35*s,z+(.75 if i<2 else 0)-.15+.25*mu),(x+.55*s+.35*sw,y-1.35*s,z+(.75 if i<2 else 0)-.15-.25*mu)),look=(.2*math.sin(T*4+i),-.3),eye=1.1+.12*sw,brow=.3 if T<.9 else -.5,browh=.08+.08*sw,mouth='open' if T<.95 or T>1.5 else 'full',mo=(1.3,.75+.45*mu*(T<.95)))
        for i,o in enumerate(S_): g=i%3; x,y=X[g]; u=(T-.0-.07*(i//3)*2.4)/.45; q=max(0,min(1,u)); a=i*1.7; o.location=Vector((x+1.5*math.cos(a),y-2.2,.35+.1*i%.4)).lerp(Vector((x,y-1.0,1.25+(.75 if g<2 else 0))),q); o.scale=(.5*(1-.8*q),)*3; o.hide_render=u>=1; o.rotation_euler=(a+u,a,u*3)
        for i,o in enumerate(GB): x,y,s,p=R[i]; u=(T-.75-p*.6)*.8; o.hide_render=u<=0; o.location=(x+.15*math.sin(T*4+i),y-1.4,1.6+3.9*max(0,u)); o.scale=(s*min(1,max(.001,u*4)),)*3
        push(cam,T/L('c3'),1.0,.4,(0,0,2.75),11.6,(0,-1.4,2.0))
    return f
def c4():
    "the full lift"
    n=lift(); b=Benny(); m=Man('#3a78d8','#4a2c1a',False); w=guy('#c9ccd6','#e85a9a'); K=[ball('bun',.42,MATS['g_hair_#c9ccd6#e85a9a'],w.head,(0,.15,1.05),seg=20)]; cam=camera(46,6); g_=clay('gasc','#a6d84a',bump=.8); P=[(ball('gp',(q,q*.8,q*.85),g_,None,seg=20,lmp=.07),q) for q in [random.Random(i).uniform(.35,.62) for i in range(22)]]; r=random.Random(6); R=[(r.uniform(-1,1),r.uniform(-.3,1),r.random()) for _ in P]
    def f(t,k):
        T=t-SH['c4'][0]; t0=.45; h=T-t0; a=ease(h/.12); sh=ease((h-.40)/.18); n.data.body=str(7-int(T/.8)); b.root.location=(0,-1.5,0); bl=math.exp(-max(0,h)*2.2)*(h>0)
        b.pose(hip=(0,.0,1.0+.10*bl),lean=-.12*bl,lh=(-.85,-.55,1.0-.1*a),rh=(.85,-.55,1.0-.1*a),belly=kf(T,(0,1.75),(t0,1.85),(t0+.7,1.15)),mouth=pick(T,(0,'grit'),(t0,'o'),(t0+.55,'smile')),cheek=1.12 if T>t0+.55 else 1.02,eye=1.05+.2*a*(T<t0+.6),pup=.75,look=(0,0) if h<.55 else ((.8,0) if h<1.1 else (-.8,0)),brow=(-1,-1) if h<.55 else (.6,.6),browh=.10,head=(0,.04*flap(k)*(h<0),0),hair=.5*bl,k=k)
        for i,(q,x) in enumerate(((m.b,-2.05),(w,2.05))): sx=(-1,1)[i]; q.root.location=(x,.55,.0); q.root.rotation_euler=(0,0,-sx*.25); q.pose(lh=(-.9 if not(i==1 and sh>.5) else -.25,-.4-.75*sh*(i==1),.95+1.35*sh*(i==1)),rh=(.9 if not(i==0 and sh>.5) else .25,-.4-.75*sh*(i==0),.95+1.35*sh*(i==0)),mouth='small' if sh<.4 else 'scream',cheek=1.,look=(0,.2) if sh<.4 else (-sx*.8,-.2),eye=1+.22*sh,pup=1-.4*sh,brow=(0,0) if sh<.4 else (-1,-1),browh=.15*sh,lid=(.35*(1-sh),)*2,head=(0,-sx*0+sx*.12*sh,-sx*.25*sh),hair=.3*sh,k=k+i)
        for i,((o,q),(x,z,p)) in enumerate(zip(P,R)): u=h-p*.35; e=1-math.exp(-max(0,u)*2.4); o.hide_render=u<=0; o.location=(x*3.0*e,-.55-.8*(i%2)*0+.25*math.sin(i),.95+z*1.4*e+.5*max(0,u)); o.scale=(min(1,max(.001,u*5)),)*3; o.rotation_euler=(0,u*.6+i,0)
        j=.06*bl; camset(cam,(j*math.sin(k*9),-14.4+.9*T/L('c4'),3.6),(0,0,3.35),(0,-1.8,3))
    return f
# ------------ fifteen pieces
def lady():
    b=guy('#5a2a1a','#8a5ae0',False,None,'#e8674c'); H=MATS['g_hair_#5a2a1a#8a5ae0']; [Tube('lh',.24,H,b.head,n=4,radii=[1.2,1.25,1.,.5]).update([(sx*.80,y*.9,.55),(sx*1.10,y,.0),(sx*1.12,y+.05,-.65),(sx*.95,y,-1.10)]) for sx in(-1,1) for y in(-.10,.25,.55)]; [ball('er',.10,clay('sun','#ffd23c'),b.head,(sx*1.13,-.25,-.42),seg=12) for sx in(-1,1)]; return b
def d2():
    "at her desk, chewing, wrappers everywhere"
    M=clay; candy('#2f93d0','#4faee0','#ff9a2f'); rbox('dk',(7.4,2.0,.26),M('twood','#c98645'),None,(0,-1.5,1.75),bev=.09); rbox('df',(7.0,.2,1.7),M('twood2','#a8672f'),None,(0,-1.5,.85)); rbox('wn',(3.0,.2,2.6),M('white','#f7f3ea'),None,(-1.9,4.7,6.3)); rbox('wg',(2.6,.2,2.2),gloss('sky9','#8fd0f5',.5,.35),None,(-1.9,4.6,6.3)); b=lady(); r=random.Random(3); WR=[]
    for i in range(15): g=empty('wr'); rbox('wp',(.62,.42,.05),(gloss('wrs','#dfe6f0',.25),clay('wrp','#ff6fae'))[i%2],g,bev=.02,seg=2,sub=2,lmp=.06); WR.append((g,Vector((-2.35+1.18*(i%5)+r.uniform(-.1,.1),-1.15-.42*(i//5),1.95+.02*(i//5))),r.uniform(-.8,.8)))
    mg=inst({m.name:m for m in make_items()}['mug'],(1.95,-1.25,2.35),(0,0,-.4),1.); Bu=Bubble(b.head); cam=camera(46,6)
    def f(t,k):
        T=t-SH['d2'][0]; tb=1.05; u=ease((T-tb)/.8); pp=T>2.15; b.root.location=(0,.35,.45); b.pose(hip=(0,.1,1.05),sq=1-.03*math.sin(t*2*math.pi/BT)*(T<tb),lh=(-1.0,-1.0,1.55),rh=(1.0,-1.0,1.55),mouth='wavy' if T<tb else ('o' if not pp else 'grin'),look=(0,-.5) if T<tb else ((0,-.6) if not pp else (0,0)),brow=(.4,.4),browh=.08+.08*u,cheek=1.55 if tb<=T and not pp else 1.,head=(0,.05*math.sin(T*4),0),k=k)
        if T<tb: cheeks(b,t,1.6)
        Bu.update(.78*u if not pp else 0,1,t)
        for i,(g,p,a) in enumerate(WR): q=(T-.05-i*.055)/.3; show(g,q>0); e=min(1,max(0,q)); g.location=p+Vector((0,-.1,3.6*(1-e*e))); g.rotation_euler=(3*(1-e),2*(1-e),a+4*(1-e))
        push(cam,T/L('d2'),1.4,.6,(0,0,3.75),12.8,(0,-1,3))
    return f
def d3():
    s_=gut('#d95f92'); W_=MATS['water']; sw=[Sweet() for _ in range(3)]; RP=[Tube('rp',.085,clay('rope','#ffe2a8'),None,n=3,radii=[.7,.55,.7]) for _ in range(3)]; HO=[(-3.05,1.6,5.0),(3.05,1.6,4.6),(0.4,3.6,6.9)]; JT=[Tube('jt',.46,W_,None,n=5,radii=[.85,1,1.1,1.25,1.6]) for _ in range(3)]; [ball('hol',(.68,.4,.68),clay('riph','#4a0f22',var=0),None,p,seg=24) for p in HO]; D1=Drops(34,3,(.08,.22)); D2=Drops(34,7,(.08,.22)); cam=camera(46,5)
    def f(t,k):
        T=t-SH['d3'][0]; on=ease((T-.22)/.2); lv=kf(T,(0,.2),(.25,.2),(2.05,3.1)); s_.update(lv,t,.24); px=(-1.42,1.45,.02); py=(-1.3,-1.1,-2.6)
        for i,s in enumerate(sw):
            pull=math.sin(T*11+i*2)*(1-on); z=max(1.75,lv+.62)+.12*math.sin(T*7+i*2); x=px[i]; s.pose((x-.15*pull*(x>0 or -1),py[i],z),.72,(0,(.35*(1-on)*(-1 if x<0 else 1))+.14*math.sin(T*6+i),0),hands=((-1.2,-.4,.95),(1.2,-.4,.95)),mouth='open',mo=(1.3,1.),brow=.7,browh=.06,eye=1.12,look=(0,.2)); h=Vector((x,py[i]-.2,z))+Vector(((1.2 if x>0 else -1.2)*.72,-.4*.72,.95*.72)); RP[i].update([h,(h+Vector(HO[i]))/2+Vector((0,0,-.25*on)),Vector(HO[i])]); j=JT[i]; hx,hy,hz=HO[i]; j.o.hide_render=on<.05; dx=-math.copysign(1.,hx)*(i<2); w=.06*math.sin(t*23+i); e=on
            j.update([(hx,hy-.1,hz),(hx+dx*.5*e,hy-.7*e,hz+.05*e+w),(hx+dx*.95*e,hy-1.2*e,hz-.6*e),(hx+dx*1.2*e,hy-1.5*e,hz-1.5*e+w),(hx+dx*1.3*e,hy-1.7*e,hz+(lv-.2-hz)*e)])
        D1.fountain(t,(-1.8,-.3,lv+.1),2.,3.6,9.,.75,1.6,on>.5); D2.fountain(t+.2,(1.85,-.3,lv+.1),2.,3.6,9.,.75,1.6,on>.5); camset(cam,(.12*math.sin(T*4),-13.9+.8*T,3.9+.1*math.sin(T*7)),(0,0,3.75),(0,-1.8,3)); cam.rotation_euler.rotate_axis('Z',.045*math.sin(T*4))
    return f
def d4():
    "corridor: in and out of the toilet door, a counter over it"
    M=clay; candy('#3fae80','#5cc498','#ff7a3a'); rbox('fr',(3.3,.3,5.6),M('white','#f7f3ea'),None,(1.05,4.6,2.8),bev=.1); rbox('in',(2.7,.2,5.0),M('dkin','#2a2f5a'),None,(1.05,4.42,2.6)); dr=empty('dr',None,(-.28,4.25,0)); rbox('dd',(2.65,.2,4.95),M('door9b','#7a4fd0'),dr,(1.33,0,2.55),bev=.1); ball('dk',.14,M('sun','#ffd23c'),dr,(2.35,-.18,2.5),seg=14); 
    sg=empty('ts',dr,(1.33,-.16,3.75)); rbox('tb',(1.7,.12,.7),M('white','#f7f3ea'),sg,bev=.08); n0=num('TOILET','#7a4fd0',.36,sg); n0.location=(0,-.09,0); cb=empty('cb',None,(-1.75,3.9,4.0)); rbox('cbb',(1.9,.24,2.1),M('dk','#23243a'),cb,bev=.18); nb=num('0','#ffd23c',1.25,cb); nb.location=(0,-.18,0); b=lady(); RL=Tube('rl',.10,M('white','#fdfaf2'),None,n=7); puf=[ball('pf',.28,M('white','#f7f3ea'),None,seg=16,lmp=.08) for _ in range(6)]; cam=camera(46,6.5); lv=2*BT
    def f(t,k):
        T=t-SH['d4'][0]; per=BT*1.0; cyc=T/per; i=int(cyc); u=cyc-i; out=i%2==1; n=min(12,int(round(12*ease(min(1,T/2.75)))) if T<2.75 else 12); nb.data.body=str(max(1,n)); cb.scale=(1+.08*math.sin(math.pi*min(1,(T*4.6)%1)),)*3
        A=Vector((.35,-2.2,0)); Bp=Vector((1.05,3.2,0)); last=T>L('d4')-.42
        q=ease(u) if not out else 1-ease(u); p=A.lerp(Bp,q); ph=T*3.4; w=walk(ph,.85,.5,1.05,.8) ; b.root.location=p; b.root.rotation_euler=(0,0,(2.6 if not out else -.35)); b.pose(mouth='scream',cheek=1.,eye=1.2,pup=.6,brow=(-1,-1),browh=.16,look=(0,0),hair=.4,head=(0,.08*flap(k),0),k=k,**w); vis=q<.90; show(b.root,True) if 0 else None; b.root.scale=(1,1,1) if vis else (.001,)*3
        dr.rotation_euler=(0,0,-1.75*math.exp(-((q-.92)/.30)**2)); 
        for j,o in enumerate(puf): v=(T*2.6+j/6)%1; o.location=p+Vector((.5*math.sin(j*2),(-.7 if not out else .7)-.2*v,.25+.5*v)); o.scale=(max(.001,(1-v)*(1 if vis else .001)),)*3
        RL.update([p+Vector((.6*(-1 if out else 1),.0,1.3))]+[A.lerp(Bp,v)+Vector((.9*math.sin(v*7+T*3)*.5+.7,.1,.25+.35*abs(math.sin(v*9+T*5)))) for v in(.75,.6,.45,.3,.15,0.)]) ; RL.o.hide_render=True
        camset(cam,(-.25+.3*T/L('d4'),-12.6+.8*T/L('d4'),4.2),(-.10,1.,3.75),(0,1.,3))
    return f
def i1():
    "two doctors who can't work it out"
    g,L_=interro(); L_.data.energy=520; M=clay; rbox('tb',(5.6,1.9,.24),M('twood2','#a8672f'),None,(0,-1.9,1.35),bev=.09); D_=[coat(guy(h,'#f4f1ea',ta,None,'#3a4a7a')) for h,ta in(('#3a2418',True),('#d9a441',False))]; r=random.Random(5); [rbox('pp',(.95,.70,.03),M('white','#f7f3ea'),None,(r.uniform(-2.2,2.2),r.uniform(-2.6,-1.3),1.50+.02*i),bev=.01,sub=1,rot=(0,0,r.uniform(-.6,.6))) for i in range(9)]; Q=[num('?','#ffd23c',.95) for _ in range(5)]; mg=empty('mgn'); inst(IB().torus(.62,.10,'#ffd23c',rot=UP,k=40).done('mgr'),(0,0,0),(0,0,0),1.).parent=mg; ball('mgl',(.58,.04,.58),glassm(.13),mg,seg=30,lmp=0); Tube('mgh',.11,clay('wood','#b9773f'),mg,n=2).update([(0,0,-.68),(0,0,-1.5)]); cam=camera(46,5.5); cal=num('8 MONTHS','#ff6fae',.5)
    cal.hide_render=True
    def f(t,k):
        T=t-SH['i1'][0]; g.rotation_euler=(0,.10*math.sin(T*2.2),0); L_.location=(1.2*math.sin(T*2.2)*-.6,-.8,6.4)
        for i,b in enumerate(D_):
            sx=(-1,1)[i]; b.root.location=(sx*1.38,-.1,.15); b.root.rotation_euler=(0,0,sx*-.12); s=math.sin(T*8)
            if i==0: b.pose(lh=(-.95,-1.0,1.65),rh=(.62,-1.25,2.15),mouth='wavy',look=(.4*math.sin(T*3),-.2),eye=1.05,brow=(.8,-.6),browh=.10,head=(.05,.12,0),k=k)
            else: b.pose(lh=(-1.0,-1.0,1.65),rh=(1.20,-.25,3.25+.12*s),mouth='small',look=(.1,.75),eye=1.05,brow=(-.6,.8),browh=.12,head=(0,-.13+.03*s,0),k=k+3)
        b=D_[0]; mg.location=(-.52,-1.95,2.88); mg.rotation_euler=(0,-.25,0); mg.scale=(.95,)*3; b.eyes[1].scale=(1.45,1,1.45)
        for i,o in enumerate(Q): q=(T-.25-i*.33)/.22; o.hide_render=q<=0; o.scale=(max(.001,back(q) if q>0 else 0)*(.8+.25*(i%2)),)*3; o.location=((-2.35,2.4,-.25,1.35,-1.35)[i],-.4,(5.0,5.15,5.35,5.55,5.65)[i]+.10*math.sin(T*3+i)); o.rotation_euler=(math.pi/2,.18*math.sin(T*2.5+i*2),0)
        push(cam,T/L('i1'),1.0,-.4,(0,0,3.85),13.6,(0,-1,3))
    return f
def i2():
    "the culprit under the lamp"
    g,L_=interro(); G=Gum(); M=clay; rbox('st',(2.0,1.5,.3),M('wood2','#a8622f'),None,(0,-.6,1.35),bev=.12); [Tube('sl',.12,M('wood2','#a8622f'),None,n=2).update([(x*.7,-.6+y*.45,1.25),(x*.95,-.6+y*.6,0)]) for x in(-1,1) for y in(-1,1)]; cone=mesh('cn',[(0,-.6,7.2)]+[(2.3*math.cos(i*math.pi/16),-.6+1.6*math.sin(i*math.pi/16),.05) for i in range(32)],[(0,1+i,1+(i+1)%32) for i in range(32)],gloss('cone9','#ffeaa8',.9,.5)); MATS['cone9'].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.055; cam=camera(46,5); r_=area((0,1.8,4.5),(0,-.6,2.5),1.2,0,(1,.45,.8)); W_=[ball('hs',(.10,.07,.16),gloss('sweat','#9fdcff',.08),None,seg=12) for _ in range(4)]
    def f(t,k):
        T=t-SH['i2'][0]; on=1. if T>.10 and not .16<T<.24 else .0; L_.data.energy=1050*on; r_.data.energy=420*on; cone.hide_render=on<.5; MATS['lbb'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.3+5*on; g.rotation_euler=(0,.05*math.sin(T*2),0); q=ease((T-.95)/.25); sh=.10*math.exp(-max(0,T-.1)*4)*(T>.1)
        G.pose((.03*flap(k)*(T<.9),-.7,2.72+sh),1.10,(0,.06*math.sin(T*3)*q,0),1-.05*(1-q)+.02*math.sin(T*9),hands=((-1.5,-.6,1.05),(1.5,-.6,1.05)) if T<.95 else ((-1.35-.2*q,-.75,.35+.1*math.sin(T*9)),(1.35+.2*q,-.75,.35-.1*math.sin(T*9))),look=(0,0) if T<.45 else kf(T,(.45,(-.8,0)),(.8,(.8,0)),(1.1,(0,0))),eye=1.28-.18*q,pup=.55+.45*q,brow=-1+1.3*q,browh=.16-.06*q,mouth='wavy' if T<.95 else 'open',mo=(1.75,.62))
        for i,o in enumerate(W_): u=(T*1.2+i/4)%1; o.location=((-1)**i*(1.15+.5*u),-1.6,3.5+.4*u-1.6*u*u); o.hide_render=on<.5 or T>1.1
        push(cam,T/L('i2'),2.2,0,(0,0,3.35),14.2,(0,-1.4,3))
    return f
# ------------ forty-nine pieces
def e1():
    candy('#ff4f98','#ff74ae','#7a4fd0'); rbox('ctr',(12,1.0,1.55),clay('ctp','#7a4fd0'),None,(0,-3.7,.10),bev=.14); rbox('ctt',(12,1.3,.24),clay('cream','#fff6e4'),None,(0,-3.7,.98),bev=.1); g,B_,P=week((0,2.2,4.75)); b=Benny(); cam=camera(46,8); area((0,-6,10),(0,2,5),3,260,(1,.95,.9))
    def f(t,k):
        T=t-SH['e1'][0]; e1u(T,t,k); 
    def e1u(T,t,k):
        for i,(o,p) in enumerate(zip(B_,P)): q=(T-.0-.026*i)/.22; o.hide_render=q<=0; e=min(1,max(0,q)); o.location=p+Vector((0,-3.2*(1-e)**2,1.2*math.sin(math.pi*e)*.5)); o.scale=(back(q) if q>0 else .001,)*3
        b.root.location=(0,-1.7,-.75); u=ease((T-.2)/.5); b.pose(lh=(-1.35,-.3,2.35+.45*u+.12*flap(k)),rh=(1.35,-.3,2.35+.45*u-.12*flap(k)),mouth='grin',look=(.5*math.sin(T*4),.8),eye=1.12,brow=(.6,.6),browh=.14,head=(-.16,.05*math.sin(T*6),0),hair=.12,k=k); j=.05*math.exp(-T*4); camset(cam,(j*math.sin(k*9),-15.6+.9*T/L('e1'),4.4),(0,0,4.85),(0,.6,3.6))
    return f
def e2():
    candy('#ff4f98','#ff74ae','#7a4fd0'); rbox('ctr',(12,1.0,1.55),clay('ctp','#7a4fd0'),None,(0,-3.7,.10),bev=.14); rbox('ctt',(12,1.3,.24),clay('cream','#fff6e4'),None,(0,-3.7,.98),bev=.1); g,B_,P=week((0,2.2,4.75)); b=Benny(); cam=camera(46,8); area((0,-6,10),(0,2,5),3,260,(1,.95,.9)); r=random.Random(2); od=sorted(range(49),key=lambda i:-(i//7)*0+i+r.random()*5)
    def f(t,k):
        T=t-SH['e2'][0]; M_=Vector((0,-2.75,1.95)); done=0
        for n,i in enumerate(od):
            o=B_[i]; u=(T-.10-n*.030)/.34; q=min(1,max(0,u)); s=q*q; o.location=P[i].lerp(M_,s)+Vector((.8*math.sin(math.pi*q)*math.sin(i*2.1),-1.7*math.sin(math.pi*q),.3*math.sin(math.pi*q))); o.hide_render=u>=1; o.scale=(1-.25*s,)*3; done+=u>=1
        fu=done/49; gl=math.sin(t*2*math.pi/BT*1.5); b.root.location=(0,-1.7,-.75); b.pose(hip=(0,0,1.0+.25*fu),sq=1+.05*gl,lh=(-1.35-.3*fu,-.5,1.7+.35*gl),rh=(1.35+.3*fu,-.5,1.7-.35*gl),mouth='scream' if fu<1 else 'full',cheek=1. if fu<1 else 1.6,belly=1+1.25*fu,look=(0,.6) if fu<.8 else (0,0),eye=1.1+.18*fu,pup=1-.35*fu,brow=(.3-1.2*fu,)*2,browh=.14,head=(-.10+.10*fu,.05*gl,0),hair=.2+.3*fu,k=k); camset(cam,(0,-14.7+.6*T,4.3),(0,0,4.75-.35*ease(T/2)),(0,-1.5,3.0))
    return f
def e3():
    "one gum strolling to the way out with its suitcase"
    ex=exitway(); G=Gum(); cam=camera(46,5.5); cb=empty('cal',None,(-1.55,1.6,5.25)); W_=clay('white','#f7f3ea'); rbox('cb',(2.1,.22,1.9),W_,cb,bev=.12); rbox('ct',(2.1,.26,.55),clay('red','#d8352e'),cb,(0,-.03,.70),bev=.08); n=num('DAY','#fff8ea',.42,cb); n.location=(0,-.20,.70); d=num('1','#23243a',1.0,cb); d.location=(0,-.15,-.30); dl=ex.children
    sl=area((1.75,.6,3.2),(0,-1.5,1.6),1.,160,(.6,1,.75))
    def f(t,k):
        T=t-SH['e3'][0]; T1=2.15; u=min(1,T/T1); y=-1.4+1.2*ease(T/T1)*1.; x=-2.55+3.95*u; ph=T*2.2; dd=1+int(min(2,T/.72)); d.data.body=str(dd); fl=(T/.72)%1; cb.scale=(1+.10*math.exp(-fl*8)*(T<2.16),)*3; wv=T>T1; bob=.10*abs(math.sin(ph*2*math.pi)) if not wv else .05*abs(math.sin(T*8)); go=ease((T-2.85)/.35)
        G.pose((x+.35*go,y+2.0*go,1.42+bob),.95*(1-.12*go),(0,.07*math.sin(ph*2*math.pi)*(not wv),.35 if not wv else 0),1.,hands=((-1.35,-.5,.15+.2*math.sin(ph*6.28)) if not wv else (-1.25,-.6,1.25+.25*math.sin(T*16)),(1.40,-.45,-.15)),walk=ph if not wv or go>0 else None,shades=1,case=True,mouth='smile' if not wv else 'open',mo=(1.5,.8),brow=.3,browh=.12)
        camset(cam,(-.5+.5*u,-14.4+1.0*T/L('e3'),3.8),(0,0,3.75),(0,-1.2,2))
    return f
def e4():
    s_=gut('#c94a86'); show(s_.o,False); l=Lump(None,64); r=random.Random(8); F_=[(gumball(i,r.uniform(.26,.36),None,(0,0,0),16),r.uniform(0,6.28),r.uniform(3.0,4.2),r.random()) for i in range(40)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['e4'][0]; g=ease(T/1.55); snap=back((T-1.55)/.35) if T>1.55 else 0; sc=.85+1.05*g+.55*snap; l.pose((.05*flap(k)*(g<1),.4,3.55),sc,.15+.85*g,(0,.10*math.sin(T*5)*(1-g)+.05*math.sin(T*3),0),1+.05*math.sin(T*9),t,mouth='wavy' if T<1.45 else 'open',mo=(1.75,.95+.12*math.sin(T*14)),brow=-.6 if T<1.45 else 1.1,browh=.10 if T<1.45 else .02,eye=1.1,pup=.8 if T<1.45 else 1.,look=(.6*math.sin(T*7),0) if T<1.45 else (0,-.05))
        for i,(o,a,R_,p) in enumerate(F_): u=(T-.05-p*1.15)/.45; q=max(0,min(1,u)); o.hide_render=u<=0 or u>=1; o.location=Vector((R_*math.cos(a),-7+0*i,3.6+R_*1.1*math.sin(a))).lerp(Vector((.8*sc*math.cos(a),-.6,3.55+.8*sc*math.sin(a))),q)
        j=.10*math.exp(-max(0,T-1.6)*5)*(T>1.6); camset(cam,(j*math.sin(k*9),-12.6+1.0*T/L('e4'),3.7+j),(0,0,3.75),(0,-1.2,3.5))
    return f
def e5():
    "hospital: tug of war with a gum rope that comes out from behind a curtain"
    M=clay; rbox('fl',(18,14,.2),M('hfl','#cfe4ea'),None,(0,0,-.1)); rbox('w',(18,.3,16),M('hw','#3fa79c'),None,(0,3.8,7.9)); rbox('wb',(18,.2,2.6),M('hw2','#2f8f86'),None,(0,3.6,1.3)); Tube('rl',.08,M('metal','#cfd6de',rough=.25),None,n=2).update([(-4.5,1.2,6.2),(-.9,1.2,6.2)]); [rbox('cu',(.62,.34,5.7),M(('cua','cub')[i%2],('#5aa0f0','#7ab6f7')[i%2]),None,(-3.9+i*.55,1.2+.10*(i%2),3.25),bev=.16) for i in range(6)]
    g=empty('sg',None,(1.5,3.5,5.7)); ball('rx',(.95,.12,.95),M('grn','#1f9e6a'),g,seg=40); [rbox('ry',z,M('white','#f7f3ea'),g,(0,-.12,0),bev=.05) for z in((.34,.12,1.15),(1.15,.12,.34))]
    D_=[coat(guy(h,'#f4f1ea',ta,None,'#3a4a7a')) for h,ta in(('#3a2418',True),('#d9a441',False))]; n=26; RP=Tube('grp',.23,MATS.get('gumm') or clay('gumm','#ff6fae',rough=.28,bump=.35),None,n=7); bl=[gumball(i,.20+.05*(i%3),None,(0,0,0),14) for i in range(n)]; world('#d8f2f0',.45); area((-4.5,-7,9),(0,0,2.6),3,800,(1,.92,.8)); area((6,-6,5),(0,0,2.6),4,260,(.8,.88,1)); rim((.5,.8,1),(1,.5,.8),420); cam=camera(46,6.5); l=Lump(None,64); st=[ball('ys',.11,gloss('zap','#ffe04a',.4,1.8),None,seg=8,lmp=0) for _ in range(12)]
    def f(t,k):
        T=t-SH['e5'][0]; t1=2.05; h=T-t1; pl=max(0,math.sin(T*2*math.pi/(2*BT)-.6))**.6; s_=min(1,T/t1); back_=.55*s_*0+.30*pl if h<0 else .3
        for i,b in enumerate(D_):
            fall_=ease(h/.28); x0=(-.05,1.75)[i]+.62*pl*(h<0)+.30*s_*(h<0); b.root.location=(x0+.55*fall_*(1-i*.4),-1.0-.35*i,.12*abs(math.sin(T*2*math.pi/BT))*(h<0)); b.root.rotation_euler=(0,.12*(1-fall_)+.34*pl*(h<0),-.55*(1-fall_)); 
            if h<0: b.pose(hip=(0,0,.95),lh=(-1.10,-.80,1.55+.1*i),rh=(-.55,-.95,1.45+.1*i),lf=(-.75,-.25,.2),rf=(.55,-.05,.2),mouth='grit' if pl>.25 else 'scream',cheek=1.05,eye=1.02+.2*pl,pup=.8,look=(-.7,-.2),brow=(-.9,.9),browh=.04+.10*pl,head=(0,.10*math.sin(T*9+i),0),k=k+i)
            else: b.pose(hip=(0,.2,1.0-.45*fall_),lh=(-1.2,-.5,1.0+.9*fall_),rh=(1.2,-.5,1.0+.9*fall_),lf=(-.65,-1.25*fall_,.25),rf=(.65,-1.25*fall_,.25),lfr=(-.45*fall_,0,0),rfr=(-.45*fall_,0,0),mouth='o' if h<.5 else 'grin',eye=1.2,look=(-.7,.3),brow=(-.4,-.4),browh=.16,k=k+i)
        a=Vector((-1.45,.95,2.15)); hs=[D_[0].root.matrix_world@Vector((-.85,-.95,1.60)) if 0 else D_[0].root.location+Vector((-.70,-1.05,1.62)),D_[1].root.location+Vector((-.70,-1.05,1.72))]; e=hs[1]+Vector((.65,-.1,-.55)); sg=.75*(1-pl)*(1-s_*.5)+.05*math.sin(T*22); PT=[a,a.lerp(hs[0],.33)+Vector((0,-.1,-sg)),a.lerp(hs[0],.67)+Vector((0,-.15,-sg)),hs[0],hs[0].lerp(hs[1],.5)+Vector((0,-.1,-.15)),hs[1],e]
        RP.o.hide_render=h>=0; RP.radii=[1.6,1.15-.55*pl,1.0-.55*pl,1.1,1.0,1.1,1.3]; RP.update(PT)
        for i,o in enumerate(bl): u=i/(n-1)*5.9; j=int(u); o.location=PT[j].lerp(PT[min(6,j+1)],u-j)+Vector((.05*math.sin(i*2),-.14,.10*math.cos(i*3))); o.hide_render=h>=0
        q=max(0,h); z=kf(q,(0,2.4),(.22,4.35),(.55,2.55),(.70,2.85),(.85,2.55)); l.pose((-1.2+1.05*ease(q/.5),-1.9,z*.72 if q>.5 else z*.8),1.12,1.,(0,.6*(1-ease(q/.5))+.05*math.sin(T*8),0),1-.18*math.exp(-((q-.56)/.07)**2),t,mouth='open',mo=(1.0,1.2),brow=-1,browh=.14,eye=1.2,pup=.6) if h>=0 else None; show(l.g,h>=0); l.pose((-40,0,0)) if h<0 else None
        for i,o in enumerate(st): c=i*.5236; v=h*2.; o.hide_render=not 0<v<1; o.location=(-1.2+math.cos(c)*(.6+2.*v),-1.6,2.6+math.sin(c)*(.6+2.*v))
        camset(cam,(1.3-.4*T/L('e5'),-15.9+1.0*T/L('e5'),4.0),(.88,0,3.75),(0,-1.2,2.4))
    return f
def zq():
    b=stage(); cam=camera(46,6); P=Porthole(b,.98); S_=strings(b); gb=[gumball(i,.24+.05*(i%3),None,(random.Random(i).choice((-1,1))*random.Random(i+5).uniform(1.3,3.4),random.Random(i+9).uniform(-2.6,1.8),.24)) for i in range(26)]; t1=L('zq')-.4167; lp=ball('lp',.20,clay('gumm','#ff6fae',rough=.28,bump=.35),None,seg=18)
    def f(t,k):
        T=t-SH['zq'][0]; end=T>=t1-1e-4; show(P.g,end); [setattr(s.o,'hide_render',not end) for s in S_]; [setattr(o,'hide_render',not end) for o in gb]; lp.hide_render=True
        if end: u=T-t1; hero(b,P,S_,u-.4167,k,0); camset(cam,(.25*math.sin((u-.4167)*2.2),-13.0-.5*(.4167-u),3.7),(0,0,3.62),(0,-1.1,2.6)); cam.rotation_euler.rotate_axis('Z',.05*math.sin((u-.4167)*4)); return
        g=2.15; h=T-g; c=math.sin(t*2*math.pi/BT)*(h<0); q=math.exp(-((h-.12)/.10)**2); w=ease((h-.2)/.15); dn=ease((h-1.05)/.25)
        b.pose(hip=(0,.1,1.0),sq=1-.03*c-.13*q+.05*math.exp(-((h-.35)/.10)**2),lh=(-.95,-.5,.95) if w<.5 else (-1.12,-.95,1.95),rh=(.95,-.5,.95) if w<.5 else (1.12,-.95,1.95),mouth='wavy' if h<0 else ('full' if h<.35 else ('small' if h<1.05 else 'wavy')),look=(0,0) if h<1.0 else (0,-.85*dn*(h<1.75)),eye=1.03+.27*w,pup=1-.45*w,brow=(.3,-.1) if h<0 else (-1,-1),browh=.08+.14*w,hair=.5*q+.18*w,head=(.0+.18*dn*(h<1.75),.06*c,0),cheek=1.05,lid=(1,1) if .02<h<.16 else (0,0),belly=1.+.12*math.exp(-((h-.65)/.12)**2)+(.42*ease((h-1.25)/.5)+.10*math.sin(h*17)*ease((h-1.25)/.3) if h>1.25 else 0),k=k)
        if h<0: cheeks(b,t,1.6)
        push(cam,T/L('zq'),2.2,.3,(0,0,3.68),11.8,(0,-1,3.2),.3)
    return f
PL=json.load(open(EP+'/plan.json'))
