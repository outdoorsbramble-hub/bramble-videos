from sets4 import *
SH={'s1':(0,2.6),'s2':(2.6,4.6),'s3':(4.6,9.0),'s4':(9.0,13.4),'s5':(13.4,16.2),'s6':(16.2,19.6),'s7':(19.6,23.4),'s8':(23.4,27.6),'s9':(27.6,31.0),'s10':(31.0,33.6),'s11':(33.6,35.8),'s12':(35.8,38.2),'s13':(38.2,40.6),'s14':(40.6,44.2),'s15':(44.2,51.6),'s16':(51.6,55.6),'s17':(55.6,60.0)}
lin=lambda x:max(0,min(1,x))
def s1():
    shop(); b=Benny(); r=random.Random(8); C_=[inst(cube_mesh(),(x,y,.25+z),(0,0,r.uniform(0,3)),.52) for x,y,z in((-2.5,-1.2,0),(-2.1,-.6,0),(-2.35,-.9,.52),(2.4,-1.0,0),(2.0,-1.7,0),(2.75,-.4,0),(2.5,-.8,.52),(-1.5,-2.3,0),(1.2,-2.6,0),(-2.9,-2.1,0))]; cam=camera(46,5)
    def f(t,k):
        w=math.sin(t*3.2); bl=kf(t,(0,1.75),(.17,2.1),(.33,2.0),(.58,2.42),(.75,2.32),(1.0,2.75),(1.17,2.6),(9,2.65)); up=ease((t-1.0)/.9); j=sum(math.exp(-(t-x)*7)*(t>=x) for x in(.0,.42,.84)); z0=.95*up+.08*w*up
        b.root.location=(0,-.3,z0); b.root.rotation_euler=(0,.07*w*up,0)
        b.pose(hip=(0,0,1.0),lean=-.10,belly=bl,lh=(-1.75,-.55-.2*up,2.0+.9*up+.12*math.sin(t*6)),rh=(1.75,-.55-.2*up,2.0+.9*up-.12*math.sin(t*6)),lf=(-.45,-.1-.25*up,.2-.22*up),rf=(.45,-.1-.25*up,.2-.22*up),lfr=(.5*up,0,-.1),rfr=(.5*up,0,.1),mouth=pick(t,(0,'grit'),(.42,'scream')),cheek=1.0,eye=1.1+.12*(t>.42),pup=.7,look=kf(t,(0,(0,-.7)),(.45,(0,-.7)),(.62,(0,0))),brow=(-1,-1),browh=.12+.08*(t>.42),hair=.2+.6*(t>.42),head=(.10*(t<.5),.05*w,0),sq=1-.06*j*math.sin(t*28),k=k)
        for i,o in enumerate(C_): o.location.z=.25+(.52 if i in(2,6) else 0)+.10*abs(math.sin(t*20+i))*j
        z=ease(t/2.6); camset(cam,(.5-.5*z,-13.4+.9*z,3.2),(0,0,3.0+.1*z),(0,-1.2,2.6))
    return f
def s2():
    shop(); b=Benny(); C_=Cubes([(0,0,0)],.82); cam=camera(48,3.6)
    def f(t,k):
        T=t-SH['s2'][0]; w=math.sin(T*3); h=Vector((1.42,-1.15,kf(T,(0,.9),(.3,1.55),(.4,1.46),(9,1.46))+.03*w)); b.root.location=(-.55,0,0)
        b.pose(hip=(0,0,1.0),rh=h,lh=(-1.0,-.4,1.2),mouth='smile' if T<.9 else 'grin',look=kf(T,(0,(.7,-.6)),(.95,(.7,-.6)),(1.15,(0,0))),lid=(0,0) if not 1.3<T<1.55 else (1,0),browh=.06,brow=(.2,.2),head=(0,.05*w,kf(T,(0,.22),(.95,.22),(1.2,.04))),k=k,sq=1+.012*w)
        C_.p[0]=b.root.location+h+Vector((.12,-.42,.30)); C_.r[0]=(.1,.0,T*.9+.4); C_.update(T,.12,.1,.15)
        z=ease(T/2); camset(cam,(.3-.2*z,-11.6+.7*z,3.4),(.1,0,3.25),(0,-1,3.2))
    return f
CP=[(-1.7,-.2,4.95),(1.7,-.1,4.85),(-2.1,-.4,3.3),(2.1,-.5,3.15),(-1.25,-.6,1.55),(1.3,-.7,1.45)]
def s3():
    vessel(); F_=Flow(26); Ce=[Cell() for _ in CP]; cu=Cubes([(0,-1,3.45)],1.35); gl=area((0,-5.5,5.2),(0,-1,3.4),1.2,160,(1,1,.95)); cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['s3'][0]; F_.update(t); w=math.sin(T*2); cu.p[0]=Vector((.08*w,-1,kf(T,(0,3.2),(.8,3.45))+.10*math.sin(T*2.6))); cu.r[0]=(.35+.1*w,.25,T*.55+.5); cu.update(T,-1,.1); rn=T>3.1
        for i,(c,p) in enumerate(zip(Ce,CP)):
            a=math.sin(T*2.2+i*1.3); d=Vector((0,0,3.45))-Vector(p); lk=(max(-.9,min(.9,d.x*.55)),max(-.8,min(.8,d.z*.45))); e=ease((T-.15-.08*i)/.5)
            c.pose((p[0]*(1.6-.6*e),p[1]+.1*a,p[2]+.12*a),.74,(0,.10*a,0),1+.03*a,look=lk if not rn else (0,0),mouth=('smile','full','open','smile','full','smile')[i] if not rn else 'smile',mo=(.6,.6),eye=1+.12*(T>.6 and not rn),lid=1. if 3.0<T<3.12 else .06,browh=.08*(not rn))
        z=ease(T/4.4); camset(cam,(-.4+.7*z,-12.6+.9*z,3.6),(0,0,3.85),(0,-1.2,3.4))
    return f
