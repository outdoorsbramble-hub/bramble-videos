"""Sets and props from ep03 on.  from sets2 import *   (pulls in sets, items and critters)
lounge(night) desert() busstop() dreamland() dawn() seaside()   Clocks(n,pos,s) .update(T,t0,dt)   clock_mesh(hour,colour)
Eyeball() .pose(...)   Phone() .pose(...) a hungry phone monster   SquareEyes(benny) .update([a,b])   weight('27 KG')  popcorn()"""
from critters import *
RED='#e8352c'
def items():
    "all the props by name, made once"
    if 'duck' not in D.meshes: make_items()
    return D.meshes
def clock_mesh(h,col=RED):
    nm=f'clk{h}{col}'
    if nm in D.meshes: return D.meshes[nm]
    b=IB(); disc(b,.52,.36,col,(0,0,0)); disc(b,.42,.08,'#fff6e0',(0,-.18,0))
    for i in range(12): a=i*math.pi/6; b.se((.345*math.sin(a),-.225,.345*math.cos(a)),(.03,.02,.03) if i%3 else (.045,.025,.045),'#23243a',k=8)
    a=h*math.pi/6; b.se((.1*math.sin(a),-.245,.1*math.cos(a)),(.045,.025,.15),'#23243a',.5,rot=(0,a,0)); b.se((0,-.25,.13),(.03,.025,.19),'#23243a',.5); b.se((0,-.26,0),(.055,.03,.055),col,k=12)
    [b.se((x,0,.52),(.2,.17,.15),'#ffc02e',rot=(0,x*1.2,0)) for x in(-.3,.3)]; b.se((0,0,.62),(.035,.035,.12),'#23243a',.5); [b.se((x,0,-.52),(.08,.08,.13),'#23243a') for x in(-.28,.28)]
    return b.done(nm)
class Clocks:
    "one clay alarm clock per hour, popping in one after another; positions are where the feet touch"
    def __init__(s,n,pos,sc=1.,col=RED,first=0): s.o=[inst(clock_mesh((i+first)%12+1,col),(0,0,-9),(0,0,0),1.) for i in range(n)]; s.p=pos; s.sc=sc
    def update(s,T,t0,dt=.12,ring=0):
        for i,o in enumerate(s.o):
            q=(T-t0-i*dt)/.26; v=back(q) if q>0 else 0; o.hide_render=q<=0; o.scale=(max(.001,v)*s.sc,)*3; x,y,z=s.p[i]; w=math.sin(T*34+i*2)*ring; hop=.35*math.sin(math.pi*min(1,max(0,q)))
            o.location=(x,y,z+.64*s.sc+hop); o.rotation_euler=(0,.09*w+.25*(1-min(1,max(0,q)))+.03*math.sin(i*5),0)
def row(n,y,z,dx,x0=0): return [(x0+(i-(n-1)/2)*dx,y,z) for i in range(n)]
class SquareEyes:
    def __init__(s,b):
        s.b=b; s.e=[]
        for i in(0,1):
            g=empty('sq',b.eyes[i],(0,-.03,0)); rbox('sqw',(.49,.4,.53),gloss('sqw','#e9fbff',.2,.25),g,(0,0,0),bev=.09,lmp=0)
            p=empty('sqp',g,(0,-.215,0)); rbox('sqd',(.2,.06,.2),clay('dark','#1a1216',rough=.3,var=0,bump=.1),p,bev=.03,sub=1); rbox('sqh',(.06,.04,.06),gloss('shine','#ffffff',.1,1.5),p,(.05,-.03,.05),bev=.015,sub=1); s.e.append((g,p))
    def update(s,v,look=(0,0)):
        "v = size of each square eye (0 = normal round eye)"
        for i,(g,p) in enumerate(s.e):
            on=v[i]>.01; show(g,on); g.scale=(max(.01,v[i]),1,max(.01,v[i])); g.location.x=(-1,1)[i]*.17*max(0,v[i]-.6); p.location=(.11*look[0],-.215,.11*look[1])
            for o in s.b.eyes[i].children:
                if o is g: continue
                if on: show(o,False)
                elif o is not s.b.lid[i]: show(o,True)
