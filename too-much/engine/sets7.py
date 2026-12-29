"""Food and insides, from ep07.  from sets7 import *   (pulls in everything older)
Props: chilli(col) long pepper, lantern(col,sc,tail) habanero/ghost/reaper, plateful(n) heap on a plate, Flames(n) cartoon fire, bucket()
Insides: mouth() + Sensor() + Capsi() (capsaicin critter), Brain() with Arteries, brainroom(), Heart(), Guts() (one long intestine with a face and a travelling bulge), Tummy() (stomach), Pipe() (food pipe that rips), thermo()
Places: contest(), storm cloud Cloud(), ward() hospital bed with a day counter"""
from sets6 import *
def chilli(col='#3fae3a',L=1.,r=.17,bend=.25,stem='#2f7a34'):
    g=empty('chl'); M=clay('ch'+col,col,rough=.25); t=Tube('ct',r,M,g,n=5,radii=[.75,1.1,1.,.7,.12]); t.update([(0,0,0),(bend*.25,0,-L*.25),(bend*.6,0,-L*.5),(bend*.8,0,-L*.75),(bend*.7,0,-L)]); ball('ctp',r*.8,M,g,(0,0,0),seg=18); s=Tube('cs',r*.32,clay('st'+stem,stem),g,n=3); s.update([(0,0,r*.4),(-.04,0,r*1.4),(-.14,0,r*2.2)]); ball('cc',(r*.75,r*.75,r*.28),clay('st'+stem,stem),g,(0,0,r*.62),seg=16); return g
def _lan(col,tail):
    k='lan'+col+str(tail)
    if k in D.meshes: return D.meshes[k]
    b=IB(); r=random.Random(4)
    pr=[(.02,0),(.17,.02),(.31,-.06),(.37,-.2),(.36,-.36),(.29,-.54),(.17,-.70),(.05,-.80)]+([(.045,-.95),(.03,-1.1),(.004,-1.2)] if tail else [(.004,-.84)])
    b.lathe(pr,col,k=30); n=len(b.v); b.v=[Vector((p.x*(1+.13*math.cos(3*math.atan2(p.y,p.x+1e-9))),p.y*(1+.13*math.cos(3*math.atan2(p.y,p.x+1e-9))),p.z))+(noise.noise_vector(p*(9 if tail else 4)+Vector((3,1,2)))*(.055 if tail else .03)) for p in map(Vector,b.v)]
    b.lathe([(0,.10),(.10,.08),(.17,.03),(.05,.02)],'#2f7a34',k=18); b.lathe([(.045,.05),(.04,.2),(.045,.36),(0,.37)],'#2f7a34',(0,0,0),(0,.25,0),12); return b.done(k)
def lantern(col,sc=1.,tail=False): g=empty('hb'); g.scale=(sc,)*3; inst(_lan(col,tail),(0,0,0),(0,0,0),1.).parent=g; return g
def plateful(n=26,col='#e2301c',loc=(0,-1.42,1.62),seed=3):
    pl=inst(IB().lathe([(0,0),(1.25,0),(1.42,.12),(1.38,.17),(1.2,.07),(0,.07)],'#fff4e2',k=44).done('plate'),loc,(0,0,0),1.); r=random.Random(seed); L=[]; i=0
    for lay,(m,R,z) in enumerate(((11,.92,.22),(8,.62,.52),(5,.36,.82),(2,.12,1.10))):
        for j in range(m):
            if i>=n: break
            a=2*math.pi*j/m+lay*.5; o=inst(_lan(col,False),(loc[0]+math.cos(a)*R,loc[1]+math.sin(a)*R*.62,loc[2]+z+.12),(1.45+r.uniform(-.3,.3),r.uniform(-.4,.4),a+math.pi/2+r.uniform(-.4,.4)),.62); L.append(o); i+=1
    return L
