"""Laughing, from ep10.  from sets10 import *   (pulls in everything older)
Fall(up,low,text) two storeys with a thick floor between them, the amount carved into it; Benny drops through: .update(T,b,cam) ; z of the lower floor is 0
laughs: lol(b,t,k,a) belly laugh pose on the 8th-note grid, gag(b) adds a wide 'laugh' mouth and ^ ^ eyes to any Benny body (use pose mouth='laugh', b.happy(True)), Tears(b.head)
person(skin,hairc,style,top,short,...) Benny's body as anybody: style crop puffs braids bun curls bald;  specs(b), skirt(b), pupils(n) low-poly school crowd with a laughing wave
Insides: Lungs() accordion lungs squeezed by rib hands, NerveDesk() lever that turns the legs down, Bladder(), Endo() gold smiley, Vein() glass vein that gets pinched, PotBrain() brain in a pressure cooker
Places/props: diner() evening dining room with a table, Spag() plate of spaghetti that splats, Telly() TV set with a clown, loo(), seats() cinema, schoolyard(), calendar()"""
from sets9 import *
from benny import SK
def ha(k): return (1.,.42,.08)[k%3]                     # 4 laughs a second at 12 fps = eighth notes at 120 bpm
# ---------- faces
def gag(b):
    "add mouth 'laugh' and smiling shut eyes"
    white=clay('white','#f7f3ea',var=.03); red=clay('tongue','#e0524f'); inner=clay('mouthin','#5a1018',var=0,bump=.1); lip=clay('lip','#d98a66'); g=empty('m_laugh',b.head)
    top=[(-.50+1.0*i/12,.19+.10*(2*abs(i/12-.5))**2) for i in range(13)]; bot=[(.50*math.cos(math.pi*i/14),.24-.66*math.sin(math.pi*i/14)**.8) for i in range(1,14)]; pts=top+bot; n=len(pts); cz=-.02; v=[];f=[]; z0=-.5; P=.075
    for r in range(9):
        q=r/8
        for x,z in pts: v.append(hsurf(x*q,z0+cz+(z-cz)*q,push=P-.03))
    for r in range(8):
        for j in range(n): a=r*n+j;c=r*n+(j+1)%n; f.append((a,c,c+n,a+n))
    mesh('mi',v,f,inner,g); t=Tube('lp',.040,lip,g,n=n+1); t.update([hsurf(x,z0+z,push=P) for x,z in pts]+[hsurf(pts[0][0],z0+pts[0][1],push=P)])
    for i in range(5): x=-.28+.14*i; o=rbox('tt',(.135,.07,.15),white,g,hsurf(x,z0+.115,push=P+.01),bev=.03,sub=1,lmp=.004); o.rotation_euler=(0,0,math.atan2(x,1))
    ball('tg',(.25,.09,.13),red,g,hsurf(0,z0-.24,push=P-.03),seg=22); b.mouths['laugh']=g
    b.hs=[Tube('hy',.052,clay('dark','#1a1216',rough=.3,var=0,bump=.1),b.head,n=5,radii=[.55,1.,1.1,1.,.55]) for _ in(0,1)]
    for sx,t in zip((-1,1),b.hs): t.update([hsurf(sx*.33+x,.16+z,push=.07) for x,z in((-.27,-.06),(-.16,.10),(0,.17),(.16,.10),(.27,-.06))])
    def happy(on):
        for t in b.hs: t.o.hide_render=not on
        for e in b.eyes: show(e,not on)
    b.happy=happy; b.pose(); happy(False); return b
def lol(b,t,k,a=1.,eyes=True,**kw):
    h=ha(k); d=dict(hip=(0,.05,1.02-.05*a*h),sq=1+a*(.045-.10*h),lean=-.06*a,head=(-.20*a+.13*a*h,.07*math.sin(t*4.1)*a,0),mouth='laugh',cheek=.92,eye=1.,brow=(-.6,-.6),browh=.13+.05*h,hair=.12*h,belly=1.05+.07*h*a,lh=(-.62,-1.0,1.55+.10*h),rh=(.62,-1.0,1.55+.10*h),k=k); d.update(kw); b.pose(**d); b.happy(eyes)
class Tears:
    "comic tears: two arcs of water from the eyes. update(t,power)"
    def __init__(s,head): m=gloss('tear','#6fd0ff',.06); s.t=[Tube('tj',.085,m,head,n=5,radii=[.7,1,1.1,.9,.5]) for _ in(0,1)]; s.d=[(ball('td',.05+.03*(i%3),m,head,seg=10,lmp=0),(-1,1)[i%2],i*.173%1,.75+.06*(i*5%9)) for i in range(18)]
    def update(s,t,p=1.):
        for i,sx in enumerate((-1,1)):
            vx=1.5*p*(1+.10*math.sin(t*23+i)); vz=2.3*p; s.t[i].update([(sx*(.62+vx*u),-.86-.55*u,.16+vz*u-6.5*u*u) for u in(0,.15,.3,.45,.6)]); s.t[i].o.hide_render=p<.1
        for o,sx,u,q in s.d: tt=((t*1.9+u)%1)*.85; o.location=(sx*(.62+1.7*p*q*tt),-.9-.7*tt*q,.16+2.5*p*q*tt-6.5*tt*tt); o.hide_render=p<.1
# ---------- other people
def _dk(h,q): h=h.lstrip('#'); return '#'+''.join('%02x'%int(max(0,min(255,int(h[i:i+2],16)*q))) for i in(0,2,4))
def person(skin='#f0a578',hairc='#3a2418',style='crop',top='#2f9e5a',short='#3a4a7a',glad=True):
    N=('skin','nose','blush','freck','lip','hood','short','hair'); keep={k:MATS.pop(k) for k in N if k in MATS}
    clay('skin',skin,sss=0,var=.05); clay('nose',_dk(skin,.94)); clay('blush',skin); clay('freck',skin); clay('lip',_dk(skin,.84)); clay('hood',top); clay('short',short); H=clay('hair',hairc,bump=.9); b=Benny()
    if glad: gag(b)
    for k in N:
        if k in MATS: MATS['p_%s_%s'%(k,skin+hairc+top+style)]=MATS.pop(k)
    MATS.update(keep)
    for c in b.belly.children:
        if c.type=='MESH' and c.data.name.startswith('banana'): D.objects.remove(c)
    for t,*_ in b.tuft: D.objects.remove(t.o)
    b.tuft=[]; cap=[c for c in b.head.children if c.name.startswith('haircap')][0]; E=b.head
    if style=='bald':
        D.objects.remove(cap)
        for sx in(-1,1): [ball('bt',r_,H,E,(sx*x,y,z),seg=18,lmp=.14) for x,y,z,r_ in((1.02,.20,.18,.26),(1.0,.42,.38,.24),(.95,.52,.02,.26),(1.04,.10,.42,.15))]
        ball('bb',(.7,.3,.3),H,E,(0,.92,.05),seg=22,lmp=.12)
    if style=='puffs': [ball('pf',.46,H,E,(sx*.92,.22,.74),seg=34,lmp=.16) for sx in(-1,1)]; [inst(IB().torus(.24,.075,'#ffd23c',k=20).done('bob10'),(0,0,0),(0,sx*.85,0),1.).__setattr__('parent',E) or None for sx in()]
    if style=='bun': ball('bu',.44,H,E,(0,.15,1.22),seg=32,lmp=.14)
    if style=='curls': r=random.Random(3); [ball('cu',r.uniform(.22,.31),H,E,(1.0*math.cos(a)*math.cos(e),.12+.92*math.sin(a)*math.cos(e),.12+.98*math.sin(e)),seg=16,lmp=.12) for a,e in [(r.uniform(-.15,math.pi+.15) if r.random()<.6 else r.uniform(0,2*math.pi),r.uniform(.45,1.5)) for _ in range(34)]]
    if style=='braids':
        for i in range(7): x=(i-3)*.27; Tube('br',.085,H,E,n=5).update([Vector((x*q,math.sin(a)*-.99*math.sqrt(max(.05,1-(x*.8)**2)),.06+1.06*math.cos(a)*math.sqrt(max(.05,1-(x*.8)**2)))) for a,q in((.85,.95),(.45,1.),(0,1.),(-.5,1.),(-1.,1.))])
        for sx in(-1,1):
            for j in range(2): y=.10+.34*j; Tube('bh',.12,H,E,n=3,radii=[1.1,1,.7]).update([(sx*1.0,y,.30),(sx*1.26,y,-.15),(sx*1.20,y,-.62)]); ball('bd',.12,clay(('sun','red')[j],('#ffd23c','#d8352e')[j]),E,(sx*1.20,y,-.66),seg=14)
    return b
