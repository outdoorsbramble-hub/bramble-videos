"""Sets, characters and props from ep05 on.  from sets4 import *   (pulls in everything older)
shop() sweet shop  vessel() blood vessel tunnel  gut() returns the Sea  bathroom()  study() 1600s doctor's room  toaster() giant toaster  party() table, cake, bunting
Cubes(pos,s).update(T,t0,dt) sugar cubes popping in, one per position   grid(n,...)   Cell() red blood cell with a face   Germ(col)   Doctor() a second Benny in old clothes
tint(names,colour,q) blends clay colours over time (Benny turning brown)   flask() glass of something yellow   Ant()   Confetti(n)"""
from sets3 import *
def pop(T,t0,a=1.,d=.22): return a*back((T-t0)/d) if T>t0 else 0.
# ---------- props
def cube_mesh():
    if 'scube' in D.meshes: return D.meshes['scube']
    o=rbox('scb',(1,1,1),clay('sugar','#fffaf0'),None,bev=.13,seg=3,lmp=.035,sub=4); b=IB(); W_='#efe5d3'
    b.add([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons],W_); D.objects.remove(o); r=random.Random(3)
    for i in range(150):
        a=i%3; s=(-1,1)[(i//3)%2]; p=[r.uniform(-.43,.43) for _ in range(3)]; p[a]=s*.49; g=r.uniform(.028,.05); b.se(tuple(p),(g,g,g),('#fffaf0','#e2d5bf','#f6eddd')[i%3],.5,rot=(r.random()*3,r.random()*3,0),k=6)
    return b.done('scube')
class Cubes:
    "one clay sugar cube per position (centres), popping in one after another"
    def __init__(s,pos,sc=.5,seed=1):
        r=random.Random(seed); s.p=[Vector(p) for p in pos]; s.sc=sc; s.o=[inst(cube_mesh(),(0,0,-40),(0,0,0),1.) for _ in pos]; s.r=[(r.uniform(-.06,.06),r.uniform(-.06,.06),r.uniform(-.09,.09)+(r.randrange(4)*math.pi/2)) for _ in pos]
    def update(s,T,t0,dt,hop=.4):
        for i,o in enumerate(s.o):
            q=(T-t0-i*dt)/.24; v=back(q) if q>0 else 0; o.hide_render=q<=0; o.scale=(max(.001,v)*s.sc,)*3; o.location=s.p[i]+Vector((0,0,hop*math.sin(math.pi*min(1,max(0,q))))); o.rotation_euler=s.r[i]
def grid(nx,nz,dx,c=(0,0,0),dz=None,flat=False,tilt=0.):
    "nx by nz positions, row by row from the bottom; flat=True lays them down (rows go away from us)"
    dz=dz or dx; P=[]
    for j in range(nz):
        for i in range(nx):
            x=(i-(nx-1)/2)*dx; u=(j-(nz-1)/2)*dz
            P.append((c[0]+x,c[1]+(u*math.cos(tilt) if flat else 0),c[2]+(u*math.sin(tilt) if flat else u)))
    return P
def tint(names,col,q,store={}):
    "blend the base colour of clay materials towards col, q 0..1"
    c=srgb(col)
    for n in names:
        if n not in MATS: continue
        nd=[x for x in MATS[n].node_tree.nodes if x.type=='RGB'][0]; a=store.setdefault(n,tuple(nd.outputs[0].default_value)); nd.outputs[0].default_value=tuple(x+(y-x)*q for x,y in zip(a,c))
class Confetti:
    def __init__(s,n=70,seed=4,box=(-3.6,3.6,-2.5,2.6,9.5)):
        r=random.Random(seed); s.b=box; s.o=[]; cs=['#ffd23c','#ff5a8a','#3fb7f0','#5ddb6a','#ff8a3a']
        for i in range(n): c=cs[i%5]; o=rbox('cf',(.17,.04,.12),clay('cft'+c,c),None,bev=.015,seg=1,sub=0,lmp=0); s.o.append((o,r.uniform(box[0],box[1]),r.uniform(box[2],box[3]),r.random(),r.uniform(.7,1.3),r.uniform(2,6)))
    def update(s,T,t0,v=2.4):
        for o,x,y,u,q,w in s.o:
            tt=T-t0-u*1.1; z=s.b[4]-v*q*max(0,tt); o.hide_render=tt<0 or z<.02; o.location=(x+.25*math.sin(tt*w),y,z); o.rotation_euler=(tt*w,tt*w*.7,u*6)
def flask(parent=None,s=1.):
    "round glass flask, two thirds full of something yellow. origin = bottom"
    g=empty('flk',parent); g.scale=(s,)*3
    ball('fly',(.56,.56,.5),gloss('weey','#ffc81e',.12,.35),g,(0,0,.56),seg=32,lmp=.01,shape=lambda p:Vector((p.x,p.y,min(p.z,.42)))); G=gloss('glassf','#dff4ff',.06,.1)
    [Tube('fr',.045,G,g,n=17).update([(R*math.cos(a*math.pi/8),R*math.sin(a*math.pi/8),z) for a in range(17)]) for R,z in((.24,1.42),(.30,1.62),(.36,.03))]
    t=Tube('fn',.2,G,g,n=2); t.update([(0,0,1.02),(0,0,1.6)]); [Tube('fh',.035,G,g,n=5).update([(sx*.2,-.0,1.05),(sx*.5,-.0,.92),(sx*.62,0,.56),(sx*.5,0,.2),(sx*.2,0,.03)]) for sx in(-1,1)]
    ball('fs',(.07,.03,.16),gloss('shine','#ffffff',.1,1.5),g,(-.27,-.49,.68),seg=12,lmp=0); return g
class Ant:
    def __init__(s,parent=None,k=.5):
        s.r=empty('ant',parent); s.k=k; K=clay('antc','#5b2320',rough=.35); [ball('ab',r_,K,s.r,p,seg=18) for r_,p in(((.34,.24,.24),(.5,0,.32)),((.2,.16,.17),(.08,0,.33)),((.24,.21,.22),(-.3,0,.42)))]
        for sy in(-1,1): ball('ae',(.07,.05,.09),clay('white','#f7f3ea'),s.r,(-.42,sy*.15,.52),seg=10); ball('ap',(.035,.03,.045),clay('dark','#1a1216',rough=.3,var=0,bump=.1),s.r,(-.47,sy*.18,.52),seg=8); Tube('an',.025,K,s.r,n=3).update([(-.36,sy*.08,.6),(-.5,sy*.16,.85),(-.68,sy*.2,.86)])
        s.l=[(Tube('al',.032,K,s.r,n=3),sy,i) for sy in(-1,1) for i in range(3)]
    def pose(s,loc,rz=0,ph=0,ry=0):
        s.r.location=loc; s.r.rotation_euler=(0,ry,rz); s.r.scale=(s.k,)*3
        for t,sy,i in s.l: x=-.1+.18*i; q=.1*math.sin(ph*6.28+i*2+(sy>0)*3); t.update([(x,sy*.12,.3),(x+(i-1)*.12+q*.5,sy*.38,.42),(x+(i-1)*.2+q,sy*.5,.0)])
# ---------- characters
class Cell:
    "red blood cell with a face, about 1.7 wide, faces us"
    def __init__(s):
        s.r=empty('cel'); R_=clay('cell','#f2433f',rough=.32); s.b=ball('ce',(1,.55,1),R_,s.r,seg=44,shape=lambda p:Vector((p.x,p.y*(1-.35*math.exp(-3*(p.x**2+p.z**2))),p.z))); Tube('cr',.24,R_,s.r,n=17).update([(.8*math.cos(a*math.pi/8),-.12,.8*math.sin(a*math.pi/8)) for a in range(17)]); s.f=Face(s.r,(0,-.42,.05),.66,R_,browc='#7a1018')
    def pose(s,loc,sc=1.,rot=(0,0,0),sq=1.,**f): s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc*sq,sc,sc/sq); s.f.pose(**f)
class Germ:
    def __init__(s,col='#62c94f',hat=None,seed=1):
        s.r=empty('grm'); M=clay('ger'+col,col,rough=.32); r=random.Random(seed); ball('gb',(1,.85,.92),M,s.r,seg=48,shape=lambda p:p*(1+.05*math.sin(5*math.atan2(p.z,p.x)+seed)))
        for i in range(9): a=-.5+i*.52; ball('gn',.13+.05*(i%2),M,s.r,(1.0*math.cos(a),.05,.92*math.sin(a)),seg=14)
        for sx in(-1,1): t=Tube('ga',.055,M,s.r,n=3); t.update([(sx*.3,0,.8),(sx*.45,-.05,1.15),(sx*.65,-.1,1.3)]); ball('gt',.13,M,s.r,(sx*.65,-.1,1.3),seg=14)
        s.f=Face(s.r,(0,-.72,.05),.78,M,browc='#21451c'); s.arm=[Tube('gh',.09,M,None,n=3) for _ in(0,1)]; s.hand=[ball('gd',.19,M,None,seg=16) for _ in(0,1)]
        if hat: h=empty('ht',s.r,(0,-.02,.82)); inst(IB().lathe([(0,0),(.42,0),(.4,.06),(.02,1.0),(0,1.0)],hat).se((0,0,1.02),(.13,.13,.13),'#fff6e0',k=12).torus(.3,.05,'#fff6e0',(0,0,.28)).done('hat'+hat),(0,0,0),(0,0,0),1.).parent=h
    def pose(s,loc,sc=1.,rot=(0,0,0),sq=1.,hands=None,**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc/math.sqrt(sq),sc,sc*sq); s.f.pose(**f); L=Vector(loc)
        for i,q in enumerate((-1,1)): hd=Vector(hands[i]) if hands else L+Vector((q*1.35*sc,-.5,-.3*sc)); sh=L+Vector((q*.9*sc,-.2,-.05)); s.arm[i].update([sh,(sh+hd)/2+Vector((q*.2,-.1,-.2)),hd]); s.hand[i].location=hd
def Doctor():
    "a 1600s doctor: Benny's body, other clothes. Same .pose(). (made with its own colours, Benny keeps his)"
    keep={n:MATS.pop(n) for n in('skin','hood','short','hair','nose','cheek','blush','freck') if n in MATS}
    for n,c in dict(skin='#eeb08e',hood='#3a2d52',short='#2a2140',hair='#c9ccd6',nose='#e58f78',cheek='#eeb08e',blush='#ee8f80',freck='#eeb08e').items(): MATS[n]=clay('doc_'+n,c,var=.05 if n=='skin' else .12)
    b=Benny()
    for o in list(b.belly.children)+b.strs: o.hide_render=True; o.scale=(.001,)*3
    for o in b.ears: pass
    H=clay('doc_hat','#2a2140',bump=.5); h=empty('dh',b.head,(0,.02,.72)); h.rotation_euler=(-.10,0,0)
    ball('brim',(1.5,1.42,.13),H,h,(0,0,.05)); inst(IB().lathe([(0,0),(.98,0),(.95,.1),(.80,1.2),(.74,1.28),(0,1.3)],'#2a2140',k=36).lathe([(.985,.12),(1.0,.14),(.96,.42),(.94,.42)],'#b8862f',k=36).done('dhat'),(0,0,.05),(0,0,0),1.).parent=h; rbox('bk',(.42,.12,.34),clay('buck','#ffd23c'),h,(0,-1.0,.32),bev=.06)
    W_=clay('white','#f7f3ea'); n=24; R=[(1.0*math.cos(2*math.pi*i/n)*(1+.03*(i%2)),.92*math.sin(2*math.pi*i/n)*(1+.03*(i%2)),1.24+.10*(1 if i%2 else -1)) for i in range(n)]; Tube('ruff',.17,W_,b.body,n=n+1).update(R+[R[0]]); Tube('ruf2',.16,W_,b.body,n=n+1).update([(x*.75,y*.75,1.27-(z-1.24)) for x,y,z in R+[R[0]]])
    G=clay('doc_mst','#c9ccd6',bump=.6); b.mst=[Tube('ms',.12,G,b.head,n=4,radii=[1.1,1.25,.9,.25]) for _ in(0,1)]
    for i,sx in enumerate((-1,1)): b.mst[i].update([hsurf(sx*.04,-.27,push=.10),hsurf(sx*.26,-.30,push=.13),hsurf(sx*.5,-.27,push=.12),hsurf(sx*.70,-.08,push=.14)])
    ball('goat',(.2,.16,.34),G,b.head,(0,-.80,-.98),shape=lambda p:Vector((p.x*(1+.6*p.z),p.y,p.z)))
    for i in b.tuft: i[0].o.hide_render=True
    for n in list(MATS):
        if n in('skin','hood','short','hair','nose','cheek','blush','freck'): del MATS[n]
    MATS.update(keep); return b
# ---------- sets
def bunting(y,z,w=4.2,n=14,sag=.8):
    cols=['#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a','#ff8a3a','#8a62e0']; P=[(-w+2*w*i/(n-1),y,z-sag*math.sin(math.pi*((2*i/(n-1))%1))) for i in range(n)]; Tube('bun',.04,clay('white','#f7f3ea'),None,n=n).update(P)
    for i,p in enumerate(P): c=cols[i%6]; mesh('flag',[(p[0]-.3,p[1]-.05,p[2]),(p[0]+.3,p[1]-.05,p[2]),(p[0],p[1]-.05,p[2]-.7),(p[0]-.3,p[1]+.05,p[2]),(p[0]+.3,p[1]+.05,p[2]),(p[0],p[1]+.05,p[2]-.7)],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],clay('cr'+c,c),smooth=False)
