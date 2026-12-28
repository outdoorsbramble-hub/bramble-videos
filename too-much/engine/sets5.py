"""Sets, characters and props from ep06 on.  from sets5 import *   (pulls in everything older)
SPK() clay speaker mesh, 1 wide, 1 tall, .7 deep, cone facing -y   Speakers(pos,s,...).update(T,t0,dt) one per position, dropping in and pumping to the beat
beat(t) 1 on each beat then fading   Woofer() giant cone lying on its back at the origin   Rings(n) clay sound rings
concert(crowd) night festival seen from the stage   earhall() inside the inner ear   canal() ear canal, Drum() the eardrum   xray() X-ray screen with Lungs   space() stars, Planet() covered in speakers
HairCell(seed) .pose(...)   Chicken() .pose(...)   Sailor()   volcano() returns (sea, smoke, lava light)   muffs(head) ear defenders   sign(lines) board with clay letters"""
from sets4 import *
BT=60/126
def beat(t,p=5.): return math.exp(-p*((t/BT)%1))
CB=('#5b2fc9','#1f9db3')
def SPK(v=0,face=True):
    k='spk%d'%v
    if k in D.meshes: return D.meshes[k]
    b=IB(); q=UP; c=CB[v%2]
    b.se((0,0,0),(.49,.35,.49),c,.22,k=28)
    b.lathe([(.385,.33),(.385,.385),(.35,.40),(.32,.385)],'#ffd23c',(0,0,-.09),q,28).lathe([(.325,.39),(.27,.385),(.13,.345),(.12,.34)],'#2a2440',(0,0,-.09),q,28).lathe([(.13,.34),(.12,.375),(.07,.40),(0,.405)],'#ff5a4a',(0,0,-.09),q,20)
    b.lathe([(.105,.33),(.105,.38),(.08,.385),(.07,.36),(0,.37)],'#ffd23c',(.0,0,.375),q,18)
    return b.done(k)
class Speakers:
    "pos: list of centres; s size; faces the camera unless rz. Drops in from `drop` above, lands with a squash"
    def __init__(s,pos,sc=1.,rz=0.,alt=None,rot=None):
        s.p=[Vector(p) for p in pos]; s.sc=sc; s.rot=rot or [(0,0,rz)]*len(pos); alt=alt or (lambda i:i%2); s.o=[inst(SPK(alt(i)),(0,0,-60),s.rot[i],1.) for i in range(len(pos))]
    def update(s,T,t0=-9,dt=0.,drop=6.,t=None,amp=.06,fall=.3,order=None):
        for i,o in enumerate(s.o):
            n=order[i] if order else i; q=(T-t0-n*dt)/fall
            if q<=0: o.hide_render=True; continue
            o.hide_render=False; h=drop*max(0,1-q*q); sq=1-.28*math.exp(-(q-1)*4)*math.cos((q-1)*5) if q>1 else 1.; a=1+(amp*beat(t if t is not None else T) if q>1 else 0)
            o.location=s.p[i]+Vector((0,0,h-(1-sq)*.5*s.sc)); o.scale=(s.sc*a/math.sqrt(sq),s.sc*a,s.sc*a*sq)
def wall(nx,nz,dx,c): return [(c[0]+(i-(nx-1)/2)*dx,c[1],c[2]+j*dx) for j in range(nz) for i in range(nx)]
class Woofer:
    "giant speaker lying on its back; cone centre at the origin, rim radius R"
    def __init__(s,R=2.6,loc=(0,0,0),rot=(0,0,0)):
        M=clay; s.R=R; s.g=empty('wfg',None,loc); s.g.rotation_euler=rot; rbox('wfb',(R*2.5,R*2.5,1.2),M('spkb','#5b2fc9'),s.g,(0,0,-.75),bev=.3,seg=6)
        inst(IB().torus(R,.24,'#ffd23c',k=60).done('wrim'),(0,0,0),(0,0,0),1.).parent=s.g; [ball('scr',(.15,.15,.09),M('metal','#e8e6df'),s.g,((R+.0)*math.cos(a)*1.17,(R)*math.sin(a)*1.17,-.12),seg=14) for a in [math.pi/4+i*math.pi/2 for i in range(4)]]
        ball('wbk',(R*.98,R*.98,.05),M('dk','#23243a'),s.g,(0,0,-.13),seg=40); s.c=empty('cone',s.g); inst(IB().torus(R*.86,.2,'#4a3f70',(0,0,-.02),k=54).lathe([(R*.8,.0),(R*.55,-.04),(R*.34,-.07),(R*.3,-.08)],'#3d3468',k=54).torus(R*.6,.06,'#7a6bb0',(0,0,.0),k=50).done('wcone'),(0,0,0),(0,0,0),1.).parent=s.c; ball('cap',(R*.36,R*.36,R*.2),M('cap','#ff5a4a',rough=.3),s.c,(0,0,-.05),seg=40)
    def update(s,p): s.c.location.z=.26*p+.05; s.c.scale=(1,1,1+.35*p)
