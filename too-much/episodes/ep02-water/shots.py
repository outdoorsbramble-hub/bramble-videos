from critters import *
SH={'s1':(0,1.92),'s2':(1.92,4.17),'s3':(4.17,6.58),'s4':(6.58,8.67),'s5':(8.67,10.75),'s6':(10.75,13.17),'s7':(13.17,17.08),'s8':(17.08,20.83),'s9':(20.83,23.75),'s10':(23.75,27.17),'s11':(27.17,28.92),'s12':(28.92,32.0)}
def balloon():
    "Benny as a giant water balloon sitting in the park; returns pose(t,k)"
    b=Benny(); bl=Blob(b.torso.data.materials[0],b.root); j=Jets(b.head); pd=ball('pud',(3.2,2.3,.1),W(),None,(0,-.7,.02),seg=48,lmp=.05); IT={m.name:m for m in make_items()}; dk=inst(IT['duck'],(1.7,-2.7,.42),(0,0,.4),.62); sp=Drops(26,3); show(b.torso,False)
    st=[Tube('str',.045,clay('white','#f7f3ea',var=.03),b.root,n=3) for _ in(0,1)]
    def pose(t,k,mouth,power=1.,sc=1.,look=(0,0),**o):
        w=math.sin(t*9); sw=math.sin(t*5.2); g=1+.035*w
        c=(.1*sw,0,1.42*g); bl.update(c,(2.02/g*sc,1.8/g*sc,1.5*g),t,.035,.02); hip=(.16*sw,-.05,1.72+.12*w)
        for i,q in enumerate((-1,1)): st[i].update([(hip[0]+q*.2,-.8,2.95+.12*w),(hip[0]+q*.3,-1.3,2.62+.1*w),(hip[0]+q*.34,-1.62+.05*w,2.2+.08*w)])
        a=dict(hip=hip,lh=(-2.35,-.55,2.75+.4*math.sin(t*11)),rh=(2.35,-.55,2.75-.4*math.sin(t*11)),lf=(-1.15,-1.95,.5+.05*w),rf=(1.15,-1.95,.5-.05*w),lfr=(-1.0,0,-.35),rfr=(-1.0,0,.35),knee=.0,cheek=1.6+.08*w,mouth=mouth,brow=(-1,-1),browh=.12,eye=1.16,pup=.6,look=look,hair=.35,k=k,head=(0,.1*sw,0),sq=1.,elb=.05); a.update(o); b.pose(**a)
        j.update(t,power); dk.location=(1.75+.12*math.sin(t*4),-2.75,.42+.06*math.sin(t*9)); dk.rotation_euler=(.1*w,.12*sw,.4); sp.fountain(t,(0,-.4,.1),3.4,3.2,9,.72,1.2)
    return b,pose
def s1():
    park(); b,pose=balloon(); cam=camera(44,5)
    def f(t,k):
        pose(t,k,'scream',.95+.2*math.sin(t*8),look=(.5*math.sin(t*6),.1)); z=ease(t/1.9); camset(cam,(.7-.5*z,-14.9+1.7*z,2.7),(0,0,4.0-.05*z),(0,-1,3.4))
    return f
def s2():
    park(); b,pose=balloon(); cam=camera(50,3.2)
    def f(t,k):
        T=t-SH['s2'][0]; q=T>1.15   # "but weirdly close": ears run dry, one last dribble, side-eye
        p=kf(T,(0,.75),(.5,1.),(.95,.9),(1.2,.12),(1.45,.12),(1.6,1.25),(2.2,1.3))
        pose(t,k,pick(T,(0,'full'),(1.12,'small'),(1.55,'scream')),p,look=kf(T,(0,(0,.1)),(1.05,(0,.1)),(1.2,(1,-.1)),(1.5,(1,-.1)),(1.62,(0,0))),cheek=1.75 if T<1.12 else (1.25 if T<1.55 else 1.5),brow=(-1,-1) if T<1.1 or T>1.55 else (.6,-1),lid=(0,0) if not 1.0<T<1.1 else (1,1),eye=1.12 if T<1.55 else 1.28)
        z=ease(T/2.2); camset(cam,(-.7+.6*z,-8.9+.5*z,3.7),(0,0,3.35),(0,-1,3.7))
    return f
def cups(n,which=0): m=cup_meshes()[which]; return [inst(m,(0,0,-9),(0,0,0),1.) for _ in range(n)]
def table(x=2.35,y=1.0):
    M=clay; rbox('tt',(2.4,1.5,.16),M('white','#f7f3ea'),None,(x,y,1.75),bev=.06); rbox('tc',(2.42,.08,.9),M('tcl','#2f6fdb'),None,(x,y-.74,1.3),bev=.03)
    for q in(-1,1): rbox('tl',(.14,.14,1.7),M('metal','#e8e6df'),None,(x+q*1.05,y+.5,.85),bev=.04,sub=1)
    for i,(a,c) in enumerate(((-.8,-.35),(-.1,-.4),(.6,-.3),(-.5,.2),(.2,.25))): inst(cup_meshes()[0],(x+a,y+c,2.25),(0,0,i),1.)
