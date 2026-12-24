"""Characters that aren't Benny, and water. from critters import *  (after sets/items)
Face(parent,loc,s,skin) .pose(...)            a face to stick on anything
Kidney(side) .pose(...)                       clay kidney with arms, gloves, hard hat / sunglasses
Blob(mat,parent) .update(c,r,t,amt,floor)     big wobbly water-balloon body
Sea(w,d,y0) .update(z,t,amp)                  water surface;  Jets(head) .update(t,power)  water squirting out of Benny's ears
Drops(n,seed) .fountain(t,origin,...)         looping splash;  cup_meshes() -> (full, empty) paper cups
"""
from sets import *; from items import *
def W(): return gloss('water','#2592ee',.08)
def W2(): return gloss('water2','#8fd2ff',.08)
class Face:
    def __init__(s,parent,loc=(0,0,0),k=1.,skin=None,gap=.5,browc='#3a1020'):
        s.r=empty('face',parent,loc); s.r.scale=(k,)*3; D_=clay('dark','#1a1216',rough=.3,var=0,bump=.1); s.eyes=[];s.pups=[];s.lids=[];s.brs=[]; s.gap=gap
        for sx in(-1,1):
            e=empty('e',s.r,(sx*gap,0,.3)); ball('eb',(.4,.3,.46),gloss('eyew','#fbfaf5',.18),e,seg=32,lmp=0); p=empty('p',e); ball('pu',(.15,.05,.17),D_,p,(0,-.3,0),seg=18,lmp=0); ball('sh',(.05,.02,.05),gloss('shine','#ffffff',.1,1.5),p,(.05,-.35,.07),seg=10,lmp=0)
            l=empty('l',e); ball('lm',(.44,.34,.5),skin or D_,l,seg=28,lmp=.01,shape=lambda q:Vector((q.x,q.y,max(q.z,0)))); s.eyes.append(e);s.pups.append(p);s.lids.append(l); s.brs.append(Tube('br',.08,clay('br'+browc,browc),s.r,n=3,radii=[.8,1.1,.8]))
        s.m={}; g=empty('mo',s.r,(0,-.1,-.45)); ball('mi',(.34,.1,.26),clay('mouthin','#5a1018',var=0,bump=.1),g,seg=28); ball('tg',(.2,.08,.1),clay('tongue','#e0524f'),g,(0,-.08,-.13),seg=18)
        for x in(-.09,.09): rbox('tt',(.15,.08,.12),clay('white','#f7f3ea'),g,(x,-.09,.17),bev=.03,sub=1)
        s.m['open']=g
        for n,pts in dict(smile=[(-.36,.12),(-.18,-.06),(0,-.12),(.18,-.06),(.36,.12)],wavy=[(-.34+.68*i/12,.06*math.sin(i*1.57)) for i in range(13)],full=[(-.11,-.02),(0,.04),(.11,-.02)],sad=[(-.28,-.1),(0,.06),(.28,-.1)]).items():
            g=empty('m_'+n,s.r,(0,-.14,-.42)); t=Tube('ln',.055,clay('mouthin','#5a1018',var=0,bump=.1),g,n=len(pts)); t.update([(x,.25*x*x,z) for x,z in pts]); s.m[n]=g
    def pose(s,look=(0,0),eye=1.,pup=1.,brow=0,browh=0,mouth='smile',mo=(1,1),lid=0):
        for i,sx in enumerate((-1,1)):
            s.eyes[i].scale=(eye,1,eye); s.pups[i].rotation_euler=(look[1]*-.5,0,look[0]*.55); s.pups[i].scale=(pup,1,pup); s.lids[i].rotation_euler=(-1.15+lid*2.1,0,0)
            for o in s.lids[i].children: o.hide_render=lid<=.02
            g=s.gap; z=.92+browh+.2*(eye-1); s.brs[i].update([(sx*(g-.27),-.24,z-.13*brow),(sx*g,-.28,z+.03),(sx*(g+.3),-.14,z+.13*brow)])
        for n,g in s.m.items(): show(g,n==mouth)
        s.m['open'].scale=(mo[0],1,mo[1])
