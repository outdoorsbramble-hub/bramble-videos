"""One bed for a whole story, from ep08 (staying in bed).  from sets8 import *   (pulls in everything older)
R=Room() bedroom with a wall-sized window: R.sky(days) moves sun, moon, sky colour and room light (0 = midnight, .5 = noon); R.dark(q) near-black with one spotlight; R.grow(g) vine, web and dust 0-1
BED(b,**pose) sits Benny up in it; LIE(b,**pose) flat on his back for top-down shots (camera TOP(cam,h)); bare(b) bare feet instead of shoes; Mane(b).update(g) hair growing down to his shoulders
Noodle(b).update(t,amp,thin) spaghetti legs from his hips to b's feet; guy(hair,top,tash) Benny's body as somebody else (students, old men)
Insides: Spine() discs that drink and swell, legpipes + chest flood (use Sea + Heart), Tap() kidney pipework with a wheel, Bone() thigh bone that leaks calcium, Jars() three glasses the heart fills
Others: skeleton() tiny clay skeleton, Seesaw(a,b), rim(...) coloured edge light, notes(n) banknotes"""
from sets7 import *
from sets3 import walk
def rim(c1=(.35,.5,1),c2=(1,.35,.75),p=700,z=5.5,y=2.6): area((-4.6,y,z),(0,-.5,3),1.6,p,c1); area((4.6,y,z-.8),(0,-.5,3),1.6,p*.8,c2)
def mix(a,b,q): return tuple(x+(y-x)*q for x,y in zip(a,b))
def setcol(mat,c,e=None):
    p=MATS[mat].node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=c; p.inputs['Emission Color'].default_value=c
    if e is not None: p.inputs['Emission Strength'].default_value=e
