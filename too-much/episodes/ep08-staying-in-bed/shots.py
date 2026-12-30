from sets8 import *
BT=5.5/12
SH={n:(round(a*5.5)/12,round(b*5.5)/12) for n,a,b in (('h1',0,3),('h2',3,6),('a1',6,12),('a2',12,20),('a3',20,24),('b1',24,27),('b2',27,34),('b3',34,42),('b4',42,47),('c1',47,52),('c2',52,60),('c3',60,64),('d1',64,67),('d2',67,72),('d3',72,79),('d4',79,84),('d5',84,94),('e1',94,98),('e2',98,106),('e3',106,113),('e4',113,119),('f1',119,122),('f2',122,129),('f3',129,133),('g1',133,140),('zq',140,151))}
def flap(k,a=1.,i=0): return a*math.sin(k*2.2+i*1.7)
SAFE=lambda q:q if q<=1 else 1+(q-1)*.3
def push(cam,q,a=1.0,x=0.,look=(0,0,3.3),d=12.6,foc=(0,-.4,3.3),up=.35): q=SAFE(q); z=ease(q)*.4+q*.6; camset(cam,(x*(1-z),-d+a*z,look[2]+up),look,foc)
def L(n): return SH[n][1]-SH[n][0]
class Dizzy:
    "little stars circling a head"
    def __init__(s,head,n=7): s.o=[ball('dz',.12,gloss('zap','#ffe04a',.4,2.2),head,seg=8,lmp=0) for _ in range(n)]
    def update(s,t,p=1.,r=1.55,z=1.0,flat=False):
        for i,o in enumerate(s.o): a=t*4+i*2*math.pi/len(s.o); o.location=(r*math.cos(a),r*.6*math.sin(a),z+.12*math.sin(a*2)) if not flat else (r*math.cos(a),-1.0,.25+r*math.sin(a)); o.scale=(max(.001,p),)*3; o.hide_render=p<.05
def wob(b,N,M_,T,t,k,q,sink,base=(0,-4.9,0)):
    "standing on spaghetti legs: q 0-1 how badly it goes, sink 0-1 how far he has dropped"
    sw=math.sin(t*5.2); hz=1.45-.62*sink; hip=(.34*sw*q,-.05,hz); lf=(-.62-.12*sink,-.05,.17); rf=(.62+.12*sink,-.12,.17)
    b.root.location=base; b.root.rotation_euler=(0,.16*sw*q,0)
    b.pose(hip=hip,lean=.06-.20*sink+.05*math.sin(t*7)*q,twist=-.18*sw*q,lh=(-1.45,-.5,hz+1.25+.5*math.sin(t*9)*q),rh=(1.45,-.5,hz+1.25-.5*math.sin(t*9)*q),lf=lf,rf=rf,mouth='scream' if q>.55 else 'wavy',cheek=1.,eye=1.05+.17*q,pup=1-.48*q,brow=(-1,-1),browh=.08+.12*q,hair=.12*q,head=(-.06,.12*sw*q,0),look=(0,-.55*(1-sink)*(q<.6)),k=k)
    N.update(hip,lf,rf,t,.20+.55*q+.25*sink,1.55,9.,.06-.20*sink,-.18*sw*q); M_.update(1.,k)
def h1():
    R=Room(); b=Benny(); bare(b); N=Noodle(b); M_=Mane(b); D_=Dizzy(b.head); cam=camera(46,5); area((-3,-11,5),(0,-4.9,2.6),2,420,(1,.86,.72)); R.grow(1.)
    def f(t,k):
        T=t; R.sky(.93); R.q.rotation_euler=(0,0,0); s=ease((T-.75)/.55); wob(b,N,M_,T,t+.35,k,1.,.15+.75*s); D_.update(t); b.root.rotation_euler.x=-.0+.32*s*s
        camset(cam,(.10*math.sin(t*4),-18.2+.9*T,4.0),(0,-4.9,3.25),(0,-5.2,2.6)); cam.rotation_euler.rotate_axis('Z',.10*math.sin(t*5.2+.35*5.2))
    return f
def h2():
    R=Room(flat=True); b=Benny(); bare(b); M_=Mane(b); D_=Dizzy(b.head,9); cam=camera(46,6); rg=ball('rug',(2.5,3.0,.10),clay('rug8','#8a4fd0',bump=1.),None,(0,-8.6,.04),seg=50,lmp=.01); ball('rug2',(2.1,2.55,.11),clay('rug9','#ff8fc0',bump=1.),None,(0,-8.6,.05),seg=50,lmp=.01); area((-3,-11,8),(0,-8.6,0),2.,520,(1,.86,.72)); area((3.4,-6,5),(0,-8.6,0),1.5,260,(.4,.5,1)); N=Noodle(b); R.grow(1.)
    def f(t,k):
        T=t-SH['h2'][0]; R.sky(.93); u=min(1,T/.22); bn=.45*abs(math.sin(min(1,max(0,(T-.22)/.4))*math.pi))*(T>.22)*math.exp(-(T-.22)*2); z=.62+2.4*(1-u*u)+bn; tw=.05*math.sin(t*6)
        b.root.location=(0,-10.4,z); b.root.rotation_euler=(-math.pi/2,tw,0); hip=(0,0,1.45); lf=(-1.15+.05*flap(k),-.10,.45+.10*math.sin(t*8)); rf=(1.2,-.10,.40-.10*math.sin(t*8)); b.pose(hip=hip,lh=(-1.62,-.1,2.75+.08*flap(k)),rh=(1.62,-.1,2.70-.08*flap(k)),lf=lf,rf=rf,mouth='wavy' if T>.35 else 'scream',cheek=1.,eye=1.15,pup=.6,look=(.6*math.cos(t*7),.6*math.sin(t*7)),brow=(-1,-1),browh=.12,hair=.45,k=k); N.update(hip,lf,rf,t,.62,1.9,3.); M_.update(1.,k); D_.update(t,1.,1.7,flat=True)
        cam.location=(.0,-7.0,14.6-1.0*T/1.37); cam.rotation_euler=(0,0,.10-.20*T/1.37); cam.data.dof.focus_distance=14
    return f