class Flames:
    "clay fire: list of (x,y,z,size). update(t,power)"
    def __init__(s,ps,seed=1):
        r=random.Random(seed); A,B=gloss('fl1','#ff6a1a',.5,2.2),gloss('fl2','#ffd23c',.5,2.6); s.f=[]
        sh=lambda p:Vector((p.x*(1-.55*max(0,p.z)),p.y*(1-.55*max(0,p.z)),p.z*1.5+.35))
        for x,y,z,q in ps: s.f.append((ball('fa',(.34*q,.26*q,.42*q),A,None,seg=16,lmp=.05,shape=sh),ball('fb',(.18*q,.2*q,.26*q),B,None,seg=12,lmp=.04,shape=sh),(x,y,z),r.uniform(0,6),q))
    def update(s,t,p=1.,off=(0,0,0),rot=(0,0,0)):
        for a,b,c,ph,q in s.f:
            w=.75+.35*math.sin(t*17+ph)+.18*math.sin(t*29+ph*2); v=max(.001,p*w); l=Vector(c)+Vector(off); a.location=l+Vector((.06*math.sin(t*13+ph),0,0)); a.scale=(max(.001,p*(.9+.12*math.sin(t*21+ph))),max(.001,p),v*1.15); b.location=l+Vector((.05*math.sin(t*15+ph),-.16*q*p,0)); b.scale=(max(.001,p),max(.001,p),v); a.rotation_euler=b.rotation_euler=rot
            a.hide_render=b.hide_render=p<=.02
class Fire:
    "Benny breathing fire: stream of flame blobs from the mouth towards the camera and up"
    def __init__(s,head,n=16):
        A,B=gloss('fl1','#ff6a1a',.5,2.2),gloss('fl2','#ffd23c',.5,2.6); s.o=[(ball('fi',.3,(A,B,A)[i%3],head,seg=14,lmp=.1),i/n,random.Random(i).uniform(-1,1),random.Random(i+9).uniform(-1,1)) for i in range(n)]
    def update(s,t,p=1.):
        for o,u,a,b in s.o: q=(t*1.9+u)%1; o.location=(.05+2.5*q+a*.25*q,-1.05-.9*q,-.50+.75*q+b*.45*q+.5*q*q); v=(.35+1.9*q)*(1-q)**.45*p; o.scale=(max(.001,v),)*3; o.hide_render=p<.03
# ---------- the mouth
def mouth():
    "inside his mouth looking out between the teeth; tongue top about z=1.2 at y=0"
    M=clay; tunnel((4.4,4.6),(-14,9),'#c23f5e',(0,0,3.6),.35,6,.4,.45); T_=M('tong','#ec6f84',scale=.7,bump=1.,rough=.35)
    ball('tn',(3.5,8,2.0),T_,None,(0,1.0,-.75),seg=80,lmp=.02,shape=lambda p:Vector((p.x,p.y,p.z-.16*math.exp(-(p.x/.10)**2)*(p.z>0)))); r=random.Random(2)
    for i in range(130): x,y=r.uniform(-2.9,2.9),r.uniform(-5,5.5); q=1-(x/3.5)**2-((y-1)/8)**2; 
    for i in range(110):
        x,y=r.uniform(-2.9,2.9),r.uniform(-5,5.5); q=1-(x/3.5)**2-((y-1)/8)**2
        if q>.05 and abs(x)>.3: ball('pap',(.13,.13,.1),M('papi','#f58fa0'),None,(x,y,-.75+2.0*math.sqrt(q)-.02),seg=10)
    W_=M('white','#f7f3ea')
    for i in range(9):
        a=-1.15+i*.2875; x,y=3.5*math.sin(a),6.8+1.6*math.cos(a)-1.6; rbox('tu',(.95,.5,1.35),W_,None,(x,y,6.2),bev=.2,rot=(0,0,-a)); rbox('tl',(.9,.5,1.1),W_,None,(x,y,1.0),bev=.2,rot=(0,0,-a))
    ball('out',(6,.3,6),gloss('mout','#8fd0f5',.8,1.1),None,(0,8.9,3.6),lmp=0); world('#c65a78',.5); area((-2.5,-9,7.5),(0,0,2),2.4,620,(1,.9,.82)); area((2.8,-8,4),(0,1,2),2.5,260,(1,.72,.72)); area((0,6,6.5),(0,0,2),3,560,(.85,.93,1))
