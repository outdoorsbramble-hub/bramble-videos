"""Sets, characters and props from ep04 on.  from sets3 import *   (pulls in everything older)
moor() night hills  lane() sheep and hedges  forest() autumn  shoebox() inside a shoe  mountain()  finish() marathon street  stairs()  garden()
Flags(pos,s,lamp=False).update(T,t0,dt,k)  one flag per mile, popping in   walk(ph,...) -> pose dict for a walk cycle (root moves 4*amp per cycle, towards -y)
Duck() .pose(...) duck with a face, any size   Toes()   Blister()   Muscle()   Foot(sx) bare sole   Sheep()   stick(b)   torch(b)   puff(n).update(...)"""
from sets2 import *
# ---------- helpers
def walk(ph,amp=.5,lift=.32,hipz=1.0,arm=.5,droop=0.):
    o={}
    for i,n in enumerate('lr'):
        a=2*math.pi*(ph+.5*i); c,s=math.cos(a),math.sin(a); sx=(-1,1)[i]
        o[n+'f']=(sx*.3,amp*c-.05,.2+lift*max(0,s)); o[n+'fr']=(.55*max(0,c)**2*(s>-.6)-.35*max(0,-c)**3*(s>-.2),0,0); o[n+'h']=(sx*(1.02-.1*droop),-.35-arm*c*(1-.5*droop),1.45-.45*droop+.18*abs(c)*(1-droop))
    o['hip']=(.05*math.sin(2*math.pi*ph),0,hipz+.07*abs(math.sin(2*math.pi*ph))); o['twist']=.05*math.sin(2*math.pi*ph); return o
def terrain(fn,x0,x1,y0,y1,mat,n=70,seed=1,amt=.12):
    xs=np.linspace(x0,x1,n); ys=np.linspace(y0,y1,n); v=[]
    for y in ys:
        for x in xs: q=noise.noise(Vector((x*.45+seed,y*.45,seed))); v.append((x,y,fn(x,y)+amt*q))
    return mesh('terr',v,[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(n-1) for j in range(n-1)],mat)
def ribbon(pts,w,fn,mat,up=.07):
    "path strip through (x,y) points lying on fn(x,y)"
    P=[Vector((*p,0)) for p in pts]; Q=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for j in range(10): t=j/10; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q.append(P[-1]); v=[];f=[]; m=6
    for i,q in enumerate(Q):
        d=(Q[min(len(Q)-1,i+1)]-Q[max(0,i-1)]); nrm=Vector((-d.y,d.x,0)).normalized(); ww=w*(1+.12*math.sin(i*.9))
        for j in range(m+1): s=j/m*2-1; p=q+nrm*s*ww/2; v.append((p.x,p.y,fn(p.x,p.y)+up*(1-s**4)-.05*(s*s>.95)))
    for i in range(len(Q)-1):
        for j in range(m): a=i*(m+1)+j; f.append((a,a+1,a+m+2,a+m+1))
    return mesh('rib',v,f,mat)
def flag_mesh(v,col='#e8352c',lamp=False):
    nm=f'flg{v}{col}{int(lamp)}'
    if nm in D.meshes: return D.meshes[nm]
    b=IB().lathe([(0,0),(.06,0),(.055,2.0),(0,2.02)],'#fff6e0',k=10).se((0,0,.04),(.2,.2,.1),'#b98a5a',k=10); vv=[];f=[];n=8
    for i in range(n+1):
        u=i/n; h=.4*(1-u)+.035; y=.13*math.sin(u*5.2+v*2.1)*u**.7; x=.05+1.02*u
        for z,dy in((h,-.04),(h,.04),(-h,.04),(-h,-.04)): vv.append(Vector((x,y+dy,1.58+z)))
    for i in range(n):
        for j in range(4): f.append((i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4))
    f+=[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)]; b.add(vv,f,col); nf=len(b.f); b.se((0,0,2.1),(.17,.17,.17) if lamp else (.1,.1,.1),'#ffd23c',k=14); me=b.done(nm)
    if lamp:
        me.materials.append(gloss('lampg','#ffc24a',.4,7)); me.polygons.foreach_set('material_index',[0]*nf+[1]*(len(me.polygons)-nf)); me.update()
    return me