def specs(b): g=empty('spc',b.head); m=clay('dk','#23243a'); [Tube('sg',.045,m,g,n=17).update([hsurf(sx*.35+.33*math.cos(a),.17+.33*math.sin(a),push=.24) for a in [i*math.pi/8 for i in range(17)]]) for sx in(-1,1)]; Tube('sb',.045,m,g,n=3).update([hsurf(x,.20,push=.26) for x in(-.06,0,.06)]); return g
def skirt(b,col='#2f4f9a'): o=inst(IB().lathe([(.40,.34),(.58,.22),(.66,.0),(.98,-.50),(1.0,-.56),(.90,-.56),(.5,-.1)],col,k=36).done('skt'+col),(0,0,0),(0,0,0),1.); o.parent=b.body; return o
def pupil_mesh(skin,style,happy):
    nm='pup%s%s%d'%(skin,style,happy)
    if nm in D.meshes: return D.meshes[nm]
    K='#1a1216'; H='#1d1516'; b=IB().se((0,0,1.05),(.44,.36,.52),'#f4efe2').lathe([(.40,.95),(.66,.42),(.60,.42),(.2,.8)],'#2f4f9a',k=22); [b.se((x,0,.25),(.12,.12,.34),skin,k=10).se((x,-.06,.02),(.16,.24,.10),'#f7f3ea',k=10) for x in(-.2,.2)]
    a=.55 if happy else 0.; [b.se((sx*(.52+.06*a),-.12-.18*a,1.02+.15*a),(.12,.12,.34),'#f4efe2',rot=(.5*a,sx*-.35,0),k=10) for sx in(-1,1)]
    b.se((0,0,2.0),(.62,.56,.57),skin,k=28).se((0,.10,2.17),(.64,.56,.47),H,k=24)
    if style=='puffs': [b.se((sx*.56,.12,2.52),(.27,.25,.27),H,k=14) for sx in(-1,1)]
    if style=='bun': b.se((0,.1,2.78),(.26,.25,.24),H,k=14)
    if style=='braids': [b.se((sx*.68,.05,1.86),(.10,.10,.34),H,k=10).se((sx*.68,.05,1.52),(.09,.09,.09),'#ffd23c',k=8) for sx in(-1,1)]
    if happy:
        for sx in(-1,1): b.add(_arc(sx*.23,2.07,.13),_arcf(),K)
        b.se((0,-.50,1.77),(.27,.12,.19),'#5a1018',k=18).se((0,-.585,1.88),(.19,.05,.055),'#f7f3ea',.5,k=12).se((0,-.60,1.66),(.13,.04,.05),'#e0524f',k=10)
    else: [b.se((sx*.23,-.49,2.08),(.15,.10,.17),'#fbfaf5',k=14).se((sx*.23,-.59,2.08),(.06,.03,.07),K,k=10) for sx in(-1,1)]; b.se((0,-.555,1.76),(.13,.03,.025),'#5a1018',k=10)
    if happy:      # head thrown back, so the laughing shows from above
        Q=Euler((-.62,0,0)).to_matrix(); b.v=[(Q@(Vector(p)-Vector((0,0,1.62)))+Vector((0,0,1.62))) if p[2]>1.44 else p for p in b.v]
    return b.done(nm)
def _arc(cx,cz,w,n=7,r=.030):
    v=[]
    for i in range(n):
        u=-1+2*i/(n-1); x=cx+u*w; z=cz+.11*(1-u*u); y=-.56*math.sqrt(max(.05,1-(x/.62)**2-((z-2.0)/.57)**2))-.02
        for j in range(6): a=j*math.pi/3; v.append(Vector((x,y+r*math.cos(a)*.8,z+r*math.sin(a)*1.3)))
    return v
def _arcf(n=7): return [(i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j) for i in range(n-1) for j in range(6)]+[tuple(range(6)),tuple((n-1)*6+j for j in range(6))]
PSK=('#7a4a2c','#8a5636','#68402a','#96613f')
class Pupils:
    "n standing pupils in rows, the front three start; update(t,k,wave) wave = distance the laughing has reached"
    def __init__(s,n=95,cols=10,dx=1.45,dy=1.75,y0=-1.):
        s.o=[]; r=random.Random(5); st=('puffs','crop','braids','bun')
        for i in range(n):
            j=i//cols; c=i%cols; m=(j*3+c*7)%4; q=(j+c*3)%4; x=(c-(cols-1)/2+.5*(j%2)-.25)*dx+r.uniform(-.12,.12); y=y0+j*dy+r.uniform(-.1,.1); A=pupil_mesh(PSK[m],st[q],0); B=pupil_mesh(PSK[m],st[q],1); s.o.append((inst(A,(x,y,0),(0,0,r.uniform(-.12,.12)),r.uniform(.94,1.06)),A,B,math.hypot(x,(y-y0)*.9),r.uniform(0,6),r.randrange(3),x,y))
    def update(s,t,k,wave):
        m=0
        for o,A,B,d,ph,q,x,y in s.o:
            on=d<wave; m+=on; o.data=B if on else A; h=ha(k+q) if on else 0; u=max(0,min(1,(wave-d)/2.)); o.location=(x,y,.30*h*on+.25*math.sin(math.pi*u)*(u<1)); o.rotation_euler=(-.16*on+.16*h,.13*on*math.sin(t*5+ph),.12*math.sin(ph))
        return m
