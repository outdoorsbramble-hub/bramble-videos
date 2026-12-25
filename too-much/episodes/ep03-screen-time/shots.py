from sets2 import *
SH={'s1':(0,2.9),'s2':(2.9,6.0),'s3':(6.0,10.2),'s4':(10.2,15.2),'s5':(15.2,19.4),'s6':(19.4,22.7),'s7':(22.7,28.3),'s8':(28.3,33.3),'s9':(33.3,37.2),'s10':(37.2,44.6),'s11':(44.6,47.8),'s12':(47.8,52.8),'s13':(52.8,56.6),'s14':(56.6,59.8)}
SIT=dict(hip=(0,.25,1.62),lf=(-.42,-1.3,1.0),rf=(.42,-1.3,1.0),lfr=(-.45,0,-.2),rfr=(-.45,0,.2),knee=.0)
def pop(T,t0,a=1.,d=.22): return a*back((T-t0)/d) if T>t0 else 0.
def glow(L,t): L.data.energy=430+80*math.sin(t*2.1)+40*math.sin(t*3.7+1)
def litter(IT):
    for n,x,y,z,r in(('phone',-1.75,-.35,1.72,(-.5,.3,.2)),('pad',1.8,-.3,1.62,(-.3,0,-.3)),('phone',2.65,-.2,2.05,(-1.2,0,-.4))): inst(IT[n],(x,y,z),r,.8)
def s1():
    L=lounge(True); IT=items(); litter(IT); tv=tvback(-4.9,-.75); b=Benny(); q=SquareEyes(b); cam=camera(46,4.5)
    def f(t,k):
        w=math.sin(t*3.4); e=(pop(t,.5,1.5),pop(t,.95,1.5)); j=.06*math.exp(-max(0,t-.5)*5)*(t>.5)+.06*math.exp(-max(0,t-.95)*5)*(t>.95); glow(L,t)
        b.pose(**SIT,lean=.12+.03*w,lh=(-1.15,-1.0,2.35+.05*w),rh=(1.15,-1.0,2.35-.05*w),mouth=pick(t,(0,'o'),(.5,'scream'),(1.75,'grit')),cheek=1.,brow=(-.9,-.9),browh=.14+.12*(t>.5)+.06*(t>.95),eye=1.22,pup=.6,look=(0,-.12),hair=kf(t,(0,.25),(.5,.3),(.62,.95),(1.4,.6)),head=(.02,.06*w,0),sq=1+j*math.sin(t*26),k=k)
        q.update((max(0,e[0]/1.22),max(0,e[1]/1.22)),(.25*w,-.1)); z=ease(t/2.9); camset(cam,(.8-.7*z,-13.9+2.1*z,3.6),(0,0,3.6-.02*z),(0,-1,3.6))
    return f
def s2():
    L=lounge(True); IT=items(); litter(IT); b=Benny(); q=SquareEyes(b); cam=camera(48,3.6)
    def f(t,k):
        T=t-SH['s2'][0]; glow(L,t); hit=1.5; w=math.sin(t*3); on=T<hit+.05
        l0,r0=(-1.15,-1.0,2.35),(1.15,-1.0,2.35); lu,ru=(-.42,-1.4,3.62),(.42,-1.4,3.62); ll,rr=(-1.35,-.95,2.75),(1.35,-.95,2.75)
        b.pose(**SIT,lean=.04,lh=kf(T,(0,l0),(1.0,l0),(1.25,(-1.1,-1.6,3.1)),(hit,lu),(hit+.25,lu),(hit+.55,ll)),rh=kf(T,(0,r0),(1.0,r0),(1.25,(1.1,-1.6,3.1)),(hit,ru),(hit+.25,ru),(hit+.55,rr)),mouth=pick(T,(0,'grit'),(1.1,'small'),(hit+.3,'o'),(2.15,'small')),brow=(-.8,-.8) if T<2.1 else (.7,-1),browh=.18 if on else .1,eye=1.22 if on else 1.1,pup=.6 if on else .85,lid=(1,1) if hit<T<hit+.42 or 2.0<T<2.1 else (0,0),look=kf(T,(0,(0,0)),(hit+.4,(0,0)),(2.1,(0,.0)),(2.25,(-.9,-.1)),(2.6,(-.9,-.1)),(2.75,(0,0))),hair=.45,head=(0,kf(T,(0,0.),(2.1,0.),(2.3,.13)),0),sq=1-.06*math.exp(-((T-hit-.05)/.1)**2),k=k)
        v=1.5/1.22*(1+.04*w) if T<hit else 0; q.update((v,v),(0,0)); z=ease(T/3.1); camset(cam,(-.5+.5*z,-11.9+.7*z,3.8),(0,0,4.0),(0,-1,3.6))
    return f