def popcorn():
    if 'popc' in D.meshes: return D.meshes['popc']
    b=IB().lathe([(0,-.5),(.33,-.5),(.45,.4),(.4,.4),(0,.3)],'#fff6e0')
    for i in range(6): a=i*math.pi/3; b.se((.39*math.cos(a),.39*math.sin(a),-.05),(.09,.05,.44),RED,.5,rot=(0,0,a+math.pi/2))
    r=random.Random(3)
    for i in range(30): a=r.uniform(0,6.28); q=.36*r.random()**.5; b.se((q*math.cos(a),q*math.sin(a),.42+.18*r.random()*(1-q)),(.09,.09,.08),['#fff3c9','#ffe28a'][i%2],k=8)
    return b.done('popc')
def kernel():
    if 'kern' in D.meshes: return D.meshes['kern']
    return IB().se((0,0,0),(.09,.09,.08),'#fff3c9',k=10).se((.08,.02,.04),(.07,.07,.07),'#ffe28a',k=10).se((-.05,0,.07),(.07,.07,.06),'#fff3c9',k=10).done('kern')
def lounge(night=False):
    "sofa facing the camera. Sit Benny: hip=(0,.25,1.62), feet (+-.42,-1.3,1.0). Coffee table top z=.92 at y=-2.7. Returns the tv-glow light (night) or None"
    M=clay; rbox('fl',(18,14,.2),M('rug','#2f9c95',bump=.9,scale=.6),None,(0,0,-.1)); rbox('wall',(18,.3,14),M('wallp','#6f55b8'),None,(0,3.4,7))
    for i in range(-7,8): rbox('strp',(.34,.08,14),M('wallp2','#8168c9'),None,(i*1.25,3.23,7),bev=.03,sub=1)
    S,S2=M('sofa','#f0b02f',bump=.8),M('sofa2','#ffc757',bump=.8)
    rbox('sb',(5.0,.9,3.0),S,None,(0,1.7,1.9),bev=.4,seg=6,lmp=.05); rbox('ss',(4.8,2.4,.8),S,None,(0,.4,.55),bev=.2)
    for sx in(-1,1): rbox('sc',(2.15,2.1,.5),S2,None,(sx*1.1,.25,1.12),bev=.22,seg=6,lmp=.05); rbox('sa',(.85,2.7,1.75),S,None,(sx*2.65,.35,.98),bev=.38,seg=6,lmp=.05); rbox('sf',(.3,.3,.35),M('wood2','#a8622f'),None,(sx*2.5,-.9,.12))
    rbox('ct',(5.0,1.5,.2),M('tabl','#c98a4b'),None,(0,-2.75,.82),bev=.09)
    for sx in(-1,1): rbox('cl',(.25,.9,.75),M('wood2','#a8622f'),None,(sx*2.0,-2.7,.38))
    rbox('pf',(2.3,.2,2.1),M('wood2','#a8622f'),None,(-2.1,3.1,6.1),bev=.1); rbox('pp',(1.9,.1,1.7),M('pic','#bfe8ff'),None,(-2.1,2.97,6.1),bev=.05); d=inst(items()['duck'],(-2.1,2.85,6.0),(0,0,.2),.95); d.scale.y=.4
    t=Tube('lp',.09,M('dk','#23243a'),None,n=2); t.update([(3.1,2.3,0),(3.1,2.3,5.0)]); L=M('shadeL','#ff8a5c') if night else gloss('shadeG','#ffd9a0',.6,1.6); ball('lsh',(.85,.85,.7),L,None,(3.1,2.3,5.3),shape=lambda p:Vector((p.x*(1.05-.35*p.z),p.y*(1.05-.35*p.z),max(-.7,min(.7,p.z)))))
    rbox('pot',(.8,.8,.9),M('pot','#e8674c'),None,(-3.5,1.9,.45),bev=.15)
    for i in range(7): a=i*.9; q=Tube('lf',.17,M('leafy','#3f9a4c'),None,n=3,radii=[.6,1.2,.2]); q.update([(-3.5,1.9,.8),(-3.5+.35*math.cos(a),1.9+.3*math.sin(a),2.0),(-3.5+.95*math.cos(a),1.9+.7*math.sin(a),2.6+.3*(i%2))])
    if night:
        world('#1a1f4a',.35); area((-5,-3,8),(0,0,3),4,170,(.6,.55,1)); area((4.5,3,7),(0,0,3),2,240,(1,.5,.45)); return area((0,-3.75,1.9),(0,.2,3.2),1.9,420,(.45,.85,1),'tv')
    world('#ffe9d2',.5); area((-4.5,-7,8.5),(0,0,2),3,1050,(1,.88,.7)); area((6,-6,5),(0,0,2),5,330,(.8,.86,1)); area((2.8,0,7),(2.5,1,3),1.5,160,(1,.8,.5)); return None