# ---------- falling through the floor
class Fall:
    "lower room floor at z=0, ceiling 6.35, slab to 7.95 with the amount on its front; Benny's feet land at z=0 at T=LAND"
    LAND=.72
    def __init__(s,text,up='#ffc93c',low='#2fb39c',size=1.0,slab='#37204f',tcol='#ffd23c',floor_='#7a4a34',paint=True):
        M=clay; s.sl=empty('slb'); rbox('sf',(14,.7,1.6),M('slab'+slab,slab,scale=.6),s.sl,(0,-2.3,7.15),bev=.12); rbox('sb',(14,6.2,1.3),M('slbb',_dk(slab,.8)),s.sl,(0,.9,7.0),bev=.05); s.n=num(text,tcol,size,s.sl); s.n.location=(0,-2.70,7.13); rbox('uw',(16,.3,8),M('uw'+up,up,scale=.6),None,(0,3.5,11.6)); rbox('fl',(16,9,.3),M('ff'+floor_,floor_,scale=.6),None,(0,-.6,-.15)); rbox('lw',(16,.3,7),M('lw'+low,low,scale=.6),None,(0,3.5,3.2))
        ball('hole',(1.55,1.3,.05),M('dk','#23243a'),None,(0,.05,6.33),seg=30,lmp=.06); r=random.Random(4); s.c=[(rbox('ch',(q,q*.8,q*.6),M(*(('slbb',_dk(slab,.8)),('chk','#c9a36a'))[i%2]),None,bev=q*.15,seg=2,sub=1,lmp=.05),r.uniform(0,6.28),r.uniform(.5,1.),r.uniform(-.4,1.),r.uniform(0,6)) for i,q in enumerate([r.uniform(.14,.42) for _ in range(26)])]
        s.p=puff(12,'#fff3e2',.34)
    def z(s,T): q=min(1,max(0,T/s.LAND)); return 8.25*(1-q**1.35)
    def update(s,T,cam,look=3.95,x=0.,d=13.4,foc=None):
        for i,(o,a,v,w,ph) in enumerate(s.c):
            if i<9: q=T; z0=8.1; vz=4.5*v
            else: q=T-.20; z0=6.2; vz=1.2*w
            o.location=(math.cos(a)*(.5+3.2*v*max(0,q)),math.sin(a)*(.4+1.6*v*max(0,q))-.5,max(.12 if i>=9 else -9,z0+vz*q-8.5*q*q)); o.rotation_euler=(ph+q*6*(o.location.z>.13),ph,q*4*(o.location.z>.13)); o.hide_render=q<0 or T>1.6+.03*i or (i<9 and o.location.z<7.9)
        s.p.update(T-s.LAND,(0,-.3,.25),1.7,.5); jz=.16*math.exp(-max(0,T-s.LAND)*9)*math.sin((T-s.LAND)*50)*(T>s.LAND); c=kf(T,(0,9.3),(.10,8.9),(s.LAND+.10,look)); camset(cam,(x,-d+.35*max(0,T-.8),c+.15+jz),(0,0,c+jz),foc or (0,-.6,c-.4)); s.sl.rotation_euler=(0,.008*math.sin(T*60)*math.exp(-T*5),0)
    def flail(s,b,t,k,T): a=math.sin(k*2.3)*.35; b.pose(hip=(0,0,1.15),lh=(-1.25,-.3,2.9+a),rh=(1.25,-.3,2.9-a),lf=(-.55,-.75,.35+.3*a),rf=(.55,-.75,.35-.3*a),mouth='laugh',cheek=.92,hair=.9,browh=.16,brow=(-1,-1),eye=1.15,head=(-.12,.1*a,0),sq=1.06,k=k); b.happy(False)
def flight(c1=(1,.92,.78),k=1.,w='#dfe6ff',ws=.5,cool=(.75,.85,1)): world(w,ws*k); area((-4.0,-9.5,5.4),(0,0,3.),2.8,900*k,c1); area((4.8,-8.5,4.0),(0,0,2.8),3.5,330*k,cool); area((0,-9,12.5),(0,0,9.5),3,420*k,(1,.95,.88))
def loo(loc=(0,0,0),rz=0.,sc=1.):
    g=empty('loo',None,loc); g.rotation_euler=(0,0,rz); g.scale=(sc,)*3; W_=clay('por','#fdfaf2',rough=.2,bump=.15,var=.04); rbox('cis',(2.0,.8,1.5),W_,g,(0,1.35,2.75),bev=.22,seg=6); rbox('cil',(2.2,.95,.22),W_,g,(0,1.35,3.60),bev=.09); ball('bowl',(1.0,1.2,1.1),W_,g,(0,0,1.05),shape=lambda p:Vector((p.x*(.62+.38*max(-.4,min(1,p.z+.5))),p.y*(.7+.3*max(-.3,min(1,p.z+.5))),min(p.z,.32)))); rbox('foot',(.95,1.3,.45),W_,g,(0,.2,.22),bev=.18,seg=5); o=inst(IB().torus(.78,.18,'#ffd23c',(0,0,0),(0,0,0),.55,36).done('seat10'),(0,-.05,1.45),(0,0,0),1.); o.parent=g; o.scale=(1.05,1.22,1); ball('hnd',(.14,.14,.1),clay('metal','#cfd6de',rough=.25),g,(0,1.25,3.76),seg=14); return g
def seats(z=0.,n=3,y=.9,col='#d8304a'):
    for i in range(n): x=(i-(n-1)/2)*2.35; M_=clay('cseat',col,bump=.8); rbox('ss',(1.9,1.7,.55),M_,None,(x,y-.35,z+.95),bev=.24,seg=6); rbox('sb',(1.9,.5,2.1),M_,None,(x,y+.55,z+2.0),bev=.24,seg=6); rbox('sg',(1.5,1.2,.7),clay('dk','#23243a'),None,(x,y-.2,z+.35),bev=.08)
    for i in range(n+1): rbox('sa',(.30,1.5,.9),clay('carm','#4a2a3a'),None,((i-n/2)*2.35,y-.5,z+1.1),bev=.12)
def tiles(h=6,z0=0.,c=('#3fb9c2','#52c8d0'),back='#2aa7b0'):
    M=clay; rbox('tw',(18,.3,16),M('lw'+back,back,scale=.6),None,(0,3.5,7.8)); [rbox('wt',(1.02,.12,1.02),M('ba%d'%((i+j)%2+1),c[(i+j)%2]),None,(-5.4+i*1.08,3.32,z0+.6+j*1.08),bev=.04,seg=2,sub=1) for i in range(11) for j in range(h)]
class Corn:
    "popcorn that flies up and lands"
    def __init__(s,n=60,seed=3): me=popmesh(); r=random.Random(seed); s.o=[(inst(me,(0,0,0),(r.uniform(0,6),r.uniform(0,6),0),r.uniform(.16,.26)),r.uniform(0,6.28),r.uniform(.3,1.),r.uniform(.6,1.15),r.uniform(0,.35)) for _ in range(n)]
    def update(s,T,o_,floor=.1,v=6.5,R=3.2):
        for o,a,q,w,dl in s.o: u=T-dl*.5; z=o_[2]+v*w*u-7*u*u; o.hide_render=u<0; d=u if z>floor or v*w-14*u>0 else (v*w+math.sqrt((v*w)**2+28*(o_[2]-floor)))/14; o.location=(o_[0]+math.cos(a)*R*q*d,o_[1]+math.sin(a)*R*.55*q*d-.3,max(floor,z)); o.rotation_euler=(a+d*5,d*4,a)
def popmesh():
    if 'pcm' in D.meshes: return D.meshes['pcm']
    b=IB().se((0,0,0),(.5,.5,.5),'#fff3c8',k=10); [b.se(p,(.42,.42,.40),c,k=10) for p,c in(((.45,0,.25),'#fffae2'),((-.4,.1,.3),'#fff3c8'),((0,-.45,.2),'#fffae2'),((.1,.35,.4),'#ffe9a0'),((0,0,-.4),'#ffd870'))]; return b.done('pcm')
