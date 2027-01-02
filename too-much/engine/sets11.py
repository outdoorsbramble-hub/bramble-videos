"""Hands, from ep11 (knuckle cracking).  from sets11 import *   (pulls in everything older)
duo() split studio: orange left, blue right; Odo(loc) mechanical five-drum counter .set(value,t); BigHand(sx) giant hand with a face, knuckles that puff (.pose); mitten(b,i) blue mitten on one of Benny's hands
Star() comic crack burst, Shock() ring, Sparks() firework in a joint
Insides: Joint() two bones (left and right) with faces, fluid and pads (.update(gap,pad)), Bub() gas bubble with a face, Strap() tendon held down by a band that rips, XHand() glowing hand bones, lightbox()
Places: library(), stage11(), foam(b) ... people: boy/man/doctor made with person(), tash(b), bow(b)"""
from sets10 import *
from sets10 import _dk
OR,BL='#ff7d2a','#2d6fe8'
def duo(k=1.,n=9,odo=True):
    "split studio; the seam runs up the middle"
    M=clay
    for sx,c,c2 in((-1,OR,'#ff9a45'),(1,BL,'#4a88f5')):
        rbox('w',(11,.4,20),M('du'+c,c,scale=.6,bump=.6),None,(sx*5.5,4.2,8),bev=.03); rbox('f',(11,16,.3),M('df'+c,_dk(c,.72),scale=.6,bump=.6),None,(sx*5.5,-3.4,-.15),bev=.03)
        for i in range(5):
            for j in range(8): ball('dd',(.34,.06,.34),M('dd'+c2,c2),None,(sx*(.9+1.25*i+.6*(j%2)),3.98,.9+1.25*j),seg=16,lmp=0)
    rbox('sm',(.20,.3,20),M('white','#f7f3ea'),None,(0,4.0,8),bev=.06); rbox('sf',(.20,16,.06),M('white','#f7f3ea'),None,(0,-3.4,.02),bev=.02)
    world('#ffe9dc',.42*k); area((-4.2,-8.5,8.5),(0,0,3),2.8,900*k,(1,.90,.78)); area((5,-7,5),(0,0,3),3.5,360*k,(.78,.86,1)); rim((1,.72,.35),(.35,.65,1),640*k,5.6,2.6)
class Odo:
    "counter with n drums, about 1.05 wide each; update(v,roll) v may be fractional, digits roll; comma after drum 2 if v>=1000"
    def __init__(s,loc=(0,2.2,6.9),n=5,sc=1.,col='#23243a',tcol='#fff6e4'):
        s.g=empty('odo',None,loc); s.g.scale=(sc,)*3; s.n=n; M=clay; W_=n*1.02+.7; R=1.12; s.R=R
        rbox('ob',(W_,1.2,2.2),M('dk','#23243a'),s.g,(0,1.0,0),bev=.2,seg=5); F_=M('odf','#ffd23c',rough=.35)
        for z in(-.92,.92): rbox('of',(W_+.3,1.5,.88),F_,s.g,(0,-.10,z),bev=.2,seg=5)
        for x in(-W_/2,W_/2): rbox('os',(.5,1.5,2.72),F_,s.g,(x,-.10,0),bev=.2,seg=5)
        for x in(-W_/2,W_/2):
            for z in(-.98,.98): ball('sc',.10,M('metal','#cfd6de',rough=.25),s.g,(x,-.88,z),seg=12,lmp=0)
        s.d=[]; DM=M('odd','#2b2d4a',bump=.3)
        for i in range(n):
            g=empty('dr',s.g,((i-(n-1)/2)*1.02,.45,0)); o=inst(IB().lathe([(0,-.47),(R,-.47),(R,.47),(0,.47)],'#33365c',k=40).done('drm11'),(0,0,0),(0,math.pi/2,0),1.); o.parent=g
            for d in range(10):
                a=d*math.pi/5; h=empty('dh',g); h.rotation_euler=(a,0,0); m=num(str(d),tcol,1.16,h); m.location=(0,-R-.02,0); m.data.extrude=.03; m.scale=(1.0,.90,1)
            s.d.append(g)
        s.lv=empty('olv',s.g,(W_/2+.35,0,0)); Tube('ol',.09,M('metal','#cfd6de',rough=.25),s.lv,n=2).update([(0,0,0),(.35,-.1,1.0)]); ball('ok',.24,M('red','#d8352e'),s.lv,(.35,-.1,1.1),seg=20); s.loc=Vector(loc); s.sc=sc
    def update(s,v,shake=0.,t=0.):
        for i,g in enumerate(s.d):
            p=10**(s.n-1-i); q=v/p; 
            if p==1: a=q
            else: f=q%1; a=math.floor(q+1e-6)+max(0,(f-(1-1/p*1.))*p) if f>1-1/p else math.floor(q+1e-6)
            g.rotation_euler=(-(a+.07)*math.pi/5,0,0)
        s.g.location=s.loc+Vector((.06*shake*math.sin(t*61),0,.06*shake*math.sin(t*53))); s.g.rotation_euler=(0,.02*shake*math.sin(t*47),0); s.lv.rotation_euler=(.9*shake,0,0)
