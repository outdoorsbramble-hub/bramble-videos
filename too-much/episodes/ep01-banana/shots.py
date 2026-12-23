def s1():
    h,roof=house(); show(roof,False); m=Mount(); b=Benny(); b.root.scale=(.62,)*3; cam=camera(42,5.6); bn=banana(b.hand[1],(0,-.05,.3),(0,-1.2,1.5),.62)
    r=random.Random(3); tl=[(rbox('ftile',(.56,.14,.56),clay('tile','#4b5270'),None,bev=.06,seg=2,sub=1),r.random(),r.uniform(0,6.28),r.uniform(2,5)) for _ in range(14)]
    def f(t,k):
        pk=8.6+.12*math.sin(t*9); m.update(t+3,pk,1,.09)
        for o,u,a,v in tl: tt=((t*.6+u)%1)*1.9; o.location=(math.cos(a)*v*tt,math.sin(a)*v*tt-1,5+7*tt-6*tt*tt); o.rotation_euler=(tt*6*u,tt*5,tt*3)
        w=math.sin(t*7); b.root.location=(.05*w,-.55,pk-1.02); b.root.rotation_euler=(0,.09*w,0)
        sc=t<1.35
        b.pose(hip=(0,0,1.0),lf=(-.55,-1.0,.75),rf=(.55,-1.0,.75),lfr=(-.5,0,-.3),rfr=(-.5,0,.3),knee=.1,cheek=1.45 if not sc else 1.1,belly=1.35,mouth='scream' if sc else 'full',brow=(-1,-1),browh=.1,eye=1.12+.05*w,pup=.62,look=(.5*math.sin(t*5),.2-.5*(t>1.6)),lh=(-1.35,-.3,2.5+.25*math.sin(t*11)),rh=(1.35,-.3,2.5-.25*math.sin(t*11)),hair=.35,k=k,head=(.12*(t>1.6),.1*w,0),sq=1+.04*math.sin(t*14))
        q=ease(t/2.6); camset(cam,(1.6-1.0*q,-19+6.5*q,3.2+4.0*q),(0,0,8.4+1.9*q),(0,-.5,9),36)
    return f
def s2():
    kitchen(); b=Benny(); cam=camera(50,2.8); M=clay
    rbox('tab',(3.6,1.7,.2),M('tabl','#c98a4b'),None,(0,-1.15,1.45),bev=.09); rbox('cl',(2.6,1.72,.05),M('cloth','#f7f3ea'),None,(0,-1.16,1.56),bev=.02)
    for i in range(-3,4): rbox('cs',(.16,1.74,.055),M('red','#d8352e'),None,(i*.37,-1.16,1.565),bev=.02,sub=1)
    for x in(-1.6,1.6): rbox('lg',(.2,.2,1.4),M('tabl','#c98a4b'),None,(x,-1.7,.7))
    pl=ball('plate',(.55,.42,.07),M('white','#f7f3ea'),None,(-.8,-1.35,1.62)); n=num('1','#3b3fd1',1.7)
    pb,st=peeled(b.hand[1]); pb.location=(0,-.08,.32); pb.scale=(.62,)*3; pb.rotation_euler=(-1.2,0,0)
    def f(t,k):
        t-=SH['s2'][0]; bite=.95; ch=t>bite+.17
        show(st[0],not t>bite+.08); show(st[1],t>bite+.08)
        rh=kf(t,(0,(1.15,-.9,2.5)),(.35,(1.1,-1.0,2.95)),(.7,(1.0,-1.1,2.9)),(bite,(.42,-1.42,2.02)),(bite+.25,(.95,-1.1,2.1))); c=math.sin(t*20)
        b.pose(hip=(0,.25,1.0),rh=rh,rhr=(.0,0,0),lh=kf(t,(0,(-.95,-.75,1.8)),(1.4,(-.95,-.75,1.8)),(1.65,(-1.3,-.7,2.75))),mouth=pick(t,(0,'grin'),(.72,'scream'),(bite+.12,'full'),(1.75,'smile')),cheek=1+(.35+.08*c)*ch,look=kf(t,(0,(.8,.5)),(.8,(.4,-.2)),(1.3,(0,0))),lid=(.0,.0) if not (1.05<t<1.6) else (1,1),brow=(.3,.3),browh=.1 if t<.8 else .04,head=(kf(t,(0,(-.1,)),(.8,(.12,)),(1.1,(.0,)))[0],.06*c*ch,.08),sq=kf(t,(0,1.),(.8,.95),(bite,1.05),(1.2,1.)),k=k,hair=.1)
        s=back(t/.3); n.scale=(s,)*3; n.location=(-1.25,.2,4.95); n.rotation_euler=(math.pi/2,.12+.03*math.sin(k*.9),.1)
        camset(cam,(.6-.5*t/2.2,-9.2+.8*t/2.2,3.1),(0,0,2.95),(0,-.7,2.8))
    return f
