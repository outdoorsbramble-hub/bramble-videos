from sets7 import *
BT=5.5/12
SH={n:(round(a*5.5)/12,round(b*5.5)/12) for n,a,b in (('h1',0,4),('h2',4,8),('j1',8,15),('j2',15,20),('j3',20,25),('j4',25,30),('j5',30,34),('k1',34,40),('k2',40,46),('k3',46,49),('k4',49,55),('g1',55,59),('g2',59,63),('g3',63,73),('g4',73,80),('r1',80,84),('r2',84,88),('r3',88,94),('r4',94,104),('m1',104,109),('m2',109,114),('m3',114,118),('m4',118,123),('m5',123,133),('zq',133,144))}
def beat(t,p=5.): return math.exp(-p*((t/BT)%1))
def flap(k,a=1.,i=0): return a*math.sin(k*2.2+i*1.7)
SAFE=lambda q:q if q<=1 else 1+(q-1)*.3
def push(cam,q,a=1.0,x=0.,look=(0,0,2.95),d=12.2,foc=(0,-.4,3)): q=SAFE(q); z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,3.35+(look[2]-2.95)),look,foc)
def L(n): return SH[n][1]-SH[n][0]
class Sweat:
    def __init__(s,head,n=10): s.d=[ball('sw',(.07,.07,.12),gloss('water','#2592ee',.08),head,seg=12,lmp=0) for _ in range(n)]
    def update(s,t,p=1.,v=1.1):
        for i,o in enumerate(s.d): q=(t*v+i/len(s.d))%1; sx=(-1)**i; o.location=(sx*(.95+.9*q),-.45,.55+.35*math.sin(i*2.)+.6*q-1.7*q*q); o.scale=(max(.001,p),)*3; o.hide_render=p<.05
def h1():
    studio(); b=Benny(); PL_=plateful(); F_=Fire(b.head,20); W=Sweat(b.head); FL=Flames([(x,-1.5+.1*math.sin(i*3),2.0+.35*(i%3),.9) for i,x in enumerate((-1.15,-.75,-.3,.15,.6,1.05))]); cam=camera(46,6)
    def f(t,k):
        T=t; F_.update(t,1.); W.update(t); FL.update(t,.8); b.root.location=(.05*flap(k),.12,.10*abs(flap(k,1,1)))
        SIT(b,lh=(-1.45,-.45,3.0+.12*flap(k)),rh=(1.45,-.45,3.0-.12*flap(k)),mouth='scream',cheek=1.,eye=1.2,pup=.5,brow=(-1,-1),browh=.2,hair=1.,head=(-.10+.03*flap(k),.08*flap(k,1,2),0),k=k)
        camset(cam,(.05*flap(k),-13.2+.8*T/1.83,3.5),(0,0,3.2),(0,-.8,3))
    return f
SP=((-1.75,.4,.95),(0,-.9,1.12),(1.75,.3,.98))
def h2():
    mouth(); S_=[Sensor(i) for i in range(3)]; C_=[Capsi(.9) for _ in range(5)]; F_=Flames([(-2.6,1.2,1.2,1.3),(2.6,1.4,1.2,1.3),(-.9,2.4,1.2,1.5),(.95,2.6,1.2,1.5),(-1.0,-2.6,1.0,.8),(1.3,-2.5,1.0,.8)]); cam=camera(46,5)
    def f(t,k):
        T=t-SH['h2'][0]; F_.update(t,1.)
        for i,s in enumerate(S_): p=abs(math.sin(t*9+i)); s.pose(SP[i],1-p*.5,1.,t+i,1-.05*p,1.05,look=(0,.3),eye=1.2,pup=.6,brow=-1,browh=.14,mouth='open',mo=(1.,1.1))
        for i,c in enumerate(C_):
            if i<3: x,y,z=SP[i]; c.pose((x,y-.05,z+2.45+.5*abs(math.sin(t*9+i))),(0,.2*math.sin(t*9+i),0),step=t*20)
            else: c.pose(((-1)**i*2.7,-.6,2.2+.4*abs(math.sin(t*8+i))),(0,.3*math.sin(t*6+i),0),step=t*20)
        camset(cam,(.05*flap(k),-11.6+.7*T,3.7),(0,0,3.0),(0,-1,3))
    return f