def plate(txt,loc,w=3.,col='#d8352e',size=.62,rot=0.,tc='#fff6e4'):
    g=empty('plt',None,loc); rbox('pb',(w,.22,size*1.6),clay('pl'+col,col),g,bev=.12); n=num(txt,tc,size,g); n.location=(0,-.17,0); g.rotation_euler=(0,rot,0); return g
class BigHand:
    "giant hand, wrist at the origin, fingers up (+z), about 3.4 tall. thumb points to -sx (towards the middle). pose(loc,sc,rot,puff,st=(3 stretches),curl=(3),bend=(3),face...)"
    def __init__(s,sx=-1,cuff=OR,face=True,parent=None,skin='skin',browc='#a8501a'):
        SK_=MATS.get(skin) or clay('skin',SK,sss=0,var=.05); s.K=clay('knk','#f08a78',bump=.5); s.sx=sx; s.g=empty('bgh',parent); s.b=empty('bhb',s.g); C=clay('cf'+cuff,cuff)
        s.p=ball('bp',(1.02,.52,.98),SK_,s.b,(0,0,1.15),seg=52,shape=lambda p:Vector((p.x*(1+.12*p.z),p.y,p.z*(.96 if p.z>0 else 1.)))); Tube('wr',.56,SK_,s.b,n=2).update([(0,.05,.6),(0,.15,-.5)]); Tube('cu',.74,C,s.b,n=2,radii=[1.,1.08]).update([(0,.1,.20),(0,.2,-.95)]); inst(IB().torus(.76,.15,'#fff6e4',k=32).done('cfr11'),(0,.1,.22),(0,0,0),1.).parent=s.b
        s.f=[Tube('fi',.31,SK_,s.b,n=5,radii=[1.06,1.02,1.,.97,.88]) for _ in range(3)]; s.tp=[ball('ft',.30,SK_,s.b,seg=24) for _ in range(3)]; s.k=[[ball('kn',(.37,.34,.33),s.K if j else SK_,s.b,seg=22,lmp=.05) for j in(0,1)] for _ in range(3)]; s.nl=[ball('nl',(.17,.06,.20),clay('nail','#ffd9c4'),s.b,seg=14,lmp=0) for _ in range(0)]
        s.th=Tube('th',.32,SK_,s.b,n=4,radii=[1.3,1.1,1.,.9]); s.tt=ball('tt',.30,SK_,s.b,seg=22); s.fc=Face(s.b,(0,-.47,1.18),.80,SK_,gap=.42,browc=browc) if face else None; s.bd=[]
    def pose(s,loc=(0,0,0),sc=1.,rot=(0,0,0),puff=0.,st=(1,1,1),curl=(0,0,0),bend=(0,0,0),th=0.,throb=0.,pf=None,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc,)*3; pf=pf or (puff,)*3; s.p.scale=(1+.22*puff+.03*throb,1+.5*puff,1+.13*puff)
        for i in range(3):
            x=(-.66,0,.66)[i]*(1+.16*puff); L=1.42*st[i]*(1,1.10,.98)[i]; c=curl[i]; b_=bend[i]; P=[]; w=pf[i]
            for j in range(5): u=j/4; P.append(Vector((x*(1+.16*u)+b_*(.5*u+.5*math.sin(u*math.pi)*.35),-.05-.95*c*u*u,1.62+L*u*(1-.45*c*u))))
            s.f[i].radii=[(1.06+.35*w)*r_/max(1,st[i])**.35 for r_ in(1.,1.,.98,.94,.86)]; s.f[i].update(P); s.tp[i].location=P[4]; s.tp[i].scale=((1+.35*w)*.96/max(1,st[i])**.2,)*3
            for j,o in enumerate(s.k[i]): q=P[2] if j else P[0]+Vector((0,-.10,.10)); o.location=q; r_=(1+.95*w*(1+.16*throb) if j else 1.+.45*w)/max(1,st[i])**.3; o.scale=(r_,r_,r_); o.hide_render=bool(j) and w<.03
        sx=-s.sx; a=Vector((sx*.62,-.05,.85)); s.th.radii=[(1.3+.3*puff),1.1+.3*puff,1.+.3*puff,.9]; e=Vector((sx*(1.50+.12*puff),-.22-.3*th,1.95+.55*th)); s.th.update([a,Vector((sx*1.15,-.1,1.05)),Vector((sx*1.42,-.16,1.45)),e]); s.tt.location=e; s.tt.scale=(1+.3*puff,)*3
        if s.fc: s.fc.r.location=(0,-.47-.26*puff,1.18); s.fc.pose(**f)