def zz(n=3): return [num('Z','#fff3b0',.62) for _ in range(n)]
def a1():
    R=Room(lying=True); b=Benny(); bare(b); cam=camera(46,6); Z=zz(3); rbox('nsk',(24,9,.2),clay('nsk','#171f5c'),None,(0,8.2,.9),lmp=0); [ball('ns',random.Random(i+3).uniform(.05,.12),gloss('star','#fff3b0',.5,2.5),None,(random.Random(i).uniform(-5,5),random.Random(i+9).uniform(4.2,9),1.1),seg=8,lmp=0) for i in range(30)]; area((-3.6,.5,7),(0,.6,2),1.6,110,(1,.74,.42)); R.grow(0)
    for z in Z: z.rotation_euler=(0,0,0)
    def f(t,k):
        T=t-SH['a1'][0]; R.sky(.02+.10*T/L('a1'),.52); br=.5+.5*math.sin(T*2.6); LIE(b,root=(0,-1.5,1.72),mouth='smile' if T<1.2 else 'smile',lid=(1,1),brow=(.35,.35),browh=.04,cheek=1.05,head=(0,.10*math.sin(T*1.3),0),hair=0,lh=(-.95,-.78,2.3),rh=(.95,-.78,2.3),k=k); R.q.scale=(1,1,1+.05*br)
        for i,z in enumerate(Z): u=(T*.55+i/3)%1; z.location=(.95+1.1*u+.12*math.sin(u*9),2.0+1.6*u,4.6+.5*u); s=(.5+.9*u)*min(1,(1-u)*4)*min(1,u*8); z.scale=(max(.001,s),)*3; z.rotation_euler=(0,0,.2*math.sin(T*3+i))
        TOP(cam,17.0-1.8*T/L('a1'),0,.75,.16-.16*ease(T/L('a1')),2.4)
    return f
def a2():
    cavern('#2c3f9a'); S_=Spine(); cam=camera(46,5); wt=rbox('dum',(.1,.1,.1),clay('dk','#23243a'),None,(0,9,0))
    def f(t,k):
        T=t-SH['a2'][0]; q=.10*ease(T/2.2)+.38*ease((T-.7)/1.8)+.52*back((T-2.95)/.45) if T>2.95 else .10*ease(T/2.2)+.38*ease((T-.7)/1.8); mo=.6+.35*abs(math.sin(T*9))
        S_.update(q,t,.35-.25*q,mouth='open' if T<2.95 else 'smile',mo=(mo,mo),look=(.5*math.sin(T*3),.1) if T<2.8 else (0,.2),eye=1.+.15*(T>2.95),brow=.2,browh=.06,lid=.35 if T<.6 else 0)
        push(cam,T/L('a2'),1.0,.8,(0,0,2.95+1.15*max(0,min(1,q))),16.0,(0,-1,3.3))
    return f
def a3():
    R=Room(); b=Benny(); bare(b); F_=[Foot(sx) for sx in(-1,1)]; cam=camera(40,5.6); st=[ball('ys',.08,gloss('zap','#ffe04a',.4,1.6),None,seg=8,lmp=0) for _ in range(10)]; lg=[Tube('sh8',.27,clay('skin','#f0a578'),None,n=2) for _ in(0,1)]; R.grow(0)
    def f(t,k):
        T=t-SH['a3'][0]; R.sky(.29+.03*T); q=back((T-.12)/.42) if T>.12 else 0; wig=T*2.2; BED(b,mouth=pick(T,(0,'o'),(.75,'grin')),eye=1.12,pup=.9,look=kf(T,(0,(0,-.5)),(.9,(0,-.5)),(1.1,(0,0))),brow=(.5,.5),browh=.16,lh=(-1.35,-.6,2.55+.05*flap(k)),rh=(1.35,-.6,2.55-.05*flap(k)),hair=.25,head=(.05,.05*math.sin(T*5),0),k=k)
        for i,sx in enumerate((-1,1)): y=-3.2-1.1*q; F_[i].pose((sx*.82,y,1.30),1.12,wig+i,(0,sx*.14+.05*math.sin(T*9+i),0)); lg[i].update([(sx*.70,-2.6,1.45),(sx*.80,y+.12,1.52)])
        for i,o in enumerate(st): u=(T-.2-.0*i)*1.6; a=i*.628; o.hide_render=not 0<u<1; o.location=(math.cos(a)*(1.6+1.5*u),-4.6,2.0+math.sin(a)*(.9+1.3*u)); o.scale=(1-u*.8,)*3
        camset(cam,(.9-.7*T/1.83,-14.4+.5*T,2.9),(0,-1.2,2.75),(0,-4.0,2.3))
    return f
def lapse(name,d0,d1,g0,g1,h0,h1_,faces,dk=(0,0),spot=900):
    def mk():
        R=Room(); b=Benny(); bare(b); M_=Mane(b); cam=camera(46,5.6)
        def f(t,k):
            T=t-SH[name][0]; u=T/L(name); q=ease(u/.86); R.sky(d0+(d1-d0)*q); R.dark(dk[0]+(dk[1]-dk[0])*u,spot) if max(dk)>0 else None; R.grow(g0+(g1-g0)*q); M_.update(h0+(h1_-h0)*q,k); BED(b,head=(.02,.05*math.sin(T*3.1),.03*math.sin(T*2)),k=k,**faces(T,u)); push(cam,u,1.1,0,(0,0,3.55),13.4,(0,.2,3.5),1.7)
        return f
    return mk