# ---------- dining room
def diner(wall='#1d7f6d',stripe='#2a9a86',cloth='#fff1d0',win=True,tv=True,k_=1.):
    "evening room, table across the front (top z=1.62, y -2.2..-.7). returns (group of things that can fall, tv light)"
    M=clay; rbox('w',(18,.4,16),M('dw'+wall,wall,scale=.6,bump=.5),None,(0,3.6,7.8)); [rbox('ws',(.5,.14,16),M('ds'+stripe,stripe,scale=.6,bump=.5),None,(i*1.55+.3,3.38,7.8),bev=.05,sub=1) for i in range(-5,6)]; rbox('sk',(18,.3,.7),M('wood2','#a8622f'),None,(0,3.3,.35),bev=.08); g=empty('dng'); rbox('fl',(18,13,.3),M('dfl','#7c3f2c',scale=.6),None,(0,-2,-.15))
    rbox('tt',(5.3,1.9,.24),M('twood','#c98645'),g,(0,-1.45,1.5),bev=.09); rbox('tc',(4.7,2.0,.10),M('clo'+cloth,cloth),g,(0,-1.46,1.63),bev=.04); rbox('tcf',(4.7,.10,.95),M('clo'+cloth,cloth),g,(0,-2.44,1.18),bev=.04); [ball('dot',(.13,.03,.13),M('red','#d8352e'),g,(-2.0+.8*i,-2.50,1.38-.36*(i%2)),seg=12,lmp=0) for i in range(6)]; [rbox('tl',(.26,.26,1.4),M('wood2','#a8622f'),g,(x,y,.7),bev=.07) for x in(-2.3,2.3) for y in(-2.1,-.8)]
    rbox('cb',(1.9,.2,2.2),M('wood2','#a8622f'),g,(0,1.15,1.9),bev=.14); rbox('cs',(1.8,1.5,.2),M('wood2','#a8622f'),g,(0,.35,.85),bev=.08)
    Tube('lp',.08,M('dk','#23243a'),None,n=2).update([(2.75,2.6,0),(2.75,2.6,4.6)]); ball('lsh',(.72,.72,.6),gloss('lampsh','#ffb347',.6,1.5),None,(2.75,2.6,4.8),seg=26,lmp=.02,shape=lambda p:Vector((p.x*(1-.3*p.z),p.y*(1-.3*p.z),max(-.7,min(.75,p.z)))))
    if win: rbox('wf',(2.3,.2,2.5),M('white','#f7f3ea'),None,(-2.25,3.3,5.5)); rbox('wg',(1.95,.14,2.15),gloss('nsky','#1b2a66',.4,.5),None,(-2.25,3.22,5.5),lmp=0); ball('mn',(.42,.1,.42),gloss('moon','#fff0c2',.6,2),None,(-1.95,3.12,5.9),seg=20); rbox('b1',(.10,.16,2.2),M('white','#f7f3ea'),None,(-2.25,3.14,5.5)); rbox('b2',(2.0,.16,.10),M('white','#f7f3ea'),None,(-2.25,3.14,5.5))
    world('#5a4a8a',.42*k_); area((-4.2,-8,8),(0,0,2.8),2.6,760*k_,(1,.86,.66)); area((2.5,1.4,4.6),(0,0,2.6),1.2,160*k_,(1,.62,.28)); rim((.3,.8,1),(1,.5,.25),420*k_,5.5,2.4); return g,area((4.2,-6.0,2.4),(0,0,2.8),1.6,330*k_,(.55,.8,1),'tv')
class Spag:
    "plate of spaghetti at loc; splat(q) = seconds since a face hit it"
    def __init__(s,parent=None,loc=(0,-1.45,1.72),sc=1.):
        s.g=empty('spg',parent,loc); s.g.scale=(sc,)*3; s.loc=Vector(loc); inst(IB().lathe([(0,0),(.85,0),(1.10,.14),(1.06,.19),(.82,.08),(0,.08)],'#fdfaf2',k=44).torus(1.0,.03,'#3f7fd8',(0,0,.16)).done('plt10'),(0,0,0),(0,0,0),1.).parent=s.g; r=random.Random(6); Y=clay('pasta','#ffd76a',rough=.4,bump=.3); R_=clay('sauce','#e0301c',rough=.25); s.h=empty('hp',s.g)
        for i in range(20):
            a=r.uniform(0,6.28); q=r.uniform(.30,.62); Tube('nd',.060,Y,s.h,n=7).update([(q*math.cos(a+j*.95)*(1+.2*math.sin(j*2)),q*math.sin(a+j*.95),.16+.34*(1-q)+.13*math.sin(j*1.7+i)+.012*i*(1-q)) for j in range(7)])
        ball('sc',(.42,.42,.16),R_,s.h,(0,0,.52),seg=24,lmp=.1); M_=clay('mball','#8a4326',bump=.9); [ball('mb',.19,M_,s.h,p,seg=18,lmp=.06) for p in((-.22,-.15,.70),(.24,-.05,.68),(.02,.12,.80),(.42,-.36,.44),(-.48,-.28,.42))]
        s.f=[(Tube('fn',.060,Y,None,n=5),r.uniform(0,6.28),r.uniform(.5,1.),r.uniform(.7,1.2),r.uniform(0,6)) for _ in range(16)]; s.d=Drops(34,7,(.05,.15),R_); s.m=[ball('fm',.19,M_,None,seg=18,lmp=.06) for _ in range(4)]
    def splat(s,q):
        on=q>=0; s.h.scale=(1,1,.72) if not on else (1.35,1.35,.45); s.d.burst(q if on else -1,tuple(s.loc+Vector((0,-.1,.35))),3.4,5.5,10.,1.1)
        for o,a,v,w,ph in s.f:
            o.o.hide_render=not(on and q<1.1); u=max(0,q); c=s.loc+Vector((math.cos(a)*(.5+3.2*v*u),math.sin(a)*(.4+1.8*v*u)-.2,.35+5.8*w*u-10*u*u)); o.update([c+Vector((.34*(j-2)*math.cos(ph+u*5),.1*math.sin(j*2),.26*math.sin(j*1.6+ph)+.34*(j-2)*math.sin(ph+u*5))) for j in range(5)])
        for i,o in enumerate(s.m): a=.5+i*1.9; u=max(0,q); o.hide_render=not(on and q<1.1); o.location=s.loc+Vector((math.cos(a)*(.4+2.6*u),math.sin(a)*(.3+1.4*u)-.2,.4+(5+i*.5)*u-10*u*u))
def noodlehair(b):
    "spaghetti and sauce stuck on a head"
    Y=clay('pasta','#ffd76a',rough=.4,bump=.3); g=empty('nh',b.head); r=random.Random(9)
    for i in range(7): x=-.75+.25*i; Tube('hn',.06,Y,g,n=5).update([hsurf(x*.8,.70,push=.14),hsurf(x*.95,.48,push=.16)+Vector((0,0,.05)),hsurf(x,.20,push=.20),hsurf(x*1.02,-.02-.1*(i%3),push=.16),hsurf(x*1.0+.06,-.16-.16*(i%3),push=.14)])
    ball('hs',(.34,.2,.14),clay('sauce','#e0301c',rough=.25),g,hsurf(.12,.66,push=.12),seg=20,lmp=.15); ball('hm',.2,clay('mball','#8a4326',bump=.9),g,(-.1,-.35,1.12),seg=18,lmp=.06); return g