def mitten(b,i=1,col=BL):
    "blue mitten over hand i of any Benny body; returns group"
    g=empty('mit',b.hand[i]); M_=clay('mit'+col,col,bump=.8); sx=(-1,1)[i]; ball('m1',(.33,.27,.42),M_,g,(0,-.03,.28),seg=26); ball('m2',(.13,.13,.22),M_,g,(-sx*.34,-.06,.20),seg=14).rotation_euler=(0,-sx*.6,0); ball('m3',(.30,.29,.12),clay('white','#f7f3ea'),g,(0,0,-.05),seg=20,lmp=.06); return g
class Star:
    "comic burst; update(q seconds since pop, loc, sc)"
    def __init__(s,txt=None,c1='#ffd23c',c2='#fff6e4',n=11,seed=1,tc='#d8352e'):
        s.g=empty('str'); r=random.Random(seed)
        for k,(R,c,y) in enumerate(((1.,c1,0),(.66,c2,-.06))):
            v=[(0,y-.05,0)]; f=[]
            for i in range(2*n): a=math.pi*i/n; q=R*(1 if i%2==0 else .58)*(r.uniform(.86,1.16)); v.append((q*math.cos(a),y,q*math.sin(a)))
            for i in range(2*n): f.append((0,1+i,1+(i+1)%(2*n)))
            mesh('sb',v,f,gloss('sta'+c,c,.5,.75),s.g,smooth=False)
        if txt: m=num(txt,tc,.52,s.g); m.location=(0,-.16,0)
    def update(s,q,loc=(0,0,0),sc=1.,life=.45,rot=0.):
        on=0<=q<life; show(s.g,on); e=back(min(1,(q+.05)/.14))*(1-max(0,(q-life+.12)/.12)) if on else .001; s.g.location=loc; s.g.scale=(max(.001,sc*e),)*3; s.g.rotation_euler=(0,rot,0)