def shop():
    "sweet shop: striped wall, shelves of jars, counter behind Benny (he stands at the origin)"
    M=clay; a,b=M('st1','#ffd9e4'),M('st2','#ff8fb3')
    for i in range(-5,6):
        for j in range(-4,3): rbox('t',(1.18,1.18,.16),M('t1','#f4efe2') if (i+j)%2 else M('tt','#58c4bd'),None,(i*1.2,j*1.2,-.08),bev=.05,seg=2,sub=1)
    for i in range(-7,8): rbox('w',(1.0,.3,13),a if i%2 else b,None,(i*.98,3.6,6.4),bev=.06,sub=1)
    cs=['#ff5a4a','#ffd23c','#3fb7f0','#5ddb6a','#a06af0','#ff8a3a','#ff7fb0']; r=random.Random(5)
    for k,z in enumerate((3.05,5.25,7.45)):
        rbox('sh',(9,1.1,.18),M('wood','#b9773f'),None,(0,3.0,z),bev=.06)
        for i in range(6):
            x=-3.6+1.44*i; c=cs[(i+k*3)%7]; J=IB().lathe([(0,0),(.5,0),(.56,.06),(.56,1.0),(.44,1.18),(.44,1.25),(0,1.25)],'#eafaff',k=20); [J.se((.5*math.cos(q),.5*math.sin(q),h),(.15,.15,.14),c if (n+h_)%3 else '#fff6e0',k=8) for h_,h in enumerate((.17,.42,.67,.9)) for n,q in enumerate([math.pi+.2+n*.46 for n in range(7)])]; J.lathe([(0,1.24),(.5,1.24),(.5,1.42),(.4,1.48),(0,1.48)],cs[(i+k+2)%7],k=20).se((0,0,1.55),(.12,.12,.12),'#fff6e0',k=10); inst(J.done(f'jar{k}{i}'),(x,2.85,z+.09),(0,0,0),1.)
    rbox('ct',(9,1.1,2.0),M('ctp','#7a4fd0'),None,(0,2.35,1.0),bev=.1); rbox('ctt',(9.3,1.35,.22),M('cream','#fff1d6'),None,(0,2.3,2.1),bev=.09)
    for i in range(-3,4): rbox('cp',(1.0,.1,1.4),M('ctp2','#9468e4'),None,(i*1.3,1.77,1.0),bev=.05,sub=1)
    world('#ffe6ee',.55); area((-4.5,-7,8.5),(0,0,2.2),3,1050,(1,.89,.74)); area((6,-6,5),(0,0,2.5),5,330,(.8,.88,1)); area((2.5,.5,9),(0,2.5,4),3,420,(1,.93,.85))