class Telly:
    "fat old TV facing us: on screen a clown on a red stage gets a custard pie. update(T)"
    def __init__(s,loc=(0,0,3.4)):
        M=clay; s.g=empty('tly',None,loc); rbox('tb',(5.1,1.4,4.3),M('tvw','#e88a2e'),s.g,(0,.5,0),bev=.5,seg=8); rbox('tf',(4.3,.3,3.3),M('tvb','#3a3350'),s.g,(-.22,-.22,.08),bev=.4,seg=8); rbox('ts',(3.8,.2,2.9),gloss('tvs','#c8243c',.5,.55),s.g,(-.22,-.36,.08),bev=.35,seg=8,lmp=0); [rbox('cu',(.34,.12,2.7),gloss('tvc','#e84058',.5,.5),s.g,(-1.72+i*.50,-.46,.08),bev=.05,sub=1,lmp=0) for i in range(7)]; [ball('kn',(.20,.14,.20),M('sun','#ffd23c'),s.g,(2.18,-.26,z),seg=18) for z in(.9,.3)]; [rbox('gr',(.42,.1,.07),M('dk','#23243a'),s.g,(2.18,-.24,-.45-.18*i),bev=.02,sub=1) for i in range(5)]
        for sx in(-1,1): Tube('an',.05,M('metal','#cfd6de',rough=.25),s.g,n=2).update([(sx*.1,.4,2.1),(sx*1.05,.4,3.3)]); ball('ab',.13,M('red','#d8352e'),s.g,(sx*1.05,.4,3.3),seg=14)
        S_=M('clsk','#ffe3c8'); s.c=empty('cl',s.g,(-.22,-.85,-.35)); ball('ch',(.86,.42,.86),S_,s.c,seg=40); s.f=Face(s.c,(0,-.36,.06),.66,S_,browc='#3a1020'); ball('cn',.21,gloss('cnose','#ff2a2a',.15,.3),s.c,(0,-.66,-.02),seg=20); [ball('chh',.34,M('clh','#37b6f0'),s.c,(sx*.92,.02,.28+.3*j),seg=18,lmp=.12) for sx in(-1,1) for j in(0,1)]; inst(IB().lathe([(0,0),(.5,0),(.02,.95),(0,.95)],'#7bdc5a').se((0,0,1.0),(.13,.13,.13),'#ffd23c',k=12).done('chat'),(0,0,.72),(0,0,0),1.).parent=s.c; [ball('bw',(.34,.16,.24),M('sun','#ffd23c'),s.c,(sx*.34,-.30,-1.02),seg=18) for sx in(-1,1)]; ball('bwc',.13,M('red','#d8352e'),s.c,(0,-.38,-1.02),seg=14)
        s.p=empty('pie',s.g); W_=M('cream2','#fff8ea'); inst(IB().lathe([(0,0),(.66,0),(.84,.22),(.78,.24),(0,.2)],'#d99a4e',k=30).done('pie10'),(0,0,0),(math.pi/2,0,0),1.).parent=s.p; [ball('pc',r_,W_,s.p,(x,-.28,z),seg=18,lmp=.08) for x,z,r_ in((0,0,.34),(.36,.1,.28),(-.34,.14,.28),(.14,-.36,.28),(-.2,-.34,.26),(.05,.38,.28))]; s.sp=empty('spl',s.c,(0,-.52,.02)); [ball('sb',r_,W_,s.sp,(x,0,z),seg=18,lmp=.1).__setattr__('scale',(1,.5,1)) for x,z,r_ in((0,-.3,.34),(.42,-.1,.30),(-.42,-.12,.30),(.25,.42,.24),(-.3,.40,.26),(.62,.24,.16),(-.66,.2,.17),(.1,-.68,.2),(-.5,-.5,.18))]
    def update(s,T,hit=.55):
        w=T-hit; s.p.hide_render=False; show(s.p,w<0); s.p.location=(-.22+3.6*(1-ease(max(0,T)/hit))-.0,-1.55,-.3+.7*math.sin(math.pi*min(1,T/hit))); show(s.sp,w>=0); j=.16*math.exp(-max(0,w)*6)*(w>=0); s.c.rotation_euler=(0,.10*math.sin(T*7)-j*2*math.cos(w*22),0); s.c.scale=(1+j,1,1-j); s.f.pose(mouth='open',mo=(1.1,.9) if w<0 else (1.5,1.2),eye=1.1,look=(.7,0) if w<0 else (.3*math.sin(T*20),0),brow=-.2 if w<0 else -1); s.g.rotation_euler=(0,.03*math.sin(w*30)*math.exp(-max(0,w)*6)*(w>=0),0)
        for o in s.f.r.children: pass