class Shock:
    "expanding glowing ring facing the camera"
    def __init__(s,col='#fff3b0',r=.022): s.o=inst(IB().torus(1,r,col,rot=UP,k=56,m=8).done('shk'+col+str(r)),(0,0,0),(0,0,0),1.); s.o.data.materials.clear(); s.o.data.materials.append(gloss('shm'+col,col,.4,1.8))
    def update(s,q,loc,R=4.,life=.5): on=0<=q<life; s.o.hide_render=not on; s.o.location=loc; s.o.scale=(.1+R*(max(0,q)/life)**.6,)*3
class Sparks:
    "firework: glowing streaks from a point, falling a little; update(q)"
    def __init__(s,n=42,seed=2,cols=('#ffe45a','#ff6fae','#6fe0ff','#ffffff')):
        r=random.Random(seed); s.o=[]
        for i in range(n): m=gloss('spk'+cols[i%len(cols)],cols[i%len(cols)],.4,3.2); s.o.append((Tube('sk',.040,m,None,n=2,radii=[1.3,.2]),r.uniform(0,6.283),r.uniform(.45,1.),r.uniform(-.5,.2)))
    def update(s,q,loc,R=3.,life=.9):
        for tb,a,v,y in s.o:
            on=0<=q<life; tb.o.hide_render=not on
            if on:
                e=lambda w:1-math.exp(-4.5*max(0,w)); p=lambda w:Vector(loc)+Vector((math.cos(a)*R*v*e(w),-.5+y*e(w),math.sin(a)*R*v*e(w)-1.3*w*w)); k=1-max(0,(q-.5*life)/(.5*life)); tb.radii=[1.5*k+.02,.25*k+.01]; tb.update([p(q),p(q-.20)])
# ---------- inside the knuckle
class Joint:
    "two finger bones end to end, left and right, dog-bone ends, each with a face and pale blue pads; rubbery walls above and below. update(gap,pad,t,left={},right={})"
    def __init__(s,zc=3.35):
        s.z=zc; B_=clay('bone8','#f4e3c4',bump=.6); P_=clay('pad11','#7fd4ff',rough=.28,bump=.35); s.h=[]; s.p=[]; s.f=[]
        for sg in(-1,1):
            g=empty('jb'); [ball('jk',(.84,.86,.90),B_,g,(0,0,z),seg=40,lmp=.03) for z in(-.74,.74)]; ball('jc',(.95,.80,1.05),B_,g,(sg*.30,0,0),seg=36,lmp=.02); Tube('js',.78,B_,g,n=4,radii=[1.25,1.,.98,1.1]).update([(sg*.2,0,0),(sg*1.4,0,0),(sg*3.,0,0),(sg*6.,0,0)])
            pp=[ball('jp',(.36,.80,.80),P_,g,(0,-.04,z),seg=36,lmp=.02) for z in(-.76,.76)]; f=Face(g,(sg*.30,-.92,-.02),.84,B_,gap=.47,browc='#8a5a2a'); s.h.append(g); s.p.append(pp); s.f.append(f)
        W_=clay('caps','#ff7f8f',rough=.35,bump=.5); s.w=[Tube('cw',.40,W_,None,n=7,radii=[.9,1,1,1,1,1,.9]) for _ in(0,1)]; F_=gloss('syn','#35c3cf',.10,.28); s.fl=ball('fl',(2.0,.25,1.95),F_,None,(0,1.15,zc),seg=40,lmp=.02); r=random.Random(4); s.d=[(ball('fd',r.uniform(.05,.12),gloss('syd','#aef3f5',.06,.5),None,seg=12,lmp=0),r.uniform(-1.2,1.2),(-1)**i*r.uniform(1.2,1.75),r.uniform(0,6)) for i in range(20)]
    def update(s,gap,pad=1.,t=0.,left={},right={},shake=0.,tilt=0.,puff=0.):
        for i,sg in enumerate((-1,1)):
            s.h[i].location=(sg*(gap/2+.66+.34*pad),0,s.z+.03*shake*math.sin(t*49+i*2)); s.h[i].rotation_euler=(0,tilt*sg,0); s.f[i].pose(**(left,right)[i])
            for p,z in zip(s.p[i],(-.76,.76)): p.scale=(pad,1+.10*(pad-1),1+.10*(pad-1)); p.location=(-sg*.66,-.04,z)
        for i,sz in enumerate((-1,1)): b_=2.25-.22*min(1.4,gap)+.45*puff; s.w[i].update([(-4.2,.1,s.z+sz*1.45),(-2.6,.1,s.z+sz*1.75),(-1.3,.0,s.z+sz*2.15),(0,-.05,s.z+sz*(b_+.2)),(1.3,.0,s.z+sz*2.15),(2.6,.1,s.z+sz*1.75),(4.2,.1,s.z+sz*1.45)])
        for o,x,z,ph in s.d: o.location=(x+.12*math.sin(t*2+ph),-1.15-.3*math.sin(ph),s.z+z*.95+.12*math.sin(t*2.6+ph*2))