def s3():
    track(); table(); b=Benny(); cam=camera(48,3); cf,ce=cups(1)[0],cups(1,1)[0]; sw=Drops(9,5,(.05,.08),W2()); sk=[ball('sk',.07+.03*(i%3),gloss('spk','#ffd84a',.4,1.2),None,seg=28,lmp=0) for i in range(12)]; sun=clay('x','#ffffff')
    def f(t,k):
        T=t-SH['s3'][0]; up=.72; dr=1.35; aah=T>dr+.12; p=math.sin(T*16)*(T<.5)
        rh=kf(T,(0,(1.05,-.95,1.75)),(.35,(1.05,-1.0,1.85)),(up,(.42,-1.62,2.12)),(dr,(.42,-1.62,2.2)),(dr+.25,(1.15,-.95,2.1)),(1.75,(1.15,-.95,2.1)),(1.95,(1.6,-.8,2.7))); til=kf(T,(0,0.),(.35,0.),(up,.5),(dr,1.25),(dr+.25,.1))
        b.pose(hip=(0,0,1.0),rh=rh,lh=kf(T,(0,(-.95,-.6,1.2)),(dr,(-.95,-.6,1.2)),(dr+.3,(-1.35,-.5,2.9))),mouth=pick(T,(0,'scream'),(.5,'o'),(dr+.1,'grin')),look=kf(T,(0,(.55,-.2)),(.5,(.1,-.5)),(1.3,(0,-.4)),(dr+.2,(0,.1))),lid=(.35,.35) if T<.5 else ((1,1) if .95<T<dr+.1 else (0,0)),brow=(-.8,-.8) if T<.5 else (0,0),browh=.12*aah,head=(kf(T,(0,.12),(.5,0.),(dr,-.22),(dr+.25,.0)),.07*math.sin(T*7)*aah,0),sq=kf(T,(0,.94),(.5,.96),(dr,1.),(dr+.2,1.1),(dr+.45,.98),(2.4,1.))+.025*p,cheek=1.12 if up<T<dr+.1 else 1.,hair=kf(T,(0,0.),(dr,0.),(dr+.18,.75),(2.0,.25)),k=k,belly=kf(T,(0,1.),(dr,1.08)))
        cp=Vector(rh)+Vector((-.22,-.12,.33)); 
        for o,v in((cf,T<1.1),(ce,T>=1.1)): o.hide_render=not v; o.location=cp; o.rotation_euler=(-til*.2,-til*.35,0) if T<.4 else (til*.95,-.12,0); o.rotation_euler=(til*-1.0 if 0 else til*.0,0,0)
        # tilt the cup towards his mouth (front of face is -y, so it tips backwards, +x rotation)
        for o in(cf,ce): o.rotation_euler=(-til,0,.0) if aah else (-til,0,0)
        for i,(o,u,a,h,v) in enumerate(sw.d): q=(T*1.3+u)%1; o.location=((-1,1)[i%2]*(1.0+.5*q),-.55,3.7+.35*q-1.5*q*q); o.hide_render=T>.75
        for i,o in enumerate(sk): q=(T-dr-.12); a=i*.524; R=1.35+1.6*ease(q/.6); o.location=(math.cos(a)*R,.1,3.0+math.sin(a)*R); o.hide_render=not 0<q<.62; o.scale=(max(.01,1-q/.65)*2.4,)*3
        z=ease(T/2.4); camset(cam,(-.7+.6*z,-10.6+1.2*z,2.9),(.12,0,2.85),(0,-1,2.9))
    return f
def s4():
    track(); table(); b=Benny(); cam=camera(46,3.4); full=cups(2); emp=cups(2,1); fly=cups(16,1); sp=Drops(16,4,(.04,.09)); r=random.Random(5); V=[(r.uniform(1.2,2.6),r.uniform(1.5,3.2),r.uniform(5,7.5),r.uniform(-9,9),r.uniform(-9,9)) for _ in fly]; R=2.6
    def f(t,k):
        T=t-SH['s4'][0]; g=1.05+1.15*ease(T/2.0); hd=[];n=0; hits=0
        for i,sx in enumerate((-1,1)):
            ph=T*R+(.5 if i else 0)+.2; u=ph%1; lo=(sx*(1.25+.2*(g-1)),-1.0,1.7); mo=(sx*.4,-1.68-.1*(g-1),2.15); h=kf(u,(0,lo),(.3,mo),(.62,mo),(.8,(sx*1.5,-.8,2.6)),(1,lo)); til=kf(u,(0,0.),(.3,.5),(.6,1.4),(1,0.)); hd.append(h)
            for o,v in((full[i],u<.45),(emp[i],.45<=u<.66)): o.location=Vector(h)+Vector((-sx*.2,-.12,.32)); o.rotation_euler=(-til,0,0); o.hide_render=not v
            for c in range(8):
                o=fly[i*8+c]; q=(ph-(c+.66))/R; vx,vy,vz,w1,w2=V[i*8+c]; z=2.5+vz*q-7*q*q; x,y=sx*.8+sx*vx*min(q,1.2),-.9+vy*min(q,1.2)
                if z<.35: z=.35; 
                o.location=(x,y,z); o.rotation_euler=(w1*min(q,1),w2*min(q,1),0); o.hide_render=q<0
        w=math.sin(T*R*4*math.pi)
        b.pose(hip=(0,.1,1.02),belly=g+.04*w,lh=hd[0],rh=hd[1],mouth='o' if T<1.65 else 'full',cheek=1.15+.22*w+.25*(T/2),look=(0,.1) if T>1.6 else (.4*w,-.3),lid=(0,0) if T>.35 else (.2,.2),eye=1.05+.2*ease((T-.6)/.8),pup=1-.4*ease((T-.6)/.8),brow=(.4,.4) if T<.9 else (-1,-1),browh=.05+.1*ease(T/1.6),lean=-.06*(g-1),head=(-.1+.05*w,0,0),sq=1+.03*w,lf=(-.45,0,.2),rf=(.45,0,.2),k=k,hair=.15+.35*ease((T-1)/.7))
        sp.fountain(t,(0,-1.45,2.5),1.8,2.4,9,.5,2.2); z=ease(T/2.05); camset(cam,(.5-.7*z,-11.4+1.3*z,2.5),(0,0,2.75),(0,-1,2.6))
    return f