# ---------- insides
class Lungs:
    "two lungs pleated like an accordion, squeezed from both sides by rib hands. update(q 0 open..1 squashed,t)"
    def __init__(s):
        P1=clay('lung','#ff8fa6',rough=.4); P2=clay('lung2','#e8607f',rough=.4); s.g=empty('lgs'); s.l=[]; B_=clay('bone8','#f4e3c4',bump=.6)
        for sx in(-1,1):
            g=empty('lu',s.g); n=9; v=[];f=[];m=36; R=4*n
            for i in range(R+1):
                u=i/R; e=math.sin(math.pi*min(1,max(0,.07+u*.86)))**.55; z_=1+.12*(1 if (i%4) in(1,2) else -1)*(0<i<R)
                for j in range(m): a=2*math.pi*j/m; v.append((sx*(u-.0)*2.0,.80*e*z_*math.cos(a),1.55*e*z_*math.sin(a)*(1.12-.25*u)+(.25-.35*u)*.6))
            f=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(R) for j in range(m)]; o=mesh('ac',lump(v,.02,1.4,3),f,P1,g); o.data.materials.append(P2)
            for p in o.data.polygons: p.material_index=1 if (p.index//m)%4 in(0,3) else 0
            fc=Face(g,(0,-.95,.2),.62,P1,gap=.50,browc='#a02848'); s.l.append((sx,g,fc,o))
            s.__dict__.setdefault('r',[]).append([(Tube('rb',.17,B_,None,n=5,radii=[.9,1,1,.9,.8]),j) for j in range(5)]); hd=empty('hn'); ball('hp',(.34,.40,.46),clay('glove','#f7f3ea'),hd,seg=24); [Tube('hf',.13,clay('glove','#f7f3ea'),hd,n=3).update([(-sx*.05,-.28,z),(-sx*.30,-.55,z),(-sx*.55,-.62,z)]) for z in(.28,.06,-.16,-.36)]; s.__dict__.setdefault('h',[]).append(hd)
        T_=clay('wpipe','#ffd0d8'); s.w=Tube('wp',.30,T_,None,n=4); s.w.update([(0,.2,8.5),(0,.1,6.9),(0,0,5.9),(0,.1,5.3)]); [inst(IB().torus(.32,.08,'#f2a9b8',k=24).done('wr10'),(0,.1,5.6+.36*i),(0,0,0),1.) for i in range(7)]; s.b=[Tube('wb',.20,T_,None,n=3) for _ in(0,1)]; s.pf=[(ball('ap',r_,clay('air','#dff4ff'),None,seg=16,lmp=.08),i/12) for i,r_ in enumerate([.24,.32,.2,.28,.36,.22]*2)]
    def update(s,q,t,out=1.,z=3.35,**f):
        w=1.06-.60*q
        for i,(sx,g,fc,o) in enumerate(s.l):
            g.location=(sx*.30,0,z); o.scale=(w,1+.14*q,1+.16*q); fc.r.location=(sx*(.15+.92*w),-.98-.12*q,.28); fc.r.scale=(.62-.20*q,)*3; d=dict(eye=1.05+.35*q,pup=1-.4*q,mouth='open',mo=(1.0-.1*q,.7+.8*q),brow=-.4-.6*q,browh=.08+.1*q,look=(-sx*.2,.1)); d.update(f); fc.pose(**d); X=sx*(.34+2.0*w+.28+.35*q)
            s.h[i].location=(X,-.30,z+.1)
            for tb,j in s.r[i]: zz=z+1.9-.95*j; tb.update([(sx*.15,1.9,zz+.25),(sx*2.2,1.75,zz+.35),(sx*(3.0*.55+abs(X)*.55),.9,zz+.1),(X+sx*.12,.1,zz*.45+(z+.1)*.55),(X+sx*.02,-.15,z+.1+(zz-z)*.25)])
            s.b[i].update([(0,.1,5.35),(sx*.35,.05,5.0),(sx*.62,0,4.55)])
        for o,u in s.pf: v=(t*2.0+u)%1; o.location=(.35*math.sin(u*40)*v,-.35,6.6+2.6*v); o.scale=(max(.001,(.5+v)*out*(1-.3*v)),)*3; o.hide_render=out<.1
class NerveDesk:
    "a nerve on duty: big lever, eight lamps, two glowing cables down to a pair of legs. update(level 1..0,t)"
    def __init__(s):
        M=clay; s.y=clay('nrv','#ffc23a',rough=.35); rbox('dk1',(4.6,.8,3.0),M('desk','#3b56c9'),None,(.55,1.2,4.45),bev=.3,seg=6); rbox('dk2',(1.0,.3,2.7),M('dk','#23243a'),None,(2.1,.72,4.5),bev=.12); s.lm=[ball('lm%d'%i,(.30,.12,.13),gloss('nl%d'%i,('#ff4a38','#ff8a2a','#ffc02e','#ffd23c','#c8e040','#8fe04a','#5ddb6a','#3fd07a')[i],.3,1.),None,(2.1,.52,3.38+.32*i),seg=18,lmp=0) for i in range(8)]
        rbox('sl',(.34,.2,2.3),M('dk','#23243a'),None,(.75,.74,4.5),bev=.1); s.lv=empty('lvr'); Tube('ls',.11,M('metal','#cfd6de',rough=.25),s.lv,n=2).update([(0,.3,0),(0,-.7,0)]); ball('lk',.30,M('red','#d8352e'),s.lv,(0,-.8,0),seg=24)
        s.g=empty('nv'); ball('nb',(.95,.72,.90),s.y,s.g,seg=46,shape=lambda p:p*(1+.10*math.sin(5*math.atan2(p.z,p.x)+.8)+.03)); [Tube('dn',.11,s.y,s.g,n=3,radii=[1.5,.9,.45]).update([(.72*math.cos(a),0,.70*math.sin(a)),(1.05*math.cos(a+.12),.0,1.05*math.sin(a+.12)),(1.35*math.cos(a-.05),0,1.38*math.sin(a-.05))]) for a in(.55,1.15,1.75,2.35,2.9,3.6)]; s.f=Face(s.g,(0,-.62,.02),.72,s.y,gap=.48,browc='#8a4a08'); s.a=[Tube('na',.11,s.y,None,n=3) for _ in(0,1)]; s.h=[ball('nh',.21,clay('glove','#f7f3ea'),None,seg=18) for _ in(0,1)]
        s.cm=[gloss('cb%d'%i,'#ffe45a',.3,1.5) for i in(0,1)]; s.c=[Tube('cb',.13,s.cm[i],None,n=5) for i in(0,1)]; SK_=clay('skin',SK,sss=0,var=.05); SH_=clay('short','#d8352e'); s.hp=ball('hp',(1.0,.62,.50),SH_,None,(0.1,-.2,2.15),seg=36); s.l=[Tube('lg',.20,SK_,None,n=7) for _ in(0,1)]; s.cu=[Tube('lc',.34,SH_,None,n=2) for _ in(0,1)]; s.s=[]
        for i in(0,1): g=empty('ns'); g.scale=(1.25,)*3; ball('sh',(.24,.38,.2),clay('white','#f7f3ea'),g,(0,-.14,.02),shape=lambda p:Vector((p.x,p.y,max(p.z,-.55)+.05))); rbox('so',(.46,.74,.1),SH_,g,(0,-.14,-.12),bev=.05); s.s.append(g)
        s.sp=[Tube('zz',.05,gloss('zap','#ffe04a',.4,2.4),None,n=4,radii=[1,1,1,.3]) for _ in range(4)]
    def update(s,q,t,k=0,**f):
        zl=3.65+1.7*q; s.lv.location=(.75,.45,zl)
        for i in range(8): on=(i+.5)/8<q; m=MATS['nl%d'%i].node_tree.nodes['Principled BSDF']; m.inputs['Emission Strength'].default_value=1.9 if on else .02; m.inputs['Base Color'].default_value=srgb(('#ff4a38','#ff8a2a','#ffc02e','#ffd23c','#c8e040','#8fe04a','#5ddb6a','#3fd07a')[i] if on else '#4a4a62')
        h=ha(k); c=Vector((-1.35,-.35,4.55-.25*(1-q)+.12*h)); s.g.location=c; s.g.rotation_euler=(0,.10*math.sin(t*5)+.12*(1-q),0); s.g.scale=(1+.05*h,1,1-.05*h); d=dict(mouth='open',mo=(1.5,1.1+.4*h),eye=1.,lid=.15,brow=-.5,browh=.1,look=(.5,-.2)); d.update(f); s.f.pose(**d); H=[c+Vector((-.9,-.9,-.35+.1*h)),Vector((.62,-.55,zl))]
        for i,sx in enumerate((-1,1)): a=c+Vector((sx*.75,-.2,-.12)); s.a[i].update([a,(a+H[i])/2+Vector((sx*.1,-.15,-.22)),H[i]]); s.h[i].location=H[i]
        for i,sx in enumerate((-1,1)):
            p=s.cm[i].node_tree.nodes['Principled BSDF'] if s.cm[i].node_tree else None; p.inputs['Emission Strength'].default_value=(.1+2.2*q)*(1 if q>.9 else .6+.4*math.sin(t*30+i)); p.inputs['Base Color'].default_value=mix(srgb('#6a6048'),srgb('#ffe45a'),q); s.c[i].update([(.55+sx*.35,.5,3.05),(.45+sx*.5,-.1,2.85),(.1+sx*.55,-.55,2.75),(.1+sx*.5,-.7,2.5),(.1+sx*.5,-.55,2.25)])
            w=1-q; ft=Vector((.1+sx*(.55+.35*w),-.35-.1*w,.25)); a=Vector((.1+sx*.5,-.2,1.95-.55*w)); P=[]
            for j in range(7): u=j/6; e=math.sin(math.pi*u); P.append(a.lerp(ft+Vector((0,.1,.15)),u)+Vector((w*.62*e*math.sin(u*9+t*9+i*2),-.25*w*e*math.cos(u*8+t*8),0)))
            s.l[i].update(P); s.cu[i].update([a+Vector((0,0,.15)),a.lerp(P[1],1.)+Vector((0,0,-.05))]); s.s[i].location=ft; s.s[i].rotation_euler=(0,sx*.5*w,sx*.3)
        s.hp.location=(.1,-.2,2.15-.55*(1-q)+.06*h*(1-q))
class Bladder:
    "yellow bag with a face, legs crossed, both hands on the plug. update(t,k,full,go) go = seconds since it let go (<0: holding)"
    def __init__(s):
        s.M=clay('blad','#ffb73a',rough=.3); s.g=empty('bla'); s.b=ball('bb',(1.55,1.15,1.45),s.M,s.g,seg=60,lmp=.02,shape=lambda p:Vector((p.x*(1-.18*p.z**2+.0*p.z)*(1-.30*max(0,-p.z)),p.y*(1-.25*max(0,-p.z)),p.z*(1.0 if p.z>0 else 1.18)))); s.f=Face(s.g,(0,-1.0,.25),1.0,s.M,gap=.48,browc='#a8420e'); s.a=[Tube('ba',.14,s.M,s.g,n=3) for _ in(0,1)]; s.h=[ball('bh',.25,clay('glove','#f7f3ea'),s.g,seg=20) for _ in(0,1)]; s.l=[Tube('bl',.15,s.M,s.g,n=3) for _ in(0,1)]; s.s=[ball('bs',(.27,.42,.20),clay('gshoe','#7a3fd0'),s.g,seg=18) for _ in(0,1)]; P=clay('blpk','#e88a2e',rough=.35); Tube('bn',.30,P,s.g,n=2,radii=[1.3,1.]).update([(0,-.2,-1.35),(0,-.25,-1.95)]); s.pl=ball('pl',(.33,.33,.22),clay('red','#d8352e'),None,seg=20); s.Y=gloss('pee','#ffd52e',.08); s.j=Tube('bj',.26,s.Y,None,n=5,radii=[.9,1,1.1,1.25,1.6]); s.d=Drops(44,5,(.07,.19),s.Y); [Tube('bu',.17,P,s.g,n=3,radii=[.8,1,1]).update([(sx*.95,.1,1.05),(sx*1.5,.2,1.9),(sx*1.9,.3,3.4)]) for sx in(-1,1)]
    def update(s,t,k,full,go,z=3.9,**f):
        h=ha(k); r=max(0,go); on=go>=0; sh=1+.12*full*(not on)-.30*ease(r/1.0); w=.05*math.sin(t*31)*full*(not on); s.g.location=(w,0,z+.10*h*(not on)); s.g.scale=(sh*(1+.04*h),sh,sh*(1-.04*h)); d=dict(mouth='open' if (not on or r>.12) else 'wavy',mo=(1.35,1.2+.3*h),eye=1.1,brow=-1.,browh=.12,look=(0,-.1)); 
        d.update(f); s.f.pose(**d)
        for i,sx in enumerate((-1,1)):
            H=Vector((sx*.16,-1.0,-1.78)) if not on else Vector((sx*(.2+1.9*ease(r/.18)),-.9,-1.7+2.5*ease(r/.22))); a=Vector((sx*1.25,-.35,-.25)); s.a[i].update([a,(a+H)/2+Vector((sx*.5,-.2,-.05)),H]); s.h[i].location=H
            ft=Vector((-sx*.45 if not on else sx*.95,-.75-.12*i,-2.55)); hp=Vector((sx*.62,-.1,-1.15)); s.l[i].update([hp,(hp+ft)/2+Vector((sx*.35,-.3,0)),ft]); s.s[i].location=ft+Vector((0,-.1,-.08))
        o_=Vector((0,-.25,z-1.95*sh)); s.pl.location=o_+(Vector((0,-.1,0)) if not on else Vector((1.4*r,-3.5*r,-2.*r-6*r*r))); s.pl.hide_render=r>.8; s.j.o.hide_render=not on; q=min(1,r/.12); s.j.update([(0+.05*math.sin(t*23+i),-.25-.02*i,o_.z+(-.9-o_.z)*q*i/4) for i in range(5)]); s.d.fountain(t,(0,-.6,-.15),2.6,4.2,9.,.9,1.5,on and r>.1)
class Endo:
    "endorphin: a gold smiley with stubby arms"
    def __init__(s,i=0):
        s.M=clay('endo','#ffcf33',rough=.25); s.g=empty('end'); ball('eb',.50,s.M,s.g,seg=30); s.f=Face(s.g,(0,-.42,.04),.50,s.M,gap=.40,browc='#a86a08'); s.a=[Tube('ea',.07,s.M,s.g,n=2) for _ in(0,1)]; s.h=[ball('eh',.12,clay('glove','#f7f3ea'),s.g,seg=12) for _ in(0,1)]
    def pose(s,loc,sc=1.,rot=(0,0,0),up=1.,**f):
        s.g.location=loc; s.g.scale=(sc,)*3; s.g.rotation_euler=rot; d=dict(mouth='open',mo=(1.3,1.),eye=1.05); d.update(f); s.f.pose(**d)
        for i,sx in enumerate((-1,1)): H=(sx*.78,-.15,.10+.45*up); s.a[i].update([(sx*.42,-.1,-.05),H]); s.h[i].location=H
class Vein:
    "glass vein running down to the heart with red cells in it; pinched by two fists at z=zp. update(t,pinch 0-1)"
    def __init__(s,zp=5.3,top=10.5,bot=3.4):
        s.zp,s.top,s.bot=zp,top,bot; G_=glassm(.06); s.v=empty('ven'); n=40; s.n=n; m=32; s.m=m; v=[(0,0,0)]*((n+1)*m); s.o=mesh('vg',v,[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n) for j in range(m)],G_); me=IB().lathe([(0,-.12),(.5,-.2),(.82,-.24),(1,0),(.82,.24),(.5,.2),(0,.12)],'#f0302e',k=22).done('rbc10'); r=random.Random(3); s.c=[(inst(me,(0,0,0),(r.uniform(.4,1.4),r.uniform(0,6),0),.34),r.uniform(-.8,.8),r.uniform(-.55,.55),i/34,r.uniform(0,6)) for i in range(34)]
        s.h=[]; s.R=[Tube('vr',.07,clay('red','#d8352e'),None,n=25) for _ in(0,1)]
        for sx in(-1,1): g=empty('fst'); B_=clay('bone8','#f4e3c4',bump=.6); Tube('fa',.40,B_,g,n=3).update([(sx*.3,0,0),(sx*1.8,.2,.25),(sx*4.2,.8,.1)]); ball('fp',(.62,.72,.70),clay('glove','#f7f3ea'),g,seg=30); [Tube('ff',.19,clay('glove','#f7f3ea'),g,n=3).update([(sx*.05,-.62,z),(-sx*.28,-.80,z),(-sx*.42,-.50,z)]) for z in(.42,.14,-.14,-.42)]; s.h.append(g)
    def r(s,z,p): return 1.12*(1-.80*p*math.exp(-((z-s.zp)/.85)**2))*(1+.10*p*math.exp(-((z-s.zp-2.2)/1.2)**2))
    def update(s,t,p,flow=None):
        co=[]
        for i in range(s.n+1):
            z=s.bot+(s.top-s.bot)*i/s.n; R=s.r(z,p)
            for j in range(s.m): a=2*math.pi*j/s.m; co+=[R*math.cos(a),R*math.sin(a)*.9,z]
        s.o.data.vertices.foreach_set('co',np.asarray(co,np.float32)); s.o.data.update()
        for q,tb in enumerate(s.R): z=(s.bot,s.top)[q]; R=s.r(z,p)+.03; tb.update([(R*math.cos(a*math.pi/12),.9*R*math.sin(a*math.pi/12),z) for a in range(25)])
        for i,sx in enumerate((-1,1)): s.h[i].location=(sx*(s.r(s.zp,p)+.62+.5*(1-p)),-.15,s.zp)
        for i,(o,x,y,u,ph) in enumerate(s.c):
            a=(u+t*.42)%1; b_=1-.52*a if i%5 else None      # most cells pile up above the pinch
            z0=s.top-(s.top-s.bot)*a; zj=s.zp+.75+(s.top-s.zp-.75)*(1-a)
            z=z0 if i%5==0 else z0+(zj-z0)*ease(p*1.3); R=s.r(z,p); k_=min(1,(R-.30)/.75) if R>.33 else .05; o.location=(x*R*.72,y*R*.6-.05,z+.05*math.sin(t*17+ph)*p); o.rotation_euler=(1.0+.5*math.sin(t*3+ph),ph+t*1.2*(1-p),0); sc=.34*min(1,.55+.45*R/1.1) if R>.5 else .22; o.scale=(sc,)*3
