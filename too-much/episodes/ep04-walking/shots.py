from sets3 import *
SH={'s1':(0,2.6),'s2':(2.6,5.6),'s3':(5.6,9.2),'s4':(9.2,14.2),'s5':(14.2,16.9),'s6':(16.9,23.2),'s7':(23.2,26.5),'s8':(26.5,29.2),'s9':(29.2,33.2),'s10':(33.2,38.2),'s11':(38.2,43.4),'s12':(43.4,46.2),'s13':(46.2,50.4),'s14':(50.4,56.0)}
def pop(T,t0,a=1.,d=.22): return a*back((T-t0)/d) if T>t0 else 0.
PTH=[(0,-14),(.1,-7),(0,-2),(.2,1.5)]
def snake():
    p=list(PTH)
    for r in range(10): W_=3.0+.27*r; d=1 if r%2==0 else -1; p+=[(-d*W_*.92,4.75+1.12*r),(0,4.95+1.12*r),(d*W_*.92,5.15+1.12*r)]
    return p
def hundred(fn):
    P=[]
    for r in range(10):
        W_=3.0+.27*r; d=1 if r%2==0 else -1
        for i in range(10): x=-d*W_*.95+d*W_*1.9*i/9; y=5.2+1.12*r+.2*(i/9-.5); P.append((x,y,fn(x,y)))
    return P
def night(b): torch(b); return stick(b.root)
def tired(b,ph,T,k,look=(0,0),lid=(.42,.36),mouth='wavy',**o):
    p=walk(ph,.4,.22,.98,.35,.9); sw=math.sin(2*math.pi*ph); a=dict(lean=.16,head=(.02,.10*sw,.06*sw),mouth=mouth,look=look,lid=lid,brow=(-.9,-.9),hair=.15,k=k,sq=.97+.02*math.sin(4*math.pi*ph)); a.update(p); a.update(o); b.pose(**a)
def s1():
    fn,mo=moor(); ribbon(snake(),1.3,fn,clay('pathn','#c9b28f',scale=.6,bump=.8),.13); b=Benny(); st=night(b); st.hide_render=True; show(st,False); G=Duck(); cam=camera(46,6); kl=area((0,-6,4),(0,0,3),2.5,260,(1,.86,.62)); gl=area((3.5,1,7),(1,6,5),3,700,(1,.88,.55))
    def f(t,k):
        y=1.6-1.55*t; ph=t/1.05; b.root.location=(-.95,y,0); tired(b,ph,t,k,look=(0,.05),lid=(.3,.24),lh=(-.95,-1.15,1.75+.12*math.sin(t*4)),rh=(.95,-1.15,1.75-.12*math.sin(t*4)),mouth='wavy' if t>.9 else 'o')
        q=t/.95; dy=y+4.6; dx=1.35; G.pose(loc=(dx,dy,fn(dx,dy)-.25+.12*abs(math.sin(q*math.pi))),rot=(.03,.07*math.sin(q*2*math.pi),-.12),sc=1.5,step=q,beak=.12+.5*max(0,math.sin((t-.25)*5))*(t<1.0),look=(-.45,-.45),lid=.1+.9*(1.5<t<1.63),flap=.25*max(0,math.sin((t-.25)*5))*(t<1.0),head=(.10,.05*math.sin(q*2*math.pi),-.12),pup=1.15)
        kl.location=(0,y-6,4); gl.location=(3.5,y,7.5); camset(cam,(.35-.35*t/2.6,y-12.9+.5*t/2.6,3.2),(0,y,4.0),(-.9,y-1,3))
    return f
def s2():
    fn,mo=moor(); ribbon(snake(),1.3,fn,clay('pathn','#c9b28f',scale=.6,bump=.8),.13); b=Benny(); torch(b); G=Duck(); cam=camera(50,5); kl=area((-1,-7,4),(0,0,3),2.5,300,(1,.86,.62)); gl=area((4,-2,7),(1,3,4),3,700,(1,.88,.55))
    def f(t,k):
        T=t-SH['s2'][0]; w=math.sin(T*2.4); b.root.location=(-1.0,0,0); lean=ease((T-.35)/1.1); b.pose(hip=(0,0,1.),lean=.08,lh=(-.9,-.7,1.0),rh=kf(T,(0,(.95,-.6,1.0)),(1.9,(.95,-.6,1.0)),(2.25,(1.0,-1.2,2.35))),rhr=(0,.4*math.sin(T*11)*(T>2.2),0),look=kf(T,(0,(0,0)),(1.45,(0,0)),(1.65,(.95,.15)),(2.1,(.95,.15)),(2.3,(0,0))),lid=(.4,.34) if T<1.45 else (.12,.08),mouth=pick(T,(0,'wavy'),(1.5,'small'),(2.2,'wavy')),brow=(-.8,-.8),browh=.1*(T>1.5),head=(0,.05*w,.10*(1.6<T<2.2)),hair=.15+.25*(1.5<T<2.0),k=k,sq=1+.012*w)
        y=5.2-2.3*lean; G.pose(loc=(1.95-.1*lean,y,fn(1.5,y)-.9*lean-.1),rot=(.10*lean,-.10*lean,-.20),sc=1.5,look=kf(T,(0,(-.6,-.5)),(2.15,(-.6,-.5)),(2.35,(0,-.1))),lid=.12+.88*(.9<T<1.02 or 2.5<T<2.62),beak=.1+.55*max(0,math.sin((T-2.35)*10))*(2.35<T<2.66),head=(.16*lean,.12*lean,-.10),flap=.2*max(0,math.sin((T-2.3)*9))*(T>2.3),pup=1.15)
        camset(cam,(.2,-12.4+.7*ease(T/3),3.0),(.05,0,3.35),(-1,-1,3))
    return f