def s3():
    kitchen(); b=Benny(); cam=camera(46,3.2); n=num('10','#3b3fd1',1.6); r=random.Random(8); bs=[]
    Y=clay('peelY','#f6c51d',rough=.42,scale=1.6)
    for i in range(10):
        g=empty('pl'); g.location=(-2.1+.47*i+r.uniform(-.1,.1),-1.6+r.uniform(-.5,.5)-(.5 if 2<i<7 else 0),.1); g.rotation_euler=(0,0,r.uniform(0,6)); g.scale=(.62,)*3
        for j in range(4): a=j*math.pi/2; q=Tube('fp',.12,Y,g,n=3,radii=[1,1.2,.5]); q.update([(0,0,.32),(math.cos(a)*.35,math.sin(a)*.35,.22),(math.cos(a)*.8,math.sin(a)*.8,0)])
        ball('ste',.13,clay('stem','#7a4a1c'),g,(0,0,.4),seg=12); bs.append(g)
    def f(t,k):
        t-=SH['s3'][0]; g=kf(t,(0,1.15),(.9,1.3),(1.5,1.45),(1.75,2.0),(2.1,1.8),(2.4,2.15),(2.8,1.95),(3.1,2.35),(3.8,2.25)); rum=t>1.45; j=(math.sin(t*38) if rum else 0)
        g+=.05*j; x=g-1
        b.pose(hip=(.03*j,.3,1.05),belly=g,lean=-.12*min(1,x),mouth=pick(t,(0,'full'),(.85,'small'),(1.5,'o'),(1.95,'wavy'),(2.7,'grit'),(3.2,'wavy')),cheek=kf(t,(0,1.5),(.7,1.4),(.95,1.05),(2.9,1.05),(3.3,1.4)),look=kf(t,(0,(0,0)),(.9,(0,0)),(1.15,(0,-1)),(2.0,(0,-1)),(2.2,(0,.1)),(3.8,(0,.1))),lid=(.3,.3) if t<.9 else (0,0),brow=(-1,-1) if t>.9 else (0,0),browh=.12*(t>1.4),eye=1+.13*(t>1.45),pup=1-.3*(t>1.45),lh=(-.85-.35*x,-.45-.45*x,1.55+.03*j),rh=(.85+.35*x,-.45-.45*x,1.55-.03*j),lf=(-.45,0,.2),rf=(.45,0,.2),head=(.18*(.95<t<2.1),.05*j,0),sq=1+.03*j,k=k,hair=.25*rum)
        s=back(t/.3); n.scale=(s,)*3; n.location=(.95,1.2,5.9); n.rotation_euler=(math.pi/2,-.08+.03*math.sin(k*.9),0)
        for i,g0 in enumerate(bs): g0.location.z=.1+(.12*abs(math.sin(t*19+i)) if 1.5<t<3.3 else 0)
        z=ease(t/3.8); camset(cam,(-.7,-11.5+2.2*z,2.2),(0,0,3.05-.35*z),(0,-.6,2.4))
    return f