class Kidney:
    def __init__(s,sx):
        s.sx=sx; s.r=empty('kid'); M=clay('kid','#9c2846',rough=.35); 
        ball('kb',(1.05,.8,1.45),M,s.r,seg=64,lmp=.02,shape=lambda p:Vector((p.x-sx*.38*(p.z*p.z)+sx*.12,p.y,p.z)))
        s.f=Face(s.r,(sx*.02,-.68,.25),.82,M); s.arm=[Tube('ka',.12,M,None,n=3) for _ in(0,1)]; s.hand=[ball('kh',.21,clay('glove','#f7f3ea'),None,seg=20) for _ in(0,1)]
        s.hat=empty('hat',s.r,(-sx*.22,0,1.1)); Y=clay('hat','#ffc21f',rough=.35); ball('hc',(.72,.66,.6),Y,s.hat,shape=lambda p:Vector((p.x,p.y,max(p.z,-.05)))); ball('hb',(.88,.86,.07),Y,s.hat,(0,-.1,0)); rbox('hr',(.16,1.0,.12),Y,s.hat,(0,-.05,.58),bev=.05)
        s.gl=empty('gl',s.r,(sx*.02,-1.12,.5)); K=gloss('shade','#14121c',.06)
        for x in(-.42,.42): ball('ln',(.4,.09,.3),K,s.gl,(x,0,0),seg=28,lmp=0)
        rbox('br',(.3,.08,.09),K,s.gl,(0,-.02,.08),bev=.03)
        s.bk=empty('bk'); B=IB().lathe([(0,-.38),(.34,-.38),(.36,-.34),(.48,.36),(.52,.38),(.52,.42),(.45,.42),(.42,.2),(0,.2)],'#7189a3').lathe([(0,.21),(.42,.21),(.42,.24),(0,.26)],'#2592ee').torus(.45,.035,'#7f8c99',(0,0,.42),(math.pi/2,0,0)).done('bucket%d'%sx); o=inst(B,(0,0,0),(0,0,0),1.); o.parent=s.bk
        s.drops=[ball('bd',r_,W(),None,seg=12,lmp=0) for r_ in(.1,.14,.09,.12,.08,.15,.1,.11,.07)]
        s.pose()
    def pose(s,loc=(0,0,2),rot=(0,0,0),sc=1.,sq=1.,hands=None,hat=1,shades=0,bucket=None,brot=(0,0,0),**f):
        s.r.location=loc; s.r.rotation_euler=rot; s.r.scale=(sc/math.sqrt(sq),sc/math.sqrt(sq),sc*sq); s.f.pose(**f); show(s.hat,bool(hat)); show(s.gl,bool(shades)); L=Vector(loc); M=Matrix.LocRotScale(L,Euler(rot),Vector((sc,sc,sc*sq)))
        for i,q in enumerate((-1,1)):
            sh=M@Vector((q*.85,-.25,-.1)); hd=Vector(hands[i]) if hands else M@Vector((q*1.5,-.6,-.5)); mid=(sh+hd)/2+Vector((q*.35,-.1,-.3)); s.arm[i].update([sh,mid,hd]); s.hand[i].location=hd
        show(s.bk,bucket is not None)
        if bucket is not None: s.bk.location=bucket; s.bk.rotation_euler=brot
    def bail(s,t,loc,lvl,T=.8,ph=0.,**f):
        "scoop a bucket from the water at height lvl and hurl it over the outer shoulder, once every T seconds"
        sx=s.sx; u=(t/T+ph)%1; x,y,z=loc; a=(x-sx*.1,y-1.75,lvl+.15); c=(x+sx*.5,y-1.5,z+.5); d=(x+sx*1.75,y-.7,z+1.9)
        b=kf(u,(0,a),(.18,a),(.42,c),(.62,d),(.72,d),(1,a)); rt=kf(u,(0,0.),(.42,0.),(.62,1.9),(.75,1.9),(1,0.)); 
        dip=kf(u,(0,.93),(.2,.9),(.6,1.1),(1,.93)); s.pose(loc=(x,y,z+.12*math.sin(u*6.28)),rot=(0,sx*kf(u,(0,-.12),(.2,-.14),(.62,.18),(1,-.12)),0),sq=dip,bucket=b,brot=(0,sx*rt,0),hands=[Vector(b)+Vector((q*.42,-.15,.1)) if q==sx else Vector(kf(u,(0,(a[0]+q*.42,a[1]-.15,a[2]+.1)),(.2,(a[0]+q*.42,a[1]-.15,a[2]+.1)),(.42,(x+q*1.35,y-1.,z-.2)),(.8,(x+q*1.35,y-1.,z-.2)),(1,(a[0]+q*.42,a[1]-.15,a[2]+.1)))) for q in(-1,1)],**f)
        q=(u-.58)*T
        if q<0: q+=T
        for i,o in enumerate(s.drops): v=Vector((sx*(1.2+.45*i%2.1),-.4+.13*i,3.2+.37*(i*5%7))); o.location=Vector(d)+v*q+Vector((0,0,-9*q*q)); o.hide_render=q>.62 or t<.25