def s3():
    lounge(); IT=items(); b=Benny(); cam=camera(46,4); C_=Clocks(1,[(0,-2.75,.92)],1.0); bk=inst(popcorn(),(0,0,0),(0,0,0),.95); kn=inst(kernel(),(0,0,-9),(0,0,0),1.3); dk=inst(IT['duck'],(1.62,-.1,1.86),(0,0,.25),.95)
    def f(t,k):
        T=t-SH['s3'][0]; C_.update(T,.35); w=math.sin(T*3); thr=2.25; hit=2.62; land=3.12
        rl,ru=(.42,-1.1,2.45),(1.05,-1.15,2.75); rh=kf(T,(0,rl),(1.2,rl),(1.45,(1.25,-.9,3.0)),(1.95,(1.25,-.9,3.0)),(2.1,(.95,-1.2,2.3)),(thr+.05,ru),(2.6,ru),(2.85,(.6,-1.15,1.95)))
        b.pose(**SIT,rh=rh,lh=(-.62,-1.05,2.15),mouth=pick(T,(0,'grin'),(2.15,'o'),(hit,'small'),(3.3,'grin')),lid=(1,1) if 1.35<T<1.5 or hit<T<hit+.15 else (0,0),look=kf(T,(0,(0,-.35)),(1.1,(0,-.35)),(1.3,(0,0)),(2.1,(0,.1)),(2.35,(0,.7)),(hit,(0,.5)),(land,(.9,-.35)),(3.7,(.9,-.35)),(3.85,(0,0))),brow=(0,0) if T<hit else (-.4,-.4),browh=.06,head=(kf(T,(0,.06),(2.1,0.),(2.35,-.22),(2.8,0.)),.05*w,kf(T,(0,0.),(hit,0.),(land,.22),(3.7,.22),(3.9,0.))),sq=1+.012*w,k=k)
        bk.location=(-.25,-1.15,1.98); a,m,c=Vector((1.0,-1.3,2.95)),Vector((.05,-1.2,3.72)),Vector((1.32,-.25,2.62))
        if T<thr: kn.hide_render=True
        elif T<hit: u=(T-thr)/(hit-thr); p=a.lerp(m,u); p.z+=2.1*u*(1-u); kn.location=p; kn.hide_render=False
        elif T<land: u=(T-hit)/(land-hit); p=m.lerp(c,u); p.z+=3.0*u*(1-u); kn.location=p
        else: kn.location=c
        kn.rotation_euler=(min(T,land)*9,min(T,land)*7,0); sq=.14*math.exp(-max(0,T-land)*6)*math.cos((T-land)*18)*(T>land); dk.scale=(.95*(1+sq*.5),.95*(1+sq*.5),.95*(1-sq)); dk.rotation_euler=(0,.05*math.sin(T*2),kf(T,(0,.25),(3.3,.25),(3.5,-.35)))
        z=ease(T/4.2); camset(cam,(-.7+.7*z,-14.2+.9*z,3.7),(.1,0,3.15),(0,-1.2,2.8))
    return f
def tumble():
    g=empty('tw'); r=random.Random(3); m=clay('tw','#a8743a')
    for i in range(22): t=Tube('tt',.045,m,g,n=5); a=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1))).normalized(); c=a.cross(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1)))).normalized(); t.update([(a*math.cos(q)+c*math.sin(q))*.72 for q in(0,.8,1.6,2.4,3.2)])
    return g
def phonein(IT,s=1.1): return inst(IT['phone'],(0,0,0),(0,0,0),s)
def s4():
    desert(); IT=items(); E=Eyeball(); ph=phonein(IT); C_=Clocks(3,row(3,-3.7,0,1.15),.86); tw=tumble(); cam=camera(46,5)
    def f(t,k):
        T=t-SH['s4'][0]; C_.update(T,.4,.28); w=math.sin(T*2.6); dry=ease((T-2.0)/1.6)
        h=(1.8,-1.75,1.3+.04*w); hw=(-1.95,-.7,kf(T,(0,1.5),(1.35,1.5),(1.6,2.95),(2.2,2.95),(2.5,1.4))); E.pose(bob=.05*w,sq=1+.012*w,look=kf(T,(0,(.6,-.35)),(1.3,(.6,-.35)),(1.5,(0,0)),(2.2,(0,0)),(2.45,(.6,-.35))),lid=kf(T,(0,.2),(2.2,.2),(3.2,.34),(5,.38)),low=.05+.35*dry,brow=1.0*dry,browh=.05,pup=1-.2*dry,vein=.12+.9*dry,hands=(hw,h),sweat=T if T>2.3 else None)
        ph.location=(1.72,-1.9,1.75+.04*w); ph.rotation_euler=(.25,-.1,math.pi-.95); u=(T-2.6)/2.2; tw.location=(-5+10*u,2.4,.75+.45*abs(math.sin(u*9.4))); tw.rotation_euler=(0,u*13,0); show(tw,0<u<1)
        z=ease(T/5); camset(cam,(.9-1.0*z,-14.3+1.0*z,3.4),(0,0,2.25),(0,-1.4,2.2))
    return f
