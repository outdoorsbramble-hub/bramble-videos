from sets5 import *
SH={'s1':(0,2.7),'s2':(2.7,5.9),'s3':(5.9,8.2),'s4':(8.2,10.6),'s5':(10.6,13.9),'s6':(13.9,15.7),'s7':(15.7,19.1),'s8':(19.1,21.2),'s9':(21.2,22.55),'s10':(22.55,26.5),'s11':(26.5,28.4),'s12':(28.4,32.6),'s13':(32.6,35.4),'s14':(35.4,36.65),'s15':(36.65,39.4),'s16':(39.4,42.7),'s17':(42.7,45.4),'s18':(45.4,47.35),'s19':(47.35,51.0),'s20':(51.0,55.8),'s21':(55.8,58.2)}
lin=lambda x:max(0,min(1,x))
def flap(k,a=1.,i=0): return a*math.sin(k*2.2+i*1.7)
def fly(b,t,k,z,big=1.,sp=0.):
    "Benny held up in the air by the sound: hair and arms streaming upwards, cheeks flapping"
    w=math.sin(t*4.2); b.root.location=(.12*w,0,z); b.root.rotation_euler=(0,.10*w+sp,0)
    b.pose(hip=(0,0,1.0),lean=.16,lh=(-1.55,-.35,2.75+.16*flap(k)),rh=(1.55,-.35,2.75+.16*flap(k,1,1)),lf=(-.85,-.35,.45+.14*flap(k,1,2)),rf=(.85,-.35,.45+.14*flap(k,1,3)),lfr=(.7,0,-.3),rfr=(.7,0,.3),mouth='scream',cheek=1.55+.22*flap(k,big,1),eye=1.14,pup=.62,look=(0,-.65),brow=(-1,-1),browh=.2,hair=1.15,head=(.16,.06*w,0),belly=1+.07*flap(k,1,2),sq=1.05+.03*flap(k),k=k)
def s1():
    P=concert(True,4); b=Benny(); W=Woofer(1.95,(0,-.2,.62),(.30,0,0)); R=Rings(4,r=.055); sp=Speakers([(-3.6,1.6,.5),(-3.6,1.6,1.6),(-3.6,1.6,2.7),(3.6,1.6,.5),(3.6,1.6,1.6),(3.6,1.6,2.7)],1.1); area((0,-3,.6),(0,0,4),2.4,260,(1,.55,.75)); cam=camera(44,5)
    def f(t,k):
        jump(P,t); p=beat(t,6); W.update(p); sp.update(9,0,0,t=t,amp=.1); R.update(t,2.6,.35,2.5,1.0,1.9,at=(0,-.2,.62))
        fly(b,t,k,kf(t,(0,1.65),(.35,2.1),(2.7,2.2))+.16*p,1.)
        z=ease(t/2.7); j=.05*p; camset(cam,(j*math.sin(k*9),-13.6+.7*z,3.2+j*math.cos(k*7)),(0,0,4.2),(0,-.6,4))
    return f
PYR=[(-1.5+i*1.0,.9,.5) for i in range(4)]+[(-1.0+i,.9,1.5) for i in range(3)]+[(-.5+i,.9,2.5) for i in range(2)]+[(0,.9,3.5)]
def s2():
    park(); b=Benny(); sp=Speakers([(1.35,-.5,.8)],1.6,-.18); R=Rings(3,r=.05); cam=camera(46,3.6); N=[num('♪','#ffd23c',.8)] if 0 else []
    def f(t,k):
        T=t-SH['s2'][0]; n=math.sin(math.pi*t/BT); q=ease((T-.5)/.4); sp.update(T,-.12,.1,3.,t=t,amp=.07); b.root.location=(-.95,0,0)
        R.update(t,1.7,.1,1.5,.25,.66,at=(1.25,-1.0,.72),rot=(math.pi/2,0,-.18),show_=T>.45)
        b.pose(hip=(.06*n*q,0,1.0-.05*abs(n)*q),lh=(-1.05,-.45,1.25+.18*n*q),rh=kf(T,(0,(1.0,-.4,1.1)),(.5,(1.0,-.4,1.1)),(.85,(.95,-.75,2.0)))[:2]+(kf(T,(.5,1.1),(.85,2.0))+.12*n*q,),rf=(.3,-.05,.2+.12*max(0,n)*q),mouth=pick(T,(0,'o'),(.35,'smile'),(1.0,'grin')),look=kf(T,(0,(.7,-.4)),(.9,(.7,-.4)),(1.1,(0,0))),head=(.08*abs(n)*q,.10*n*q,kf(T,(0,.25),(.9,.25),(1.15,.0))),brow=(.2,.2),browh=.07,k=k)
        z=ease(T/3.2); camset(cam,(.1,-12.4+.5*z,3.3),(.1,0,3.0),(0,-.8,2.6))
    return f