def tunnel(R=(4.6,5.4),y=(-20,34),col='#a3203f',c=(0,0,3.6),amt=.35,seed=2,sm=.45,rough=.38):
    n=60; m=70; v=[]; 
    for i in range(m+1):
        for j in range(n):
            a=2*math.pi*j/n; Y=y[0]+(y[1]-y[0])*i/m; q=1+amt*.16*noise.noise(Vector((math.cos(a)*1.6,math.sin(a)*1.6,Y*sm+seed)))+amt*.1*math.sin(Y*1.5); v.append((c[0]+R[0]*q*math.cos(a),Y,c[2]+R[1]*q*math.sin(a)))
    return mesh('tun',v,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m) for j in range(n)],clay('tun'+col,col,scale=.7,bump=.7,rough=rough))
def vessel():
    "inside a blood vessel, looking along it; middle of the tunnel is (0,y,3.6)"
    tunnel(rough=.7); ball('end',(6,.4,7),gloss('vend','#ff8a5a',.8,1.1),None,(0,33,3.6),lmp=0); world('#c23a4a',.45); area((-1.6,-10,5.6),(0,0,3.4),2.2,430,(1,.88,.78)); area((2.6,-8,1.2),(0,2,3.6),2.5,260,(1,.6,.6)); area((0,9,7.5),(0,3,3),3,520,(1,.72,.6)); area((0,22,7),(0,30,3),3,600,(1,.6,.45))