def s5():
    desert(); IT=items(); E=Eyeball(); ph=phonein(IT); C_=Clocks(3,row(3,-3.3,0,1.02),.78); pf=[(ball('pf',.12+.05*(i%3),clay('sand','#f0b45c'),None,seg=12),i) for i in range(12)]; cam=camera(48,4); L=area((.8,-3.2,1.6),(0,-1,2.2),.8,60,(.5,.85,1))
    def f(t,k):
        T=t-SH['s5'][0]; C_.update(9,0); j=.012*math.sin(k*2.6); st=1.45; w=math.sin(T*2.6)
        lid=kf(T,(0,.12),(st,.12),(st+.45,.5),(2.35,.5),(2.7,1.),(2.95,1.),(3.35,.05),(3.6,.12)); stuck=st+.45<T<2.35; lid+=.02*math.sin(k*2.9)*stuck; pull=ease((T-2.1)/.25)*(1-ease((T-2.95)/.3))
        hl=Vector((-1.95,-.7,1.4)).lerp(Vector((-.75,-1.75,kf(T,(2.1,3.05),(2.35,3.0),(2.7,2.0),(3,2.0)))),pull); E.pose(bob=.03*w,sq=1-.03*(2.6<T<3.0),look=kf(T,(0,(.6,-.35)),(st+.4,(.6,-.35)),(st+.6,(0,.45)),(2.7,(0,.2)),(3.35,(0,0))),lid=lid,low=kf(T,(0,.35),(2.35,.35),(2.7,.95),(2.95,.95),(3.3,.1)),brow=1.1 if T<3.1 else -.3,browh=.05+.12*(T>3.1),pup=.8 if T<3.1 else 1.1,vein=1.05 if T<3.0 else .45,hands=(hl,(1.75,-1.8,1.15+.03*w)),sweat=None)
        E.sw[0].hide_render=True; ph.location=(1.67,-1.95,1.6+.03*w); ph.rotation_euler=(.25,-.1,math.pi-.95)
        for o,i in pf: u=(T-3.0-.02*(i%3))/.75; a=-.2+i*3.5/11; R=1.35+1.1*ease(u); o.location=(math.cos(a)*R,-.9,2.35+math.sin(a)*R*.7); o.hide_render=not 0<u<1; o.scale=(max(.01,1-u),)*3
        z=ease(T/4.2); camset(cam,(-.8+.9*z,-11.5+.6*z,3.3),(0,0,2.45),(0,-1.4,2.2))
    return f
def lookdown(b,T,tilt,hipz,k,**o):
    a=dict(hip=(0,0,hipz),lh=(-.36,-1.3,hipz+.62),rh=(.36,-1.3,hipz+.62),head=(tilt,0,0),mouth='small',look=(0,-.7),lid=(.3,.3),elb=.3,k=k); a.update(o); b.pose(**a)
def s6():
    busstop(); IT=items(); b=Benny(); b.root.location=(-.35,-.6,.2); ph=phonein(IT,.95); ph.parent=b.root; C_=Clocks(6,row(6,-2.85,.2,.76),.68); dk=inst(IT['duck'],(1.75,-.9,.95),(0,0,.7),1.3); cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['s6'][0]; C_.update(T,.35,.14); w=math.sin(T*2.8); b.root.rotation_euler=(0,0,.75); a=kf(T,(0,.12),(1.6,.12),(1.95,.32),(2.2,.32),(2.6,.62)); lookdown(b,T,a,1.0,k,mouth=pick(T,(0,'smile'),(1.7,'small'),(2.3,'wavy')),brow=(0,0) if T<1.7 else (-.7,-.7),sq=1+.012*w)
        ph.location=(0,-1.42,1.98); ph.rotation_euler=(-.55,0,math.pi); dk.rotation_euler=(0,.04*w,kf(T,(0,.7),(2.2,.7),(2.45,-.35)))
        z=ease(T/3.3); camset(cam,(.2-.4*z,-14.3+.8*z,2.9),(0,0,2.75),(0,-1,2.8))
    return f
def s7():
    busstop(); IT=items(); b=Benny(); b.root.location=(-.55,-.6,.2); ph=phonein(IT,.95); ph.parent=b.root; C_=Clocks(6,row(6,-2.75,.2,.69,0),.61); dk=inst(IT['duck'],(1.95,-.9,.95),(0,0,.5),1.3); W_=weight(); W_.parent=b.root; sw=[ball('sw',(.08,.06,.12),W2(),b.head,seg=12,lmp=0) for _ in range(4)]; cam=camera(48,4); dust=[ball('du',.14,clay('dus','#e8dcc8'),None,seg=12) for _ in range(10)]
    def f(t,k):
        T=t-SH['s7'][0]; hit=3.05; C_.update(9,0); q=max(0,T-hit); tu=ease((T-hit-.45)/.4); st=math.sin((T-hit)*5.2)*tu; b.root.rotation_euler=(0,0,1.0-.98*tu+.05*st); b.root.location=(-.55+.25*tu+.10*st,-.6,.2); on=T>hit; tr=.018*math.sin(k*2.7)*on; dn=kf(T,(0,0.),(hit,0.),(hit+.12,.42),(hit+.3,.3),(hit+.6,.36)); hz=1.0-dn*.95
        tilt=kf(T,(0,.42),(1.0,.72),(1.5,.72),(2.5,.98),(hit,.98),(hit+.12,1.15),(hit+.45,1.05),(hit+.85,.3)); lookdown(b,T,tilt,hz+tr*.5,k,lean=.16*on,sq=1-.12*math.exp(-q*4)*on,mouth='small' if not on else 'grit',cheek=1.0+.12*on,brow=(-1,-1) if on else (-.5,-.5),lid=(.3,.3) if not on else (0,0),eye=1.+.25*on,pup=1-.35*on,look=(0,-.6) if T<hit+.5 else kf(T,(hit+.6,(0,0)),(hit+1.3,(0,0)),(hit+1.5,(0,.7)),(hit+1.9,(0,.7)),(hit+2.1,(0,0))),twist=.05*st,lh=(-.36-.75*tu,-1.3+.5*tu,hz+.62-.05*tu),rh=(.36+.46*tu,-1.3,hz+.62-.33*tu),lf=(-.3-.18*on,-.05,.2),rf=(.3+.18*on,-.05,.2),knee=.25+.1*on,hair=.35*math.exp(-q*3)*on)
        ph.location=(.86*tu,-1.45,hz+.95-.33*tu+tr); ph.rotation_euler=(-.55,0,math.pi-.3*tu);  rest=hz+2.5+.36*tu; W_.location=(0,-.5,kf(T,(hit-.3,rest+9),(hit,rest),e=lambda x:x*x) if T<hit else rest+tr); W_.rotation_euler=(.1*on,.06*on+.07*st,-.92+.95*tu); show(W_,T>hit-.3)
        for i,o in enumerate(sw): u=(T*.9+i*.25)%1; sx=(-1,1)[i%2]; o.location=(sx*(1.05+.5*u),-.6,.6+.5*u-1.3*u*u); o.hide_render=not T>hit+.4
        for i,o in enumerate(dust): u=q/.6; a=i*.628; o.location=(-.55+math.cos(a)*(.7+1.2*ease(u)),-.6+math.sin(a)*(.6+.8*ease(u)),.35+.3*u); o.hide_render=not(on and u<1); o.scale=(max(.01,1.3*(1-u)),)*3
        dk.location=(1.95,-.9,.95+.35*math.sin(math.pi*min(1,q/.3))*on); dk.rotation_euler=(0,0,.5 if not on else -.15); s=.12*math.exp(-q*7)*math.sin(q*40)*on
        z=ease(T/5.6); camset(cam,(.5-.6*z,-13.4+.9*z,2.7+s),(0,0,3.3+.3*tu+s),(-.2,-1,2.6))
    return f