def can(parent=None):
    M=gloss('canm','#7a35d6',.22); g=empty('can',parent); inst(IB().lathe([(0,-.8),(.44,-.8),(.5,-.72),(.5,-.6)],'#dfe5ea',k=32).lathe([(.51,-.62),(.52,-.6),(.52,.6),(.51,.62)],'#7a35d6',k=32).lathe([(.5,.6),(.5,.68),(.43,.8),(.4,.8),(.4,.74),(0,.74)],'#dfe5ea',k=32).lathe([(.525,-.45),(.53,-.44),(.53,-.36),(.525,-.35)],'#ffd23c',k=32).se((.05,-.12,.79),(.14,.1,.03),'#b9c2ca',k=12).done('canm'),(0,0,0),(0,0,0),1.).parent=g; n=num('COLA','#ffd23c',.30,g); n.location=(0,-.53,.08); return g
def s4():
    kitchen(); b=Benny(); cn=can(b.root); cn.scale=(1.05,)*3; P=grid(3,3,.66,(-1.68,-.7,2.25)); C_=Cubes(P,.6); M=clay; rbox('stt',(2.2,1.0,.2),M('red','#d8352e'),None,(-1.68,-.7,1.16),bev=.09); [rbox('stl',(.2,.7,1.1),M('wood2','#a8622f'),None,(-1.68+x,-.7,.55),bev=.06) for x in(-.9,.9)]; fz=[ball('fz',.05+.02*(i%3),gloss('foam','#ffffff',.3),b.root,seg=10,lmp=0) for i in range(12)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['s4'][0]; w=math.sin(T*2.6); C_.update(T,.45,.13)
        if T>2.45:   # the two cubes over the daily limit (7) jump about
            for i in(7,8): C_.o[i].location.z+=.42*abs(math.sin((T-2.45)*6.2+(i-7)*1.1)); C_.o[i].rotation_euler=(0,.22*math.sin((T-2.45)*6.2+i),C_.r[i][2])
        o_=T>2.5; h=Vector((1.2,-1.2,2.15+.05*w)); b.root.location=(.62,-.1,0)
        b.pose(hip=(0,0,1.0),rh=h,lh=kf(T,(0,(-1.0,-.4,1.2)),(2.5,(-1.0,-.4,1.2)),(2.8,(-.55,-1.15,2.35))),look=kf(T,(0,(-.8,-.2)),(1.75,(-.8,-.2)),(1.95,(.8,-.1)),(2.45,(.8,-.1)),(2.65,(0,0)),(9,(0,0))),head=(0,.04*w,kf(T,(0,-.2),(1.75,-.2),(2.0,.2),(2.5,.2),(2.7,0.))),mouth=pick(T,(0,'smile'),(1.2,'grin'),(2.55,'o'),(3.5,'wavy')),brow=(0,0) if not o_ else (-1,-1),browh=.05+.10*o_,eye=1+.12*o_,pup=1-.25*o_,hair=.1+.5*math.exp(-max(0,T-2.55)*2)*o_,k=k,sq=1+.012*w)
        cn.location=h+Vector((.02,-.32,.62)); cn.rotation_euler=(0,.10+.06*w,-.15)
        for i,o in enumerate(fz): u=(T*1.1+i*.083)%1; o.location=cn.location+Vector((.16*math.sin(i*2.2),0,.85+.75*u)); o.scale=(max(.01,1-u),)*3
        z=ease(T/4.4); camset(cam,(.3-.4*z,-13.8+1.0*z,3.3),(-.1,0,3.15),(0,-1,2.8))
    return f
def hat(b,col='#ffd23c'):
    h=empty('pht',b.head,(.05,-.22,1.06)); h.rotation_euler=(-.10,.14,0); h.scale=(1.15,)*3; o=inst(IB().lathe([(0,0),(.52,0),(.5,.07),(.02,1.15),(0,1.15)],col).se((0,0,1.18),(.16,.16,.16),'#ff5a8a',k=12).torus(.38,.06,'#ff5a8a',(0,0,.3)).torus(.22,.05,'#3fb7f0',(0,0,.66)).done('phat'),(0,0,0),(0,0,0),1.); o.parent=h
    for t in b.tuft[:7]: pass
    return h
WALL=grid(5,5,.47,(1.42,-1.0,1.98)); WALL=[(x,y,1.98+(j//5)*.47) for j,(x,y,z) in enumerate(WALL)]
def s5():
    B=party(); b=Benny(); hat(b); C_=Cubes(WALL,.42); ck=cake(); ck.location=(-1.35,-1.15,1.72); ck.scale=(.52,)*3; bl=[Tube('blt',.06,gloss('zap','#ffe04a',.4,1.5),None,n=3) for _ in range(8)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['s5'][0]; bob(B,t); C_.update(T,.15,.035); e=ease((T-1.0)/1.4); sh=e*.055; x=sh*math.sin(k*2.7); b.root.location=(-1.35+x,.55,.55)
        b.pose(hip=(0,0,1.0+.12*abs(math.sin(T*7))*e),lean=.05,lh=(-1.15,-.55,2.5+.5*e+.1*math.sin(k*2.1)*e),rh=(1.15,-.55,2.5+.5*e-.1*math.sin(k*2.1)*e),mouth=pick(T,(0,'smile'),(.8,'grin'),(1.5,'grit')),look=kf(T,(0,(.8,-.2)),(.7,(.8,-.2)),(.95,(0,0))),eye=1+.28*e,pup=1-.45*e,browh=.06+.18*e,head=(0,.06*math.sin(k*2.3)*e,kf(T,(0,.2),(.7,.2),(.95,0.))),hair=.1,cheek=1.,sq=1+.05*math.sin(k*2.9)*e,k=k)
        c=Vector((-1.35,.3,3.6))
        for i,o in enumerate(bl): a=-.2+i*(math.pi+.4)/7; R=1.75+.12*math.sin(k*1.7+i); o.o.hide_render=not(e>.35 and (k//2+i)%3); o.update([c+Vector((math.cos(a)*R,0,math.sin(a)*R)),c+Vector((math.cos(a+.09)*R*1.12,0,math.sin(a+.09)*R*1.12)),c+Vector((math.cos(a)*R*1.26,0,math.sin(a)*R*1.26))])
        z=ease(T/2.8); camset(cam,(.0,-14.6+.9*z,4.2),(0,0,3.75),(-.3,-.6,3))
    return f
def s6():
    B=party(); b=Benny(); hat(b); C_=Cubes(WALL,.42); ck=cake(); ck.location=(-1.35,-1.15,1.72); ck.scale=(.52,)*3; Z=[num('Z','#ffffff',s) for s in(.5,.7,.95)]; r=random.Random(3); sp=[ball('spl',r.uniform(.07,.14),clay('crm','#fff6ee'),None,seg=12) for _ in range(12)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['s6'][0]; bob(B,t); C_.update(9,0,.1); ld=kf(T,(0,.0),(.25,.0),(.7,.45),(1.5,.55),(1.85,1.)); fl=ease((T-1.75)/.42)**1.4; hit=T-2.12; sw=math.sin(T*2.4)*(1-fl); q=math.exp(-max(0,hit)*6)*(hit>0)
        b.root.location=(-1.35,.55-.12*fl,.55); br=.02*math.sin(T*2.6)*(hit>.3)
        b.pose(hip=(0,.0,1.0-.1*fl),lean=.62*fl+.05*sw,twist=.06*sw,lh=kf(T,(0,(-1.1,-.6,2.7)),(.35,(-1.0,-.3,1.3)),(1.75,(-1.0,-.3,1.3)),(2.1,(-1.05,-1.1,1.55))),rh=kf(T,(0,(1.1,-.6,2.7)),(.35,(1.0,-.3,1.3)),(1.75,(1.0,-.3,1.3)),(2.1,(1.05,-1.1,1.55))),mouth=pick(T,(0,'grit'),(.22,'small'),(.85,'scream'),(1.6,'wavy'),(2.2,'small')),look=(0,-.2),lid=(ld,ld),brow=(-.7,-.7),browh=.04+.1*(.85<T<1.6),head=(-.2*(.85<T<1.6)-.50*fl,.10*sw+.85*fl,0),hair=.05,cheek=1.,sq=1+br,k=k)
        ck.scale=(.52*(1+.28*ease(hit/.12)),.52*(1+.28*ease(hit/.12)),.52*(1-.62*ease(hit/.12))) if hit>0 else (.52,)*3
        for i,o in enumerate(sp): a=i*.523; v=1.6+.5*(i%3); q_=max(0,hit); o.location=(-1.35+math.cos(a)*(.6+v*q_),-1.3+math.sin(a)*(.6+v*q_*.7),2.1+3.6*q_-9*q_*q_); o.hide_render=not 0<hit<.55
        for i,o in enumerate(Z): u=(T-2.45-.28*i)/1.3; o.hide_render=not 0<u; u=max(0,min(1,u)); o.location=(-.55+.5*i+.1*math.sin(T*3+i),-1.6,3.7+.62*i+.35*u); o.scale=(back(min(1,u*4)),)*3; o.rotation_euler=(math.pi/2,-.15,0)
        z=ease(T/3.4); camset(cam,(.0,-13.7+.5*z,4.2),(0,0,3.75-.25*z),(-1.,-1,3))
    return f
TL=.42; TR=grid(10,10,.56,(0,-2.55,1.62),flat=True,tilt=TL)
def s7():
    shop(); b=Benny(); C_=Cubes(TR,.45); M=clay; tr=empty('tray',None,(0,-2.55,1.62)); tr.rotation_euler=(TL,0,0); rbox('tr',(6.1,6.1,.16),M('tray','#2f7fd6'),tr,(0,0,-.36),bev=.06); [rbox('tr2',s_,M('tray2','#4a9bf0'),tr,p,bev=.08) for s_,p in(((6.3,.2,.45),(0,3.05,-.25)),((6.3,.2,.45),(0,-3.05,-.25)),((.2,6.3,.45),(3.05,0,-.25)),((.2,6.3,.45),(-3.05,0,-.25)))]; cam=camera(46,11); area((0,-9,9),(0,-3,1.5),3,420,(1,.95,.88)); r=random.Random(5); od=sorted(range(100),key=lambda i:-(i//10)*1.0+abs(i%10-4.5)*.35+r.random()); rk={i:n for n,i in enumerate(od)}
    def f(t,k):
        T=t-SH['s7'][0]; C_.update(T,.12,.0105,.25); su=2.72; go=T>su; w=math.sin(T*2.6); b.root.location=(0,1.0,.9); hz=ease((T-2.45)/.25); mth=Vector((0,-.25,3.98)); eat=0
        for i,o in enumerate(C_.o):
            q=(T-su-rk[i]*.0062)/.30
            if q>0:
                eat+=q>=1; p=Vector(TR[i]); u=min(1,q); u=u*u*(3-2*u); o.location=p.lerp(mth,u)+Vector((0,0,1.0*math.sin(math.pi*u))); o.scale=(.45*(1-.55*u),)*3; o.hide_render=q>=1; o.rotation_euler=(u*5,u*4,0)
        fu=eat/100
        b.pose(hip=(0,0,1.0),lean=-.1*hz,belly=1+.42*fu,lh=(-1.3,-.5,2.2+.35*hz),rh=(1.3,-.5,2.2+.35*hz),mouth=pick(T,(0,'small'),(.75,'o'),(1.9,'wavy'),(2.5,'scream'),(3.62,'full')),cheek=1.0 if T<3.62 else 1.7,look=kf(T,(0,(0,-.8)),(1.9,(0,-.8)),(2.1,(0,0)),(2.4,(0,0)),(2.55,(0,-.7))),eye=1.05+.2*(.6<T<1.9)+.1*(T>2.5),pup=1-.4*(T>.6),brow=(-1,-1) if T>1.8 else (0,0),browh=.08+.1*(T>.6),lid=(1,1) if 2.02<T<2.12 else (0,0),head=(-.12*hz,.04*w,0),hair=.1+.35*(T>.6),sq=1+.012*w+.03*math.sin(k*2.8)*go,k=k)
        z=ease(T/3.6); camset(cam,(0,-14.6+.6*z,9.6-.4*z),(0,-.9,2.95),(0,-1.2,2.5))
    return f
def s8():
    sea=gut(); r=random.Random(11); PL=[]
    for lv,n,R in((0,16,2.5),(1,11,1.8),(2,6,1.1),(3,2,.4)):
        for i in range(n): a=6.283*i/n+lv*.4; PL.append((R*math.cos(a)+r.uniform(-.15,.15),.6+R*.8*math.sin(a),-.35+.72*lv))
    C_=Cubes(PL,.78,4); big=[]
    for x,y,z,s,c in((-1.35,-1.5,1.6,1.5,0),(1.3,-1.7,1.2,1.35,1),(.05,-.9,3.0,1.6,2)): g=empty('bc'); inst(cube_mesh(),(0,0,0),(0,0,0),1.).parent=g; Fa=Face(g,(0,-.52,.02),.5,clay('sugl','#efe4d2'),browc='#7a5a48'); big.append((g,Fa,x,y,z,s))
    JT=[((-4.1,1.5,6.6),(-1.2,-.4,2.6)),((4.1,1.2,6.2),(1.3,-.4,2.4)),((-4.3,-1.6,4.0),(-1.7,-1.4,1.6)),((4.3,-1.8,3.6),(1.8,-1.6,1.4)),((-1.5,2.5,8.4),(-.2,.2,3.4)),((2.0,2.5,8.2),(.5,.2,3.2))]; T_=[Tube('jt',.17,W(),None,n=5,radii=[2.1,1.5,1.1,1.0,1.7]) for _ in JT]; dr=[(ball('jd',.09+.04*(i%3),W(),None,seg=12,lmp=0),i%6,r.random()) for i in range(42)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['s8'][0]; lv=kf(T,(0,-1.2),(1.2,-1.0),(4.2,2.9),e=lambda x:x**1.15); sea.update(lv,t*.45,.13,0,-1); C_.update(9,0,.1); fl=max(0,lv+.35)
        for i,o in enumerate(C_.o): p=C_.p[i]; z=max(p.z,lv+.05+.12*math.sin(T*2.4+i)) if p.z<lv+.05 else p.z; o.location=(p.x*(1+.10*min(1,fl)),p.y,z); o.rotation_euler=(.25*math.sin(T*1.7+i)*min(1,fl),.25*math.cos(T*1.5+i)*min(1,fl),C_.r[i][2])
        for i,(g,Fa,x,y,z,s) in enumerate(big):
            w=math.sin(T*2.3+i*2); zz=max(z,lv+.45); g.location=(x,y,zz+.06*w); g.rotation_euler=(0,.10*w,(.18,-.18,0)[i]); g.scale=(s*(1+.03*w),)*3; Fa.pose(look=((-.7,.7),(.7,.7),(0,.9))[i] if T<2.6 else (0,-.5),mouth='open',mo=(.9,.7+.4*abs(math.sin(T*6+i))) if T>.8 else (.6,.5),eye=1.05,browh=.06,brow=.5,lid=.05)
        on=[ease((T-.55-.16*i)/.35) for i in range(6)]
        for i,(a,c) in enumerate(JT):
            a,c=Vector(a),Vector(c); c.z=max(c.z,lv); e=on[i]; pt=[]
            for j in range(5): u=j/4*e; p=a.lerp(c,u)+Vector((0,-.2*math.sin(math.pi*u),1.1*math.sin(math.pi*u)+.09*math.sin(T*11+j*2+i))); pt.append(p)
            T_[i].update(pt); T_[i].o.hide_render=e<.03
        for o,i,u in dr: a,c=Vector(JT[i][0]),Vector(JT[i][1]); c.z=max(c.z,lv); q=(T*1.6+u)%1; o.hide_render=on[i]<.98; o.location=c+Vector((math.cos(u*40)*1.1*q,-.3-math.sin(u*40)*.8*q,.2+2.2*q-3.2*q*q))
        z=ease(T/4.2); camset(cam,(-.5+.8*z,-13.2+.8*z,4.3),(0,0,3.5),(0,-1.3,2.8))
    return f
def s9():
    sea=gut(); G=[Germ('#62c94f','#ffd23c',1),Germ('#f2a62c','#3fb7f0',2),Germ('#8a62e0','#ff5a8a',3)]; r=random.Random(6); C_=Cubes([(-1.9,-1.6,0),(1.9,-1.7,0),(0,-1.2,0)],.8); fl=Cubes([(r.uniform(-3.2,3.2),r.uniform(-.8,4.5),0) for _ in range(16)],.7); BG=gloss('gasb','#c9f268',.12,.12); bu=[(ball('gb',r.uniform(.16,.5),BG,None,seg=20,lmp=0),r.uniform(-3.2,3.2),r.uniform(-1.8,3),r.random(),r.uniform(.7,1.4)) for _ in range(46)]; cam=camera(46,5)
    L0=[(-1.52,-.9,2.0),(1.52,-1.0,1.9),(0,.4,4.1)]
    def f(t,k):
        T=t-SH['s9'][0]; sea.update(.55,t*.45,.10,0,-1); gas=T>1.35
        for i,o in enumerate(fl.o): p=fl.p[i]; o.hide_render=False; o.location=(p.x,p.y,.65+.1*math.sin(T*2.4+i)); o.scale=(.7,)*3; o.rotation_euler=(.2*math.sin(T+i),.2*math.cos(T*1.3+i),i)
        for i,g in enumerate(G):
            h=abs(math.sin(T*5.2+i*1.05)); L=Vector(L0[i])+Vector((0,0,.38*h)); mu=abs(math.sin(T*10+i*2)); up=gas
            hc=L+Vector((0,-1.25,-.62)); sc=max(.05,(1-.8*lin((T-.1*i)/1.5))) if not gas else 0
            C_.o[i].location=hc+Vector((0,-.1,.0)); C_.o[i].scale=(.8*sc,)*3; C_.o[i].hide_render=sc<.12; C_.o[i].rotation_euler=(.2,.2*math.sin(T*8),.3)
            hd=[hc+Vector((-.5,0,0)),hc+Vector((.5,0,0))] if not up else [L+Vector((-1.3,-.4,1.0+.25*math.sin(T*9+i))),L+Vector((1.3,-.4,1.0-.25*math.sin(T*9+i)))]
            g.pose(L,1.0+.08*ease((T-.4)/1.2),(0,.12*math.sin(T*5.2+i),0),1-.10*(1-h),hd,look=(0,-.6) if not gas else (0,0),mouth='open',mo=(.9,.35+.6*mu) if not gas else (1.15,1.2),eye=1.05,lid=.1 if not gas else .35,brow=.3,browh=.06)
        for i,(o,x,y,u,v) in enumerate(bu): q=(T-1.15)*.62*v-u*.7; o.hide_render=q<=0 or q>1.25; o.location=(x+.25*math.sin(T*3+i),y-.4,.7+7.6*max(0,q)); o.scale=(min(1,max(.01,q*3)),)*3
        z=ease(T/3.4); camset(cam,(.4-.7*z,-13.0+.8*z,3.9),(0,0,3.55),(0,-1.2,3))
    return f
def s10():
    bathroom(); b=Benny(); rl=roll(); pap=[rbox('pp',(.62,.05,.5),clay('ppr','#fffdf5'),None,bev=.02,sub=0,lmp=.01) for _ in range(12)]; pf=[puff(12,c,.34,s) for c,s in(('#cfe88a',3),('#e4f2b0',5))]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['s10'][0]; hits=[.55,1.15,1.7]; amp=[.35,.6,1.15]; j=0; h=0
        for x,a in zip(hits,amp): q=T-x; d=.42+.28*a; h+=a*math.sin(math.pi*q/d)*(0<q<d); j+=math.exp(-max(0,q)*5)*(q>0)*a
        tr=.03*math.sin(k*2.8); air=h>.05; b.root.location=(tr,0,h)
        b.pose(hip=(0,.35,2.0),lean=.10,belly=2.15-.10*min(3,sum(T>x for x in hits)),lf=(-.62,-1.05,.55-.35*(not air)),rf=(.62,-1.05,.55-.35*(not air)),lfr=(-.3*air,0,-.1),rfr=(-.3*air,0,.1),knee=.12,lh=(-1.6,-.55,2.0+1.1*air),rh=(1.6,-.55,2.0+1.1*air),mouth=pick(T,(0,'wavy'),(.3,'grit'),(.55,'scream'),(.95,'grit'),(1.15,'scream'),(1.55,'grit'),(1.7,'scream')),cheek=1.,look=(0,-.3) if T<.4 else (0,0),eye=1.05+.2*air,pup=.75,brow=(-1,-1),browh=.08+.1*air,hair=.15+.8*air,head=(.05,.04*math.sin(T*6),0),sq=1-.05*(not air)*j,k=k)
        for i,p in enumerate(pf): x=hits[i+1] if T>hits[i+1] else hits[0]; p.update(T-x if (i==0 or T>hits[2]) else -1,(0,-.6,1.5),2.7,.65)
        L=ease((T-.4)/1.8); rl.rotation_euler=(-T*14*(T>.4),0,0)
        for i,o in enumerate(pap): s=i*.34; v=s<L*4.2; o.hide_render=not v; o.location=(2.05,1.98-.03*i if s<3.2 else 1.98-.42*(i-9),max(.06,3.5-s)); o.rotation_euler=(.10*math.sin(T*8+i),0,0) if s<3.3 else (math.pi/2,0,.1*i)
        z=ease(T/2.6); sh=.05*j*math.sin(t*40); camset(cam,(.4-.4*z,-14.0+.6*z,3.9+sh),(0,0,3.95+sh),(0,-.6,3))
    return f
def s11():
    vessel(); F_=Flow(14); Ce=[Cell() for _ in range(5)]; P=[(-1.95,-1.9,5.0),(1.95,-1.8,4.5),(-1.95,-2.2,2.3),(1.9,-2.2,1.9),(.1,-2.3,5.1)]; r=random.Random(13); Q=[]
    while len(Q)<150:
        a=r.uniform(0,6.28); R=3.6*math.sqrt(r.random()); p=(R*math.cos(a),r.uniform(-1.2,11),3.5+R*1.12*math.sin(a))
        if all((p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2>.72 for q in Q): Q.append(p)
        else:
            if r.random()<.02: Q.append(p)
    C_=Cubes(Q,.86,6); od=sorted(range(len(Q)),key=lambda i:Q[i][1]); cam=camera(46,6)
    def f(t,k):
        T=t-SH['s11'][0]; F_.update(t,.25)
        for o in F_.o: o[0].hide_render=o[0].location.y<4
        for n,i in enumerate(od):
            o=C_.o[i]; q=ease((T-.05-.9*n/len(od))/.55); p=Q[i]; o.hide_render=q<=0; y=30-(30-p[1])*q-.35*T*(q>=1); o.location=(p[0]*(.35+.65*q)+.05*math.sin(T*9+i),y,3.5+(p[2]-3.5)*(.35+.65*q)+.05*math.cos(T*8+i)); o.scale=(.86,)*3; o.rotation_euler=(i+T*(1-q)*6,i*2+.1*math.sin(T*5+i),i*3)
        for i,(c,p) in enumerate(zip(Ce,P)): e=ease((T-.25)/.7); s=(-1,1)[p[0]>0]; j=.06*math.sin(k*2.6+i); c.pose((p[0]*(.75+.32*e)+j,p[1],p[2]+j),.85,(0,(.25*s)*e,0),1-.24*e*(i<4),look=kf(T,(0,(-.5*s,0)),(.5,(-.8*s,0)),(1.2,(0,0))),mouth='open',mo=(.8,.6+.7*e),eye=1.05+.25*e,pup=1-.4*e,brow=-1*e,browh=.12*e)
        z=ease(T/2.2); camset(cam,(.2,-13.4+.8*z,3.6),(0,0,3.95),(0,-2,3.4))
    return f
def s12():
    inside('#c9546e'); sea=Sea(18,18,-13,64,gloss('weey','#ffc81e',.12,.35)); K=[Kidney(-1),Kidney(1)]; cu=[inst(cube_mesh(),(0,0,-9),(0,0,0),.78) for _ in range(4)]; dp=[Drops(12,3+i,(.06,.14),gloss('weey','#ffc81e')) for i in range(2)]; r=random.Random(2); fl=[(inst(cube_mesh(),(0,0,0),(0,0,0),.6),r.uniform(-3,3),r.uniform(-3.6,1)) for _ in range(12)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['s12'][0]; lv=.55+.55*lin(T/2.4); sea.update(lv,t*.5,.12,0,-2.4); P=.8
        for i,o in enumerate(cu): o.hide_render=True
        for i,sx in enumerate((-1,1)):
            u=((T+.18)/P+.5*i)%1; x=sx*1.5; z0=3.3; a=Vector((x+sx*.75,-1.4,z0-1.35)); c=Vector((x+sx*.1,-.9,z0+1.95)); d=Vector((x-sx*.95,-1.6,z0+1.6)); hp=Vector(kf(u,(0,tuple(a)),(.12,tuple(a)),(.36,tuple(c)),(.52,tuple(c)),(.64,tuple(d)),(1,tuple(a)))); th=u>.60
            K[i].pose(loc=(x,-.2,z0+.12*math.sin(u*6.28)),rot=(0,sx*kf(u,(0,.10),(.45,.12),(.66,-.16),(1,.10)),0),sc=.86,sq=1+.05*math.sin(u*6.28),hands=[hp+Vector((-.45,0,-.05)),hp+Vector((.45,0,-.05))],look=(-sx*.6,-.5) if th else (0,.5*(u>.25)),mouth='open' if .3<u<.75 else 'wavy',mo=(.8,.7),brow=.7 if i==0 else -.7,eye=1.05,lid=.06)
            if not th: o=cu[i]; o.hide_render=False; o.location=hp+Vector((0,-.05,.25)); o.rotation_euler=(.1,.2*sx,u)
            fx=((T+.18)/P+.5*i-.60)%1*P
            if fx<.42: o=cu[2+i]; e=Vector((x-sx*1.25,-2.6,lv)); q=fx/.42; o.hide_render=False; o.location=d.lerp(e,q)+Vector((0,0,1.3*math.sin(math.pi*q)*(1-q*.4))); o.rotation_euler=(q*4,q*5,0)
            dp[i].burst(fx-.42,(x-sx*1.25,-2.6,lv+.1),1.5,3.4,9.,.36)
        for i,(o,x,y) in enumerate(fl): o.location=(x,y,lv+.02+.08*math.sin(T*2.5+i)); o.rotation_euler=(.25*math.sin(T*2+i),.2,i); v=ease((T-.15*i+.4)/.2); o.scale=(.6*max(.01,v),)*3
        z=ease(T/2.4); camset(cam,(-.4+.6*z,-13.0+.7*z,4.5),(0,0,3.55),(0,-1.4,3.2))
    return f
def s13():
    fl=study(); g=flask(None,1.75); g.location=(0,-1.45,1.93); A=[Ant(None,.62) for _ in range(7)]; gl=area((-1.2,1.2,3.4),(0,-1.4,2.8),1.2,140,(1,.85,.4)); cam=camera(46,4)
    def f(t,k):
        T=t-SH['s13'][0]
        for i,o in enumerate(fl): o.scale=(1+.12*math.sin(t*17+i*2),1,1+.18*math.sin(t*13+i*3))
        for i,a in enumerate(A):
            s=(1,1,-1,1,-1,1,-1)[i]; n=(0,1,0,2,1,3,2)[i]
            if i==0:   # the brave one climbs the side
                q=ease((T-.1)/1.6); th=-.25+1.15*q; a.pose((1.02*math.cos(th),-1.55,2.91+1.02*math.sin(th)),0,T*2.4,math.pi/2-th)
            else: x=s*max(1.2+.55*n,2.5+.62*n-2.4*T); mv=(2.5+.62*n-2.4*T)>1.2+.55*n; a.pose((x,-1.75-.12*(i%3),1.92),0 if s>0 else math.pi,T*3*mv+.4*math.sin(T*3+i)*(not mv))
        z=ease(T/2.4); camset(cam,(.4-.6*z,-11.4+.7*z,4.2),(0,-1.4,3.35),(0,-2,3))
    return f
def s14():
    fl=study(); b=Doctor(); g=flask(b.root,.95); A=[Ant(None,.5) for _ in range(2)]; cam=camera(46,4.5); spk=[ball('sk',.09,gloss('spkg','#ffd84a',.4,1.6),None,seg=10,lmp=0) for _ in range(8)]
    def f(t,k):
        T=t-SH['s14'][0]; w=math.sin(T*2.4); b.root.location=(0,.35,.45); si=ease((T-1.65)/.3)*(1-ease((T-2.5)/.22)); yum=T>2.62
        for i,o in enumerate(fl): o.scale=(1+.12*math.sin(t*17+i*2),1,1+.18*math.sin(t*13+i*3))
        h=Vector(kf(T,(0,(1.2,-1.35,1.75)),(.45,(1.28,-1.3,2.75)),(1.6,(1.28,-1.3,2.75)),(1.95,(.62,-1.62,2.12)),(2.5,(.62,-1.62,2.12)),(2.75,(1.35,-1.2,2.5))))+Vector((0,0,.03*w)); ti=si*1.0
        b.pose(hip=(0,0,1.0),rh=h,lh=kf(T,(0,(-1.15,-.5,1.7)),(.9,(-1.15,-.5,1.7)),(1.2,(-.75,-1.35,2.1)),(2.6,(-.75,-1.35,2.1)),(2.85,(-1.3,-1.0,3.0))),look=kf(T,(0,(.8,0)),(1.15,(.8,0)),(1.35,(0,0)),(1.6,(0,0)),(1.8,(.15,-.6)),(2.5,(.15,-.6)),(2.7,(0,0))),head=(kf(T,(0,0.),(1.6,0.),(1.95,-.22),(2.5,-.22),(2.7,0.)),.05*w,kf(T,(0,.22),(1.1,.22),(1.35,0.))),mouth=pick(T,(0,'small'),(1.6,'o'),(2.5,'full'),(2.72,'grin')),brow=kf(T,(0,(.5,-.9)),(1.5,(.5,-.9)),(2.6,(0,0))) if T<2.6 else (0,0),browh=.05+.14*yum,lid=(1,1) if 2.52<T<2.7 or 2.0<T<2.45 else (.12,.0),cheek=1.+.0*si,sq=1+.012*w+.05*math.exp(-max(0,T-2.7)*6)*yum*math.sin(T*25),k=k)
        g.location=h+Vector((-.05-.12*si,-.12,-.25+.45*si)); g.rotation_euler=(.15*si,-1.05*si,0)
        for i,a in enumerate(A): a.pose((-2.0+.75*i+.1*T,-1.75,1.92),math.pi,T*2)
        for i,o in enumerate(spk): u=(T-2.72)/.6; a=i*.785; R=1.5+.7*lin(u); o.location=(math.cos(a)*R,-.3,3.6+math.sin(a)*R*.95); o.hide_render=not 0<u<1; o.scale=(max(.01,1-u)*1.3,)*3
        z=ease(T/3.6); camset(cam,(-.4+.4*z,-14.0+1.4*z,4.0),(.05,0,3.72),(0,-1.1,3.4))
    return f
def s15():
    To=Toaster(); b=Benny(); br=[slice_(None,.92) for _ in(0,1)]; me=slice_(b.root,1.42); but=rbox('but',(.62,.2,.55),clay('butr','#ffd93f',rough=.25),b.root,bev=.08); sm2=[ball('stm',.2+.05*(i%3),clay('smk','#b9aeb4'),None,seg=14,lmp=.08) for i in range(12)]; cam=camera(46,6)
    def f(t,k):
        T=t-SH['s15'][0]; pp=6.27; dn=ease((T-2.75)/.28)*(T<pp); ht=(ease((T-2.95)/.5))*(1 if T<pp else max(0,1-(T-pp)/.3)); To.update(dn,ht); q=T-pp; up=T>pp; w=math.sin(T*2.4)
        z=kf(T,(0,1.45),(2.75,1.45),(2.95,.42),(3.05,.52),(pp,.52)) if not up else kf(q,(0,.52),(.16,2.35),(.3,2.55),(.62,1.45),(.72,1.62),(9,1.58)); br_=lin((T-3.0)/2.9); tint(('brd',),'#b36a2c',br_); tint(('brc',),'#6e3a18',br_); tr=.035*math.sin(k*2.7)*ht
        ka=-1.9+3.8*(sum(ease((T-x)/.13) for x in(.55,.95,1.35,1.75))/4); To.kn.location=(1.9+.12*math.sin(ka),-1.94,.35+.12*math.cos(ka)); To.kn.rotation_euler=(0,ka,0)
        b.root.location=(tr,-.3,z); ag=up
        b.pose(hip=(0,0,1.0),lh=(-1.85,-.45,(2.95-z) if not up or q>.6 else 2.9),rh=(1.85,-.45,(2.95-z) if not up or q>.6 else 2.9),mouth=pick(T,(0,'small'),(.95,'o'),(1.75,'wavy'),(2.75,'o'),(3.3,'wavy'),(4.4,'grit'),(pp,'scream'),(pp+.65,'wavy')),cheek=1.,look=kf(T,(0,(-.6,-.1)),(.4,(-.6,-.1)),(.6,(.65,-.9)),(2.0,(.65,-.9)),(2.2,(0,0)),(3.3,(0,0)),(3.6,(0,-.9)),(4.6,(0,-.9)),(4.9,(0,0)),(9,(0,0))),eye=1.08+.15*ag*(q<.6),pup=.8,brow=(-1,-1),browh=.08+.08*ag,lid=(1,1) if 2.3<T<2.42 or 5.4<T<5.52 or .8<q<.92 else (0,0),hair=.15+.35*ht+.5*ag*(q<.6),head=(.04,.05*w,kf(T,(0,-.15),(.4,-.15),(.65,.2),(2.0,.2),(2.2,0.))),sq=1+.012*w+.14*math.exp(-max(0,q)*7)*ag,k=k)
        me.location=(0,-.62,1.12); me.rotation_euler=(.04*w,0,0); mb=back((q-.78)/.25) if q>.78 else 0; but.scale=(max(.001,mb),)*3; but.hide_render=mb<=0; but.location=(.62,-.98,1.78-.22*max(0,q-.95)); but.rotation_euler=(0,.15,0)
        for i,o in enumerate(br): zz=kf(T,(0,3.1),(2.75,3.1),(2.95,2.45),(pp,2.45)) if not up else kf(q,(0,2.45),(.2,5.4+.5*i),(.34,5.7+.5*i),(.72,3.2),(9,3.15)); o.location=((-1.75,1.75)[i],.65,zz); o.rotation_euler=(0,(-.3,.35)[i]*math.sin(math.pi*lin(q/.72))*up,0)
        for i,o in enumerate(sm2): u=(T*.55+i/12)%1; o.hide_render=T<3.6 or (up and q<.3); o.location=((-1.5+3.0*((i*.41)%1))+.2*math.sin(T*2+i),.3-.6*(i%2),2.9+4.2*u); o.scale=(max(.01,math.sin(math.pi*u))*(.5+.9*br_),)*3
        To.sm.update(q,(0,-1.0,3.0),3.0,.6)
        z_=ease(T/7.4); sh=.12*math.exp(-max(0,q)*7)*math.sin(q*42)*up; camset(cam,(-.7+1.1*z_,-14.6+1.3*z_,4.4+sh),(0,0,4.15+sh),(0,-1.5,3.4))
    return f
def s16():
    vessel(); F_=Flow(24); Ce=[Cell() for _ in CP]; r=random.Random(21); Q=[(0,-1,3.45)]
    while len(Q)<25:
        a=r.uniform(0,6.28); R=3.0*math.sqrt(r.random()); p=(R*math.cos(a),r.uniform(-1.6,1.6),3.5+R*1.15*math.sin(a))
        if all((p[0]-q[0])**2+(p[2]-q[2])**2+.4*(p[1]-q[1])**2>.62 for q in Q): Q.append(p)
    C_=Cubes(Q,.8,9); sp=[ball('spb',.09,gloss('spk','#ffffff',.4,1.2),None,seg=8,lmp=0) for _ in range(24)]; gl=area((0,-5.5,5.2),(0,-1,3.4),1.2,160,(1,1,.95)); cam=camera(46,4.5); od=sorted(range(1,25),key=lambda i:-abs(Q[i][0])-abs(Q[i][2]-3.5)*.4)
    def f(t,k):
        T=t-SH['s16'][0]; F_.update(t); w=math.sin(T*2)
        for i,o in enumerate(C_.o):
            p=Vector(Q[i])
            if i==0: g_=ease((T-3.0)/.4); o.hide_render=False; o.scale=(.8+.5*g_,)*3; o.location=(.08*w,-1,3.45+.10*math.sin(T*2.6)); o.rotation_euler=(.35,.25,T*.55+.5); continue
            n=od.index(i); t0=.75+n*.092; q=(T-t0)/.16; o.hide_render=q>=1; o.location=p+Vector((.05*math.sin(T*3+i),0,.08*math.sin(T*2.5+i))); o.scale=(.8*(1+.25*math.sin(math.pi*lin(q)))*(1-lin(q)**3)+.001,)*3; o.rotation_euler=(i,i*2+.2*math.sin(T+i),i*3)
            s_=sp[n]; u=(T-t0-.1)/.3; s_.hide_render=not 0<u<1; s_.location=p+Vector((0,-.6,.5*u)); s_.scale=(max(.01,1.6*math.sin(math.pi*lin(u))),)*3
        for i,(c,p) in enumerate(zip(Ce,CP)):
            a=math.sin(T*2.6+i*1.3); e=ease((T-1.6-.15*i)/.8); c.pose((p[0]*(1.22-.16*e),p[1]-.9*(1-e),p[2]+.14*a),.74,(0,.12*a,0),1+.04*a,look=(-p[0]*.4,0) if T<2.9 else (0,0),mouth='wavy' if e<.5 else ('open' if i%2 and T>2.9 else 'smile'),mo=(.7,.6),eye=1.,lid=.05 if not 2.8<T<2.92 else 1,brow=-.6*(1-e))
        z=ease(T/4); camset(cam,(.4-.6*z,-12.6+.7*z,3.6),(0,0,3.85),(0,-1.2,3.4))
    return f
def s17():
    B=party(); b=Benny(); ht=hat(b); d=Doctor(); g=flask(d.root,.95); ck=cake(); ck.location=(-1.55,-1.2,1.72); ck.scale=(.55,)*3; fk=Tube('fork',.05,clay('metal','#cfd6de',rough=.25),None,n=2); fkh=rbox('fkh',(.24,.07,.26),clay('metal','#cfd6de',rough=.25),None,bev=.03,sub=1); bt=ball('bite',(.2,.16,.16),clay('crmp','#ff9ec4'),None,seg=14); pf=puff(16,'#fff3e2',.45); cam=camera(46,5)
    def f(t,k):
        T=t-SH['s17'][0]; bob(B,t); w=math.sin(T*2.4); see=T>1.75; run=2.72; q=T-run; gone=q>0
        b.root.location=(-1.45+(0 if not gone else -.35*math.sin(math.pi*lin(q/.22)/1)*0-9*max(0,q-.10)**1.6),.55,.55+.15*abs(math.sin(q*22))*gone); fm=T<1.45
        fh=Vector(kf(T,(0,(.95,-1.0,2.1)),(.35,(.7,-1.5,1.75)),(.8,(.78,-1.35,2.35)),(1.6,(.78,-1.35,2.35)),(1.9,(.95,-1.2,1.9))))
        b.pose(hip=(0,0,1.0),lean=.05 if not gone else -.25,lh=(-1.1,-.5,1.5) if not gone else (-1.1,-1.0,2.6),rh=fh if not gone else (1.1,-1.0,2.6),mouth=pick(T,(0,'grin'),(.75,'o'),(1.75,'small'),(2.2,'wavy'),(run-.1,'scream')),cheek=1.,look=kf(T,(0,(0,-.4)),(1.55,(0,-.4)),(1.75,(.95,0)),(2.2,(.95,0)),(2.32,(0,0))),head=(0,.05*w*(not see),kf(T,(0,0.),(1.55,0.),(1.8,.42),(2.2,.42),(2.35,0.))),eye=1.+.22*see,pup=1-.35*see,browh=.05+.12*see,brow=(-1,-1) if see else (0,0),hair=.1,k=k,sq=1+.012*w)
        fw=b.root.location+fh; show(fkh,not gone); fk.o.hide_render=gone; fk.update([fw+Vector((0,-.05,-.1)),fw+Vector((-.1,-.12,.75))]); fkh.location=fw+Vector((-.11,-.13,.85)); bt.location=fw+Vector((-.12,-.16,1.0)); bt.hide_render=gone or T<.36
        u=back((T-1.15)/.42) if T>1.15 else 0; e2=T>3.35; dx=1.28-.45*ease((T-3.05)/.5); rh=Vector((1.02,-1.3,2.7+.05*w+.30*ease((T-3.5)/.25)*(1-ease((T-3.8)/.2)))); d.root.location=(dx,.55,.55-4.6*(1-u)); d.root.scale=(1,)*3
        d.pose(hip=(0,0,1.0),lh=(-1.1,-.5,1.5) if not e2 else (-1.3,-.7,2.3),rh=rh,mouth='grin' if not (gone and not e2) else 'small',look=kf(T,(1.4,(-.8,0)),(3.2,(-.95,0)),(3.4,(0,0)),(9,(0,0))),head=(0,.04*w,kf(T,(1.4,-.32),(3.2,-.42),(3.45,0.))),browh=.08+.12*e2,brow=(0,0),lid=(1,0) if 3.72<T<3.95 else (0,0),k=k,sq=1+.012*w); show(g,u>.01); g.location=rh+Vector((-.05,-.12,-.25)); g.rotation_euler=(0,.05*w,0)
        pf.update(q-.08,(-1.7,-.1,2.6),2.6,.6)
        z=ease(T/3); camset(cam,(.0,-14.3+.7*z,4.2),(0,0,3.75),(0,-.6,3))
    return f