def s4():
    kitchen(); b=Benny(); cam=camera(44,4); n=num('10','#3b3fd1',1.5); S=C.scene
    bpy.ops.rigidbody.world_add(); rw=S.rigidbody_world; rw.substeps_per_frame=8; rw.solver_iterations=12; S.gravity=(0,0,-26)
    col=D.collections.new('rb'); S.collection.children.link(col); rw.collection=col; S.render.fps=24; rw.point_cache.frame_end=140; S.frame_end=140
    def body(o,typ,shape,**k):
        if o.name not in col.objects: col.objects.link(o)
        rb=o.rigid_body; rb.type=typ; rb.collision_shape=shape; rb.friction=.7; rb.restitution=.12; rb.collision_margin=.01; rb.use_margin=True
        for a,v in k.items(): setattr(rb,a,v)
    pas=[]
    def P(o): o.hide_render=True; body(o,'PASSIVE','CONVEX_HULL'); pas.append(o)
    m=clay('hid','#ffffff')
    P(rbox('gf',(12,12,.6),m,None,(0,0,-.3),lmp=0)); P(rbox('gb',(12,.6,14),m,None,(0,1.75,7),lmp=0)); P(rbox('gl',(.6,8,14),m,None,(-2.75,0,7),lmp=0)); P(rbox('gr',(.6,8,14),m,None,(2.75,0,7),lmp=0)); P(rbox('gfr',(12,.6,14),m,None,(0,-2.9,7),lmp=0))
    P(ball('cb',(.85,.72,1.0),m,None,(0,.2,.95),lmp=0)); P(ball('ch',(1.16,1.1,1.2),m,None,(0,.2,3.0),lmp=0,seg=24))
    r=random.Random(11); bs=[]
    for i in range(400):
        lay=i//14; o=banana(None,(r.uniform(-2,2),r.uniform(-2.1,1.1),8.5+lay*1.05+r.uniform(0,.6)),(r.uniform(0,6),r.uniform(0,6),r.uniform(0,6)),.675); body(o,'ACTIVE','CONVEX_HULL',mass=.3,linear_damping=.05,angular_damping=.25); bs.append(o)
    for i in range(1,109): S.frame_set(i)
    print('SIM top',sorted(round(o.matrix_world.translation.z,1) for o in bs)[::50],flush=True)
    M=None
    def f(t,k):
        t-=SH['s4'][0]; S.frame_set(1+int(round(t*24))); hit=.55
        w=math.sin(t*16); bury=t>2.7
        b.pose(hip=(0,.2,1.05),belly=1.5,mouth=pick(t,(0,'wavy'),(.35,'o'),(hit,'scream'),(2.3,'grit'),(3.3,'small')),look=kf(t,(0,(0,0)),(.2,(0,1)),(hit+.3,(0,1)),(2.6,(.5*w,.3)),(3.2,(-.9,0)),(3.6,(.9,0)),(4.1,(0,.1))),brow=(-1,-1),browh=.12,eye=1.15,pup=.6 if t<3 else .9,lid=(0,0) if not (3.0<t<3.12 or 3.85<t<3.97) else (1,1),cheek=1.05+.25*(t>2.3),lh=(-1.25,-.5,2.7+.2*w*(t<2.6)) if t>.4 else (-.9,-.5,1.5),rh=(1.3,-.5,2.7-.2*w*(t<2.6)) if .4<t<3 else ((.95,-.5,1.5) if t<=.4 else (1.35,-.6,3.75+.0)),rhr=(0,.35*math.sin(t*13)*(t>3),0),head=(kf(t,(0,0.),(.25,-.35),(1.2,-.15),(2.6,0.)),.07*w*(t<2.7),0),hair=.3,k=k,sq=1+.05*w*(t<2.7))
        c=int(kf(t,(.4,10.),(2.6,400.),e=lambda x:x)); n.data.body=str(c); s=1+.06*w*(t<2.6)+.25*math.exp(-((t-2.7)/.12)**2); n.scale=(s,)*3; n.location=(0,1.9,6.15); n.rotation_euler=(math.pi/2,.05*w*(t<2.6),0)
        z=ease((t-2.3)/1.6); sk=.05*math.sin(k*2.7)*(.5<t<2.6); camset(cam,(.5+sk,-12.6+2.6*z,3.6+sk),(0,0,3.55),(0,-.8,3.2))
    return f