b1=lapse('b1',.30,1.30,0,.10,0,.10,lambda T,u:dict(mouth='smile',lid=(.45,.45),look=(0,.1),brow=(.3,.3),hair=.1))
c1=lapse('c1',1.30,5.30,.10,.42,.10,.38,lambda T,u:dict(mouth='wavy' if T>1.0 else 'smile',lid=(.5,.5),look=(.5*math.sin(T*2),0),brow=(-.2,-.2),hair=.12))
d1=lapse('d1',5.30,8.30,.42,.72,.38,.66,lambda T,u:dict(mouth='wavy',lid=(.55,.55),look=(0,-.1),brow=(-.6,-.6),hair=.12))
e1=lapse('e1',8.9,9.0,.80,1.,.80,1.,lambda T,u:dict(mouth='small',lid=(.42,.42),look=kf(T,(0,(-.5,0)),(1.0,(.5,0))),brow=(-.8,-.8),browh=.04,hair=.1),(1,1),650)
def b2():
    cavern('#7a2350',(1,.84,.76),((1,.3,.4),(.4,.4,1))); H_=Heart(); s_=Sea(17,19,-13,80,gloss('bloods','#e0202c',.12)); C_=[Cell() for _ in range(5)]; J=[(Tube('vj',.55,gloss('bloodv','#e8202e',.15),None,n=5,radii=[1.1,1,1,1.1,1.5]),x) for x in(-2.7,2.7)]; V_=[Tube('vv',.82,clay('vv8','#b24a7a',rough=.35),None,n=3,radii=[1,1,1.15]) for _ in(0,1)]; [v.update([(x,1.2,-3),(x,1.0,-.6),(x*.98,.7,.95)]) for v,x in zip(V_,(-2.7,2.7))]; D_=Drops(44,5,(.08,.22),MATS['bloods']); rg=inst(IB().torus(1.42,.36,'#ffd23c',k=44).done('ring8'),(0,0,0),(0,0,0),1.); cam=camera(46,5)
    def f(t,k):
        T=t-SH['b2'][0]; lv=kf(T,(0,-.4),(.5,-.3),(2.9,2.0)); s_.update(lv,t,.16); on=ease(T/.35); top=max(lv+.9,2.2+.4*math.sin(t*9))
        for tb,x in J: w=.10*math.sin(t*17+x); tb.o.hide_render=on<.1; tb.update([(x,.7,-2),(x+w,.6,.6),(x*.95-w,.5,1.4),(x*.86+w,.35,2.2*on+.4),(x*.66,.2,2.5*on+.5+.2*math.sin(t*13))])
        bz=max(2.15,lv+1.15); bb=.12*math.sin(t*4); H_.pose((.15*math.sin(t*2.2),-.4,bz+.75+bb),t*7,.25,.35*max(0,math.sin(t*11)),(0,.13*math.sin(t*3),0),look=(.7*math.sin(t*5),-.35),eye=1.18,pup=.62,brow=-1,browh=.12,mouth='open',mo=(1.,1.1)); rg.location=(.15*math.sin(t*2.2),-.4,bz-.35+bb); rg.rotation_euler=(.10,.13*math.sin(t*3),0)
        for i,c in enumerate(C_): u=(t*.55+i/5)%1; sx=(-1)**i; c.pose((sx*(2.6-1.2*u+.3*math.sin(i*3)),-1.6-.5*(i%2),max(lv+.25+.15*math.sin(t*5+i),-.5+0*u)+3.4*math.sin(math.pi*min(1,u*1.3))*(u<.77)),.46,(0,t*3+i,0),1.,mouth='open',eye=1.1,look=(0,.3)); show(c.r,True)
        D_.fountain(t,(-1.9,-.4,2.6),1.6,3.,9.,.8,1.4,on>.5); push(cam,T/L('b2'),1.3,.5,(0,0,3.35),13.2,(0,-.8,3.4))
    return f
def b3():
    cavern('#2f5a8a',(1,.86,.72),((.3,.7,1),(1,.7,.25))); P=Tap(1.1); K=[Kidney(1)]; [setattr(o,'hide_render',True) for o in K[0].drops]; s_=Sea(17,19,-12.55,80,gloss('pee','#ffd52e',.08)); cam=camera(46,5)
    g=empty('gau',None,(-1.75,.2,5.75)); g.scale=(.9,)*3; inst(IB().lathe([(0,-.12),(.92,-.12),(.98,0),(.92,.10),(.8,.06),(0,.06)],'#f7f3ea',rot=(math.pi/2,0,0),k=40).done('gau8'),(0,-.35,0),(0,0,0),1.).parent=g; [ball('gt',(.09,.05,.09),gloss('gt'+c,c,.3,.8),g,(.62*math.cos(a),-.50,.62*math.sin(a)),seg=10,lmp=0) for a,c in zip([math.radians(210-40*i) for i in range(7)],('#5ddb6a','#5ddb6a','#a8e04a','#ffd23c','#ff9a1f','#ff5a3a','#d8202e'))]; nd=empty('ndl',g,(0,-.52,0)); rbox('nl',(.09,.06,.66),clay('red','#d8352e'),nd,(0,0,.28),bev=.03)
    def f(t,k):
        T=t-SH['b3'][0]; t1=2.10; q=ease((T-t1)/.35); al=ease(T/1.2); nd.rotation_euler=(0,math.radians(-110+225*al-120*ease((T-t1-.5)/1.)+ (6*flap(k) if .9<T<t1+.4 else 0)),0); lv=-.6+2.0*ease((T-t1)/1.6); s_.update(lv,t,.15); P.update(q,t,lv+.1)
        a=-q*7.5; w=.62; hx=1.1; hs=[(hx-w*math.cos(.5+a*.3),-1.1,4.45-w*math.sin(.5+a*.3)*.7),(hx+w*math.cos(.5+a*.3),-1.1,4.45+w*math.sin(.5+a*.3)*.7)]; j=.07*flap(k)*(T<t1)
        K[0].pose(loc=(-1.05+j,-1.9,2.75+.12*abs(math.sin(t*7))+.45*ease((lv-.2)/1.2)),rot=(0,.12+.06*math.sin(t*8)*(T<t1),0),sc=1.08,hat=1,hands=[(hx-.62,-1.5,4.1+.25*math.sin(a)),(hx+.45,-1.5,4.25-.25*math.sin(a))],look=(.5,.5) if .7<T<t1+.5 else (0,.1),eye=1.1,pup=.85,brow=-1 if T<1.2 else (.8 if T<t1+.1 else .2),browh=.08,mouth='open' if T<1.2 else ('wavy' if T<t1+.1 else 'smile'),mo=(1.,1.))
        if T<t1+.2: push(cam,T/2.3,1.2,-.5,(0,0,3.65),13.4,(0,-1.5,3.4))
        else: u=(T-t1-.2)/1.4; camset(cam,(.9-.4*u,-12.6+.5*u,2.0),(-.05,0,3.25),(0,-1.5,3))
    return f