def tvback(y=-4.6,z=-.5):
    "the back of a chunky old telly, seen from behind (foreground)"
    M=clay; g=empty('tv',None,(0,y,z)); rbox('tb',(3.1,1.0,2.0),M('tvb','#3a3350'),g,(0,0,1.0),bev=.25,seg=6); rbox('tb2',(2.1,.6,1.3),M('tvb2','#4a4266'),g,(0,-.6,1.0),bev=.25,seg=6)
    for i in range(4): rbox('vt',(1.2,.1,.09),M('dk','#23243a'),g,(0,-.92,.7+.2*i),bev=.03,sub=1)
    for sx in(-1,1): t=Tube('an',.05,M('metal','#e8e6df'),g,n=2); t.update([(sx*.1,0,2.0),(sx*.95,0,3.0)]); ball('ab',.11,M('red','#d8352e'),g,(sx*.95,0,3.0),seg=14)
    return g
def cactus(x,y,s=1.,arms=2):
    G=clay('cact','#3f9a5c',bump=.8); g=empty('cac',None,(x,y,0)); g.scale=(s,)*3; t=Tube('cb',.42,G,g,n=3,radii=[1,1.05,.85]); t.update([(0,0,0),(0,0,1.7),(0,0,3.4)]); ball('ct',.36,G,g,(0,0,3.4),seg=20)
    for i in range(arms):
        q=(-1,1)[i]; z=1.4+.6*i; t=Tube('ca',.26,G,g,n=5,radii=[1,1,1,1,.9]); t.update([(0,0,z),(q*.6,0,z),(q*1.0,0,z+.05),(q*1.05,0,z+.5),(q*1.05,0,z+1.1)]); ball('ct',.235,G,g,(q*1.05,0,z+1.1),seg=16)
    r=random.Random(5)
    for i in range(16): z=r.uniform(.3,3.4); a=r.uniform(-2.6,-.5); ball('sp',(.035,.09,.035),clay('white','#f7f3ea'),g,(.42*math.cos(a),.42*math.sin(a),z),seg=8)
    ball('fl',.17,clay('fa','#ff7fb0'),g,(.05,-.1,3.8),seg=12); return g
def desert():
    M=clay; S=M('sand','#f0b45c',scale=.5,bump=.8); rbox('sd',(50,30,.4),S,None,(0,6,-.2),bev=.1)
    for x,y,rx,rz,c in((-7,13,8,2.6,'#e59a48'),(7,15,9,3.4,'#dd8a42'),(0,19,13,2.4,'#f0b45c')): ball('dune',(rx,3.4,rz),M('du'+c,c,scale=.5,bump=.8),None,(x,y,-.3),lmp=.02,seg=48)
    for x,h,w in((-5.4,6.2,2.6),(5.9,7.4,3.0),(3.0,5.0,1.8)):
        for i in range(3): rbox('mesa',(w*(1.25-.16*i),2,h/3+.1),M(('me1','me2','me3')[i],('#b9563a','#cf6b45','#e07f52')[i]),None,(x,21,h/3*(i+.5)),bev=.3,lmp=.08)
    cactus(-3.0,3.2,1.05); cactus(3.5,5.0,1.2,1); r=random.Random(8)
    for i in range(16):
        x,y=r.uniform(-5,5),r.uniform(-4.5,4)
        if abs(x)>1.9 or y>1.5: ball('peb',(r.uniform(.08,.2),)*3,M('peb','#b9743f'),None,(x,y,.03),seg=12,lmp=.1)
    ball('sun',2.0,gloss('sunh','#ffe04a',.6,2.4),None,(-3.6,24,15.2),lmp=.02)
    world('#4fc0dc',.62); area((-4,-7,10),(0,0,2.2),2.5,1250,(1,.84,.6)); area((6,-7,5),(0,0,2.5),5,280,(1,.75,.7)); area((2,6,8),(0,0,3),3,450,(1,.8,.55))
