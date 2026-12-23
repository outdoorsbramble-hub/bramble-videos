from kit import *
SK='#f2b48c'
def hsurf(x,z,r=(1.08,1.0,1.0),push=0.):
    "point on the front of the head ellipsoid at x,z (front = -y)"
    q=max(.02,1-(x/r[0])**2-(z/r[2])**2); y=-r[1]*math.sqrt(q)
    n=Vector((x/r[0]**2,y/r[1]**2,z/r[2]**2)).normalized(); return Vector((x,y,z))+n*push
class Benny:
    def __init__(s,parent=None):
        s.root=empty('benny',parent); 
        skin=clay('skin',SK,sss=0,var=.05); hood=clay('hood','#1f63d6'); short=clay('short','#d8352e'); hair=clay('hair','#f0701a',bump=.5); white=clay('white','#f7f3ea',var=.03); dark=clay('dark','#1a1216',rough=.3,var=0,bump=.1)
        s.skin=skin
        # body (origin at hips)
        s.body=empty('body',s.root)
        s.torso=ball('torso',(.62,.52,.72),hood,s.body,(0,0,.62),shape=lambda p:Vector((p.x*(1.05-.22*p.z),p.y*(1.05-.2*p.z),p.z)))
        s.belly=ball('belly',.5,hood,s.body,(0,-.12,.5),seed=3)
        s.hem=ball('hem',(.6,.52,.14),hood,s.body,(0,0,.1),seed=6)
        s.pants=ball('pants',(.56,.48,.34),short,s.body,(0,0,-.02),seed=5)
        s.collar=Tube('collar',.13,hood,s.body,n=9); s.collar.update([(math.cos(a)*.47,math.sin(a)*.42+.03,1.22-.05*math.sin(a)*-1) for a in [2*math.pi*i/8-math.pi/2 for i in range(9)]])
        for sx in(-1,1):
            t=Tube('string',.028,white,s.belly,n=3); s.__dict__.setdefault('strs',[]).append(t.o); t.update([(sx*.13,-.36,.52),(sx*.15,-.47,.4),(sx*.13,-.52,.2)])
        b=D.objects.new('patch',banana_mesh()); link(b,s.belly); b.location=(.2,-.5,.0); b.rotation_euler=(.1,.5,.3); b.scale=(.13,)*3
        # head
        s.neck=empty('neck',s.body,(0,0,1.2)); s.head=empty('head',s.neck,(0,0,.82))
        def hs(p): 
            z=p.z; w=1.0+.07*max(0,-z); return Vector((p.x*1.08*w,p.y*1.0,z))
        ball('headm',1,skin,s.head,seg=64,shape=hs,lmp=.018)
        s.ears=[ball('ear',(.13,.2,.24),skin,s.head,(sx*1.1,.05,-.05),seed=7) for sx in(-1,1)]
        s.nose=ball('nose',(.15,.16,.135),clay('nose','#ec9a72',sss=0),s.head,hsurf(0,-.1,push=.05),seed=8)
        s.cheek=[ball('cheek',.34,skin,s.head,hsurf(sx*.56,-.36,push=-.24),seed=9+sx) for sx in(-1,1)]
        blush=clay('blush','#f08a78',sss=0)
        s.blush=[ball('bl',(.17,.05,.12),blush,s.head,hsurf(sx*.68,-.27,push=.0),seed=4) for sx in(-1,1)]
        for i,b in enumerate(s.blush): b.rotation_euler=(0,0,(-1,1)[i]*.72)
        fr=clay('freck','#c9774a')
        for sx in(-1,1):
            for dx,dz in((.34,-.16),(.43,-.24),(.3,-.26)): ball('f',(.028,.02,.028),fr,s.head,hsurf(sx*dx,dz,push=.0),seg=10)
        # eyes: each an eyeball with a pupil that slides over it, lid
        s.eyes=[];s.pup=[];s.lid=[];s.shine=[]
        for sx in(-1,1):
            e=empty('eye',s.head,hsurf(sx*.33,.2,push=-.1)); ball('eb',(.31,.27,.34),gloss('eyew','#fbfaf5',.18),e,seg=36,lmp=0)
            p=empty('pp',e); ball('pu',(.115,.045,.125),dark,p,(0,-.265,0),seg=20,lmp=0); ball('sh',(.035,.02,.035),gloss('shine','#ffffff',.1,1.5),p,(.045,-.31,.05),seg=10,lmp=0)
            l=empty('lid',e); 
            def cap(q,): return Vector((q.x,q.y,max(q.z,0)))
            ball('lidm',(.345,.305,.375),skin,l,seg=32,lmp=.01,shape=cap)
            s.eyes.append(e); s.pup.append(p); s.lid.append(l)
        s.brow=[Tube('brow',.062,hair,s.head,n=3,radii=[.7,1.1,.7]) for _ in(0,1)]
        # hair: twisted clay rolls
        s.hair=empty('hairr',s.head,(0,.05,.78)); s.tuft=[]
        rnd=random.Random(4)
        cap=ball('haircap',(1.1,1.03,1.02),hair,s.head,(0,.07,.05),seg=56,lmp=.05,shape=lambda p:Vector((p.x,p.y,p.z)) if p.z>.42-.75*p.y+.08*math.sin(p.x*9) else p*.9)
        for i in range(13):
            a=rnd.uniform(0,2*math.pi) if i>6 else (i-3)*.38-math.pi/2; rr=.55 if i<=6 else .35
            t=Tube('tf',.13,hair,s.hair,n=4,radii=[1.25,1.15,.8,.28]); s.tuft.append((t,a,rr,rnd.uniform(.35,.6),rnd.uniform(-.5,.5)))
        s.mouths={}; s._mouths(dark,white)
        # limbs in root space
        s.shd=[ball('shd',.235,hood,s.root,seg=24) for _ in(0,1)]; s.arm=[Tube('arm',.165,hood,s.root,n=3,radii=[1.15,1,.98]) for _ in(0,1)]; s.leg=[Tube('leg',.155,skin,s.root,n=3) for _ in(0,1)]; s.shortl=[Tube('sl',.25,short,s.root,n=2) for _ in(0,1)]
        s.hand=[];s.shoe=[]
        for i,sx in enumerate((-1,1)):
            h=empty('hand',s.root); ball('cuff',(.2,.2,.1),hood,h,(0,0,-.02),seed=2); ball('palm',(.17,.13,.18),skin,h,(0,0,.17),seed=2,lmp=.03)
            for j in range(3):
                t=Tube('fg',.062,skin,h,n=3); x=(j-1)*.115; t.update([(x*.8,0,.26),(x*1.1,-.03,.37),(x*1.15,-.09,.43)]); ball('ft',.068,skin,h,(x*1.15,-.09,.43),seg=14)
            t=Tube('th',.065,skin,h,n=3); t.update([(-sx*.1,-.02,.13),(-sx*.22,-.07,.2),(-sx*.25,-.1,.29)]); ball('ft',.07,skin,h,(-sx*.25,-.1,.29),seg=14); s.hand.append(h)
            f=empty('shoe',s.root); ball('sh',(.24,.38,.2),white,f,(0,-.14,.02),shape=lambda p:Vector((p.x,p.y,max(p.z,-.55)+.05))); rbox('sole',(.46,.74,.1),short,f,(0,-.14,-.12),bev=.05); ball('sock',(.19,.19,.12),white,f,(0,.02,.17))
            for q in(0,1): u=Tube('lace',.025,short,f,n=2); u.update([(-.13,-.2-.1*q,.2-.03*q),(.13,-.2-.1*q,.2-.03*q)])
            s.shoe.append(f)
        s.pose()
    def _mouths(s,dark,white):
        red=clay('tongue','#e0524f'); inner=clay('mouthin','#5a1018',var=0,bump=.1); lip=clay('lip','#d98a66')
        def shape(name,pts,teeth=None,tongue=False,z0=-.5):
            g=empty('m_'+name,s.head); n=len(pts); cx=sum(p[0] for p in pts)/n; cz=sum(p[1] for p in pts)/n
            v=[];f=[]; rings=6
            for r in range(rings+1):
                k=r/rings
                for x,z in pts: v.append(hsurf(cx+(x-cx)*k,z0+cz+(z-cz)*k,push=.012))
            for r in range(rings):
                for j in range(n): a=r*n+j;b=r*n+(j+1)%n; f.append((a,b,b+n,a+n))
            mesh('mi',v,f,inner,g)
            t=Tube('lp',.032,lip,g,n=n+1); t.update([hsurf(x,z0+z,push=.015) for x,z in pts]+[hsurf(pts[0][0],z0+pts[0][1],push=.015)])
            if teeth:
                for x,z,w,h in teeth: o=rbox('tt',(w,.06,h),white,g,hsurf(x,z0+z,push=.03),bev=.025,sub=1,lmp=.004); o.rotation_euler=(0,0,math.atan2(x,1)*1.0)
            if tongue: ball('tg',tongue[2],red,g,hsurf(tongue[0],z0+tongue[1],push=.0),seg=20)
            s.mouths[name]=g
        def ell(a,b,n=20,cz=0): return [(a*math.cos(2*math.pi*i/n),cz+b*math.sin(2*math.pi*i/n)) for i in range(n)]
        top=[(-.42+.84*i/10,.1*(2*abs(i/10-.5))**2+.0) for i in range(11)]; bot=[(.42*math.cos(math.pi*i/10),-.3*math.sin(math.pi*i/10)+.1) for i in range(1,10)]
        shape('grin',top+bot,teeth=[(-.09,-.03,.15,.12),(.11,-.03,.15,.12)],tongue=(0,-.15,(.2,.07,.08)))
        shape('o',ell(.17,.21,cz=-.02),tongue=(0,-.13,(.11,.05,.06)))
        shape('scream',ell(.3,.36,cz=-.02),teeth=[(-.08,.25,.13,.1),(.08,.25,.13,.1)],tongue=(0,-.2,(.19,.08,.1)))
        shape('grit',[(-.36,.08),(-.18,.1),(0,.1),(.18,.1),(.36,.08),(.39,0),(.36,-.1),(.18,-.12),(0,-.12),(-.18,-.12),(-.36,-.1),(-.39,0)],teeth=[(x,dz,.12,.095) for x in(-.27,-.135,0,.135,.27) for dz in(.045,-.06)])
        def line(name,pts,r=.045):
            g=empty('m_'+name,s.head); t=Tube('ln',r,dark if 0 else inner,g,n=len(pts)); t.update([hsurf(x,-.5+z,push=.01) for x,z in pts]); s.mouths[name]=g
        line('wavy',[(-.32+.64*i/12,.055*math.sin(i*1.57)) for i in range(13)]); line('small',[(-.15,.02),(0,-.03),(.15,.02)]); line('full',[(-.1,-.01),(0,.03),(.1,-.01)],.05); line('smile',[(-.34,.1),(-.18,-.05),(0,-.1),(.18,-.05),(.34,.1)])
        for g in s.mouths.values():
            for o in g.children: o['mouth']=1
    def pose(s,hip=(0,0,1.0),lean=0,twist=0,turn=0,sq=1.,head=(0,0,0),look=(0,0),lid=(0,0),brow=(0,0),browh=0,mouth='grin',cheek=1.,belly=1.,lh=(-1.0,-.3,.9),rh=(1.0,-.3,.9),lhr=(0,0,0),rhr=(0,0,0),lf=(-.3,-.05,.2),rf=(.3,-.05,.2),lfr=(0,0,0),rfr=(0,0,0),hair=0,k=0,eye=1.,elb=.25,pup=1.,knee=.25,blush=1.):
        s.body.location=hip; s.body.rotation_euler=(lean,twist,turn); s.body.scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq)
        s.belly.scale=(belly,belly*1.02,belly*.95); s.belly.location=(0,-.12-.18*(belly-1),.5-.2*(belly-1))
        for o in s.strs: o.hide_render=belly>1.55
        s.neck.rotation_euler=head; s.neck.scale=(math.sqrt(sq),math.sqrt(sq),1/sq)
        for i,sx in enumerate((-1,1)):
            s.eyes[i].scale=(eye,1,eye); s.pup[i].rotation_euler=(look[1]*-.55,0,look[0]*.6); s.pup[i].children[0].scale=(pup,1,pup)
            s.lid[i].rotation_euler=((1-lid[i])*-1.25+.55*0+ .15,0,0); s.lid[i].scale=(1,1,1) ; 
            l=lid[i]; s.lid[i].rotation_euler=(-1.15+l*2.1,0,0)
            for o in s.lid[i].children: o.hide_render=l<=.02
            b=brow[i]; z=.66+browh; s.brow[i].update([hsurf(sx*.14,z-.12*b,push=.05),hsurf(sx*.33,z+.06,push=.07),hsurf(sx*.54,z+.1*b-.02,push=.05)])
            s.cheek[i].scale=(cheek,)*3; s.cheek[i].location=hsurf(sx*(.56+.1*(cheek-1)),-.36,push=-.24)
            s.blush[i].location=hsurf(sx*.68,-.27,push=.0+max(0,cheek-1)*.42)
        for n,g in s.mouths.items():
            for o in g.children: o.hide_render=(n!=mouth)
        for t,a,rr,h,tw in s.tuft:
            w=.05*math.sin(k*1.9+a*3); up=1+hair*1.1; out=(1-hair*.65)
            x,y=math.cos(a)*rr,math.sin(a)*rr; t.update([(x*.8,y*.8,-.12),(x*(.8+.3*out),y*(.8+.3*out),.22*up),((x*1.5*out+tw*.3*out+w),y*1.45*out,h*up),((x*1.7*out+tw*.75*out+w*2),y*1.7*out-.1*out,h*up*(1.25+.15*hair))])
        M=Matrix.LocRotScale(Vector(hip),Euler((lean,twist,turn)),s.body.scale)
        for i,sx in enumerate((-1,1)):
            sh=M@Vector((sx*.5,0,1.02)); hd=Vector((lh,rh)[i]); mid=(sh+hd)/2; dd=(hd-sh); L=1.25; slack=math.sqrt(max(0,L*L-dd.length_squared))*.8+.05
            out=Vector((sx*.8,.25,-.55)).normalized(); mid+=out*slack*(elb/.25)
            s.arm[i].update([sh,mid,hd]); s.shd[i].location=sh; s.hand[i].location=hd; d=(hd-mid).normalized(); q=d.to_track_quat('Z','Y'); s.hand[i].rotation_euler=(q.to_matrix()@Euler((lhr,rhr)[i]).to_matrix()).to_euler()
            hp=M@Vector((sx*.27,-.02,-.08)); ft=Vector((lf,rf)[i])+Vector((0,0,.12)); km=(hp+ft)/2; dl=(ft-hp).length; km+=Vector((sx*.15,-1,.25)).normalized()*math.sqrt(max(0,1.0-dl*dl))*knee/.25*.8
            s.leg[i].update([hp,km,ft]); s.shortl[i].update([hp+Vector((0,0,.05)),hp.lerp(km,.6)]); s.shoe[i].location=Vector((lf,rf)[i]); s.shoe[i].rotation_euler=(lfr,rfr)[i]