def s3():
    lane(); b=Benny(); st=stick(b.root); F_=Flags([(1.55,.9,.0)],1.5); S1=Sheep((-2.05,2.6,0),.35,.95,1); S2=Sheep((-1.0,6.2,0),-.2,.95,2); cam=camera(46,4.5)
    def f(t,k):
        T=t-SH['s3'][0]; y=2.4-1.05*T; ph=T/.95; b.root.location=(-.35,y,0); p=walk(ph,.5,.34,1.0,.5); p['rh']=(1.0,-.85-.25*math.cos(2*math.pi*ph),1.55); b.pose(**p,mouth='grin',look=kf(T,(0,(0,.1)),(.75,(0,.1)),(.95,(.85,.15)),(1.7,(.85,.15)),(1.9,(0,0))),head=(-.05,.07*math.sin(2*math.pi*ph),kf(T,(0,0.),(.75,0.),(1.0,.25),(1.7,.25),(1.95,0.))),lid=(1,1) if 2.6<T<2.75 else (0,0),browh=.06,hair=.1,k=k)
        st.location=p['rh']; st.rotation_euler=(.25*math.cos(2*math.pi*ph),0,0); F_.update(T,.55,.1,k); a=ease((T-.3)/3); S1.pose(head=(0,0,.25-.5*a),look=(.8,.1),chew=T*8,lid=.3,pup=1.1); S2.pose(head=(0,0,.3),look=(.3,0),chew=T*8+1.5,lid=.42)
        camset(cam,(.5-.5*T/3.6,y*.55-13.4,3.4),(.1,y*.55,3.05),(-.3,y-1,3))
    return f
def s4():
    fn,leaves=forest(); b=Benny(); st=stick(b.root); lg=Tube('log',.42,clay('trunk','#8a5630'),None,n=3); lg.update([(-.6,3.7,.55),(1.4,3.7,.75),(3.9,3.7,.9)]); ball('lgm',(.44,.44,.44),clay('birch','#fbf1e2'),None,(-.62,3.7,.55),seg=20)
    F_=Flags([(.42+.64*i,3.6,1.04+.07*i) for i in range(5)],.74); cam=camera(46,4.5); red=[Tube('rl',.05,gloss('zap','#ffe04a',.4,1.5),b.root,n=3) for _ in range(5)]
    def f(t,k):
        T=t-SH['s4'][0]; leaves(t); F_.update(T,.4,.2,k); s0=2.55; T1=min(T,s0); y=2.2-1.0*T1; ph=T1/1.05; b.root.location=(-1.3+.2*ease((T-s0)/.3),y,0)
        if T<s0: p=walk(ph,.45,.3,1.0,.45); p['rh']=(1.0,-.85,1.5); b.pose(**p,mouth=pick(T,(0,'smile'),(1.7,'small')),look=kf(T,(0,(0,.05)),(.5,(.7,0)),(1.5,(.7,0)),(1.8,(0,-.6))),head=(0,.06*math.sin(2*math.pi*ph),0),brow=(0,0) if T<1.7 else (-.5,-.5),k=k); st.location=p['rh']; st.rotation_euler=(.2*math.cos(2*math.pi*ph),0,0)
        else:
            q=T-s0; hp=(q*1.9)%1; h=.42*math.sin(math.pi*min(1,hp/.62))*(hp<.62)*(q<2.1); up=ease(q/.2); wn=math.sin(q*5); b.pose(hip=(.05,0,1.0+h),lean=.12,twist=.06*wn,rf=(.62,-1.1*up,.2+.75*up+h),rfr=(-.25*up,0,1.25*up),lf=(-.18,-.05,.2+h),lh=(-1.2,-.5,2.0+.25*wn+h),rh=(.42,-1.25,1.55+h),mouth='grit',cheek=1.,brow=(-1,-1),browh=.06,eye=1.08,pup=.8,look=(.25,-.6) if q<1.4 else (0,0),lid=(0,0) if q>.25 else (1,1),head=(.12,-.06*wn,-.12),hair=.3+.3*math.exp(-q*3),sq=1-.05*(hp>.62),knee=.1,k=k); st.location=(-.0,-9,-9)
        for i,o in enumerate(red):
            on=T>s0 and ((T-s0)*1.9)%1<.35; a=-.9+i*.9; R=.62; c=Vector((.75,-1.5,1.0+(h if T>=s0 else 0))); o.update([c+Vector((math.sin(a)*R,0,math.cos(a)*R)),c+Vector((math.sin(a+.12)*R*1.3,0,math.cos(a+.12)*R*1.3)),c+Vector((math.sin(a)*R*1.6,0,math.cos(a)*R*1.6))]); o.o.hide_render=not on
        z=ease(T/5); camset(cam,(.4-.5*z,-13.6+.9*z,3.3),(.1,0,3.05),(-1.2,y-1,3))
    return f
