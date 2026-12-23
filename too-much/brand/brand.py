import sys; sys.path.insert(0,'/home/claude/clay/b')
exec(open('ep.py').read().split("exec(open('/home/claude/clay/b/shots.py')")[0])
which=sys.argv[1]; sc=float(sys.argv[2]); spp=int(sys.argv[3])
M=clay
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
def food(r,loc,s):
    q=r.random(); me=banana_mesh() if q<.55 else (carrot_mesh() if q<.86 else coin_mesh()); return inst(me,loc,(r.uniform(0,6),r.uniform(0,6),r.uniform(0,6)),s*(1.15 if me.name=='coin' else 1))
def text(tx,col,wid,x,z,y,rz=0):
    o=num(tx,col,2.); o.data.extrude=.3; o.data.bevel_depth=0; o.data.bevel_resolution=3; o.data.space_character=1.05; C.view_layer.update(); s=wid/o.dimensions.x; o.scale=(s,)*3; o.location=(x,y,z); o.rotation_euler=(math.pi/2,0,0); o.rotation_euler.rotate_axis('Z',rz); return o
exec(open('/home/claude/clay/b/items.py').read())
IT=make_items(); r=random.Random(int(sys.argv[5]) if len(sys.argv)>5 else 5); bag=[]
def item(loc,s,j=.55):
    global bag
    if not bag: bag=IT[:]; r.shuffle(bag)
    me=bag.pop(); k={'banana':.75,'carrot':.78,'coin':1.15}.get(me.name,1); rot=(r.uniform(-j,j)*.7,r.uniform(-j,j),r.uniform(-j,j))
    if me.name=='coin': rot=(math.pi/2+rot[0],rot[1],0)
    if me.name=='carrot': rot=(rot[0],1.2+rot[1],0)
    return inst(me,loc,rot,s*k)
def grid(x0,x1,topf,bot,step,s,y0=0):
    row=0; z=9
    while z>bot:
        x=x0+(row%2)*step/2
        while x<x1:
            xx=x+r.uniform(-.16,.16)*step; t=topf(xx)
            if z<t: item((xx,y0+r.uniform(-.35,.35)-.12*(t-z),z+r.uniform(-.12,.12)*step),s*r.uniform(.92,1.12))
            x+=step
        z-=step*.72; row+=1
if which=='banner':
    setup(int(2560*sc),int(1440*sc),spp); world('#dff0ff',.5)
    for i in range(-12,13): rbox('w',(1.36,.4,20),M('teal1' if i%2 else 'teal2','#22b3a6' if i%2 else '#2bc4b4'),None,(i*1.33,3,0),bev=.08,sub=2)
    b=Benny(); b.root.scale=(1.3,)*3; b.root.location=(-1.25,0,-4.6)
    b.pose(cheek=1.05,mouth='scream',look=(0,.1),brow=(-.9,-.9),browh=.13,eye=1.14,pup=.75,lh=(-1.2,-.7,1.6),rh=(1.2,-.7,1.6),k=2,head=(0,.05,0),hair=.15)
    text('TOO','#fff6e0',4.7,-5.2,.35,-.5); text('MUCH','#dc1f1a',6.7,4.0,.35,-.5)
    top=lambda x:-1.35+min(5.2,max(0,abs(x)-7.7)*1.0)+.12*math.sin(x*2.1)-(.55 if abs(x+1.25)<1.5 else 0)
    grid(-14,14.5,top,-8.2,1.25,1.0,.6); grid(-14.4,14.5,lambda x:top(x)-.75,-8.2,1.3,1.02,-1.0)
    pts=[]
    for _ in range(6000):
        p=(r.uniform(-12.6,12.6),r.uniform(2.9,7.3))
        if len(pts)<34 and all(math.hypot(p[0]-q[0],(p[1]-q[1])*1.1)<99 and math.hypot(p[0]-q[0],p[1]-q[1])>1.75 for q in pts): pts.append(p); item((p[0],r.uniform(-.5,1.5),p[1]),r.uniform(.8,1.1),1.0)
    cam=camera(); cam.data.type='ORTHO'; cam.data.ortho_scale=14.4; cam.location=(0,-30,2.2); aim(cam,(0,0,0)); cam.data.dof.use_dof=False
    area((-9,-14,13),(0,0,0),5,4000,(1,.88,.72)); area((12,-12,5),(0,0,0),6,1500,(.75,.87,1)); area((0,-6,12),(0,0,-1),6,900,(1,.95,.85))
else:
    setup(int(1024*sc),int(1024*sc),spp); world('#dff0ff',.5)
    for i in range(16):
        a=i*math.pi/8; rr=9; mesh('ray',[(0,2.9,0),(rr*math.cos(a),2.9,rr*math.sin(a)),(rr*math.cos(a+math.pi/8),2.9,rr*math.sin(a+math.pi/8))],[(0,2,1)],M('ry1' if i%2 else 'ry2','#22b3a6' if i%2 else '#35cfbe'))
    b=Benny(); b.root.location=(0,0,-3.05)
    b.pose(cheek=1.05,mouth='scream',look=(0,.05),brow=(-.9,-.9),browh=.13,eye=1.16,pup=.85,lh=(-1.5,-.3,.6),rh=(1.5,-.3,.6),k=2,hair=.1)
    grid(-2.6,2.8,lambda x:-.95+.42*x*x*.55,-3,.78,.66,-1.2); grid(-2.7,2.8,lambda x:-.75+.5*x*x*.6,-3,.8,.66,.5)
    cam=camera(60,6); cam.location=(0,-15,.35); aim(cam,(0,0,.1)); cam.data.lens=118; cam.data.dof.use_dof=False
    area((-5,-9,8),(0,0,0),3.5,1300,(1,.88,.72)); area((7,-8,3),(0,0,0),5,480,(.75,.87,1)); area((3,1.5,6),(0,0,.5),2,260,(1,.95,.85))
boil(3); render(f'/home/claude/clay/b/{which}2.jpg')
