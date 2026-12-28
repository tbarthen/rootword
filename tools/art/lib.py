import bpy,math,os,sys,random
from mathutils import Vector,Matrix,Euler
R=math.radians
def reset(samples=48,threads=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.transparent_max_bounces=16
    if threads: s.render.threads_mode='FIXED'; s.render.threads=threads
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; return s
def world(col=(.25,.3,.4),k=.6):
    b=bpy.context.scene.world.node_tree.nodes.get('Background') or bpy.context.scene.world.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=k
def light(kind,loc,power,col=(1,1,1),size=1,to=(0,0,0)):
    d=bpy.data.lights.new('l',kind); d.energy=power; d.color=col
    if kind=='AREA': d.size=size
    elif kind=='SUN': d.angle=size
    else: d.shadow_soft_size=size
    o=bpy.data.objects.new('l',d); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc=(0,-10,1.2),to=(0,0,0),ortho=2.4,lens=None):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if lens: d.lens=lens
    else: d.type='ORTHO'; d.ortho_scale=ortho
    bpy.context.scene.camera=o; return o
def meshes(objs): return [o for o in objs if o.type=='MESH']
def bounds(objs):
    bpy.context.view_layer.update(); ps=[o.matrix_world@Vector(c) for o in meshes(objs) for c in o.bound_box]; lo=Vector([min(p[i] for p in ps) for i in range(3)]); hi=Vector([max(p[i] for p in ps) for i in range(3)]); return lo,hi
def load(path,rot=(0,0,0),size=2,pick=None,floor=False,loc=(0,0,0)):
    """import a gltf; returns an empty holding it, centred, longest side = size"""
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=path); new=[o for o in bpy.data.objects if o not in before]
    if pick is not None:
        ms=sorted(meshes(new),key=lambda o:o.name); keep=[ms[i%len(ms)] for i in (pick if isinstance(pick,(list,tuple)) else [pick])]
        for o in keep: m=o.matrix_world.copy(); o.parent=None; o.matrix_world=m
        for o in new:
            if o not in keep: bpy.data.objects.remove(o,do_unlink=True)
        new=keep
    e=bpy.data.objects.new('h',None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.rotation_euler=[R(a) for a in rot]; lo,hi=bounds(new); k=size/max(hi-lo); e.scale=(k,k,k); lo,hi=bounds(new); c=(lo+hi)/2; 
    if floor: c.z=lo.z
    e.location=Vector(loc)-c; bpy.context.view_layer.update(); return e
def ph(n): return f'ph/{n}/{n}.gltf'
def tex_mat(name,scale=1,disp=0,tint=None,rough=None,proj='BOX',name2=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; L.new(tc.outputs['Object'],mp.inputs[0])
    def im(k,cs):
        i=N.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.abspath(f'tx/{name}_{k}.jpg'),check_existing=True); i.image.colorspace_settings.name=cs; i.projection=proj; i.projection_blend=.25 if proj=='BOX' else 0; L.new(mp.outputs[0],i.inputs[0]); return i
    d=im('d','sRGB'); col=d.outputs[0]
    if tint:
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; L.new(col,x.inputs[6]); x.inputs[7].default_value=(*tint,1); col=x.outputs[2]
    L.new(col,b.inputs['Base Color'])
    if os.path.exists(f'tx/{name}_r.jpg'): r=im('r','Non-Color'); L.new(r.outputs[0],b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value=.35
    if rough is not None: 
        for l in list(b.inputs['Roughness'].links): L.remove(l)
        b.inputs['Roughness'].default_value=rough
    hk=next((k for k in 'hr' if os.path.exists(f'tx/{name}_{k}.jpg')),'d'); h=im(hk,'Non-Color'); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.05/scale; L.new(h.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def mat(col,rough=.5,metal=0,emit=None,ek=0,sss=0,trans=0,ior=1.45,coat=0,alpha=1,sheen=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['IOR'].default_value=ior; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat; b.inputs['Alpha'].default_value=alpha; b.inputs['Sheen Weight'].default_value=sheen
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.3,.1,.06); b.inputs['Subsurface Scale'].default_value=.3
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=ek
    return m
def add(me,m=None,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),smooth=True,name='o'):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=[R(a) for a in rot]; o.scale=scale if hasattr(scale,'__len__') else (scale,)*3
    if m: me.materials.clear(); me.materials.append(m)
    if smooth and hasattr(me,'polygons'): me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def rig(kind='day'):
    """same light on every sprite so they sit together: warm key upper left, cool rim from behind right"""
    K={'day':((1,.86,.66),(.55,.75,1),(.45,.55,.75),.45),'sea':((.75,.95,1),(.3,.8,1),(.1,.45,.65),.6),'deep':((.45,.7,1),(.3,.6,1),(.08,.16,.4),.35),'fire':((1,.7,.42),(1,.35,.12),(.4,.2,.18),.4),'magic':((.95,.8,1),(.5,.6,1),(.35,.3,.6),.45),'cold':((.95,.97,1),(.6,.8,1),(.5,.65,.9),.6)}[kind]
    light('AREA',(-4,-5,6),1000 if kind in('day','fire') else 720,K[0],3); light('AREA',(4.5,3.5,4),800,K[1],2.5); light('AREA',(5,-6,-1),90,K[2],5); world(K[2],K[3])
def render(out,w=512,h=None,transparent=True):
    s=bpy.context.scene; s.render.resolution_x=w; s.render.resolution_y=h or w; s.render.resolution_percentage=100; s.render.film_transparent=transparent; s.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