class Flood:
    "waterfall into the body cavern"
    def __init__(s): s.sea=Sea(); s.w=[Tube('wf',.34,(W,W2,W)[i](),None,n=6,radii=[1,1.05,1,1.1,1.1,1.4]) for i in range(3)]; s.d=Drops(34,8,(.07,.17)); s.f=[ball('fo',.3+.1*(i%3),W2(),None,seg=18) for i in range(10)]
    def update(s,t,z,p=1.,cx=0,cy=1.7):
        s.sea.update(z,t,.1+.08*p,cx,cy)
        for i,o in enumerate(s.w): o.update([(cx+(i-1)*.36*p+.07*math.sin(t*14+j*1.7+i*2),cy-(.25 if i==1 else 0)+.05*math.cos(t*11+j+i),12-(12-z+.2)*j/5) for j in range(6)]); o.o.hide_render=p<.1
        s.d.fountain(t,(cx,cy-.2,z),2.6,4.6,9,.95,1.5,on=p>.1)
        for i,o in enumerate(s.f): a=i*.628+t*.7; q=.75+.2*math.sin(t*12+i*2); o.location=(cx+math.cos(a)*q*1.1,cy-.1+math.sin(a)*q*.8,z+.08+.1*math.sin(t*15+i)); o.hide_render=p<.1
def s5():
    inside(); fl=Flood(); A,B=Kidney(-1),Kidney(1); cam=camera(44,4.5)
    def f(t,k):
        T=t-SH['s5'][0]; lv=.75+.55*ease(T/2.1); fl.update(t,lv); e=1+.12*(T>1)
        A.bail(T,(-1.62,-.3,2.4),lv,.72,0,look=(.3*math.sin(t*6),-.4),mouth='open',mo=(.9,.6+.5*abs(math.sin(t*9))),brow=.8,eye=e,pup=.85); B.bail(T,(1.62,-.3,2.35),lv,.72,.5,look=(-.6,-.1),mouth='wavy' if T<1.1 else 'open',mo=(1,1),brow=-1,browh=.08,eye=e*1.05,pup=.7)
        z=ease(T/2.1); camset(cam,(.6-.9*z,-14.4+1.2*z,4.6),(0,0,3.45),(0,-1,3))
    return f
def s6():
    inside(); fl=Flood(); A=Kidney(-1); cam=camera(46,3.6); n1=num('1 LITRE','#ffd23c',.98); n2=num('AN HOUR','#fff6e0',.7); bd=rbox('board',(4.0,.25,2.25),clay('board','#27337a'),None,(0,-.9,6.3),bev=.2)
    def f(t,k):
        T=t-SH['s6'][0]; lv=kf(T,(0,1.35),(1.4,1.9),(2.4,3.05)); fl.update(t,lv,1.2,2.0,2.2); pant=math.sin(T*15); sp=T>1.75
        L=(-.1,-.3,2.95+(.35 if sp else 0)*ease((T-1.75)/.3)); bk=(L[0]+.1,L[1]-1.55,1.9+.1*pant+ (lv-1.9)*ease((T-1.2)/.8)*1.0)
        A.pose(loc=L,rot=(0,.06*math.sin(T*5),0),sq=1+.03*pant,bucket=None if sp else bk,hands=[(L[0]-1.55,-.9,4.35+.25*math.sin(T*22)),(L[0]+1.6,-.9,4.35-.25*math.sin(T*22))] if sp else [(bk[0]-.45,bk[1]-.12,bk[2]+.1),(bk[0]+.45,bk[1]-.12,bk[2]+.1)],look=kf(T,(0,(0,0)),(.7,(0,0)),(.9,(.9,.5)),(1.5,(.9,.5)),(1.75,(0,-.8)),(2.05,(0,0))),mouth='open',mo=(1.1,1.3) if sp else (.75,.45+.35*pant),brow=-1,browh=.1,eye=1.+.25*sp,pup=.55 if sp else .9,lid=0 if T>.5 else .4)
        for o,d,x,z,S in((n1,.35,0,6.72,1.),(n2,.8,0,5.82,1.)): s=back((T-d)/.28); o.scale=(max(.001,s)*S,)*3; o.hide_render=T<d; o.location=(x,-1.2,z); o.rotation_euler=(math.pi/2,.025*math.sin(k*.9+z),0)
        s=back((T-.15)/.3); bd.scale=(max(.001,s),)*3; bd.hide_render=T<.15; bd.rotation_euler=(0,.025*math.sin(k*.9),0)
        q=ease(T/2.4); camset(cam,(.5-.6*q,-12.3+1.0*q,4.3),(0,0,4.1),(0,-1.2,3.4))
    return f