def s5():
    # inside Benny: his heart, fighting a flood of bananas
    M=clay; fl=M('flesh','#e8737a',scale=.6,bump=.8); f2=M('flesh2','#d2545f',scale=.6)
    rbox('bk',(16,.6,20),fl,None,(0,4.2,6),lmp=.2)
    for i in range(7):
        for sx in(-1,1): t=Tube('rib',.33,M('rib','#fbe3cf'),None,n=4,radii=[.8,1,1,.7]); z=.2+i*1.55; t.update([(sx*.9,3.9,z+.4),(sx*2.6,3.4,z+.6),(sx*4.2,1.8,z+.1),(sx*4.9,-.6,z-.7)])
    t=Tube('spine',.5,M('rib','#fbe3cf'),None,n=3); t.update([(0,4,-3),(0,4.1,5),(0,4,13)])
    hr=empty('heart',None,(0,0,3.5)); R=M('heartc','#e5202e',rough=.35)
    def hs(p):
        x,y,z=p; th=math.atan2(x,z); zz=z; q=Vector((x*1.12,y*.78,z)); 
        q.z=z*1.0+.42*abs(x)**.8*(1 if z>-.35 else max(0,(z+1)/.65))-(.32 if abs(x)<.0 else .32*math.exp(-(x*3.2)**2)*(z>0)*z); 
        if z<0: q.x*=1-.45*(-z)**1.4; q.z-=.25*(-z)
        return q
    ball('hm',1.75,R,hr,seg=72,shape=hs,lmp=.02)
    ves=[Tube('v',.34,M(n_,c_),hr,n=3,radii=[1.2,1,1]) for n_,c_ in(('v1','#3f7fe0'),('v2','#ff5a4a'),('v3','#3f7fe0'))]
    ves[0].update([(-.5,.1,1.7),(-.7,.2,2.7),(-1.6,.3,3.6)]); ves[1].update([(.35,.1,1.7),(.4,.2,2.9),(1.4,.3,3.7)]); ves[2].update([(-.05,.4,1.6),(-.05,.5,2.7),(.0,.5,4.2)])
    b=Benny.__new__(Benny)  # borrow the face kit
    fc=empty('face',hr,(0,-.42,.12)); D_=clay('dark','#1a1216'); eyes=[];pups=[];brs=[]
    for sx in(-1,1):
        e=empty('e',fc,(sx*.52,-.92,.42)); ball('eb',(.4,.3,.46),gloss('eyew','#fbfaf5',.18),e,seg=32,lmp=0); p=empty('p',e); ball('pu',(.15,.05,.17),D_,p,(0,-.3,0),seg=18,lmp=0); ball('sh',(.05,.02,.05),gloss('shine','#fff',.1,1.5) if 0 else gloss('shine','#ffffff',.1,1.5),p,(.05,-.35,.07),seg=10,lmp=0); eyes.append(e);pups.append(p); brs.append(Tube('br',.08,M('hbrow','#7d0f1c'),fc,n=3,radii=[.8,1.1,.8]))
    mo=empty('mo',fc,(0,-1.0,-.38)); ball('mi',(.34,.1,.26),M('mouthin','#5a1018',var=0),mo,seg=28); ball('tg',(.2,.08,.1),M('tongue','#e0524f'),mo,(0,-.08,-.13),seg=18)
    for x in(-.09,.09): rbox('tt',(.15,.08,.12),M('white','#f7f3ea'),mo,(x,-.09,.17),bev=.03,sub=1)
    arms=[Tube('ha',.13,R,None,n=3) for _ in(0,1)]; hands=[ball('hh',.24,M('glove','#f7f3ea'),None,seg=20) for _ in(0,1)]; sw=[ball('sw',(.09,.06,.14),gloss('sweat','#9fdcff',.08),hr,seg=14) for _ in range(3)]
    r=random.Random(6); bs=[(banana(s=.8),r.uniform(-3.4,3.4),r.uniform(-2.2,2.6),r.random(),Euler((r.uniform(0,6),r.uniform(0,6),r.uniform(0,6))),r.uniform(0,.8)) for _ in range(300)]
    fal=[(banana(s=.8),r.uniform(-3.3,3.3),r.uniform(-1.6,2.6),r.random(),r.uniform(3,8)) for _ in range(22)]
    world('#ff9aa0',.5); area((-4,-6,9),(0,0,3.5),3,1100,(1,.8,.68)); area((5,-5,2),(0,0,3),4,420,(1,.6,.65)); area((0,2.5,9),(0,0,4),3,420,(1,.75,.6)); cam=camera(46,3.2)
    def f(t,k):
        t-=SH['s5'][0]; rate=kf(t,(0,1.6),(1.6,2.4),(2.9,4.6),(4.2,5.2)); ph=1.6*t+.25*t*t; x=(ph%1); bt=math.exp(-((x-.12)/.07)**2)+.6*math.exp(-((x-.36)/.07)**2); skip=.12*math.sin(t*31)*(t>2.6)
        s=1+.17*bt+skip*.4; hr.scale=(s*(1+.05*bt),s,s*(1-.03*bt)); lv=kf(t,(0,.2),(4.2,3.0)); wob=math.sin(t*9); hr.location=(.08*wob,0,3.75+.1*bt); hr.rotation_euler=(0,.09*wob*(1+t*.3),0)
        for i,sx in enumerate((-1,1)):
            e=1+.18*(t>1.5); eyes[i].scale=(e,1,e); lk=(.6*math.sin(t*6),0,-.35 if t<2.4 else .3*math.cos(t*7)); pups[i].rotation_euler=(-lk[2]*.6*-1 if 0 else lk[2]*-.6,0,lk[0]*.5); pups[i].scale=(1-.35*(t>1.5),1,1-.35*(t>1.5)); brs[i].update([(sx*.25,-1.2,1.08),(sx*.5,-1.2,1.02),(sx*.85,-1.05,.86)])
            sh=Vector((sx*1.55,-.3,3.4)); hd=Vector((sx*(2.25+.2*wob*sx),-1.1,4.6+.5*math.sin(t*12+sx))) if t>1.4 else Vector((sx*1.5,-1.5,2.6+.1*bt)); arms[i].update([sh,(sh+hd)/2+Vector((sx*.5,-.1,-.3)),hd]); hands[i].location=hd
        m_=1.0+.5*(t>1.5)+.25*bt; mo.scale=(m_*(1 if t>1.5 else .8),1,m_*(1.1 if t>1.5 else .4))
        for i,q in enumerate(sw): u=(t*1.1+i/3)%1; q.location=((-1.1,1.15,.2)[i]*(1+.25*u),-1.25,1.2-1.0*u); q.hide_render=t<.9
        for o,x_,y,u,e,d in bs: o.location=(x_,y,-1.8+lv*1.15*(1-.05*abs(x_))-d*3.2+ .06*math.sin(t*8+x_*3)+.25*y*.4+1.2*(lv/3)); o.rotation_euler=e
        for o,x_,y,u,w in fal: tt=((t*.85+u)%1); o.location=(x_,y,11-10.5*tt-1*tt*tt); o.rotation_euler=(w*tt,w*.7*tt+u*6,u*5)
        z=ease(t/4.2); camset(cam,(.4*math.sin(t*2),-14.6+3.0*z,3.7),(0,0,3.7),(0,-1.4,3.8))
    return f