class Rings:
    "sound rings travelling up (or along dir)"
    def __init__(s,n=4,col='#7fe8ff',r=.075,seg=56):
        m=gloss('ring'+col,col,.35,.9); me=[]; s.o=[]
        for i in range(n):
            t=Tube('rg',r,m,None,n=33); t.update([(math.cos(j*math.pi/16),math.sin(j*math.pi/16),0) for j in range(33)]); s.o.append(t.o)
    def update(s,t,rate=1.6,z0=.2,z1=8,r0=1.2,r1=3.2,at=(0,0,0),rot=(0,0,0),show_=True):
        R=Euler(rot).to_matrix(); n=len(s.o)
        for i,o in enumerate(s.o):
            u=(t*rate/n+i/n)%1; o.hide_render=not show_ or u<.02; r=(r0+(r1-r0)*u); o.rotation_euler=rot; o.location=Vector(at)+R@Vector((0,0,z0+(z1-z0)*u)); o.scale=(r,r,max(.05,1.2*(1-u*.8)))
def crowd(rows=5,y0=6.,seed=4,z0=.0,n=9):
    r=random.Random(seed); cs=['#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a','#ff8a3a','#8a62e0']; P=[]
    for row in range(rows):
        for i in range(n+row):
            x=(i-(n+row-1)/2)*1.05+r.uniform(-.12,.12); c=r.choice(cs); g=empty('cw',None,(x,y0+row*1.25,z0+row*.45)); ball('cb',(.4,.32,.62),clay('cr'+c,c),g,(0,0,.4),seg=14); k=r.randrange(3); S=clay('sk%d'%k,('#f2b48c','#8a5432','#d99a6b')[k]); ball('ch',.33,S,g,(0,0,1.25),seg=16); ball('chh',(.35,.34,.24),clay('hr%d'%(i%4),('#3a2418','#f0701a','#2a2a3a','#d9a441')[i%4]),g,(0,.05,1.43),seg=14)
            for sx in(-1,1):
                if r.random()<.75: a=Tube('ca',.09,clay('cr'+c,c),g,n=2); a.update([(sx*.36,0,.7),(sx*.5,-.05,1.6)]); ball('chd',.12,S,g,(sx*.5,-.05,1.7),seg=10)
            P.append((g,r.uniform(0,.25),z0+row*.45))
    return P
def jump(P,t,a=.35):
    for g,d,z in P: g.location.z=z+a*abs(math.sin(math.pi*((t+d*.6)/BT/2)))
def concert(cr=True,rows=5,wl=False):
    "night festival seen from the back of the stage: Benny at the origin, crowd behind him"
    M=clay; rbox('stg',(16,9,.3),M('stage','#7a4a8f',bump=.6),None,(0,-1.5,-.15),bev=.05); [rbox('pl',(16,.07,.04),M('stg2','#5d3672'),None,(0,-5+i*1.1,.01),bev=.02,sub=1) for i in range(8)]
    rbox('gr',(60,40,.3),M('fgr','#28407a'),None,(0,22,-1.6)); P=crowd(rows,5.2,z0=-1.2) if cr else []
    stars(45,26); ball('mn',(1.1,.3,1.1),gloss('moon','#fff0c2',.6,2),None,(-3.6,25,15.5),lmp=.02)
    for sx in(-1,1):
        Tube('tr',.12,M('metal','#cfd6de',rough=.25),None,n=2).update([(sx*4.1,3.4,-.5),(sx*4.1,3.4,11.5)])
        for i in range(4): c=('#ff5a8a','#ffd23c','#3fd0ff','#7dff8a')[i]; ball('lp',(.34,.3,.34),gloss('lp'+c,c,.3,1.6),None,(sx*3.9,3.0,5.2+i*1.6),seg=18,lmp=0)
    for i in range(12): x=-7+i*1.25; ball('hl',(1.6,.6,1.1+.5*(i%3)),M('far','#1c2f63'),None,(x,20,-.6),seg=18)
    world('#23307c',.75); area((-4,-7,8),(0,0,3),3,900,(1,.72,.86)); area((5,-6,5),(0,0,3),3.5,520,(.55,.8,1)); area((0,-1.0,10) if wl else (0,3.5,9),(0,0,3.2),3,300 if wl else 620,(1,.8,.5)); area((0,1,10),(0,9,0),5,900,(1,.6,.85)); return P