class Room:
    def __init__(s,quilt=True,lying=False,flat=False):
        M=clay; W_=M('walb','#3a4796',scale=.6,bump=.6); s.g=empty('room')
        for i in range(-7,8): rbox('fl',(1.02,26,.2),M('fb%d'%(i%2),('#7a4a34','#6b3f2d')[i%2]),None,(i*1.04,-9.5,-.1),bev=.03,sub=1)
        for loc,sz in(((-6.0,3.5,6),(5.6,.4,14)),((6.0,3.5,6),(5.6,.4,14)),((0,3.5,1.5),(7,.4,3.6)),((0,3.5,11.6),(7,.4,3.4))): rbox('wl',sz,W_,None,loc,bev=.04)
        fr=M('white','#f7f3ea'); [rbox('wf',sz,fr,None,loc,bev=.06) for loc,sz in(((-3.15,3.3,6.6),(.22,.3,6.9)),((3.15,3.3,6.6),(.22,.3,6.9)),((0,3.3,3.35),(6.5,.4,.24)),((0,3.35,7.0),(6.3,.16,.12)),((-1.55,3.35,6.6),(.12,.16,6.8)),((1.55,3.35,6.6),(.12,.16,6.8)))]
        gloss('bsky','#141a4a',.95,.9); rbox('sk',(26,.3,26),MATS['bsky'],None,(0,11,8),lmp=0); s.sun=ball('bsun',(1.25,.3,1.25),gloss('sunb','#ffd24a',.5,2.6),None,lmp=.03); s.moon=ball('bmoon',(1.0,.3,1.0),gloss('moon','#fff0c2',.6,1.8),None,lmp=.03)
        s.st=[ball('st',r_,gloss('star','#fff3b0',.5,2.5),None,(x,10.6,z),seg=8,lmp=0) for x,z,r_ in [(random.Random(i).uniform(-5.4,5.4),random.Random(i+50).uniform(4.6,12.5),random.Random(i+90).uniform(.05,.12)) for i in range(34)]]
        [ball('hill',(rx,1.4,rz),M('bh'+c,c,scale=.5,bump=.8),None,(x,9.2,2.6),lmp=.03,seg=40) for x,rx,rz,c in((-3.6,5,2.6,'#2f5f8a'),(3.8,5.4,3.2,'#2a5480'))]
        wd=M('wood2','#a8622f'); rbox('hb',(4.3,.35,2.9),wd,None,(0,2.75,1.75),bev=.3,seg=6); rbox('mat',(3.8,6.0,.9),M('sheet','#e9e4f4'),None,(0,-.35,.85),bev=.28,seg=5); rbox('bfr',(4.1,6.2,.5),wd,None,(0,-.35,.42),bev=.12)
        if not flat: rbox('fbd',(4.3,.3,1.25),wd,None,(0,-3.5,.72),bev=.22,seg=5)
        s.pil=ball('pil',(1.55,.55,.85),M('pill','#cfe6ff'),None,(0,2.1,2.05)) if not lying else ball('pil',(1.5,.95,.42),M('pill','#cfe6ff'),None,(0,1.95,1.35))
        s.q=empty('qlt')
        if quilt:
            z,y0,y1=((2.02,-3.35,.75) if lying else (1.28,-3.45,.50)); h=1.3 if lying else 1.05; rbox('quilt',(4.15,y1-y0,h),M('quilt','#ff7a3c',bump=.9),s.q,(0,(y0+y1)/2,z),bev=.45,seg=6,lmp=.08); top=z+h/2; nx,ny=3,4
            for i in range(nx):
                for j in range(ny): rbox('pt',(1.02,.84,.09),M('bp%d'%((i+j)%3),('#ffd23c','#3fb7a5','#ff5a7a')[(i+j)%3]),s.q,(-1.16+i*1.16,y0+.62+j*.95,top+.0),bev=.04,seg=2)
            rbox('fold',(4.1,.62,.24),M('sheet','#e9e4f4'),s.q,(0,y1-.28,top-.02),bev=.11,seg=4)
        rbox('ns',(1.3,1.2,1.7),wd,None,(2.95,2.1,.85),bev=.12); rbox('nd',(1.0,.1,.55),M('wood3','#c67a3f'),None,(2.95,1.46,1.1)); Tube('lps',.09,M('metal','#cfd6de',rough=.25),None,n=2).update([(3.0,2.1,1.7),(3.0,2.1,2.5)]); ball('lsh',(.62,.62,.5),gloss('lampsh','#ffb347',.6,1.5),None,(3.0,2.1,2.75),seg=26,lmp=.02,shape=lambda p:Vector((p.x*(1-.3*p.z),p.y*(1-.3*p.z),max(-.7,min(.75,p.z)))))
        s.lamp=area((2.7,.9,3.3),(0,0,2.6),.9,150,(1,.68,.32)); s.key=area((-4.0,-8,8),(0,0,2.8),3,900,(1,.9,.78)); s.fil=area((5.5,-6.5,4.5),(0,0,2.8),4,330,(.7,.78,1)); s.win=area((0,2.9,8.6),(0,-1.,2.2),4,500,(.7,.8,1)); s.spot=area((0,-1.8,11),(0,-.2,2.4),.8,0,(.75,.85,1)); world('#3a4a9a',.5); s.W=C.scene.world.node_tree.nodes['Background']
        s.r1=area((-4.2,2.4,5.2),(0,0,3),1.4,420,(.35,.5,1)); s.r2=area((4.4,2.2,5.4),(0,0,3),1.4,360,(1,.4,.75))
        # vine in a pot on the bedside table
        inst(IB().lathe([(0,0),(.26,0),(.36,.5),(.41,.5),(.41,.6),(.33,.6),(.3,.5),(0,.5)],'#e8674c',k=24).done('pot8'),(2.45,1.75,1.7),(0,0,0),1.); G_=M('vine','#3f9a4c'); s.vp=[Vector(p) for p in((2.45,1.75,2.2),(2.35,1.7,2.7),(2.6,1.8,3.2),(2.3,2.2,3.5),(1.9,2.6,3.35),(1.5,2.5,3.3),(1.0,2.6,3.42),(.4,2.55,3.3),(-.2,2.6,3.42),(-.9,2.5,3.3),(-1.5,2.55,3.4),(-2.0,2.4,3.1),(-2.3,2.2,2.6),(-2.35,2.1,2.0))]; s.vn=Tube('vn',.055,G_,None,n=14,radii=[1.3]*10+[1,.8,.7,.5])
        s.lv=[ball('lf',(.19,.07,.13),(G_,M('vin2','#6cc24a'))[i%2],None,seg=12) for i in range(26)]
        s.web=empty('web',None,(-1.98,2.15,3.05)); wm=gloss('webm','#dfe6ff',.5,.25); D_=[(math.cos(a),math.sin(a)) for a in [(.05+.29*i) for i in range(6)]]
        for x,z in D_: Tube('w1',.014,wm,s.web,n=2).update([(0,0,0),(x*1.5,-.1,z*1.5)])
        for r_ in(.45,.8,1.15,1.42): t=Tube('w2',.012,wm,s.web,n=11); t.update([(D_[j//2][0]*r_,-.05,D_[j//2][1]*r_) if j%2==0 else ((D_[j//2][0]+D_[j//2+1][0])*r_*.45,-.02,(D_[j//2][1]+D_[j//2+1][1])*r_*.45) for j in range(11)])
        r=random.Random(8); s.du=[ball('du',(r.uniform(.10,.2),r.uniform(.10,.2),.07),M('dust','#8d8aa6',bump=1.),None,(r.uniform(-1.8,1.8),r.uniform(-3.1,-.6),1.84),seg=10,lmp=.2) for _ in range(26)] if quilt and not lying else []
        s.sky(0.); s.grow(0)
    def sky(s,d,k=1.):
        "d in days: 0 midnight, .25 sunrise, .5 noon, .75 sunset"
        p=d%1; day=ease((-math.cos(2*math.pi*p)+.35)/.9); tw=math.exp(-((p-.25)/.07)**2)+math.exp(-((p-.76)/.07)**2); c=mix(mix(srgb('#10143f'),srgb('#64b4f5'),day),srgb('#ff8a5a'),min(.75,tw)); setcol('bsky',c,.75)
        a=2*math.pi*(p-.25); s.sun.location=(-4.4*math.cos(a),10.2,3.2+6.0*math.sin(a)); s.moon.location=(4.4*math.cos(a),10.0,3.2+6.0*math.sin(a+math.pi)); [setattr(o,'hide_render',day>.45) for o in s.st]
        s.W.inputs[0].default_value=mix(srgb('#2c3a96'),srgb('#9cc8f0'),day); s.W.inputs[1].default_value=(.34+.12*day)*k; s.key.data.energy=(360+470*day)*k; s.key.data.color=mix((.80,.82,1,1),(1,.93,.80,1),day)[:3]; s.fil.data.energy=(200+110*day)*k; s.win.data.energy=(380+260*day)*k; s.win.data.color=mix((.45,.6,1,1),(1,.95,.82,1),day)[:3]; s.lamp.data.energy=(300-220*day)*k; s.r1.data.energy=(520-250*day)*k; s.r2.data.energy=(430-200*day)*k; setcol('lampsh',srgb('#ffb347'),(1.7-1.1*day)*k); s.spot.data.energy=0
    def dark(s,q=1.,spot=900):
        "after sky(): q 0..1 towards near-black with one cold spotlight on the bed"
        for l in(s.key,s.fil,s.win,s.lamp,s.r1,s.r2): l.data.energy*=1-.93*q
        s.W.inputs[1].default_value*=1-.85*q; s.spot.data.energy=spot*q; b=MATS['bsky'].node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value*=1-.75*q; setcol('lampsh',srgb('#ffb347'),1.5*(1-.95*q))
    def grow(s,g):
        n=len(s.vp); u=max(.06,g)*(n-1); i=min(n-2,int(u)); tip=s.vp[i].lerp(s.vp[i+1],u-i); s.vn.update([p if j<=i else tip for j,p in enumerate(s.vp)])
        for j,o in enumerate(s.lv):
            w=(j+.6)/len(s.lv)*(n-1); a=min(1,max(0,(u-w)*1.6+.05)); m=min(n-2,int(w)); p=s.vp[m].lerp(s.vp[m+1],w-m); o.location=p+Vector((.12*math.sin(j*2.4),-.12,.13*math.cos(j*1.9))); o.rotation_euler=(.3,j*1.1,j*.7); o.scale=(max(.001,a),)*3; o.hide_render=a<.03
        w=max(0,(g-.25)/.6); s.web.scale=(max(.001,min(1,w)),)*3; show(s.web,w>.02)
        for j,o in enumerate(s.du): a=min(1,max(0,(g*1.3-.2)*2-j*.035)); o.scale=(max(.001,a),)*3; o.hide_render=a<.03
def BED(b,**k):
    d=dict(hip=(0,0,1.0),lean=-.10,lh=(-.95,-.95,1.32),rh=(.95,-.95,1.32),lf=(-.35,-1.7,.75),rf=(.35,-1.7,.75)); d.update(k); b.root.location=k.pop('root',(0,1.0,.72)); d.pop('root',None); b.pose(**d)
def LIE(b,root=(0,-1.05,1.72),**k):
    d=dict(hip=(0,0,1.0),lh=(-.95,-.78,1.95),rh=(.95,-.78,1.95),lf=(-.35,-.1,.0),rf=(.35,-.1,.0)); d.update(k); b.root.location=root; b.root.rotation_euler=(-math.pi/2,0,0); b.pose(**d)
def TOP(cam,h=15.,x=0,y=0,roll=0.,foc=2.):
    cam.location=(x,y,h); cam.rotation_euler=(0,0,roll); cam.data.dof.focus_distance=h-foc
def bare(b):
    "bare feet"
    sk=MATS['skin']
    for i,f in enumerate(b.shoe):
        for o in list(f.children): D.objects.remove(o)
        sx=(-1,1)[i]; ball('ft0',(.20,.36,.16),sk,f,(0,-.14,-.02),seg=22); ball('hl',(.17,.17,.17),sk,f,(0,.10,-.01),seg=18); [ball('toe',.085-.010*j,sk,f,(sx*(-.15+.075*j),-.47+.022*j*j,-.0),seg=12) for j in range(5)]
class Mane:
    "hair growing down both sides of his head. g 0-1"
    def __init__(s,b):
        s.b=b; H=MATS['hair']; s.t=[(Tube('mn',.17,H,b.head,n=4,radii=[1.2,1.15,.95,.35]),(-1,1)[i%2],i//2) for i in range(10)]
    def update(s,g,k=0):
        for tb,sx,j in s.t:
            y=-.35+.32*j; x=.92-.10*abs(j-1); L=.35+1.55*g*(1-.1*(j%2)); tb.o.hide_render=g<.05; w=.05*math.sin(k*.9+j*2); tb.update([(sx*x*.75,y*.9,.62),(sx*(x+.20),y,.18-.2*L),(sx*(x+.28+w),y+.02,-.0-.62*L),(sx*(x+.12+w*2),y+.02,.05-L)])
        s.b.hair.scale=(1+.35*g,1+.3*g,1+.45*g)
class Noodle:
    "spaghetti legs: hips to wherever b's feet are"
    def __init__(s,b,r=.10,n=9):
        s.b=b; s.n=n; s.t=[Tube('nd',r,MATS['skin'],b.root,n=n) for _ in(0,1)]; [ball('kn',.0001,MATS['skin'],b.root) for _ in(0,)]
        for t in b.leg+b.shortl: t.o.hide_render=True
        s.cuff=[Tube('sc',.23,MATS['short'],b.root,n=2,radii=[1.0,1.15]) for _ in(0,1)]
    def update(s,hip,lf,rf,t,amp=.45,waves=1.6,sp=9.,lean=0,twist=0):
        M=Matrix.LocRotScale(Vector(hip),Euler((lean,twist,0)),Vector((1,1,1)))
        for i,sx in enumerate((-1,1)):
            a=M@Vector((sx*.27,-.02,-.12)); c=Vector((lf,rf)[i])+Vector((0,0,.10)); P=[]
            for j in range(s.n): u=j/(s.n-1); e=math.sin(math.pi*u); q=a.lerp(c,u); P.append(q+Vector((amp*e*math.sin(u*waves*2*math.pi+t*sp+i*2.1),-.25*amp*e*(1+math.cos(u*waves*2*math.pi+t*sp+i)),0)))
            s.t[i].update(P); d=(P[1]-a).normalized() if (P[1]-a).length>0 else Vector((0,0,-1)); s.cuff[i].update([a+Vector((0,0,.08)),a+Vector((sx*.04,0,-.34))])
def guy(hairc,top,tash=False,tashc=None,short='#3a4a7a'):
    keep={k:MATS.pop(k) for k in('hood','short','hair') if k in MATS}; clay('hood',top); clay('short',short); clay('hair',hairc,bump=.5); b=Benny(); H=MATS['hair']
    for k in('hood','short','hair'): MATS.setdefault('g_%s_%s'%(k,hairc+top),MATS.pop(k))
    MATS.update(keep)
    if tash: m=Tube('mst',.10,H,b.head,n=5,radii=[.3,1.2,1.0,1.2,.3]); m.update([hsurf(x,-.27-.10*abs(x)*2.2+.05,push=.09) for x in(-.42,-.2,0,.2,.42)])
    for c in b.belly.children:
        if c.type=='MESH' and c.data.name.startswith('banana'): c.hide_render=True
    return b
# ---------- insides
def cavern(col='#3b2a78',light=(1,.86,.74),rc=((.3,.55,1),(1,.35,.75))):
    "dark body cavern with a coloured glow behind: the ep08 look"
    M=clay; n,m=56,26; v=[]; f=[]
    for i in range(m+1):
        th=math.pi/2*i/m
        for j in range(n): a=2*math.pi*j/n; q=1+.09*noise.noise(Vector((math.cos(a)*math.sin(th)*2.2,math.sin(a)*math.sin(th)*2.2,th*1.5))); r_=min(1.,math.sin(th))*q; v.append((8.6*r_*math.cos(a),.2+6.4*math.cos(th)*q,3.4+10.5*r_*math.sin(a)))
    mesh('cv',v,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m) for j in range(n)],M('cav'+col,col,scale=.5,bump=.8)); rbox('cvb',(40,.3,50),MATS['cav'+col],None,(0,9.5,3))
    for i in range(6):
        for sx in(-1,1): z=-.6+i*1.9; Tube('rb',.36,M('cvr','#6a55b8'),None,n=4,radii=[.7,1,1,.6]).update([(sx*1.9,5.6,z+.5),(sx*3.3,5.0,z+.7),(sx*4.9,3.4,z+.2),(sx*6.2,1.0,z-.6)])
    world('#4a3aa8',.42); area((-3.6,-7,8.5),(0,0,3.2),2.4,820,light); area((4.6,-5.6,3),(0,0,3),3,230,(.75,.75,1)); rim(rc[0],rc[1],620,5.8,2.4)
class Spine:
    "four back bones with three squashy blue discs between them; update(q 0 flat .. 1 swollen)"
    def __init__(s):
        s.g=empty('spi'); B_=clay('bone8','#f4e3c4',bump=.6); s.v=[]; s.d=[]; s.f=[]
        for i in range(4):
            g=empty('vt',s.g); rbox('vb',(2.3,1.5,.86),B_,g,bev=.26,seg=6,lmp=.03); 
            for sx in(-1,1): Tube('vw',.26,B_,g,n=3,radii=[1.2,1,.7]).update([(sx*.9,.2,0),(sx*1.6,.25,.12),(sx*2.15,.3,-.05)])
            s.v.append(g)
        for i in range(3): M_=clay('disc','#3fa9f5',rough=.25); g=empty('dg',s.g); o=ball('ds',(1.32,.95,.5),M_,g,seg=48,lmp=.01,shape=lambda p:Vector((p.x,p.y,max(-.86,min(.86,p.z))))); f=Face(g,(0,-.86,.0),.52,M_,gap=.62,browc='#1f4f8e'); s.d.append((g,o,f))
        s.w=[ball('wd',random.Random(i).uniform(.10,.19),W(),None,seg=12,lmp=0) for i in range(44)]
    def update(s,q,t,z0=.6,**f):
        z=z0
        for i in range(4):
            s.v[i].location=(0,0,z+.43); s.v[i].rotation_euler=(0,.02*math.sin(t*3+i),0); z+=.86
            if i<3:
                h=.62+.62*q; g,o,fc=s.d[i]; g.location=(0,0,z+h/2-.02); o.scale=(1.05+.14*q,1.05+.14*q,h/.86); fc.r.location=(0,-.98-.12*q,0); fc.r.scale=(.50+.12*q,)*3; fc.pose(**{**dict(mouth='open',mo=(.7,.7)),**f}); z+=h-.04
        for i,o in enumerate(s.w):
            r=random.Random(i); u=(t*r.uniform(.8,1.2)+r.random())%1; k=i%3; sx=(-1)**(i//3); d=s.d[k][0].location; o.location=(sx*(3.6*(1-u)+.95),-.9+r.uniform(-.5,.3)-.5*math.sin(u*3.1),d.z+(1-u)*r.uniform(-.9,1.2)); o.scale=(1.1-.8*u,)*3; o.hide_render=u>.96 or q>.985
        return z
class Tap:
    "kidney pipework: big pipe, wheel at (1.05,-.9,4.3), spout at x=1.05; update(open 0-1,t)"
    def __init__(s,x=1.15):
        P=clay('pipk','#c98fd8',rough=.3); P2=clay('pipk2','#a66ac0',rough=.3); s.x=x; Tube('p1',.62,P,None,n=2).update([(-7,1.0,6.0),(7,1.0,6.0)]); Tube('p2',.58,P,None,n=4).update([(x,1.0,6.1),(x,.6,5.4),(x,.2,4.6),(x,0,3.3)]); [Tube('pf',.76,P2,None,n=2).update(q) for q in([(x,.05,3.35),(x,.0,3.1)],[(x-1.0,1,6.0),(x-1.25,1,6.0)],[(x+1.2,1,6.0),(x+1.45,1,6.0)],[(-3.0,1,6.0),(-3.25,1,6.0)])]
        s.wh=empty('whl',None,(x,-.86,4.45)); inst(IB().torus(.78,.13,'#ffd23c',k=36).done('whl'),(0,0,0),(math.pi/2,0,0),1.).parent=s.wh; [rbox('sp',(1.45,.14,.14),clay('sun','#ffd23c'),s.wh,bev=.05,rot=(0,a,0)) for a in(0,math.pi/3,2*math.pi/3)]; ball('hub',.2,clay('red','#d8352e'),s.wh,(0,-.12,0),seg=18); Tube('stem',.16,P2,None,n=2).update([(x,.2,4.45),(x,-.8,4.45)])
        Y=gloss('pee','#ffd52e',.08); s.j=Tube('jt',.44,Y,None,n=6,radii=[.95,1,1.05,1.1,1.2,1.4]); s.d=Drops(40,3,(.08,.2),Y); s.Y=Y
    def update(s,q,t,z=1.):
        s.wh.rotation_euler=(0,-q*7.5,0); s.j.o.hide_render=q<.04; w=lambda i:.05*math.sin(t*21+i*2.); s.j.radii=[max(.05,min(1,q*1.6))*r for r in(.95,1+w(1),1.0+w(2),1.05+w(3),1.15+w(4),1.5)]; s.j.update([(s.x+w(i)*.6,-.0-.10*i,3.3+(z-.2-3.3)*i/5) for i in range(6)]); s.d.fountain(t,(s.x,-.5,z+.05),2.4,3.2,9.,.75,1.5,q>.1)
def bshaft(n=40,m=40):
    'long bone shaft: slim waist, flared ends'
    v=[];
    for i in range(m+1):
        u=-1+2*i/m; r=(.80+.46*abs(u)**2.6)*(1 if abs(u)<.9 else 1-3.2*(abs(u)-.9))
        for j in range(n): a=2*math.pi*j/n; v.append((r*1.08*math.cos(a),r*.92*math.sin(a),2.45*u))
    return lump(v,.03,1.2,4),[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(m) for j in range(n)]
class Bone:
    "thigh bone with a face; holes 0-1 grow, chalk pours out"
    def __init__(s):
        s.g=empty('bon'); B_=clay('bone8','#f4e3c4',bump=.6); s.b=mesh('bs',*bshaft(),B_,s.g)
        for x,z,r_ in((-.95,2.35,.88),(.90,2.62,.78),(-.95,-2.50,.80),(.92,-2.32,.90)): ball('kb',r_,B_,s.g,(x,0,z),seg=36,lmp=.03)
        s.f=Face(s.g,(0,-.80,.55),.74,B_,gap=.5,browc='#8a6a3a'); H_=clay('hole','#5a3420',var=0); s.h=[]
        for i,(x,z,r_) in enumerate(((-1.05,2.35,.30),(.35,-.72,.24),(-.32,-1.05,.28),(.42,-1.45,.26),(-.45,-1.75,.24),(-.48,1.75,.24),(.45,1.78,.26),(1.0,2.65,.26),(.05,-2.1,.26),(-1.05,-2.5,.28),(1.05,-2.3,.32),(.02,2.25,.20))):
            r0=.80+.46*min(1,abs(z)/2.45)**2.6; y=-r0*.92*math.sqrt(max(.1,1-(x/(r0*1.08))**2)) if abs(x)<.8 else -.80; s.h.append((ball('hl',(r_,.13,r_*1.15),H_,s.g,(x,y,z),seg=22),Vector((x,y,z))))
        r=random.Random(4); W_=clay('chalk','#fffdf6',var=.03); s.c=[(rbox('ck',(q,q,q),W_,None,bev=q*.25,seg=2,sub=1,lmp=.01),r.randrange(len(s.h)),r.random(),r.uniform(-1.3,1.3),r.uniform(0,6)) for q in [r.uniform(.12,.24) for _ in range(70)]]
        s.a=[Tube('ba',.13,B_,s.g,n=3) for _ in(0,1)]; s.hd=[ball('bh',.23,clay('glove','#f7f3ea'),s.g,seg=20) for _ in(0,1)]
    def pose(s,loc,q,t,flow=1.,rot=(0,0,0),sc=1.,hands=((-1.9,-.7,.4),(1.9,-.7,.4)),floor=-1.,**f):
        s.g.location=loc; s.g.rotation_euler=rot; s.g.scale=(sc,)*3; s.f.pose(**f); M=Matrix.LocRotScale(Vector(loc),Euler(rot),Vector((sc,)*3))
        for i,(o,p) in enumerate(s.h): e=back(max(0,min(1,q*2.2-i*.09))); o.scale=(max(.001,e),)*3; o.hide_render=e<.02
        for i,(o,j,u,vx,ph) in enumerate(s.c):
            w=(t*.85+u)%1; p=M@s.h[j][1]; o.location=(p.x+vx*1.5*w,p.y-.25-1.3*w,p.z+1.3*w-6.5*w*w); o.rotation_euler=(t*4+ph,t*3+ph,0); o.hide_render=flow<=0 or q*2.2-j*.09<.4 or o.location.z<floor or i/len(s.c)>flow
        for i,sx in enumerate((-1,1)): h=Vector(hands[i]); s.a[i].update([(sx*.95,-.2,.35),(Vector((sx*.95,-.2,.35))+h)/2+Vector((sx*.3,-.1,-.25)),h]); s.hd[i].location=h
class Jars:
    "three glasses in a row that fill with blood: update([l1,l2,l3])"
    def __init__(s,y=-1.6,z=.55,w=1.75):
        G_=D.materials.new('jarg'); G_.use_nodes=True; p=G_.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.75,.88,1,1); p.inputs['Roughness'].default_value=.05; p.inputs['Alpha'].default_value=.10; s.R=gloss('bloodj','#f01828',.2,.55); s.f=[]; s.y,s.z,s.w=y,z,w; s.x=[(i-1)*w for i in range(3)]
        for x in s.x:
            o=inst(IB().lathe([(0,0),(.62,0),(.68,.06),(.70,1.75),(.64,1.75),(.60,.12),(0,.10)],'#cfe6ff',k=36).done('jar8'),(x,y,z),(0,0,0),1.); o.data.materials.clear(); o.data.materials.append(G_); inst(IB().torus(.68,.055,'#eef6ff',k=36).done('jrim'),(x,y,z+1.75),(0,0,0),1.); c=inst(IB().lathe([(0,0),(.60,0),(.605,1),(0,1)],'#f01828',k=36).done('jfill'),(x,y,z),(0,0,0),1.); c.data.materials.clear(); c.data.materials.append(s.R); s.f.append(c)
        rbox('sh',(6.4,1.9,.3),clay('wood2','#a8622f'),None,(0,y,z-.17),bev=.1)
    def update(s,L):
        for c,l,x in zip(s.f,L,s.x): h=max(.001,1.5*l); c.scale=(1,1,h); c.location=(x,s.y,s.z+.11); c.hide_render=l<.02
def skeleton(sc=1.,parent=None):
    "tiny clay skeleton with a face, returns (group, arms) ; arms rotate about y"
    g=empty('skl',parent); g.scale=(sc,)*3; B_=clay('bone8','#f4e3c4',bump=.6); ball('sk',(.62,.55,.60),B_,g,(0,0,1.62),seg=30); rbox('jw',(.62,.5,.3),B_,g,(0,-.06,1.12),bev=.12); K=clay('dark','#1a1216',rough=.3,var=0,bump=.1); [ball('se',(.17,.09,.2),K,g,(x,-.50,1.66),seg=16) for x in(-.22,.22)]; ball('sn',(.06,.05,.08),K,g,(0,-.54,1.42),seg=8); [rbox('st',(.09,.06,.12),K,g,(x,-.31,1.10),bev=.02,sub=0,lmp=0) for x in(-.18,0,.18)]
    Tube('sp',.09,B_,g,n=2).update([(0,0,.95),(0,0,-.2)]); [Tube('ri',.07,B_,g,n=5).update([(-.42,.0,z),(-.30,-.26,z-.04),(0,-.34,z-.06),(.30,-.26,z-.04),(.42,.0,z)]) for z in(.78,.52,.26)]; ball('pv',(.34,.2,.17),B_,g,(0,0,-.25),seg=16); A=[]
    for sx in(-1,1): a=empty('sa',g,(sx*.46,0,.82)); Tube('ar',.075,B_,a,n=3).update([(0,0,0),(sx*.42,-.05,-.1),(sx*.72,-.1,.28)]); ball('ah',.14,B_,a,(sx*.74,-.1,.36),seg=14); A.append(a); Tube('lg',.085,B_,g,n=3).update([(sx*.2,0,-.3),(sx*.32,-.12,-.75),(sx*.26,0,-1.2)]); ball('fo',(.13,.22,.09),B_,g,(sx*.26,-.1,-1.25),seg=14)
    return g,A
def notes(n=24,x=2.2,seed=2):
    "bundles of banknotes that drop into two piles beside the bed; returns update(t,t0,dt)"
    G1,G2=clay('nt1','#5fbf6a'),clay('nt2','#d9f2c8'); r=random.Random(seed); L=[]
    for i in range(n):
        g=empty('nt'); rbox('nb',(1.25,.66,.26),G1,g,bev=.05,sub=1); rbox('nw',(.30,.70,.29),G2,g,bev=.03,sub=1); ball('nc',(.17,.03,.10),G2,g,(.42,-.34,0),seg=12); sx=(-1,1)[i%2]; L.append((g,Vector((sx*(x+.0)+r.uniform(-.16,.16),-1.5+r.uniform(-.2,.2)-.75*((i//2)%2),.35+.28*(i//4))),r.uniform(-.35,.35)))
    def up(t,t0,dt):
        for i,(g,p,a) in enumerate(L): q=(t-t0-i*dt)/.32; show(g,q>0); g.location=p+Vector((0,0,6*max(0,1-q*q))); g.rotation_euler=(0,.6*max(0,1-q),a)
    return up
class Seesaw:
    "plank on a wedge, a board of text standing at each end: update(tilt) positive = left end down"
    def __init__(s,a=('3','WEEKS'),b=('30','YEARS'),z=1.9):
        s.g=empty('see',None,(0,-.4,z)); W_=clay('twood','#c98645',bump=.6); rbox('pk',(6.3,1.3,.26),W_,s.g,bev=.1); v=ball('wd',(1.0,.9,1.0),clay('chw3','#e0524f'),None,(0,-.4,z-1.0),seg=30,lmp=0,shape=lambda p:Vector((p.x*(1-.75*(p.z+1)/2)*1.2,p.y,p.z)))
        s.e=[]
        for sx,(n1,n2),c in((-1,a,'#ff5a7a'),(1,b,'#3fb7a5')): g=empty('end',s.g,(sx*1.95,0,.13)); rbox('bd',(2.0,.9,1.9),clay('sb'+c,c),g,(0,0,.95),bev=.2,seg=5); m=num(n1,'#fff8ea',1.0,g); m.location=(0,-.51,1.22); m=num(n2,'#fff8ea',.46,g); m.location=(0,-.51,.42); s.e.append(g)
    def update(s,a,lift=0.,drop=0.): s.g.rotation_euler=(0,-a,0); s.e[1].location=(1.95,0,.13+lift); s.e[0].location=(-1.95,0,.13+drop)