def s7():
    # a crowd of cells filling up like balloons
    rbox('bk',(20,.6,24),clay('cbk','#5a3f9e',scale=.6,bump=.8),None,(0,5,4),lmp=.25); r=random.Random(3); cs=[]; col=['#ff8f7a','#ffb84d','#ff7fb0','#7fd6a8','#f7dc6a']
    P=[(0,-1.2,3.35,1.06,1),(-1.75,-.2,4.75,.86,1),(1.8,-.3,4.6,.88,1),(-1.85,-.4,2.1,.88,1),(1.75,-.5,1.95,.84,1),(.05,.6,5.9,.8,0),(-.1,.5,.75,.85,0),(-3.1,1,3.4,.85,0),(3.1,1,3.3,.85,0),(-1.6,1.8,6.9,.8,0),(1.7,1.8,6.8,.8,0),(3,2,5.8,.8,0),(-3,2,5.9,.8,0),(-2.9,1.6,.8,.8,0),(2.9,1.5,.7,.8,0),(0,2.6,7.8,.8,0),(-1.5,1.4,-.5,.8,0),(1.5,1.3,-.6,.8,0)]
    for i,(x,y,z,R,fa) in enumerate(P):
        c=col[(i*2+(i>4))%5]; m=clay('ce'+c,c,rough=.22,bump=.3); g=empty('cell',None,(x,y,z)); ball('cm',1.,m,g,seg=48,lmp=.02); ball('nu',(.34,.12,.3),clay('nu'+c,{'#ff8f7a':'#c94a45','#ffb84d':'#d9812a','#ff7fb0':'#c93f78','#7fd6a8':'#3a9a6d','#f7dc6a':'#d1a52a'}[c]),g,hsurf(.1,.1,(1,1,1),-.03 if not fa else -.6),seg=24)
        kn=empty('kn',g,(0,0,-1.02)); ball('k1',(.16,.16,.12),m,kn,seg=16); ball('k2',(.24,.24,.06),m,kn,(0,0,-.13),seg=16); cs.append((g,Face(g,(0,-.86,-.05),.62,m) if fa else None,R,kn))
    dr=[(ball('d',r.uniform(.09,.17),W(),None,seg=14,lmp=0),r.random(),r.choice(range(9)),r.uniform(0,6.28),r.uniform(3,5)) for _ in range(46)]
    world('#8a78e0',.55); area((-4,-7,9),(0,0,3.4),3,1300,(1,.9,.82)); area((5,-6,2),(0,0,3),4,520,(.75,.7,1)); area((0,3,9),(0,0,4),3,380,(1,.8,.9)); cam=camera(46,3.6)
    def f(t,k):
        T=t-SH['s7'][0]; u=ease(T/3.6)
        for i,(g,fc,R,kn) in enumerate(cs):
            x,y,z,_,_=P[i]; puff=.05*max(0,math.sin(T*9+i*1.7))*(T>1.2); G=R*(1+(.58 if i else .82)*kf(T,(0,0.),(.7,.08),(1.5,.4),(2.3,.7),(3.6,1.))+puff); ex=1+.16*u; w=math.sin(T*8+i)
            g.location=(x*ex+.03*w,y-(.3*u if i==0 else 0),3.35+(z-3.35)*ex+.05*w); g.scale=(G*(1+.03*w),G*.96,G*(1-.03*w)); g.rotation_euler=(0,.07*w,0); kn.scale=(ease((T-2.0)/.5)+.001,)*3
            if fc:
                st=0 if T<1.0+.12*i else (1 if T<2.3 else 2); wh=[(.7,.5),(-.6,-.8),(0,0)][st]
                fc.pose(look=(math.copysign(.6,-x)*(st!=2) if i else .6*math.sin(T*5),.1*w),mouth=('smile','sad','full')[st] if i else pick(T,(0,'smile'),(1.0,'wavy'),(1.9,'full'),(3.1,'open')),mo=(1.1,1.2),brow=(.0,-.8,-1)[st],browh=.05*st,eye=1+.1*st,pup=1-.2*st,lid=0 if st or int(T*6+i)%5 else .9)
        for o,q,ci,a,R0 in dr:
            v=(T*1.05+q)%1; c=cs[ci][0]; C0=Vector(c.location); s=c.scale[0]; d=Vector((math.cos(a),-.12,math.sin(a))).normalized(); o.location=C0+d*(s*.93+(1-v)**1.3*R0); o.scale=(1,1,1) if v<.9 else ((1-v)*10+.01,)*3
        z=ease(T/3.9); camset(cam,(-.6+.9*z,-12.6+.9*z,3.6),(0,0,3.6),(0,-2,3.5))
    return f