def s6():
    M=clay; rbox('fl',(16,12,.2),M('carpet','#5d4a8f'),None,(0,0,-.1)); rbox('wall',(16,.3,12),M('walln','#3c4f9c'),None,(0,3.1,6)); 
    for i in range(22): r=random.Random(i); ball('ws',.1,M('wst','#f3c94c'),None,(r.uniform(-4,4),2.92,r.uniform(3.6,8.2)),seg=10).scale=(1,.4,1)
    rbox('hb',(4.0,.35,3.4),M('wood2','#a8622f'),None,(-.6,2.4,1.9),bev=.3,seg=6); rbox('mat',(3.6,5.6,1.1),M('white','#f7f3ea'),None,(-.6,-.3,.75),bev=.3,seg=5); pl=ball('pil',(1.35,.55,.8),M('pill','#cfe6ff'),None,(-.6,1.75,2.0))
    q=rbox('quilt',(3.9,4.4,1.0),M('quilt','#e8674c',bump=.9),None,(-.6,-.95,1.15),bev=.45,seg=6,lmp=.08)
    for i in range(3):
        for j in range(3): rbox('pt',(1.0,.95,.08),M(('p1','p2')[(i+j)%2],('#ffd23c','#3fb7a5')[(i+j)%2]),None,(-1.75+i*1.15,-2.4+j*1.15,1.68),bev=.04,seg=2)
    rbox('ns',(1.7,1.4,1.9),M('wood2','#a8622f'),None,(2.35,.4,.95),bev=.12); rbox('dr',(1.4,.1,.6),M('wood3','#c67a3f'),None,(2.35,-.35,1.3)); ball('kn',.09,M('sun','#ffd23c'),None,(2.35,-.45,1.3),seg=12)
    # window+moon
    rbox('wf',(2.4,.2,2.6),M('white','#f7f3ea'),None,(2.1,2.9,6.0)); rbox('wg',(2,.12,2.2),gloss('nsky','#1b2a66',.4,.5),None,(2.1,2.8,6.0),lmp=0); ball('mn',(.5,.1,.5),gloss('moon','#fff0c2',.6,2),None,(2.4,2.7,6.4)); rbox('b1',(.12,.16,2.3),M('white','#f7f3ea'),None,(2.1,2.7,6)); rbox('b2',(2.1,.16,.12),M('white','#f7f3ea'),None,(2.1,2.7,6))
    # geiger + banana
    g=empty('gg',None,(2.0,.1,1.9)); rbox('gb',(1.15,.7,.95),M('gy','#f4c21f'),g,(0,0,.5),bev=.14); d=ball('dial',(.4,.06,.34),M('white','#f7f3ea'),g,(0,-.36,.62)); nd=empty('nd',g,(0,-.43,.42)); rbox('needle',(.05,.04,.44),M('red','#d8352e'),nd,(0,0,.2),bev=.015,sub=1); h_=Tube('gh',.07,M('dk','#23243a'),g,n=4); h_.update([(-.4,0,.95),(-.38,0,1.3),(.38,0,1.3),(.4,0,.95)]); lb=ball('lamp',.1,gloss('rl','#ff2a1f',.2,3),g,(.42,-.38,.25),seg=14); ball('kk',.1,M('dk','#23243a'),g,(-.42,-.38,.25),seg=14)
    bn=banana(None,(2.9,-.35,2.12),(0,.15,-.4),.7)
    b=Benny(); b.root.location=(-.6,.55,.65); cam=camera(46,3.2)
    world('#3a4a9a',.55); area((4,-5,7),(0,0,3),3,650,(.6,.72,1)); area((2.6,-1.6,3.6),(2.4,0,2.2),1,120,(1,.85,.5)); area((-4.5,-6,4),(-.6,0,3),2.5,620,(1,.8,.58))
    def f(t,k):
        t-=SH['s6'][0]; go=1.38; z_=t>go; r=random.Random(k); j=r.uniform(-1,1)
        a=kf(t,(0,0.),(.3,.15),(.9,.2),(go,.3),(go+.25,1.),(3.9,1.)); nd.rotation_euler=(0,-.95+1.9*min(1,a*(.9+.12*j*(1+z_))),0); g.location=(2.0+.03*j*z_,.1,1.9+.03*abs(j)*z_); lb.hide_render=not (z_ and k%2)
        jump=.75*math.sin(math.pi*max(0,min(1,(t-go)/.42)))
        hug=t>go+.5
        b.pose(hip=(.03*j*z_,0,1.0+jump),lf=(-.35,-1.6,.5),rf=(.35,-1.6,.5),mouth=pick(t,(0,'smile'),(.55,'small'),(go,'scream'),(2.6,'grit'),(3.3,'wavy')),look=kf(t,(0,(0,0)),(.35,(0,0)),(.6,(1,-.35)),(2.6,(1,-.35)),(2.9,(0,0)),(3.3,(1,-.3))),lid=(.5,.5) if t<.35 else ((1,1) if t<.45 else (0,0)),brow=(-.6,-.6) if t<go else (-1,-1),browh=.14*z_+.03,eye=1+.2*z_,pup=.95-.45*z_,hair=kf(t,(0,0.),(go,0.),(go+.17,1.15),(3.9,1.)),head=(0,.06*j*z_,kf(t,(0,0.),(.35,0.),(.65,.38),(2.6,.38),(2.9,.05),(3.4,.25))),lh=(-.9,-.75,1.75) if not z_ else ((-1.3,-.4,2.7+.1*j) if not hug else (-.55,-.95,2.05+.05*j)),rh=(.9,-.75,1.75) if not z_ else ((1.3,-.4,2.7-.1*j) if not hug else (.55,-.95,2.05-.05*j)),sq=kf(t,(0,1.),(go-.12,1.),(go,.9),(go+.17,1.18),(go+.45,.95),(go+.6,1.)),k=k,cheek=1.05)
        bn.location.z=2.12+.05*abs(j)*z_; bn.rotation_euler=(0,.15+.05*j*z_,-.4)
        z=ease(t/3.9); camset(cam,(1.2,-13.2+1.5*z,3.7),(.95,0,3.3),(.6,-.4,3.2))
    return f