class Flow:
    "plain red cells streaming past in the background"
    def __init__(s,n=34,seed=3,rmin=2.3):
        me=IB().lathe([(0,-.12),(.5,-.2),(.82,-.24),(1,0),(.82,.24),(.5,.2),(0,.12)],'#e23a38',k=22).done('rbc'); r=random.Random(seed); s.o=[]
        for i in range(n): a=r.uniform(0,6.28); q=r.uniform(rmin,3.5); s.o.append((inst(me,(0,0,0),(0,0,0),r.uniform(.45,.75)),q*math.cos(a),q*1.15*math.sin(a),r.random(),[r.uniform(0,6) for _ in range(3)],r.uniform(.4,1.2)))
    def update(s,t,v=.12):
        for o,x,z,u,e,w in s.o: k=(u+t*v)%1; o.location=(x,24-34*k,3.6+z); o.rotation_euler=(e[0]+t*w,e[1]+t*w*.7,e[2]); o.hide_render=False
def gut(col='#e0709a'):
    "inside the guts: ribbed pink tunnel. Returns the water (Sea): update(z,t,amp)"
    tunnel((4.5,5.0),(-20,26),col,(0,0,3.8),.45,5,.5,.36)
    for i in range(9): n=33; y=-5+3.1*i; Tube('fold',.62,clay('fold','#ee8fb0',scale=.7),None,n=n).update([((4.35+.12*math.sin(j*1.9+i))*math.cos(2*math.pi*j/32),y+.2*math.sin(j*1.3+i*2),3.8+(4.85+.12*math.cos(j*2.3+i))*math.sin(2*math.pi*j/32)) for j in range(n)])
    ball('end',(6,.4,7),clay('gend','#7d2c5c'),None,(0,25,3.6),lmp=.02); world('#d8628e',.42); area((-2.2,-11,7.4),(0,0,3),2.2,700,(1,.9,.82)); area((2.8,-8,2.5),(0,2,3.6),2.5,260,(1,.7,.8)); area((0,8,8),(0,3,3),3,520,(1,.78,.8)); return Sea(9.6,30,-14,64)
