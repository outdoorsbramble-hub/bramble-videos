"""Reusable sets, timing helpers and props for Too Much. World units: Benny is ~4 tall."""
from kit import *
from benny import Benny, hsurf
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def back(x): x=max(0,min(1,x)); c=1.9; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def kf(t,*ks,e=ease):
    if t<=ks[0][0]: return ks[0][1]
    for (a,va),(b,vb) in zip(ks,ks[1:]):
        if t<b:
            q=e((t-a)/(b-a)); return tuple(x+(y-x)*q for x,y in zip(va,vb)) if isinstance(va,tuple) else va+(vb-va)*q
    return ks[-1][1]
def pick(t,*ks):
    r=ks[0][1]
    for a,v in ks:
        if t>=a: r=v
    return r
FONT=None
def num(txt,col,size=1.,parent=None):
    global FONT
    FONT=FONT or D.fonts.load(ENG+'/fonts/BowlbyOne.ttf')
    c=D.curves.new('num','FONT'); c.body=txt; c.font=FONT; c.size=size; c.extrude=.12*size; c.bevel_depth=0; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(clay('num'+col,col,scale=1.3))
    o=link(D.objects.new('num',c),parent); o.rotation_euler=(math.pi/2,0,0); return o
def nudge(o,k,a=.02):
    r=random.Random(k*31+hash(o.name)%99); return (r.uniform(-a,a),r.uniform(-a,a),r.uniform(-a,a))
def peeled(parent):
    "half-peeled banana, returns root + list of fruit stages"
    g=empty('peel',parent); Y=clay('peelY','#f6c51d',rough=.42,scale=1.6); CR=clay('fruit','#fbeec0',scale=1.6)
    t=Tube('lowr',.2,Y,g,n=3,radii=[.35,1,1.05]); t.update([(0,0,-.75),(.03,0,-.45),(.0,0,0)])
    for i in range(4):
        a=i*math.pi/2+.5; q=Tube('flap',.085,Y,g,n=4,radii=[1.3,1.3,1,.4]); x,y=math.cos(a),math.sin(a); q.update([(x*.14,y*.14,-.05),(x*.3,y*.3,.14),(x*.5,y*.5,-.02),(x*.52,y*.52,-.32)])
    st=[]
    for top in(.8,.42):
        f=empty('fr',g); q=Tube('ft',.165,CR,f,n=3,radii=[1,1,.8 if top>.6 else 1]); q.update([(0,0,-.05),(0,0,top*.6),(-.03,0,top)])
        if top>.6: ball('tip',.135,CR,f,(-.03,0,top),seg=20)
        else:
            for i in range(5): ball('crumb',.06,CR,f,(.1*math.cos(i*1.3),.1*math.sin(i*1.3),top+.01),seg=10)
        st.append(f)
    return g,st
def show(o,v):
    o.hide_render=not v
    for c in o.children: show(c,v)
def kitchen(eve=False):
    M=clay; floor=empty('floor')
    a,b=M('t1','#f4efe2'),M('t2','#e8674c')
    for i in range(-5,6):
        for j in range(-4,3): rbox('t',(1.18,1.18,.16),a if (i+j)%2 else b,None,(i*1.2,j*1.2,-.08),bev=.05,seg=2,sub=1)
    rbox('wall',(16,.3,12),M('wallk','#8fd3c1'),None,(0,3.1,6),bev=.05)
    for i in range(-6,7): rbox('pan',(.2,.1,12),M('pan','#7cc6b3'),None,(i*1.2,2.93,6),bev=.05,sub=1)
    rbox('count',(7,1.3,2.1),M('cup','#f2a63a'),None,(-3.6,2.3,1.05)); rbox('top',(7.2,1.5,.22),M('wood','#b9773f'),None,(-3.6,2.25,2.2))
    for i in range(3): rbox('door',(1.6,.12,1.6),M('cup2','#f7bb58'),None,(-5.4+i*1.8,1.62,1.05)); ball('kn',.1,M('red','#d8352e'),None,(-4.85+i*1.8,1.5,1.4),seg=16)
    fr=rbox('fridge',(2.1,1.6,5.2),M('fridge','#e14b4b'),None,(3.6,2.1,2.6),bev=.35,seg=6); rbox('fl',(2.0,.06,.1),M('fd','#a92f33'),None,(3.6,1.28,3.5)); rbox('h1',(.14,.2,1.1),M('metal','#e8e6df'),None,(2.9,1.2,4.2)); rbox('h2',(.14,.2,1.5),M('metal','#e8e6df'),None,(2.9,1.2,2.4))
    # window
    rbox('wf',(2.9,.2,3),M('white','#f7f3ea'),None,(-2.1,2.9,5.2)); rbox('wg',(2.4,.12,2.5),gloss('sky','#8fd0f5',.4,.9),None,(-2.1,2.8,5.2),lmp=0); rbox('b1',(.14,.16,2.6),M('white','#f7f3ea'),None,(-2.1,2.72,5.2)); rbox('b2',(2.5,.16,.14),M('white','#f7f3ea'),None,(-2.1,2.72,5.2))
    ball('sun',.42,M('sun','#ffd23c'),None,(-2.7,2.7,5.9)).scale=(1,.25,1)
    for sx in(-1,1):
        for i in range(3): t=Tube('cur',.2,M('curt','#e8674c'),None,n=3,radii=[.8,1,1.3]); t.update([(-2.1+sx*(1.35+.25*i-.3),2.65,6.8),(-2.1+sx*(1.4+.25*i-.2),2.62,5.2),(-2.1+sx*(1.45+.27*i-.15),2.6,3.6)])
    world('#dff0ff',.55); area((-4.5,-6,8),(0,0,1.8),3,1000,(1,.86,.68)); area((6,-5,4),(0,0,2),5,330,(.75,.87,1)); area((3,1,7.5),(0,0,3),2,260,(1,.95,.85))
