import bpy, math, random, os, numpy as np
ENG=os.path.dirname(os.path.abspath(__file__))
from mathutils import Vector, Matrix, Euler, noise
D=bpy.data; C=bpy.context
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o,parent=None):
    C.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def empty(name,parent=None,loc=(0,0,0)):
    o=D.objects.new(name,None); o.location=loc; return link(o,parent)
MATS={}; BOIL=[]
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def clay(name,col,rough=.5,sss=0,scale=1.,bump=.5,attr=None,var=.12):
    if name in MATS: return MATS[name]
    m=D.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear()
    out=N.new('ShaderNodeOutputMaterial'); p=N.new('ShaderNodeBsdfPrincipled'); L.new(p.outputs[0],out.inputs[0])
    p.inputs['Roughness'].default_value=rough; p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.12,.05,.03); p.inputs['Subsurface Scale'].default_value=.6
    tc=N.new('ShaderNodeTexCoord'); oi=N.new('ShaderNodeObjectInfo'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.42*scale,)*3; L.new(tc.outputs['Object'],mp.inputs[0])
    comb=N.new('ShaderNodeVectorMath'); comb.operation='SCALE'; comb.inputs[0].default_value=(3.1,5.7,4.3); L.new(oi.outputs['Random'],comb.inputs['Scale']); 
    ad=N.new('ShaderNodeVectorMath'); L.new(comb.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=(0,0,0); BOIL.append(ad); L.new(ad.outputs[0],mp.inputs['Location'])
    im=N.new('ShaderNodeTexImage'); im.image=D.images.load(ENG+'/clay_h.png',check_existing=True); im.image.colorspace_settings.name='Non-Color'; im.projection='BOX'; im.projection_blend=.25; L.new(mp.outputs[0],im.inputs[0])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=min(1,bump); bp.inputs['Distance'].default_value=.16/scale; L.new(im.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal'])
    base=N.new('ShaderNodeRGB'); base.outputs[0].default_value=srgb(col); src=base.outputs[0]
    if attr: a=N.new('ShaderNodeAttribute'); a.attribute_name=attr; src=a.outputs['Color']
    hsv=N.new('ShaderNodeHueSaturation'); L.new(src,hsv.inputs['Color'])
    q=N.new('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=var*2; q.inputs[2].default_value=1-var*1.1; L.new(im.outputs[0],q.inputs[0])
    if attr:
        q2=N.new('ShaderNodeMath'); q2.operation='MULTIPLY_ADD'; q2.inputs[1].default_value=.35; L.new(oi.outputs['Random'],q2.inputs[0]); L.new(q.outputs[0],q2.inputs[2]); q3=N.new('ShaderNodeMath'); q3.operation='SUBTRACT'; q3.inputs[1].default_value=.17; L.new(q2.outputs[0],q3.inputs[0]); L.new(q3.outputs[0],hsv.inputs['Value'])
    else: L.new(q.outputs[0],hsv.inputs['Value'])
    L.new(hsv.outputs[0],p.inputs['Base Color']); MATS[name]=m; return m
def gloss(name,col,rough=.12,emit=0):
    if name in MATS: return MATS[name]
    m=D.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=srgb(col); p.inputs['Roughness'].default_value=rough
    if emit: p.inputs['Emission Color'].default_value=srgb(col); p.inputs['Emission Strength'].default_value=emit
    MATS[name]=m; return m
def boil(k):
    for n in BOIL:
        r=random.Random(k%6); n.inputs[1].default_value=(r.uniform(0,.035),r.uniform(0,.035),r.uniform(0,.035))
def mesh(name,v,f,mat,parent=None,loc=(0,0,0),smooth=True,cols=None):
    me=D.meshes.new(name); me.from_pydata([tuple(x) for x in v],[],f); me.update()
    if smooth: me.shade_smooth()
    me.materials.append(mat)
    if cols is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.asarray(cols,np.float32).ravel())
    o=D.objects.new(name,me); o.location=loc; return link(o,parent)
def lump(v,amt,sc=1.3,seed=0):
    out=[]
    for p in v:
        q=Vector(p); n=noise.noise_vector(q*sc+Vector((seed,seed*2,3))); out.append(q+n*amt)
    return out
def ball(name,r,mat,parent=None,loc=(0,0,0),seg=40,lmp=.02,seed=1,shape=None):
    r=(r,r,r) if not hasattr(r,'__len__') else r
    v=[(0,0,1)]; f=[]; ring=seg//2
    for i in range(1,ring):
        th=math.pi*i/ring
        for j in range(seg):
            a=2*math.pi*j/seg; v.append((math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th)))
    v.append((0,0,-1)); last=len(v)-1
    for j in range(seg): f.append((0,1+j,1+(j+1)%seg)); 
    for i in range(ring-2):
        for j in range(seg):
            a=1+i*seg+j; b=1+i*seg+(j+1)%seg; f.append((a,a+seg,b+seg,b))
    o0=1+(ring-2)*seg
    for j in range(seg): f.append((last,o0+(j+1)%seg,o0+j))
    if shape: v=[shape(Vector(p)) for p in v]
    v=[Vector((p[0]*r[0],p[1]*r[1],p[2]*r[2])) for p in v]
    return mesh(name,lump(v,lmp*max(r),1.6/max(r),seed),f,mat,parent,loc)
def rbox(name,size,mat,parent=None,loc=(0,0,0),bev=.08,seg=4,lmp=.01,rot=(0,0,0),sub=3):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=sub,use_grid_fill=True)
    es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.5]
    bmesh.ops.bevel(bm,geom=es,offset=min(bev,min(size)*.48),segments=seg,affect='EDGES',profile=.5,clamp_overlap=True)
    sd=(hash(name)%97)*.37
    for v in bm.verts: v.co+=noise.noise_vector(v.co*1.5+Vector((sd,0,0)))*lmp
    me=D.meshes.new(name); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(mat)
    o=D.objects.new(name,me); o.location=loc; o.rotation_euler=rot; return link(o,parent)