class Bub:
    "gas bubble with a face, glossy; pose(loc,r,...)"
    def __init__(s):
        s.g=empty('bb'); m=gloss('gasb','#c9f4ff',.05,.18); m.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.62; s.o=ball('bo',1,m,s.g,seg=56,lmp=0); [ball('bs',v,gloss('shine','#ffffff',.1,1.5),s.g,l,seg=16,lmp=0) for v,l in(((.16,.05,.24),(-.55,-.74,.50)),((.07,.04,.09),(-.34,-.86,.58)))]; s.f=Face(s.g,(0,-.86,-.05),.78,m,gap=.42,browc='#2a6a9a'); s.a=[Tube('ba',.08,m,s.g,n=3) for _ in(0,1)]; s.h=[ball('bh',.16,clay('glove','#f7f3ea'),s.g,seg=14) for _ in(0,1)]
        s.gl=empty('bgl',s.g,(0,-1.24,.20)); K=gloss('shade','#14121c',.06); [ball('ln',(.34,.08,.26),K,s.gl,(x,0,0),seg=24,lmp=0) for x in(-.38,.38)]; rbox('br',(.3,.07,.08),K,s.gl,(0,-.02,.08),bev=.03)
    def pose(s,loc,r,shades=False,hands=((-1.35,-.3,.35),(1.35,-.3,.35)),rot=(0,0,0),sq=1.,**f):
        show(s.g,r>.02); s.g.location=loc; s.g.scale=(max(.001,r/math.sqrt(sq)),max(.001,r),max(.001,r*sq)); s.g.rotation_euler=rot
        if r<=.02: return
        s.f.pose(**f); show(s.gl,shades)
        for i,sx in enumerate((-1,1)): h=Vector(hands[i]); a=Vector((sx*.85,-.1,-.1)); s.a[i].update([a,(a+h)/2+Vector((sx*.1,-.05,-.18)),h]); s.h[i].location=h