def bathroom():
    "toilet at (0,.6): sit Benny with hip=(0,.35,1.95), feet (+-.45,-.75,.2)"
    M=clay
    for i in range(-5,6):
        for j in range(-4,4): rbox('t',(1.18,1.18,.16),M('t1','#f4efe2') if (i+j)%2 else M('tb','#3f7fc9'),None,(i*1.2,j*1.2,-.08),bev=.05,seg=2,sub=1)
    rbox('w',(16,.3,14),M('bw','#fbf4e4'),None,(0,3.6,6.9),bev=.05)
    for i in range(-5,6):
        for j in range(5): rbox('wt',(.98,.14,.98),M(('bt1','bt2')[(i+j)%2],('#7fd0dc','#93dbe4')[(i+j)%2]),None,(i*1.04,3.42,.6+j*1.04),bev=.05,seg=2,sub=1)
    rbox('rail',(12,.24,.26),M('bt3','#f08a4b'),None,(0,3.38,5.4),bev=.08); W_=M('por','#fdfaf2',rough=.2,bump=.15,var=.04)
    rbox('cis',(2.5,.95,1.9),W_,None,(0,2.6,3.0),bev=.25,seg=6); rbox('cil',(2.7,1.1,.26),W_,None,(0,2.6,4.05),bev=.1); ball('btn',(.22,.22,.1),M('metal','#cfd6de',rough=.25),None,(0,2.5,4.22),seg=18)
    ball('bowl',(1.12,1.35,1.2),W_,None,(0,.65,1.2),shape=lambda p:Vector((p.x*(.62+.38*max(-.4,min(1,p.z+.5))),p.y*(.7+.3*max(-.3,min(1,p.z+.5))),min(p.z,.32)))); rbox('foot',(1.1,1.5,.5),W_,None,(0,.9,.25),bev=.2,seg=5); inst(IB().torus(.86,.2,'#ffffff',(0,0,0),(0,0,0),.55,36).done('seat'),(0,.6,1.62),(0,0,0),1.).scale=(1.05,1.25,1)
    rbox('win',(2.4,.2,2.4),M('white','#f7f3ea'),None,(-2.3,3.35,7.6)); rbox('wg',(2.0,.14,2.0),gloss('frost','#bfe6ff',.5,.8),None,(-2.3,3.27,7.6),lmp=0); rbox('b1',(.12,.16,2.1),M('white','#f7f3ea'),None,(-2.3,3.2,7.6)); rbox('mat',(3.6,1.9,.14),M('bmat','#ffb12e',bump=1.),None,(0,-1.7,.06),bev=.06)
    Tube('hold',.06,M('metal','#cfd6de',rough=.25),None,n=2).update([(2.05,3.3,3.6),(2.05,2.3,3.6)]); pl=Tube('pls',.07,M('wood','#b9773f'),None,n=2); pl.update([(-2.35,2.2,.6),(-2.35,2.2,2.5)]); ball('plb',(.42,.42,.36),M('red','#d8352e'),None,(-2.35,2.2,.4),shape=lambda p:Vector((p.x,p.y,max(p.z,-.5))))
    world('#dff2ff',.55); area((-4.5,-7,9),(0,0,2.4),3,1000,(1,.9,.76)); area((6,-6,5),(0,0,2.5),5,330,(.8,.88,1)); area((2.5,1,9),(0,2.5,4),3,300,(1,.95,.88))