def s8():
    # brain in its bone box: the skull with a window in the forehead
    bone=clay('bone','#f3e6c8',bump=.6); dkh=clay('dkh','#3a1f38',var=.05); rbox('bk',(20,.6,24),clay('sbk','#1f8f9e',scale=.6,bump=.8),None,(0,6,4),lmp=.25)
    sk=empty('skull',None,(0,0,4.35)); a,bb,e=2.25,1.78,.72
    def se(th,A,B): c,s=math.cos(th),math.sin(th); return math.copysign(abs(c)**e,c)*A,math.copysign(abs(s)**e,s)*B
    N=33; ring=Tube('ring',.42,bone,sk,n=N); ring.update([(se(2*math.pi*i/(N-1)-math.pi/2,a+.22,bb+.22)[0],-.1,se(2*math.pi*i/(N-1)-math.pi/2,a+.22,bb+.22)[1]) for i in range(N)])
    ball('cran',(a+.72,1.5,bb+.8),bone,sk,(0,1.15,.05),seg=56,lmp=.02); ball('hole',(a+.1,.4,bb+.1),dkh,sk,(0,-.12,0),seg=48,shape=lambda p:Vector((math.copysign(abs(p.x)**.8,p.x),p.y,math.copysign(abs(p.z)**.8,p.z))))
    ball('fc',(1.75,1.2,1.25),bone,sk,(0,.55,-2.75),seg=48,lmp=.03)
    for sx in(-1,1): ball('soc',(.52,.25,.5),dkh,sk,(sx*.78,-.42,-2.62),seg=28); ball('chb',(.5,.4,.32),bone,sk,(sx*1.3,-.25,-3.2),seg=24)
    ball('nos',(.17,.15,.26),dkh,sk,(0,-.62,-3.12),seg=16); jaw=empty('jaw',sk,(0,-.2,-3.95)); rbox('jw',(2.3,1.2,.75),bone,jaw,(0,.3,-.35),bev=.3,seg=6)
    for i in range(6): rbox('tu',(.33,.3,.36),clay('white','#f7f3ea'),sk,(-.88+.352*i,-.32,-3.78),bev=.09); rbox('tl',(.33,.3,.34),clay('white','#f7f3ea'),jaw,(-.88+.352*i,-.18,-.06),bev=.09)
    def groove(p):
        q=noise.noise_vector(p*1.4); n=noise.noise(p*2.5+q*1.1+Vector((3,1,7))); g=math.exp(-(n/.07)**2)*.085; f=.13*math.exp(-(p.x/.09)**2)*(1 if p.z>-.1 or p.y>0 else .0); return p*(1-g-f)
    br=ball('brain',1,clay('brain','#ee6a90',rough=.38,bump=.35),sk,seg=150,lmp=0,shape=groove); n=len(br.data.vertices); q=np.zeros(n*3,np.float32); br.data.vertices.foreach_get('co',q); V=q.reshape(-1,3).copy()
    fc=Face(sk,(0,-1.0,-.12),.72,clay('brain','#ee6a90')); arms=[Tube('ba',.11,clay('brain','#ee6a90'),sk,n=3) for _ in(0,1)]; hands=[ball('bh',.21,clay('glove','#f7f3ea'),sk,seg=20) for _ in(0,1)]; dr=Drops(22,4,(.07,.13))
    world('#7fd6dc',.5); area((-4,-7,9),(0,0,4),3,900,(1,.9,.78)); area((5,-6,3),(0,0,3),4,340,(.8,.85,1)); area((0,4,10),(0,0,4),3,300,(1,.9,.8)); cam=camera(46,4)
    def f(t,k):
        T=t-SH['s8'][0]; j=random.Random(k).uniform(-1,1); g=kf(T,(0,.8),(1.2,.84),(1.75,.95),(2.2,1.12),(2.8,1.3),(3.75,1.42)); w=math.sin(T*11); hit=T>1.9; sh=.035*j*hit*ease((T-1.9)/1.2); fr=1-ease((T-1.15)/.35); bx=.42*math.sin(T*5.2)*fr; bz=(.5*abs(math.sin(T*7.8))-.2)*fr
        v=V*np.array([1.95*g*(1+.012*w),1.0+.12*g,1.5*g*(1-.012*w)],np.float32); A,B=a-.02,bb-.02; m=(np.abs(v[:,0]/A)**(2/e)+np.abs(v[:,2]/B)**(2/e))**(e/2); s=np.where(m>1,1/np.maximum(m,1e-6),1); v[:,0]*=s; v[:,2]*=s; v[:,1]-=np.where((m>1)&(v[:,1]<0),np.minimum(.22,(m-1)*.5),0); v[:,0]+=bx; v[:,2]+=bz; br.data.vertices.foreach_set('co',v.astype(np.float32).ravel()); br.data.update()
        fy=-(1.0+.12*g)*.93-.02; fc.r.location=(bx,fy-.02,-.12+bz); fc.r.rotation_euler=(0,.3*bx,0); q=ease((T-1.9)/1.4); fc.r.scale=(1.02*(1+.15*q),.8,1.02*(1-.1*q)*(1-.25*(T<1.7)))
        fc.pose(look=kf(T,(0,(.4,.2)),(.6,(-.4,.2)),(1.15,(0,0)),(1.45,(1,.4)),(1.8,(-1,.4)),(2.1,(0,.8)),(2.7,(.0,0))) if T<2.7 else (.35*w,0),mouth=pick(T,(0,'smile'),(1.25,'sad'),(1.95,'wavy'),(2.55,'open')),mo=(1.25,1+.15*w),brow=.1 if T<1.2 else -1,browh=.08*(T>1.2),eye=1+.2*(T>1.9)+.1*q,pup=1-.35*(T>1.9),lid=.95 if .3<T<.42 else 0)
        for i,sx in enumerate((-1,1)):
            hd=kf(T,(0,(sx*.55,-1.35,-.95)),(1.3,(sx*.55,-1.35,-.95)),(1.75,(sx*1.95,-1.0,.62)),(4,(sx*2.02,-1.02,.75))); shd=(sx*1.15*min(1.1,g),-.9,-.35); shd=(shd[0]+bx,shd[1],shd[2]+bz); hd=(hd[0]+bx+sx*.95*fr,hd[1],hd[2]+.03*j*hit+bz+fr*(.45+.4*math.sin(T*15.6+i*3.1))); arms[i].update([shd,((shd[0]+hd[0])/2+sx*.1,-1.35,(shd[2]+hd[2])/2-.12),hd]); hands[i].location=hd
        sk.location=(sh*1.6,0,4.35+sh); sk.rotation_euler=(0,.05*math.sin(T*3)*(T<1.8)+sh,0); jaw.location=(0,-.2,-3.95-.0-.24*ease((T-2.4)/.3)*(1+.3*w)-(.1*abs(math.sin(T*9))*(T<1.15)))
        for i,(o,u,a_,h,v_) in enumerate(dr.d): p=(T*.95+u)%1; sx=(-1,1)[i%2]; o.location=(sx*(3.6-1.5*p),-.8-.35*math.sin(p*3.1),5.2+1.2*math.sin(a_)*(1-p*.6)-.3*p); o.hide_render=T<.9 or p>.95 or (sx*(3.6-1.5*p))*sx<2.2
        z=ease(T/3.7); camset(cam,(1.5-1.7*z,-14.0+2.4*z,3.9+.3*z),(0,0,3.2+.2*z),(0,-1.2,4))
    return f