class Strap:
    "back of a knuckle from above: white tendon rope with a face running up over the bone, a red band across it. update(t,pull 0-1,rip seconds since it tore or <0)"
    def __init__(s):
        B_=clay('bone8','#f4e3c4',bump=.6); K_=clay('fles','#d8565a',scale=.5,bump=.7); rbox('fb',(16,.4,20),K_,None,(0,2.2,4)); ball('kn',(2.0,1.35,1.75),B_,None,(0,1.5,3.45),seg=52,lmp=.03); Tube('k2',1.15,B_,None,n=2).update([(0,1.9,3.4),(0,1.9,-3)]); Tube('k3',1.0,B_,None,n=2).update([(0,1.9,3.4),(0,1.9,12)])
        T_=clay('tend','#fff3dc',rough=.3,bump=.4); s.T=T_; s.t=Tube('tn',.46,T_,None,n=9); s.ln=[Tube('tl',.05,clay('tenl','#e8cfa4'),None,n=9) for _ in(0,1)]; s.g=empty('tf'); s.f=Face(s.g,(0,0,0),.86,T_,gap=.44,browc='#a8702a')
        R_=clay('band','#e8323c',rough=.35); s.b=[Tube('bn',.34,R_,None,n=5,radii=[1.15,1.05,1.,.95,.9]) for _ in(0,1)]; s.s=[ball('st',.42,clay('metal','#cfd6de',rough=.25),None,(sx*2.45,.55,3.35),seg=24) for sx in(-1,1)]; s.fr=[Tube('fy',.07,R_,None,n=3,radii=[1.2,1,.4]) for _ in range(8)]
    def update(s,t,pull,rip,**f):
        r=max(0,rip); on=rip>=0; x=1.85*(1-math.exp(-7*r))*(1+.25*math.exp(-3*r)*math.sin(r*22))*(1-.62*math.exp(-((r-1.22)/.24)**2)) if on else .05*math.sin(t*37)*pull; y0=-.45-.32*pull*(not on)
        def P(u): z=-3.5+14*u; k=math.exp(-((z-3.45)/2.2)**2); return Vector((x*k+.04*math.sin(t*40+u*9)*pull*(not on),.45+(y0-.45)*k+(.35*k if on else 0),z))
        s.t.update([P(i/8) for i in range(9)]); [l.update([P(i/8)+Vector((dx,-.42,0)) for i in range(9)]) for l,dx in zip(s.ln,(-.16,.16))]; c=P(.50)
        s.g.location=c+Vector((0,-.42,1.32)); s.f.pose(**f)
        for i,sx in enumerate((-1,1)):
            a=Vector((sx*2.45,.45,3.35)); z=3.35
            if not on: e=Vector((-sx*.02,y0-.62,z)); m=Vector((sx*1.2,y0-.18,z)); s.b[i].radii=[1.15,1.05-.2*pull,1.-.35*pull,.95-.5*pull,.9-.55*pull]; s.b[i].update([a,a.lerp(m,.55)+Vector((0,-.1,0)),m,m.lerp(e,.5)+Vector((0,-.12,0)),e])
            else:
                w=math.exp(-4*r)*math.sin(r*26+i); L=max(.55,1.9*math.exp(-9*r)+.95); e=a+Vector((-sx*L,-.9-.3*w,.9*w-.35*(1-math.exp(-4*r)))); s.b[i].radii=[1.15,1.15,1.1,1.,.8]; s.b[i].update([a.lerp(e,q)+Vector((0,-.25*math.sin(q*3.14),.35*w*math.sin(q*3.14))) for q in(0,.25,.5,.75,1)])
            for j in range(4): tb=s.fr[i*4+j]; tb.o.hide_render=not on; d=Vector((-sx*(.35+.08*j),-.12,(j-1.5)*.20+.1*math.sin(t*11+j))); e_=e; tb.update([e_,e_+d*.5,e_+d])
# ---------- X-ray
def phx():
    if 'phx11' in D.meshes: return D.meshes['phx11']
    o=mesh('phx11',*_phx(),gloss('xbone','#d8f0ff',.5,.95)); me=o.data; D.objects.remove(o); me.name='phx11'; return me
def _phx(n=14,m=22):
    v=[]; f=[]
    for i in range(n+1):
        u=i/n; r=(.115+.10*abs(2*u-1)**2.2)*(1 if .04<u<.96 else .55)
        for j in range(m): a=2*math.pi*j/m; v.append((r*math.cos(a),.6*r*math.sin(a),u))
    return lump(v,.008,3,2),[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n) for j in range(m)]