def roll(loc=(2.05,2.45,3.6),r=.46):
    g=empty('rl',None,loc); inst(IB().lathe([(.16,-.42),(1,-.42),(1.03,-.38),(1.03,.38),(1,.42),(.16,.42)],'#fffdf5',rot=(math.pi/2,0,0),k=24).lathe([(.17,-.43),(.22,-.43),(.22,.43),(.17,.43)],'#c9955c',rot=(math.pi/2,0,0),k=16).done('roll'),(0,0,0),(0,0,0),1.).parent=g; g.scale=(r,1,r); return g
def study():
    "candle-lit doctor's room, 1600s. Desk top z=1.9, y -2.1..-.7. Stand the doctor behind it at y=.4"
    M=clay; rbox('fl',(16,12,.2),M('oak','#7a4a2a'),None,(0,0,-.1)); rbox('w',(16,.3,13),M('pnl','#5d3a26'),None,(0,3.6,6.3))
    for i in range(-5,6): rbox('pn',(1.15,.16,3.2),M('pnl2','#74492f'),None,(i*1.4,3.4,2.2),bev=.07); rbox('pn',(1.15,.16,1.1),M('pnl2','#74492f'),None,(i*1.4,3.4,9.9),bev=.07)
    cs=['#b23a34','#2f7f6d','#d99a2b','#3f5fb0','#8a4a9a','#c96a3a']; r=random.Random(6)
    for sx in(-1,1):
        for j,z in enumerate((4.3,6.0,7.7)):
            rbox('sh',(2.9,.9,.16),M('wood2','#a8622f'),None,(sx*3.0,3.0,z),bev=.05); x=sx*3.0-1.3
            while x<sx*3.0+1.2:
                w=r.uniform(.2,.36); h=r.uniform(.95,1.35); c=r.choice(cs); o=rbox('bk',(w,.6,h),M('bk'+c,c),None,(x+w/2,2.9,z+.08+h/2),bev=.05,seg=2,sub=1); x+=w+.03
    # leaded window with the moon
    rbox('wf',(2.5,.24,3.6),M('wood2','#a8622f'),None,(0,3.35,7.0),bev=.1); rbox('wg',(2.1,.16,3.2),gloss('nsk2','#31509e',.4,.7),None,(0,3.25,7.0),lmp=0); ball('mn',(.42,.08,.42),gloss('moon','#fff0c2',.6,2),None,(.35,3.12,7.9))
    for i in range(-3,4):
        for s in(-1,1): Tube('ld',.025,M('dk','#23243a'),None,n=2).update([(max(-1.05,min(1.05,i*.62-s*1.05)),3.1,5.45),(max(-1.05,min(1.05,i*.62+s*1.05)),3.1,8.55)])
    rbox('dt',(6.4,1.8,.26),M('wood','#b9773f'),None,(0,-1.4,1.78),bev=.09); [rbox('dl',(.4,1.3,1.8),M('wood2','#a8622f'),None,(x,-1.3,.9),bev=.08) for x in(-2.6,2.6)]; rbox('df',(5.2,.2,1.2),M('wood2','#a8622f'),None,(0,-.8,1.1),bev=.07)
    fl=[]
    for x,y,h in((-2.35,-1.2,1.05),(-1.95,-1.0,.7),(2.45,-1.1,.9)): Tube('cd',.17,M('wax','#fff1cf'),None,n=2).update([(x,y,1.9),(x,y,1.9+h)]); ball('dp',(.3,.3,.08),M('buck','#ffd23c'),None,(x,y,1.95),seg=18); fl.append(ball('fm',(.1,.1,.22),gloss('flm','#ffb63a',.4,9),None,(x,y,2.15+h),seg=14,lmp=0))
    rbox('bko',(1.1,.8,.22),M('bk#b23a34','#b23a34'),None,(1.55,-1.35,2.02),bev=.06,rot=(0,0,.2)); rbox('bko2',(.95,.7,.2),M('bk#3f5fb0','#3f5fb0'),None,(1.5,-1.35,2.24),bev=.06,rot=(0,0,-.15))
    world('#4a3a5e',.5); area((-3.6,-6,6.5),(0,0,3),2,620,(1,.78,.5)); area((4.5,-6,5),(0,0,3),3,360,(1,.72,.5)); area((0,1.5,9),(0,0,3.5),2,300,(.6,.72,1)); return fl