def s9():
    track(); b=Benny(); cam=camera(48,2.8); IT={m.name:m for m in make_items()}; orb=[inst(IT['duck'],(0,0,0),(0,0,0),.42),inst(cup_meshes()[0],(0,0,0),(0,0,0),.6),inst(IT['duck'],(0,0,0),(0,0,0),.42),inst(cup_meshes()[0],(0,0,0),(0,0,0),.6)]; hatc=inst(cup_meshes()[1],(0,0,0),(0,0,0),1.35); hatc.parent=b.head; red=area((-2.5,-6,5),(0,0,3),2.5,0,(1,.08,.05)); red2=area((3,-6,3),(0,0,3),2.5,0,(1,.08,.05)); dr=[ball('dd',.06+.02*(i%3),W(),b.head,seg=12,lmp=0) for i in range(8)]
    def f(t,k):
        T=t-SH['s9'][0]; w=math.sin(T*4.2); dz=T>1.85; j=random.Random(k).uniform(-1,1); th=max(0,math.sin(T*13))*(T<.95)
        b.pose(hip=(.22*w*(not dz),0,1.0),twist=.12*w*(not dz),belly=1.9,cheek=1.15 if not dz else .96,mouth=pick(T,(0,'grit'),(.95,'wavy'),(1.85,'scream')),brow=(-1,-.2) if .95<T<1.85 else ((.5,.5) if T<.95 else (-1,-1)),browh=.05+.1*dz,lid=(1,1) if T<.95 else ((.45,.15) if not dz else (0,0)),eye=1+.3*dz,pup=1. if not dz else .5,head=(.08*(T<.95),.16*w*(not dz)+.04*j*dz,.0),lh=(-.98,-.75,3.05) if T<.95 else ((-1.35,-.5,1.7+.3*w) if not dz else (-1.4,-.7,3.0+.12*j)),rh=(.98,-.75,3.05) if T<.95 else ((1.35,-.5,1.7-.3*w) if not dz else (1.4,-.7,3.0-.12*j)),sq=1-.035*th+.03*dz,k=k,hair=.05+.8*ease((T-1.85)/.2),elb=.25,lf=(-.5,0,.2),rf=(.5,0,.2))
        if .95<T<1.85:
            for i,q in enumerate((1,-1)): b.pup[i].rotation_euler=(.35*math.sin(T*7+i*2),0,.42*math.cos(T*7+i*2.4))
        hatc.location=(.12,-.1,kf(T,(.9,3.2),(1.12,1.32),(9,1.32))); hatc.rotation_euler=(math.pi+.12,.18,0); hatc.hide_render=T<.92 or dz
        for i,o in enumerate(dr): q=(T*1.4+i*.125)%1; a=-math.pi/2+(i-3.5)*.42; o.location=(1.12*math.cos(a),1.12*math.sin(a),.95-1.1*q); o.hide_render=not 1.15<T<1.85
        for i,o in enumerate(orb): a=T*4.2+i*math.pi/2; o.location=(1.75*math.cos(a)+.2*w,1.35*math.sin(a),4.35+.16*math.sin(a*2)); o.rotation_euler=(.2*w,.25*math.sin(a),a*.6); o.hide_render=not .5<T<1.85
        red.data.energy=red2.data.energy=0; (red if int((T-1.85)*5)%2==0 else red2).data.energy=2600*dz
        z=ease((T-1.85)/.25); y=ease(T/1.8); camset(cam,(.3*w,-10.2+.8*y+2.2*z+.05*j*dz,3.0),(0,0,3.1),(0,-1,3)); cam.rotation_euler.rotate_axis('Z',.13*w*(1-z)*min(1,T*1.4))
    return f