class Eyeball:
    "a walking, worrying eyeball. origin = between its feet, about 3.6 tall"
    def __init__(s,parent=None):
        s.r=empty('eyeb',parent); s.b=empty('eb',s.r,(0,0,2.15)); s.w=ball('ebw',1.45,gloss('ebw','#f8f4ec',.3),s.b,seg=64,lmp=.008); R=clay('vein','#e0554f',rough=.4)
        s.v=[]
        for i in range(12):
            a=i*.5236+.2; q=[]
            for j in range(5): th=1.42-.17*j; aa=a+.13*math.sin(j*2.3+i*1.7); q.append(Vector((math.sin(th)*math.cos(aa),-math.cos(th),math.sin(th)*math.sin(aa)))*1.452)
            t=Tube('vn',.032,R,s.b,n=5,radii=[1.5,1.2,1,.7,.35]); t.update(q); s.v.append(t.o)
        s.i=empty('iris',s.b); ball('ir',(.72,.11,.72),clay('iris','#2f8fd8',rough=.3),s.i,(0,-1.35,0),seg=40,lmp=.01); ball('ir2',(.52,.1,.52),clay('iris2','#56b6f2',rough=.3),s.i,(0,-1.4,0),seg=32,lmp=.01); s.p=ball('pu',(.33,.09,.33),clay('dark','#1a1216',rough=.3,var=0,bump=.1),s.i,(0,-1.45,0),seg=28,lmp=0); ball('sh',(.12,.04,.12),gloss('shine','#ffffff',.1,1.5),s.i,(.2,-1.5,.24),seg=14,lmp=0)
        L=clay('ebl','#f0956b'); cap=lambda q:Vector((q.x,q.y,max(q.z,0))); s.lu=empty('lu',s.b); ball('lu',1.63,L,s.lu,seg=56,lmp=.008,shape=cap); [Tube('ls',.05,clay('dark','#1a1216',rough=.3,var=0,bump=.1),s.lu,n=3,radii=[1.2,1,.4]).update([(1.62*math.sin(a),-1.62*math.cos(a),.06),(1.86*math.sin(a*1.06),-1.84*math.cos(a*1.06),-.08),(1.98*math.sin(a*1.16),-1.92*math.cos(a*1.12),-.36)]) for a in(-.7,-.35,0,.35,.7)]
        s.ll=empty('ll',s.b); ball('ll',1.61,L,s.ll,seg=48,lmp=.008,shape=lambda q:Vector((q.x,q.y,min(q.z,0))))
        s.br=Tube('br',.13,clay('ebr','#7a3b1c'),s.b,n=3,radii=[.7,1.1,.7]); G=clay('glove','#f7f3ea'); s.arm=[Tube('ar',.1,L,s.r,n=3) for _ in(0,1)]; s.leg=[Tube('lg',.12,L,s.r,n=3) for _ in(0,1)]; s.hand=[ball('hd',.23,G,s.r,seg=20) for _ in(0,1)]; s.shoe=[ball('so',(.32,.48,.24),clay('red','#d8352e'),s.r,seg=24,shape=lambda p:Vector((p.x,p.y,max(p.z,-.6)))) for _ in(0,1)]
        s.sw=[ball('sw',(.1,.07,.15),W2(),s.b,seg=14,lmp=0) for _ in range(3)]; s.pose()
    def pose(s,loc=(0,0,0),rot=(0,0,0),bob=0,sq=1.,look=(0,0),lid=.15,low=.05,brow=0,browh=0,pup=1.,vein=1.,hands=((-1.9,-.6,1.4),(1.9,-.6,1.4)),feet=((-.55,-.2,.15),(.55,-.2,.15)),sweat=None):
        "lid 0 open .. 1 shut; low = lower lid 0..1; vein 0..1 how bloodshot"
        s.r.location=loc; s.r.rotation_euler=rot; s.b.location=(0,0,2.15+bob); s.b.scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq); s.i.rotation_euler=(-.55*look[1],0,.6*look[0]); s.p.scale=(pup,1,pup)
        s.lu.rotation_euler=(-1.0+lid*1.28,0,0); s.ll.rotation_euler=(.95-low*.75,0,0)
        for i,o in enumerate(s.v): o.hide_render=(i*5%12)/12>=vein
        z=1.2+browh; y=-1.24; s.br.update([(-.55,y+.1,z-.16*brow),(0,y-.05,z+.08),(.55,y+.1,z-.16*brow)])
        for i,q in enumerate((-1,1)):
            sh=Vector((q*1.3,-.2,1.9+bob)); hd=Vector(hands[i]); s.arm[i].update([sh,(sh+hd)/2+Vector((q*.3,.1,-.25)),hd]); s.hand[i].location=hd; ft=Vector(feet[i]); s.leg[i].update([(q*.5,0,.95+bob),((q*.5+ft.x)/2+q*.06,-.12,.6),(ft.x,ft.y+.1,ft.z+.1)]); s.shoe[i].location=ft+Vector((0,-.1,0))
        for i,o in enumerate(s.sw):
            o.hide_render=sweat is None
            if sweat is not None: u=(sweat*.7+i/3)%1; x=(-1.05,1.1,-.6)[i]; o.location=(x*(1+.12*u),-1.0-.1*u,.75-1.1*u); o.scale=(min(1,(1-u)*4),)*3