def b4():
    "first person: he stands up and the room goes round"
    M=clay; W_=M('walb','#3a4796',scale=.6,bump=.6)
    for i in range(-7,8): rbox('fl',(1.02,16,.2),M('fb%d'%(i%2),('#7a4a34','#6b3f2d')[i%2]),None,(i*1.04,-2,-.1),bev=.03,sub=1)
    rbox('w',(22,.4,22),W_,None,(0,3.5,6)); rbox('sk',(22,.2,.5),M('white','#f7f3ea'),None,(0,3.25,.3),bev=.05); rbox('dr',(2.5,.25,5.4),M('door8','#ffb347'),None,(-1.7,3.25,2.75),bev=.08); [rbox('dp',(1.8,.12,1.9),M('door9','#e8923a'),None,(-1.7,3.08,z),bev=.08) for z in(1.6,4.0)]; ball('dk',.16,M('sun','#ffd23c'),None,(-.75,2.95,2.7),seg=16); [rbox('df',sz,M('white','#f7f3ea'),None,l,bev=.05) for sz,l in(((.25,.35,5.8),(-3.1,3.2,2.9)),((.25,.35,5.8),(-.3,3.2,2.9)),((3.05,.35,.25),(-1.7,3.2,5.65)))]
    rbox('ch',(2.6,1.3,2.2),M('wood2','#a8622f'),None,(1.9,2.6,1.1),bev=.12); [rbox('cd',(2.2,.1,.8),M('wood3','#c67a3f'),None,(1.9,1.92,z)) for z in(.65,1.6)]; [ball('kn',.1,M('sun','#ffd23c'),None,(1.9,1.8,z),seg=10) for z in(.65,1.6)]; inst(IB().lathe([(0,-.1),(.85,-.1),(.95,0),(.85,.1),(0,.1)],'#fff4e2',rot=(math.pi/2,0,0),k=36).done('clk8'),(1.7,3.1,5.6),(0,0,0),1.1); [rbox('h',(.10,.1,l),M('dk','#23243a'),None,(1.7+.5*l*math.sin(a),2.9,5.6+.5*l*math.cos(a)),bev=.02,rot=(0,a,0)) for l,a in((.7,.4),(.5,2.2))]; rbox('pf',(1.6,.15,1.5),M('sun','#ffd23c'),None,(-1.6,3.2,7.4)); ball('pfi',(.5,.08,.5),M('red','#d8352e'),None,(-1.6,3.08,7.4))
    b=Benny(); bare(b); ST=[ball('dz',.10,gloss('zap','#ffe04a',.4,2.4),None,seg=8,lmp=0) for _ in range(9)]; world('#3a4a9a',.5); area((-4,-8,8),(0,1,3),3,900,(1,.9,.78)); area((5,-5,4),(0,1,3),3,360,(.7,.78,1)); area((0,-1,10),(0,3,4),3,400,(1,.9,.8)); rim(p=420,y=1.5); cam=camera(34,8)
    def f(t,k):
        T=t-SH['b4'][0]; up=ease(T/.55); q=ease((T-.5)/.5); r=q*(.55*math.sin((T-.5)*4.2)+.9*max(0,T-1.0)*.7); x=.7*q*math.sin((T-.5)*3.1); z=2.2+1.6*up+.2*q*math.sin(T*5); loc=(x,-6.6+.3*up,z)
        camset(cam,loc,(x*.3+.4*q*math.sin(T*3.7),3,z-.35-.3*(1-up)+.5*q*math.sin(T*4.4)),(0,2,3)); cam.rotation_euler.rotate_axis('Z',r); b.root.location=(x,-6.3,z-3.0); b.root.rotation_euler=(0,0,math.pi)
        s=math.sin(T*8); b.pose(hip=(0,0,1.0),lh=(-.62-.18*q*s,-2.9,2.62+.35*q*s-.5*(1-up)),rh=(.62-.18*q*s,-2.9,2.62-.35*q*s-.5*(1-up)),lf=(-.4,-1.,-3),rf=(.4,-1.,-3),k=k); show(b.neck,False); show(b.body,False); [o.__setattr__('hide_render',True) for o in b.shd+[t_.o for t_ in b.leg+b.shortl]]
        for i,o in enumerate(ST): a=t*3.4+i*.698; R_=1.15; o.location=(loc[0]+R_*1.0*math.cos(a),loc[1]+3.4,loc[2]-.2+R_*1.35*math.sin(a)); o.scale=(max(.001,q*(.6+.4*math.sin(i*2)**2)),)*3; o.hide_render=q<.05
    return f