class Sensor:
    "a heat sensor: little alarm post with a face and a red button on top. press 0-1, on 0-1 (lit)"
    def __init__(s,i=0):
        s.g=empty('sen'); s.M=clay('sen%d'%(i%2),('#4fb6e8','#3f9ad8')[i%2],rough=.35); ball('sb',(.62,.55,.95),s.M,s.g,(0,0,.85),seg=36,shape=lambda p:Vector((p.x,p.y,max(-.9,min(.86,p.z))))); s.f=Face(s.g,(0,-.48,.82),.5,s.M,gap=.48,browc='#1f3f6e'); rbox('sr',(1.0,.9,.16),clay('metal','#e8e6df'),s.g,(0,0,1.68),bev=.07); s.b=empty('bt',s.g,(0,0,1.78)); s.L=gloss('senl%d'%i,'#e8202e',.3,.3); ball('btb',(.36,.34,.24),s.L,s.b,seg=26,shape=lambda p:Vector((p.x,p.y,max(p.z,-.2))))
    def pose(s,loc,press=0.,on=0.,t=0.,sq=1.,sc=1.,**f):
        s.g.location=loc; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.b.location=(0,0,1.78-.16*press); s.L.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.15+on*(3+2.5*math.sin(t*22)); s.f.pose(**f)