def stars(n=70,y=16,seed=2):
    r=random.Random(seed); m=gloss('star','#fff3b0',.5,2.5)
    for i in range(n): ball('st',r.uniform(.05,.12),m,None,(r.uniform(-11,11),y+r.uniform(-1,1),r.uniform(3,24)),seg=8,lmp=0)
def house():
    M=clay
    rbox('lawn',(40,30,.4),M('lawn','#4f9d3f',scale=.5,bump=.9),None,(0,6,-.2),bev=.1); rbox('path',(1.5,7,.1),M('path','#d9b98a'),None,(0,-5.2,.03)); rbox('road',(40,5,.1),M('road','#4a4a5c'),None,(0,-9.6,.05)); 
    h=empty('house'); br=M('brick','#c9523f'); mort=M('brick2','#b34434')
    # hollow walls
    rbox('front',(4.6,.3,4.2),br,h,(0,-1.75,2.1),bev=.08); rbox('backw',(4.6,.3,4.2),br,h,(0,1.75,2.1),bev=.08)
    for sx in(-1,1): rbox('side',(.3,3.6,4.2),br,h,(sx*2.25,0,2.1),bev=.08)
    r=random.Random(5)
    for i in range(34): rbox('bk',(.5,.1,.2),mort,h,(r.uniform(-2,2),-1.9,round(r.uniform(.2,4)/.27)*.27),bev=.05,seg=2,sub=1)
    wh=M('white','#f7f3ea'); glow=gloss('glow','#ffcf6b',.4,2.6); h['w']=1
    for x in(-1.35,1.35):
        for z in(1.35,3.2):
            rbox('wf',(1.15,.2,1.15),wh,h,(x,-1.93,z)); rbox('wg',(.92,.14,.92),glow,h,(x,-1.99,z),lmp=0); rbox('b',(.08,.12,.95),wh,h,(x,-2.05,z),sub=1); rbox('b',(.95,.12,.08),wh,h,(x,-2.05,z),sub=1); rbox('sill',(1.3,.35,.13),wh,h,(x,-2.05,z-.62))
    door=rbox('door',(1.0,.2,1.95),M('door','#2f6fdb'),h,(0,-1.95,.98)); ball('kn',.08,M('sun','#ffd23c'),h,(.33,-2.1,.95),seg=12); rbox('step',(1.4,.6,.2),M('path','#d9b98a'),h,(0,-2.2,.1))
    roof=empty('roof',h,(0,0,4.2)); tile=[M('tile','#4b5270'),M('tileb','#5a6284')]
    for s in(-1,1):
        for row in range(6):
            for c in range(9):
                k=row/6; o=rbox('ti',(.56,.14,.56),tile[(row+c)%2],roof,(-2.24+c*.56,s*(2.15-k*2.05),.05+k*1.75),bev=.06,seg=2,sub=1); o.rotation_euler=(s*math.radians(-41)+ (math.radians(90)),0,0) if 0 else (s*-.71,0,0); o.scale=(1,4.4,1)
                o.scale=(1,1,1); o.data=o.data
                me=o.data
    for sx in(-1,1):
        v=[(sx*2.2,-2.0,0),(sx*2.2,2.0,0),(sx*2.2,0,1.75)]; vv=v+[(p[0]-sx*.2,p[1],p[2]) for p in v]; mesh('gab',vv,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],br,roof,smooth=False)
    ch=rbox('chim',(.6,.6,1.3),br,roof,(1.2,.4,1.6)); rbox('cht',(.78,.78,.2),mort,roof,(1.2,.4,2.25))
    # street
    for x,c in((-9.5,'#e3b04b'),(9.5,'#6aa5c9')):
        rbox('nb',(4.4,3.5,4),M('nb'+c,c),None,(x,5,2)); q=rbox('nr',(3.6,3.9,3.6),M('tile','#4b5270'),None,(x,5,4),rot=(0,math.pi/4,0)); rbox('nw',(.9,.1,.9),glow,None,(x-1,3.2,2.6),lmp=0)
    t=Tube('lamp',.1,M('dk','#23243a'),None,n=3); t.update([(-3.9,-4.2,0),(-3.9,-4.2,2.5),(-3.9,-4.2,4.6)]); ball('bulb',.3,gloss('bulb','#ffe09a',.4,6),None,(-3.9,-4.2,4.8))
    for i in range(-9,10):
        if abs(i)>1: rbox('fen',(.38,.12,1.0),wh,None,(i*.6*1.02,-6.6,.5),bev=.06,seg=2,sub=1)
    for sx in(-1,1): ball('bush',.7,M('bush','#3b8a45',bump=.9),None,(sx*3.4,-1.2,.4),lmp=.09); 
    ball('moon',1.7,gloss('moon','#fff0c2',.6,1.5),None,(5.2,17,15.5),lmp=.04); stars()
    for x,z in((-6,13),(3,19)):
        for i in range(4): ball('cl',.9-.12*abs(i-1.5),M('cloud','#3f4d86'),None,(x+i*.9,18,z+.2*(i%2)),lmp=.05)
    world('#22306b',.55); area((-6,-12,9),(0,0,4),4,1500,(.62,.72,1)); area((5,-9,5),(0,-1,3),3,900,(1,.78,.5)); area((2,6,13),(0,0,7),4,900,(.6,.7,1)); area((0,-7.5,13),(0,0,8),2.5,800,(1,.92,.8),'top')
    return h,roof