def busstop():
    "pavement z=.2 (front edge y=-3.2), shelter behind, road in front, street of houses. Stand people at z=.2"
    M=clay; rbox('road',(40,8,.2),M('road','#565a72',scale=.6),None,(0,-8,-.1)); rbox('pav',(40,9,.3),M('pav','#c9bfb0',scale=.6),None,(0,1.3,.05),bev=.06); rbox('kerb',(40,.35,.36),M('kerb','#ece4d4'),None,(0,-3.2,.04),bev=.06)
    for i in range(-4,5): rbox('dash',(1.3,.18,.04),M('white','#f7f3ea'),None,(i*2.6,-6.6,.02),bev=.02,sub=1)
    P=M('shel','#2fa39a'); 
    for x in(-2.75,2.75): rbox('po',(.2,.2,5.7),P,None,(x,1.9,3.0),bev=.07); rbox('po',(.2,.2,5.7),P,None,(x,.0,3.0),bev=.07)
    rbox('rf',(6.3,3.0,.36),P,None,(0,.9,5.95),bev=.16,seg=5); rbox('gl',(5.3,.1,3.3),gloss('glass','#bfe9f5',.15,.12),None,(0,1.95,3.2),bev=.04,lmp=0); rbox('gb',(5.5,.16,.16),P,None,(0,1.9,1.5)); rbox('gb',(5.5,.16,.16),P,None,(0,1.9,4.9))
    rbox('bn',(4.6,.8,.2),M('wood2','#a8622f'),None,(0,1.2,1.3),bev=.07); [rbox('bl',(.2,.6,1.1),P,None,(x,1.2,.7)) for x in(-1.8,1.8)]
    for i,(x,w,h,c) in enumerate(((-7.2,4,8.2,'#ff9d7a'),(-3.1,3.9,10.5,'#ffd27a'),(1.0,4.1,8.8,'#8fd0c9'),(5.2,4.1,11.2,'#f7a8c0'),(9.4,4,9,'#b7a3e8'))):
        rbox('hs',(w,3,h),M('hs'+c,c),None,(x,9,h/2),bev=.1); q=rbox('hr',(w*.76,3.1,w*.76),M('tile','#4b5270'),None,(x,9.1,h),rot=(0,math.pi/4,0))
        for a in(-.95,.95):
            for z in(3.2,5.6,8.0):
                if z<h-.6: rbox('hw',(1.0,.16,1.3),M('white','#f7f3ea'),None,(x+a,7.45,z)); rbox('hg',(.78,.12,1.08),gloss('hglass','#7cc3ee',.15,.15),None,(x+a,7.38,z),lmp=0)
    g=empty('sign',None,(3.45,-1.6,.2)); rbox('sp',(.16,.16,5.0),M('dk','#23243a'),g,(0,0,2.5),bev=.05); rbox('sb',(1.25,.16,1.25),M('red','#d8352e'),g,(0,-.05,4.9),bev=.2,seg=5); rbox('bus',(.8,.1,.48),M('white','#f7f3ea'),g,(0,-.16,4.95),bev=.09); [rbox('bw',(.18,.06,.18),M('red','#d8352e'),g,(x,-.22,5.02),bev=.03,sub=1) for x in(-.24,0,.24)]; [ball('wh',(.1,.05,.1),M('white','#f7f3ea'),g,(x,-.17,4.68),seg=14) for x in(-.22,.22)]
    clouds([(-3.5,15.2,1.2),(4.2,17,1.0)],y=24); world('#7cc8f2',.62); area((-5,-8,9),(0,0,2.4),3,1050,(1,.87,.68)); area((6,-7,5),(0,0,2.5),5,280,(.85,.88,1)); area((2,5,9),(0,0,3),3,380,(1,.95,.85))