class XHand:
    "glowing bones of one hand (three fingers and a thumb, like Benny). pose(loc,sc,rot,wig)"
    def __init__(s,sx=-1):
        s.g=empty('xh'); s.sx=sx; me=phx(); X_=MATS['xbone']; s.f=[]; fl=gloss('xsk','#2f6fb8',.6,.34); ball('xp',(1.02,.05,.98),fl,s.g,(0,.14,1.1),seg=36,lmp=0); Tube('xw',.50,fl,s.g,n=2).update([(0,.66,.6),(0,.66,-1.2)])
        def bone(par,z,L,w=1.): o=inst(me,(0,0,z),(0,0,0),1.); o.parent=par; o.scale=(w*1.15,w,L); return o
        for i,(x,a,T_) in enumerate(((-.62,-.10,1.0),(0,0,1.10),(.62,.10,.98))):
            g=empty('xf',s.g,(x*.62,0,.55)); g.rotation_euler=(0,a*1.4,0); bone(g,0,1.02,1.15); k=empty('xk',g,(0,0,1.08)); q=[bone(k,0,.72*T_,1.05)]; k2=empty('x2',k,(0,0,.76*T_)); bone(k2,0,.50*T_,.9); k3=empty('x3',k2,(0,0,.54*T_)); bone(k3,0,.36*T_,.8); s.f.append((k,k2,k3)); Tube('xs',.29,fl,k,n=2).update([(0,.44,-.1),(0,.44,1.66*T_)])
        t=empty('xt',s.g,(-sx*.42,0,.50)); t.rotation_euler=(0,-sx*.85,0); bone(t,0,.72,1.1); t2=empty('xt2',t,(0,0,.76)); bone(t2,0,.52,1.); s.t=(t,t2); Tube('xs',.29,fl,t,n=2).update([(0,.44,.1),(0,.44,1.30)])
        [ball('cp',(.17,.10,.15),X_,s.g,(x,0,z),seg=14,lmp=.1) for x,z in((-.36,.34),(-.05,.38),(.28,.34),(-.26,.08),(.06,.10),(.34,.08))]; [bone(s.g,-1.35,1.25,w).__setattr__('location',(x,0,-1.28)) for x,w in((-.22,1.3),(.24,1.15))]
    def pose(s,loc,sc=1.,rot=(0,0,0),wig=0.,t=0.,curl=0.):
        s.g.location=loc; s.g.scale=(sc,)*3; s.g.rotation_euler=rot
        for i,ks in enumerate(s.f):
            for j,k in enumerate(ks): k.rotation_euler=(.55*curl*(j+1)/2,wig*.20*math.sin(t*7+i*1.1+j*.5),0)
        s.t[1].rotation_euler=(0,wig*.3*math.sin(t*7),0)
def tick_(col='#5ddb6a',parent=None):
    g=empty('tck',parent); Tube('tk',.16,gloss('tkm'+col,col,.4,1.6),g,n=4).update([(-.45,0,.05),(-.12,0,-.32),(-.10,0,-.34),(.55,0,.48)]); return g
def tash(b,col=None):
    "moustache in the hair colour given; returns tube, update with tash_up(tube,g)"
    return Tube('mst',.11,clay('tash'+(col or 'x'),col or '#6a3f22',bump=.6),b.head,n=5,radii=[.3,1.2,1.0,1.2,.3])