class Mount:
    """conveyor of bananas pouring from the peak, down the cone, over the walls, onto the lawn"""
    def __init__(s,n=2300,seed=1):
        r=random.Random(seed); s.b=[]; s.in_=ball('core',1,clay('core','#d9a318'),None,seg=36,lmp=.05,shape=lambda p:Vector((p.x*(1-max(0,p.z))**.8 if p.z>0 else p.x,p.y*(1-max(0,p.z))**.8 if p.z>0 else p.y,p.z)))
        s.sk=ball('skc',1,clay('core','#d9a318'),None,seg=36,lmp=.05)
        for i in range(n):
            o=banana(s=r.uniform(.36,.46)); s.b.append((o,r.random(),r.uniform(0,2*math.pi),r.uniform(0,.35),Euler((r.uniform(0,6),r.uniform(0,6),r.uniform(0,6))),r.uniform(.7,1.3),i<n*.52))
        s.fly=[(banana(s=.42),r.random(),r.uniform(0,6.28),r.uniform(1.6,4.6),r.uniform(5,9),Euler((r.uniform(-9,9),r.uniform(-9,9),r.uniform(-9,9)))) for _ in range(46)]
    def update(s,t,peak,skirt,flow=.05,spray=1):
        "peak: height of tip; skirt 0..1"
        base=4.0; R=2.15; s.in_.location=(0,0,base-.3); hh=max(.05,peak-base+.1); s.in_.scale=(R*.93,R*.8,hh); s.in_.hide_render=peak<base-.4
        s.sk.location=(0,-.2,-.1); s.sk.scale=(4.4*skirt+.01,4.0*skirt+.01,1.5*skirt+.01); s.sk.hide_render=skirt<.05
        for o,u,a,d,e,q,cone in s.b:
            if cone:
                v=(u+t*flow*q)%1; rr=R*v**.62; z=base+(peak-base)*(1-v**.62)**1.05 if peak>base else peak-1; rad=rr
                p=Vector((math.cos(a)*rr*1.03,math.sin(a)*rr*.88,z+d*.55)); vis=peak>base-.2
                if v>.93: k=(v-.93)/.07; p+=Vector((math.cos(a)*k*.5,math.sin(a)*k*.6,-k*k*2.5))
            else:
                v=(u+t*flow*.35*q)%1; z0=1.55*skirt*(1-v**1.6); rr=(2.2+2.6*v*skirt)*1.0; p=Vector((math.cos(a)*rr*1.12,math.sin(a)*rr*1.05-.2,z0+d*.5)); vis=skirt>.03+u*.5
                if vis and skirt<1: p.z+=0
            o.hide_render=not vis; o.location=p; o.rotation_euler=(e.x+v*4,e.y+v*3,e.z)
        for o,u,a,vh,vz,w in s.fly:
            tt=((t*.75+u)%1)*1.75; p=Vector((math.cos(a)*vh*tt,math.sin(a)*vh*tt-.3,peak+vz*tt-9.5*tt*tt)); o.location=p; o.rotation_euler=(w.x*tt,w.y*tt,w.z*tt); o.hide_render=(u>spray) or p.z<.2 or peak<base-.3