def weight(txt='27 KG'):
    g=empty('wgt'); o=rbox('wb',(2.0,1.0,1.35),clay('iron','#3d4460',rough=.35),g,(0,0,.67),bev=.2,seg=5)
    for v in o.data.vertices: k=1.12-.34*(v.co.z/1.35+.5); v.co.x*=k; v.co.y*=k
    t=Tube('wr',.13,clay('iron2','#59628a',rough=.35),g,n=5); t.update([(-.32,0,1.25),(-.4,0,1.75),(0,0,2.0),(.4,0,1.75),(.32,0,1.25)]); n=num(txt,'#ffd23c',.5,g); n.location=(0,-.56,.6); return g
class Phone:
    "a hungry phone monster: glowing screen face, bib, arms"
    def __init__(s):
        s.r=empty('phn'); M=clay; rbox('pb',(2.7,.55,4.6),M('phb','#2a2440',rough=.35),s.r,(0,0,2.3),bev=.27,seg=6); s.scr=gloss('phs','#43d3f5',.25,1.0); rbox('ps',(2.3,.2,3.9),s.scr,s.r,(0,-.24,2.32),bev=.09,lmp=0); rbox('pk',(.12,.25,.7),M('red','#d8352e'),s.r,(1.36,0,3.2),bev=.05,sub=1)
        s.f=Face(s.r,(0,-.42,2.85),1.0,M('phl','#2196c4'),gap=.52,browc='#123a5c'); s.arm=[Tube('pa',.13,M('phb','#2a2440'),None,n=3) for _ in(0,1)]; s.hand=[ball('ph',.27,M('glove','#f7f3ea'),None,seg=20) for _ in(0,1)]
        s.mo=empty('pm',s.r,(0,-.42,1.7)); ball('pmi',(.8,.12,.62),M('mouthin','#5a1018',var=0,bump=.1),s.mo,seg=36); ball('pmt',(.5,.09,.24),M('tongue','#e0524f'),s.mo,(0,-.07,-.34),seg=24)
        for i in range(5): x=(i-2)*.27; h=.26-.05*abs(i-2); rbox('pt',(.22,.12,h),M('white','#f7f3ea'),s.mo,(x,-.1,.5-.05*abs(i-2)**1.6),bev=.05,sub=1); 
        for i in range(3): x=(i-1)*.3; rbox('pt',(.2,.12,.18),M('white','#f7f3ea'),s.mo,(x,-.1,-.5+.04*abs(i-1)),bev=.05,sub=1)
        rbox('bib',(1.35,.1,.75),M('white','#f7f3ea'),s.r,(0,-.42,.72),bev=.05,seg=4); [rbox('bs',(.18,.06,.7),M('red','#d8352e'),s.r,(x,-.47,.72),bev=.03,sub=1) for x in(-.42,0,.42)]
    def pose(s,loc,rot=(0,0,0),sq=1.,open=1.,hands=None,**f):
        "open 0..1 = how wide the mouth is"
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(1/math.sqrt(sq),1,sq); s.f.pose(mouth='none',**f); s.mo.scale=(1-.15*(1-open),1,.12+.95*open); M_=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector((1,1,sq)))
        for i,q in enumerate((-1,1)): sh=M_@Vector((q*1.35,-.05,1.9)); hd=Vector(hands[i]) if hands else M_@Vector((q*2.0,-.7,1.3)); s.arm[i].update([sh,(sh+hd)/2+Vector((q*.4,-.1,-.35)),hd]); s.hand[i].location=hd