def c2():
    cavern('#5a2470',(1,.86,.76),((1,.3,.55),(.35,.5,1))); m=Muscle(); cam=camera(46,5); g=empty('shs',None,(1.6,-1.0,5.15)); rbox('sb',(2.1,.2,1.15),clay('white','#f7f3ea'),g,bev=.12); n1=num('OPEN','#2f9e5a',.62,g); n1.location=(0,-.17,0); n2=num('SHUT','#d8352e',.62,g); n2.location=(0,-.17,0); [Tube('sr',.03,clay('dk','#23243a'),g,n=2).update([(x,0,.5),(0,0,1.35)]) for x in(-.7,.7)]; br=[(rbox('bk8',(.7,.4,.34),clay('brk%d'%(i%2),('#ff7f6a','#e8564f')[i%2]),None,bev=.07,seg=3,sub=1),i) for i in range(10)]
    def f(t,k):
        T=t-SH['c2'][0]; t1=1.95; q=back((T-3.62)/.5)*(T>3.62)*.55+.22*ease((T-t1-.3)/1.4); wx=1.02-.62*q; fl=ease((T-t1)/.18); g.rotation_euler=(0,.05*math.sin(T*3),0); g.scale=(.85*max(.03,abs(1-2*fl)),.85,.85); n1.hide_render=fl>.5; n2.hide_render=fl<=.5; yaw=math.sin(max(0,T-.3)*2.2)
        m.pose((-.5,.2,.15-.0*q),(0,.03*math.sin(T*2),0),1.,hands=((-2.0+.5*q,-.9,2.3-.9*q),(1.95-.5*q,-.9,2.3-.9*q)),t=t,look=kf(T,(0,(0,0)),(t1-.1,(0,0)),(t1+.2,(.8,.6)),(3.3,(.8,.6)),(3.6,(0,-.4))),eye=1.+.15*(T>t1),lid=.55 if T<1.7 else 0,brow=.1 if T<t1 else -1,browh=.05,mouth='open' if .55<T<1.45 else ('wavy' if T<3.6 else 'sad'),mo=(1.0,1.2)); m.r.scale=(wx,wx,1.0-.12*q); m.r.location.z=.15+.35*q
        for o,i in br: u=(T-t1-.35-i*.10)/.7; x=(-1.7+.72*(i%5)) if 0 else (-1.75 if i%2 else 1.35); z=.6+.36*(i//2); o.hide_render=not(u<1) ; v=max(0,u); o.location=(x+(-1)**i*-1*-2.8*v*(1 if i%2 else -1)*-1,-1.0-.4*v,z+2.2*v-3.6*v*v); o.rotation_euler=(v*4,v*3,0)
        push(cam,T/L('c2'),1.4,.4,(0,0,3.45),13.4,(0,-1.2,3.4))
    return f
def c3():
    R=Room(quilt=False); b=Benny(); bare(b); M_=Mane(b); N=Noodle(b,.085); cam=camera(46,5.6); R.grow(.42); q_=Tube('ql',.16,clay('quilt','#ff7a3c',bump=.9),None,n=5); Q=[rbox('qh',(3.9,.30,1.5),clay('quilt','#ff7a3c',bump=.9),None,(0,-.9,3.0),bev=.14,seg=4)]
    def f(t,k):
        T=t-SH['c3'][0]; R.sky(.42); u=ease(T/.35); w=math.sin(T*9)*ease((T-.5)/.2); BED(b,root=(0,1.15,.72),hip=(0,0,1.02),lean=-.05,lh=(-1.35,-1.25,1.9+.32*u),rh=(1.35,-1.25,1.9+.32*u),lf=(-.62+.10*w,-3.35,.82),rf=(.62-.10*w,-3.35,.82),lfr=(-1.35,0,0),rfr=(-1.35,0,0),mouth='o' if T<.6 else 'scream',cheek=1.,look=(0,-.35),eye=1.2,pup=.65,brow=(-1,-1),browh=.18,hair=.12+.5*ease((T-.5)/.2),head=(.10,.04*flap(k),0),k=k); N.update((0,0,1.02),(-.62+.10*w,-3.35,.82),(.62-.10*w,-3.35,.82),t,.16+.05*w,1.2,7.); M_.update(.38,k)
        Q[0].location=(0,.05-.25*u,1.55+.72*u); Q[0].rotation_euler=(.35*u,0,0); Q[0].scale=(1,1,.55+.45*u); q_.o.hide_render=True; camset(cam,(.9-.9*T/1.83,-11.8+.7*T,5.6),(0,-.4,2.95),(0,-.6,3))
    return f
ST5=(('#3a2418','#d8352e'),('#d9a441','#2f9e5a'),('#2a2a3a','#8a4fd0'),('#a8522a','#ffb12e'),('#5a3a22','#e85a9a')); GR=('#c9ccd6','#dfe2ea','#b9bdca','#d3d6df','#c2c6d2')
def bed5(x,y,col):
    M=clay; wd=M('wood2','#a8622f'); rbox('hb',(2.7,.3,1.6),wd,None,(x,y+2.55,1.0),bev=.2); rbox('mt',(2.4,4.7,.6),M('sheet','#e9e4f4'),None,(x,y,.6),bev=.22,seg=4); ball('pl',(.95,.6,.30),M('pill','#cfe6ff'),None,(x,y+1.55,1.0),seg=24); rbox('qt',(2.6,3.2,.95),M('q5'+col,col,bump=.9),None,(x,y-.95,1.15),bev=.36,seg=5,lmp=.08); rbox('qf',(2.5,.45,.2),M('sheet','#e9e4f4'),None,(x,y+.50,1.62),bev=.08)
P5=((-2.72,2.7),(2.72,2.7),(0,0.),(-2.72,-2.7),(2.72,-2.7))
def d2():
    M=clay; rbox('fl',(26,30,.2),M('hfl8','#2f3f8f',scale=.5,bump=.6),None,(0,0,-.1)); [rbox('ft',(.10,30,.04),M('hfl9','#27357a'),None,(i*1.5,0,.02),bev=.01,sub=0) for i in range(-6,7)]; G=[]
    for (x,y),(hc,tc) in zip(P5,ST5):
        bed5(x,y,tc); b=guy(hc,tc); b.root.scale=(.74,)*3; b.root.location=(x,y-.62,1.05); b.root.rotation_euler=(-math.pi/2,0,0); G.append(b)
    world('#3a4a9a',.5); area((-5,-3,12),(0,0,0),4,1500,(1,.9,.76)); area((6,5,8),(0,0,0),3,700,(.55,.65,1)); area((5,-9,7),(0,-3,0),3,420,(1,.5,.7)); cam=camera(46,8)
    def f(t,k):
        T=t-SH['d2'][0]
        for i,b in enumerate(G): u=T-.25-.20*i; a=u>0; b.pose(hip=(0,0,1.0),lh=(-1.0,-.75,1.75+(1.35*back(u/.3) if a else 0)),rh=(1.0,-.75,1.75),lf=(-.35,0,.1),rf=(.35,0,.1),mouth=('grin','smile','smile','grin','smile')[i] if a else 'small',lid=(0,0) if a else (.7,.7),look=(0,0),brow=(.4,.4) if a else (0,0),browh=.08,head=(0,.06*math.sin(t*3+i),0),k=k+i); 
        TOP(cam,24.4-1.6*ease(T/L('d2')),0,1.1,-.05+.08*T/L('d2'),1.6)
    return f
def d3():
    cavern('#3a2a86',(1,.84,.78),((1,.3,.4),(.4,.45,1))); H_=Heart(); J=Jars(-1.7,.35,1.44); tb=[Tube('jp',.17,gloss('bloodj','#e8202e',.15,.25),None,n=4) for _ in range(3)]; cam=camera(46,5); D_=Drops(16,3,(.05,.10),gloss('bloodj','#e8202e',.15,.25))
    def f(t,k):
        T=t-SH['d3'][0]; t1=.55; t2=1.55; e=lambda a,d=.32: ease((T-a)/d); bt=max(math.exp(-((T-t1)/.13)**2),math.exp(-((T-t2)/.13)**2)); l=[max(0,e(t1)-.0),e(t2),0]; J.update([.98*x for x in l]); sad=ease((T-2.0)/.3); sh=1-.10*sad
        H_.pose((0,.15,4.05-.12*sad),0,0.,1.5*bt-.5*sad*.3,(0,.05*math.sin(T*2.4)*(1-sad)+.16*sad*math.sin(T*1.5),0),look=kf(T,(0,(-.5,-.6)),(1.1,(-.5,-.6)),(1.4,(0,-.7)),(1.9,(0,-.7)),(2.1,(.6,-.7))),eye=1.05+.1*sad,pup=.85,brow=-.6-.4*sad,browh=.08,mouth='open' if bt>.3 else ('wavy' if T<2. else 'sad'),mo=(.8,.8),lid=.30*sad); 
        for i,tp in enumerate(tb): on=(0<T-(t1,t2,9)[i]+.1<.45); tp.o.hide_render=not on; x=J.x[i]; tp.update([(x*.35,-.7,3.0),(x*.7,-1.4,2.9),(x,-1.7,2.4),(x,-1.7,.6)])
        dr=(T-2.35)/.55; q=max(0,min(1,dr)); dp=D_.d[0][0]
        for o,*_ in D_.d: o.hide_render=True
        dp.hide_render=not 0<dr<1; dp.location=(J.x[2],-1.7,3.0-2.4*q*q); dp.scale=(1.5,1.5,1.8); push(cam,T/L('d3'),1.5,.3,(0,0,2.8),14.0,(0,-1.3,3))
    return f
def d4():
    M=clay; rbox('fl',(26,20,.2),M('hfl8','#2f3f8f',scale=.5,bump=.6),None,(0,0,-.1)); rbox('w',(26,.4,20),M('gymw','#4a2f86',scale=.6,bump=.6),None,(0,4.6,8)); rbox('stp',(8,1.8,2.1),M('stp8','#ffb12e'),None,(0,2.2,1.05),bev=.12); G=[]; X=((-2.2,2.0,2.1),(0,2.0,2.1),(2.2,2.0,2.1),(-1.25,-1.2,0),(1.25,-1.2,0))
    for (x,y,z),gc,(hc,tc) in zip(X,GR,ST5): b=guy(gc,tc,True); b.root.scale=(.86,)*3; b.root.location=(x,y,z); G.append((b,(x,y,z))); bn=Tube('hbn',.10,M('white','#f7f3ea'),b.head,n=17); bn.update([(1.12*math.cos(i*math.pi/8),1.05*math.sin(i*math.pi/8)+.02,.50) for i in range(17)])
    world('#4a4ab0',.5); area((-4.5,-9,10),(0,0,2.8),3,1250,(1,.9,.76)); area((5.5,-6.5,4),(0,0,2.8),3,420,(.75,.8,1)); rim(p=600,z=7,y=3.6); cam=camera(46,8)
    def f(t,k):
        T=t-SH['d4'][0]
        for i,(b,p) in enumerate(G): ph=T*2.3+i*.23; w=walk(ph,.30,.42,1.0,.55); b.root.location=(p[0],p[1],p[2]); b.pose(mouth=('grin','wavy','grit','wavy','grin')[i],look=(0,0),brow=(.2,.2) if i%2==0 else (-.6,-.6),browh=.06,cheek=1.+.12*(i==2),head=(0,.05*math.sin(t*4+i),0),hair=0,k=k+i,**w)
        push(cam,T/L('d4'),1.2,-.5,(0,0,3.5),14.8,(0,0,3))
    return f
def d5():
    M=clay; rbox('fl',(26,20,.2),M('hfl8','#2f3f8f',scale=.5,bump=.6),None,(0,0,-.1)); rbox('w',(26,.4,20),M('gymw2','#23307a',scale=.6,bump=.6),None,(0,5.0,8)); S_=Seesaw(); b=guy(GR[0],'#e85a9a',True); b.root.parent=S_.e[1]; b.root.scale=(.62,)*3; bn=Tube('hbn',.10,M('white','#f7f3ea'),b.head,n=17); bn.update([(1.12*math.cos(i*math.pi/8),1.05*math.sin(i*math.pi/8)+.02,.50) for i in range(17)]); cam=camera(46,6); world('#3f4cb0',.5); area((-4.5,-9,10),(0,0,2.8),3,1250,(1,.9,.76)); area((5.5,-6.5,4),(0,0,2.8),3,420,(.75,.8,1)); rim(p=700,z=7,y=3.4); st=[ball('ys',.11,gloss('zap','#ffe04a',.4,1.8),None,seg=8,lmp=0) for _ in range(14)]
    def f(t,k):
        T=t-SH['d5'][0]; hit=2.95; h=T-hit; tl=kf(T,(0,-.30),(.5,-.30)); 
        if h<0: tl=-.30+.03*math.sin(T*3); z0=kf(T,(0,4.6),(2.3,2.7)); fall_=max(0,1-((T-(hit-.36))/.36)**2) if T>hit-.36 else 1.; z=z0*fall_; S_.update(tl,0,z+.06*math.sin(T*7)); S_.e[0].rotation_euler=(0,.12*math.sin(T*3.3)*fall_,0)
        else: tl=-.30+.68*back(h/.30); S_.e[0].rotation_euler=(0,0,0); S_.update(tl,max(0,4.0*h-4.2*h*h) if h<.95 else 0+.08*abs(math.sin(h*9))*math.exp(-h*2),0)
        u=ease((h+.02)/.12) if h>0 else 0; air=h>0 and h<1.0
        b.root.location=(0,-.1,1.32); b.pose(hip=(0,.1,1.0),lh=(-1.0-.35*u,-.5,1.35+1.7*u+.2*flap(k)*u),rh=(1.0+.35*u,-.5,1.35+1.7*u-.2*flap(k)*u),lf=(-1.05-.2*u,-1.0,.62+.25*flap(k)*u),rf=(1.05+.2*u,-1.0,.62-.25*flap(k)*u),mouth='smile' if h<-.45 else ('o' if h<.0 else 'scream'),cheek=1.,look=(-.75,.35) if h<-.5 else ((-.75,.9) if h<0 else (0,0)),eye=1.05+.15*u,pup=1-.4*u,brow=(.3,.3) if h<-.5 else (-1,-1),browh=.06+.14*u,hair=.8*u,head=(0,.05*math.sin(T*4),0),k=k)
        for i,o in enumerate(st): a=i*.449; q=h*1.9; o.hide_render=not 0<q<1; o.location=(-1.9+math.cos(a)*(1.2+1.6*q),-1.6,1.4+math.sin(a)*(.7+1.6*q)); o.scale=(1-q*.8,)*3
        j=.14*math.exp(-max(0,h)*6)*(h>0); camset(cam,(j*math.sin(k*9)-.6+.6*T/L('d5'),-17.2+1.2*T/L('d5'),4.7+j*math.cos(k*7)),(0,0,4.3),(0,-.6,3))
    return f
def e2():
    R=Room(); b=Benny(); bare(b); M_=Mane(b); cam=camera(46,5.6); R.grow(1.); U=notes(36,2.15)
    def f(t,k):
        T=t-SH['e2'][0]; R.sky(8.96); R.dark(1.,650+450*ease((T-1.2)/1.2)); g=ease((T-1.9)/.5); R.key.data.energy=60+260*g; U(T,.95,.050); h=T>1.15; BED(b,head=(.02,(.16*math.sin(T*3.4) if h else .04*math.sin(T*2)),0),mouth=pick(T,(0,'small'),(1.15,'o'),(2.3,'grin')),lid=(.42,.42) if T<.95 else (0,0),look=(-.6,0) if T<.7 else (.85*math.sin((T-1.)*4.2),-.55) if T<2.6 else (0,0),eye=1.+.14*h,brow=(-.6,-.6) if not h else (.5,.5),browh=.04+.12*h,hair=.1,k=k); M_.update(1.,k); push(cam,T/L('e2'),1.5,0,(0,0,3.1),12.9,(0,.2,3.4),.6)
    return f
def e3():
    cavern('#1f2a66',(1,.86,.7),((.35,.55,1),(1,.55,.3))); B_=Bone(); s_=Sea(17,15,-9,70,gloss('pee','#ffd52e',.08)); cam=camera(46,5); C.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.22
    def f(t,k):
        T=t-SH['e3'][0]; q=ease((T-1.15)/1.5); s_.update(-.75+.4*q,t,.12); sh=.05*flap(k)*q
        B_.pose((sh,0,3.45),.16+.84*q,t,min(1,max(0,(T-1.3)/.6)),(0,.52+.05*math.sin(T*2)+.03*flap(k)*q,0),.80,hands=((-1.75+.35*q,-1.15,-.1+.35*q+.1*math.sin(t*9)*q),(1.75-.35*q,-1.15,-.1+.2*q-.1*math.sin(t*9)*q)),floor=-.3,look=kf(T,(0,(.4,.1)),(.9,(-.4,.1)),(1.3,(0,-.8)),(2.3,(0,-.8)),(2.5,(0,0))),lid=.45 if T<1.1 else 0,eye=1.+.2*q,pup=1-.3*q,brow=-.2-.8*q,browh=.05+.08*q,mouth='small' if 0 else ('full' if T<1.1 else 'open'),mo=(.9,.6+.5*q))
        push(cam,T/L('e3'),1.7,.5,(0,0,3.3),13.4,(0,-1.2,3.4))
    return f
def e4():
    clay('por','#6fb6e6',rough=.2,bump=.15,var=.04); clay('t1','#cfd8ee'); bathroom(); inst(IB().torus(.90,.22,'#ff6fa3',k=44).done('seat8'),(0,.6,1.66),(0,0,0),1.).scale=(1.05,1.25,.55); Y=gloss('pee','#ffd52e',.08); [setattr(o.data,'energy',o.data.energy*.30) for o in C.scene.objects if o.type=='LIGHT']; rim((.35,.6,1),(1,.5,.8),260,6,2); w=ball('wt',(.74,.92,.05),Y,None,(0,.60,1.63),seg=50,lmp=0); g,A=skeleton(.56); r=random.Random(3); B_=clay('bone8','#f4e3c4',bump=.6); bt=[(ball('b1',.09,B_,None,seg=10),r.random()*6.28,r.uniform(.45,.85)) for _ in range(12)]; sw=[Tube('sw',.035,gloss('pee2','#fff0a0',.1,.4),None,n=12) for _ in range(3)]; C.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.16; area((-1.2,-2.4,7),(0,.6,1.6),.7,170,(1,.93,.82)); cam=camera(46,5)
    for o in C.scene.objects:
        if o.name.startswith('mat') or o.name.startswith('win') or o.name.startswith('pl'): pass
    def f(t,k):
        T=t-SH['e4'][0]; a=T*3.4+.4; R_=kf(T,(0,.30),(1.8,.24),(2.75,.03)); sk=kf(T,(0,.0),(1.9,.0),(2.75,-1.3)); s=kf(T,(0,1.),(1.9,1.),(2.75,.55)); g.location=(R_*math.cos(a),.6+R_*math.sin(a),2.02+.05*math.sin(T*6)+sk); g.rotation_euler=(-.55,.16*math.sin(T*5),.35*math.sin(T*2.)); g.scale=(.60*s,)*3; [setattr(x,'rotation_euler',(0,(-1)**i*(-.5-.5*math.sin(T*10+i)),0)) for i,x in enumerate(A)]
        for i,(o,p,q) in enumerate(bt): v=p+t*3.2; o.location=(q*.70*math.cos(v),.6+q*.88*math.sin(v),1.70+.03*math.sin(t*7+p))
        for j,tb in enumerate(sw): tb.update([((.08+.052*i)*math.cos(-i*.5+t*3.4+j*2.09),.6+(.10+.064*i)*math.sin(-i*.5+t*3.4+j*2.09),1.685) for i in range(12)])
        camset(cam,(0,-3.7+.35*T,7.5-.35*T),(0,.62,2.15),(0,.4,2.1))
    return f
def f1():
    R=Room(); b=Benny(); bare(b); N=Noodle(b,.10); M_=Mane(b); cam=camera(46,4.5); R.grow(1.)
    lg=area((-2.4,-7.5,3.2),(0,-4.4,.8),1.,130,(.75,.85,1)); R.sun.hide_render=True
    def f(t,k):
        T=t-SH['f1'][0]; R.sky(8.96); R.dark(1.,500); R.spot.location=(0,-6.4,9); aim(R.spot,(0,-4.3,1.)); u=ease(T/.45); tr=.035*flap(k)*(T>.45); up=ease((T-.62)/.6); hz=1.30+.18*up; root=(0,-4.15,0); lf=(-.55+tr,-.55,.17+1.1*(1-u)); rf=(.55-tr,-.55,.17+1.1*(1-ease((T-.12)/.45))); hip=(0,.25-.2*up,hz); b.root.location=root; b.pose(hip=hip,lean=.35*(1-up)+.05,lf=lf,rf=rf,lh=(-.85,-.35,1.2+.5*up),rh=(.85,-.35,1.2+.5*up),mouth='grit',brow=(-.8,-.8),look=(0,-.6),k=k); N.update(hip,lf,rf,t,.10+.14*up,1.3,12.,.2); M_.update(1.,k); camset(cam,(1.6-1.2*T/1.37,-13.4+.3*T,1.55+.55*up),(0,-4.2,2.1+.9*up),(0,-4.6,1.2))
    return f
def f2():
    cavern('#6a1638',(1,.80,.72),((1,.25,.3),(1,.45,.2))); H_=Heart(); g=empty('hsg',None,(0,-2.6,1.75)); g.scale=(.72,)*3; rbox('hb8',(3.6,.3,1.75),clay('dk','#23243a'),g,bev=.2,seg=5); n=num('150','#ff5a4a',1.35,g); n.location=(0,-.26,0); sr=[siren((sx*2.3,1.2,1.2)) for sx in(-1,1)]; cam=camera(46,5); W_=[ball('hs',(.10,.07,.16),gloss('sweat','#9fdcff',.08),None,seg=12) for _ in range(10)]; VS=[Tube('vl',.045,gloss('zap','#ffe04a',.4,1.8),None,n=3) for _ in range(8)]
    def f(t,k):
        T=t-SH['f2'][0]; v=int(60+90*ease((T-.1)/1.35)); n.data.body=str(v); hz_=v/60; T_=T*2.5; x=T_%1; b_=math.exp(-((x-.18)/.11)**2); H_.pose((.10*flap(k),.2,3.75+.12*b_),t*6,.35,1.25*b_,(0,.10*math.sin(t*15),0),look=(.5*math.sin(t*9),.1),eye=1.28,pup=.45,brow=-1,browh=.16,mouth='open',mo=(1.35,1.35+.3*b_)); g.scale=(.72+.06*b_,)*3; g.location.x=.05*flap(k); bl=.5+.5*math.sin(T*2*math.pi*1.5)
        for a,l in sr: l.data.energy=520*bl
        MATS['sirl'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.4+3*bl
        for i,o in enumerate(W_): q=(T*2.3+i/10)%1; sx=(-1)**i; o.location=(sx*(1.5+1.6*q),-1.3,5.0+.8*q-3*q*q+.3*math.sin(i))
        for i,o in enumerate(VS): a=.35+i*.785; r0=2.35+.35*b_; o.o.hide_render=b_<.25; o.update([(r0*math.cos(a),-1.0,3.9+1.05*r0*math.sin(a)),((r0+.35)*math.cos(a),-1.0,3.9+1.05*(r0+.35)*math.sin(a)),((r0+.65)*math.cos(a),-1.0,3.9+1.05*(r0+.65)*math.sin(a))])
        j=.05*b_; camset(cam,(j*math.sin(k*9),-14.0+1.6*T/L('f2'),3.4+j),(0,0,3.05),(0,-1.4,3.2))
    return f
def f3():
    R=Room(); b=Benny(); bare(b); N=Noodle(b); M_=Mane(b); D_=Dizzy(b.head); cam=camera(46,5); R.grow(1.); kl=area((-3,-11,5),(0,-4.9,2.6),2,420,(1,.86,.72))
    def f(t,k):
        T=t-SH['f3'][0]; R.sky(.93); u=T/L('f3'); wob(b,N,M_,T,t,k,.35+.65*ease(u/.6),.55*ease((u-.35)/.65)); D_.update(t,ease(u*3)); kl.data.energy=420*(1-.4*u); camset(cam,(.10*math.sin(t*3),-18.8+.9*u,4.0),(0,-4.9,3.25),(0,-5.2,2.6)); cam.rotation_euler.rotate_axis('Z',.09*ease(u*2)*math.sin(t*5.2))
    return f
def g1():
    dawn(); b=Benny(); cam=camera(46,6); cf=Confetti(40) if False else None; rim((1,.75,.4),(1,.5,.6),500,5,3); r=random.Random(6); fl=[(ball('fw',.11,clay(('fa','fb','fc')[i%3],('#ff7fb0','#fff6e0','#ffd23c')[i%3]),None,(r.choice((-1,1))*r.uniform(1.6,5),r.uniform(-14,8),.14),seg=10)) for i in range(60)]
    def f(t,k):
        T=t-SH['g1'][0]; ph=T*1.75; w=walk(ph,.62,.42,1.0,.62); y=4.0-1.9*T; b.root.location=(0,y,0); th=T>1.9
        if th: w['rh']=(1.55+.12*math.sin(T*9),-.45,2.95); w['rhr']=(0,0,0)
        b.pose(mouth='grin',look=(0,.05),brow=(.5,.5),browh=.10,head=(-.05,.06*math.sin(ph*6.28),0),hair=.08,lid=(0,0) if not 1.5<T<1.62 else (1,1),k=k,**w); camset(cam,(1.5-1.5*ease(T/L('g1')),y-12.6+.9*T/L('g1'),2.2),(0,y,2.75),(0,y,3))
    return f
def zq():
    R=Room(); b=Benny(); bare(b); cam=camera(46,5); R.grow(.0); N=Noodle(b); M_=Mane(b); D_=Dizzy(b.head); kl=area((-3,-11,5),(0,-4.9,2.6),2,420,(1,.86,.72)); t1=L('zq')-.50
    def f(t,k):
        T=t-SH['zq'][0]; bed=T<t1; kl.data.energy=0 if bed else 420; [t_.o.__setattr__('hide_render',bed) for t_ in N.t+N.cuff]; [t_.o.__setattr__('hide_render',not bed) for t_ in b.leg+b.shortl]; D_.update(t,0 if bed else 1.)
        if bed:
            ag=ease((T-2.45)/(t1-2.55)); R.sky(.885+5*ag); R.grow(ag); M_.update(ag,k); b.root.rotation_euler=(0,0,0); q=ease((T-.15)/.4); nod=.10*math.sin(T*1.7); BED(b,lh=(-.80,-1.0,1.55),rh=(.95+.15*q,-1.05,1.50+.75*q),rhr=(0,0,0),mouth='smile' if T<2.75 else 'wavy',look=(0,0),brow=(.75,-.1) if T<2.8 else (-.6,-.6),browh=.10,lid=(1,1) if 1.9<T<2.03 else ((.45*ag,)*2),head=(-.03,nod,.04),hair=.08,k=k); push(cam,T/L('zq'),1.8,.3,(0,0,3.25),12.6,(0,.2,3.4),.45)
        else:
            u=(T-t1)/.5; R.sky(.93); R.grow(1.); wob(b,N,M_,T,.35-.5*(1-u),k,1.,.15*u); camset(cam,(.10*math.sin((u-1)*2),-18.2-.35*(1-u),4.0),(0,-4.9,3.25),(0,-5.2,2.6)); cam.rotation_euler.rotate_axis('Z',.10*math.sin((.35-.5*(1-u))*5.2))
    return f