def s10():
    park(); M=clay; b=Benny(); jt=Jets(b.head); cam=camera(46,3); rbox('pt',(9,1.5,.2),M('tabl','#c98a4b'),None,(0,-1.75,1.55),bev=.08)
    for y in(-2.2,-1.75,-1.3): rbox('pg',(9,.03,.03),M('tabl2','#9c6431'),None,(0,y+.2,1.655),bev=.01,sub=1)
    for x in(-2.1,2.1): rbox('lg',(.24,.9,1.5),M('tabl','#c98a4b'),None,(x,-1.6,.75))
    cf,ce=cups(1)[0],cups(1,1)[0]; row=cups(5); sp=Drops(20,6); IT={m.name:m for m in make_items()}; dk=inst(IT['duck'],(-1.75,-1.75,2.0),(0,0,.5),.72)
    def f(t,k):
        T=t-SH['s10'][0]; sip=(1.35,2.0); stop=2.35; dr=sip[0]<T<sip[1]+.1; no=T>stop
        rh=kf(T,(0,(1.0,-1.3,1.95)),(1.0,(1.0,-1.35,1.95)),(sip[0],(.42,-1.62,2.12)),(sip[1],(.42,-1.62,2.2)),(sip[1]+.2,(1.0,-1.3,1.98)),(stop,(1.0,-1.2,2.1)),(stop+.18,(1.0,-1.95,2.6)),(3.4,(1.0,-1.95,2.6))); til=kf(T,(0,0.),(1.0,0.),(sip[0],.5),(sip[1],1.2),(sip[1]+.2,0.))
        b.pose(hip=(0,.25,1.0),lh=kf(T,(0,(-1.3,-.6,2.9)),(.35,(-1.3,-.6,2.9)),(.55,(-.75,-1.2,3.42)),(.82,(-1.35,-.9,3.1)),(1.0,(-1.0,-1.35,1.85))),belly=kf(T,(0,1.6),(.2,1.65),(.55,.92),(.7,1.08),(.85,1.)),rh=rh,mouth=pick(T,(0,'full'),(.17,'o'),(.6,'grin'),(1.15,'o'),(sip[1]+.08,'smile'),(stop+.02,'small'),(2.85,'grin')),lid=(1,1) if 1.45<T<2.05 or .5<T<.72 else ((.0,.0) if not no or T>2.85 else (.35,.35)),look=kf(T,(0,(0,.05)),(.8,(0,0)),(1.1,(.4,-.6)),(2.1,(0,0)),(stop-.1,(1,-.4)),(2.8,(1,-.4)),(2.95,(0,0))),brow=(.0,.0) if not no else (.7,.7),browh=.08,head=(kf(T,(0,0.),(1.2,0.),(sip[1],-.18),(2.2,0.)),.06*math.sin(T*8)*(T<.8),.2*ease((T-stop+.15)/.2)*(T<2.85)),sq=1+.02*math.sin(T*9)+kf(T,(0,0.),(.18,-.08),(.4,.12),(.6,-.05),(.8,0.)),cheek=1.1 if dr else kf(T,(0,1.7),(.2,1.75),(.5,1.)),k=k,hair=.05)
        jt.update(t,kf(T,(0,.9),(.2,1.3),(.5,.7),(.65,0.)))
        cp=Vector(rh)+Vector((-.22,-.12,.33))
        if T<1.0: cp=Vector((.78,-1.5,2.05))
        if T>sip[1]+.2: cp=Vector((-.1,-1.75,2.05))
        for o,v in((cf,T<1.7),(ce,T>=1.7)): o.hide_render=not v; o.location=cp; o.rotation_euler=(-til,0,0)
        push=ease((T-stop-.08)/.35)
        for i,o in enumerate(row):
            x=kf(T,(0,5.2),(2.05,5.2),(stop+.08,1.72))+i*.85; x+=push*(1.9+.6*i); o.location=(x,-1.75,2.06); o.rotation_euler=(0,kf(T,(stop+.05,0.),(stop+.2,.45 if i==0 else .2),(stop+.6,0.)),0)
        sp.burst(T-stop-.1,(2.0,-1.75,2.4),2.2,3.6); dk.rotation_euler=(0,.12*math.sin(T*6),.5+.4*math.sin(T*2)); z=ease(T/3.4); camset(cam,(-.5+.6*z,-10.6+.9*z,3.3),(.12+.35*ease((T-2.1)/.4),0,2.95),(0,-1,3))
    return f
def s11():
    inside(); sea=Sea(); A,B=Kidney(-1),Kidney(1); cam=camera(46,4.2); M=clay; IT={m.name:m for m in make_items()}; dk=inst(IT['duck'],(0,-2.9,1.4),(0,0,.3),.6)
    rg=[inst(IB().torus(1.12,.36,c1).torus(1.13,.365,c1).done('ring%d'%i),(0,0,0),(0,0,0),1.) for i,c1 in enumerate(('#ffd23c','#3fd0c0'))]; dots=[]
    for i,o in enumerate(rg):
        for q in range(8): a=q*.785; d=ball('st',(.2,.3,.385),M('white','#f7f3ea'),o,(1.12*math.cos(a),1.12*math.sin(a),0),seg=18); d.rotation_euler=(0,0,a+math.pi/2)
    cp=cups(2); st=[Tube('str',.03,M('red','#d8352e'),None,n=2) for _ in(0,1)]
    def f(t,k):
        T=t-SH['s11'][0]; sea.update(1.1,t*.35,.07,0,0)
        for i,(K,sx) in enumerate(((A,-1),(B,1))):
            w=math.sin(T*3+i*1.9); x=sx*1.62+.08*w; L=(x,-.2,2.35+.09*w); r_=.12*w+sx*-.08; hd=Vector((x+sx*.2-sx*1.3,-1.35,2.35+.5*ease((T-.35)/.35)*(1 if i==0 else .6)+.08*w)); oh=Vector((x+sx*1.15,-.5,3.7)) if i else Vector((x+sx*1.2,-.95,2.0))
            K.pose(loc=L,rot=(-.28,r_,0),hat=0,shades=not(i==1 and .75<T<1.35),hands=[oh,hd] if sx<0 else [hd,oh],mouth='smile' if not(i==0 and T>.8) else 'open',mo=(.9,.7),look=(-.9,0),brow=.1,browh=.25*(i==1 and T>.75),lid=.35)
            rg[i].location=(x,-.1,1.42+.09*w); rg[i].rotation_euler=(.12,r_,.4*i+T*.15); cp[i].location=hd+Vector((0,-.1,.28)); cp[i].scale=(.85,)*3; cp[i].rotation_euler=(0,-.1*sx,0); st[i].update([hd+Vector((0,-.1,.4)),hd+Vector((sx*.2,-.12,1.0))])
        if .75<T<1.35: B.gl.location=(.02,-1.0,.98); show(B.gl,True)
        else: B.gl.location=(.02,-1.12,.5)
        dk.location=(.15+.3*T,-2.9,1.42+.05*math.sin(T*5)); z=ease(T/1.75); camset(cam,(-.5+.6*z,-13.6+.8*z,4.6),(0,0,3.15),(0,-1,2.8))
    return f