def s8():
    dreamland(); b=Benny(); P=Phone(); IT=items(); ph=phonein(IT,.85); M=clay
    rbox('sh1',(5.6,.9,.22),M('tabl','#c98a4b'),None,(.45,-4.6,-.18),bev=.08); rbox('sh2',(5.6,.8,.9),M('wood2','#a8622f'),None,(.45,-3.85,.17),bev=.08); C_=Clocks(12,row(6,-3.85,.62,.8,.45)+row(6,-4.65,-.07,.79,.45),.67); zs=[num('Z','#ffd84a',1.2) for _ in range(4)]; cr=[ball('crm',.09+.03*(i%3),clay('num#ffd84a','#ffd84a',scale=1.3),None,seg=10) for i in range(9)]; cam=camera(46,5)
    B0=(-1.0,.65,.95); hits=(2.05,2.75,3.45)
    def f(t,k):
        T=t-SH['s8'][0]; C_.update(T,.25,.09); w=math.sin(T*2.4); b.root.location=B0; full=ease((T-3.6)/.3)
        ch=0
        for h in hits: ch=max(ch,1-abs(T-h+.06)/.2)
        op=.35+.65*max(0,min(1,ch*1.5)) if T<3.7 else .0; chew=.10*math.sin(T*15)*(2.1<T<4.0); bur=math.exp(-((T-4.35)/.16)**2); op=max(op+chew*(op<.5),bur*.55,.04)
        rise=kf(T,(0,-6.),(1.0,-6.),(1.55,.7),(1.7,.45),(1.85,.55)); mth=Vector((2.35,-.35,rise+1.75))
        P.pose((2.3,.3,rise),(0,-.08+.03*w-.05*bur,-.28),1+.05*bur+.03*math.sin(T*15)*(2.1<T<3.9),op,hands=[(1.15,-1.5,rise+1.35+.2*max(0,ch)),(3.35,-1.2,rise+1.35+.2*max(0,ch))] if T<4.0 else [(1.7,-1.0,rise+.75),(2.9,-1.0,rise+.75)],look=(-.6,.1) if T<3.7 else (0,.1),brow=.7 if T<3.7 else -.2,eye=1.05,pup=.9,lid=.0 if T<3.7 else .55)
        lo=.42+.1*full; b.pose(hip=(0,0,.95),lean=.05,twist=.03*w,lh=(-.42,-1.25,1.5),rh=(.42,-1.25,1.5),lf=(-.3,-1.6,.4),rf=(.3,-1.6,.4),knee=0,mouth=pick(T,(0,'wavy'),(1.55,'o'),(2.4,'wavy'),(3.6,'small')),lid=(lo,lo+.08),look=kf(T,(0,(0,-.5)),(1.5,(0,-.5)),(1.7,(.9,.1)),(3.7,(.9,.1)),(4.0,(0,-.5))),brow=(-1,-1),browh=.05,head=(.05,.05*w,.12*(1.6<T<4.0)),hair=.2,k=k); ph.location=(B0[0],B0[1]-1.4,B0[2]+1.82); ph.rotation_euler=(-.4,0,math.pi)
        for i,o in enumerate(zs):
            if i<3: h=hits[i]; u=(T-(h-1.15))/1.15; a=Vector((B0[0]+.35,-.5,4.9)); p=a.lerp(mth,ease(u)); p.z+=1.0*math.sin(math.pi*min(1,max(0,u))); o.location=p; s=min(1,max(.01,u*5))*(1-.45*ease((u-.75)/.25)); o.scale=(s,)*3; o.hide_render=not 0<u<1.0; o.rotation_euler=(math.pi/2,.25*math.sin(u*7),0)
            else: o.hide_render=True
        for i,o in enumerate(cr):
            h=hits[i//3]; q=T-h; o.location=(mth.x+(-.5+.5*(i%3))*(1+q*2),mth.y-.5-.6*q,mth.z+1.6*q-5*q*q); o.hide_render=not 0<q<.6
        z=ease(T/5); camset(cam,(.9-.5*z,-16.0+1.1*z,4.3),(.45,0,3.55),(.4,-1.2,3))
    return f
RW=(7,6,5,4,2); CS=.95; DX=1.08*CS; DZ=1.12*CS
def pilepos():
    p=[]
    for r_,n in enumerate(RW): p+=[((i-(n-1)/2)*DX,.12*(r_%2),r_*DZ) for i in range(n)]
    return p
TOP=5*DZ+.12
def topsit(z,**o): a=dict(hip=(0,.1,z+.3),lf=(-.5,-1.0,z-.55),rf=(.5,-1.0,z-.55),knee=.05,lh=(-.36,-1.25,z+.8),rh=(.36,-1.25,z+.8)); a.update(o); return a
def s9():
    dawn(); IT=items(); b=Benny(); ph=phonein(IT,.95); C_=Clocks(24,pilepos(),CS); cam=camera(46,8); T0=.25; DT=.068
    def f(t,k):
        T=t-SH['s9'][0]; C_.update(T,T0,DT); w=math.sin(T*2.2); c=0; z=.05
        for n in RW: c+=n; z+=DZ*back((T-T0-(c-n*.55)*DT)/.24)*(T>T0+(c-n*.55)*DT)
        z=min(z,TOP+.25); up=T<2.1; b.pose(**topsit(z,head=(.32,.04*w,0),mouth=pick(T,(0,'small'),(2.2,'wavy')),lid=(.5,.42),look=(0,-.55),brow=(-.9,-.9),hair=.3,sq=1+.02*w+.04*math.sin(T*22)*up,k=k)); ph.location=(0,-1.4,z+1.12); ph.rotation_euler=(-.5,0,math.pi)
        y=ease(T/3.9); camset(cam,(1.0-1.0*y,-23.2+1.2*y,5.6),(0,0,6.3),(0,-1,4.5))
    return f
def s10():
    dawn(); IT=items(); b=Benny(); ph=phonein(IT,.95); C_=Clocks(24,pilepos(),CS); g=shopsign(b.head); bub=ball('bub',1,gloss('snot','#c6f3ff',.05),b.head,seg=28,lmp=0); cam=camera(48,3.6); Z=TOP
    def f(t,k):
        # naps at 1.75-3.4 and 4.6-7.4 (shot time); sign drops, eyes stay open but go blank
        T=t-SH['s10'][0]; C_.update(9,0); w=math.sin(T*2.2); a1,b1,a2=2.0,3.55,4.65; nap=(a1<T<b1) or T>a2; q=(T-a1) if T<b1 else (T-a2); jolt=math.exp(-((T-b1-.1)/.16)**2)
        sw=.22*math.exp(-max(0,q-.2)*2.2)*math.sin(max(0,q-.2)*9)*nap
        nod=kf(T,(0,.12),(1.6,.16),(a1,.16),(a1+.5,.02),(b1,.02),(b1+.12,-.2),(4.1,.1),(a2,.12),(a2+.5,.0))
        b.pose(**topsit(Z,lh=(-.36,-1.25,Z+.75),rh=(.36,-1.25,Z+.75),head=(nod,.10*math.sin(T*1.5)*nap,0),mouth=pick(T,(0,'wavy'),(a1+.1,'o'),(b1,'scream'),(3.95,'small'),(a2+.1,'o')),look=(0,-.5) if not nap and T<b1 or T>4.0 and not nap else ((0,0)),lid=(.42,.36) if not nap and not b1<=T<4.0 else (0,0),eye=1.12 if nap or b1<=T<4.0 else 1.,pup=1.0 if nap else (.6 if b1<=T<4.0 else .9),brow=(-.9,-.9) if not nap else (0,0),browh=.03+.12*jolt,hair=.25+.7*jolt,sq=1+.05*jolt+.015*w,k=k))
        if nap:
            for i,e in enumerate((-1,1)): b.pup[i].rotation_euler=(-.05,0,e*.42)
        up=kf(T,(0,0.),(a1,0.),(a1+.16,1.15),(a1+.26,1.),(b1,1.),(b1+.12,0.),(a2,0.),(a2+.16,1.15),(a2+.26,1.),(9,1.)); g.location=(0,-1.0,.98-.7*(1-up)); g.rotation_euler=(-.05,sw,0); g.scale=(max(.01,up),)*3; show(g,up>.03)
        s=0
        if T<b1 and nap: s=.3*ease((q-.4)/.8)*(1+.12*math.sin(q*6))
        elif T>a2: u=(q-.4)%1.55; s=(.34*ease(u/.95) if u<1.35 else .34+.1*ease((u-1.35)/.2))*(q>.4)
        bub.scale=(max(.001,s),)*3; bub.location=(.1+s*.75,-1.06-s*.55,-.24-s*.62); bub.hide_render=s<.02
        ph.location=(0,-1.4,Z+1.05); ph.rotation_euler=(-.5,0,math.pi); z=ease(T/7.4); camset(cam,(-.7+.9*z,-12.9+.8*z,Z+2.7),(0,0,Z+3.2),(0,-1,Z+2.3))
    return f
def s11():
    dawn(); IT=items(); b=Benny(); ph=phonein(IT,.95); S=C.scene; bpy.ops.rigidbody.world_add(); rw=S.rigidbody_world; rw.substeps_per_frame=8; rw.solver_iterations=12; S.gravity=(0,0,-22); col=D.collections.new('rb'); S.collection.children.link(col); rw.collection=col; S.render.fps=24; rw.point_cache.frame_end=90; S.frame_end=90
    def body(o,typ,shape,**k):
        if o.name not in col.objects: col.objects.link(o)
        rb=o.rigid_body; rb.type=typ; rb.collision_shape=shape; rb.friction=.6; rb.restitution=.35; rb.collision_margin=.01; rb.use_margin=True
        for a,v in k.items(): setattr(rb,a,v)
    gd=rbox('gd',(60,40,1),clay('hid','#ffffff'),None,(0,0,-.5),lmp=0); gd.hide_render=True; body(gd,'PASSIVE','BOX'); go=13; r=random.Random(6)
    fallz=lambda T:max(.62,TOP+.3-11*max(0,T-.55)**2) if T>.55 else TOP+.3
    cb=ball('cb',(1.0,1.0,1.5),clay('hid','#ffffff'),None,(0,.1,TOP+1.5),lmp=0,seg=20); cb.hide_render=True
    for fr in range(1,91): cb.location=(0,.1,fallz((fr-1)/24)+1.0); cb.keyframe_insert('location',frame=fr)
    body(cb,'PASSIVE','CONVEX_HULL',kinematic=True); os_=[]
    for i,(x,y,z) in enumerate(pilepos()):
        o=inst(clock_mesh(i%12+1),(x,y,z+.64*CS),(0,.03*math.sin(i*5),0),CS); body(o,'ACTIVE','CONVEX_HULL',mass=1.,linear_damping=.05,angular_damping=.2,kinematic=True); rb=o.rigid_body; rb.keyframe_insert('kinematic',frame=1); base=Vector(o.location); o.keyframe_insert('location',frame=1); o.keyframe_insert('location',frame=go); o.keyframe_insert('rotation_euler',frame=1); o.keyframe_insert('rotation_euler',frame=go)
        v=Vector((x*1.5+r.uniform(-1,1)+(1.5 if abs(x)<.3 else 0)*r.choice((-1,1)),r.uniform(-4.5,.5),r.uniform(1,4.5)))/24; o.location=base+v*2; o.keyframe_insert('location',frame=go+2); o.rotation_euler=(r.uniform(-.3,.3),r.uniform(-.3,.3),r.uniform(-.3,.3)); o.keyframe_insert('rotation_euler',frame=go+2); rb.kinematic=False; rb.keyframe_insert('kinematic',frame=go+2); os_.append(o)
    BK=[]
    for i in range(1,91): S.frame_set(i); BK.append([o.matrix_world.copy() for o in os_])
    bpy.ops.rigidbody.world_remove(); [o.animation_data_clear() for o in os_+[cb]]
    cam=camera(46,6); last=inst(clock_mesh(12),(0,0,-9),(0,0,0),CS); dust=[ball('du',.3,clay('dus','#e8dcc8'),None,seg=14) for _ in range(14)]
    def f(t,k):
        T=t-SH['s11'][0]; ms=BK[min(89,int(round(T*24)))]; ring=T<.55; w=math.sin(T*3); z=fallz(T)-.3; dn=T>.55; land=1.22; g=T>land
        shk=.035*math.sin(k*2.8)*ring; hb=2.15
        if not g: b.pose(**topsit(z,lh=(-1.5,-.5,z+2.9+.2*math.sin(T*14)) if dn else (-.9,-.9,z+1.7),rh=(1.5,-.5,z+2.9-.2*math.sin(T*14)) if dn else (.9,-.9,z+1.7),mouth='scream' if T>.12 else 'o',eye=1.25,pup=.55,brow=(-1,-1),browh=.15,hair=.5+.6*dn,head=(-.05,shk*2,0),look=(0,-.4 if not dn else 0),sq=1+.08*dn,lf=(-.75,-1.0,z-.3) if dn else (-.5,-1.0,z-.55),rf=(.75,-1.0,z-.3) if dn else (.5,-1.0,z-.55),k=k))
        else:
            q=T-land; s=.2*math.exp(-q*5)*math.cos(q*16); bk=T-hb; dz=T>hb; b.pose(hip=(0,.1,.62),lf=(-.75,-1.35,.3),rf=(.75,-1.35,.3),lfr=(-1.1,0,-.3),rfr=(-1.1,0,.3),knee=.0,lh=(-1.15,-.7,.35),rh=(.95,-1.1,1.55),mouth=pick(T,(0,'grit'),(1.75,'small'),(hb,'grit'),(2.55,'wavy')),eye=1.05,lid=(0,0) if T<1.7 or dz else (.3,.3),look=(0,0) if T<1.7 else ((.35,-.4) if not dz else (0,0)),brow=(-1,-1) if T<1.7 or dz else (0,0),browh=.05,head=(.05,.1*w*dz,0),sq=1-s-.12*math.exp(-max(0,bk)*7)*dz,hair=.2+.4*math.exp(-q*3),k=k)
            if dz:
                for i,q_ in enumerate((1,-1)): b.pup[i].rotation_euler=(.35*math.sin(T*8+i*2),0,.4*math.cos(T*8+i*2.4))
        ph.location=(0,-1.5,z+1.0) if not dn else ((1.5+.5*(T-.55),-1.6,max(1.0,z+1.6)) if not g else (.95,-1.3,2.05)); ph.rotation_euler=(-.5,0,math.pi) if not dn else ((T*8,T*3,2) if not g else (-.35,.15,math.pi+.35)); ph.hide_render=False
        if T<hb: lz=4.35+(hb-T)*0+18*(hb-T); last.location=(.05,-.1,lz); last.rotation_euler=(0,T*4,0)
        else: u=min(T-hb,.9); last.location=(.05+2.1*u,-.1-2.3*u,max(.6,4.35+3.2*u-10*u*u)); last.rotation_euler=(u*3,u*7,0)
        last.hide_render=T<hb-.5
        for i,o in enumerate(dust): u=(T-land)/.7; a=i*.449; o.location=(math.cos(a)*(1.0+2.0*ease(u)),-.3+math.sin(a)*(.8+1.2*ease(u)),.3+.5*u); o.hide_render=not 0<u<1; o.scale=(max(.01,1.4*(1-u)),)*3
        for i,o in enumerate(os_):
            l,qq,_=ms[i].decompose(); e=qq.to_euler()
            if ring: e.y+=.13*math.sin(T*38+i*2); l.z+=.04*abs(math.sin(T*30+i))
            o.location=l; o.rotation_euler=e
        y=ease((T-.75)/.8); sh=.16*math.exp(-max(0,T-land)*6)*math.sin(T*40)*g; camset(cam,(0,-21.5+7.0*y,5.4-2.1*y+sh),(0,0,5.3-2.6*y+sh),(0,-.6,4.5-2.0*y))
    return f
def s12():
    seaside(); IT=items(); E=Eyeball(); M=clay; cam=camera(46,4.5); pr=inst(IB().torus(2.15,.42,'#ff7fb0').done('pool'),(0,-.2,.42),(0,0,0),1.); 
    for i in range(10): a=i*.6283; d=ball('st',(.24,.36,.45),M('white','#f7f3ea'),pr,(2.15*math.cos(a),2.15*math.sin(a),0),seg=16); d.rotation_euler=(0,0,a+math.pi/2)
    wt=ball('pw',(1.9,1.9,.06),W(),None,(0,-.2,.5),seg=40,lmp=.02); t=Tube('pp',.08,M('white','#f7f3ea'),None,n=2); t.update([(2.1,1.6,0),(2.0,1.4,6.4)]); C6=['#ffd23c','#ff6a4a']
    for i in range(10):
        a0,a1=i*.6283,(i+1)*.6283; v=[(2.0,1.4,6.55)]+[(2.0+2.0*math.cos(a),1.4+2.0*math.sin(a),5.55) for a in(a0,(a0+a1)/2,a1)]; mesh('um',v,[(0,1,2),(0,2,3)],M('um%d'%(i%2),C6[i%2]),smooth=False)
    gl=empty('sg',E.b); ball('ln',(.95,.12,.72),gloss('shade','#14121c',.06),gl,(0,0,0),seg=36,lmp=0); q=Tube('fr',.09,M('red','#d8352e'),gl,n=17); q.update([(.97*math.cos(i*math.pi/8),0,.74*math.sin(i*math.pi/8)) for i in range(17)]); 
    for sx in(-1,1): u=Tube('tm',.07,M('red','#d8352e'),gl,n=3); u.update([(sx*.95,0,.1),(sx*1.45,.7,.12),(sx*1.5,1.5,.1)])
    dk=inst(IT['duck'],(1.25,-1.55,.75),(0,0,.4),.62); dp=ball('dp',1,W(),None,seg=28,lmp=0,shape=lambda p:Vector((p.x*(1-.55*max(0,p.z)),p.y*(1-.55*max(0,p.z)),p.z*1.25))); sp=Drops(18,5,(.05,.11)); sk=[ball('sk',.09,gloss('spk','#ffd84a',.4,1.2),None,seg=12,lmp=0) for _ in range(8)]
    def f(t,k):
        T=t-SH['s12'][0]; w=math.sin(T*2.6); hit=1.35; up=ease((T-2.35)/.3); wk=3.35<T<3.75; q=T-hit; j=.12*math.exp(-max(0,q)*5)*math.cos(q*18)*(q>0)
        E.pose(loc=(0,-.1,-.35),bob=.04*w,sq=1-j,look=kf(T,(0,(0,.55)),(hit,(0,.6)),(hit+.3,(0,0))),lid=1 if (wk or hit-.02<T<hit+.3) else kf(T,(0,.42),(hit+.3,.42),(2.3,.2),(2.6,.05)),low=.95 if (wk or hit-.02<T<hit+.3) else .1,brow=-.4,browh=.05+.15*up,pup=1.15,vein=kf(T,(0,.6),(hit,.6),(hit+.35,.0)),hands=((-1.75,-1.2,1.35+.05*w),(1.25,-1.6,2.9+.5*up) if T>2.05 else kf(T,(0,(1.75,-1.2,1.35)),(1.75,(1.75,-1.2,1.35)),(2.05,(1.25,-1.6,2.9)))))
        gl.location=(0,-1.56+.12*up,kf(T,(0,2.6),(1.75,2.6),(2.0,.1),(2.35,.1),(2.65,1.02))); show(gl,T>1.72)
        dz=6.6-10*max(0,T-.55)**2 if T>.55 else 6.6; dp.location=(0,-1.1,max(3.0,dz)); dp.scale=(.42,)*3; dp.hide_render=T>hit-.12 or T<.3; sp.burst(q+.1,(0,-1.5,3.2),2.4,3.0)
        for i,o in enumerate(sk): u=(T-3.4)/.6; a=i*.785; R=1.6+.9*ease(u); o.location=(math.cos(a)*R,-1.0,1.9+math.sin(a)*R); o.hide_render=not 0<u<1; o.scale=(max(.01,1-u)*1.6,)*3
        dk.location=(1.25+.1*w,-1.6,.78+.04*math.sin(T*4)); z=ease(T/5); camset(cam,(-.8+.8*z,-14.2+1.0*z,3.1),(.1,0,2.75),(0,-1.4,2.2))
    return f
def boat():
    g=empty('boat'); M=clay; b=ball('hull',(1.6,.75,.75),M('red','#d8352e'),g,(0,0,.2),shape=lambda p:Vector((p.x,p.y,min(p.z,.12)))); rbox('dk',(2.6,1.0,.12),M('tabl','#c98a4b'),g,(0,0,.28),bev=.05); t=Tube('ms',.07,M('wood2','#a8622f'),g,n=2); t.update([(-.55,0,.3),(-.55,0,3.6)])
    mesh('sail',[(-.45,-.03,3.5),(-.45,-.03,1.0),(1.4,-.03,1.0),(-.45,.06,3.5),(-.45,.06,1.0),(1.4,.06,1.0)],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],M('white','#f7f3ea'),g,smooth=False); return g