def s5():
    w=shoebox(); To=Toes(); Bl=Blister(); F_=Flags([(-1.32+.74*i,-4.6,-.32) for i in range(5)],.52); cam=camera(46,5)
    def f(t,k):
        T=t-SH['s5'][0]; F_.update(9,0,.1,k); rub=math.sin(T*13)*(T<.62); w.location=(2.82-.12*(T<.62)+.35*ease((T-.62)/.3),-.2,1.5+.42*rub); g=pop(T,.55,1.,.42); q=max(0,T-.55); wb=.07*math.exp(-q*2.2)*math.sin(q*17); tl=T>.6
        for i in range(5):
            s_=math.sin(T*2.6+i); far=(4-i); lk=(.95,.35) if tl else (0,-.1+.1*s_)
            if i==4: To.pose(4,dx=-.06*(T<.62)+.03*rub,ry=-.05*(T<.62),sq=1-.12*ease(q/.3),look=(.0,.0) if not tl else (.0,.95),brow=-1,mouth='wavy' if not tl else 'full',eye=1.1,lid=0 if tl else (.9 if rub>0 else .3))
            else: To.pose(i,dx=-.10*ease((q-.1)/.35)*(i>1)*(i-1),ry=-.045*ease((q-.1)/.35)*i,dz=.03*s_+.18*math.sin(math.pi*min(1,max(0,(q-.05*far)/.3))),look=lk,brow=-.6*tl,mouth='smile' if not tl else ('open' if q<1.0 else 'full'),mo=(.8,.8),eye=1.0+.15*tl,lid=.1)
        Bl.pose(loc=(To.x[4]+.32,-.62,1.22),sc=.86*g,sq=1+wb,rot=(0,.05*math.sin(T*3)*tl,0),wave=T*9,mouth='open' if .75<T<1.85 else 'smile',mo=(.9,.6+.45*abs(math.sin(T*11))),look=kf(T,(0,(0,0)),(1.75,(0,0)),(1.95,(-.9,-.1))),eye=1.05,brow=.0,browh=.08,lid=.0)
        z=ease(T/2.7); camset(cam,(.3+.2*z,-13.6+1.0*z,2.7),(.42+.12*z,0,1.95),(.6,-1,2))
    return f
def s6():
    fn=mountain(); b=Benny(); F_=Flags([(-3.42+.75*i,5.7,4.4) for i in range(10)],.86); ld=rbox('ledge',(9.6,1.3,2.65),clay('rk1','#a7a0b0',bump=1.),None,(0,5.9,3.17),bev=.3,seg=5,lmp=.14); ft=[Foot(-1,b.root),Foot(1,b.root)]; W_=clay('white','#f7f3ea'); fly=[]
    for sx in(-1,1):
        f=empty('fsh'); ball('sh',(.24,.38,.2),W_,f,(0,-.14,.02),shape=lambda p:Vector((p.x,p.y,max(p.z,-.55)+.05))); rbox('sole',(.46,.74,.1),clay('short','#d8352e'),f,(0,-.14,-.12),bev=.05); fly.append(f)
    sg=empty('sg'); rbox('sb',(2.05,.16,.98),clay('sgw','#fff3d6'),sg,(0,0,0),bev=.09,seg=4); rbox('se',(2.2,.12,1.12),clay('red','#d8352e'),sg,(0,.05,0),bev=.1,seg=4); a=num('+½','#d8352e',1.05,sg); a.location=(0,-.12,0); pf=puff(12,'#fff3e2',.28); cam=camera(46,5)
    def f(t,k):
        T=t-SH['s6'][0]; F_.update(T,.35,.1,k); bt=2.35; q=T-bt; on=q>0; w=math.sin(T*2.6); sw=1+.75*ease((T-1.35)/.95); tr=.05*math.sin(k*2.7)*ease((T-1.5)/.6)*(not on); big=0
        if on: big=kf(T,(bt,.6),(bt+.14,2.25),(bt+.26,1.85),(bt+.4,2.0),(4.35,2.0),(4.75,1.16),(4.85,1.25),(9,1.2))
        gx=1.0+.45*(big>1.6)*1 if 0 else kf(T,(0,.62),(1.35,.62),(bt,.95),(bt+.2,1.5),(4.35,1.5),(4.8,1.05)); fz=kf(T,(0,.75),(bt,.72),(bt+.2,.25),(4.35,.25),(4.8,.62)); fy=-1.45; b.root.location=(0,0,0)
        b.pose(hip=(0,.15,1.22+.12*math.exp(-abs(q)*9)*on),lean=-.06,lf=(-gx,fy,fz),rf=(gx,fy,fz),lfr=(-1.15,0,-.12),rfr=(-1.15,0,.12),knee=.05,lh=kf(T,(0,(-1.15,.0,1.1)),(bt,(-1.15,.0,1.1)),(bt+.15,(-1.5,-.3,3.3)),(3.3,(-1.5,-.3,3.3)),(3.6,(-1.15,0,1.1))),rh=kf(T,(0,(1.15,.0,1.1)),(bt,(1.15,.0,1.1)),(bt+.15,(1.5,-.3,3.3)),(3.3,(1.5,-.3,3.3)),(3.6,(1.15,0,1.1))),mouth=pick(T,(0,'smile'),(1.4,'small'),(1.75,'grit'),(bt,'scream'),(3.35,'wavy'),(4.8,'small'),(5.35,'smile')),look=kf(T,(0,(0,.1)),(1.2,(0,.1)),(1.45,(0,-.8)),(bt,(0,-.8)),(bt+.1,(0,-.5)),(3.3,(-.7,-.6)),(3.9,(.7,-.6)),(4.8,(0,-.7)),(5.4,(0,0))),eye=1.+.2*(bt<T<3.3),pup=1-.35*(bt<T<3.3),brow=(-.8,-.8) if 1.4<T<4.9 else (0,0),browh=.12*(bt<T<3.3)+.04,head=(kf(T,(0,-.02),(1.2,-.02),(1.5,.14),(bt,.14),(bt+.12,-.08),(3.4,.06)),.04*w,0),hair=.1+.7*math.exp(-max(0,q)*1.5)*on,sq=1+.01*w,cheek=1.,k=k)
        for i,o in enumerate(b.shoe): o.scale=(sw+tr,)*3; show(o,not on)
        for i,F in enumerate(ft): s=(-1,1)[i]; show(F.r,on); F.pose((s*gx,fy-.15,fz-.25-.10*big),max(.01,big),T,(-.12,s*.20*(big>1.5)+s*.08,0))
        for i,o in enumerate(fly): s=(-1,1)[i]; o.location=(s*(1.0+2.6*q),fy-1.4*q,1.0+5.8*q-7*q*q); o.rotation_euler=(q*9,q*7*s,0); o.scale=(1.75,)*3; show(o,0<q<1.1)
        pf.update(q,(0,-1.7,1.0),2.6,.5); sg.location=(0,-2.75,.78); v=pop(T,4.62,1.,.26); sg.scale=(max(.001,v),)*3; show(sg,v>.01); sg.rotation_euler=(-.12,.04*w,0)
        z=ease(T/6.3); sh=.14*math.exp(-max(0,q)*6)*math.sin(q*42)*on; camset(cam,(-.4+.5*z,-13.6+.7*z,3.3+sh),(0,0,3.35+sh),(0,-1.2,2.5))
    return f