def camset(c,loc,look,foc=None,lens=None):
    c.location=loc; aim(c,look); c.data.dof.focus_distance=(Vector(foc or look)-Vector(loc)).length
    if lens: c.data.lens=lens
def bedroom():
    'night bedroom; put Benny in bed with b.root.location=(-.6,.55,.65); nightstand top is at (2.35,.4,1.9)'
    M=clay; rbox('fl',(16,12,.2),M('carpet','#5d4a8f'),None,(0,0,-.1)); rbox('wall',(16,.3,12),M('walln','#3c4f9c'),None,(0,3.1,6)); 
    for i in range(22): r=random.Random(i); ball('ws',.1,M('wst','#f3c94c'),None,(r.uniform(-4,4),2.92,r.uniform(3.6,8.2)),seg=10).scale=(1,.4,1)
    rbox('hb',(4.0,.35,3.4),M('wood2','#a8622f'),None,(-.6,2.4,1.9),bev=.3,seg=6); rbox('mat',(3.6,5.6,1.1),M('white','#f7f3ea'),None,(-.6,-.3,.75),bev=.3,seg=5); pl=ball('pil',(1.35,.55,.8),M('pill','#cfe6ff'),None,(-.6,1.75,2.0))
    q=rbox('quilt',(3.9,4.4,1.0),M('quilt','#e8674c',bump=.9),None,(-.6,-.95,1.15),bev=.45,seg=6,lmp=.08)
    for i in range(3):
        for j in range(3): rbox('pt',(1.0,.95,.08),M(('p1','p2')[(i+j)%2],('#ffd23c','#3fb7a5')[(i+j)%2]),None,(-1.75+i*1.15,-2.4+j*1.15,1.68),bev=.04,seg=2)
    rbox('ns',(1.7,1.4,1.9),M('wood2','#a8622f'),None,(2.35,.4,.95),bev=.12); rbox('dr',(1.4,.1,.6),M('wood3','#c67a3f'),None,(2.35,-.35,1.3)); ball('kn',.09,M('sun','#ffd23c'),None,(2.35,-.45,1.3),seg=12)
    # window+moon
    rbox('wf',(2.4,.2,2.6),M('white','#f7f3ea'),None,(2.1,2.9,6.0)); rbox('wg',(2,.12,2.2),gloss('nsky','#1b2a66',.4,.5),None,(2.1,2.8,6.0),lmp=0); ball('mn',(.5,.1,.5),gloss('moon','#fff0c2',.6,2),None,(2.4,2.7,6.4)); rbox('b1',(.12,.16,2.3),M('white','#f7f3ea'),None,(2.1,2.7,6)); rbox('b2',(2.1,.16,.12),M('white','#f7f3ea'),None,(2.1,2.7,6))
    world('#3a4a9a',.55); area((4,-5,7),(0,0,3),3,650,(.6,.72,1)); area((2.6,-1.6,3.6),(2.4,0,2.2),1,120,(1,.85,.5)); area((-4.5,-6,4),(-.6,0,3),2.5,620,(1,.8,.58))