class Blob:
    def __init__(s,mat,parent=None,seg=72):
        s.o=ball('blob',1,mat,parent,seg=seg,lmp=.012); n=len(s.o.data.vertices); q=np.zeros(n*3,np.float32); s.o.data.vertices.foreach_get('co',q); s.b=q.reshape(-1,3).copy(); s.th=np.arctan2(s.b[:,1],s.b[:,0])
    def update(s,c,r,t,amt=.05,floor=None,sp=9.):
        b=s.b; w=1+amt*(np.sin(b[:,2]*5-t*sp)+.7*np.sin(s.th*3+t*sp*.8)*np.sqrt(np.clip(1-b[:,2]**2,0,1))); sag=1+.16*np.clip(-b[:,2],0,1)-.1*np.clip(b[:,2],0,1)
        v=np.stack([b[:,0]*w*sag*r[0]+c[0],b[:,1]*w*sag*r[1]+c[1],b[:,2]*w*r[2]+c[2]],1)
        if floor is not None: v[:,2]=np.maximum(v[:,2],floor)
        s.o.data.vertices.foreach_set('co',v.astype(np.float32).ravel()); s.o.data.update()
class Sea:
    def __init__(s,w=16,d=16,y0=-11,n=70,mat=None):
        s.n=n; xs=np.linspace(-w/2,w/2,n); ys=np.linspace(y0,y0+d,n); s.X,s.Y=np.meshgrid(xs,ys); f=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(n-1) for j in range(n-1)]
        s.o=mesh('sea',[(a,b,0) for a,b in zip(s.X.ravel(),s.Y.ravel())],f,mat or W())
    def update(s,z,t,amp=.12,cx=0,cy=1.5):
        X,Y=s.X,s.Y; R=np.hypot(X-cx,Y-cy); Z=z+amp*(np.sin(X*1.7+t*5)*.5+np.sin(Y*1.9-t*4+X*.6)*.5+1.2*np.sin(R*3.2-t*13)*np.exp(-R*.28)); s.o.data.vertices.foreach_set('co',np.stack([X,Y,Z],-1).astype(np.float32).ravel()); s.o.data.update()
class Jets:
    def __init__(s,head):
        s.t=[Tube('jet',.13,W(),head,n=5,radii=[.7,1,1.1,.9,.45]) for _ in(0,1)]; s.d=[(ball('jd',.05+.035*(i%4),W(),head,seg=12,lmp=0),(-1,1)[i%2],i*.137%1,.8+.05*(i*7%9)) for i in range(26)]
    def update(s,t,p):
        for i,sx in enumerate((-1,1)):
            vx=1.7*(p+.15*math.sin(t*23+i)); vz=1.6*p+.2*math.sin(t*17+i*2); L=.62
            s.t[i].update([(sx*(1.12+vx*u),-.1-.25*u,-.02+vz*u-5.2*u*u) for u in(0,L*.25,L*.5,L*.75,L)]); s.t[i].o.hide_render=p<.08
        for o,sx,u,q in s.d:
            tt=((t*1.7+u)%1)*1.0; o.location=(sx*(1.12+1.9*p*q*tt),-.15-.5*tt*q,vz*q*tt*1.25-5.2*tt*tt); o.hide_render=p<.08
class Drops:
    def __init__(s,n=24,seed=1,r=(.05,.13),mat=None):
        q=random.Random(seed); s.d=[(ball('dr',q.uniform(*r),mat or W(),None,seg=12,lmp=0),q.random(),q.uniform(0,6.28),q.uniform(.4,1),q.uniform(.7,1.2)) for _ in range(n)]
    def fountain(s,t,o_,vh=2.,vz=4.,g=9.,life=.8,rate=1.4,on=True):
        for o,u,a,h,v in s.d: tt=((t*rate+u)%1)*life; o.location=(o_[0]+math.cos(a)*vh*h*tt,o_[1]+math.sin(a)*vh*h*tt,o_[2]+vz*v*tt-g*tt*tt/2); o.hide_render=not on
    def burst(s,q,o_,vh=2.5,vz=4.,g=9.,life=.8):
        for o,u,a,h,v in s.d: o.location=(o_[0]+math.cos(a)*vh*h*q,o_[1]+math.sin(a)*vh*h*q,o_[2]+vz*v*q-g*q*q/2); o.hide_render=not 0<q<life
def cup_meshes():
    if 'cupF' in D.meshes: return D.meshes['cupF'],D.meshes['cupE']
    P=[(0,-.4),(.25,-.4),(.27,-.37),(.36,.36),(.39,.38),(.39,.42),(.34,.42)]
    f=IB().lathe(P+[(.32,.28),(0,.28)],'#f7f3ea').lathe([(.325,-.1),(.352,.12),(.356,.12),(.33,-.1)],'#ff6a4a').lathe([(0,.27),(.31,.27),(.32,.3),(0,.32)],'#2592ee').done('cupF')
    e=IB().lathe(P+[(.24,-.3),(0,-.3)],'#f7f3ea').lathe([(.325,-.1),(.352,.12),(.356,.12),(.33,-.1)],'#ff6a4a').done('cupE'); return f,e
