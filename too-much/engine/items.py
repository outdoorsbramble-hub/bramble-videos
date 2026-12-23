from kit import *
def carrot_mesh():
    if 'carrot' in D.meshes: return D.meshes['carrot']
    v=[];f=[];c=[];n=20;k=14;O=srgb('#f47a1c');O2=srgb('#d8620f')
    for i in range(n+1):
        t=i/n; r=.27*(1-t)**.75*(1+.05*(i%4==0))+.012; r*=min(1,.55+t*6)
        for j in range(k): a=2*math.pi*j/k; v.append((t*1.7-.8,r*math.cos(a),r*math.sin(a))); c.append(O2 if i%4==0 else O)
    for i in range(n):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f+= [tuple(range(k))[::-1],tuple(n*k+j for j in range(k))]
    G=srgb('#3fa33f')
    for q in range(5):   # leafy top
        b=len(v); a=q*1.256; dy,dz=.16*math.cos(a),.16*math.sin(a); 
        for s in range(5):
            t=s/4; rr=.07*(1.2-abs(t-.45))
            for j in range(6): g=2*math.pi*j/6; v.append((-.75-t*.62,dy*(.4+2*t)+rr*math.cos(g),dz*(.4+2*t)+rr*math.sin(g))); c.append(G)
        for s in range(4):
            for j in range(6): f.append((b+s*6+j,b+(s+1)*6+j,b+(s+1)*6+(j+1)%6,b+s*6+(j+1)%6))
        f.append(tuple(b+24+j for j in range(6)))
    o=mesh('carrot',lump(v,.02,2,7),f,clay('bananamat','#f6c51d',attr='Col'),cols=c); me=o.data; D.objects.remove(o); me.name='carrot'; return me
def coin_mesh():
    if 'coin' in D.meshes: return D.meshes['coin']
    v=[];f=[];k=28;c=[]; prof=[(0,.19),(.17,.18),(.2,.1),(.3,.09),(.33,.13),(.42,.13),(.46,.07),(.46,-.07),(.42,-.13),(.33,-.13),(.3,-.09),(.2,-.1),(.17,-.18),(0,-.19)]
    for r,z in prof:
        for j in range(k): a=2*math.pi*j/k; v.append((max(r,.001)*math.cos(a),max(r,.001)*math.sin(a),z)); c.append(srgb('#d98a10' if .18<r<.31 else '#ffc02e'))
    for i in range(len(prof)-1):
        for j in range(k): f.append((i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k))
    o=mesh('coin',lump(v,.015,2,3),f,clay('bananamat','#f6c51d',attr='Col'),cols=c); me=o.data; D.objects.remove(o); me.name='coin'; return me
def inst(me,loc,rot,s): o=D.objects.new('i',me); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3; return link(o)
def _tr(v,c,rot=(0,0,0)): R=Euler(rot).to_matrix(); return [R@Vector(p)+Vector(c) for p in v]
class IB:
    def __init__(s): s.v=[];s.f=[];s.c=[]
    def add(s,v,f,col): b=len(s.v); s.v+=v; s.f+=[tuple(i+b for i in q) for q in f]; s.c+=([srgb(col)]*len(v) if isinstance(col,str) else col); return s
    def lathe(s,prof,col,c=(0,0,0),rot=(0,0,0),k=24):   # prof (r,z) round z
        v=[];f=[]
        for r,z in prof:
            for j in range(k): a=2*math.pi*j/k; v.append((max(r,.001)*math.cos(a),max(r,.001)*math.sin(a),z))
        for i in range(len(prof)-1):
            for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
        return s.add(_tr(v,c,rot),f,col)
    def se(s,c,r,col,e=1.,rot=(0,0,0),k=20):   # super-ellipsoid: e=1 ball, .3 rounded box
        p=lambda x:math.copysign(abs(x)**e,x); v=[];f=[];m=k//2
        for i in range(m+1):
            t=math.pi*i/m-math.pi/2
            for j in range(k): a=2*math.pi*j/k; v.append((r[0]*p(math.cos(t))*p(math.cos(a)),r[1]*p(math.cos(t))*p(math.sin(a)),r[2]*p(math.sin(t))))
        for i in range(m):
            for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
        return s.add(_tr(v,c,rot),f,col)
    def torus(s,R,r,col,c=(0,0,0),rot=(0,0,0),sq=1.,k=28,m=12):
        v=[];f=[]
        for i in range(k):
            a=2*math.pi*i/k
            for j in range(m): b=2*math.pi*j/m; q=R+r*math.cos(b); v.append((q*math.cos(a),q*math.sin(a),r*sq*math.sin(b)))
        for i in range(k):
            for j in range(m): f.append((i*m+j,((i+1)%k)*m+j,((i+1)%k)*m+(j+1)%m,i*m+(j+1)%m))
        return s.add(_tr(v,c,rot),f,col)
    def done(s,name):
        o=mesh(name,lump(s.v,.02,2,3),s.f,clay('bananamat','#f6c51d',attr='Col'),cols=s.c); me=o.data; D.objects.remove(o); me.name=name; return me