def s7():
    P,conf=finish(); b=Benny(); pos=[]
    for i in range(13): pos+=[(-2.55,-1.0+1.15*i,0),(2.55,-1.0+1.15*i,0)]
    F_=Flags(pos,.92,flip=[-1,1]*13); rb=[Tube('rbn',.09,clay('red','#d8352e'),None,n=4) for _ in(0,1)]; cam=camera(46,6)
    def f(t,k):
        T=t-SH['s7'][0]; F_.update(T,.2,.045,k); conf(T,1.05); y=kf(T,(0,4.8),(1.75,-.9),e=lambda x:x); ph=T/.72; br=1.05; b.root.location=(0,y,0); jl=ease((T-1.95)/.3)
        for i,g in enumerate(P): g.location.z=.1+.28*abs(math.sin(T*6+i*1.3)); g.rotation_euler=(0,.1*math.sin(T*6+i),0)
        if T<1.85: p=walk(ph,.5,.36,1.0,.5); p['lh']=(-1.1,-.4,3.6+.15*math.sin(T*9)); p['rh']=(1.1,-.4,3.6-.15*math.sin(T*9)); b.pose(**p,mouth='grin',look=(0,.1),head=(-.16,0,0),browh=.08,hair=.2,k=k)
        else:
            q=T-1.85; w=math.sin(q*13); b.pose(hip=(.16*w*jl,0,1.0-.18*jl),twist=-.10*w*jl,lf=(-.42,-.05,.2),rf=(.42,-.05,.2),lfr=(0,0,.45*jl),rfr=(0,0,-.45*jl),knee=.32,lh=kf(q,(0,(-1.1,-.4,3.6)),(.35,(-1.35,-.6,1.7))),rh=kf(q,(0,(1.1,-.4,3.6)),(.35,(1.35,-.6,1.7))),mouth=pick(q,(0,'grin'),(.15,'small'),(.5,'wavy')),look=(0,-.7) if q>.2 else (0,0),brow=(-1,-1) if q>.15 else (0,0),eye=1.1,browh=.08,hair=.2,head=(.08*jl,.08*w*jl,0),k=k)
        for i,r_ in enumerate(rb):
            s=(-1,1)[i]; yy=1.3
            if T<br: r_.update([(s*2.5,yy,1.9),(s*1.6,yy,1.82),(s*.8,yy,1.78),(0,yy,1.78)])
            else: u=min(1,(T-br)/.5); r_.update([(s*2.5,yy,1.9),(s*(2.3+.2*u),yy-.8*(1-u),1.9-.7*u),(s*(1.7+.8*u),yy-1.3*(1-u),1.9-1.2*u),(s*(1.1+1.5*u),yy-1.6*(1-u),2.0-1.85*u)])
        z=ease(T/3.3); camset(cam,(0,-13.8+1.5*z,7.6-1.3*z),(0,.4,3.45+.05*z),(0,y-.8,3))
    return f