class Toaster:
    "giant toaster, top at z=2.75. Put Benny in the front slot: b.root.location=(0,-.45,z) z 0 = in, 1.6 = popped up"
    def __init__(s):
        M=clay; rbox('ct',(30,14,.4),M('cnt','#e9dcc3',scale=.6),None,(0,1,-1.2),bev=.1); rbox('w',(20,.3,16),M('tw0','#fff3dc'),None,(0,5.6,6.5))
        for i in range(-4,5):
            for j in range(7): rbox('wt',(1.5,.16,1.5),M(('tw1','tw2')[(i+j)%2],('#4fb6a8','#62c5b5')[(i+j)%2]),None,(i*1.58,5.4,.2+j*1.58),bev=.07,seg=2,sub=1)
        R_=M('tst','#e2453b',rough=.22,bump=.2); rbox('tb',(6.1,3.3,3.6),R_,None,(0,0,.85),bev=.75,seg=8,lmp=.02); rbox('tch',(6.2,3.4,.5),M('chr','#dfe5ea',rough=.18,bump=.12,var=.03),None,(0,0,-.75),bev=.2,seg=5)
        rbox('ttp',(5.2,2.5,.16),M('chr','#dfe5ea',rough=.18,bump=.12,var=.03),None,(0,0,2.66),bev=.07); s.gl=gloss('slot','#ff6a1a',.6,1.0)
        for y in(-.55,.65): rbox('sl',(4.3,.78,.1),s.gl,None,(0,y,2.72),bev=.04,lmp=0)
        for x in(-1.8,-.9,0,.9,1.8): rbox('gr',(.09,2.0,.1),M('dk','#23243a'),None,(x*1.05,.05,2.80),bev=.03,sub=1)
        [ball('ft',(.4,.4,.3),M('dk','#23243a'),None,(x,-1.1,-1.0),seg=16) for x in(-2.3,2.3)]; s.lv=rbox('lv',(.5,.7,.3),M('dk','#23243a'),None,(3.3,-.3,2.0),bev=.12); rbox('lvs',(.1,.16,2.2),M('dk','#23243a'),None,(3.06,-.3,1.1),bev=.04)
        [ball('kd',(.07,.05,.07),M(('dk','red')[i>4],('#23243a','#d8352e')[i>4]),None,(1.9+.66*math.sin(-1.9+i*.633),-1.66,.35+.66*math.cos(-1.9+i*.633)),seg=10) for i in range(7)]; ball('kn',(.46,.2,.46),M('kncr','#fff3dc',rough=.18,bump=.12,var=.03),None,(1.9,-1.72,.35),seg=24); s.kn=rbox('knm',(.13,.14,.46),M('dk','#23243a'),None,(1.9,-1.94,.45),bev=.03,sub=1)
        s.sm=puff(18,'#8d7f86',.4,7); s.L=area((0,-.6,2.9),(0,-.6,8),2.4,0,(1,.45,.12)); world('#ffe9cf',.52); area((-4.5,-8,9),(0,0,3),3,1050,(1,.88,.7)); area((6,-7,5),(0,0,3),5,330,(.8,.88,1)); area((2,2,10),(0,3,4),3,360,(1,.93,.85))
    def update(s,down,heat):
        s.lv.location.z=2.0-1.5*down; s.L.data.energy=420*heat; nd=s.gl.node_tree.nodes['Principled BSDF']; nd.inputs['Emission Strength'].default_value=.05+4*heat; nd.inputs['Base Color'].default_value=srgb('#3a1a14') if heat<.2 else srgb('#ff6a1a')