class PotBrain:
    "a brain in a pressure cooker, dial in the red, steam. update(t,k,p)"
    def __init__(s,word='STRESS'):
        S_='#aeb8c8'; s.p=inst(IB().lathe([(0,0),(1.95,0),(2.10,.12),(2.14,1.9),(2.24,1.95),(2.24,2.10),(2.02,2.10),(1.98,.2),(0,.16)],S_,k=48).done('pot10'),(0,0,.5),(0,0,0),1.); [rbox('ph',(.75,.6,.30),clay('dk','#23243a'),None,(sx*2.5,0,2.1),bev=.13) for sx in(-1,1)]; n=num(word,'#d8352e',.66); n.location=(-.45,-2.16,1.15); s.n=n; s.B=Brain(arms=False); s.l=empty('lid'); inst(IB().lathe([(0,.62),(.5,.60),(1.5,.38),(2.15,.08),(2.22,0),(2.05,-.06),(0,.0)],S_,k=48).se((0,0,.82),(.34,.34,.24),'#23243a').done('lid10'),(0,0,0),(0,0,0),1.).parent=s.l
        s.d=empty('dial',None,(1.62,-2.0,2.72)); disc10(s.d); s.d.scale=(.86,)*3; s.nd=empty('ndl',s.d,(0,-.20,0)); rbox('nn',(.09,.06,.52),clay('dk','#23243a'),s.nd,(0,0,.22),bev=.03,sub=1); s.st=[(ball('sm',r_,clay('steam','#f2f6ff'),None,seg=16,lmp=.1),i/20,(-1,1)[i%2]) for i,r_ in enumerate([.26,.34,.22,.30,.38]*4)]
        s.f=Flames([(-1.4,-.9,.0,.8),(-.7,-1.2,.0,.9),(0,-1.3,.0,1.),(.7,-1.2,.0,.9),(1.4,-.9,.0,.8)])
    def update(s,t,k,p,lit=1.,**f):
        j=p*(.05*math.sin(k*2.6)); s.B.pose((j,0,3.15+.25*p),(0,.03*math.sin(t*9)*p,0),1.0,1+.04*math.sin(t*12)*p,**{**dict(mouth='wavy',eye=1.1+.2*p,pup=1-.4*p,brow=-1.,browh=.1+.1*p),**f}); s.l.location=(j*1.5,.15,4.75+.45*p+.20*p*abs(math.sin(k*2.1))); s.l.rotation_euler=(0,.10*math.sin(k*1.7)*p-.08*p,0); s.nd.rotation_euler=(0,-2.1+4.0*p+.12*math.sin(k*2.9)*p,0); s.f.update(t,lit)
        for o,u,sx in s.st: v=(t*1.5+u)%1; o.location=(sx*(1.7+2.0*v)+.2*math.sin(u*50),-.5-.6*v,4.75+1.3*v+.6*math.sin(u*31)*v); o.scale=(max(.001,(.5+1.1*v)*p*(1-v)**.3),)*3; o.hide_render=p<.1
