import sys; sys.path.insert(0,'.'); from lib import *; import numpy as np
from PIL import Image
W,H=20,12
def pnoise(w,h,cells,seed,octs=4):
    """periodic value noise, 0..1"""
    r=np.random.default_rng(seed); out=np.zeros((h,w)); amp=1; tot=0; cx,cy=cells
    for o in range(octs):
        g=r.random((cy,cx)); y=np.linspace(0,cy,h,endpoint=False); x=np.linspace(0,cx,w,endpoint=False); yi=y.astype(int); xi=x.astype(int); fy=(y-yi)[:,None]; fx=(x-xi)[None]; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx)
        a=g[yi][:,xi]; b=g[yi][:,(xi+1)%cx]; c=g[(yi+1)%cy][:,xi]; d=g[(yi+1)%cy][:,(xi+1)%cx]; out+=amp*((a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy); tot+=amp; amp*=.5; cx*=2; cy*=2
    return out/tot
def height_img(n,w,h,rx,ry):
    im=np.asarray(Image.open(f'tx/{n}_h.jpg').convert('L').resize((w//rx,h//ry),Image.LANCZOS)).astype(float)/255; return np.tile(im,(ry,rx))
def wall(t1,t2,tint1=(1,1,1),tint2=(1,1,1),amp=.35,lump=.6,seed=1,rep=(5,3),mask_k=6,rough=None):
    nx,ny=1000,600; mk=np.clip((pnoise(nx,ny,(5,3),seed)-.5)*mask_k+.5,0,1); h1=height_img(t1,nx,ny,*rep); h2=height_img(t2,nx,ny,*rep); big=pnoise(nx,ny,(10,6),seed+5,3)-.5
    ht=(h1*(1-mk)+h2*mk-.5)*amp+big*lump
    g=np.arange(nx+1)/nx*W-W/2; gz=H/2-np.arange(ny+1)/ny*H; ex=np.pad(ht,((0,1),(0,1)),mode='wrap'); X,Z=np.meshgrid(g,gz); co=np.stack([X,-ex,Z],-1).reshape(-1,3)
    i=np.arange(ny)[:,None]*(nx+1)+np.arange(nx)[None]; f=np.stack([i,i+nx+1,i+nx+2,i+1],-1).reshape(-1,4)
    me=bpy.data.meshes.new('wall'); me.vertices.add(len(co)); me.vertices.foreach_set('co',co.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,4)); 
    uv=me.uv_layers.new(name='uv'); vi=f.ravel(); u=(vi%(nx+1))/nx; v=1-(vi//(nx+1))/ny; uv.data.foreach_set('uv',np.stack([u,v],-1).ravel().astype(np.float32)); me.update(); me.validate()
    Image.fromarray((mk*255).astype('uint8')).save(f'tx/_mask{seed}.png')
    m=bpy.data.materials.new('wall'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; uvn=N.new('ShaderNodeUVMap'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(*rep,1); L.new(uvn.outputs[0],mp.inputs[0])
    def im(p,cs,vec): i=N.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.abspath(p),check_existing=True); i.image.colorspace_settings.name=cs; L.new(vec,i.inputs[0]); return i.outputs[0]
    msk=im(f'tx/_mask{seed}.png','Non-Color',uvn.outputs[0])
    def mix(a,b2,fac,blend='MIX'):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=blend
        if isinstance(fac,(int,float)): x.inputs[0].default_value=fac
        else: L.new(fac,x.inputs[0])
        for k,s in ((6,a),(7,b2)):
            if isinstance(s,tuple): x.inputs[k].default_value=(*s,1)
            else: L.new(s,x.inputs[k])
        return x.outputs[2]
    c1=mix(im(f'tx/{t1}_d.jpg','sRGB',mp.outputs[0]),tint1,1,'MULTIPLY'); c2=mix(im(f'tx/{t2}_d.jpg','sRGB',mp.outputs[0]),tint2,1,'MULTIPLY'); L.new(mix(c1,c2,msk),b.inputs['Base Color'])
    if rough is None: L.new(mix(im(f'tx/{t1}_r.jpg','Non-Color',mp.outputs[0]),im(f'tx/{t2}_r.jpg','Non-Color',mp.outputs[0]),msk),b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value=rough
    nm=N.new('ShaderNodeNormalMap'); L.new(mix(im(f'tx/{t1}_n.jpg','Non-Color',mp.outputs[0]),im(f'tx/{t2}_n.jpg','Non-Color',mp.outputs[0]),msk),nm.inputs['Color']); L.new(nm.outputs[0],b.inputs['Normal'])
    o=add(me,m); return o,ht
def dup(e,x,y,z,k,rot):
    """copy a loaded thing, repeated across the seams"""
    ch=[o for o in e.children_recursive if o.type=='MESH']
    for dx in (-W,0,W):
        for dz in (-H,0,H):
            if abs(x+dx)>W/2+2 or abs(z+dz)>H/2+2: continue
            M=Matrix.Translation((x+dx,y,z+dz))@Euler([R(a) for a in rot]).to_matrix().to_4x4()@Matrix.Scale(k,4)
            for o in ch: c=o.copy(); bpy.context.scene.collection.objects.link(c); c.parent=None; c.matrix_world=M@o.matrix_world
def root_curve(pts,r0,r1,m):
    cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=4; cu.resolution_u=6; sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=4
    for i,p in enumerate(pts): sp.points[i].co=(*p,1); sp.points[i].radius=r0+(r1-r0)*(i/(len(pts)-1))**.8
    cu.materials.append(m); o=bpy.data.objects.new('r',cu); bpy.context.scene.collection.objects.link(o); return o
def roots(n,m,rng,r=(.05,.16),y=-.18,ln=(3,8)):
    for _ in range(n):
        x=rng.uniform(-W/2,W/2); z=rng.uniform(-H/2,H/2); a=rng.uniform(-2.3,-.85); L=rng.uniform(*ln); st=.45; pts=[]; yy=y; cx,cz=x,z; r0=rng.uniform(*r)
        for i in range(int(L/st)): pts.append((cx,yy+rng.uniform(-.1,.08),cz)); a+=rng.uniform(-.35,.35); a+=(-1.57-a)*.1; cx+=math.cos(a)*st; cz+=math.sin(a)*st
        pts[0]=(pts[0][0],yy+.75,pts[0][2]+.1); pts[1]=(pts[1][0],yy+.12,pts[1][2]); subs=[(pts,r0,.012)]
        for b in range(rng.randint(2,5)):
            i=rng.randrange(2,max(3,len(pts)-1)); bx,by,bz=pts[i]; ba=rng.uniform(-2.8,-.3); q=[(bx,by,bz)]
            for j in range(rng.randint(3,7)): ba+=rng.uniform(-.5,.5); bx+=math.cos(ba)*.3; bz+=math.sin(ba)*.3; q.append((bx,by+rng.uniform(-.06,.06),bz))
            subs.append((q,r0*.45,.008))
        for q,a0,a1 in subs:
            for dx in (-W,0,W):
                for dz in (-H,0,H):
                    if any(abs(p[0]+dx)<W/2+.5 and abs(p[2]+dz)<H/2+.5 for p in q): root_curve([(p[0]+dx,p[1],p[2]+dz) for p in q],a0,a1,m)
def finish(out,key=(1,.86,.68),kp=4.2,amb=(.25,.32,.45),ak=.35,px=96,frm=(-.55,-.75,.75),rim=None):
    world(amb,ak); l=light('SUN',Vector(frm)*10,kp,key,.12)
    if rim: light('SUN',(6,-3,-2),rim[1],rim[0],.4)
    cam((0,-20,0),(0,0,0),ortho=W); render(out,W*px,H*px,False)