def erupt(two):
    h,roof=house(); m=Mount(); b=Benny(); b.root.scale=(.62,)*3; cam=camera(40,5.6); r=random.Random(9)
    tiles=[o for o in roof.children]; T0=[(o,o.location.copy(),o.rotation_euler.copy(),Vector((o.location.x*1.6+r.uniform(-1.5,1.5),(o.location.y or .3)*1.8+r.uniform(-1.5,.5),r.uniform(5,10))),Euler((r.uniform(-8,8),r.uniform(-8,8),r.uniform(-8,8)))) for o in tiles]
    win=[(x,z,r.uniform(0,1),r.uniform(-1,1),r.uniform(1.5,4),r.uniform(0,2.5),banana(s=.44)) for x in(-1.35,1.35) for z in(1.35,3.2) for _ in range(16)]
    n=num('10,000,000','#ff5a36',1.12)
    def f(t,k):
        T=t-SH['s7'][0]; j=random.Random(k).uniform(-1,1); E=4.05+.28; tt=T-E   # eruption moment
        sh_=ease(T/3.8)*.09*(T<E)+.03*(tt>0)*(tt<2)
        h.rotation_euler=(0,sh_*j*.35,0); h.location=(sh_*j,0,abs(j)*sh_); pre=ease((T-1.2)/2.9)
        roof.location.z=4.2+(.55*pre*(.6+.4*abs(math.sin(T*9))) if tt<0 else 0); h.scale=(1+.05*pre*(tt<0),1,1+.03*pre*math.sin(T*8)*(tt<0))
        for o,l,e,v,w in T0:
            if tt<0: o.location=l; o.rotation_euler=e; o.hide_render=False
            else: o.location=l+v*tt+Vector((0,0,-5.5*tt*tt)); o.rotation_euler=(e.x+w.x*tt,e.y+w.y*tt,e.z+w.z*tt); o.hide_render=o.location.z<-4
        pk=kf(tt,(0,4.1),(.45,9.3),(.7,8.2),(1.0,8.7),(3,8.6)) if tt>0 else 3.2; m.update(t,pk+.1*math.sin(t*9),ease((tt-.3)/1.4)*(tt>0),.14 if tt<1.5 else .09)
        for x,z,u,a,v,dl,o in win:
            q=T-1.3-dl; 
            if q<0: o.hide_render=True; continue
            q=q%1.5; o.location=(x+a*.9*q,-2.0-v*q*.8,max(.15,z+1.2*q-5.5*q*q)); o.rotation_euler=(q*7*a,q*5,u*6); o.hide_render=False
        if tt<=0: show(b.root,False)
        else:
            show(b.root,True); w=math.sin(t*9); b.root.location=(.05*w,-.55,pk-1.02+.0); b.root.rotation_euler=(0,.1*w,0)
            b.pose(lf=(-.55,-1.0,.75),rf=(.55,-1.0,.75),lfr=(-.5,0,-.3),rfr=(-.5,0,.3),knee=.1,cheek=1.15,belly=1.35,mouth='scream',brow=(-1,-1),browh=.12,eye=1.18,pup=.55,look=(.4*w,-.2),lh=(-1.35,-.3,2.6+.25*math.sin(t*13)),rh=(1.35,-.3,2.6-.25*math.sin(t*13)),hair=.5,k=k,sq=1+.06*math.sin(t*14))
        nt=t-(VO['n7']+2.0) ; s=back(nt/.35)*(nt>0)*(1 if tt<-.05 else 0); n.scale=(max(.001,s*(1+.03*j)),)*3; n.hide_render=s<=0; n.location=(0,-3.2,6.95); n.rotation_euler=(math.pi/2-.05,.04*j,0)
        if not two: z=ease(T/4.1); camset(cam,(-1.6+1.2*z,-17+1.8*z,2.6),(0,0,4.0),(0,-2,3.5))
        else: z=ease((tt+.25)/1.0); camset(cam,(-.4+1.6*z+.12*j*(tt>0)*(tt<1),-15.2-4.2*z,2.6+.8*z),(0,0,4.0+1.6*z),(0,-1,5),40)
    return f