def s3():
    park(); b=Benny(); sp=Speakers([(x*1.0,y,z) for x,y,z in PYR],1.0); ord_=[0,1,2,3,4,5,6,7,8,9]; cam=camera(46,6)
    for i,p in enumerate(PYR): sp.p[i]=Vector(((-1)**i*2.28,-.6,.50+(i//2)*1.0))
    def f(t,k):
        T=t-SH['s3'][0]; n=math.sin(math.pi*t/BT); sp.update(T,-.05,.085,6.,t=t,amp=.05,order=ord_); bl=ease((T-.9)/.3); b.root.location=(0,-2.0,0)
        b.pose(hip=(.10*n,0,.98-.07*abs(n)),lean=.05,lh=(-1.05,-.7,1.5+.5*max(0,n)),rh=(1.05,-.7,1.5+.5*max(0,-n)),mouth='grin',look=kf(T,(0,(0,.6)),(.6,(0,0))),head=(.05,.14*n,0),brow=(.3,.3),browh=.09,hair=.10+.12*beat(t),lf=(-.35,-.05,.2+.18*max(0,-n)),rf=(.35,-.05,.2+.18*max(0,n)),k=k)
        z=ease(T/2.3); camset(cam,(.5-.5*z,-14.2+.3*z,3.7),(0,0,3.05),(0,-1.6,2.6))
    return f
W10=[(x,1.6,z) for x,_,z in wall(10,10,.655,(0,0,.36))]
def s4():
    park(); b=Benny(); sp=Speakers(W10,.62,alt=lambda i:(i%10+i//10)%2); cam=camera(46,7); r=random.Random(2); od=[(i//10)*10+((i*7)%10) for i in range(100)]
    def f(t,k):
        T=t-SH['s4'][0]; sp.update(T,.02,.0105,6.5,t=t,amp=.06,order=od,fall=.26); p=beat(t); go=T>.75; b.root.location=(0,-2.3,0)
        b.pose(hip=(0,0,1.0-.04*p),lean=.10*go,lh=kf(T,(.6,(-1.0,-.4,1.1)),(1.0,(-1.25,-.7,1.5))),rh=kf(T,(.6,(1.0,-.4,1.1)),(1.0,(1.25,-.7,1.5))),mouth=pick(T,(0,'o'),(1.1,'grit')),look=kf(T,(0,(0,.7)),(.7,(0,.7)),(1.0,(0,0))),eye=1.08,pup=.85,head=(kf(T,(0,-.12),(.7,-.12),(1.,.06)),0,0),brow=(-.5,-.5),browh=.12,hair=.25+.25*p,cheek=1.,k=k,sq=1-.03*p)
        z=ease(T/2.4); camset(cam,(.6-.6*z,-14.6+.4*z,3.9),(0,0,3.35),(0,-1.4,3))
    return f
def s5():
    park(); b=Benny(); sp=Speakers(W10,.62,alt=lambda i:(i%10+i//10)%2); cam=camera(46,6)
    def f(t,k):
        T=t-SH['s5'][0]; sp.update(9,0,0,t=t,amp=.06); a=ease(T/.8); w=math.sin(T*3.1)*a; w2=math.cos(T*3.1)*a; b.root.location=(.35*w,-2.6,0); b.root.rotation_euler=(0,-.20*w,0)
        b.pose(hip=(.12*w,0,.86-.05*abs(w)),lean=.12,twist=.10*w,lh=(-1.65,-.45,1.75-.75*w),rh=(1.65,-.45,1.75+.75*w),lf=(-.72,-.1,.2+.22*max(0,-w)),rf=(.72,-.1,.2+.22*max(0,w)),mouth='wavy',look=(.8*w2,-.35*w),eye=1.1,pup=.8,lid=(.18,.18),head=(.05,.24*w,.1*w2),brow=(-1,-1),browh=.10,hair=.25+.1*beat(t),cheek=1.05,k=k)
        camset(cam,(-1.0*w,-13.2,3.6),(0,-.5,3.05),(0,-2.6,3)); cam.rotation_euler.rotate_axis('Z',.20*w)
    return f
W40=[(x,3.6,z) for x,_,z in wall(25,40,.42,(0,0,-1.0))]
def s6():
    P=concert(False,wl=True); b=Benny(); sp=Speakers(W40,.40,alt=lambda i:(i%25+i//25)%2); cam=camera(44,8); od=[i//25*1 for i in range(1000)]; area((0,-5,10),(0,3.6,7),4,380,(1,.85,.95))
    def f(t,k):
        T=t-SH['s6'][0]; sp.update(T,-.12,.016,-9.,t=t,amp=.07,order=od,fall=.34); p=beat(t); b.root.location=(0,-2.0,0); q=ease((T-.5)/.3)
        b.pose(hip=(0,-.15*q,1.0),lean=.24*q,lh=(-1.35,-.95*q-.2,2.0*q+1.0*(1-q)+.08*flap(k)),rh=(1.35,-.95*q-.2,2.0*q+1.0*(1-q)+.08*flap(k,1,1)),mouth='scream' if T>.45 else 'o',cheek=1.,eye=1.16,pup=.65,look=(0,0),head=(-.10*q,.03*flap(k),0),brow=(-1,-1),browh=.18,hair=.55+.5*p,k=k,sq=1-.03*p)
        z=ease(T/1.8); camset(cam,(1.2-.8*z,-14.6-.6*z,2.6),(0,0,4.35),(0,-1.5,3)) 
    return f
HX=((-1.95,.4,.08,.92),(0,-1.1,0,1.08),(1.95,.5,-.06,.92)); HC=('#ff9f6b','#ffd166','#ff8fae')
def s7():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bg=[HairCell(4+i,HC[i%3]) for i in range(4)]; R=Rings(4,r=.022); bits=[ball('bt',.07,gloss('thr','#ffe04a',.4,1.6),None,seg=8,lmp=0) for _ in range(18)]; cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['s7'][0]; p=beat(t,4); g=ease((T-.9)/.5); R.update(t,2.2,-3,18,4.3,4.3,at=(0,3,4.4),rot=(-math.pi/2,0,0))
        for i,c in enumerate(C_):
            x,y,rz,sc=HX[i]; sn=lin((T-1.55-.25*abs(i-1))/1.0); sw=(.16+.34*g)*math.sin(math.pi*t/BT*1.0+i*.5)
            c.pose((x,y,0),(0,.05*math.sin(t*3+i),rz),1-.05*p,sw,sn,0,sc,look=(0,.75) if T>1.6 else (.2*math.sin(t*2+i),0),eye=1+.16*g,pup=1-.3*g,brow=-.9*g,browh=.12*g,mouth='smile' if T<.7 else ('wavy' if T<1.7 else 'open'),mo=(.8,.75))
        for i,c in enumerate(bg): c.pose((-3.2+i*2.1,4.6+(i%2)*.7,-.2),(0,0,0),1-.05*p,.3*math.sin(math.pi*t/BT+i),lin(T-1.5),0,.8,mouth='wavy',eye=1.1)
        for i,o in enumerate(bits): u=T-1.62-.06*i; a=i*2.4; o.hide_render=not 0<u<.6; o.location=(HX[i%3][0]+math.cos(a)*(.4+1.3*u),-1.2-.5*u,3.75+(i%4)*.12+2.4*u-6*u*u)
        z=ease(T/3.4); camset(cam,(.5-.8*z,-12.6+1.3*z,4.0),(0,0,2.75),(0,-1,3.4))
    return f
def s8():
    P=concert(False,wl=True); b=Benny(); sp=Speakers(W40,.40,alt=lambda i:(i%25+i//25)%2); cam=camera(50,2.4); wl=[ball('cot',(.36,.36,.36),clay('cotn','#fff6ea',bump=1.),b.head,(sx*1.24,-.08,-.03),seg=24,lmp=.16) for sx in(-1,1)]
    def f(t,k):
        T=t-SH['s8'][0]; sp.update(9,0,0,t=t,amp=.07); w=math.sin(T*3.4); e=back(T/.3); b.root.location=(0,-2.0,0)
        for i,o in enumerate(wl): o.scale=(e,)*3
        b.pose(hip=(0,0,1.0),lh=(-1.38,-.45,2.22+.05*w),rh=(1.38,-.45,2.22-.05*w),mouth=pick(T,(0,'small'),(.7,'wavy')),look=kf(T,(0,(-.8,0)),(.7,(-.8,0)),(.95,(.8,0)),(1.5,(.8,0)),(1.7,(0,0))),lid=(.35,.05) if T<1.5 else (0,0),head=(0,.12*w,.10*w),brow=(-.6,.5),browh=.08,hair=.3,cheek=1.,k=k)
        z=ease(T/2.1); camset(cam,(0,-11.2+.7*z,3.5),(0,0,3.3),(0,-2.9,3.2))
    return f
def s9():
    desert(); b=Benny(); n=1; r=random.Random(1); pos=[];rot=[]
    for j in range(34):
        y=-3.4+j*1.12; m=int(5+j*1.15)
        for i in range(-m,m+1):
            x=i*1.05+(j%2)*.5
            if abs(x)<1.15 and y<1.6: continue
            pos.append((x,y,.46+max(0,(y-8)*.10)))
    sp=Speakers(pos,.92,alt=lambda i:i%2); cam=camera(40,9); rk=[int((p[1]+3.4)*2.2) for p in pos]
    def f(t,k):
        T=t-SH['s9'][0]; sp.update(T,-.45,.012,-1.5,t=t,amp=.07,order=rk,fall=.25); b.root.location=(0,-1.2,0); p=beat(t)
        b.pose(hip=(0,0,1.0),lh=(-.98,-.35,2.42),rh=(.98,-.35,2.42),mouth='scream',cheek=1.,eye=1.15,pup=.6,look=(.7*math.sin(T*5),0),head=(0,.05*flap(k),.25*math.sin(T*5)),brow=(-1,-1),browh=.16,hair=.6+.4*p,k=k,sq=1-.04*p)
        z=ease(T/1.35); camset(cam,(0,-11.2-3.2*z,5.0+2.6*z),(0,1.5,2.7),(0,-1.2,2.6))
    return f
def s10():
    earhall(); C_=[HairCell(i,HC[i]) for i in range(3)]; bg=[HairCell(4+i,HC[i%3]) for i in range(4)]; cam=camera(46,4.5); F_=[]
    for i in range(3): F_.append([ball('ftl',(.06,.06,.36),clay('hhair','#fff0c9'),None,seg=10) for _ in range(3)])
    def f(t,k):
        T=t-SH['s10'][0]; tint(tuple('hcell'+HC[i]+str(i) for i in range(3)),'#8d93ab',.92*ease((T-.5)/1.4)) 
        tint(tuple('hcell'+HC[i%3]+str(4+i) for i in range(4)),'#7f86a0',.92*ease((T-.2)/1.2))
        for i,c in enumerate(C_):
            x,y,rz,sc=HX[i]; w=ease((T-.45-.38*(i if i<2 else 2))/.75); sg=(-1,0,1)[i]; c.pose((x,y,-.35*w*sc),(.12*w,(.16*sg+(.10 if i==1 else 0))*w,rz),1-.20*w+.015*math.sin(t*2+i),.10*math.sin(t*2.4+i)*(1-w),1,w,sc,look=(0,-.5*w),lid=.06+.94*ease((w-.55)/.4),eye=1.05-.05*w,brow=-1,browh=.1,mouth='open' if w<.35 else 'sad',mo=(.6,.5))
            for j,o in enumerate(F_[i]): u=T-1.0-.38*i-.25*j; o.hide_render=u<0; o.location=(x+(j-1)*.55+.22*math.sin(u*3+j),y-.9,max(.35,4.0*sc-1.5*u)); o.rotation_euler=(.4,1.2+.5*math.sin(u*3+j)*(o.location.z>.36),j)
        for i,c in enumerate(bg): w=ease((T-.2-.15*i)/.8); c.pose((-3.2+i*2.1,4.6+(i%2)*.7,-.2-.4*w),(0,.2*w*(-1)**i,0),1-.2*w,0,1,w,.8,mouth='sad',lid=w)
        z=ease(T/3.95); camset(cam,(-.4+.5*z,-12.2+.6*z,3.9),(0,0,2.7-.25*z),(0,-1,2.6))
    return f
def s11():
    lane(); c=Chicken(); sp=Speakers([(-2.35,.9,.9),(-2.35,.9,2.7),(-2.35,.9,4.5),(2.35,.9,.9),(2.35,.9,2.7),(2.35,.9,4.5)],1.75); cam=camera(48,3.6); area((0,-8,5),(0,0,3),3,300,(1,.95,.88)); fl=[ball('ftl2',(.10,.03,.2),clay('chw','#fff4e2'),None,seg=10) for _ in range(9)]
    def f(t,k):
        T=t-SH['s11'][0]; sp.update(9,0,0,t=t,amp=.10); n=math.sin(math.pi*t/BT); p=beat(t,3.5); 
        c.pose((0,-1.2,0),(0,.06*n,.12*n),1.45,1-.06*p,head=(.42*p-.05,.10*n,0),hy=-.28*p,hz=-.10*p,beak=.8*p,flap=.35+.45*abs(n),shades=T>-1,step=(.22*max(0,n),.22*max(0,-n)),look=(0,0))
        for i,o in enumerate(fl): u=(T*.6+i*.11)%1; a=i*2.4; o.location=(math.cos(a)*(1.5+.6*u),-1.6+.6*math.sin(a),4.6-4*u); o.rotation_euler=(u*5,i,u*3)
        z=ease(T/1.9); camset(cam,(0,-12.4+.8*z,2.9),(0,0,2.95),(0,-2,3))
    return f
def s12(second=False):
    g=xray(); b=Benny(); L=[Lung(sx) for sx in(-1,1)]; sp=Speakers([(x_,-.2,z_) for x_ in(-2.62,2.62) for z_ in(.72,2.12,3.52)],1.36); rbox('step',(2.6,1.0,1.1),clay('stage','#7a4a8f'),None,(0,.3,.55)); pf=puff(12,'#d8ecff',.22,5); cam=camera(46,4.5); hl=ball('hole',(.09,.05,.09),clay('mouthin','#5a1018',var=0,bump=.1),None,seg=14)
    def f(t,k):
        T=t-SH['s13' if second else 's12'][0]; n=flap(k); p=beat(t,4); w=math.sin(T*3)
        if not second:
            g_=ease(T/.8)*(1-ease((T-2.95)/.3)); lk=T-2.95; q=ease(lk/1.1); jx=.11*n*g_
            sp.update(9,0,0,t=t,amp=.14*(lk<.0)+.05); g.location=(0,-1.25,1.95+.07*flap(k,1,3)*g_)
            b.root.location=(jx,.1,1.12); b.pose(hip=(0,0,1.0),lh=(-1.22,-1.35,2.28+.04*n*g_),rh=(1.22,-1.35,2.28-.04*n*g_),mouth=pick(T,(0,'wavy'),(.6,'grit'),(2.95,'o')),cheek=1.+.0*n,eye=1.08+.12*(lk>0),pup=1-.3*(lk>0),look=(0,-.7) if T>.5 else (0,0),brow=(-1,-1),browh=.12,hair=.2+.3*p*g_+.4*(lk>0),head=(.10,.06*n*g_,0),k=k)
            for i,sx in enumerate((-1,1)):
                if i==0: sc=(1.02+.16*n*g_); L[0].pose((-.64+jx,-1.62,1.86),sc*.88,1+.12*flap(k,1,2)*g_,(0,.05*n*g_,0),look=(.0,0) if lk<.2 else (.9,0),eye=1.05+.15*(lk>0),mouth='wavy' if lk<0 else 'open',mo=(.6,.6),brow=-.7,browh=.08)
                else: s_=1.02-.16*n*g_-.52*q; L[1].pose((.64+jx+(.10*math.sin(k*2.6)*(0<lk<1.2)),-1.62,1.86-.26*q),s_*.88,1-.12*q,(0,.10*math.sin(k*1.9)*(0<lk<1.2)-.1*q,0),look=(0,.6),eye=1.05+.2*(0<lk<.8),lid=.06+.5*q,mouth='wavy' if lk<0 else ('open' if q<.9 else 'sad'),mo=(.5,.8),brow=-1,browh=.10)
            hl.hide_render=lk<0; hl.location=(.90-.16*q,-2.06,2.30-.37*q)
            for i,(o,a,h,v) in enumerate(pf.o): u=(max(0,lk)*1.7+i/12)%1; o.hide_render=lk<0; o.location=(.95+1.3*u,-2.15-.5*u,2.35+1.2*u+.35*h*u); o.scale=(.3+1.1*u*(1-u)*2,)*3
        else:
            sp.update(9,0,0,t=0.45,amp=0); e=ease((T-.15)/.9); pl=back((T-.35)/.25) if T>.35 else 0; hl.hide_render=True; [setattr(o[0],'hide_render',True) for o in pf.o]; g.location=(0,-1.25,1.95); up=ease((T-1.0)/.35)
            b.root.location=(0,.1,1.12); b.pose(hip=(0,0,1.0),lh=(-1.22,-1.35,2.28),rh=(1.22+.25*up,-1.35+.3*up,2.28+.75*up),mouth=pick(T,(0,'wavy'),(1.0,'smile')),look=kf(T,(0,(0,-.7)),(.9,(0,-.7)),(1.1,(0,0))),lid=(0,0) if not 1.6<T<1.8 else (1,1),brow=(-.5,-.5) if T<1. else (.1,.1),browh=.08,head=(.08*(1-up),.05*w,0),hair=.05,k=k)
            br=.03*math.sin(T*3.2); L[0].pose((-.64,-1.62,1.86),.90+br,1.,look=(.8,0) if T<1.2 else (0,0),mouth='smile',eye=1.05); L[1].pose((.64,-1.62,1.60+.26*e),.44+.46*e+br,.9+.1*e,look=(-.5,.1) if T<1.2 else (0,0),lid=.06,mouth='wavy' if T<1. else 'smile',pl=pl,brow=-.3)
        z=ease(T/4.2); camset(cam,(.3-.5*z,-13.6+(.5*z if not second else 1.0),3.6),(0,0,3.1),(0,-1.6,2.8))
    return f
def s13(): return s12(True)
def s14():
    space(); P=Planet(); b=Benny(); cam=camera(46,16); mk=[]; b.root.scale=(.40,)*3
    def f(t,k):
        T=t-SH['s14'][0]; P.update((0,0,2.05),t*.35,t,lin((T+.35)/.95)); p=beat(t); n=flap(k); b.root.location=(0,-.3,4.42+.10*p)
        b.pose(hip=(0,0,1.0),lh=(-1.0,-.35,2.42),rh=(1.0,-.35,2.42),mouth='scream',cheek=1.,eye=1.15,pup=.6,brow=(-1,-1),browh=.16,hair=.6+.4*p,head=(0,.08*n,0),lf=(-.35,-.05,.2+.3*max(0,n)),rf=(.35,-.05,.2+.3*max(0,-n)),k=k)
        z=ease(T/1.25); camset(cam,(0,-13.4+.9*z,4.3),(0,0,4.2),(0,-2,3.4))
    return f
def s15():
    canal(); D_=Drum(); R=Rings(4,'#7fe8ff',.045); cam=camera(38,5); bt=1.98; fl=[ball('sprk',.09,gloss('zap','#ffe04a',.4,1.5),None,seg=8,lmp=0) for _ in range(16)]; fc=Face(None,(0,2.5,3.9),1.15,clay('drum','#ffd9b8'),gap=.62,browc='#b8705a')
    def f(t,k):
        T=t-SH['s15'][0]; h=T-bt; g=lin(T/bt); th=(T/.42)%1; push=(.25+.75*g)*math.sin(math.pi*2*th)*(1. if h<0 else 0)+.35*g; bu=0 if h<0 else back(h/.2)*.92
        D_.update(push if h<0 else 0,bu,t); R.update(T,3.0+1.6*g,-9.5,2.6,2.2,2.6,at=(0,0,3.7),rot=(-math.pi/2,0,0),show_=h<.1)
        fc.r.location=(0,3.1+1.7*push*.95-.12,3.9); show(fc.r,h<0)
        if h<0: fc.pose(look=(0,0),eye=1.05+.35*g,pup=1-.4*g,brow=-1,browh=.1+.1*g,mouth='wavy' if T<1.0 else 'open',mo=(1+.3*g,1.+.2*g))
        for i,o in enumerate(fl): a=i*.3927; o.hide_render=not 0<h<.45; o.location=(math.cos(a)*(1+5*max(0,h)),2-6*max(0,h),3.7+math.sin(a)*(1+5*max(0,h)))
        j=.10*math.exp(-max(0,h)*5)*(h>0)+.02*g; z=ease(T/2.75); camset(cam,(j*math.sin(k*9),-9.8+.9*z,3.9+j*math.cos(k*7)),(0,3,3.55),(0,2.4,3.7))
    return f
def s16():
    sea,P,ring=volcano(); g=boat(); S_=[Sailor(i,i) for i in range(3)]; cam=camera(46,9); hts=[S_[i].h.children[-1] for i in range(0)]
    def f(t,k):
        T=t-SH['s16'][0]; w=math.sin(T*2.4); sea.update(-1.5,t*.45,.28); smoke(P,t+2); hit=T-1.0; u=T/1.0; r=.8+22*max(0,u)**1.5; ring.update([(r*.62*math.cos(j*math.pi/16),30-r*1.15,5.2-r*.05+r*.62*math.sin(j*math.pi/16)) for j in range(33)]); ring.o.hide_render=T<.05 or r>30
        sh=max(0,hit); q=ease(hit/.22); kick=math.exp(-sh*3)*(hit>0); g.rotation_euler=(.05*math.sin(T*1.7)-.10*kick,.05*w,0); g.location=(0,0,.10*w)
        for i,s in enumerate(S_):
            x=(-1.75,0,1.75)[i]; s.pose((x,-.35-.35*(i==1)-.25*q,.05+.10*w+.05*w*x),(.0+.16*q,.05*w+.05*flap(k,1,i)*q,(.25,0,-.25)[i]),1.05,q,flap(k,1,i)*q,look=((-.2,.3) if hit<0 else (0,0)),eye=1.0+.22*q,pup=1-.35*q,brow=-1*q,browh=.12*q,mouth='smile' if hit<0 else 'open',mo=(.9,.6+.6*q),lid=.06)
        z=ease(T/3.3); camset(cam,(-.5+.7*z,-12.6+.4*z,4.0),(0,0,3.35),(0,-1,2.4))
    return f
PL=[(sx*2.25,1.2+.5*(k%2),5.55-1.95*k) for k in range(4) for sx in(-1,1)]+[(-.85,.6,-.75),(.85,.9,-.75)]
def s17():
    space(); P=[Planet(.92,110,.30) for _ in PL]; b=Benny(); b.root.scale=(.62,)*3; cam=camera(46,9); r=random.Random(3); n=26; Q=[]; m=gloss('ring#7fe8ff','#7fe8ff',.35,.9); area((0,-6,4),(0,0,3),3,300,(1,.9,.85))
    for i in range(n): a=2*math.pi*i/n; t_=Tube('sg',.075,m,None,n=3); t_.update([(0,0,-.19),(.012,0,0),(0,0,.19)]); Q.append((t_.o,a,r.uniform(.8,2.2),r.uniform(-5,5)))
    def f(t,k):
        T=t-SH['s17'][0]; p=beat(t,5); g=ease(T/1.6); h=T-1.78
        for i,(o,q) in enumerate(zip(P,PL)):
            e=back((T+.25-.07*i)/.28) if T+.25>.07*i else .001; o.update((q[0]*(1.25-.25*min(1,e))+.05*flap(k,1,i)*g*(h<0),q[1],q[2]),t*.5+i*1.3,t); o.g.scale=(max(.001,e)*(1+.05*p),)*3
        j=.05*flap(k)*g*(h<0); b.root.location=(j,-.6,1.35+.12*math.sin(T*3)); b.root.rotation_euler=(0,.06*math.sin(T*2.2),0)
        b.pose(hip=(0,0,1.0),lh=(-1.0,-.35,2.42),rh=(1.0,-.35,2.42),lf=(-.45,-.25,.35+.08*flap(k,1,2)),rf=(.45,-.25,.35+.08*flap(k,1,3)),lfr=(.4,0,0),rfr=(.4,0,0),mouth='grit' if T<1.3 else ('scream' if h<.25 else 'o'),cheek=1.,eye=1.16,pup=.55,brow=(-1,-1),browh=.17,hair=1.05 if h<0 else 1.05-.7*ease(h/.3),head=(.02,.06*flap(k)*(h<0),0),k=k)
        R_=1.32+.10*p+.12*g*math.sin(k*2.4)*(h<0); c=Vector((0,-1.0,3.1))
        for o,a,v,w in Q:
            u=max(0,h); rr=R_+1.6*u*v; o.location=c+Vector((math.cos(a)*rr,-.8*u,math.sin(a)*rr-2.6*u*u)); o.rotation_euler=(u*w,-a+u*w*.6,0); L=2*math.pi*R_/n/.38; o.scale=(1,1,L*1.03); o.hide_render=T<.12
        z=ease(T/2.7); s_=.06*math.exp(-max(0,h)*5)*(h>0); camset(cam,(s_*math.sin(k*9),-14.4+.6*z,3.3),(0,0,3.75),(0,-.6,3))
    return f
NX,NZ=15,17
def s18():
    M=clay; rbox('bk',(24,.4,24),M('airb','#2b3f8f'),None,(0,3.2,4)); A=[]; r=random.Random(4); BL=M('air1','#62cfff',rough=.35); B2=M('air2','#a5e6ff',rough=.35); [A.append((ball('air',.30,(BL,B2)[(i+j)%2],None,seg=20,lmp=.015),(i-(NX-1)/2)*.62,-1.5+j*.62,r.uniform(-.05,.05))) for i in range(NX) for j in range(NZ)]
    F_=[(Face(None,(0,0,0),.36,BL,gap=.46),i*NZ+j) for i,j in((4,10),(10,6),(7,8),(10,11),(4,5))]; [setattr(A[n][0],'scale',(1.55,)*3) for _,n in F_]; world('#5a78d8',.6); area((-4,-8,9),(0,0,3),3,900,(1,.9,.78)); area((5,-7,3),(0,0,3),4,380,(.75,.85,1)); cam=camera(46,6)
    def f(t,k):
        T=t-SH['s18'][0]; a=kf(T,(0,.22),(.95,1.0)); ph=2*math.pi*T/.62 if T<1.05 else 2*math.pi*1.05/.62+.10*math.sin(T*50)*0; L=4.0; K=2*math.pi/L; sh=.03*flap(k)*(T>1.05)
        for o,x,z,d in A: o.location=(x+a*.62*math.sin(K*x-ph)*1.02+sh,d,z+.12)
        for F__,n in F_: o,x,z,d=A[n]; o.location.y=-.45; F__.r.location=o.location+Vector((0,-.42,0)); F__.pose(eye=1.+.3*a,pup=1-.35*a,brow=-a,browh=.12*a,mouth='smile' if a<.45 else ('open' if T<1.05 else 'wavy'),mo=(.8,.7))
        camset(cam,(0,-13.2+.6*ease(T/1.95),3.4),(0,0,3.35),(0,-.6,3.3))
    return f
def s19():
    P=concert(True,4); b=Benny(); W=Woofer(1.95,(0,-.2,.62),(.30,0,0)); R=Rings(4,r=.055); sp=Speakers([(-3.6,1.6,.5),(-3.6,1.6,1.6),(-3.6,1.6,2.7),(3.6,1.6,.5),(3.6,1.6,1.6),(3.6,1.6,2.7)],1.1); area((0,-3,.6),(0,0,4),2.4,260,(1,.55,.75)); cam=camera(44,6); t0=2.38; dome=ball('dome',1,gloss('blast','#fff1c4',.5,2.2),None,seg=48,lmp=.05); rg=Rings(1,'#ffffff',.10); cl=puff(26,'#fff1dc',.55,8); bits=[(inst(SPK(i%2),(0,0,-50),(0,0,0),.6),random.Random(i).uniform(0,6.28),random.Random(i+50).uniform(2,5)) for i in range(16)]
    def f(t,k):
        T=t-SH['s19'][0]; h=T-t0; p=beat(t,6) if T<1.2 else 0; q=ease((T-1.2)/1.0)*(h<0); jump(P,t,.35 if T<1.2 else 0.)
        W.update(p-1.5*q+(1.6*math.exp(-max(0,h)*6) if h>0 else 0)); sp.update(9,0,0,t=t,amp=.1*(T<1.2)); R.update(t,2.6,.35,2.5,1.0,1.9,at=(0,-.2,.62),show_=T<1.15)
        if h<0:
            z0=kf(T,(0,2.15),(1.15,2.2),(1.55,.72),(3,.72))
            if T<1.3: fly(b,t,k,z0+.16*p)
            else:
                e=ease((T-1.45)/.3); b.root.location=(0,0,z0-.05*q); b.root.rotation_euler=(0,0,0); b.pose(hip=(0,0,1.0-.12*(1-e)),lh=(-1.2,-.5,1.35),rh=(1.2,-.5,1.35),mouth='wavy' if T>1.75 else 'o',look=kf(T,(1.45,(0,0)),(1.75,(0,-1.)),(2.15,(0,-1.)),(2.25,(0,0))),head=(kf(T,(1.45,0.),(1.75,.30),(2.15,.30),(2.25,0.)),0,0),brow=(-1,-1),browh=.14,eye=1.12,pup=.7,hair=.25,k=k)
        else:
            v=h; b.root.location=(.25*v,-.2,.8+13*v-2.5*v*v); b.root.rotation_euler=(0,1.8*v,0); b.pose(hip=(0,0,1.0),lean=.1,lh=(-1.2,-.4,.3),rh=(1.2,-.4,.3),lf=(-.45,-.1,-.15),rf=(.45,-.1,-.15),mouth='scream',cheek=1.6,eye=1.2,pup=.5,brow=(-1,-1),browh=.22,hair=0,sq=1.25-.2*min(1,v),k=k)
        u=max(0,h); dome.hide_render=not 0<h<.34; dome.location=(0,.3,.1); s_=.6+13*u; dome.scale=(min(2.6,s_),min(2.4,s_),s_*.75)
        rr=1.5+15*u; o=rg.o[0]; o.hide_render=h<0 or rr>16; o.location=(0,0,.5); o.scale=(rr,rr,1.6)
        cl.update(h if h>0 else -1,(0,-.2,1.0),4.2,1.5)
        for o,a,v_ in bits: o.hide_render=h<0; o.location=(math.cos(a)*(1.8+v_*u),math.sin(a)*(1.4+v_*u*.8),.6+(3+v_)*2.0*u-8*u*u); o.rotation_euler=(u*7+a,u*5,u*6)
        for g,d,z in P:
            if h>0: g.rotation_euler=(-.75*ease(h/.18),0,0)
        j=.28*math.exp(-u*3.5)*(h>0)+.03*q*flap(k); z=ease(T/3.65); up=2.4*ease((h-.05)/.7)*(h>0); camset(cam,(j*math.sin(k*9),-13.6,3.2+j*math.cos(k*7)),(0,0,4.1+up*.5),(0,-.6,4))
    return f
def s20():
    hill(); b=Benny(); m=muffs(b); cam=camera(46,4); N_=[]; mug=inst(IT['mug'],(0,0,0),(0,0,0),.55) if 'IT' in globals() else None
    def f(t,k):
        T=t-SH['s20'][0]; w=math.sin(T*2.2); on=ease((T-2.35)/.35); b.root.location=(-.75,-1.2,-.42); sit=(0,.0,.62); th=T<2.2
        m.location=(0,0,1.7*(1-on)); m.scale=(1,)*3; show(m,on>.02)
        lh=kf(T,(0,(-1.1,-.5,1.0)),(1.95,(-1.1,-.5,1.0)),(2.3,(-1.3,-.35,3.1)),(2.75,(-1.42,-.25,2.0)),(3.2,(-1.42,-.25,2.0)),(3.6,(-1.1,-.5,.85))); rh=kf(T,(0,(1.25,-.8,2.0)),(1.95,(1.25,-.8,2.0)),(2.3,(1.3,-.35,3.1)),(2.75,(1.42,-.25,2.0)),(3.2,(1.42,-.25,2.0)),(3.6,(1.1,-.5,.85)))
        if th: rh=(rh[0]+.16*math.sin(T*6),rh[1],rh[2])
        b.pose(hip=sit,lean=-.05,lh=lh,rh=rh,lf=(-.5,-1.25,.12),rf=(.5,-1.25,.12),lfr=(-1.1,0,-.2),rfr=(-1.1,0,.2),mouth=pick(T,(0,'grin'),(2.0,'small'),(2.9,'smile')),look=(0,0) if T<3.4 else (0,.2),lid=(0,0) if T<3.5 else (.75,.75),brow=(.1,.1),browh=.05,head=(-.04,.05*w,0),hair=.05,k=k,sq=1+.012*w)
        z=ease(T/4.8); camset(cam,(.5-.6*z,-13.0+.6*z,3.3),(0,0,2.75),(0,-1.6,2.4))
    return f
def s21():
    lane(); c=Chicken(); b=Benny(); chickenhat(b); sp=Speakers([(-2.9,1.6,.9),(-2.9,1.6,2.7),(-2.9,1.6,4.5),(2.9,1.6,.9),(2.9,1.6,2.7),(2.9,1.6,4.5)],1.75); cam=camera(46,4); area((0,-8,5),(0,0,3),3,260,(1,.95,.88)); e_=ball('egg',(.3,.3,.4),clay('eggc','#ffd9a8'),None,seg=24)
    def f(t,k):
        T=t-SH['s21'][0]; sp.update(9,0,0,t=t,amp=.10); n=math.sin(math.pi*t/BT); p=beat(t,3.5); eg=T>1.45; q=ease((T-1.45)/.2)
        c.pose((1.35,-1.5,0),(0,.06*n,-.10),1.02,1-.06*p,head=(.40*p-.05,.1*n,.45*q),hy=-.24*p,hz=-.08*p,beak=.8*p,flap=.3+.4*abs(n),shades=1,step=(.2*max(0,n),.2*max(0,-n)))
        w_=abs(n); b.root.location=(-.95,-.6,.45*q*abs(math.sin((T-1.45)*8))*(T<1.85)); b.pose(hip=(0,0,.92-.08*p),lean=.10+.12*p*(1-q),lh=(-.95-.2*w_,.1,1.75+.35*w_),rh=(.95+.2*w_,.1,1.75+.35*w_),elb=.6,mouth='grin' if not eg else 'o',eye=1+.2*q,look=(0,0) if not eg else (.3,-1.),head=(.22*p*(1-q)+.12*q,.08*n*(1-q),0),brow=(.2,.2),browh=.06+.14*q,lf=(-.38,-.05,.2+.15*max(0,n)*(1-q)),rf=(.38,-.05,.2+.15*max(0,-n)*(1-q)),k=k)
        d=T-1.5; e_.hide_render=d<0; e_.location=(-.75+.0*d,-1.35-.35*min(1,max(0,d)*3),max(.36,.95-9*max(0,d)**2)+.16*abs(math.sin(d*11))*math.exp(-max(0,d)*4)*(d>.25)); e_.rotation_euler=(0,.25*math.sin(d*9)*math.exp(-max(0,d)*2),0)
        z=ease(T/2.4); camset(cam,(.0,-13.0+.6*z,3.1),(0,0,2.9),(0,-1.4,2.6))
    return f