def j1():
    studio(); b=Benny(); c=chilli('#3fae3a',1.05,.18); bits=[ball('cr',(.07,.06,.05),clay('ch#3fae3a','#3fae3a'),None,seg=8) for _ in range(12)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['j1'][0]; up=ease((T-1.35)/.35); bite=T>1.75; h=kf(T,(0,(1.15,-1.05,2.45)),(1.35,(1.15,-1.05,2.45)),(1.7,(.42,-1.25,2.62)),(2.05,(.42,-1.25,2.62)),(2.4,(1.15,-1.0,2.1))); w=.05*math.sin(T*5)
        c.location=(h[0]+.06-.12*up,h[1]-.30,h[2]+.27+w*(1-up)); c.rotation_euler=(0,.25+1.15*up,0); c.scale=(1,1,1) if not bite else (.62,.62,.5)
        ch=.10*abs(math.sin(T*13))*(T>1.95); SIT(b,rh=(h[0],h[1],h[2]+w*(1-up)),mouth=pick(T,(0,'grin'),(1.4,'o'),(1.78,'full'),(2.75,'smile')),cheek=1.+(.45+ch*2)*(1.8<T<2.75),look=kf(T,(0,(.6,-.3)),(.5,(.6,-.3)),(.7,(0,0))),brow=(.35,.35),browh=.08,head=(ch*.4,.05*math.sin(T*3),0),hair=.05,k=k)
        for i,o in enumerate(bits): u=T-1.78; a=i*2.4; o.hide_render=not 0<u<.7; o.location=(.2+math.cos(a)*(.2+1.3*u),-1.6-.6*u,2.75+abs(math.sin(a))*1.6*u-3.5*u*u)
        push(cam,T/L('j1'),1.6,0,(0,0,2.95),12.4)
    return f
def j2():
    mouth(); S_=[Sensor(i) for i in range(3)]; C_=[Capsi(.9) for _ in range(3)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['j2'][0]
        for i,s in enumerate(S_):
            t0=.55+.28*(1,0,2)[i]; hit=T-t0; j=abs(math.sin((T-t0)*8.5)) if hit>0 else 0; on=1. if hit>0 else 0.
            s.pose(SP[i],(1-j) if hit>0 else 0,on,t+i,1-.10*math.exp(-max(0,hit)*6)*(hit>0),1.05,look=(0,.8) if T>.2 else (.4*math.sin(T*3),0),eye=1+.2*on,pup=1-.35*on,brow=-on,browh=.14*on,mouth='smile' if hit<0 else 'open',mo=(.9,.9))
            x,y,z=SP[i]; q=max(0,min(1,(T-t0+.5)/.5)); C_[i].pose((x,y-.05,z+2.42+(5*(1-q*q) if hit<0 else .75*j)),(0,.3*math.sin(t*9+i)*(hit>0)+(1-q)*2,0),sq=1-.2*math.exp(-max(0,hit)*8)*(hit>0),step=t*18); show(C_[i].g,T>t0-.5)
        push(cam,T/L('j2'),1.3,.4,(0,0,3.1),12.0,(0,-1,3))
    return f
def j3():
    brainroom(); B_=Brain(); s1=siren((-2.3,.8,6.1)); s2=siren((2.3,.8,6.1)); F_=Flames([(-2.5,.9,0,1.5),(-1.6,1.5,0,1.8),(2.5,.9,0,1.5),(1.6,1.5,0,1.8),(0,2.0,0,2.),(-3.0,-.4,0,1.),(3.0,-.4,0,1.)]); cam=camera(46,5); g=empty('fsg',None,(0,2.6,6.5)); rbox('fb',(3.0,.2,1.15),clay('white','#f7f3ea'),g,bev=.12); n=num('FIRE!','#e8202e',.8,g); n.location=(0,-.16,0)
    def f(t,k):
        T=t-SH['j3'][0]; bl=.5+.5*math.sin(T*15); a=ease((T-.15)/.25); F_.update(t,1.1*a); 
        for g_,l in (s1,s2): l.data.energy=900*bl*a; g_.children[0].scale=(1+.12*bl*a,)*3
        MATS['sirl'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.3+4*bl*a; g.scale=(1+.06*bl,)*3; u=math.sin(T*13)
        B_.pose((.10*flap(k)*a,0,3.0+.18*abs(u)*a),(0,.07*u*a,0),1.05,1+.04*u*a,hands=[(sx*2.05,-.9,.9+.35*math.sin(T*15+i*3)*a-1.3*(1-a)) for i,sx in enumerate((-1,1))],look=(.7*math.sin(T*7),.1),eye=1+.25*a,pup=1-.4*a,brow=-a,browh=.14*a,mouth='smile' if T<.12 else 'open',mo=(1.1,1.3))
        push(cam,T/L('j3'),1.3,0,(0,0,3.6),12.6,(0,-1.5,3))
    return f
class Hearts:
    def __init__(s,n=34,seed=3):
        cs=('#ff5aa5','#ffd23c','#ff8fd0','#7fe8ff'); r=random.Random(seed); s.o=[]
        def hs(p): return Vector((p.x*1.1,p.y*.5,p.z+.45*abs(p.x)**.8*(1 if p.z>-.3 else max(0,(p.z+1)/.7))-.35*math.exp(-(p.x*3.2)**2)*(p.z>0)*p.z))
        for i in range(n): c=cs[i%4]; s.o.append((ball('hp',r.uniform(.13,.24),gloss('hp'+c,c,.25,.35),None,seg=14,lmp=0,shape=hs if i%2==0 else None),r.random(),r.uniform(-1,1),r.uniform(.7,1.3),r.uniform(0,6)))
    def rise(s,t,p=1.,w=3.2,z0=-1.,z1=8.5,y=(-1.5,2.)):
        for i,(o,u,x,v,ph) in enumerate(s.o): q=(t*.33*v+u)%1; o.location=(x*w+.25*math.sin(t*2+ph),y[0]+(y[1]-y[0])*((i*7%10)/10),z0+(z1-z0)*q); o.scale=(max(.001,p),)*3; o.rotation_euler=(0,.4*math.sin(t*2+ph),0); o.hide_render=p<.03
def j4():
    brainroom('#d85a9c'); MATS['brf'].node_tree; B_=Brain(); H_=Hearts(46); cam=camera(46,5); F_=Flames([(-2.5,.9,0,1.5),(2.5,.9,0,1.5),(0,2.0,0,2.)])
    def f(t,k):
        T=t-SH['j4'][0]; a=ease((T-.45)/.5); F_.update(t,1.1*(1-a)); H_.rise(t,a); u=math.sin(math.pi*t/BT)
        B_.pose((.12*u*a,0,3.0+.15*abs(u)*a),(0,.10*u*a,0),1.05,1+.03*u,hands=[(sx*(1.9+.15*a),-.8,(-.6+1.6*a)+.25*u*sx*a) for sx in(-1,1)],shades=T>1.05,look=(0,0),eye=1.1,brow=-.6*(1-a)+.3*a,browh=.08,mouth='wavy' if a<.4 else 'open',mo=(1.2,.9),lid=.06)
        push(cam,T/L('j4'),1.2,0,(0,0,3.5),12.6,(0,-1.5,3))
    return f
def j5():
    dreamland(); b=Benny(); H_=Hearts(30,5); cam=camera(46,5)
    def f(t,k):
        T=t-SH['j5'][0]; w=math.sin(T*2.6); H_.rise(t,1.); b.root.location=(.15*w,-.5,1.0+.25*math.sin(T*2.1)); b.root.rotation_euler=(0,.10*w,0)
        b.pose(hip=(0,0,1.0),lean=-.12,lh=(-1.5,-.35,2.3+.15*w),rh=(1.5,-.35,2.3-.15*w),lf=(-.5,-.55,.35),rf=(.5,-.55,.35),lfr=(.4,0,0),rfr=(.4,0,0),mouth='smile',lid=(.62,.62),look=(0,.2),brow=(.4,.4),browh=.12,head=(-.08,.12*w,0),hair=.15,k=k)
        push(cam,T/L('j5'),1.0,0,(0,0,3.3),12.6)
    return f
def eat(name,col,sc,tail,t_eat,post):
    def mk():
        studio(); b=Benny(); c=lantern(col,sc,tail); cam=camera(46,5); X=post(b)
        def f(t,k):
            T=t-SH[name][0]; up=ease((T-t_eat+.4)/.35); e=T-t_eat; h=kf(T,(0,(1.12,-1.05,2.45)),(t_eat-.4,(1.12,-1.05,2.45)),(t_eat-.05,(.34,-1.2,2.75)),(t_eat+.15,(.34,-1.2,2.75)),(t_eat+.45,(.95,-.95,1.85))); s_=1 if e<0 else max(.001,1-e/.12); c.location=(h[0]-.02,h[1]-.33,h[2]+.62*sc-.44*up); c.rotation_euler=(.15,.10*math.sin(T*5),T*.8); c.scale=(sc*s_,)*3
            d=dict(rh=h,mouth=pick(T,(0,'smile'),(t_eat-.35,'o'),(t_eat+.02,'full')),cheek=1.5+.1*math.sin(T*16) if 0<e<.6 else 1.,look=kf(T,(0,(.6,.1)),(t_eat-.4,(.6,.1)),(t_eat-.1,(0,-.4)),(t_eat+.5,(0,0))),brow=(.1,.1),browh=.08,hair=.05,k=k); X(T,e,t,k,d); SIT(b,**d); push(cam,T/L(name),1.7,0,(0,0,3.0),12.4)
        return f
    return mk
def _k1(b):
    W=Sweat(b.head); P=[ball('pf',.22,clay('puff','#f4f7ff'),b.head,seg=14,lmp=.08) for _ in range(10)]
    def X(T,e,t,k,d):
        g=ease((e-.55)/.25); W.update(t,g)
        for i,o in enumerate(P): q=(t*1.4+i*.2)%1; sx=(-1)**i; o.location=(sx*(1.2+1.3*q),0,.05+.45*q); o.scale=(max(.001,(.35+1.3*q)*g*(1-q)**.3),)*3; o.hide_render=g<.03
        if e>.55: d.update(mouth='scream' if e>.7 else 'grit',eye=1+.2*g,pup=1-.45*g,brow=(-1,-1),browh=.18*g,hair=.05+.95*g,head=(-.08*g,.05*flap(k)*g,0),lh=(-1.3,-.45,1.85+1.0*g),rh=(1.3,-.45,1.85+1.0*g))
    return X
k1=eat('k1','#ff8a1f',1.15,False,1.15,_k1)
def k2():
    studio(False,False); b=Benny(); W=Sweat(b.head,12); g,up=thermo(); g.location=(1.75,-.2,0); st=[ball('ts',(.10,.10,.16),gloss('thr_','#ff2a1f',.2,.9),None,seg=10,lmp=0) for _ in range(14)]; cam=camera(46,5)
    def f(t,k):
        T=t-SH['k2'][0]; q=ease((T-.2)/1.35); h=T-1.6; up(min(1.,q*1.02)); W.update(t,.4+.6*q,1.1+.6*q); s=1+.10*q*math.sin(k*2.7)*(T>1.2); g.scale=(s,s,1+.03*flap(k)*q); g.rotation_euler=(0,.03*flap(k)*q,0)
        for i,o in enumerate(st): a=.5+i*.16; u=h; o.hide_render=not 0<u<.9; o.location=(1.75+math.cos(a)*(3*u),-.6-1.2*u,6.9+math.sin(a)*3.2*u-6*u*u)
        b.root.location=(-.95+.03*flap(k)*q,-.4,0); b.pose(hip=(0,0,1.0),lean=.05,lh=(-1.15,-.55,2.6+.1*math.sin(k*2.)*q),rh=(1.0,-.7,2.9+.35*math.sin(T*16)),mouth=pick(T,(0,'wavy'),(1.1,'o'),(1.6,'scream')),cheek=1.,look=kf(T,(0,(.8,-.5)),(1.4,(.8,.8)),(1.7,(.4,.6))),eye=1.05+.15*q,pup=1-.4*q,brow=(-1,-1),browh=.12,hair=.3+.6*q,head=(-.05*q,.05*flap(k)*q,.10),k=k)
        push(cam,T/L('k2'),1.0,0,(.2,0,3.5),13.6)
    return f
def k3():
    inside(); H_=Heart(); g,up=treadmill((0,0,.0)); W=[ball('hs',(.10,.07,.16),gloss('sweat','#9fdcff',.08),None,seg=12) for _ in range(8)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['k3'][0]; ph=T*26; up(T,28.); x=(T*3.6)%1; bt=math.exp(-((x-.15)/.09)**2)+.6*math.exp(-((x-.42)/.09)**2)
        H_.pose((.06*math.sin(ph/2),-.3,2.95+.10*abs(math.sin(ph))),ph,1.,bt,(0,.08*math.sin(ph/2),0),look=(.3*math.sin(T*8),0),eye=1.15,pup=.7,brow=-1,browh=.10,mouth='open',mo=(1.2,1.2+.3*bt))
        for i,o in enumerate(W): q=(T*2.2+i/8)%1; sx=(-1)**i; o.location=(sx*(1.4+1.6*q),-1.2,4.4+.8*q-3*q*q+.3*math.sin(i)); 
        push(cam,T/L('k3'),1.2,0,(0,0,3.0),13.0,(0,-1.4,3))
    return f
def k4():
    studio(False,False); b=Benny(); D_=[(ball('gd',random.Random(i).uniform(.07,.17),gloss('water','#2592ee',.08),b.head,seg=12,lmp=0),random.Random(i+40).random(),random.Random(i+80).uniform(-2.9,-.25),random.Random(i+120).uniform(.8,1.5)) for i in range(90)]; pd=ball('pud',(1,1,.08),gloss('water','#2592ee',.08),None,(0,-.6,.03),seg=48,lmp=.05); cam=camera(46,4)
    def f(t,k):
        T=t-SH['k4'][0]; g=ease((T-.15)/.4); pd.scale=(.3+2.6*ease(T/2.6),.2+1.7*ease(T/2.6),1)
        for o,u,a,v in D_: q=(T*1.5*v+u)%1; r=1.02; x,z=math.cos(a+math.pi/2+1.57)*0,0; an=math.pi*((a+2.9)/2.65); x0,z0=math.cos(an)*1.0,math.sin(an)*.62+.42; o.location=((x0+math.copysign(.18,x0))*(1+1.5*q*v),-.35*(1-q)+.1,z0+1.7*q*v-4.4*q*q); o.hide_render=g<.05 or q>.97; o.scale=(g,)*3
        b.root.location=(0,-.6,0); b.pose(hip=(0,0,1.0),lh=(-1.35,-.5,1.7+.12*flap(k)*g),rh=(1.35,-.5,1.7-.12*flap(k)*g),mouth=pick(T,(0,'grit'),(.35,'scream'),(1.7,'wavy')),cheek=1.,eye=1.12,pup=.7,look=(0,.5) if T<.4 else (0,0),brow=(-.9,-.9),browh=.14,hair=.05 if T>.6 else .4,head=(-.05,.06*flap(k)*(T<1.7),0),k=k)
        push(cam,T/L('k4'),1.4,0,(0,0,2.95),11.8)
    return f
def _g1(b):
    lm=ball('lump',(.30,.26,.30),clay('hood','#1f63d6'),b.body,(0,-.42,1.2),seg=20)
    def X(T,e,t,k,d):
        q=(e-.45)/.7; lm.location=(0,-.40-.10*math.sin(math.pi*max(0,min(1,q))),1.35-1.05*max(0,min(1,q))); lm.hide_render=not 0<q<1
        if e>.35: d.update(mouth='small' if e<.8 else 'wavy',look=(0,-.8),eye=1.1,pup=.75,brow=(-.8,-.8),browh=.12,hair=.35,lh=(-.45,-.9,2.0) if e>.8 else (-.95,-.95,1.85))
    return X
g1=eat('g1','#e2301c',1.15,False,.75,_g1)
def g2():
    sea=gut('#d85a86'); c=lantern('#e2301c',2.0); fc=Face(None,(0,0,0),.75,clay('ch#e2301c','#e2301c',rough=.25),gap=.5,browc='#5a0a08'); F_=Flames([(-.7,.2,.6,1.5),(0,.3,1.1,1.8),(.7,.2,.6,1.5),(-1.1,.3,-.3,1.3),(1.1,.3,-.3,1.3)]); bg=Flames([(-3.0,3,.6,2.),(3.0,3.4,.6,2.),(-1.8,7,.4,2.3),(1.9,8,.4,2.3)],4); cam=camera(46,5); L_=area((0,-4,3.5),(0,0,3.5),1.5,500,(1,.5,.15))
    def f(t,k):
        T=t-SH['g2'][0]; sea.update(.2,t,.10); q=ease(T/.7); y=9*(1-q); z=3.9+.35*abs(math.sin(T*6)); c.location=(.2*math.sin(T*5),y,z+.75); c.rotation_euler=(0,.12*math.sin(T*6),0); fc.r.location=(.2*math.sin(T*5),y-.80,z-.05); fc.pose(brow=.95,browh=.02,mouth='open',mo=(1.3,1.),eye=1.05,look=(.3*math.sin(T*3),0)); F_.update(t,1.1,(.2*math.sin(T*5),y,z-.3)); bg.update(t,ease((T-.4)/.5)); L_.data.energy=300+300*abs(math.sin(t*17))
        push(cam,T/L('g2'),1.0,0,(0,0,3.6),12.6,(0,-.6,3.8))
    return f
def g3():
    M=clay; rbox('bk',(20,.6,24),M('gbk','#8f2f5c',scale=.6,bump=.8),None,(0,3.4,4),lmp=.25); world('#d8628e',.5); area((-3.5,-8,8.5),(0,0,3.4),2.8,950,(1,.9,.82)); area((4,-7,2.5),(0,0,3.4),3,360,(1,.7,.8)); area((0,2,9.5),(0,0,4),3,350,(1,.8,.75)); G=Guts(); F_=Flames([(0,0,0,.9)]); al=siren((2.35,1.6,7.0)); cam=camera(46,5); cp=[lantern('#e2301c',.75) for _ in range(3)]
    def f(t,k):
        T=t-SH['g3'][0]; p=ease((T-.35)/.3); fast=ease((T-1.45)/.4); W=[]
        if T<1.35: W=[.0+.16*T/1.35]
        else: u=T-1.35; W=[((u*.62+i*.36)%1.12)-.05 for i in range(3)]
        G.update(t,W,1.,p*(1+.6*fast),look=(.6*math.sin(T*9)*p,.4 if T<.6 else 0),eye=1+.25*p,pup=1-.4*p,brow=-p,browh=.14*p,mouth='smile' if T<.3 else 'open',mo=(1.,1.+.3*math.sin(T*18)))
        al[1].data.energy=700*(.5+.5*math.sin(T*15))*p; MATS['sirl'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.3+4*(.5+.5*math.sin(T*15))*p
        u=W[0]; q=G.at(max(0,min(1,u))); F_.update(t,.0)
        for c in cp: c.hide_render=True; show(c,False)
        push(cam,T/L('g3'),1.2,.3,(0,0,3.55),13.4,(0,-1,3.6))
    return f
def g4():
    bathroom(); b=Benny(); F_=Flames([(x,.35+.2*(i%2),.1,1.1+.3*(i%3)) for i,x in enumerate((-.75,-.45,-.15,.15,.45,.75))]); W=Sweat(b.head,12); sm=puff(16,'#b9a9b5',.4,4); cam=camera(46,5); L_=area((0,-1.4,1.6),(0,.6,2.6),1.,0,(1,.45,.1))
    def f(t,k):
        T=t-SH['g4'][0]; h0=T-1.05; q=ease(h0/.25); lift=.0 if h0<0 else (1.15*ease(h0/.35)+.12*math.sin(T*9)); W.update(t,.5+.5*q); F_.update(t,1.55*q,(0,0,1.75)); L_.data.energy=900*q*(.7+.3*math.sin(t*23)); sm.update((h0%.7) if h0>0 else -1,(0,-.4,1.2),2.4,.7)
        b.root.location=(.05*flap(k)*(.3+q),0,lift); b.pose(hip=(0,.35,2.0),lean=.10,lf=(-.62,-1.0,.3+.25*q),rf=(.62,-1.0,.3+.25*q),lfr=(-.3*q,0,-.1),rfr=(-.3*q,0,.1),knee=.12,lh=(-1.45,-.55,2.0+1.0*q),rh=(1.45,-.55,2.0+1.0*q),mouth=pick(T,(0,'wavy'),(.6,'grit'),(1.05,'scream')),cheek=1.,look=(0,-.5) if T<.9 else (0,0),eye=1.05+.2*q,pup=1-.45*q,brow=(-1,-1),browh=.08+.12*q,hair=.1+.9*q,head=(-.05*q,.05*flap(k),0),k=k)
        push(cam,T/L('g4'),.8,0,(0,0,3.45),13.6)
    return f
def r1():
    studio(); b=Benny(); c=lantern('#a80f18',1.3,True); cam=camera(46,3.6); r=area((-2.5,-5,3),(0,-1,2.6),1.5,160,(1,.25,.15))
    def f(t,k):
        T=t-SH['r1'][0]; c.location=(-1.28,-1.55,3.22+.05*math.sin(T*3)); c.rotation_euler=(.1,.05*math.sin(T*2),T*.9); g=ease((T-.7)/.3); SIT(b,hip=(0,.45,1.12),lh=(-.95,-.8,1.85),rh=(.95,-.8,1.85),mouth='small' if T<.8 else 'wavy',look=(-.75,-.25),eye=1.12+.06*g,pup=.75,brow=(-1,-1),browh=.14,hair=.15,head=(.05,.03*math.sin(T*3),0),k=k)
        push(cam,T/L('r1'),1.7,.3,(-.25,0,2.95),11.6,(-.6,-1.2,2.8))
    return f
def r2():
    contest(); m=Man(); c=lantern('#a80f18',1.15,True); P=crowd(1,2.2,z0=.1,n=5); cam=camera(46,6)
    def f(t,k):
        T=t-SH['r2'][0]; jump(P,t,.3); e=T-1.05; h=kf(T,(0,(1.1,-1.0,2.9)),(.6,(1.1,-1.0,2.9)),(1.0,(.34,-1.2,2.8)),(1.25,(.34,-1.2,2.8)),(1.6,(1.35,-.4,3.3))); s_=1 if e<0 else max(.001,1-e/.12); c.location=(h[0]-.02,h[1]-.33,h[2]+.62*1.15-.1); c.scale=(1.15*s_,)*3; c.rotation_euler=(0,0,T)
        SIT(m.b,rh=h,lh=(-.95,-.95,1.85) if T<1.4 else (-1.35,-.4,3.2),mouth=pick(T,(0,'grin'),(.7,'o'),(1.07,'full'),(1.6,'grin')),cheek=1.5 if 0<e<.5 else 1.,look=(.5,.2) if T<.6 else (0,0),brow=(.4,.4),browh=.08,k=k); push(cam,T/L('r2'),1.0,.4,(0,0,3.6),13.4)
    return f
def r3():
    contest(); m=Man(cap=False); P=crowd(1,2.2,z0=.1,n=5); cl=Cloud(); cam=camera(46,6)
    def f(t,k):
        T=t-SH['r3'][0]; h0=T-1.30; f_=0 if h0<0 else (1. if (h0<.12 or .3<h0<.42 or .62<h0<.72 or .95<h0<1.05) else .35*(k%2)); q=ease(h0/.15); cl.update((0,-.3,kf(T,(0,9.5),(.9,6.15),(9,6.15))),f_,t,k); [setattr(g.rotation_euler,'x',-.12*q) for g,_,_ in P]
        SIT(m.b,lh=(-.95+.0*q,-.6+.25*q,1.85+1.2*q),rh=(.95,-.6+.25*q,1.85+1.2*q),mouth=pick(T,(0,'grin'),(.55,'wavy'),(1.3,'scream')),cheek=1.,look=kf(T,(0,(0,0)),(.5,(0,0)),(.75,(0,.9)),(1.25,(0,.9)),(1.4,(0,0))),eye=1.05+.15*q,pup=1-.45*q,lid=(.0,.0),brow=(-1,-1) if T>.55 else (.2,.2),browh=.1+.1*q,hair=.1+.9*q,head=(.08*q,.09*flap(k)*q,0),k=k)
        j=.12*f_; camset(cam,(j*math.sin(k*9),-13.6+1.2*T/2.75,3.9+j*math.cos(k*7)),(0,0,3.75),(0,-.6,3))
    return f
def r4():
    brainroom(); B_=Brain(); cam=camera(46,5); W=[ball('bs',(.09,.07,.15),gloss('sweat','#9fdcff',.08),None,seg=12) for _ in range(8)]
    def f(t,k):
        T=t-SH['r4'][0]; q=ease((T-1.25)/1.0); u=math.sin(T*3); B_.pose((.04*flap(k)*q,0,3.35),(0,.03*u*(1-q)+.03*flap(k)*q,0),1.12*(1-.05*q),1+.02*math.sin(T*6)*(1-q)-.05*q,hands=[(sx*(1.95-.45*q),-1.15,-.55+1.35*q+.05*flap(k)*q) for sx in(-1,1)],squeeze=q,t=t,look=kf(T,(0,(-.7,.3)),(.6,(.7,.3)),(1.2,(0,0))),eye=1.+.22*q,pup=1-.45*q,brow=-.4-.6*q,browh=.06+.1*q,mouth=pick(T,(0,'wavy'),(1.6,'open')),mo=(1.1,.7+.6*q))
        for i,o in enumerate(W): p=(T*1.3+i/8)%1; sx=(-1)**i; o.location=(sx*(1.9+1.1*p),-1.2,4.3+.6*p-2.6*p*p); o.scale=(max(.001,q),)*3
        push(cam,T/L('r4'),1.9,.4,(0,0,3.35),12.8,(0,-1.5,3.3))
    return f
def m1():
    studio(); b=Benny(); PL_=plateful(); P0=[Vector(o.location) for o in PL_]; cam=camera(46,6)
    def f(t,k):
        T=t-SH['m1'][0]
        for i,o in enumerate(PL_): q=(T-.018*i)/.28; o.hide_render=q<=0; o.location=P0[i]+Vector((0,0,5*max(0,1-q*q))); 
        g=ease((T-.8)/.4); SIT(b,hip=(0,.35,1.12+.62*g),lh=(-1.35,-.7,1.95),rh=(1.35,-.7,1.95),mouth=pick(T,(0,'o'),(1.0,'grit')),look=kf(T,(0,(0,.7)),(.6,(0,-.7)),(1.2,(0,-.7)),(1.4,(0,0))),eye=1.1,pup=.75,brow=(-1,-1),browh=.14,hair=.3,k=k); camset(cam,(1.2-1.2*ease(T/2.3),-12.8+1.2*T/2.3,3.9),(0,0,3.25),(0,-1.4,2.6))
    return f
def m2():
    inside('#b8506a'); S_=Tummy(); F_=Flames([(-1.0,-.2,1.55,.9),(-.4,-.1,1.75,1.),(1.05,-.1,1.55,.9)]); cp=[lantern('#e2301c',.95) for _ in range(5)]; sg=empty('psg',None,(1.75,-1.3,5.5)); rbox('pb',(1.5,.16,1.3),clay('sun','#ffd23c'),sg,bev=.12); ball('sk1',(.34,.12,.32),clay('dk','#23243a'),sg,(0,-.12,.10),seg=24); rbox('sk2',(.32,.14,.26),clay('dk','#23243a'),sg,(0,-.12,-.25),bev=.06); [ball('ske',(.09,.06,.10),clay('sun','#ffd23c'),sg,(x,-.24,.10),seg=12) for x in(-.13,.13)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['m2'][0]; n=flap(k); q=ease((T-.3)/.3); jx=.08*n*q
        for i,c in enumerate(cp):
            u=(T-.12*i)/.55; z=6.9-3.9*max(0,min(1,u))**1.5; bounce=T-(.55+.12*i); up=0 if bounce<.5 else (bounce-.5)*4.2; c.location=(.38+.10*math.sin(i*2),-.45-.1*i,z+up*1.6 if u>1 else z); c.rotation_euler=(.3,T*3+i,i); c.scale=(.8,)*3; show(c,u>0)
        S_.pose((0+jx,0,2.7),1+.05*n*q,(0,.05*n*q,0),1.12,hands=((-1.75,-1.05,1.0+.3*math.sin(T*17)*q),(1.6,-1.05,1.2+.3*math.sin(T*17+2)*q)),look=(.35,.8) if T<.9 else (0,0),eye=1.15,pup=.65,brow=.9 if T>.9 else -1,browh=.06,mouth='open' if T<.9 else 'wavy',mo=(1.1,1.1)); F_.update(t,.8*q,(jx,0,2.35)); sg.scale=(max(.001,back((T-.55)/.25) if T>.55 else .001)*(1+.05*math.sin(T*15)),)*3
        push(cam,T/L('m2'),1.0,0,(0,0,3.35),13.0,(0,-1.3,3))
    return f
def m3():
    studio(); b=Benny(); bk=bucket(); bk.location=(0,-1.5,1.62); W=Sweat(b.head,10); st=[ball('ys',.09,gloss('zap','#ffe04a',.4,1.4),None,seg=8,lmp=0) for _ in range(12)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['m3'][0]; W.update(t,1.); dn=ease((T-.55)/.18); h=T-.75; j=(.10*flap(k) if h>0 else .02*flap(k)); hv=abs(math.sin((T-.75)*8))*(h>0)
        b.root.location=(j,0,0); bk.location=(j,-1.62-.0*dn,1.62+.20*dn+.08*hv); SIT(b,hip=(0,.05,1.15),lean=.08+.10*dn+.05*hv,lh=(-.95,-1.35,2.25+.35*dn),rh=(.95,-1.35,2.25+.35*dn),mouth='full' if T<.6 else 'scream',cheek=1.75+.15*flap(k) if T<.6 else 1.6,look=(0,-.2),eye=1.2,pup=.5,brow=(-1,-1),browh=.18,hair=.5+.4*hv,head=(.04+.12*dn+.08*hv,.05*flap(k),0),k=k)
        for i,o in enumerate(st): u=(h*2.2+i/12)%1; a=math.pi*(.12+.76*i/11); o.hide_render=h<0; o.location=(math.cos(a)*(1.5+1.2*u),-1.7,3.2+math.sin(a)*(1.1+1.3*u)); o.scale=(1-u*.7,)*3
        push(cam,T/L('m3'),.9,0,(0,0,2.95),12.2,(0,-1.4,2.8))
    return f
def m4():
    M=clay; rbox('bk',(20,.6,24),M('gbk','#8f2f5c',scale=.6,bump=.8),None,(0,4.2,4),lmp=.25); [Tube('rb',.33,M('rib','#fbe3cf'),None,n=4,radii=[.8,1,1,.7]).update([(sx*1.6,3.6,z+.4),(sx*2.8,3.3,z+.6),(sx*4.2,2.2,z+.1),(sx*5,0,z-.7)]) for z in(.4,2.4,4.4,6.4,8.4) for sx in(-1,1)]; world('#d8628e',.5); area((-3.5,-8,8.5),(0,0,3.4),2.8,950,(1,.9,.82)); area((4,-7,2.5),(0,0,3.4),3,360,(1,.7,.8)); area((0,2,9.5),(0,0,4),3,350,(1,.8,.75)); P=Pipe(); cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['m4'][0]; t0=.95; h=T-t0; su=(-2+(T*3.4)%4.2*2.2) if h<0 else None; rp=back(h/.22)*1.15 if h>0 else 0; P.update(t,rp,su,1. if h<.6 else .4,h,look=(.0,-.8) if h>0 else (0,-.4),eye=1.1+.18*(h>0),pup=.8-.25*(h>0),brow=-1,browh=.1+.08*(h>0),mouth='wavy' if h<0 else 'open',mo=(1.1,1.4))
        j=.12*math.exp(-max(0,h)*5)*(h>0); camset(cam,(j*math.sin(k*9),-12.6+1.6*ease(T/2.3),3.2+j*math.cos(k*7)),(0,0,3.05),(0,-1.4,3))
    return f
def m5():
    flip=ward(); m=Man(cap=False); q_=rbox('qlt',(3.7,2.7,.8),clay('quilt','#e8674c',bump=.9),None,(.95,.35,1.95),bev=.36,seg=6,lmp=.08); cam=camera(46,7); bd=[Tube('bnd',.12,clay('white','#fbf8f0'),m.b.head,n=17)]; bd[0].update([(1.1*math.cos(i*math.pi/8),1.04*math.sin(i*math.pi/8),.52) for i in range(17)])
    def f(t,k):
        T=t-SH['m5'][0]; d=1 if T<1.0 else min(23,1+int((T-1.0)/.075)); flip(d,flap(k) if 1<T<2.7 else 0); br=.03*math.sin(T*2.4); b=m.b; b.root.location=(-1.35,.35,1.35); b.root.rotation_euler=(0,.30,0)
        b.pose(hip=(0,.1,.35),lean=-.12,lh=(-1.0,-.75,.95),rh=(.85,-.95,.95+br),lf=(.6,-.6,.3),rf=(.9,-.6,.3),mouth='wavy' if T<3.0 else 'small',lid=(.35,.35) if T<2.9 else (.15,.15),look=kf(T,(0,(0,0)),(.9,(0,0)),(1.2,(.7,.6)),(2.8,(.7,.6)),(3.0,(0,0))),brow=(-.8,-.8),browh=.05,head=(0,-.10+br,.0),hair=.05,sq=1+br*.5,k=k); q_.scale=(1,1,1+br)
        push(cam,T/L('m5'),1.2,.5,(-.1,0,3.7),13.6,(-1,-.4,3))
    return f
def zq():
    studio(); b=Benny(); c=chilli('#e2301c',1.15,.19); cam=camera(46,4)
    def f(t,k):
        T=t-SH['zq'][0]; g=ease(T/.5); w=.05*math.sin(T*4); q=ease((T-2.9)/.4); c.location=(1.22,-1.55-1.1*q,2.80+w); c.rotation_euler=(0,.25+.1*math.sin(T*3),0); SIT(b,lean=.10*g,rh=(1.15,-1.2-.55*q,2.52+w),lh=(-.75,-1.05,1.85),mouth='smile' if T<2.8 else 'grin',look=(0,0),brow=(.7,-.1),browh=.10,lid=(0,0) if not 2.3<T<2.45 else (1,1),head=(-.08*g,.12*math.sin(T*1.6),.03),hair=.05,k=k); push(cam,T/5.,1.3,0,(0,0,3.2),12.4)
    return f