UP=(math.pi/2,0,0)
def disc(b,r,h,col,c,rot=UP,k=24): e=min(h*.4,.05); return b.lathe([(0,-h/2),(r-e,-h/2),(r,-h/2+e),(r,h/2-e),(r-e,h/2),(0,h/2)],col,c,rot,k)
def make_items():
    L=[]; r=random.Random(2)
    b=IB().torus(.42,.24,'#d99a55',(0,0,0),UP).torus(.42,.235,'#ff7fb0',(0,-.06,0),UP)
    for i in range(16): a=i*.393+r.uniform(-.1,.1); q=.42+r.uniform(-.12,.12); b.se((q*math.cos(a),-.29,q*math.sin(a)),(.065,.025,.025),['#fff6e0','#ffd23c','#3fb7f0','#7a4fd6'][i%4],rot=(0,r.uniform(0,3),0),k=8)
    L.append(b.done('donut'))
    b=IB(); tri=[(-.5,.45),(.5,.45),(0,-.75)]
    def prism(b,s,y0,y1,col):
        v=[(x*s,y0,z*s) for x,z in tri]+[(x*s,y1,z*s) for x,z in tri]; return b.add([Vector(p) for p in v],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],col)
    prism(b,1.05,-.02,.1,'#e0a04a'); prism(b,.98,-.12,0,'#ffd04a'); b.se((0,-.02,.5),(.62,.15,.15),'#c98238',.8)
    for x,z in((-.2,.2),(.2,.22),(.0,-.12)): disc(b,.14,.08,'#d8352e',(x,-.14,z))
    L.append(b.done('pizza'))
    b=IB().se((0,0,-.32),(.58,.58,.17),'#d9923f',.7); b.se((0,0,-.1),(.6,.6,.12),'#5b2c17',.6).torus(.5,.13,'#5dbb46',(0,0,.03),sq=.45).se((0,0,.08),(.57,.57,.06),'#ffc02e',.3).se((0,0,.16),(.58,.58,.36),'#e6a04b')
    for i in range(14): a=r.uniform(3.4,6.0); t=r.uniform(.45,1.2); b.se((.58*math.cos(a)*math.cos(t),.58*math.sin(a)*math.cos(t),.16+.36*math.sin(t)),(.045,.045,.03),'#fff1cf',k=8)
    L.append(b.done('burger'))
    b=IB().lathe([(0,-.85),(.05,-.85),(.33,.05),(.3,.08),(0,.08)],'#d9954a').se((0,0,.22),(.38,.38,.36),'#ff9ec4').torus(.31,.09,'#ff9ec4',(0,0,.08)).se((.02,0,.55),(.29,.29,.27),'#fff1d6').se((.03,-.03,.84),(.1,.1,.1),'#e0202a'); L.append(b.done('ice'))
    b=IB().se((0,0,0),(.62,.05,.34),'#4fae57',.3); disc(b,.2,.06,'#d6f0c4',(0,-.05,0)); [disc(b,.06,.05,'#2f7f3b',(x,-.05,z)) for x in(-.45,.45) for z in(-.18,.18)]; b.se((0,.07,.0),(.62,.03,.34),'#3b8f45',.3,rot=(0,.12,0)); L.append(b.done('note'))
    b=IB().se((0,0,.05),(.55,.2,.3),'#6a4be0',.6).se((-.42,-.02,-.15),(.22,.2,.34),'#6a4be0',rot=(0,.4,0)).se((.42,-.02,-.15),(.22,.2,.34),'#6a4be0',rot=(0,-.4,0)).se((-.28,-.2,.1),(.15,.05,.05),'#fff6e0',.4).se((-.28,-.2,.1),(.05,.05,.15),'#fff6e0',.4)
    for (x,z),c in zip(((.28,.2),(.38,.1),(.18,.1),(.28,0)),('#ffd23c','#ff4a3a','#3fb7f0','#5ddb6a')): disc(b,.055,.08,c,(x,-.21,z),k=14)
    L.append(b.done('pad'))
    b=IB(); disc(b,.52,.34,'#e8352c',(0,0,0)); disc(b,.41,.08,'#fff6e0',(0,-.17,0)); b.se((0,-.23,.12),(.035,.03,.16),'#23243a',.5).se((.1,-.23,.0),(.13,.03,.035),'#23243a',.5); [b.se((x,0,.5),(.2,.17,.15),'#ffc02e',rot=(0,x*1.2,0)) for x in(-.3,.3)]; [b.se((x,0,-.52),(.07,.07,.13),'#23243a') for x in(-.28,.28)]; L.append(b.done('clock'))
    b=IB().lathe([(0,-.45),(.36,-.45),(.42,-.4),(.44,.45),(.36,.45),(.35,.3),(0,.3)],'#3f8fe8').torus(.25,.075,'#3f8fe8',(.52,0,0),UP); disc(b,.36,.04,'#5b2c17',(0,0,.36),(0,0,0)); L.append(b.done('mug'))
    b=IB().se((.05,0,-.2),(.55,.4,.35),'#ffd23c').se((-.25,-.02,.3),(.32,.3,.3),'#ffd23c').se((-.33,-.3,.25),(.17,.16,.07),'#ff7a1f').se((.55,0,0),(.15,.12,.2),'#ffd23c',rot=(0,.7,0)); [b.se((x,-.27,.4),(.05,.04,.06),'#1a1216',k=10) for x in(-.4,-.12)]; L.append(b.done('duck'))
    b=IB().se((0,0,-.05),(.5,.45,.42),'#ff5a8a',.28).se((0,-.01,-.05),(.09,.47,.44),'#fff6e0',.28).se((0,0,-.05),(.52,.09,.44),'#fff6e0',.28).torus(.15,.06,'#fff6e0',(-.17,0,.5),(math.pi/2,0,0)).torus(.15,.06,'#fff6e0',(.17,0,.5),(math.pi/2,0,0)); L.append(b.done('gift'))
    b=IB().se((0,0,-.25),(.4,.36,.42),'#fbf3ea').se((0,-.05,.28),(.32,.3,.29),'#fbf3ea'); [b.se((x,0,.78),(.09,.07,.32),'#fbf3ea',rot=(0,x*1.2,0)).se((x,-.06,.78),(.05,.03,.24),'#ff9ec4',rot=(0,x*1.2,0)).se((x*.9,-.32,.34),(.045,.03,.06),'#1a1216',k=10).se((x*1.6,-.28,-.55),(.14,.2,.1),'#fbf3ea') for x in(-.14,.14)]; b.se((0,-.35,.24),(.05,.04,.04),'#ff7fa8',k=10).se((0,-.34,.13),(.06,.03,.06),'#ffffff',.4,k=10); L.append(b.done('bunny'))
    b=IB().se((0,0,-.6),(.05,.05,.5),'#fff6e0'); 
    for i,c in enumerate(('#ff3f6e','#fff6e0','#3fb7f0','#fff6e0','#ff3f6e')): disc(b,.46-.09*i,.2+.05*i,c,(0,0,.2))
    L.append(b.done('lolly'))
    b=IB().se((0,0,0),(.48,.48,.48),'#fbf7ee',k=28)
    for d in((0,-1,0),(.75,-.55,.35),(-.75,-.55,.35),(.45,-.6,-.7),(-.45,-.6,-.7),(0,-.55,.85)): q=Vector(d).normalized(); disc(b,.15,.06,'#23243a',q*.46,q.to_track_quat('Z','Y').to_euler(),5)
    L.append(b.done('ball'))
    b=IB().se((0,0,0),(.34,.08,.62),'#23243a',.25).se((0,-.05,0),(.29,.06,.53),'#58c7ff',.2)
    for i in range(9): b.se((-.17+.17*(i%3),-.115,.3-.19*(i//3)),(.06,.02,.06),['#ff5a4a','#ffd23c','#5ddb6a','#fff6e0'][(i*3)%4],.4,k=8)
    L.append(b.done('phone')); L+= [banana_mesh(),carrot_mesh(),coin_mesh()]; return L