def dreamland():
    "bed on a cloud under a big moon. Bed centred at x=-.3; sit Benny up in it with b.root.location=(-.3,.75,1.1)"
    M=clay; rbox('sky',(40,.5,40),M('dsky','#2b2f7d',scale=.5,bump=.6),None,(0,14,8),lmp=.1); m=gloss('clf','#b9b4ff',.85,.12); r=random.Random(4)
    for i in range(46): x=r.uniform(-7,7); y=r.uniform(-4.5,9); ball('cf',r.uniform(1.0,1.7),m,None,(x,y,-1.0+.05*y+r.uniform(-.2,.2)),seg=26,lmp=.06)
    for i in range(34): q=ball('st',r.uniform(.07,.16),gloss('star','#fff3b0',.5,2.5),None,(r.uniform(-7,7),13,r.uniform(4,19)),seg=8,lmp=0)
    mo=ball('moon',2.1,gloss('moon','#fff0c2',.6,1.5),None,(-3.2,12.6,12.2),lmp=.03,seg=48)
    for x,z,s_ in((-5.5,8,1.1),(5.2,11.5,1.2),(4.4,6.2,.9)):
        for i,(dx,dz,q) in enumerate(((-1.1,0,.7),(-.35,.35,.95),(.5,.25,.85),(1.2,0,.6))): ball('cl',q*s_,gloss('clb','#7f7be0',.85,.12),None,(x+dx*s_,11.5,z+dz*s_),lmp=.06,seg=24)
    X=-.3; rbox('hb',(3.9,.35,3.0),M('wood2','#a8622f'),None,(X,2.4,2.0),bev=.35,seg=6); rbox('mat',(3.5,5.0,.9),M('white','#f7f3ea'),None,(X,.2,1.0),bev=.3,seg=5); ball('pil',(1.4,.5,.85),M('pill','#cfe6ff'),None,(X,2.0,2.2)); q=rbox('quilt',(3.8,3.6,.9),M('quilt','#e8674c',bump=.9),None,(X,-.7,1.35),bev=.42,seg=6,lmp=.08)
    for i in range(3):
        for j in range(2): rbox('pt',(1.0,.95,.08),M(('p1','p2')[(i+j)%2],('#ffd23c','#3fb7a5')[(i+j)%2]),None,(X-1.15+i*1.15,-1.6+j*1.15,1.82),bev=.04,seg=2)
        rbox('pt2',(1.0,.08,.6),M(('p2','p1')[(i)%2],('#3fb7a5','#ffd23c')[(i)%2]),None,(X-1.15+i*1.15,-2.52,1.35),bev=.03,seg=2)
    world('#4a4ab8',.5); area((5,-6,8),(0,0,3),3,650,(.62,.7,1)); area((-4.5,-7,5),(0,0,2.5),3,620,(1,.82,.66)); return area((1.6,1.0,5.2),(-.3,0,2.5),1.5,260,(.4,.85,1),'phone')