def s8():
    inleg(); m=Muscle(); cam=camera(46,5); th=[.75,1.15,1.5,1.8]
    def f(t,k):
        T=t-SH['s8'][0]; tr=[ease((T-x)/.12) for x in th]; j=sum(math.exp(-(T-x)*8)*(T>x) for x in th); pl=[pop(T,2.05+.12*i,1.,.18) for i in range(4)]; n=sum(T>x for x in th); w=math.sin(T*3)
        m.pose(loc=(0,0,-.05),rot=(0,.05*w+.05*j*math.sin(T*30),0),sq=1+.03*w-.05*j,tears=tr,plaster=pl,t=T,look=((0,0),(-.8,.5),(.8,-.6),(-.8,-.7),(.8,.5))[n] if T<2.0 else (0,-.2),eye=1.+.18*(n>0),pup=1-.3*(n>0),brow=-.9 if n else .2,browh=.1*(n>0),mouth='smile' if n==0 else ('open' if j>.35 else 'wavy'),mo=(.8,.8),lid=0.,hands=((-1.9,-1.1,2.3+.15*w),(1.9,-1.1,2.3-.15*w)) if n<3 else ((-1.75,-1.2,4.0+.1*w),(1.75,-1.2,4.0-.1*w)))
        z=ease(T/2.7); camset(cam,(-.5+.7*z,-12.9+.9*z,3.3),(0,0,3.2),(0,-1.2,3))
    return f
def s9():
    stairs(); b=Benny(); cam=camera(46,6); pf=puff(8,'#ffffff',.16); hs=[2.1,2.45,2.8,3.15]
    def f(t,k):
        T=t-SH['s9'][0]; z6=6*SH_; y6=5*SD-.45; tch=.95; zap=1.02<T<1.62; q=T-tch
        if T<1.75:
            tr=.03*math.sin(k*2.6); e=ease(T/tch); s_=ease((T-1.55)/.2); b.root.location=(.72*(1-s_),y6,z6)
            b.pose(hip=(.05+tr,0,1.0-.18*e+tr-.3*s_),lean=.02,lf=(-.34,-.05,.2),rf=(.36,-.05-1.0*e,.2+.25*math.sin(math.pi*e)-.6*e),rfr=(-.25*e,0,0),knee=.02,lh=(-1.15,-.5,1.9+.1*math.sin(T*5)),rh=(1.32,-.25,1.98),mouth='grit' if not zap else 'scream',cheek=1.,look=(0,-.75) if not zap else (0,0),eye=1.05+.2*zap,pup=1-.4*zap,brow=(-1,-1),browh=.04+.12*zap,lid=(0,0),hair=.15+.95*zap,head=(.14*(not zap)-.05*zap,0,.02*math.sin(k*2.9)*zap),sq=1+.07*zap*math.exp(-q*2),k=k)
        else:
            n=sum(T>=h for h in hs); u=0
            i0=n; prev=hs[n-1] if n else 1.75; nx=hs[n] if n<4 else 99
            u=ease((T-(nx-.24))/.24) if n<4 else 0; st=6-n-u; rz=(6-n-(u>.5))*SH_; arc=.18*math.sin(math.pi*u); qq=T-prev; y=(st-1)*SD-.45; z=(6-n)*SH_*(1-u)+(5-n)*SH_*u+arc; bmp=math.exp(-qq*9)*(n>0)
            b.root.location=(0,y,z); end=T>3.3; b.pose(hip=(0,.12,.36),lean=-.05,lf=(-.45,-1.25,-.25),rf=(.45,-1.25,-.25),lfr=(-.35,0,-.15),rfr=(-.35,0,.15),knee=.02,lh=(-1.2,-.1,.35+.5*bmp),rh=(1.2,-.1,.35+.5*bmp),mouth=pick(T,(0,'grit'),(2.05,'o'),(3.35,'wavy')),cheek=1.,look=(0,-.2) if not end else (0,0),lid=(1,1) if bmp>.45 else ((0,0) if not end else (.35,.3)),brow=(-1,-1),hair=.15+.6*bmp,sq=1-.17*bmp,eye=1.05,head=(.03+.1*bmp,.05*math.sin(T*3)*end,0),k=k); pf.update(qq if n else -1,(0,y+.45,(6-n)*SH_+.25),2.0,.3)
        if T<1.75: pf.update(-1,(0,0,0))
        z=ease((T-1.5)/2.0); camset(cam,(.5*(1-z),-11.2,6.9-2.7*z),(.25*(1-z),1.5,6.0-2.45*z),(0,b.root.location.y-1,b.root.location.z+2.2))
    return f