# ---------- inside the ear
class HairCell:
    "tall cell with a face and a tuft of stiff hairs joined by yellow threads. base at loc"
    def __init__(s,seed=1,col='#ff9f6b'):
        s.g=empty('hc'); s.M=clay('hcell'+col+str(seed),col,rough=.4); s.b=ball('hcb',(.86,.72,1.45),s.M,s.g,(0,0,1.4),seg=48,shape=lambda p:Vector((p.x*(1+.12*math.cos(p.z*3)),p.y*(1+.1*math.cos(p.z*3)),max(-1,min(.97,p.z))))); s.f=Face(s.g,(0,-.64,1.45),.66,s.M,gap=.46,browc='#8a2f4a'); s.f.m['open'].location.y=-.26; s.f.m['open'].rotation_euler=(-.18,0,0)
        s.h=[Tube('hr',.12,clay('hhair','#fff0c9'),s.g,n=3,radii=[.9,1,1.05]) for _ in range(5)]; s.th=[Tube('thr',.06,gloss('thr','#ffe04a',.4,1.8),s.g,n=2) for _ in range(8)]
    def pose(s,loc=(0,0,0),rot=(0,0,0),sq=1.,sway=0.,snap=0.,wilt=0.,sc=1.,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.f.pose(**f); T=[]
        for i,h in enumerate(s.h):
            x=(i-2)*.36; L=.95+.16*i; a=sway+wilt*(1.9 if i>=2 else -1.9)+.12*snap*((-1)**i); m=(x+math.sin(a*.45)*L*.5,-.05,2.7+math.cos(a*.45)*L*.5); e=(m[0]+math.sin(a)*L*.5,-.05-.15*wilt,m[2]+math.cos(a)*L*.5); h.update([(x,-.05,2.6),m,e]); T.append((Vector((x,-.05,2.6)),Vector(m),Vector(e)))
        for i in range(4):
            for j in(0,1):
                th=s.th[i*2+j]; p=T[i][1].lerp(T[i][2],.35+.6*j); q=T[i+1][1].lerp(T[i+1][2],.2+.55*j); u=max(0,min(1,snap*8-(i*2+j)*.9)); th.o.hide_render=u>=1 or wilt>.3; c=(p+q)/2; w=1-u*.0; d=Vector((0,0,-.35*u))
                th.update([p,p.lerp(q,1-.75*u)+d])
def earhall():
    "inside the inner ear: teal-violet cave, warm floor"
    tunnel((5.2,6.0),(-20,30),'#2f7f8f',(0,0,4.2),.5,9,.4,.5); ball('efl',(9,14,1.6),clay('efl','#c8527a',scale=.6,bump=.8),None,(0,2,-1.35),seg=60,lmp=.04)
    for i in range(6): n=33; y=2+4.2*i; Tube('efo',.42,clay('efo','#3f9dab',scale=.7),None,n=n).update([((4.9)*math.cos(2*math.pi*j/32),y,4.2+5.6*math.sin(2*math.pi*j/32)) for j in range(n)])
    ball('end',(6,.4,7),clay('eend','#3a2a6e'),None,(0,29,4),lmp=0); world('#4a6fb0',.5); area((-3.0,-10,8),(0,0,3),2.4,760,(1,.88,.76)); area((3.2,-9,2.5),(0,1,3),2.5,260,(.7,.85,1)); area((0,7,8.5),(0,3,2),3,560,(1,.8,.6))
def canal():
    tunnel((3.6,4.4),(-16,12),'#ef9a78',(0,0,3.7),.4,4,.4,.5); r=random.Random(2)
    for i in range(26): a=r.uniform(0,6.28); y=r.uniform(-7,3); Tube('eh',.035,clay('hr1','#f0701a'),None,n=3).update([(3.6*math.cos(a),y,3.7+4.4*math.sin(a)),(3.1*math.cos(a+.05),y-.2,3.7+3.8*math.sin(a+.05)),(2.8*math.cos(a+.16),y-.5,3.7+3.4*math.sin(a+.16))])
    ball('end',(5,.4,6),clay('cend','#3a1230'),None,(0,9.5,3.7),lmp=0); world('#ff9a86',.45); area((-1.5,-10,6),(0,3,3.6),2.2,520,(1,.9,.8)); area((2.4,-8,1.6),(0,3,3.6),2,200,(1,.75,.65))
class Drum:
    "eardrum: thin skin across the canal at y. push -1..1 bends it, burst 0..1 opens it in flaps like a paper drum"
    def __init__(s,y=3.4,R=(3.35,4.1),c=(0,0,3.7)):
        s.y,s.R,s.c=y,R,c; s.n=10; s.m=[]; M=clay('drum','#ffcfa6',rough=.35,bump=.7); a=8; nr=10; s.seg=a
        for k in range(s.n):
            f=[(i*(a+1)+j,i*(a+1)+j+1,(i+1)*(a+1)+j+1,(i+1)*(a+1)+j) for i in range(nr) for j in range(a)]; o=mesh('dr',[(0,0,0)]*((nr+1)*(a+1)),f,M); s.m.append(o); o.modifiers.new('s','SOLIDIFY').thickness=.09
        s.nr=nr; t=Tube('drr',.3,clay('drr','#e8806a'),None,n=33); t.update([(c[0]+R[0]*1.02*math.cos(2*math.pi*j/32),y,c[2]+R[1]*1.02*math.sin(2*math.pi*j/32)) for j in range(33)])
    def update(s,push=0.,burst=0.,t=0.):
        jr=random.Random(3)
        for k,o in enumerate(s.m):
            co=[]; w=2*math.pi/s.n; zz=jr.uniform(-.12,.12)
            for i in range(s.nr+1):
                r=i/s.nr
                for j in range(s.seg+1):
                    u=j/s.seg; ang=w*(k+u); 
                    if burst>0: q=1-r; tip=(1-abs(u-.5)*2)**.6; rr=1-q*(1-burst*.62)*1.; y=s.y+burst*(2.2*q+.7*q*q)+.1*math.sin(t*20+k)*q*burst; ang=w*(k+.5+(u-.5)*(1-.45*burst*q))+zz*q*burst; r_=rr
                    else: r_=r; y=s.y+push*1.7*(1-r*r)+.05*math.sin(r*14-t*30)*abs(push)
                    co.append((s.c[0]+s.R[0]*r_*math.cos(ang),y,s.c[2]+s.R[1]*r_*math.sin(ang)))
            o.data.vertices.foreach_set('co',np.asarray(co,np.float32).ravel()); o.data.update()
# ---------- lungs
class Lung:
    def __init__(s,sx,parent=None):
        s.sx=sx; s.g=empty('lg',parent); s.M=clay('lung','#ff8fa6',rough=.4); ball('lgb',(.62,.42,1.0),s.M,s.g,seg=44,shape=lambda p:Vector((p.x*(1-.28*p.z)+sx*.10*(1-p.z),p.y,p.z+.12*p.x*sx*-1))); s.f=Face(s.g,(sx*.05,-.36,-.12),.42,s.M,gap=.44,browc='#b8385a')
        s.pl=empty('lpl',s.g,(sx*.2,-.40,.42)); rbox('pl1',(.62,.09,.24),clay('plas','#f3c79a'),s.pl,bev=.05,sub=2); rbox('pl2',(.2,.07,.2),clay('white','#f7f3ea'),s.pl,(0,-.05,0),bev=.03,sub=1); s.pl.rotation_euler=(0,.5,0)
    def pose(s,loc,sc=1.,sq=1.,rot=(0,0,0),pl=0.,wd=1.,**f): s.g.location=loc; s.g.scale=(sc*wd,sc*wd,sc*sq); s.g.rotation_euler=rot; s.f.pose(**f); show(s.pl,pl>.02); s.pl.scale=(max(.01,pl),)*3
def xray(bare=False):
    "clinic tent: X-ray screen in front of Benny (screen centre (0,-1.25,2.35), 3.0 x 2.9). Benny stands at y=.2"
    M=clay
    if not bare:
        rbox('fl',(16,12,.2),M('xfl','#f2b84b'),None,(0,0,-.1)); rbox('w',(16,.3,14),M('xw','#2f9e8f'),None,(0,3.6,6.9)); [rbox('wp',(.9,.12,14),M('xw2','#3fb3a3'),None,(-6.3+i*1.8,3.42,6.9),bev=.05) for i in range(8)]
        rbox('cr1',(1.5,.14,.5),M('red','#d8352e'),None,(2.7,3.3,7.4),bev=.07); rbox('cr2',(.5,.14,1.5),M('red','#d8352e'),None,(2.7,3.28,7.4),bev=.07); ball('crb',(1.15,.1,1.15),M('white','#f7f3ea'),None,(2.7,3.4,7.4),seg=30)
    g=empty('xr',None,(0,-1.25,1.95)); g.scale=(.88,)*3; rbox('xf',(3.5,.34,3.3),M('xfr','#e8e2d4'),g,bev=.2,seg=5); rbox('xs',(3.05,.12,2.85),gloss('xsc','#10307a',.5,.55),g,(0,-.17,0),bev=.05,lmp=0); R_=gloss('xrb','#a9d8ff',.6,.8)
    for i in range(4):
        for sx in(-1,1): Tube('xrr',.055,R_,g,n=4,radii=[1,1,1,.7]).update([(sx*.12,-.27,1.02-.52*i),(sx*.7,-.27,1.18-.52*i),(sx*1.18,-.27,.94-.52*i),(sx*1.3,-.27,.62-.52*i)])
    Tube('xsp',.1,R_,g,n=2).update([(0,-.27,1.3),(0,-.27,-1.3)]); [rbox('xl',(.24,.3,2.6),M('metal2','#8794a8'),None,(x,-1.15,.2),bev=.06) for x in(-1.3,1.3)]
    if bare: return g
    world('#d8f2ea',.5); area((-4.5,-7,9),(0,0,2.6),3,1000,(1,.9,.76)); area((6,-6,5),(0,0,2.6),5,330,(.8,.88,1)); area((2.5,1,9),(0,2.5,4),3,320,(1,.95,.88)); return g
# ---------- characters
class Chicken:
    "sc=1 is about 2.6 tall. pose(loc,rot,sc,sq,head=(rx,ry,rz),hz,look,lid,beak,flap,shades)"
    def __init__(s,parent=None):
        s.r=empty('chk',parent); Wm=clay('chw','#fff4e2',bump=.8); R_=clay('comb','#e5322d'); O=clay('dko','#ff9a1f',rough=.4)
        ball('cb',(.95,1.15,.88),Wm,s.r,(0,.2,1.15),seg=48,shape=lambda p:Vector((p.x,p.y,p.z+.45*max(0,p.y-.3)**1.4)))
        for i in range(5): t=Tube('ct',.2,Wm,s.r,n=3,radii=[1.2,1.1,.5]); a=(i-2)*.32; t.update([(a*.3,1.0,1.6),(a*.9,1.45,2.0+.1*(2-abs(i-2))),(a*1.6,1.6,2.45+.12*(2-abs(i-2)))])
        s.w=[ball('cw',(.2,.7,.5),clay('chw2','#ffe3bd',bump=.8),s.r,(sx*.92,.25,1.25),seg=28) for sx in(-1,1)]
        s.h=empty('chh',s.r,(0,-.45,1.75)); ball('chn',(.52,.5,.8),Wm,s.h,(0,.05,.1),seg=30); ball('chd',(.62,.58,.6),Wm,s.h,(0,-.05,.75),seg=36); s.f=Face(s.h,(0,-.46,.72),.44,Wm,gap=.52,browc='#c9975a')
        for i,(y,z,q) in enumerate(((-.32,1.36,.17),(-.08,1.48,.22),(.2,1.42,.19))): ball('cmb',(.11,q,q*1.25),R_,s.h,(0,y,z),seg=18)
        ball('bk',(.17,.34,.13),O,s.h,(0,-.72,.62),seg=22,shape=lambda p:Vector((p.x*(1+.5*p.y),p.y,p.z*(1+.5*p.y)))); s.lo=empty('cbl',s.h,(0,-.55,.55)); ball('bkl',(.13,.26,.07),clay('dko2','#e8620f'),s.lo,(0,-.14,-.03),seg=18); s.wt=[ball('wtl',(.1,.09,.2),R_,s.h,(sx*.1,-.62,.34),seg=16) for sx in(-1,1)]
        s.lg=[Tube('clg',.075,O,s.r,n=2) for _ in(0,1)]; s.ft=[ball('cft',(.26,.34,.07),O,s.r,seg=18) for _ in(0,1)]; s.gl=empty('cgl',s.h,(0,-.74,.86)); K=gloss('shade','#14121c',.06)
        for x in(-.26,.26): ball('ln',(.27,.09,.2),K,s.gl,(x,0,0),seg=26,lmp=0)
        rbox('br',(.2,.07,.07),K,s.gl,(0,-.02,.05),bev=.03); s.pose()
    def pose(s,loc=(0,0,0),rot=(0,0,0),sc=1.,sq=1.,head=(0,0,0),hz=0.,hy=0.,beak=0.,flap=0.,shades=0,step=(0,0),**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.h.location=(0,-.45+hy,1.75+hz); s.h.rotation_euler=head; s.lo.rotation_euler=(.7*beak,0,0); f.setdefault('lid',.12); s.f.pose(mouth='none',**f); show(s.gl,bool(shades))
        for i,w in enumerate(s.w): sx=(-1,1)[i]; w.rotation_euler=(0,sx*-1.1*flap,0); w.location=(sx*(.92+.25*flap),.25,1.25+.3*flap)
        for i in(0,1): sx=(-1,1)[i]; z=step[i]; s.lg[i].update([(sx*.36,.2,.5),(sx*.4,-.05,.1+z)]); s.ft[i].location=(sx*.4,-.18,.07+z)
class Sailor:
    def __init__(s,skin=0,seed=1):
        s.r=empty('sl'); W_=clay('white','#f7f3ea'); N=clay('navy','#24459a'); S=clay('sk%d'%skin,('#f2b48c','#8a5432','#d99a6b')[skin]); s.S=S
        ball('sb',(.62,.5,.85),N,s.r,(0,0,.75),seg=36); [Tube('ss',.05,W_,s.r,n=5).update([(-.56,-.2,z),(-.35,-.47,z),(0,-.56,z),(.35,-.47,z),(.56,-.2,z)]) for z in(.6,.85,1.1)]
        s.h=empty('sh',s.r,(0,0,2.05)); ball('shd',(.68,.62,.66),S,s.h,seg=40); s.f=Face(s.h,(0,-.5,.0),.5,S,gap=.48,browc=('#8a5a2a','#1a1010','#5a3018')[skin]); inst(IB().lathe([(0,0),(.62,0),(.66,.12),(.6,.2),(.52,.22),(.74,.42),(.7,.52),(0,.56)],'#f7f3ea',k=30).torus(.62,.05,'#24459a',(0,0,.1)).done('cap'),(0,.04,.36),(0,0,0),1.05).parent=s.h
        if skin!=1: ball('bd',(.5,.3,.34),clay('brd%d'%skin,('#c98a4b','#1a1010','#5a3018')[skin]),s.h,(0,-.36,-.5),seg=24)
        s.a=[Tube('sa',.14,N,s.r,n=3) for _ in(0,1)]; s.hd=[ball('sh',.17,S,s.r,seg=16) for _ in(0,1)]
    def pose(s,loc,rot=(0,0,0),sc=1.,cover=1.,shake=0.,**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc,)*3; s.h.rotation_euler=(0,.1*shake,.05*shake); s.f.pose(**f)
        for i,sx in enumerate((-1,1)): h=Vector((sx*.95,-.3,.55)).lerp(Vector((sx*.76,-.12,2.05)),cover); m=Vector((sx*1.05,-.2,.75)).lerp(Vector((sx*1.45,-.1,1.35)),cover); s.a[i].update([(sx*.5,0,1.3),m,h]); s.hd[i].location=h
def boat():
    "wooden steamer's bow rail: deck top z=0, x -4..4"
    g=empty('bt'); rbox('dk',(9,3.4,.5),clay('wood','#b9773f'),g,(0,0,-.25)); [rbox('dkp',(9,.06,.04),clay('wood2','#a8622f'),g,(0,-1.4+i*.55,.02),bev=.02,sub=1) for i in range(6)]; rbox('hl',(9,.4,2.4),clay('hull','#c23a34'),g,(0,-1.75,-1.35),bev=.1); rbox('hl2',(9.1,.5,.25),clay('white','#f7f3ea'),g,(0,-1.78,-.2),bev=.08)
    [Tube('rlp',.07,clay('white','#f7f3ea'),g,n=2).update([(x,1.45,0),(x,1.45,1.25)]) for x in [-3.9+i*1.3 for i in range(7)]]; [Tube('rl',.06,clay('white','#f7f3ea'),g,n=2).update([(-4.4,1.45,z),(4.4,1.45,z)]) for z in(.65,1.25)]; return g
def volcano():
    "sea with an erupting volcano far away. returns (sea, puffs, ring)"
    sea=Sea(70,60,-9,90); M=clay; ball('vc',(5.2,3,6.6),M('vol','#6a4668',scale=.5,bump=.9),None,(0,34,-.6),seg=60,lmp=.05,shape=lambda p:Vector((p.x*(1-max(0,p.z))**.55 if p.z<.86 else p.x*.34,p.y,min(p.z,.86)))); L=gloss('lava','#ff6a1a',.5,5); ball('lv',(1.35,.8,.3),L,None,(0,33,5.05),seg=20)
    for x0,x1 in((-.5,-1.7),(.4,1.2),(1.0,2.9)): Tube('lvs',.2,L,None,n=4).update([(x0,31.6,5.0),(x0*1.3,31.3,3.9),((x0+x1)/2*1.2,31.0,2.6),(x1*1.2,30.9,1.2)])
    r=random.Random(3); P=[(ball('sm',r.uniform(1.0,1.9),clay(('smk','smk2')[i%2],('#5d4a6e','#8a6a86')[i%2]),None,seg=18,lmp=.09),r.uniform(-1,1),r.random(),r.uniform(.8,1.3)) for i in range(30)]
    ring=Tube('shr',.35,gloss('ring#ffffff','#ffffff',.4,1.2),None,n=33); world('#ff8a5e',.8); area((-5,-8,9),(0,0,2.4),3,850,(1,.8,.6)); area((6,-6,5),(0,0,3),4,380,(.75,.72,1)); area((0,26,16),(0,32,4),6,3500,(1,.55,.3)); return sea,P,ring
def smoke(P,t,q=1.):
    for o,a,u,v in P: k=(u+t*.10*v)%1; o.location=(a*(1.0+4.2*k**1.3)*1.2,34+a,5.2+11.5*k**.8*q); s=.55+1.25*k; o.scale=(s,s,s)
def space():
    stars(80,24,5); stars(60,20,9); world('#141a4a',.7); area((-6,-9,10),(0,0,3),3,1700,(1,.88,.72)); area((6,-6,1),(0,0,3),4,420,(.6,.7,1)); area((2,6,9),(0,0,4),3,700,(1,.6,.9))
class Planet:
    "earth (radius R) with n speakers standing all over it"
    def __init__(s,R=2.3,n=330,sc=.42):
        s.g=empty('pln'); ball('pl',R,clay('oce','#2f8fe0',rough=.4),s.g,seg=64,lmp=.006); r=random.Random(5)
        for th,ph,q in((.4,1.2,.9),(1.5,1.7,.8),(2.6,1.0,1.),(3.9,1.6,.9),(5.2,1.1,.85),(4.6,2.2,.7),(.9,2.3,.6)): d=Vector((math.sin(ph)*math.cos(th),math.sin(ph)*math.sin(th),math.cos(ph))); ball('ld',(q*R/2.3,q*R/2.3,.35*R/2.3),clay('land','#5fc04e',bump=.8),s.g,d*(R-.12*R/2.3),seg=26,lmp=.12).rotation_euler=d.to_track_quat('Z','Y').to_euler()
        s.s=[]
        for i in range(n):
            z=1-2*(i+.5)/n; q=math.sqrt(1-z*z); a=i*2.39996; d=Vector((q*math.cos(a),q*math.sin(a),z)); o=inst(SPK(i%2),d*(R+.12*sc),(0,0,0),sc); o.parent=s.g; m=(-d).to_track_quat('Y','Z') if abs(z)<.98 else (-d).to_track_quat('Y','X'); o.rotation_euler=m.to_euler(); s.s.append((o,d,r.random()))
        s.R=R; s.sc=sc
    def update(s,loc,rz,t,grow=1.):
        s.g.location=loc; s.g.rotation_euler=(.25,0,rz)
        for o,d,u in s.s: q=back((grow*1.4-u*.9)/.25) if grow<1 else 1; o.scale=(max(.001,s.sc*q*(1+.10*beat(t))),)*3; o.location=d*(s.R+.10*s.sc+.05*beat(t)); o.hide_render=q<=.01
def muffs(b,col='#ffd23c'):
    g=empty('mf',b.head); Tube('mfb',.09,clay('dk','#23243a'),g,n=9).update([(1.28*math.cos(a),.05,.0+1.25*math.sin(a)) for a in [i*math.pi/8 for i in range(9)]])
    for sx in(-1,1): ball('mc',(.24,.42,.46),clay('mfc'+col,col),g,(sx*1.27,.02,-.05),seg=28); ball('mcc',(.16,.46,.5),clay('dk','#23243a'),g,(sx*1.12,.02,-.05),seg=24)
    return g
def chickenhat(b):
    g=empty('chat',b.head); R_=clay('comb','#e5322d'); [ball('cmb',(.17,q,q*1.3),R_,g,(0,y,z),seg=22) for y,z,q in((-.72,1.12,.30),(-.25,1.50,.42),(.32,1.45,.36))]; ball('bk',(.24,.42,.17),clay('dko','#ff9a1f',rough=.4),g,(0,-1.25,-.1),seg=24,shape=lambda p:Vector((p.x*(1+.5*p.y),p.y,p.z*(1+.5*p.y)))); return g
def sign(lines,loc=(0,0,0),rz=0.,w=2.4,col='#ffffff',bg='#d8352e'):
    "board on a post; lines [(text,size),...]; returns the board (swing it with rotation_euler.y)"
    g=empty('sgn',None,loc); g.rotation_euler=(0,0,rz); h=sum(z*1.15 for _,z in lines)+.3; Tube('pst',.1,clay('wood2','#a8622f'),g,n=2).update([(0,.05,0),(0,.05,2.4)]); b=empty('sbd',g,(0,0,2.5)); rbox('sb',(w,.22,h),clay('sg'+bg,bg),b,bev=.1); y=h/2-.15
    for tx,z in lines: n=num(tx,col,z,b); n.location=(0,-.16,y-z*.55); y-=z*1.15
    return b
def hill():
    "quiet hill at night, the festival far away on the right. Ground is about z=-.25 at y=-1.2"
    M=clay; SX=3.3; ball('hl',(16,9,3.0),M('hla','#3f8f58',scale=.5,bump=.9),None,(0,3.0,-2.9),seg=60,lmp=.02); ball('hl2',(20,6,3.2),M('hlb','#35679a',scale=.5,bump=.8),None,(3,24,-1.6),seg=50); stars(50,34,6)
    rbox('stgf',(5.4,1.4,.5),M('stage','#7a4a8f'),None,(SX,18,2.0)); rbox('stgb',(4.6,.3,3.0),gloss('sgl','#ff7fb0',.5,1.6),None,(SX,18.4,3.7),lmp=0); [inst(SPK(i%2),(SX+sx*2.4,17.6,2.7+.95*i),(0,0,0),.95) for sx in(-1,1) for i in range(3)]; rbox('stgr',(6.0,1.5,.35),M('spkb','#5b2fc9'),None,(SX,18,5.55)); r=random.Random(2)
    for i in range(30): c=('#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a')[i%4]; ball('cb',(.2,.2,.3),M('cr'+c,c),None,(SX+r.uniform(-3.4,3.0),r.uniform(14.5,16.8),1.75+r.uniform(-.1,.1)),seg=10)
    ball('mn',(1.0,.3,1.0),gloss('moon','#fff0c2',.6,2),None,(-3.6,30,14.5),lmp=.02); world('#3a3f9a',.8); area((-4,-8,8),(0,0,2.6),3,950,(1,.82,.66)); area((6,-6,4),(0,0,2.6),4,360,(.7,.8,1)); area((SX,14,8),(SX,18,3),3,900,(1,.7,.8)); tree(-5.0,9,1.4,'#2f7a5a')