class Flags:
    "one flag per mile. every 5th is yellow, so they are easy to count"
    def __init__(s,pos,sc=1.,lamp=False,flip=None,fifth=True):
        s.p=pos; s.sc=sc; s.lamp=lamp; s.col=['#ffd23c' if fifth and len(pos)>5 and i%5==4 else '#e8352c' for i in range(len(pos))]; s.o=[inst(flag_mesh(0,c,lamp),(0,0,-30),(0,0,0),1.) for c in s.col]; s.fl=flip or [1]*len(pos)
    def update(s,T,t0,dt,k=0):
        for i,o in enumerate(s.o):
            q=(T-t0-i*dt)/.28; v=back(q) if q>0 else 0; o.hide_render=q<=0; o.data=flag_mesh((k//2+i)%3,s.col[i],s.lamp); o.location=s.p[i]; o.scale=(s.sc*s.fl[i],s.sc,max(.01,v)*s.sc); o.rotation_euler=(0,.03*math.sin(i*4.1)+.05*math.sin(T*2.2+i),0)
class puff:
    "cloud of clay balls; starts as a ring, never in someone's lap"
    def __init__(s,n=14,col='#fff3e2',r=.4,seed=2): q=random.Random(seed); s.o=[(ball('puf',r*q.uniform(.6,1.2),clay('puf'+col,col),None,seg=16,lmp=.05),q.uniform(0,6.28),q.uniform(-.5,.9),q.uniform(.6,1.2)) for _ in range(n)]
    def update(s,q,c,R=2.,life=.6):
        for o,a,h,v in s.o: u=q/life; e=.45+.55*(1-(1-min(1,max(0,u)))**2); o.location=(c[0]+math.cos(a)*R*v*e,c[1]+math.sin(a)*R*v*e*.6,c[2]+h*R*e); o.hide_render=not 0<=u<1; o.scale=(max(.01,1.25*max(0,1-max(0,u))**.6),)*3
def stick(root):
    o=empty('stk',root); t=Tube('stk',.07,clay('wood3','#c67a3f'),o,n=3,radii=[1.3,1,.9]); t.update([(0,0,1.0),(.02,0,0),(0,0,-1.55)]); ball('stb',.15,clay('wood2','#a8622f'),o,(0,0,1.02),seg=16); return o
def torch(b):
    g=empty('tor',b.head); t=Tube('trb',.075,clay('dk','#23243a'),g,n=17); t.update([(1.0*math.cos(a),.95*math.sin(a)-.0,.60+.08*math.sin(a)) for a in [i*math.pi/8 for i in range(17)]]); rbox('trx',(.44,.24,.34),clay('dk','#23243a'),g,(0,-.93,.57),bev=.08); ball('trl',(.16,.09,.13),gloss('trl','#fff2b8',.3,9),g,(0,-1.06,.57),seg=20,lmp=0); return g
# ---------- characters
class Duck:
    "sc=1 is about 3.9 tall. pose(loc,rot,sc,sq,beak 0-1,look,lid,flap,head=(rx,ry,rz))"
    def __init__(s,parent=None):
        s.r=empty('dk',parent); Y=clay('dky','#ffcf2e',rough=.42); O=clay('dko','#ff7a1f',rough=.4)
        ball('db',(1.5,1.85,1.2),Y,s.r,(0,.35,1.25),seg=56,lmp=.012,shape=lambda p:Vector((p.x*(1-.12*max(0,p.y)),p.y,p.z*(1-.1*p.y)+.38*max(0,p.y-.35)**1.5))); ball('dt',(.42,.6,.34),Y,s.r,(0,2.15,2.05),seg=28).rotation_euler=(.75,0,0)
        s.w=[ball('dw',(.3,1.0,.62),clay('dkw','#f7b91c',rough=.42),s.r,(sx*1.42,.45,1.45),seg=30,shape=lambda p:Vector((p.x,p.y,p.z-.25*max(0,p.y)))) for sx in(-1,1)]
        s.h=empty('dh',s.r,(0,-.75,2.35)); ball('dhm',(1.02,1.0,.98),Y,s.h,(0,0,.62),seg=52,lmp=.01); s.f=Face(s.h,(0,-.74,.62),.62,Y,gap=.62,browc='#d98a10')
        ball('dbu',(.52,.62,.16),O,s.h,(0,-1.18,.42),seg=36,shape=lambda p:Vector((p.x*(1+.12*min(0,p.y)),p.y,p.z+.35*max(0,-p.y-.3)))); s.lo=empty('dbl',s.h,(0,-.72,.3)); ball('dbl',(.44,.5,.11),clay('dko2','#e8620f'),s.lo,(0,-.42,0),seg=30)
        for i in range(3): t=Tube('dq',.1,Y,s.h,n=3,radii=[1.2,1,.4]); a=(i-1)*.5; t.update([(0,.05,1.5),(.16*a,.1,1.8),(.6*a,.02,1.98)])
        s.ft=[ball('dft',(.42,.55,.12),O,s.r,seg=20) for _ in(0,1)]; s.pose()
    def pose(s,loc=(0,0,0),rot=(0,0,0),sc=1.,sq=1.,beak=0.,look=(0,0),lid=.12,flap=0.,head=(0,0,0),hz=0.,eye=1.,pup=1.,brow=0,browh=0,step=0.):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.h.rotation_euler=head; s.h.location=(0,-.75,2.35+hz); s.lo.rotation_euler=(.6*beak+.06,0,0)
        for i,w in enumerate(s.w): w.rotation_euler=(0,(-1,1)[i]*-.9*flap,0); w.location.z=1.45+.35*flap
        for i,o in enumerate(s.ft): u=math.sin(step*6.283+i*math.pi); o.location=((-1,1)[i]*.62,-.55-.3*math.cos(step*6.283+i*math.pi),.1+.25*max(0,u))
        s.f.pose(look=look,lid=lid,mouth='none',eye=eye,pup=pup,brow=brow,browh=browh)
class Sheep:
    def __init__(s,loc,rz=0,sc=1.,seed=1):
        s.r=empty('shp',None,loc); s.r.rotation_euler=(0,0,rz); s.r.scale=(sc,)*3; s.sc=sc; r=random.Random(seed); Wl=clay('wool','#fbf3e4',bump=1.); K=clay('shk','#3a3346')
        for i in range(26): a=i*2.4; z=1-2*(i+.5)/26; q=math.sqrt(1-z*z); ball('wl',r.uniform(.36,.48),Wl,s.r,(.62*q*math.cos(a),.95*q*math.sin(a)+.1,1.35+.52*z),seg=16,lmp=.1)
        ball('wlc',(.75,1.05,.62),Wl,s.r,(0,.1,1.35),seg=20)
        for x in(-.36,.36):
            for y in(-.5,.7): t=Tube('sl',.12,K,s.r,n=2); t.update([(x,y,1.0),(x,y,.08)])
        s.h=empty('sh',s.r,(0,-1.0,1.75)); ball('shd',(.4,.52,.46),K,s.h,(0,-.18,0),seg=28); s.f=Face(s.h,(0,-.5,.02),.42,K,gap=.42,browc='#fbf3e4')
        for i in range(5): ball('wt',.24,Wl,s.h,(.24*math.cos(i*1.257),.05+.12*math.sin(i*1.257),.44),seg=12,lmp=.1)
        s.e=[ball('se',(.26,.12,.1),K,s.h,(sx*.52,.02,.16),seg=14) for sx in(-1,1)]; s.j=ball('sj',(.2,.12,.09),clay('shm','#6a5f78'),s.h,(0,-.62,-.24),seg=16)
    def pose(s,head=(0,0,0),look=(0,0),chew=0.,**f): s.h.rotation_euler=head; s.f.pose(look=look,mouth='none',**f); s.j.location=(.1*math.sin(chew),-.62,-.24-.05*abs(math.cos(chew)))
class Blister:
    "shiny pink bubble with a face and one waving hand. origin at its base"
    def __init__(s,parent=None):
        s.r=empty('bls',parent); s.m=gloss('blsm','#ff9fb4',.1); ball('bl',(1,.95,1),s.m,s.r,(0,0,.8),seg=48,lmp=.008); s.f=Face(s.r,(0,-.80,.95),.72,clay('blsl','#f27f9b'),gap=.46,browc='#b8385a'); s.arm=Tube('ba',.1,clay('blsl','#f27f9b'),s.r,n=3); s.hd=ball('bh',.21,clay('glove','#f7f3ea'),s.r,seg=18)
    def pose(s,loc=(0,0,0),sc=1.,sq=1.,rot=(0,0,0),wave=0.,up=1.,**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(max(.001,sc)/math.sqrt(sq),max(.001,sc)/math.sqrt(sq),max(.001,sc)*sq); show(s.r,sc>.03); s.f.pose(**f)
        if sc<=.03: show(s.r,False)
        h=(1.12+.2*math.sin(wave),-.4,.75+1.4*up); s.arm.update([(.85,-.2,.9),(1.35,-.35,1.1+.3*up),h]); s.hd.location=h
class Toes:
    "five toes with faces, big toe on the left; .pose(i,...) each"
    W_=(1.2,.86,.82,.78,.74); H_=(2.75,2.5,2.3,2.1,1.85)
    def __init__(s):
        s.t=[]; x=-2.55; S=clay('skin','#f0a578',sss=0,var=.05); s.x=[]
        for i,(w,h) in enumerate(zip(s.W_,s.H_)):
            cx=x+w*.5+.0; x+=w+.1; g=empty('toe',None,(cx,0,0)); s.x.append(cx); hh=h
            ball('tm',(w*.52,.6,hh*.58),S,g,(0,0,hh*.45),seg=40,shape=lambda p:Vector((p.x*((1-abs(p.z)**3.2)/max(.001,1-p.z*p.z))**.5,p.y*((1-abs(p.z)**3.2)/max(.001,1-p.z*p.z))**.5,p.z)) if abs(p.z)<.999 else p); ball('nl',(w*.36,.16,w*.34),gloss('nail','#ffd9cc',.25),g,(0,-.42,hh*.86),seg=22,lmp=.01).rotation_euler=(-.55,0,0)
            s.t.append((g,Face(g,(0,-.62,hh*.42),w*.56,S,gap=.46)))
        ball('foot',(3.3,2.2,1.3),S,None,(-.1,1.5,-.5),seg=48)
    def pose(s,i,dx=0,dz=0,ry=0,sq=1.,**f): g,F=s.t[i]; g.location=(s.x[i]+dx,0,dz); g.rotation_euler=(0,ry,0); g.scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq); F.pose(**f)
class Foot:
    "bare sole facing the camera, toes up; origin at the heel"
    def __init__(s,sx,parent=None):
        s.r=empty('ft',parent); S=clay('skin','#f0a578',sss=0,var=.05); P=clay('pad','#f58f86'); ball('fs',(.4,.2,.62),S,s.r,(0,0,.5),seg=40,shape=lambda p:Vector((p.x*(1+.28*p.z)-sx*.12*(p.z>-.5)*(1-p.z*p.z),p.y,p.z)))
        ball('fp',(.36,.08,.2),P,s.r,(0,-.15,.84),seg=24); ball('fp',(.24,.08,.2),P,s.r,(0,-.14,.15),seg=20); s.t=[]
        for i,(w,z) in enumerate(((.19,1.22),(.125,1.27),(.115,1.23),(.105,1.16),(.095,1.07))): x=-sx*(.33-.0)+sx*(0,.27,.47,.64,.79)[i]*.95; e=empty('te',s.r,(x,0,z-.12)); ball('tb',(w,w*.95,w*1.25),S,e,(0,-.02,.12),seg=20); ball('tp',(w*.7,.06,w*.75),P,e,(0,-w*.85,.15),seg=16); s.t.append(e)
    def pose(s,loc,sc,wig=0.,rot=(0,0,0)):
        s.r.location=loc; s.r.scale=(sc,)*3; s.r.rotation_euler=rot
        for i,e in enumerate(s.t): e.rotation_euler=(.35*math.sin(wig*7+i*.9),.12*math.sin(wig*5+i),0)
class Muscle:
    "leg muscle with a face and sweatband. tears=[0..1]*4, plaster=[0..1]*4"
    def __init__(s):
        s.r=empty('mus'); M=clay('mus','#d8484f',rough=.4); M2=clay('mus2','#e8696a',rough=.4); s.M2=M2; s.b=[]
        ball('mc',(1.45,1.1,2.1),M,s.r,(0,.25,3.1),seg=48)
        for z in(.2,6.1): ball('ten',(.5,.45,1.2),clay('rib','#fbe3cf'),s.r,(0,.3,z),seg=28)
        for i in range(9):
            a=-math.pi+.12+i*(math.pi-.24)/8; t=Tube('mf',.27,(M,M2)[i%2],s.r,n=5,radii=[.55,1,1.15,1,.55]); q=[(math.cos(a)*R,math.sin(a)*R*.8+.2,z) for R,z in((.4,.9),(1.4,1.9),(1.75,3.1),(1.4,4.3),(.4,5.3))]; t.update(q)
        s.f=Face(s.r,(0,-1.36,3.05),.95,M,gap=.5); band=Tube('bnd',.2,clay('bnd','#3fb7f0'),s.r,n=17); band.update([(1.72*math.cos(i*math.pi/8),1.42*math.sin(i*math.pi/8)+.2,4.12) for i in range(17)]); band.o.scale=(1,1,1)
        s.fr=[]; s.pl=[]; s.at=((-1.25,-.95,3.9),(1.3,-.9,2.4),(-1.15,-1.0,1.85),(1.22,-.92,3.75))
        for j,p in enumerate(s.at):
            fr=[Tube('fr',.085,M2,s.r,n=3,radii=[1.3,1,.6]) for _ in range(6)]; s.fr.append(fr); e=ball('gap',(.24,.12,.13),clay('mouthin','#5a1018',var=0,bump=.1),s.r,(p[0],p[1]-.1,p[2]),seg=16); g=empty('pl',s.r,(p[0],p[1]-.3,p[2])); rbox('pl1',(.95,.1,.36),clay('plas','#f3c79a'),g,bev=.05,sub=2); rbox('pl2',(.32,.08,.3),clay('white','#f7f3ea'),g,(0,-.05,0),bev=.04,sub=1); g.rotation_euler=(0,(.5,-.4,-.6,.55)[j],(-.6,.6,-.5,.6)[j]); s.pl.append((g,e))
        s.arm=[Tube('ma',.15,M,s.r,n=3) for _ in(0,1)]; s.hand=[ball('mh',.27,clay('glove','#f7f3ea'),s.r,seg=20) for _ in(0,1)]
    def pose(s,loc=(0,0,0),rot=(0,0,0),sq=1.,tears=(0,)*4,plaster=(0,)*4,hands=((-2.0,-.9,2.2),(2.0,-.9,2.2)),t=0,**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq); s.f.pose(**f)
        for i,q in enumerate((-1,1)): sh=Vector((q*1.4,-.3,3.3)); h=Vector(hands[i]); s.arm[i].update([sh,(sh+h)/2+Vector((q*.45,-.1,-.3)),h]); s.hand[i].location=h
        for j,p in enumerate(s.at):
            u=tears[j]; g,e=s.pl[j]; e.hide_render=u<.05; e.scale=(max(.01,u),)*3; sx=1 if p[0]>0 else -1; show(g,plaster[j]>.02); g.scale=(max(.01,plaster[j]),)*3
            for n,fr in enumerate(s.fr[j]): d=1 if n%2 else -1; c=(n//2-1)*.14; w=.06*math.sin(t*4+n); fr.o.hide_render=u<.05; fr.update([(p[0]+c,p[1]-.08,p[2]+d*.13),(p[0]+c+sx*.12*u,p[1]-.22*u-.08,p[2]+d*(.13+.12*u)),(p[0]+c+sx*(.34+w)*u,p[1]-.36*u-.08,p[2]+d*(.13+.3*u))])
# ---------- sets
def moor(hill=None):
    "night moor. fn(x,y) = ground height: flat to y=3, then a hillside. Returns (fn, moon)"
    M=clay; fn=hill or (lambda x,y:.5*max(0,y-3.2)*(1-math.exp(-max(0,y-3.2)*.35))+.14*noise.noise(Vector((x*.4+1,y*.4,1))))
    terrain(fn,-16,16,-12,23,M('moorg','#3f8f6a',scale=.5,bump=.9),n=110,amt=0); rbox('sky',(90,.5,70),gloss('msk','#1f2f78',.95,.32),None,(0,46,18),lmp=0)
    for x,y,rx,rz,c in((-13,34,14,13,'#39509a'),(12,36,16,15,'#31468e'),(0,40,18,16,'#2a3b82')): ball('hill',(rx,3,rz),M('nh'+c,c,scale=.4,bump=.7),None,(x,y,-1),lmp=.03,seg=48)
    st=gloss('star','#fff3b0',.5,2.5); r=random.Random(3)
    for i in range(70): ball('st',r.uniform(.1,.24),st,None,(r.uniform(-19,19),44,r.uniform(14,42)),seg=8,lmp=0)
    mo=ball('moon',3.4,gloss('moon','#fff0c2',.6,1.7),None,(-8,42,27),lmp=.03,seg=48); H=M('heath','#b25fb8',bump=1.); H2=M('heath2','#7d63c9',bump=1.); r=random.Random(12)
    for i in range(46):
        x,y=r.uniform(-9,9),r.uniform(-3,14)
        if abs(x)<2.9+.12*max(0,y): continue
        for j in range(4): ball('he',r.uniform(.16,.34),(H,H2)[i%2],None,(x+r.uniform(-.35,.35),y+r.uniform(-.3,.3),fn(x,y)+.12),seg=12,lmp=.12)
    world('#5468d8',.62); area((-6,-9,11),(0,0,2.5),4,1500,(.72,.82,1)); area((6,-8,5),(0,0,2.5),4,620,(1,.74,.5)); area((3,9,10),(0,1,3),3,900,(.62,.72,1)); area((0,-6,14),(0,10,4),5,1500,(.7,.8,1)); return fn,mo
def bushes(ps,fn=lambda x,y:0,col='#2f7f7a'):
    "bushes with sleepy faces; returns [Face]. ps=(x,y,scale)"
    F=[]
    for x,y,s in ps:
        g=empty('bsh',None,(x,y,fn(x,y))); g.scale=(s,)*3; m=clay('bsh'+col,col,bump=1.)
        for dx,dy,z,r_ in((0,0,.8,.95),(-.75,.1,.55,.65),(.75,.1,.55,.65),(0,.2,1.5,.7),(-.4,.1,1.2,.6),(.45,.1,1.15,.6)): ball('bs',r_,m,g,(dx,dy,z),seg=24,lmp=.1)
        F.append(Face(g,(0,-.86,.95),.75,m,gap=.5)); 
    return F
def lane(gold=False):
    "country lane: hedges, stone wall, field, cottage. path along -y at x=0, 3 wide"
    M=clay; rbox('lawn',(50,40,.4),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,8,-.2),bev=.1); f0=lambda x,y:0
    ribbon([(.3,-13),(0,-6),(0,0),(.4,6),(-.6,12),(.6,19)],3.1,f0,M('path','#e0bd86',scale=.6,bump=.8),.06)
    for x,y,rx,rz,c in((-9,23,11,6.2,'#79c65a'),(8,25,12,7.2,'#5fb04e'),(0,29,14,8.0,'#8fd36b')): ball('hill',(rx,3,rz),M('h'+c,c,scale=.5,bump=.8),None,(x,y,-.5),lmp=.03,seg=48)
    r=random.Random(5); S=[M('st%d'%i,c,bump=.8) for i,c in enumerate(('#b9b2a6','#a39c94','#cdc6b8'))]
    for row in range(3):
        for i in range(15): x=-9.6+i*.56+(row%2)*.28; 
        for i in range(26):
            y=-3.2+i*.66+(row%2)*.33; ball('sw',(.3,.42,.24),S[(i*7+row)%3],None,(-3.35+.05*math.sin(i),y,.2+row*.38),seg=14,lmp=.12)
    for i in range(17): y=-3+i*1.0; ball('hdg',(.75,.8,.95),M('hedge','#2f8a4a',bump=1.),None,(3.7+.1*math.sin(i*2),y,.65+.08*(i%3)),seg=20,lmp=.12)
    for i in range(16):
        y=r.uniform(-3,9); x=r.choice((-2.4,2.6))+r.uniform(-.3,.3); c=i%3
        for a in range(5): ball('pt',(.12,.12,.06),M(('fa','fb','fc')[c],('#ff7fb0','#fff6e0','#ffd23c')[c]),None,(x+.14*math.cos(a*1.257),y+.14*math.sin(a*1.257),.32),seg=10)
        ball('ptc',.08,M('fcen','#f2a11f'),None,(x,y,.36),seg=8); t=Tube('stm',.03,M('stem','#3f9a4c'),None,n=2); t.update([(x,y,0),(x,y,.3)])
    X,Y=5.6,17; rbox('cot',(4.2,3,2.9),M('cotw','#fff1da'),None,(X,Y,1.45),bev=.12); q=rbox('cor',(3.4,3.5,3.4),M('thatch','#c9853f',bump=1.),None,(X,Y,2.9),rot=(0,math.pi/4,0)); rbox('cod',(.8,.15,1.5),M('door','#2f6fdb'),None,(X,Y-1.55,.75)); [rbox('cow',(.75,.15,.75),gloss('glow','#ffcf6b',.4,2.6),None,(X+a,Y-1.55,1.7),lmp=0) for a in(-1.3,1.3)]; rbox('coc',(.5,.5,1.3),M('brick','#c9523f'),None,(X+1,Y,5.1))
    tree(-6.6,13,1.5,'#3f9a4c'); tree(-4.6,18,1.1,'#58a83e')
    if gold:
        for i,(c,z,h) in enumerate((('#ffd98a',4,12),('#ffc26e',13,7),('#ff9f68',19,6),('#f97f78',25,7),('#d9689f',33,10),('#a85fb8',43,12))): rbox('bd',(70,.4,h),gloss('ln'+c,c,.9,.62),None,(0,46-.1*i,z),bev=.05,lmp=.3)
        world('#ff9f8a',.62); ball('sun',2.4,gloss('sunl','#ffc04a',.6,1.8),None,(-3.5,42,17),lmp=.03); clouds([(-6,16,1.6),(6,20,1.5)],y=40,col='#ffe0c8'); area((-6,-8,9),(0,0,2.6),3,1150,(1,.82,.58)); area((6,-7,5),(0,0,3),4,380,(.9,.76,1)); area((3,8,9),(0,0,4),3,600,(1,.75,.45))
    else: world('#4db6f7',.62); ball('sun',2.0,gloss('sunb','#ffd84a',.6,1.6),None,(-5.5,42,19.5),lmp=.03); clouds([(-6.5,13.5,1.7),(5.5,17,1.6),(-1,23,1.4)],y=40); area((-5,-8,9),(0,0,2.4),3,1100,(1,.88,.7)); area((6,-7,5),(0,0,2.5),5,280,(.85,.9,1)); area((2,6,8),(0,0,3),3,420,(1,.95,.85))
def forest():
    "autumn birch wood, golden light, path along -y"
    M=clay; fn=lambda x,y:.22*max(0,abs(x)-2.2)**1.2*(y>-4)+.09*max(0,y-3); terrain(fn,-12,12,-12,26,M('ff','#c97a35',scale=.5,bump=1.),amt=.2); ribbon([(-.2,-12),(0,-5),(0,0),(.3,6),(-.8,12),(.4,20)],3.0,fn,M('path2','#e6c08c',scale=.6,bump=.8),.08); r=random.Random(6)
    rbox('bk',(50,.5,40),gloss('ffb','#74c9f0',.9,.45),None,(0,30,12),lmp=0); W3=M('birch','#fbf1e2'); K=M('dk','#23243a'); L=[M('lf%d'%i,c,bump=1.) for i,c in enumerate(('#f08a24','#e8552c','#f7b52c','#d9731f'))]
    for i,(x,y) in enumerate(((-3.6,2.2),(3.9,3.4),(-5.2,5.4),(5.6,7),(-3.4,9.5),(3.3,11),(-6.8,11),(7,13),(-2.2,17),(2.4,18.5),(-5.5,18),(5.4,19))):
        z=fn(x,y); w=.34+.05*(i%3); t=Tube('bt',w,W3,None,n=4,radii=[1.3,1,.95,.85]); lean=.35*math.sin(i*2.1); t.update([(x,y,z-.2),(x+lean*.2,y,4),(x+lean*.6,y,9),(x+lean,y,15)])
        for j in range(8): q=z+.8+j*1.15+.3*math.sin(j*3+i); rbox('bm',(w*1.1,.14,.13),K,None,(x+lean*.06*j+.12*math.sin(j*5),y-w*.93,q),bev=.05,sub=1)
        for j in range(6): ball('lv',r.uniform(.9,1.5),L[(i+j)%4],None,(x+r.uniform(-1.6,1.6),y+r.uniform(-.5,.8),r.uniform(8.4,12.5)+.12*y),seg=20,lmp=.14)
    for i in range(95):
        x,y=r.uniform(-5,5),r.uniform(-4,12); o=ball('fl',(.15,.1,.03),L[i%4],None,(x,y,fn(x,y)+.09),seg=10,lmp=.1); o.rotation_euler=(r.uniform(-.5,.5),r.uniform(-.5,.5),r.uniform(0,6))
    for x,y,s in((-2.35,-.6,1.),(-2.75,-.1,.7),(2.7,1.6,.95)):
        g=empty('msh',None,(x,y,fn(x,y))); g.scale=(s,)*3; ball('ms',(.2,.2,.42),M('white','#f7f3ea'),g,(0,0,.35),seg=18); ball('mc',(.55,.55,.42),M('red','#d8352e'),g,(0,0,.68),seg=28,shape=lambda p:Vector((p.x,p.y,max(p.z,-.1)))); [ball('md',.09,M('white','#f7f3ea'),g,(.36*math.cos(a),.36*math.sin(a),.92),seg=10) for a in(-2.6,-1.6,-.6,.8)]; ball('md',.1,M('white','#f7f3ea'),g,(0,0,1.1),seg=10)
    fall_=[(ball('fv',(.17,.11,.035),L[i%4],None,seg=10,lmp=.1),r.uniform(-3,3),r.uniform(-2,5),r.random()) for i in range(12)]
    def leaves(t):
        for i,(o,x,y,u) in enumerate(fall_): q=(t*.16+u)%1; o.location=(x+.5*math.sin(q*9+i),y,8.5*(1-q)+.1); o.rotation_euler=(q*9+i,q*7,i)
    world('#ffdcae',.55); area((-5,-7,9),(0,0,2.5),3,1150,(1,.85,.6)); area((6,-7,5),(0,0,2.5),5,340,(.95,.8,.9)); area((3,9,8),(0,0,3),3,900,(1,.8,.45)); return fn,leaves
def shoebox():
    "inside a shoe, looking at the toes. Returns the wall that rubs (move its z). toes stand at z=0"
    M=clay; rbox('ins',(20,26,.6),M('insl','#f2c56b',scale=.6,bump=1.),None,(0,-8,-.6)); rbox('ibk',(18,.6,16),M('lin','#2c62b8',scale=.6,bump=1.1),None,(0,4.2,6),lmp=.2); T_=M('stit','#fff1cf')
    for i in range(9): t=Tube('arc',.26,M('lin2','#3d7bd8',bump=1.),None,n=5); z=2.6+i*1.15; t.update([(-6,3.8,z-2.2),(-3.4,3.5,z),(0,3.3,z+.75),(3.4,3.5,z),(6,3.8,z-2.2)])
    for i in range(16): rbox('sti',(.42,.1,.12),T_,None,(-5.2+i*.7,3.35,2.1+.25*math.cos((i-7.5)*.25)),bev=.04,sub=1)
    w=empty('wal',None,(2.95,-.2,1.6)); ball('wlm',(.55,1.3,2.6),M('lin3','#e0453a',bump=1.),w,(.35,0,.6),seg=36); [rbox('wls',(.16,.3,.14),T_,w,(-.17+.02*abs(i),-.35,.6+i*.42),bev=.05,sub=1) for i in range(-4,5)]
    world('#6fa0f0',.5); area((-3,-7,9),(0,0,2),3,1000,(1,.88,.7)); area((5,-6,4),(0,0,2),4,360,(.75,.85,1)); area((0,2.5,9),(0,0,2),3,420,(1,.9,.7)); return w
def mountain():
    "stony mountain pass, snowy peaks, pines. seat rock top at z=.95, ridge for flags at y=5.6 z=2.55"
    M=clay; G=M('mtg','#7fb069',scale=.5,bump=.9); fn=lambda x,y:2.5*ease((y-2.4)/3.0)+.1*max(0,y-6); terrain(fn,-14,14,-12,16,G,amt=.2); N=[M('rk%d'%i,c,bump=1.) for i,c in enumerate(('#8d8799','#a7a0b0','#75708a'))]
    def peak(x,y,h,w,c,snow=.42):
        n=26; v=[(0,0,h)]; f=[]; r=random.Random(int(x*7+h)); jag=[r.uniform(.78,1.2) for _ in range(n)]
        for i in range(1,9):
            u=i/8
            for j in range(n): a=2*math.pi*j/n; q=w*u*(1+(jag[j]-1)*min(1,u*2)); v.append((q*math.cos(a),q*.55*math.sin(a),h*(1-u)+.25*math.sin(j*2.4+i)))
        for j in range(n): f.append((0,1+j,1+(j+1)%n))
        for i in range(7):
            for j in range(n): a=1+i*n+j; b=1+i*n+(j+1)%n; f.append((a,a+n,b+n,b))
        A,B=srgb(c),srgb('#fdfcff'); cs=[B if p[2]>h*(1-snow)+.09*h*math.sin(math.atan2(p[1],p[0])*7) else A for p in v]; mesh('pk',lump(v,.18,.6,3),f,clay('bananamat','#f6c51d',attr='Col'),None,(x,y,0),cols=cs,smooth=False)
    peak(-7.5,33,17,11,'#6f7fb5'); peak(6.5,31,20,12,'#7f8fc6'); peak(0,38,25,14,'#8f9fd4',.5); peak(12.5,36,14,9,'#6f7fb5')
    for x,y,s in((-4.4,9,1.25),(-6,11,1.6),(4.7,9.5,1.35),(6.4,12,1.7),(-3.1,14,1.2),(2.9,15,1.2)):
        t=Tube('ptk',.2*s,M('trunk','#8a5630'),None,n=2); z=fn(x,y); t.update([(x,y,z),(x,y,z+1.2*s)])
        for i in range(3): ball('pc',(1.05*s*(1-.24*i),)*2+(1.0*s,),M('pine','#2f7f5c',bump=1.),None,(x,y,z+(1.35+.85*i)*s),seg=24,lmp=.05,shape=lambda p:Vector((p.x*(1-.5*(p.z+1)),p.y*(1-.5*(p.z+1)),max(p.z,-.55))))
    rbox('seat',(3.0,1.7,1.0),N[1],None,(0,.35,.45),bev=.35,seg=5,lmp=.12); r=random.Random(9)
    for i in range(26):
        x,y=r.uniform(-5,5),r.uniform(-3,4.5)
        if abs(x)<2.1 and y<2.5: continue
        ball('rk',(r.uniform(.15,.5),r.uniform(.15,.4),r.uniform(.12,.36)),N[i%3],None,(x,y,fn(x,y)+.06),seg=14,lmp=.12)
    area((-12,6,26),(1,35,13),9,22000,(1,.96,.9)); clouds([(-5,17.5,1.7),(6,24,1.9)],y=44); world('#5cb8f5',.62); area((-5,-8,9),(0,0,2.4),3,1150,(1,.88,.7)); area((6,-7,4),(0,0,2),4,360,(.85,.9,1)); area((2,7,9),(0,0,3),3,500,(1,.95,.85)); return fn
def peg(loc,c,sk,sc=1.):
    g=empty('peg',None,loc); g.scale=(sc,)*3; ball('pgb',(.5,.42,.85),clay('cr'+c,c),g,(0,0,.75),seg=22); ball('pgh',.46,clay('sk'+sk,sk),g,(0,0,1.85),seg=24); [ball('pge',(.06,.04,.08),clay('dark','#1a1216',rough=.3,var=0,bump=.1),g,(x,-.43,1.92),seg=8) for x in(-.16,.16)]; ball('pgm',(.13,.05,.1),clay('mouthin','#5a1018',var=0,bump=.1),g,(0,-.43,1.7),seg=12)
    ball('pgr',(.48,.46,.34),clay('ph'+c,{'#ffd23c':'#3a2417','#3fb7f0':'#e8a13a','#ff7fb0':'#5b2c17','#5ddb6a':'#23243a'}.get(c,'#7a3b1c')),g,(0,.06,2.12),seg=18); a=[Tube('pga',.12,clay('cr'+c,c),g,n=2) for _ in(0,1)]; [t.update([(s*.42,0,1.2),(s*.85,-.1,1.95)]) for s,t in zip((-1,1),a)]; return g
def finish():
    "marathon finish: road, arch, town, crowd. returns crowd pegs"
    M=clay; rbox('road',(6.4,60,.2),M('roadf','#7a7f9c',scale=.6),None,(0,14,-.1)); [rbox('pav',(14,60,.3),M('pav','#d9cfc0',scale=.6),None,(s*10.2,14,-.02),bev=.05) for s in(-1,1)]
    for i in range(12): rbox('dsh',(.22,1.3,.05),M('white','#f7f3ea'),None,(0,-5+i*2.6,.02),bev=.02,sub=1)
    for i in range(12):
        for j in range(2): rbox('chk',(.53,.5,.06),M(('white','dk')[(i+j)%2],('#f7f3ea','#23243a')[(i+j)%2]),None,(-2.95+i*.535,2.1+j*.5,.03),bev=.02,sub=1)
    for s in(-1,1): rbox('arp',(.7,.7,6.0),M('arc1','#2fa39a'),None,(s*3.15,2.4,2.3),bev=.2,seg=5)
    rbox('arb',(7.2,.8,1.45),M('arc2','#ffd23c'),None,(0,2.4,5.05),bev=.25,seg=5); n=num('FINISH','#d8352e',1.12); n.location=(0,1.92,5.05)
    cs=('#ff9d7a','#ffd27a','#8fd0c9','#f7a8c0','#b7a3e8','#9fd48a')
    for i in range(6):
        for s in(-1,1): 
            y=5+i*4.6; h=8.4+1.9*((i*3+(s>0))%3); c=cs[(i*2+(s>0))%6]; x=s*7.4; rbox('hs',(4.4,4.3,h),M('hs'+c,c),None,(x,y,h/2),bev=.12); rbox('hr',(4.7,4.5,.5),M('tile','#4b5270'),None,(x,y,h+.1),bev=.15)
            for z in(2.6,5.0,7.4):
                if z<h-.8: [rbox('hw',(.16,1.0,1.35),M('white','#f7f3ea'),None,(x-s*2.22,y+a,z)) and rbox('hg',(.12,.76,1.1),gloss('hglass','#7cc3ee',.15,.15),None,(x-s*2.3,y+a,z),lmp=0) for a in(-1,1)]
    cc=('#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a','#ff8a3a','#8a62e0'); P=[peg((s*(3.9+.55*(i%2)),1.2+i*1.25,.1),cc[(i+(s>0)*2)%6],('#f2b48c','#8a5432','#d99a6b')[(i+(s>0))%3],1.05) for i in range(7) for s in(-1,1)]
    cf=[(rbox('cf',(.16,.04,.16),M('cr'+c,c),None,bev=.015,sub=1),i) for i,c in enumerate(cc*6)]
    def conf(t,t0):
        for o,i in cf: q=t-t0-(i%5)*.05; r=random.Random(i); x=r.uniform(-3,3); o.location=(x+.3*math.sin(q*3+i),r.uniform(-2,2),6.5+1.2*r.random()-1.7*q); o.rotation_euler=(q*4+i,q*5,i); o.hide_render=q<0 or o.location.z<.1
    clouds([(-3,24,1.6),(3.5,29,1.5)],y=46); world('#59b9f7',.65); area((-4,-8,10),(0,0,2.4),3,1150,(1,.88,.7)); area((5,-7,5),(0,0,2.5),5,340,(.85,.9,1)); area((0,9,10),(0,2,2),4,800,(1,.95,.85)); area((0,-3,15),(-7,14,4),6,2600,(1,.92,.8)); area((0,-3,15),(7,14,4),6,2600,(1,.92,.8)); return P,conf
def inleg():
    "inside a leg: pink wall, big bone on the left, long muscle strands"
    M=clay; rbox('bk',(18,.6,22),M('flesh2','#f08a86',scale=.6,bump=.8),None,(0,4.6,6),lmp=.25)
    for i,x in enumerate((-4.9,-.9,.6,2.1,3.6,5.1)): t=Tube('str',.62,M(('strA','strB')[i%2],('#dc5f63','#e97b78')[i%2],bump=1.),None,n=4); t.update([(x,3.9,-6),(x+.4*math.sin(i*2),3.7,1),(x-.3*math.sin(i*3),3.7,7),(x,3.9,14)])
    B=M('rib','#fbe3cf'); t=Tube('fem',.62,B,None,n=4,radii=[1.3,1,1,1.3]); t.update([(-3.0,2.9,-1.2),(-2.8,2.7,1.8),(-2.8,2.7,5.2),(-3.0,2.9,8.6)]); [ball('kn',(.95,.8,.75),B,None,(-3.0+dx,2.8,z),seg=28) for dx in(-.5,.5) for z in(-1.6,9.0)]
    world('#ff9aa0',.5); area((-4,-6,9),(0,0,3.5),3,1000,(1,.86,.74)); area((5,-5,3),(0,0,3),4,480,(1,.7,.72)); area((0,2.2,9.5),(0,0,4),3,380,(1,.75,.6))
SD,SH_=1.05,.6
def stairs():
    "staircase coming down towards the camera. step i (1..9) top is z=i*SH_, front edge y=(i-1)*SD-1.0"
    M=clay; rbox('hf',(12,8,.2),M('hall','#c98a4b',bump=.8),None,(0,-4.5,-.1)); 
    for i in range(1,11): rbox('stp',(4.6,SD+.1,SH_*i),M('stw','#fff1da'),None,(0,(i-1)*SD-1.0+SD/2,SH_*i/2),bev=.06); rbox('crp',(2.9,SD+.12,.12),M('crpt','#d8475a',bump=1.),None,(0,(i-1)*SD-1.0+SD/2-.03,SH_*i+.02),bev=.05); rbox('crr',(2.9,.12,SH_),M('crpt','#d8475a',bump=1.),None,(0,(i-1)*SD-1.04,SH_*i-SH_/2),bev=.04)
    for s in(-1,1): rbox('wl',(.3,30,20),M('wst2','#7ccfc0'),None,(s*3.05,8,8)); [ball('dot',(.05,.2,.2),M('wdot','#f7f3ea'),None,(s*2.87,-1.6+1.5*i,2.2+1.25*j+.6*(i%2)),seg=12) for i in range(8) for j in range(7)]
    rbox('bkw',(8,.3,24),M('wst2','#7ccfc0'),None,(0,10.6,10)); rbox('wf',(3.0,.25,3.4),M('white','#f7f3ea'),None,(0,10.3,10.3)); rbox('wg',(2.5,.2,2.9),gloss('skym','#ffe9a8',.4,1.5),None,(0,10.2,10.3),lmp=0); rbox('wb',(.16,.3,3),M('white','#f7f3ea'),None,(0,10.1,10.3)); rbox('wb',(2.6,.3,.16),M('white','#f7f3ea'),None,(0,10.1,10.3))
    B=M('wood2','#a8622f'); k=SH_/SD
    for s in(-1,1):
        t=Tube('ban',.15,B,None,n=2); t.update([(s*2.15,-1.6,2.0),(s*2.15,9.4,2.0+11*k)]); ball('nwb',.3,B,None,(s*2.15,-1.6,2.25),seg=20); rbox('nw',(.32,.32,2.2),B,None,(s*2.15,-1.6,1.1),bev=.07)
        for i in range(10): u=Tube('spn',.07,M('white','#f7f3ea'),None,n=2); y=-.55+i*SD; u.update([(s*2.15,y,SH_*(i+1)-.1),(s*2.15,y,2.0+(y+1.6)*k)])
    for x,z,c in((-2.8,5.2,'#ffd23c'),(-2.8,8.0,'#ff7fb0')): rbox('pfr',(.12,1.1,1.1),B,None,(x,1.6+(z-5.2)*1.6,z),bev=.05); rbox('pin',(.08,.8,.8),M('pi'+c,c),None,(x+.06,1.6+(z-5.2)*1.6,z),bev=.03)
    world('#fff0d8',.55); area((-1.5,-9,9),(0,1,3),3,950,(1,.88,.7)); area((2,-8,4),(0,0,2),4,320,(.8,.88,1)); area((0,8.5,12),(0,3,2.5),2.5,620,(1,.9,.6))
def garden():
    "back garden: fence, washing line at z=5.0 y=3 (7 pegs), shed. returns nothing; line height fn in LINEZ(x)"
    M=clay; rbox('lawn',(40,24,.4),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,4,-.2),bev=.1)
    for i in range(20): x=-7.6+i*.8; rbox('fen',(.68,.16,3.0+.14*(i%2)),M('fen%d'%(i%3),('#e8a35c','#dd9550','#f0b06a')[i%3]),None,(x,6.2,1.5),bev=.08)
    [rbox('frl',(17,.14,.24),M('wood2','#a8622f'),None,(0,6.05,z)) for z in(.8,2.3)]
    for x in(-3.6,3.6): t=Tube('wp',.12,M('white','#f7f3ea'),None,n=2); t.update([(x,3.2,0),(x,3.2,5.85)]); rbox('wpx',(.9,.16,.16),M('white','#f7f3ea'),None,(x,3.2,5.75))
    t=Tube('wln',.035,M('dk','#23243a'),None,n=9); t.update([(x,3.2,LINEZ(x)) for x in np.linspace(-3.6,3.6,9)])
    tree(-6.2,10,1.7); tree(6.3,11,1.6,'#2f8a55'); r=random.Random(3)
    for i in range(24):
        x,y=r.uniform(-5,5),r.uniform(-3.6,5.4)
        if abs(x)<2.6 and y<2: continue
        for a in range(5): ball('pt',(.1,.1,.05),M(('fa','fb','fc')[i%3],('#ff7fb0','#fff6e0','#ffd23c')[i%3]),None,(x+.12*math.cos(a*1.257),y+.12*math.sin(a*1.257),.12),seg=10)
        ball('ptc',.07,M('fcen','#f2a11f'),None,(x,y,.15),seg=8)
    clouds([(-4,14,1.4),(4.5,17,1.5)],y=30); world('#59bdf7',.62); area((-5,-8,9),(0,0,2.4),3,1100,(1,.88,.7)); area((6,-7,5),(0,0,2.5),5,300,(.85,.9,1)); area((2,7,9),(0,0,3),3,450,(1,.95,.85))
def LINEZ(x): return 5.6-.3*(1-(x/3.6)**2)
def sock(c,c2='#f7f3ea'):
    nm='sock'+c
    if nm in D.meshes: return D.meshes[nm]
    b=IB().se((0,0,-.45),(.2,.12,.48),c,.7).se((.17,0,-.88),(.36,.12,.19),c,.8).se((0,0,-.06),(.23,.14,.12),c2,.5).se((.42,0,-.88),(.15,.13,.17),c2,.8); [b.se((0,0,-.3-.2*i),(.215,.13,.045),c2,.5) for i in range(2)]; return b.done(nm)
def signpost(lines,loc=(0,0,0),rz=0,w=2.6):
    "wooden sign; lines=[(text,colour,size)]"
    g=empty('sgp',None,loc); g.rotation_euler=(0,0,rz); W_=clay('wood2','#a8622f'); rbox('sp',(.26,.26,3.4),W_,g,(0,.1,1.7),bev=.08); h=.35+.68*len(lines); rbox('sb',(w,.22,h),clay('sgw','#fff3d6'),g,(0,-.05,3.0),bev=.1,seg=4); rbox('sbe',(w+.2,.16,h+.2),W_,g,(0,.0,3.0),bev=.1,seg=4)
    for i,(t,c,s) in enumerate(lines): n=num(t,c,s,g); n.location=(0,-.2,3.0+(len(lines)/2-.5-i)*.68)
    return g