def s10():
    fn,mo=moor(); ribbon(snake(),1.15,fn,clay('pathn','#c9b28f',scale=.6,bump=.8),.13); F_=Flags(hundred(fn),.64,lamp=True); b=Benny(); st=night(b); cam=camera(46,16); kl=area((0,-9,5),(0,-3,2),2.5,330,(1,.86,.62)); area((0,2,11),(0,12,3),7,1500,(1,.82,.55))
    def f(t,k):
        T=t-SH['s10'][0]; F_.update(T,.3,.024,k); y=-2.6-.42*T; ph=T/1.25; b.root.location=(0,y,0); p=walk(ph,.4,.22,.98,.35,.9); p['rh']=(1.0,-.9,1.55); up=ease((T-2.9)/.3); tired(b,ph,T,k,rh=p['rh'],look=(0,-.1),lid=(.45,.4),mouth='wavy'); st.location=p['rh']; st.rotation_euler=(.2*math.cos(2*math.pi*ph),0,0)
        z=ease(T/5); camset(cam,(0,-17.2-.4*z,9.2-1.0*z),(0,4.6,4.45),(0,3,3))
    return f
def s11():
    fn,mo=moor(); ribbon(snake(),1.3,fn,clay('pathn','#c9b28f',scale=.6,bump=.8),.13); b=Benny(); st=night(b); FB=bushes([(-2.35,3.0,1.05),(2.4,2.1,1.0),(-3.2,6.6,1.25),(3.3,6.0,1.3),(1.35,8.4,1.0)],fn); cam=camera(48,5); kl=area((0,-7,4.5),(0,0,3),2.5,330,(1,.86,.62)); op=[2.95,3.25,3.5,3.7,3.85]
    def f(t,k):
        T=t-SH['s11'][0]; u=T/4.6; a=math.pi*(1.02-1.0*u); mo.location=(12.5*math.cos(a),42,4.5+13.5*math.sin(a)); y=1.3-.42*min(T,3.1); ph=min(T,3.1)/1.2; b.root.location=(0,y,0); al=T>3.15; p=walk(ph,.38,.2,.98,.35,.9); rh=(1.0,-.9,1.55); dz=ease(T/2.6)
        if not al: tired(b,ph,T,k,rh=rh,look=(0,-.15),lid=(.35+.42*dz*(.6+.4*math.sin(T*2.2)),.3+.45*dz*(.6+.4*math.sin(T*2.2))),mouth=pick(T,(0,'wavy'),(1.2,'o'),(2.1,'wavy')))
        else: tired(b,ph,T,k,rh=rh,lh=(-.95,-.8,1.5),look=kf(T,(3.15,(0,0)),(3.35,(-.95,.1)),(3.95,(-.95,.1)),(4.15,(.95,.1)),(9,(.95,.1))),lid=(0,0),mouth='small',eye=1.12,pup=.75,browh=.12,head=(-.03,0,kf(T,(3.15,0.),(3.35,-.2),(3.95,-.2),(4.2,.2))),hair=.45)
        st.location=rh; st.rotation_euler=(.2*math.cos(2*math.pi*ph)*(not al),0,0)
        for i,F in enumerate(FB): q=ease((T-op[i])/.16); F.pose(look=(-.5*(1 if F.r.parent.location.x>0 else -1),-.1),lid=1-q*.92-(.9*(4.55<T<4.65)),mouth='none' if q<.5 else ('smile' if i%2 else 'full'),eye=1+.12*q,browh=.05)
        z=ease(T/5.2); camset(cam,(-.4+.6*z,-13.2+.9*z,3.3),(0,0,3.2),(0,y-1,3))
    return f
def s12():
    fn,mo=moor(); mo.location=(-9.5,42,20); ribbon(snake(),1.3,fn,clay('pathn','#c9b28f',scale=.6,bump=.8),.13); b=Benny(); st=night(b); G=Duck(); cam=camera(48,7); area((0,-7,4.5),(0,0,3),2.5,330,(1,.86,.62)); gl=area((2,2,9),(1.3,8,5),4,10,(1,.86,.5))
    def f(t,k):
        T=t-SH['s12'][0]; r_=kf(T,(0,0.),(.2,0.),(1.0,1.08),(1.2,1.),(9,1.)); gl.data.energy=1500*r_; w=math.sin(T*2.2); gx,gy=1.35,8.0; G.pose(loc=(gx,gy,fn(gx,gy)-9.2+5.9*r_),rot=(0,.05*w,-.12),sc=2.15,look=(-.45,-.65) if T<1.9 else (0,-.35),lid=.1+.9*(1.42<T<1.52),beak=.08+.75*max(0,math.sin((T-1.95)*9))*(1.95<T<2.3),head=(.10,kf(T,(0,0.),(1.9,0.),(2.2,.22)),-.05),pup=1.2,browh=.05); rh=(1.0,-.9,1.55)
        al=T>.75; b.root.location=(-1.0,0,0); b.pose(hip=(0,0,.98),lean=.05,rh=rh,lh=kf(T,(0,(-.95,-.8,1.4)),(1.35,(-.95,-.8,1.4)),(1.65,(-1.25,-1.0,2.75))),lhr=(0,.35*math.sin(T*8)*(T>1.6),0),look=kf(T,(0,(.3,0)),(.7,(.3,0)),(.9,(.9,.85)),(1.6,(.9,.85)),(1.85,(0,0))),head=(kf(T,(0,0.),(.7,0.),(.95,-.1),(1.6,-.1),(1.85,0.)),0,kf(T,(0,0.),(.7,0.),(.95,.3),(1.6,.3),(1.85,.05))),mouth=pick(T,(0,'small'),(.85,'o'),(1.6,'wavy')),eye=1.05+.15*(.8<T<1.7),pup=.8 if .8<T<1.7 else 1,lid=(.4,.34) if T>1.75 else (0,0),brow=(-.7,-.7),browh=.12*(.8<T<1.7)+.03,hair=.25+.5*(.8<T<1.6),k=k,sq=1+.012*w); st.location=rh
        z=ease(T/2.8); camset(cam,(0,-13.6+.7*z,2.9),(.05,0,3.35),(-1,-1,3))
    return f