def dawn():
    "hilltop at sunrise: warm sky, half sun on the horizon. Ground z=0"
    M=clay; rbox('gr',(60,46,.4),M('grn','#4c8a5c',scale=.5,bump=.9),None,(0,-4,-.2),bev=.1); rbox('sky',(60,.5,50),gloss('dws','#ff9a6e',.9,.38),None,(0,30,15),lmp=0)
    for i,(c,z,h) in enumerate((('#ffb870',3,7),('#ffa268',8.5,6),('#f98a76',14,6),('#e2759a',20,8),('#b765b8',27,8))): rbox('bd',(60,.4,h),gloss('db'+c,c,.9,.38),None,(0,29.5-.1*i,z),bev=.05,lmp=.25)
    ball('sun',4.2,gloss('sund','#ffe27a',.6,1.9),None,(3.0,27,6.0),lmp=.015,seg=56)
    for x,y,rx,rz,c in((-9,20,10,5.4,'#8a5a9e'),(9,22,12,4.8,'#9c659f'),(0,16,14,2.7,'#5f6f9a')): ball('hill',(rx,3,rz),M('dh'+c,c,scale=.5,bump=.7),None,(x,y,-.4),lmp=.03,seg=48)
    world('#ff9f8a',.5); area((-5,-9,9),(0,0,4),4,1500,(1,.86,.7)); area((7,-7,5),(0,0,4),5,420,(.8,.74,1)); area((4,9,9),(0,0,5),4,900,(1,.7,.4))
def shopsign(parent):
    "BACK SOON board on a stick: stand it in Benny's hair"
    g=empty('sgn',parent); rbox('sb',(1.75,.12,.98),clay('sgn','#fff3d6'),g,(0,-.04,.62),bev=.09,seg=4); rbox('se',(1.88,.08,1.11),clay('red','#d8352e'),g,(0,.0,.62),bev=.1,seg=4); rbox('sk',(.13,.1,.5),clay('wood2','#a8622f'),g,(0,.05,-.02),bev=.04,sub=1)
    a=num('BACK','#d8352e',.44,g); a.location=(0,-.11,.83); c=num('SOON','#d8352e',.44,g); c.location=(0,-.11,.4); return g
def seaside():
    "grassy clifftop z=0, sea behind and far below the horizon, lighthouse on a rock"
    M=clay; rbox('clf',(30,9,.6),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,-1.2,-.3),bev=.2,lmp=.1); rbox('sea',(80,60,.4),M('seab','#2f9fd6',scale=.35,bump=.7,rough=.25),None,(0,33,-3.0),bev=.05)
    for i in range(16): r=random.Random(i+3); x=r.uniform(-13,13); y=r.uniform(9,34); rbox('wv',(r.uniform(.9,2.0),.2,.12),M('white','#f7f3ea'),None,(x,y,-2.75),bev=.05,sub=1)
    r=random.Random(9)
    for i in range(22):
        x,y=r.uniform(-5,5),r.uniform(-4.5,2.6)
        if abs(x)<1.9 and y<1: continue
        for a in range(5): ball('pt',(.09,.09,.05),M(('fa','fb','fc')[i%3],('#ff7fb0','#fff6e0','#ffd23c')[i%3]),None,(x+.11*math.cos(a*1.257),y+.11*math.sin(a*1.257),.12),seg=10)
        ball('ptc',.06,M('fcen','#f2a11f'),None,(x,y,.15),seg=8)
    X,Y=4.6,24; ball('rk',(3.4,2,1.7),M('rock','#7d6a72',bump=.9),None,(X,Y,-2.6),lmp=.1)
    for i in range(5): q=1.25-.12*i; rbox('lh',(q*1.5,q*1.5,1.35),M(('red','white')[i%2],('#d8352e','#f7f3ea')[i%2]),None,(X,Y,-.6+i*1.3),bev=.3,seg=5)
    rbox('lt',(1.5,1.5,.3),M('dk','#23243a'),None,(X,Y,5.45),bev=.1); ball('lb',.55,gloss('bulb','#ffe09a',.4,6),None,(X,Y,6.0),seg=24); ball('lc',(.85,.85,.6),M('red','#d8352e'),None,(X,Y,6.7),shape=lambda p:Vector((p.x*(1-max(0,p.z)*.8),p.y*(1-max(0,p.z)*.8),max(p.z,-.1))))
    ball('sun',1.7,gloss('sunb','#ffd84a',.6,1.6),None,(-4.4,40,14.5),lmp=.03); clouds([(-4.5,9.5,1.4),(6.0,13.5,1.5),(1,17.5,1.2)],y=42)
    world('#6cc6f5',.62); area((-5,-8,9),(0,0,2.4),3,1050,(1,.88,.68)); area((6,-7,5),(0,0,2.5),5,280,(.85,.9,1)); area((2,6,8),(0,0,3),3,420,(1,.95,.85))