class Capsi:
    "capsaicin: a small spiky orange-red troublemaker with a grin"
    def __init__(s,sc=1.):
        s.g=empty('cap'); s.sc=sc; M=clay('capm','#ff5a1f',rough=.35); ball('cb',.42,M,s.g,seg=30); r=random.Random(1)
        for i in range(16):
            z=1-2*(i+.5)/16; q=math.sqrt(1-z*z); a=i*2.4; d=Vector((q*math.cos(a),q*math.sin(a),z))
            if d.y<-.62 and abs(d.z)<.6: continue
            t=Tube('sp',.09,clay('capt','#ffb52e'),s.g,n=2,radii=[1.2,.15]); t.update([d*.36,d*.66])
        s.f=Face(s.g,(0,-.36,.04),.46,M,gap=.42,browc='#7a1408'); s.lg=[Tube('cl',.06,M,s.g,n=2) for _ in(0,1)]
    def pose(s,loc,rot=(0,0,0),sq=1.,step=0.,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(s.sc/math.sqrt(sq),s.sc/math.sqrt(sq),s.sc*sq); d=dict(mouth='open',mo=(1.1,.7),brow=.9,browh=.04); d.update(f); s.f.pose(**d)
        for i,o in enumerate(s.lg): sx=(-1,1)[i]; o.update([(sx*.16,0,-.35),(sx*.2,-.05,-.62+.12*max(0,math.sin(step+i*math.pi)))])
# ---------- brain
class Brain:
    def __init__(s,arms=True):
        s.g=empty('brn'); M=clay('brain','#ee7a9c',rough=.38,bump=.35); s.M=M
        def groove(p):
            q=noise.noise_vector(p*1.4); n=noise.noise(p*2.5+q*1.1+Vector((3,1,7))); g=math.exp(-(n/.07)**2)*.085; f=.13*math.exp(-(p.x/.09)**2)*(1 if p.z>-.1 or p.y>0 else .0); return p*(1-g-f)
        s.b=ball('brain',1,M,s.g,seg=130,lmp=0,shape=groove); s.b.scale=(1.75,1.35,1.4); ball('bst',(.42,.42,.7),clay('bstm','#d9648a'),s.g,(0,.35,-1.45),seg=24); s.f=Face(s.g,(0,-1.22,-.12),.85,M,gap=.5,browc='#8a2f4a'); s.a=[Tube('ba',.13,M,s.g,n=3) for _ in(0,1)] if arms else []; s.h=[ball('bh',.24,clay('glove','#f7f3ea'),s.g,seg=20) for _ in(0,1)] if arms else []
        s.gl=empty('bgl',s.g,(0,-1.66,.14)); K=gloss('shade','#14121c',.06)
        for x in(-.42,.42): ball('ln',(.42,.1,.32),K,s.gl,(x,0,0),seg=28,lmp=0)
        rbox('br',(.3,.09,.09),K,s.gl,(0,-.02,.08),bev=.03)
        s.art=[]
        A=clay('artr','#d8202e',rough=.3)
        for pts in ([(-2.0,.2,.25),(-1.45,-.9,.75),(-.6,-1.3,1.12),(.35,-1.3,.86),(1.2,-1.05,1.08),(1.95,.1,.55)],[(-1.95,.1,-.15),(-1.45,-.95,-.72),(-.65,-1.25,-.98),(.25,-1.3,-.80),(1.1,-1.1,-1.02),(1.85,-.1,-.45)],[(-.75,-.8,1.45),(-1.45,-.95,.55),(-1.22,-1.15,-.10),(-1.55,-.75,-.85),(-1.0,-.6,-1.35)],[(1.0,-.7,1.40),(1.32,-1.05,.62),(1.62,-.75,.02),(1.28,-1.05,-.62),(.8,-.9,-1.3)]):
            s.art.append((Tube('art',.17,A,s.g,n=len(pts)),[Vector(p) for p in pts]))
    def pose(s,loc,rot=(0,0,0),sc=1.,sq=1.,hands=None,shades=0,squeeze=None,t=0.,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.f.pose(**f); show(s.gl,bool(shades))
        for i,sx in enumerate((-1,1)):
            if s.a: h=Vector(hands[i]) if hands else Vector((sx*1.9,-.7,-.7)); s.a[i].update([(sx*1.45,-.3,-.35),(Vector((sx*1.45,-.3,-.35))+h)/2+Vector((sx*.25,-.15,-.2)),h]); s.h[i].location=h
        for tb,P in s.art:
            tb.o.hide_render=squeeze is None
            if squeeze is not None: q=squeeze; tb.radii=[(1.0+.16*math.sin(t*9+j*1.4))*(1-q)+q*(.36+.10*math.sin(t*20+j)) for j in range(len(P))]; tb.update([p*(1.06-.16*q)+Vector((0,-.12,0)) for p in P])
def brainroom(col='#4a3f9a'):
    M=clay; rbox('bk',(24,.6,26),M('brm'+col,col,scale=.6,bump=.8),None,(0,5,4),lmp=.25); rbox('fl',(24,14,.4),M('brf','#3a3278',scale=.6),None,(0,0,-.2)); world('#7a6fd0',.5); area((-4,-7,9),(0,0,3.4),3,950,(1,.9,.8)); area((5,-6,3),(0,0,3),4,340,(.8,.85,1)); area((0,3.5,10),(0,0,4),3,350,(1,.85,.8))
def siren(loc):
    g=empty('sir',None,loc); ball('sd',(.42,.42,.5),gloss('sirl','#ff2a2a',.2,3),g,(0,0,.3),seg=26,lmp=0,shape=lambda p:Vector((p.x,p.y,max(p.z,-.3)))); rbox('sb',(1.1,1.1,.26),clay('dk','#23243a'),g,(0,0,.05),bev=.08); L=area((loc[0],loc[1]-1.2,loc[2]+.6),(0,0,3),.8,0,(1,.12,.08)); return g,L
# ---------- heart
class Heart:
    def __init__(s):
        s.g=empty('hrt'); R=clay('heartc','#e5202e',rough=.35)
        def hs(p):
            x,y,z=p; q=Vector((x*1.12,y*.78,z)); q.z=z+.42*abs(x)**.8*(1 if z>-.35 else max(0,(z+1)/.65))-.32*math.exp(-(x*3.2)**2)*(z>0)*z
            if z<0: q.x*=1-.45*(-z)**1.4; q.z-=.25*(-z)
            return q
        ball('hm',1.6,R,s.g,seg=64,shape=hs,lmp=.02)
        for P,c in (([(-.5,.1,1.5),(-.7,.2,2.4),(-1.6,.3,3.3)],'#3f7fe0'),([(.35,.1,1.5),(.4,.2,2.6),(1.4,.3,3.4)],'#ff5a4a'),([(-.05,.4,1.4),(-.05,.5,2.5),(0,.5,4.)],'#3f7fe0')): Tube('v',.32,clay('v'+c,c),s.g,n=3,radii=[1.2,1,1]).update(P)
        s.f=Face(s.g,(0,-1.18,.18),1.0,R,gap=.5,browc='#7d0f1c'); s.a=[Tube('ha',.14,R,s.g,n=3) for _ in(0,1)]; s.h=[ball('hh',.25,clay('glove','#f7f3ea'),s.g,seg=20) for _ in(0,1)]; s.l=[Tube('hl',.15,R,s.g,n=3) for _ in(0,1)]; s.sh=[ball('hsh',(.26,.42,.2),clay('white','#f7f3ea'),s.g,seg=20) for _ in(0,1)]
    def pose(s,loc,ph,run=1.,bt=0.,rot=(0,0,0),**f):
        s.g.location=loc; s.g.rotation_euler=rot; q=1+.16*bt; s.g.scale=(q*1.02,q,q*.98); s.f.pose(**f)
        for i,sx in enumerate((-1,1)):
            u=ph+i*math.pi; ft=(sx*.45,-.2-.55*math.sin(u)*run,-2.35+.5*max(0,math.cos(u))*run); s.l[i].update([(sx*.35,0,-1.3),(sx*.5,-.55,-1.75),ft]); s.sh[i].location=(ft[0],ft[1]-.12,ft[2]-.05); h=(sx*(1.75),-.7+.5*math.sin(u)*run,-.1+.45*math.sin(u)*run); s.a[i].update([(sx*1.45,-.2,.1),(sx*2.05,-.4,-.25),h]); s.h[i].location=h
def treadmill(loc=(0,0,0)):
    g=empty('tm',None,loc); rbox('tb',(2.6,3.6,.3),clay('dk','#23243a'),g,(0,-.2,.18),bev=.1); s=[rbox('ts',(2.1,.16,.05),clay('tst','#5a5f7a'),g,(0,0,.35),bev=.02,sub=1) for _ in range(9)]
    for sx in(-1,1): Tube('tp',.09,clay('metal','#cfd6de',rough=.25),g,n=3).update([(sx*1.25,1.2,.3),(sx*1.3,1.4,1.8),(sx*1.2,1.5,2.9)])
    def up(t,v=5.):
        for i,o in enumerate(s): o.location=(0,-1.9+((i/9+t*v/9)%1)*3.4,.35)
    return g,up
# ---------- guts
class Guts:
    "one long intestine folded back and forth across the frame, with a face on the middle bend. wave: position 0-1 of the bulge"
    def __init__(s):
        M=clay('gutt','#f08aa8',rough=.35); s.n=64; P=[]; rows=5; w=2.0; zs=[6.0-1.18*i for i in range(rows)]; per=[]
        for i,z in enumerate(zs):
            x0,x1=(-w,w) if i%2==0 else (w,-w)
            for j in range(9): per.append(Vector((x0+(x1-x0)*j/8,0,z+.10*math.sin(j*1.3+i))))
            if i<rows-1: per+=[Vector((x1+math.copysign(.62,x1),0,z-.30)),Vector((x1+math.copysign(.62,x1),0,z-.88))]
        s.P=per; s.t=Tube('gt',.50,M,None,n=len(per),radii=[1]*len(per)); s.f=Face(None,(0,-.55,zs[2]),.78,M,gap=.5,browc='#8a2f4a'); s.z=zs[2]; s.a=[Tube('ga',.11,M,None,n=3) for _ in(0,1)]; s.h=[ball('gh',.22,clay('glove','#f7f3ea'),None,seg=18) for _ in(0,1)]
    def update(s,t,wave=None,amp=1.,panic=0.,speed=1.,**f):
        n=len(s.P); R=[]; Q=[]
        for i,p in enumerate(s.P):
            u=i/(n-1); r=1+.05*math.sin(t*5+i*.9)
            for wv in (wave or []): r+=.85*amp*math.exp(-((u-wv)/.035)**2)-.38*amp*math.exp(-((u-wv+.075)/.035)**2)
            R.append(max(.45,r)); Q.append(p+Vector((.07*panic*math.sin(t*31+i*1.7),0,.07*panic*math.sin(t*27+i*2.3))))
        s.t.radii=R; s.t.update(Q); jx,jz=.09*panic*math.sin(t*29),.07*panic*math.sin(t*23); s.f.r.location=(jx,-.60-.10*0,s.z+jz); s.f.pose(**f)
        for i,sx in enumerate((-1,1)): h=Vector((sx*(1.5+.1*math.sin(t*19+i)),-1.05,s.z+(.9+.3*math.sin(t*23+i*2))*panic-.4*(1-panic))); s.a[i].update([(sx*.95,-.45,s.z),(sx*1.45,-.8,s.z-.05),h]); s.h[i].location=h
    def at(s,u): x=u*(len(s.P)-1); i=int(max(0,min(len(s.P)-2,x))); return s.P[i].lerp(s.P[i+1],max(0,min(1,x-i)))
class Tummy:
    "stomach: J-shaped bag with a face; open top at about (.35,0,1.9)"
    def __init__(s):
        s.g=empty('tum'); M=clay('tumm','#f2849c',rough=.35); ball('tb',(1.55,1.1,1.5),M,s.g,seg=64,lmp=.02,shape=lambda p:Vector((p.x+.28*max(0,p.z)-.12*p.z*p.z,p.y,p.z))); Tube('tn',.52,M,s.g,n=4,radii=[1.5,1.05,.95,1.0]).update([(.35,.1,.9),(.42,.1,1.7),(.40,.1,2.6),(.38,.1,5.5)]); Tube('to',.42,M,s.g,n=4,radii=[1.3,1,.95,.95]).update([(-1.0,.1,-.7),(-1.7,.1,-1.0),(-2.2,.15,-.6),(-3.6,.2,-.7)]); s.f=Face(s.g,(0,-1.02,.05),1.0,M,gap=.5,browc='#8a2f4a'); s.a=[Tube('ta',.13,M,s.g,n=3) for _ in(0,1)]; s.h=[ball('th',.24,clay('glove','#f7f3ea'),s.g,seg=20) for _ in(0,1)]
    def pose(s,loc,sq=1.,rot=(0,0,0),sc=1.,hands=((-1.9,-.8,.5),(1.9,-.8,.5)),**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.f.pose(**f)
        for i,sx in enumerate((-1,1)): h=Vector(hands[i]); a=Vector((sx*1.35,-.35,-.05)); s.a[i].update([a,(a+h)/2+Vector((sx*.3,-.1,-.2)),h]); s.h[i].location=h
class Pipe:
    "food pipe: tall ribbed tube with a face; rip 0-1 opens a jagged cartoon hole beside the face"
    def __init__(s):
        s.M=clay('pipm','#f08a9c',rough=.38); s.t=Tube('pp',1.25,s.M,None,n=11,radii=[1]*11); s.r=[inst(IB().torus(1.25,.15,'#f7a3b2',k=44).done('prib'),(0,0,-1.6+i*1.15),(0,0,0),1.) for i in range(10)]; s.f=Face(None,(0,-1.22,4.1),1.0,s.M,gap=.5,browc='#8a2f4a')
        r=random.Random(5); n=22; pts=[]
        for i in range(n): a=2*math.pi*i/n; q=(1.0 if i%2 else .58)*r.uniform(.85,1.1); pts.append((math.cos(a)*q*.62,math.sin(a)*q*.95))
        s.h=empty('rip'); th=lambda x:-math.sqrt(max(.02,1.3**2-x*x)); v=[]; 
        for x,z in pts: v.append((x,th(x)-.05,z))
        v.append((0,th(0)-.05,0)); mesh('rm',v,[(i,(i+1)%n,n) for i in range(n)],clay('riph','#4a0f22',var=0),s.h,smooth=False); t=Tube('rl',.09,clay('ripl','#ffc2cc'),s.h,n=n+1); t.update([(x,th(x)-.08,z) for x,z in pts+[pts[0]]]); s.st=[ball('sr',.10,gloss('zap','#ffe04a',.4,1.6),None,seg=8,lmp=0) for _ in range(12)]
    def update(s,t,rip=0.,surge=None,shake=0.,since=0.,**f):
        zs=[-2+1.15*i for i in range(11)]; R=[]
        for z in zs: r=1+.03*math.sin(t*4+z); r+=0 if surge is None else .30*math.exp(-((z-surge)/1.0)**2); R.append(r)
        x=lambda z:.10*shake*math.sin(t*27+z*2); s.t.radii=R; s.t.update([(x(z),0,z) for z in zs])
        for i,o in enumerate(s.r): z=-1.6+i*1.15; q=1+(0 if surge is None else .30*math.exp(-((z-surge)/1.0)**2)); o.location=(x(z),0,z); o.scale=(q,q,1); o.hide_render=(i==3 and rip>.02)
        s.f.r.location=(x(4),-1.22-.12*(0 if surge is None else math.exp(-((4.1-surge)/1.)**2)),4.1); s.f.pose(**f); s.h.location=(x(2),0,1.75); s.h.scale=(max(.001,rip),1,max(.001,rip)); s.h.hide_render=rip<.02
        for c in s.h.children: c.hide_render=rip<.02
        for i,o in enumerate(s.st): a=i*.5236; q=since; o.hide_render=not 0<q<.5; o.location=(math.cos(a)*(.5+4.5*q),-1.7-1.5*q,1.75+math.sin(a)*(.5+4.5*q))
def thermo():
    "giant thermometer: returns (group, set(level 0-1))"
    g=empty('thm'); W_=clay('white','#f7f3ea'); rbox('tb',(1.35,.5,6.2),W_,g,(0,0,3.6),bev=.55,seg=8); ball('tbl',(1.0,.5,1.0),W_,g,(0,0,.55),seg=36); rbox('ti',(.72,.2,5.4),clay('thd','#d9d2c2'),g,(0,-.24,3.6),bev=.3,seg=6); R=gloss('thr_','#ff2a1f',.2,.9); ball('trb',(.72,.3,.72),R,g,(0,-.32,.55),seg=30,lmp=0); c=rbox('tc',(.52,.16,1),R,g,(0,-.36,.5),bev=.1,lmp=0); [rbox('tk',(.34 if i%2 else .5,.08,.08),clay('dk','#23243a'),g,(.42,-.36,1.4+i*.55),bev=.03,sub=1) for i in range(9)]
    def up(q): h=.4+5.0*q; c.scale=(1,1,h); c.location=(0,-.36,.7+h/2)
    return g,up
# ---------- places
def contest(txt='CHILLI CONTEST'):
    M=clay; rbox('fl',(18,12,.3),M('stage','#c0713f'),None,(0,0,-.15)); rbox('bk',(18,.3,16),M('cbk','#6a2fa8'),None,(0,5.2,7)); 
    for i in range(-6,7): rbox('cur',(.8,.3,14),M(('cu1','cu2')[i%2],('#e0304a','#c4223c')[i%2]),None,(i*1.3,4.6,7),bev=.14)
    g=empty('ban',None,(0,3.6,6.7)); rbox('bn',(5.4,.2,1.5),M('bann','#ffd23c'),g,bev=.12); a,b_=txt.split(' ',1); n=num(a,'#d8352e',.62,g); n.location=(0,-.16,.32); n=num(b_,'#d8352e',.62,g); n.location=(0,-.16,-.34)
    rbox('tt',(5.0,1.5,.24),M('twood','#c98645'),None,(0,-1.35,1.5),bev=.09); rbox('tf',(4.8,.16,1.3),M('tcl','#3a78d8'),None,(0,-1.95,.78),bev=.05); bunting(3.2,8.6,4.8,13,.7); world('#8a6fd8',.5); area((-4,-7,9),(0,0,2.8),3,1050,(1,.88,.72)); area((5.5,-6,5),(0,0,2.8),4,380,(.8,.85,1)); area((0,1,10),(0,0,3),2.4,520,(1,.95,.8))
class Man:
    "the man in the true stories: Benny's build, moustache, green shirt, cap. .b is a Benny, pose it the same way"
    def __init__(s,col='#2f9e5a',hairc='#4a2c1a',cap=True):
        keep={k:MATS.pop(k) for k in('hood','short','hair') if k in MATS}; clay('hood',col); clay('short','#3a4a7a'); clay('hair',hairc,bump=.5); s.b=Benny(); 
        for k in('hood','short','hair'): MATS['man_'+k]=MATS.pop(k)
        MATS.update(keep); s.m=Tube('mst',.10,MATS['man_hair'],s.b.head,n=5,radii=[.3,1.2,1.0,1.2,.3]); s.m.update([hsurf(x,-.27-.10*abs(x)*2.2+.05,push=.09) for x in(-.42,-.2,0,.2,.42)])
        for c in s.b.belly.children:
            if c.type=='MESH' and c.data.name.startswith('banana'): c.hide_render=True
        if cap: g=empty('mcap',s.b.head,(0,.05,.5)); ball('mc',(1.12,1.06,.72),clay('mcp','#d8352e'),g,seg=40,shape=lambda p:Vector((p.x,p.y,max(p.z,-.05)))); ball('mcb',(.85,.75,.10),clay('mcp','#d8352e'),g,(0,-1.0,.06),seg=28)
class Cloud:
    "thunder cloud over a head: update(loc,flash 0-1,t)"
    def __init__(s):
        s.g=empty('tcl'); M=clay('tcl','#4a4f72',bump=.8); [ball('tc',(r_,r_*.8,r_*.8),M,s.g,(x,0,z),seg=22,lmp=.06) for x,z,r_ in((-1.3,0,.7),(-.5,.35,.95),(.5,.3,.9),(1.3,0,.7),(0,-.1,.9))]; s.b=[Tube('bo',.11,gloss('zapb','#ffe04a',.4,4),s.g,n=5,radii=[1.3,1.1,1,.8,.2]) for _ in range(3)]
        for t in s.b: t.sp.order_u=2
        s.L=area((0,-3,6),(0,0,3),2,0,(1,.95,.6))
    def update(s,loc,flash,t,k=0):
        s.g.location=loc; r=random.Random(k//2)
        for i,o in enumerate(s.b): x=(-1.1,0,1.1)[i]; o.update([(x+(r.uniform(-.25,.25) if 0<j<4 else 0)*1.3,-.5,-.4-.55*j) for j in range(5)]); o.o.hide_render=flash<.1 or (k//2+i)%3==2
        s.L.data.energy=330*flash
def ward():
    "hospital: bed across the frame, window, drip, day counter board; the patient lies with his head on the left. returns flip(n)"
    M=clay; rbox('fl',(16,12,.2),M('hfl','#cfe4ea'),None,(0,0,-.1)); rbox('w',(16,.3,14),M('hw','#7fc9c0'),None,(0,3.8,6.9)); rbox('wb',(16,.2,2.6),M('hw2','#5fb3aa'),None,(0,3.6,1.3))
    rbox('bf',(5.6,2.6,.3),M('metal','#cfd6de',rough=.25),None,(.1,.4,1.1),bev=.1); rbox('bm',(5.4,2.5,.6),M('white','#f7f3ea'),None,(.1,.4,1.5),bev=.22,seg=5); [rbox('bl',(.18,.18,1.1),M('metal','#cfd6de',rough=.25),None,(x,y,.55),bev=.05) for x in(-2.5,2.7) for y in(-.7,1.5)]; rbox('bh',(.22,2.7,2.5),M('bhd','#e8a04a'),None,(-2.75,.4,2.0),bev=.1); ball('pil',(.75,1.0,.5),M('pill','#cfe6ff'),None,(-1.9,.4,2.05))
    Tube('dr',.06,M('metal','#cfd6de',rough=.25),None,n=2).update([(-2.6,1.9,0),(-2.6,1.9,6.0)]); rbox('dbg',(.7,.2,1.0),gloss('drip','#bfe6ff',.2,.2),None,(-2.6,1.75,5.4),bev=.15)
    g=empty('day',None,(.95,3.3,5.9)); rbox('db',(3.3,.24,2.7),M('white','#f7f3ea'),g,bev=.14); rbox('dt',(3.3,.28,.72),M('red','#d8352e'),g,(0,-.03,1.0),bev=.1); n=num('DAY','#fff8ea',.5,g); n.location=(0,-.22,1.0); nm=num('1','#23243a',1.35,g); nm.location=(0,-.16,-.38)
    def flip(d,q=0.): nm.data.body=str(d); nm.scale=(1,1+.0*q,1); g.rotation_euler=(0,.03*q,0)
    world('#d8f2f0',.55); area((-4.5,-7,9),(0,0,2.6),3,1000,(1,.92,.8)); area((6,-6,5),(0,0,2.6),5,330,(.8,.88,1)); area((2.5,1,9.5),(0,2.5,5),3,340,(1,.95,.88)); return flip
def bucket(): return inst(IB().lathe([(0,0),(.62,0),(.66,.05),(.86,1.15),(.92,1.18),(.92,1.26),(.80,1.26),(.60,.12),(0,.12)],'#3f7fd8',k=36).torus(.90,.06,'#e8e6df',(0,0,1.2)).done('bkt7'),(0,0,0),(0,0,0),1.)