def s12():
    signs,doors=loos(); b=Benny(); j=Jets(b.head); cam=camera(46,4.6); IT={m.name:m for m in make_items()}; M=clay; X=2.4
    pn=rbox('dkp',(1.85,.06,5.1),M('dkp','#26324f'),None,(X,2.08,2.85),bev=.02); wc=[ball('wc',(.62,.5,.55),M('white','#f7f3ea'),None,(X,1.72,1.15),seg=32),rbox('wcb',(.6,.5,.9),M('white','#f7f3ea'),None,(X,1.8,.5),bev=.15),ball('wcr',(.7,.55,.13),M('white','#f7f3ea'),None,(X,1.65,1.6),seg=32),ball('rl',(.2,.24,.24),M('white','#f7f3ea'),None,(X+.68,1.8,2.6),seg=20)]; dk=inst(IT['duck'],(X,1.6,2.25),(0,0,.25),1.25)
    def f(t,k):
        T=t-SH['s12'][0]; bad=T>2.05; op=1.3; hp=T*2.1; u=hp%1; side=(-1,1)[int(hp)%2]; h=math.sin(math.pi*u)*(not bad); jit=math.sin(T*24); g=kf(T,(0,1.7),(1.9,1.95),(2.1,2.1),(3.1,2.6))
        b.root.location=(-.75+kf(u,(0,-.15),(1,.15),e=lambda q:q)*side*(not bad),-1.5,.38*h); sees=op+.1<T<2.0
        b.pose(hip=(.05*jit,0,1.0-.1*(1-h)*(not bad)),twist=.14*side*h,belly=g,lf=(.24+.1*side*h,-.28-.25*h*(side>0),.2+.22*h*(side>0)),rf=(-.24+.1*side*h,.12-.2*h*(side<0),.2+.22*h*(side<0)),lfr=(0,0,.35),rfr=(0,0,-.35),knee=.12,lh=(-.62-.25*(g-1.7),-1.05-.35*(g-1),1.35) if not bad else (-1.35,-.6,2.6+.2*jit),rh=(.62+.25*(g-1.7),-1.05-.35*(g-1),1.35) if not bad else (1.35,-.6,2.6-.2*jit),mouth=pick(T,(0,'grit'),(.75,'wavy'),(op+.08,'o'),(1.98,'full')),cheek=kf(T,(0,1.),(1.9,1.05),(2.1,1.7),(3,1.8)),look=kf(T,(0,(-.9,.4)),(.45,(-.9,.4)),(.6,(.9,.35)),(1.95,(.9,.2)),(2.1,(0,.1))),brow=(-1,-1),browh=.1+.06*sees,eye=1.05+.2*(T>op+.08),pup=.8-.3*(T>op+.08),head=(0,.08*side*h,kf(T,(0,-.35),(.45,-.35),(.6,.4),(1.95,.45),(2.08,0.))),sq=1+.07*h-.05*(1-h)*(not bad)+.03*jit*bad,k=k,hair=.15+.25*sees+.6*ease((T-2.0)/.2))
        j.update(t,kf(T,(2.05,0.),(2.2,.7),(2.45,1.1),(3.1,1.25)) if T>2.07 else 0)
        for i,s in enumerate(signs): s.scale=(1+.18*math.exp(-((T-.3-.25*i)/.12)**2),)*3
        d=doors[2]; d.location.x=-.92+.05*math.sin(T*50)*(.85<T<op); a=kf(T,(op,0.),(op+.22,-1.85),(op+.4,-1.55),(op+.55,-1.65)); d.rotation_euler=(0,0,a)
        q=T-op; o=a<-.6
        for x in wc+[dk,pn]: x.hide_render=not o
        sq=.12*math.sin(q*16)*math.exp(-max(0,q)*3); dk.scale=(1.25*(1-sq),1.25*(1-sq),1.25*(1+sq)); dk.rotation_euler=(0,.1*math.sin(q*7),.25+.5*ease((q-.3)/.2))
        z=ease((T-1.98)/.5); y=ease(T/1.9); camset(cam,(.9-.2*y-1.2*z,-13.6+.9*y+1.5*z,3.3),(.5-1.1*z,0,3.55),(-.6,-1.5,3))
    return f
