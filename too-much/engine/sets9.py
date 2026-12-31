"""Gum, from ep09 (chewing gum).  from sets9 import *   (pulls in everything older)
candy(wall,floor) bright candy studio with stripes; Machine(loc) gumball machine (.update(t,crank)); Tray(loc) 5x3 board that balls roll onto (.update(T,n,t0,dt)); gumball(i,r)
Gum() one pink piece with a face, arms and legs, shades/suitcase; Lump() the same thing grown into a monster made of gumballs; Porthole(b) window in Benny's tummy with a Lump behind it; Bubble(head)
Insides: JawJoint() skull from the side, jaw going up and down on a worn-out joint with a face; Sweet() crystal of sweetener with a face
Places: lift() a full lift, exitway() end of the gut with an EXIT door, interro() dark room with one lamp; coat(b) turns guy() into a doctor; heads() wall of 30 faces; week() 7 x 7 board"""
from sets8 import *
GC=('#ff5fa2','#ffd23c','#3fc8e8','#7bdc5a','#ff8a3a','#a06af0','#ff4a4a')
def gm(i): return gloss('gbm%d'%(i%7),GC[i%7],.2)
def gumball(i,r=.30,parent=None,loc=(0,0,0),seg=22): return ball('gbl',r,gm(i),parent,loc,seg=seg,lmp=.012)
def glassm(a=.13):
    if 'glas9' in MATS: return MATS['glas9']
    G_=D.materials.new('glas9'); G_.use_nodes=True; p=G_.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.8,.95,1,1); p.inputs['Roughness'].default_value=.04; p.inputs['Alpha'].default_value=a; MATS['glas9']=G_; return G_
def candy(wall='#2fb39c',stripe='#52cbb5',floor_='#ff5f9e',lights=True,k=.80):
    M=clay; rbox('fl',(34,26,.3),M('cfl'+floor_,floor_,scale=.5,bump=.5),None,(0,0,-.15)); rbox('w',(34,.4,26),M('cw'+wall,wall,scale=.6,bump=.5),None,(0,5.2,10))
    for i in range(-5,6): rbox('cs',(.95,.16,26),M('cs'+stripe,stripe,scale=.6,bump=.5),None,(i*1.9,4.95,10),bev=.06,sub=1)
    rbox('sk',(34,.3,.8),M('white','#f7f3ea'),None,(0,4.85,.4),bev=.1)
    if lights: world('#ffe3ef',.42*k); area((-4.4,-8,9),(0,0,2.8),2.6,1000*k,(1,.9,.78)); area((5.5,-6.5,4.5),(0,0,2.8),4,300*k,(.8,.86,1)); rim((.35,.95,1),(1,.35,.75),620*k,6,3)
class Machine:
    "gumball machine, about 2.6 wide and 4.6 tall; chute mouth at loc+(0,-1.25,.62)"
    def __init__(s,loc=(0,0,1.9),n=46):
        s.g=empty('mac',None,loc); R_=clay('macr','#e8323c',rough=.3); Y=clay('sun','#ffd23c'); s.b=rbox('mb',(2.1,1.9,1.75),R_,s.g,(0,0,.9),bev=.22,seg=6); rbox('mf',(2.4,2.2,.28),R_,s.g,(0,0,.14),bev=.12); inst(IB().lathe([(0,0),(1.0,0),(1.12,.12),(1.0,.26),(0,.26)],'#ffd23c',k=40).done('mcol'),(0,0,1.72),(0,0,0),1.).parent=s.g
        o=ball('mgl',1.42,glassm(),s.g,(0,0,3.12),seg=52,lmp=0); ball('msh',(.16,.06,.40),gloss('shine','#ffffff',.1,1.5),s.g,(-.78,-1.12,3.62),seg=14,lmp=0).rotation_euler=(0,.5,0)
        inst(IB().lathe([(0,0),(.72,0),(.80,.12),(.62,.36),(.20,.46),(.20,.60),(0,.64)],'#e8323c',k=36).done('mcap'),(0,0,4.40),(0,0,0),1.).parent=s.g
        rbox('mpl',(1.25,.16,.95),clay('metal','#cfd6de',rough=.25),s.g,(0,-.98,1.16),bev=.1); s.k=empty('mk',s.g,(0,-1.12,1.18)); rbox('mk1',(.86,.18,.24),Y,s.k,bev=.09); ball('mk2',(.2,.16,.2),Y,s.k,seg=16)
        ball('mch',(.44,.22,.36),clay('dk','#23243a'),s.g,(0,-.98,.50),seg=24); s.i=empty('min',s.g,(0,0,3.12)); r=random.Random(7); q=0; s.q=[]
        while len(s.q)<n and q<4000:
            q+=1; v=Vector((r.uniform(-1.2,1.2),r.uniform(-1.2,1.2),r.uniform(-1.2,.55)))
            if v.length>1.10 or any((v-w).length<.42 for w in s.q): continue
            s.q.append(v); gumball(q,.25,s.i,v,14)
        s.loc=Vector(loc)
    def update(s,t,crank=0.,shake=0.,k=0): s.k.rotation_euler=(0,crank*math.pi*2,0); s.i.rotation_euler=(.10*math.sin(t*19)*shake,.12*math.sin(t*23)*shake,.5*crank); s.g.rotation_euler=(0,.035*shake*math.sin(t*37),0); s.g.location=s.loc+Vector((.04*shake*math.sin(t*41),0,.05*shake*abs(math.sin(t*29))))