def clouds(ps,y=20,col='#ffffff'):
    m=gloss('cloudw'+col,col,.8,.45)
    for x,z,s in ps:
        for i,(dx,dz,r) in enumerate(((-1.1,0,.7),(-.35,.35,.95),(.5,.25,.85),(1.2,0,.6),(.1,-.1,.9))): ball('cl',(r*s,.5*s,r*s*.85),m,None,(x+dx*s,y,z+dz*s),lmp=.06,seg=28)
def tree(x,y,s=1.,col='#3f9a4c'):
    t=Tube('trk',.28*s,clay('trunk','#8a5630'),None,n=3,radii=[1.3,1,.9]); t.update([(x,y,0),(x+.05*s,y,1.4*s),(x,y,2.8*s)])
    for dx,dy,dz,r in((0,0,3.7,1.25),(-.8,-.1,3.1,.85),(.8,-.1,3.2,.9),(.1,-.5,3.0,.8)): ball('leaf',r*s,clay('leaf'+col,col,bump=.9),None,(x+dx*s,y+dy*s,dz*s),lmp=.08,seg=36)
def park():
    'sunny park: lawn, hills, trees, bench. Room for Benny at the origin'
    M=clay; rbox('lawn',(40,24,.4),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,4,-.2),bev=.1)
    for x,y,rx,rz,c in((-7,15,9,4.2,'#79c65a'),(6,17,10,5.2,'#5fb04e'),(0,20,12,3.6,'#8fd36b')): ball('hill',(rx,3,rz),M('h'+c,c,scale=.5,bump=.8),None,(x,y,-.4),lmp=.03,seg=48)
    tree(-4.6,6,1.35); tree(4.9,7.5,1.5,'#2f8a55'); tree(-2.2,11,.9,'#58a83e')
    r=random.Random(7)
    for i in range(26):
        x,y=r.uniform(-5,5),r.uniform(-4.5,5)
        if abs(x)<2.6 and y<3: continue
        for a in range(5): ball('pt',(.09,.09,.05),M(('fa','fb','fc')[i%3],('#ff7fb0','#fff6e0','#ffd23c')[i%3]),None,(x+.11*math.cos(a*1.257),y+.11*math.sin(a*1.257),.12),seg=10)
        ball('ptc',.06,M('fcen','#f2a11f'),None,(x,y,.15),seg=8)
    ball('sun',1.5,gloss('sunb','#ffd84a',.6,1.6),None,(4.6,19,14.8),lmp=.03); clouds([(-3.8,13.2,1.25),(3.2,9.6,.9)])
    world('#3ba6f5',.62); area((-5,-8,9),(0,0,2.4),3,1080,(1,.88,.7)); area((6,-7,5),(0,0,2.5),5,260,(.85,.9,1)); area((2,6,8),(0,0,3),3,450,(1,.95,.85))
def track():
    'athletics track with a crowd and bunting; Benny at the origin on the red lanes'
    M=clay; rbox('trk',(30,14,.3),M('trk','#d2573c',scale=.6,bump=.7),None,(0,-1,-.15),bev=.05); rbox('inf',(30,5,.3),M('lawnd','#5fb548',scale=.5,bump=.9),None,(0,8.4,-.14),bev=.05)
    for y in(-5,-2.4,.6,3.4,5.7): rbox('ln',(30,.13,.05),M('white','#f7f3ea'),None,(0,y,.02),bev=.02,sub=1)
    cols=['#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a','#ff8a3a','#8a62e0']; r=random.Random(4)
    for row in range(5):
        rbox('st',(18,1.3,1.3),M('stand','#7f8fb5'),None,(0,11.6+row*1.25,.8+row*1.15),bev=.08)
        for i in range(13):
            x=-7.2+i*1.2+(row%2)*.5; c=r.choice(cols); ball('cb',(.38,.3,.45),M('cr'+c,c),None,(x,11.3+row*1.25,1.7+row*1.15),seg=16); ball('ch',.3,M('sk%d'%(i%3),('#f2b48c','#8a5432','#d99a6b')[i%3]),None,(x,11.25+row*1.25,2.35+row*1.15),seg=16)
    rbox('bk',(20,.4,3),M('bk','#3d5aa8'),None,(0,18.4,8),bev=.1)
    pts=[(-6+i*.75,6.5,8.4-.9*math.sin(math.pi*((i*.75)%4)/4)) for i in range(17)]; t=Tube('bun',.04,M('white','#f7f3ea'),None,n=17); t.update(pts)
    for i,p in enumerate(pts): c=cols[i%6]; mesh('flag',[(p[0]-.27,p[1],p[2]),(p[0]+.27,p[1],p[2]),(p[0],p[1],p[2]-.62),(p[0]-.27,p[1]+.06,p[2]),(p[0]+.27,p[1]+.06,p[2]),(p[0],p[1]+.06,p[2]-.62)],[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],M('cr'+c,c),smooth=False)
    clouds([(-3.5,15.5,1.1),(3.6,17,1.3)],y=24); world('#3ba6f5',.62); area((-5,-8,9),(0,0,2.4),3,1080,(1,.88,.7)); area((6,-7,5),(0,0,2.5),5,260,(.85,.9,1)); area((2,6,9),(0,0,3),3,500,(1,.95,.85))