def s13():
    seaside(); IT=items(); b=Benny(); bt=boat(); dk=inst(IT['duck'],(.75,-.25,.95),(0,0,.1),1.25); dk.parent=bt; ph=phonein(IT,.95); ph.parent=b.root; cam=camera(46,9)
    def f(t,k):
        T=t-SH['s13'][0]; w=math.sin(T*2.4); up=ease((T-.75)/.35); tr=ease((T-.55)/.5); tn=kf(T,(0,.55),(.55,.55),(1.05,.92)); rh=kf(T,(0,(.36,-1.3,1.62)),(.45,(.36,-1.3,1.62)),(.95,(.9,-.75,1.25))); b.root.location=(-1.15+.33*tr,-1.2,0); b.root.rotation_euler=(0,0,tn)
        b.pose(hip=(0,0,1.0),rh=rh,lh=kf(T,(0,(-.36,-1.3,1.62)),(.55,(-.36,-1.3,1.62)),(.8,(-1.1,-1.1,2.2)),(1.15,(-.85,-1.1,3.45)),(1.9,(-.85,-1.1,3.45)),(2.1,(-1.6,-.5,3.5)),(9,(-1.6,-.5,3.5))),head=(kf(T,(0,.45),(.5,.45),(.9,-.05)),.04*w,.38*tr),mouth='small' if T<.6 else 'grin',look=(0,-.6) if T<.55 else (.55,-.05),lhr=(0,.45*math.sin((T-2.1)*10)*(T>2.1),0),lid=(.35,.35) if T<.5 else (0,0),hair=.1+.08*w*tr,sq=1+.012*w,k=k,browh=.08*tr)
        wp=kf(T,(1.9,0.),(2.2,1.),(3.7,1.)); b.root.location.x+=.12*math.sin((T-2.1)*5)*(T>2.1)*.4; bt.location=(1.0+.3*T,19,-2.6+.12*math.sin(T*2.2)); bt.rotation_euler=(0,.07*math.sin(T*2.2+1),0); bt.scale=(1.35,)*3; dk.rotation_euler=(0,.22*math.sin(T*9)*wp,.1); dk.location=(.75,-.25,.95+.3*abs(math.sin(T*9))*wp); q=ease((T-.45)/.5); ph.location=(rh[0]-.36*(1-q),rh[1]-.12-.1*q,rh[2]+.36-.5*q); ph.rotation_euler=(-.55*(1-q)+1.3*q,0,math.pi)
        z=ease(T/3.8); camset(cam,(.4-.2*z,-14.0+1.1*z,3.9),(.35,0,2.95),(0,-1,3.0) if T<1.2 else (.5,4,2.0))
    return f