def slice_(parent=None,sc=1.):
    "slice of bread with its own colours: tint(('brd','brc'),...) toasts it. Never tint Benny's skin instead"
    g=empty('slc',parent); g.scale=(sc,)*3; n=44; p=lambda q:math.copysign(abs(q)**.45,q)
    for nm,k,y0,y1,c in(('brc',1.,-.17,.17,'#d9a45e'),('brd',.87,-.215,.215,'#fbecc9')):
        P=[(p(math.cos(2*math.pi*i/n))*(1.0+.13*max(0,math.sin(2*math.pi*i/n)))*k,p(math.sin(2*math.pi*i/n))*.95*k) for i in range(n)]; v=[Vector((x*q,y,z*q)) for y,q in((y0,.96),(y0+.05,1),(y1-.05,1),(y1,.96)) for x,z in P]
        mesh(nm,lump(v,.02,2,3),[tuple(range(n)),tuple(range(4*n-1,3*n-1,-1))]+[(r*n+i,(r+1)*n+i,(r+1)*n+(i+1)%n,r*n+(i+1)%n) for r in range(3) for i in range(n)],clay(nm,c,scale=.8,bump=.9),g,smooth=False)
    return g
def cake(parent=None,cut=False):
    b=IB().lathe([(0,0),(1.55,0),(1.6,.06),(1.6,.1),(.0,.12)],'#e8f4ff',k=40).lathe([(0,.1),(1.2,.1),(1.26,.2),(1.26,.85),(1.2,.92),(0,.92)],'#ff9ec4',k=40).lathe([(0,.9),(.8,.9),(.85,.98),(.85,1.5),(.8,1.56),(0,1.56)],'#fff1d6',k=36)
    [b.se((1.24*math.cos(i*.449),1.24*math.sin(i*.449),.88-.1*(i%2)),(.2,.14,.2),'#fff6ee',k=10) for i in range(14)]; [b.se((.83*math.cos(i*.628),.83*math.sin(i*.628),1.5),(.17,.13,.18),'#ff5a8a',k=10) for i in range(10)]; b.se((0,0,1.72),(.2,.2,.19),'#e0202a',k=14)
    o=inst(b.done('cake'),(0,0,0),(0,0,0),1.)
    if parent: o.parent=parent
    return o
def party():
    "birthday party: long table top z=1.72 (y -1.9..-.3) in front of Benny, who stands at y=.5. Returns balloons"
    M=clay; rbox('fl',(16,12,.2),M('pfl','#c98a4b'),None,(0,0,-.1)); rbox('w',(16,.3,14),M('pw','#3a78d8'),None,(0,3.6,6.9)); r=random.Random(9)
    for i in range(40): c=('#5a93ea','#ffd23c','#ff7fb0')[i%3]; ball('sp',(.13,.05,.13),M('pd'+c,c),None,(-5+(i%8)*1.4+.7*((i//8)%2),3.42,1.2+(i//8)*2.2),seg=12)
    bunting(3.0,9.2,5.0,15,.9); B=[]
    for i,(x,z,c) in enumerate(((-3.1,6.6,'#ff5a4a'),(-2.3,7.7,'#ffd23c'),(3.0,6.9,'#5ddb6a'),(2.2,7.9,'#ff7fb0'),(-3.5,5.0,'#a06af0'),(3.5,5.2,'#ff8a3a'))):
        g=empty('bl',None,(x,2.5,z)); ball('ba',(.62,.62,.76),gloss('bal'+c,c,.15),g,seg=28,lmp=0); t=Tube('bs',.02,M('white','#f7f3ea'),g,n=3); t.update([(0,0,-.75),(.1,0,-2),(0,0,-3.4)]); B.append((g,x,z))
    rbox('tb',(8,1.7,.24),M('cloth','#fff6ea'),None,(0,-1.1,1.6),bev=.08)
    for i in range(-6,7): ball('sc',(.33,.09,.42),M(('cl1','cl2')[i%2],('#ff7fb0','#fff6ea')[i%2]),None,(i*.62,-1.92,1.42),seg=18)
    rbox('tc',(7.6,.2,1.4),M('cl3','#e86a9c'),None,(0,-1.75,.75),bev=.06)
    world('#cfe2ff',.55); area((-4.5,-7,8.5),(0,0,2.4),3,1050,(1,.88,.7)); area((6,-6,5),(0,0,2.5),5,340,(.82,.88,1)); area((2.5,.5,9),(0,2.5,4),3,420,(1,.93,.85)); return B
def bob(B,t):
    for i,(g,x,z) in enumerate(B): g.location.z=z+.12*math.sin(t*1.8+i*1.7); g.rotation_euler=(0,.05*math.sin(t*1.5+i),0)