def disc10(g):
    o=inst(IB().lathe([(0,-.12),(.72,-.12),(.80,0),(.72,.12),(0,.12)],'#fdfaf2',rot=UP,k=36).torus(.76,.09,'#c9a13a',rot=UP,k=36).done('dia10'),(0,0,0),(0,0,0),1.); o.parent=g
    for i in range(7): a=-2.1+i*.70; ball('dt',.085,gloss('dg%d'%i,('#3fd07a','#8fe04a','#ffd23c','#ffb02e','#ff7a2a','#ff4a38','#e0202e')[i],.4,.4),g,(.54*math.sin(a),-.15,.54*math.cos(a)),seg=10,lmp=0)
# ---------- school
def schoolyard(sky='#62b2e2',light=(1,.90,.72),k_=1.,trees=True):
    "small country school: cream walls, green door with a board over it, tin roof, red earth. Door at (0,9.0). returns door empty (rotate z to open), board group"
    M=clay; gr=rbox('gr',(70,84,.4),M('earth','#d08a55',scale=.4,bump=.7),None,(0,-6,-.2)); rbox('w',(21,.6,5.2),M('swal','#f6e6c0',scale=.6),None,(0,10,2.6)); rbox('wb',(21.1,.66,1.2),M('swb','#2f8f7a',scale=.6),None,(0,9.98,.6),bev=.05); rf=rbox('rf',(23,5.0,.35),M('roof','#b0523a',scale=.6),None,(0,9.8,5.75),bev=.1,rot=(.42,0,0)); [rbox('rr',(.16,5.0,.14),M('roof2','#c8664a'),None,(-11+i*1.1,9.72,5.97),bev=.05,rot=(.42,0,0),sub=1) for i in range(21)]
    rbox('df',(2.9,.3,4.2),M('white','#f7f3ea'),None,(0,9.72,2.0),bev=.1); rbox('dh',(2.3,.2,3.8),M('dk','#23243a'),None,(0,9.60,1.9),bev=.06); d=empty('dr',None,(-1.12,9.48,0)); rbox('dd',(2.24,.2,3.7),M('sdr','#2f8f4a'),d,(1.12,0,1.88),bev=.08); [rbox('dp',(.85,.1,1.3),M('sdr2','#3fa85c'),d,(x,-.12,z),bev=.05) for x in(.62,1.62) for z in(1.05,2.75)]; ball('kb',.12,M('sun','#ffd23c'),d,(1.98,-.2,1.9),seg=14)
    for x in(-7.6,-4.2,4.2,7.6): rbox('wf',(2.0,.2,1.8),M('white','#f7f3ea'),None,(x,9.66,3.0)); rbox('wg',(1.65,.14,1.45),gloss('swin','#4a7fa8',.3,.15),None,(x,9.58,3.0),lmp=0); rbox('wv',(.10,.16,1.5),M('white','#f7f3ea'),None,(x,9.5,3.0),sub=1)
    b=empty('brd',None,(0,7.0,5.35)); rbox('bb',(4.0,.24,1.05),M('sbd','#23506a'),b,bev=.1); n=num('SCHOOL','#fff6e4',.72,b); n.location=(0,-.18,0)
    [ball('hl',(rx,3,rz),M('sh'+c,c,scale=.4,bump=.8),None,(x,24,0),lmp=.03,seg=40) for x,rx,rz,c in((-11,12,6.5,'#6fae5a'),(10,14,8.0,'#5a9c58'))]; rbox('sky',(90,.3,60),gloss('sky10',sky,.95,.75),None,(0,34,10),lmp=0)
    if trees: tree(-9.6,7.5,1.7); tree(9.8,7.0,1.9,'#4fa854')
    world(sky,.5*k_); area((-9,-12,15),(0,3,1.5),4,3600*k_,light); area((9,-9,8),(0,3,1.5),5,900*k_,(.8,.88,1)); return d,b
def calendar(loc=(0,3.0,5.2)):
    "big tear-off day calendar: returns flip(n,q)"
    g=empty('cal',None,loc); rbox('cb',(3.0,.24,2.9),clay('white','#fdfaf2'),g,bev=.12); rbox('ct',(3.0,.3,.75),clay('red','#d8352e'),g,(0,-.03,1.1),bev=.1); n=num('DAY','#fff8ea',.56,g); n.location=(0,-.25,1.1); m=num('1','#23243a',1.45,g); m.location=(0,-.18,-.38); [inst(IB().torus(.16,.05,'#cfd6de',rot=(0,math.pi/2,0),k=18,m=8).done('crg'),(0,0,0),(0,0,0),1.).__setattr__('parent',g) for _ in()]; pg=rbox('pg',(2.8,.05,1.9),clay('white','#fdfaf2'),g,(0,-.3,-.4),bev=.02,sub=2)
    def flip(d,q):
        m.data.body=str(d); pg.hide_render=q>=.85 or q<=0; q=.45+.55*q; pg.location=(1.5*q,-.35-1.9*q,-.9-2.4*q*q); pg.rotation_euler=(1.3*q,.5*q,0)
    return flip