def s14():
    seaside(); IT=items(); b=Benny(); M=clay; dk=inst(IT['duck'],(1.65,-1.3,0),(0,0,.1),1.05); mg=empty('mag'); rg=inst(IB().torus(.62,.1,'#ffc02e',(0,0,0),UP).done('ring'),(0,0,0),(0,0,0),1.); rg.parent=mg; h=Tube('mh',.11,M('red','#d8352e'),mg,n=2); h.update([(.44,0,-.46),(1.05,0,-1.15)]); cam=camera(46,3.4)
    def f(t,k):
        T=t-SH['s14'][0]; w=math.sin(T*2.4); a=back(T/.45); lk=kf(T,(0,(0,0)),(.7,(0,0)),(.95,(-.5,.1)),(1.35,(-.5,.1)),(1.6,(.5,.1)),(2.0,(.5,.1)),(2.2,(0,0))); m=ease((T-.35)/.35); wn=T>2.35
        b.root.location=(0,-.3,0); b.pose(hip=(0,0,1.0-.9*(1-a)),lean=.28*a,lh=(-1.05,-1.0,1.5),rh=(1.1,-1.75-.1*m,kf(T,(0,1.2),(.35,1.2),(.7,2.42))),head=(-.24*a,.10*w*(not wn),0),mouth='small' if not wn else 'grit',look=lk,brow=(.6,-1) if not wn else (-1,-1),browh=.1,lid=(.25,0) if not wn else (0,0),eye=1.05,k=k,sq=1+.012*w,hair=.12)
        b.eyes[1].scale=(1.05+.55*m,1,1.05+.55*m); mg.location=(.42,-2.05,kf(T,(0,1.9),(.35,1.9),(.7,3.32))+.0); mg.rotation_euler=(-.1,0,.12); show(mg,T>.35)
        dk.location=(1.5,-1.6,kf(T,(0,-1.4),(1.2,-1.4),(1.5,1.15),(1.6,1.02))); dk.rotation_euler=(0,.05*w,kf(T,(0,-.2),(2.35,-.2),(2.55,.35))); z=ease(T/3.2); camset(cam,(0,-10.6+1.0*z,3.2),(.15,0,3.3),(0,-1.5,3.2))
    return f