def s7(): return erupt(False)
def s8(): return erupt(True)
def s9():
    h,roof=house(); show(roof,False); m=Mount(); b=Benny(); b.root.scale=(.62,)*3; cam=camera(48,3.5); pb=banana(b.hand[1],(0,-.08,.3),(0,0,.25),.75)
    def f(t,k):
        T=t-SH['s9'][0]; pk=8.6+.1*math.sin(t*9); m.update(t,pk,1,.09); w=math.sin(t*6)
        for q in m.fly:
            if q[0].location.y<.6 and q[0].location.z>7: q[0].hide_render=True
        burp=1.75<T<2.12
        b.root.location=(.04*w,-.55,pk-1.02); b.root.rotation_euler=(0,.05*w,0)
        b.pose(lf=(-.55,-1.0,.75),rf=(.55,-1.0,.75),lfr=(-.5,0,-.3),rfr=(-.5,0,.3),knee=.1,cheek=kf(T,(0,1.6),(.35,1.6),(.55,1.05),(1.5,1.05),(1.72,1.5),(1.8,1.05)),belly=kf(T,(0,1.5),(.5,1.65),(1.6,1.65),(1.78,1.35),(2.4,1.4)),mouth=pick(T,(0,'full'),(.5,'grin'),(1.55,'full'),(1.75,'scream'),(2.12,'smile')),brow=(1,-.8) if T>.5 and not burp else (-.6,-.6),browh=.08,eye=1.05,lid=(.25,0) if .5<T<1.6 else ((.6,.6) if burp else (0,0)),look=(0,0),rh=kf(T,(0,(1.0,-.7,1.6)),(.4,(1.0,-.7,1.6)),(.75,(.75,-1.45,2.05)),(3,(.75,-1.45,2.05))),lh=(-.8,-.5,1.45),head=(0,kf(T,(0,0.),(.5,0.),(.75,.16),(1.6,.16),(1.8,0.)),0),hair=.1+.5*burp,k=k,sq=kf(T,(0,1.),(1.6,1.),(1.74,.88),(1.84,1.12),(2.1,1.)))
        z=ease((T-1.95)/.45); camset(cam,(.5+1.1*z,-7.4-3.2*z,9.6-1.4*z),(.1,-.4,9.1-1.0*z),(0,-1.2,9.3))
    return f