class Tube:
    """clay sausage through points; update() each frame"""
    def __init__(s,name,r,mat,parent=None,n=3,radii=None):
        cu=D.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; cu.resolution_u=10; cu.use_fill_caps=True
        sp=cu.splines.new('NURBS'); sp.points.add(n-1); sp.order_u=min(4,n) ; sp.use_endpoint_u=True
        cu.materials.append(mat); s.cu=cu; s.sp=sp; s.o=link(D.objects.new(name,cu),parent); s.radii=radii
    def update(s,pts):
        for i,p in enumerate(pts): s.sp.points[i].co=(*p,1); s.sp.points[i].radius=s.radii[i] if s.radii else 1
        s.cu.update_tag()
def banana_mesh(peeled=False):
    key='bananaP' if peeled else 'banana'
    if key in D.meshes: return D.meshes[key]
    n=22; k=10; v=[];f=[];c=[]
    Y=srgb('#f6c51d'); Y2=srgb('#e0a512'); G=srgb('#b9b02c'); B=srgb('#4a2c14')
    for i in range(n+1):
        t=i/n; a=(t-.5)*1.75; R=1.0
        cx=R*math.sin(a); cz=R*(1-math.cos(a))
        if t<.13: r=.055+.02*(t/.13)
        else:
            u=(t-.13)/.87; r=.235*math.sin(math.pi*min(1,.12+u*.82))**.62
        if i in(0,): r=.06
        if t>.97: r*=.55
        tang=Vector((math.cos(a),0,math.sin(a))); nor=Vector((-math.sin(a),0,math.cos(a)))
        for j in range(k):
            b=2*math.pi*j/k; rr=r*(1+.09*math.cos(5*b))
            v.append(Vector((cx,0,cz))+nor*(rr*math.cos(b))+Vector((0,rr*math.sin(b),0)))
            col=B if (t<.035 or t>.955) else (G if t<.15 else (Y if (j%2==0) else tuple(.75*x+.25*y for x,y in zip(Y,Y2))))
            c.append(col)
    for i in range(n):
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    f.append(tuple(range(k))[::-1]); f.append(tuple(n*k+j for j in range(k)))
    v=lump(v,.018,2.2,4)
    o=mesh(key,v,f,clay('bananamat','#f6c51d',rough=.42,sss=.1,scale=1.6,attr='Col',var=.1),cols=c); me=o.data; me.name=key
    D.objects.remove(o); return me
def banana(parent=None,loc=(0,0,0),rot=(0,0,0),s=1.):
    o=D.objects.new('bn',banana_mesh()); o.location=loc; o.rotation_euler=rot; o.scale=(s,)*3; return link(o,parent)
def area(loc,look,size,power,col=(1,1,1),name='area'):
    l=D.lights.new(name,'AREA'); l.size=size; l.energy=power; l.color=col; o=link(D.objects.new(name,l)); o.location=loc; aim(o,look); return o
def aim(o,look):
    d=Vector(look)-Vector(o.location); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
def camera(lens=45,fstop=2.8):
    c=D.cameras.new('cam'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=link(D.objects.new('cam',c)); C.scene.camera=o
    c.dof.use_dof=True; c.dof.aperture_fstop=fstop; return o
def world(col,strength=.5):
    w=D.worlds.new('w'); C.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=srgb(col) if isinstance(col,str) else col; b.inputs[1].default_value=strength
def setup(w=720,h=1280,spp=24):
    s=C.scene; r=s.render; r.engine='CYCLES'; r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100
    c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.12; c.adaptive_min_samples=6; c.light_sampling_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=3; c.diffuse_bounces=2; c.glossy_bounces=1; c.transmission_bounces=2; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    r.use_persistent_data=True; s.view_settings.view_transform='Filmic'; s.view_settings.look='High Contrast'; s.view_settings.exposure=.45
    r.image_settings.file_format='JPEG'; r.image_settings.quality=95; r.threads_mode='AUTO'
def render(path):
    C.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