class Tray:
    "white 5x3 board, tilted to the camera, balls roll down onto it one by one from src"
    def __init__(s,loc=(0,-2.5,1.35),tilt=.95,src=(0,-1.3,2.6),dx=.70,r=.31,nx=5,nz=3):
        s.g=empty('try',None,loc); s.g.rotation_euler=(tilt-math.pi/2,0,0); rbox('tb',(nx*dx+.5,.22,nz*dx+.45),clay('cream','#fff6e4'),s.g,(0,.18,0),bev=.14,seg=5); s.src=Vector(src); s.M=Matrix.LocRotScale(Vector(loc),Euler((tilt-math.pi/2,0,0)),Vector((1,1,1))); s.p=[]
        for j in range(nz):
            for i in range(nx): x,z=(i-(nx-1)/2)*dx,((nz-1)/2-j)*dx; ball('dim',(r*.9,.05,r*.9),clay('dimp','#f3c6d6'),s.g,(x,.06,z),seg=18,lmp=0); s.p.append(s.M@Vector((x,-r*.72,z)))
        s.b=[gumball(i,r) for i in range(nx*nz)]
    def update(s,T,n,t0,dt,fly=.30):
        for i,o in enumerate(s.b):
            u=(T-t0-i*dt)/fly; o.hide_render=u<=0 or i>=n; q=min(1,max(0,u)); e=q*q*(3-2*q); o.location=s.src.lerp(s.p[i],e)+Vector((0,-.35*math.sin(math.pi*q),.55*math.sin(math.pi*q)+(.14*abs(math.sin((u-1)*7))*math.exp(-(u-1)*3) if u>1 else 0))); o.rotation_euler=(u*5,0,u*2)