def inside(col='#e8737a'):
    'inside the body: pink cavern with ribs. Things stand around (0,0,2-4)'
    M=clay; rbox('bk',(18,.6,22),M('flesh',col,scale=.6,bump=.8),None,(0,4.6,6),lmp=.2)
    for i in range(7):
        for sx in(-1,1): t=Tube('rib',.33,M('rib','#fbe3cf'),None,n=4,radii=[.8,1,1,.7]); z=.4+i*1.7; t.update([(sx*.9,4.2,z+.4),(sx*2.6,3.8,z+.6),(sx*4.3,2.4,z+.1),(sx*5.1,-.2,z-.7)])
    t=Tube('spine',.5,M('rib','#fbe3cf'),None,n=3); t.update([(0,4.3,-3),(0,4.4,5),(0,4.3,13)])
    world('#ff9aa0',.5); area((-4,-6,9),(0,0,3.5),3,1100,(1,.82,.7)); area((5,-5,3),(0,0,3),4,480,(1,.66,.68)); area((0,2.5,9.5),(0,0,4),3,420,(1,.75,.6))
def loos():
    'row of three portable toilets at sunset; returns ([IN USE signs],[doors]); swing a door open with rotation_euler.z=-1.6 (hinge on its left, loos are solid: put a dark panel at y=2.08 behind it)'
    M=clay; rbox('lawn',(40,24,.4),M('lawne','#5a8f45',scale=.5,bump=.9),None,(0,4,-.2),bev=.1); rbox('pth',(9,6,.12),M('path','#d9b98a'),None,(0,-1.5,.03)); signs=[];doors=[]; body=('#1f9f8c','#2c8fd1','#1f9f8c')
    for i,x in enumerate((-2.4,0,2.4)):
        g=empty('loo',None,(x,3.2,0)); c=body[i]; rbox('lb',(2.25,2.2,6.0),M('lo'+c,c),g,(0,0,3.05),bev=.14); rbox('lr',(2.36,2.4,.5),M('white','#f7f3ea'),g,(0,0,6.2),bev=.22,seg=6); ball('vent',(.18,.18,.4),M('white','#f7f3ea'),g,(.7,.3,6.6))
        d=empty('ld',g,(-.92,-1.12,0)); rbox('dr',(1.85,.16,5.1),M('ld'+c,('#36c0aa','#56b2ee','#36c0aa')[i]),d,(.92,0,2.85),bev=.07); rbox('hn',(.12,.18,.5),M('dk','#23243a'),d,(1.6,-.12,2.7),bev=.05,sub=1)
        for k in range(3): rbox('vt',(1.1,.08,.1),M('lo'+c,c),d,(.92,-.08,.8+.26*k),bev=.03,sub=1)
        s=empty('sg',d,(.92,-.12,5.0)); rbox('sp',(1.4,.12,.62),M('red','#d8352e'),s,(0,0,0),bev=.05); n=num('IN USE','#fff8ea',.36,s); n.location=(0,-.08,0); signs.append(s); doors.append(d)
    for x,c in((-6,'#c0713f'),(6,'#b8623f')): tree(x,9,1.6,c)
    clouds([(-3.6,12.5,1.2),(3.4,10.6,1.)],col='#ffd9c2'); ball('sun',2.3,gloss('sunl','#ffb03a',.6,1.8),None,(.6,22,11.6),lmp=.03)
    world('#ff6a5e',.75); area((-5,-8,8),(0,0,2.6),3,850,(1,.84,.62)); area((6,-7,5),(0,0,3),4,380,(.82,.74,1)); area((0,-3,10),(0,2,4),3,380,(1,.85,.7)); return signs,doors