def s13():
    garden(); b=Benny(); IT=items(); M=clay; SK_=[inst(sock(c),(0,0,-9),(0,0,0),.95) for c in('#e8352c','#ffd23c','#3fb7f0','#ff7fb0','#5ddb6a','#ff8a3a','#8a62e0')]; Bl=Blister(); Ft=Foot(-1); cam=camera(46,4.5)
    rbox('ben',(2.6,1.2,.25),M('wood3','#c67a3f'),None,(.0,.4,.95),bev=.08); [rbox('bel',(.22,1.0,.9),M('wood2','#a8622f'),None,(x,.4,.42),bev=.06) for x in(-1.0,1.0)]; rbox('stl',(1.15,.95,.2),M('red','#d8352e'),None,(-1.35,-1.5,.72),bev=.09); [t.update([(x,y,.68),(x*1.06-.0,y*1.04,.0)]) for t,x,y in [(Tube('stll',.08,M('wood2','#a8622f'),None,n=2),-1.35+a,-1.5+c) for a in(-.42,.42) for c in(-.3,.3)]]
    tb=inst(IB().lathe([(0,0),(1.0,0),(1.08,.08),(1.3,.85),(1.38,.9),(1.38,.98),(1.24,.98),(1.15,.6),(0,.6)],'#3fb7f0',k=36).done('tub'),(1.35,-1.55,0),(0,0,0),1.); wt=ball('tw',(1.2,1.2,.06),W(),None,(1.35,-1.55,.78),seg=36,lmp=.02); r=random.Random(2); fo=[(ball('fo',r.uniform(.14,.3),gloss('foam','#ffffff',.3),None,seg=14,lmp=0),r.uniform(0,6.28),r.uniform(.5,1.05)) for _ in range(20)]; dk=inst(IT['duck'],(1.95,-2.1,1.1),(0,0,.1),.62); spk=[ball('sk',.1,gloss('spk','#ffd84a',.4,1.2),None,seg=12,lmp=0) for _ in range(8)]
    def f(t,k):
        T=t-SH['s13'][0]; w=math.sin(T*2.2); c0=.55; dt=.36
        n=0
        for i,o in enumerate(SK_): q=(T-c0-i*dt)/.24; x=-2.85+.9*i; v=back(q) if q>0 else 0; o.hide_render=q<=0; o.location=(x,3.15,LINEZ(x)); o.scale=(.9,.9,max(.01,.9*v)); o.rotation_euler=(0,.10*math.sin(T*3+i),0); n+=q>0
        s=.78
        for i in range(7): s-=.105*ease((T-c0-i*dt)/.3)
        gone=T>3.2; Bl.pose(loc=(-1.28,-2.0,1.35),sc=0 if gone else max(.05,s),rot=(0,.05*w,0),wave=T*8,up=1. if T<2.6 else 1,mouth='smile' if T<1.6 else 'full',look=(.3,.2) if T<1.5 else (0,0),lid=kf(T,(0,.05),(1.6,.2),(3.0,.85)),eye=1.)
        for i,o in enumerate(spk): u=(T-3.2)/.5; a=i*.785; R=.2+.8*ease(u); o.location=(-1.28+math.cos(a)*R,-2.3,1.5+math.sin(a)*R); o.hide_render=not 0<u<1; o.scale=(max(.01,1-u)*1.2,)*3
        Ft.pose((-1.35,-1.62,.92),1.25,T*.5+max(0,T-3.3)*2,(-.10,-.06,0)); b.root.location=(0,0,0); b.pose(hip=(0,.3,1.2),lean=.02,lf=(-1.3,-1.25,.9),rf=(1.15,-1.45,.62),lfr=(-1.1,0,0),knee=.05,lh=(-1.15,.25,1.15),rh=kf(T,(0,(1.15,.25,1.15)),(3.3,(1.15,.25,1.15)),(3.6,(1.2,-.8,2.9))),mouth=pick(T,(0,'wavy'),(1.3,'smile'),(3.25,'grin')),look=kf(T,(0,(-.7,-.5)),(1.6,(-.7,-.5)),(1.8,(.8,-.6)),(2.6,(.8,-.6)),(2.8,(-.7,-.5)),(3.4,(0,0))),head=(.05,.04*w,kf(T,(0,-.12),(1.6,-.12),(1.85,.2),(2.6,.2),(2.85,-.12),(3.4,0.))),brow=(.7,-.9) if 1.8<T<2.65 else (-.2,-.2),browh=.05,k=k,sq=1+.012*w); show(b.shoe[0],False); show(b.shoe[1],False)
        for i,(o,a,R) in enumerate(fo): o.location=(1.35+R*math.cos(a),-1.55+R*math.sin(a),.86+.03*math.sin(T*3+i))
        dk.location=(1.9+.08*w,-2.15,1.12+.03*math.sin(T*4)); dk.rotation_euler=(0,.05*w,kf(T,(0,.3),(1.9,.3),(2.3,-.55)))
        z=ease(T/4.2); camset(cam,(.5-.4*z,-14.4+.9*z,3.6),(.0,0,3.2),(-.3,-1.4,2.5))
    return f