def blobshape(p): return p*(1+.07*math.sin(3*math.atan2(p.z,p.x)+.6)+.05*math.sin(5*math.atan2(p.y,p.x)))
class Gum:
    "one chewed piece: pink wad with a face"
    def __init__(s,legs=True):
        s.g=empty('gum'); s.M=clay('gumm','#ff6fae',rough=.28,bump=.35); s.b=ball('gw',(1,.88,.90),s.M,s.g,seg=52,lmp=.03,shape=blobshape); s.f=Face(s.g,(0,-.80,.08),.80,s.M,browc='#a01f5c'); s.a=[Tube('gua',.11,s.M,s.g,n=3) for _ in(0,1)]; s.h=[ball('guh',.21,clay('glove','#f7f3ea'),s.g,seg=18) for _ in(0,1)]; s.l=[Tube('gul',.12,s.M,s.g,n=2) for _ in(0,1)]; s.s=[ball('gus',(.24,.36,.17),clay('gshoe','#7a3fd0'),s.g,seg=18) for _ in(0,1)]; s.legs=legs
        s.gl=empty('ggl',s.g,(0,-1.16,.30)); K=gloss('shade','#14121c',.06); [ball('ln',(.37,.09,.28),K,s.gl,(x,0,0),seg=26,lmp=0) for x in(-.40,.40)]; rbox('br',(.3,.08,.09),K,s.gl,(0,-.02,.08),bev=.03)
        s.cs=empty('cas',s.g); rbox('c1',(1.0,.38,.74),clay('wood','#b9773f'),s.cs,(0,0,-.42),bev=.10); [rbox('c2',(.10,.42,.78),clay('sun','#ffd23c'),s.cs,(x,0,-.42),bev=.03,sub=1) for x in(-.28,.28)]; Tube('c3',.05,clay('dk','#23243a'),s.cs,n=4).update([(-.2,0,-.05),(-.18,0,.12),(.18,0,.12),(.2,0,-.05)]); s.pose()
    def pose(s,loc=(0,0,2),sc=1.,rot=(0,0,0),sq=1.,hands=((-1.45,-.5,-.1),(1.45,-.5,-.1)),walk=None,shades=0,case=False,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.f.pose(**f); show(s.gl,bool(shades)); show(s.cs,case)
        for i,q in enumerate((-1,1)):
            h=Vector(hands[i]); a=Vector((q*.86,-.2,-.05)); s.a[i].update([a,(a+h)/2+Vector((q*.18,-.05,-.2)),h]); s.h[i].location=h
            u=(walk or 0)*2*math.pi+i*math.pi; ft=Vector((q*.36,-.12-.42*math.sin(u)*(walk is not None),-1.42+.26*max(0,math.cos(u))*(walk is not None))); s.l[i].update([(q*.33,0,-.7),ft+Vector((0,.08,.1))]); s.s[i].location=ft; s.l[i].o.hide_render=s.s[i].hide_render=not s.legs
        s.cs.location=Vector(hands[1])+Vector((.05,0,-.15))
class Lump:
    "giant lump: gumballs stuck in a pink mass, with a face. pose(loc,sc,grow) grow 0-1 brings the balls in"
    def __init__(s,parent=None,n=64):
        s.g=empty('lmp',parent); s.M=clay('gumm','#ff6fae',rough=.28,bump=.35); s.c=ball('lc',(1.,.86,.96),s.M,s.g,seg=56,lmp=.05,shape=blobshape); s.b=[]
        for i in range(n):
            z=1-2*(i+.5)/n; q=math.sqrt(1-z*z); a=i*2.39996; d=Vector((q*math.cos(a),q*math.sin(a)*.86,z*.96))
            if d.y<-.38 and abs(d.x)<.72 and -.55<d.z<.62: continue
            if d.y>.45: continue
            s.b.append((gumball(i,.27+.05*(i%3),s.g,d,16),d))
        s.f=Face(s.g,(0,-.84,.02),.98,s.M,gap=.42,browc='#7a1040')
    def pose(s,loc=(0,0,3),sc=1.,grow=1.,rot=(0,0,0),sq=1.,t=0.,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); d=dict(mouth='open',mo=(1.5,.75),brow=1.,browh=.02); d.update(f); s.f.pose(**d); n=len(s.b)
        for i,(o,p) in enumerate(s.b): q=max(0,min(1,grow*(n+5)/5-i/5*1.)); q=max(0,min(1,(grow*(n+4)-i)/4)); o.location=p*(1.+2.6*(1-q)**2+.02*math.sin(t*6+i)); o.hide_render=q<=0; o.scale=(max(.001,min(1,q*2)),)*3
class Porthole:
    "round window in his tummy (use belly about 2.2), gum monster behind it"
    def __init__(s,b,sc=1.):
        s.g=empty('prt',b.body); s.g.scale=(sc,)*3; ball('pd',(.98,.30,.98),clay('pdk','#5a1238',var=0),s.g,(0,.14,0),seg=40,lmp=0); inst(IB().torus(1.0,.13,'#ffe9a8',rot=UP,k=48).done('prg'),(0,-.10,0),(0,0,0),1.).parent=s.g; [ball('pbt',.075,clay('metal','#cfd6de',rough=.25),s.g,(1.0*math.cos(a),-.24,1.0*math.sin(a)),seg=10,lmp=0) for a in [i*math.pi/4+.39 for i in range(8)]]
        s.l=Lump(s.g,40); s.b=b
    def update(s,t,belly=2.2,z=.30,y=-1.02,sc=.80,sq=1.,**f): s.g.location=(0,y,z); s.l.pose((0,-.02,-.02+.03*math.sin(t*7)),sc,1.,(0,.07*math.sin(t*5),0),sq,t,**f)
class Bubble:
    "bubble-gum bubble on his lips: update(r)"
    def __init__(s,head):
        m=gloss('bubm','#ff7fb8',.10); p=m.node_tree.nodes['Principled BSDF']; p.inputs['Alpha'].default_value=.93; s.o=ball('bub',1,m,head,seg=64,lmp=.0); s.s=[ball('bsh',v,gloss('shine','#ffffff',.1,1.5),s.o,l,seg=16,lmp=0) for v,l in(((.17,.05,.24),(-.42,-.80,.42)),((.07,.04,.09),(-.20,-.90,.20)))]
    def update(s,r,wob=0.,t=0.): s.o.hide_render=r<.03; [o.__setattr__('hide_render',r<.12) for o in s.s]; w=.04*wob*math.sin(t*19); s.o.scale=(max(.001,r)*(1+w),max(.001,r),max(.001,r)*(1-w)); s.o.location=(0,-1.0-r*.92,-.50)
class JawJoint:
    "skull from the side, facing left; jaw swings on a tired red joint. update(open 0-1)"
    def __init__(s):
        B_=clay('bone8','#f4e3c4',bump=.6); s.g=empty('jaw'); ball('cr',(2.25,1.0,1.95),B_,s.g,(.35,.4,5.0),seg=64,lmp=.03); ball('ck',(1.15,.85,.95),B_,s.g,(-1.25,.35,3.75),seg=40,lmp=.03); K=clay('hole','#5a3420',var=0); ball('eyh',(.58,.24,.62),K,s.g,(-1.05,-.42,4.75),seg=26); ball('nsh',(.22,.24,.34),K,s.g,(-2.05,-.22,4.0),seg=16); Tube('zyg',.24,B_,s.g,n=3).update([(-.8,-.55,3.85),(.2,-.85,3.95),(1.0,-.62,3.85)]); W_=clay('white','#fdfaf2')
        [rbox('tu',(.40,.42,.55),W_,s.g,(-2.05+i*.42,-.32,2.95),bev=.12) for i in range(6)]
        s.j=empty('jw',s.g,(1.35,-.35,3.35)); Tube('jb',.44,B_,s.j,n=6,radii=[.8,1.,1.15,1.1,1.0,.9]).update([(0,0,0),(.05,0,-.9),(-.25,0,-1.75),(-1.2,0,-2.15),(-2.4,0,-2.15),(-3.35,0,-1.95)]); [rbox('tl',(.40,.42,.52),W_,s.j,(-3.35+i*.42,.02,-1.52),bev=.12) for i in range(6)]
        s.w=ball('gw',(.62,.5,.36),clay('gumm','#ff6fae',rough=.28,bump=.35),s.g,(-1.2,-.5,2.3),seg=30,shape=blobshape)
        s.c=empty('jc',s.g,(1.38,-1.02,3.38)); RM=clay('jnt','#e8323c',rough=.3); ball('jo',(.80,.52,.80),RM,s.c,seg=44); s.f=Face(s.c,(0,-.42,.06),.70,RM,browc='#5a0a14'); s.R=[inst(IB().torus(1,.05,'#ffd23c',rot=UP,k=40).done('jrg'),(0,0,0),(0,0,0),1.) for _ in range(2)]; s.sw=[ball('hs',(.10,.07,.16),gloss('sweat','#9fdcff',.08),None,seg=12) for _ in range(8)]
    def update(s,o,t,heat=0.,**f):
        s.j.rotation_euler=(0,-.30*o,0); s.w.location=(-1.25+.1*math.sin(t*5),-.5,2.42-.28*o); s.w.scale=(1.15-.25*o,1,.62+.75*o); s.c.scale=(1+.10*heat*math.sin(t*15)+.1*heat,1,1-.08*heat*math.sin(t*15)+.1*heat); s.f.pose(**f)
        for i,r_ in enumerate(s.R): u=(t*1.4+i*.5)%1; r_.location=(1.38,-1.0,3.38); r_.scale=(.8+1.3*u,)*3; r_.hide_render=heat<.3 or u>.92
        for i,d in enumerate(s.sw): u=(t*1.6+i/8)%1; a=(-1)**i; d.location=(1.38+a*(.7+.9*u),-1.5,3.9+.9*u-2.3*u*u+.12*i%3*.1); d.hide_render=heat<.15
class Sweet:
    "crystal of sweetener: icy blue-white cube with a face"
    def __init__(s,k=1.):
        s.g=empty('swt'); M=gloss('swtm','#d9f4ff',.12,.12); rbox('sc',(1.5,1.2,1.5),M,s.g,bev=.16,seg=2,lmp=.02); [rbox('sf',(.42,.10,.10),gloss('shine2','#ffffff',.1,.7),s.g,(-.42,-.62,.56),bev=.03,rot=(0,.7,0),sub=1)]; s.f=Face(s.g,(0,-.60,-.02),.66,M,browc='#2a6f9a'); s.a=[Tube('sa',.09,M,s.g,n=3) for _ in(0,1)]; s.h=[ball('sh',.18,clay('glove','#f7f3ea'),s.g,seg=16) for _ in(0,1)]
    def pose(s,loc,sc=1.,rot=(0,0,0),hands=((-1.2,-.5,.1),(1.2,-.5,.1)),**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc,)*3; s.f.pose(**f)
        for i,q in enumerate((-1,1)): h=Vector(hands[i]); a=Vector((q*.72,-.2,-.1)); s.a[i].update([a,(a+h)/2+Vector((q*.15,-.05,-.15)),h]); s.h[i].location=h
def sweetmesh():
    if 'swm' in D.meshes: return D.meshes['swm']
    o=rbox('sm',(1,1,1),gloss('swtm','#d9f4ff',.12,.12),None,bev=.13,seg=2,lmp=.02); me=o.data; me.name='swm'; D.objects.remove(o); return me
def coat(b):
    "white coat extras on a guy(): stethoscope and head mirror"
    T_=Tube('ste',.055,clay('dk','#23243a'),b.body,n=7); T_.update([(-.42,-.36,1.18),(-.40,-.62,.85),(-.15,-.74,.55),(.0,-.76,.45),(.15,-.74,.55),(.40,-.62,.85),(.42,-.36,1.18)]); ball('std',(.15,.07,.15),clay('metal','#cfd6de',rough=.25),b.body,(0,-.80,.36),seg=16); m=empty('hm',b.head); Tube('hb',.06,clay('dk','#23243a'),m,n=17).update([(1.13*math.cos(i*math.pi/8),1.06*math.sin(i*math.pi/8)+.02,.56) for i in range(17)]); ball('hmr',(.27,.08,.27),gloss('mirr','#dff4ff',.05,.35),m,(0,-1.04,.66),seg=24); return b
def lift():
    "inside a lift: steel walls, rail, floor number over the door"
    M=clay; rbox('fl',(9,16,.2),M('lfl','#6b4a8f',scale=.6),None,(0,-4,-.1)); S_=M('lst','#8f9db8',rough=.35,bump=.25); [rbox('lw',(1.72,.3,9),S_,None,(x,2.6,4.4),bev=.05) for x in(-3.5,-1.75,0,1.75,3.5)]; [rbox('ls',(.3,8,9),S_,None,(x,-1,4.4),bev=.05) for x in(-3.65,3.65)]; Tube('lr',.10,M('sun','#ffd23c'),None,n=2).update([(-3.6,2.2,2.0),(3.6,2.2,2.0)]); rbox('lc',(9,6,.2),gloss('lcl','#fff6e0',.6,.5),None,(0,0,8.9)); p=empty('lp',None,(0,2.35,6.4)); rbox('lpb',(1.7,.2,1.0),M('dk','#23243a'),p,bev=.12); n=num('7','#ff5a3a',.75,p); n.location=(0,-.16,0)
    world('#dfe6ff',.45); area((-2.6,-8,7.5),(0,0,2.8),2.4,560,(1,.92,.8)); area((3,-7,4),(0,0,2.8),3,260,(.8,.88,1)); area((0,1.6,8.4),(0,0,3),2,170,(1,.96,.9)); return n
def exitway():
    "end of the gut: pink walkway to a glowing green EXIT door at (1.6,2.6)"
    cavern('#a8406e',(1,.88,.78),((.4,1,.7),(1,.6,.35))); M=clay; rbox('wk',(16,5.0,.5),M('wkk','#f28bb0',scale=.6,bump=.9),None,(0,-.2,-.25),bev=.2); [rbox('wr',(.5,5.1,.16),M('wkr','#ff9fc0',scale=.6),None,(i*1.3,-.2,.02),bev=.07) for i in range(-6,7)]
    g=empty('ex',None,(1.75,1.9,0)); rbox('df',(2.9,.4,4.4),M('white','#f7f3ea'),g,(0,.1,2.2),bev=.16); rbox('dg',(2.3,.3,3.8),gloss('dgl','#b8ffcf',.5,2.2),g,(0,-.06,2.0),bev=.1,lmp=0); s=empty('es',g,(0,-.22,5.05)); rbox('eb',(2.5,.24,1.0),gloss('esg','#1fae5a',.4,.5),s,bev=.12); n=num('EXIT','#f7fff0',.68,s); n.location=(0,-.17,0); return g
def interro():
    "near-dark room, one lamp swinging over a table; returns (lamp group, light)"
    M=clay; rbox('fl',(20,16,.2),M('ifl','#23264f',scale=.6),None,(0,0,-.1)); rbox('w',(20,.4,16),M('iw','#2c3070',scale=.6,bump=.8),None,(0,4.2,7)); g=empty('lam',None,(0,-.6,9.0)); Tube('lk',.05,M('dk','#23243a'),g,n=2).update([(0,0,0),(0,0,-2.0)]); inst(IB().lathe([(.18,0),(.95,-.7),(1.0,-.7),(.24,.06),(.18,.06)],'#ff8a3a',k=32).done('lsd'),(0,0,-2.0),(0,0,0),1.).parent=g; ball('lb',.26,gloss('lbb','#fff2c0',.5,5),g,(0,0,-2.5),seg=18,lmp=0); L=area((0,-.8,6.4),(0,-.4,0),.7,0,(1,.9,.7)); world('#2a3070',.26); area((-4,-9,6),(0,0,2.5),2,150,(.6,.7,1)); area((1.5,-10,3.2),(0,0,2.8),2,170,(1,.9,.8)); return g,L
SKT=('#f0a578','#c98050','#8a5432','#f2c09a','#a86a42','#e0955f')
def heads(nx=5,nz=6,dx=1.16,dz=1.12,c=(0,0,3.1)):
    "wall of faces: list of (group,face,tile material name,bolts)"
    out=[]; hc=('#3a2418','#d9a441','#1f1c2a','#a8522a','#5a3a22','#c23a2a','#e8c25a')
    for j in range(nz):
        for i in range(nx):
            k=j*nx+i; g=empty('hd',None,(c[0]+(i-(nx-1)/2)*dx,c[1],c[2]+((nz-1)/2-j)*dz)); tn='til%d'%k; rbox('tl',(dx*.95,.2,dz*.95),gloss(tn,'#4a56b8',.6,.1),g,(0,.55,0),bev=.12,sub=1); S_=clay('sk%s'%SKT[(k*5+j)%6],SKT[(k*5+j)%6]); h=empty('hh',g); ball('hb',(.44,.40,.42),S_,h,(0,0,-.04),seg=26); H=clay('hr'+hc[(k*3+j)%7],hc[(k*3+j)%7],bump=.5); ball('hc',(.47,.43,.44),H,h,(0,.05,.03),seg=26,shape=lambda p:p if p.z>.30-.8*p.y else p*.85)
            if k%3==0: [ball('hp',.16,H,h,(sx*.45,.05,.08),seg=14) for sx in(-1,1)]
            elif k%3==1: [ball('hq',.15,H,h,(x,-.12,.42),seg=12) for x in(-.2,0,.2)]
            f=Face(h,(0,-.34,-.06),.40,S_,gap=.42,browc=hc[(k*3+j)%7]); z=Tube('hz',.045,gloss('zap','#ffe04a',.4,2.0),g,n=4,radii=[1.2,1,1,.3]); z.sp.order_u=2; z.update([(.30,-.45,.56),(.46,-.45,.40),(.36,-.45,.36),(.52,-.45,.18)]); out.append((g,h,f,tn,z.o))
    return out
def week(c=(0,2.2,5.0),dx=.66,r=.27):
    "seven rows of seven: returns (group, balls, positions)"
    g=empty('wk',None,c); rbox('wb',(7*dx+1.45,.3,7*dx+.5),clay('cream','#fff6e4'),g,(-.32,.3,0),bev=.2,seg=5); B_=[];P=[]
    for j,d in enumerate(('M','T','W','T','F','S','S')):
        z=(3-j)*dx; n=num(d,'#a8206a',.42,g); n.location=(-3*dx-.72,.08,z)
        for i in range(7): x=(i-3)*dx; ball('dim',(r*.9,.05,r*.9),clay('dimp','#f3c6d6'),g,(x,.14,z),seg=16,lmp=0); P.append(Vector(c)+Vector((x,-.10,z))); B_.append(gumball(j*7+i+j,r,None,P[-1],20))
    return g,B_,P
def hammer(col='#8a4fd0'):
    g=empty('ham'); rbox('hh',(1.15,.62,.62),clay('hm'+col,col),g,(0,0,1.5),bev=.16,seg=5); Tube('hs',.09,clay('wood','#b9773f'),g,n=2).update([(0,0,0),(0,0,1.4)]); return g