def tash_up(tb,g): tb.o.hide_render=g<.04; tb.radii=[.3*g,1.2*g,1.*g,1.2*g,.3*g]; tb.update([hsurf(x*(.45+.55*g),-.27-.22*abs(x)+.05,push=.09) for x in(-.44,-.2,0,.2,.44)])
def bow(b,col='#d8352e'): [ball('bw',(.20,.10,.15),clay('bow'+col,col),b.body,(sx*.19,-.50,1.06),seg=16) for sx in(-1,1)]; ball('bwc',.085,clay('sun','#ffd23c'),b.body,(0,-.56,1.06),seg=12)
def bookshelf(x,y,w=3.4,h=7.4,seed=1,rz=0.):
    "one mesh of books in a case"
    r=random.Random(seed); b=IB(); z=.35; cs=('#e0524f','#ffd23c','#3fb7a5','#5a7fe8','#ff9a45','#8a5ad0','#f4e3c4','#2f8f4a')
    for s_ in range(int(h/1.45)):
        u=-w/2+.22
        while u<w/2-.3:
            bw=r.uniform(.16,.32); bh=r.uniform(.85,1.15); 
            if r.random()<.93: b.se((u+bw/2,-.1,z+bh/2),(bw/2*.95,.42,bh/2),r.choice(cs),.25,(0,r.choice((0,0,0,.10)),0),k=12)
            u+=bw+.02
        z+=1.45
    o=inst(b.done('bks%d%d'%(seed,int(w*10))),(x,y,0),(0,0,rz),1.); W_=clay('wood3','#8a4a26'); g=empty('bcs',None,(x,y,0)); g.rotation_euler=(0,0,rz)
    for k in range(int(h/1.45)+1): rbox('bs',(w+.1,1.1,.16),W_,g,(0,0,.24+1.45*k),bev=.05,sub=1)
    for sx in(-1,1): rbox('bv',(.2,1.15,h),W_,g,(sx*(w/2+.08),0,h/2),bev=.06,sub=1)
    rbox('bb',(w,.12,h),clay('woodd','#5a2f1c'),g,(0,.52,h/2),sub=1); return o
def library():
    M=clay; rbox('fl',(18,14,.3),M('libf','#3f7a5a',scale=.6,bump=.8),None,(0,-2,-.15)); rbox('w',(18,.4,18),M('libw','#2a5a58',scale=.6),None,(0,4.6,8)); [bookshelf(x,3.3,3.3,7.4,i+1) for i,x in enumerate((-3.6,0,3.6))]
    s=plate('SHHH!',(0,2.55,7.15),2.6,'#fff6e4',.66,0,'#d8352e'); rbox('tt',(5.6,1.9,.26),M('twood','#c98645'),None,(0,-1.5,1.55),bev=.1); rbox('tf',(5.2,.16,1.3),M('wood2','#a8622f'),None,(0,-2.3,.8),bev=.06); world('#ffe2b8',.40); area((-4.2,-8,8.5),(0,0,2.8),2.6,800,(1,.86,.66)); area((4.5,-7,5),(0,0,3),3.2,320,(.78,.88,1)); rim((1,.7,.35),(.35,.9,.9),420,5.6,2.0); return s
def stage11(c=('#d8243e','#b81a34')):
    M=clay; rbox('fl',(18,12,.3),M('stage','#c0713f'),None,(0,0,-.15)); rbox('bk',(18,.3,18),M('sbk','#3a1a6a'),None,(0,5.2,8)); [Tube('cu',.52,M(('sc1','sc2')[i%2],c[i%2]),None,n=3,radii=[1.,.95,1.15]).update([(-5.6+i*.86,4.2+.25*(i%2),12),(-5.6+i*.86,4.1+.25*(i%2),6),(-5.6+i*.86,4.0+.25*(i%2),.1)]) for i in range(14)]
    [ball('ft',(.24,.2,.24),gloss('foot','#ffe9a0',.3,2.4),None,(-4.2+i*1.2,-3.9,.16),seg=14,lmp=0) for i in range(0)]; world('#8a6fd8',.42); area((-4,-8,9),(0,0,2.8),2.6,820,(1,.88,.72)); area((5,-6.5,5),(0,0,2.8),3.5,330,(.8,.85,1)); rim((1,.8,.35),(.5,.5,1),560,5.8,2.4)
def frame_(w=2.5,h=3.0,loc=(0,0,0),back_='#7fb7a8'):
    "gold picture frame; returns group, things go in front of it"
    g=empty('frm',None,loc); G_=clay('gold11','#e8b13a',rough=.3,bump=.7); rbox('fb',(w,.16,h),clay('fbk'+back_,back_),g,(0,.1,0),bev=.03)
    for sx in(-1,1): rbox('f1',(.36,.42,h+.5),G_,g,(sx*w/2,0,0),bev=.12)
    for sz in(-1,1): rbox('f2',(w+.4,.42,.36),G_,g,(0,0,sz*h/2),bev=.12)
    return g