def s14():
    lane(True); b=Benny(); G=Duck(); S1=Sheep((-2.15,-.9,0),.5,.85,3); sp=signpost([('HOME','#1f63d6',.62),('100','#d8352e',.8),('MILES','#1f63d6',.56)],(1.95,1.1,-.2),.08,2.35); pf=puff(22,'#fff3e2',.55); d2=puff(12,'#e8d3a8',.3,5); cam=camera(46,5)
    def f(t,k):
        T=t-SH['s14'][0]; bye=1.72; dr=3.2; lz=2.95; g=22; w=math.sin(T*2*math.pi/.8); on=T<bye; y=1.4-.55*min(T,bye); x0=-.25; hop=.10*abs(w)*on
        G.pose(loc=(x0+.30,y,hop),rot=(0,.05*w,.72),sc=1.15,step=T/.8,look=(0,0),lid=.1+.9*(.6<T<.72),beak=.1+.5*max(0,math.sin((T-1.0)*9))*(1.0<T<1.35),head=(0,-.04*w,-.25)); show(G.r,on)
        if on:
            for o in G.f.m.values(): show(o,False)
        top=(x0-.25,y+.8); H=lz+hop; fallen=max(0,T-dr); z=max(.38,H-g*fallen*fallen/2) if not on else H; land=dr+math.sqrt(2*(lz-.38)/g); dn=T>land; q=T-land
        by=kf(T,(0,top[1]),(bye,top[1]),(dr,top[1]),(land,.1)) if not on else top[1]
        b.root.location=(x0-.45,by,z-.38); hang=bye<T<dr
        b.pose(hip=(0,0,.38 if not dn else .38),lean=0,turn=.35*on,lf=(-.62,-.95,.1 if not dn else .18),rf=(.62,-.95,.1 if not dn else .18),lfr=(-.35-.5*dn,0,-.2),rfr=(-.35-.5*dn,0,.2),knee=.05,lh=(-.55,-1.0,.95) if on else (kf(T,(bye,(-.55,-1.0,.95)),(bye+.2,(-1.1,-.6,.9)),(dr,(-1.1,-.6,.9)),(dr+.12,(-1.4,-.3,2.6)),(land,(-1.4,-.3,2.6)),(land+.12,(-1.1,-.2,.3)))),rh=(1.15,-.5,2.75+.2*w) if on else (kf(T,(bye,(1.15,-.5,2.75)),(bye+.2,(1.1,-.6,.9)),(dr,(1.1,-.6,.9)),(dr+.12,(1.4,-.3,2.6)),(land,(1.4,-.3,2.6)),(land+.12,(1.1,-.2,.3)))),
          mouth=pick(T,(0,'grin'),(bye+.08,'small'),(dr,'scream'),(land,'grit'),(land+.45,'wavy')),cheek=1.,look=kf(T,(0,(0,0)),(bye+.1,(0,0)),(bye+.3,(0,-.95)),(2.55,(0,-.95)),(2.7,(0,0)),(land+.7,(0,0)),(land+.95,(.95,.1)),(land+1.4,(.95,.1)),(land+1.6,(0,0))),head=(kf(T,(0,0.),(bye+.1,0.),(bye+.3,.2),(2.55,.2),(2.7,0.)),.04*w*on,kf(T,(0,0.),(land+.7,0.),(land+.95,.3),(land+1.4,.3),(land+1.6,0.))),eye=1+.15*hang,pup=1-.25*hang,lid=(1,1) if 0<q<.14 else ((.35,.3) if q>1.5 else (0,0)),brow=(0,0) if on else (-.9,-.9),browh=.05+.1*hang,hair=.15+.8*(dr<T<land),sq=1-.22*math.exp(-max(0,q)*8)*math.cos(q*20)*dn,k=k)
        pf.update(T-bye,(x0+.3,y+.1,1.5),2.6,.6); d2.update(q,(x0-.45,1.7,.3),2.8,.5)
        S1.pose(head=(0,0,kf(T,(0,.55),(land,.5),(land+.3,.3),(land+1.15,.3),(land+1.4,-.35))),look=kf(T,(0,(.7,.6)),(dr,(.7,.6)),(land,(.7,0)),(land+1.15,(.7,0)),(land+1.4,(0,0))),chew=T*8*(T<bye or T>land+.6),lid=.1 if bye<T<land+.5 else .3,eye=1+.2*(bye<T<land+.5))
        z_=ease((T-land+.1)/.6); sh=.12*math.exp(-max(0,q)*7)*math.sin(q*42)*dn; camset(cam,(.2,-15.6+1.6*z_,3.9-.5*z_+sh),(.0,0,3.7-.95*z_+sh),(-.4,b.root.location.y-.9,3.4-1.4*z_))
    return f
