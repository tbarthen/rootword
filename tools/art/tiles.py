from slab import *; from sprites import lathe,ramp_mat,root_curve,crystal_mat,egg,smoothp
import numpy as np
SC.update({
 'garden':(['oak_wood_planks','raw_wooden_floor_01','oak_wood_planks'],[(1.5,1.30,.98),(1.45,1.25,.92),(1.35,1.10,.76)],.42,'day'),
 'bones':(['sandstone_cracks','worn_rock_natural_01','sandstone_cracks'],[(1.5,1.25,.95),(1.9,1.6,1.2),(1.25,1.0,.75)],.6,'day'),
 'reef':(['worn_rock_natural_01','rock_surface','marble_01'],[(1.2,1.22,1.08),(1.25,1.2,1.0),(1.1,1.2,1.15)],.5,'sea'),
 'crystals':(['rock_surface','marble_01','worn_rock_natural_01'],[(1.15,1.0,1.55),(1.4,1.05,1.5),(1.05,.95,1.5)],.5,'magic'),
 'wreck':(['wood_planks_grey','raw_wooden_floor_01','wood_planks_grey'],[(1.7,1.6,1.4),(1.35,1.3,1.1),(1.4,1.45,1.4)],.22,'sea'),
 'shroom':(['oak_wood_planks','wood_table_worn','oak_wood_planks'],[(1.45,1.15,1.2),(2.6,2.6,3.6),(1.2,1.15,1.3)],.5,'magic'),
 'ice':(['snow_02','marble_01','snow_02'],[(.85,.97,1.1),(1.05,1.25,1.45),(.75,.9,1.08)],.5,'cold'),
 'city':(['worn_rock_natural_01','marble_01','large_sandstone_blocks_01'],[(1.5,1.4,1.1),(1.5,1.35,1.05),(1.8,1.6,1.2)],.25,'day'),
 'trench':(['rock_surface','marble_01','rock_surface'],[(1.25,1.5,1.8),(.95,1.2,1.5),(1.0,1.25,1.6)],.4,'deep'),
 'sewer':(['rock_surface','worn_rock_natural_01','sandstone_cracks'],[(1.2,1.35,1.05),(1.35,1.45,1.15),(1.2,1.25,1.05)],.5,'day'),
 'lava':(['rock_surface','burned_ground_01','worn_rock_natural_01'],[(1.8,1.4,1.1),(3.0,2.3,1.8),(1.7,1.3,1.0)],.5,'fire'),
 'moon':(['moon_01','rock_surface','moon_01'],[(1.9,1.85,1.75),(1.6,1.55,1.5),(1.5,1.5,1.6)],.5,'cold')})
def bright(name,tint,target=.36):
    """scale a tint so every place's tiles land at a readable, even lightness"""
    try: a=np.asarray(Image.open(f'tx/{name}_d.jpg').convert('RGB').resize((64,64)),float)/255
    except FileNotFoundError: return tint
    lin=(a**2.2).mean((0,1))*np.array(tint); k=target/(lin@[.21,.72,.07]); return tuple(float(t*k) for t in tint)
from PIL import Image
def cracks(m,col,k,scale=4.5,w=.05,vein=.02):
    t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=5; L.new(tc.outputs['Object'],nz.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[0].default_value=.12; L.new(tc.outputs['Object'],mx.inputs[6]); L.new(nz.outputs[1],mx.inputs[7]); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=scale; L.new(mx.outputs[2],v.inputs[0]); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=vein; r.inputs[2].default_value=w+vein; r.inputs[3].default_value=1; r.inputs[4].default_value=0; L.new(v.outputs[0],r.inputs[0]); q=N.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=k; L.new(r.outputs[0],q.inputs[0]); b.inputs['Emission Color'].default_value=(*col,1); L.new(q.outputs[0],b.inputs['Emission Strength'])
def chain(a,b,m,y=-.17,n=11):
    A=Vector(a);B=Vector(b); d=(B-A); ang=math.degrees(math.atan2(d.z,d.x))
    for i in range(n): p=A+d*(i+.5)/n; bpy.ops.mesh.primitive_torus_add(major_radius=.052,minor_radius=.014,location=(p.x,y,p.z),rotation=(R(90 if i%2 else 25),R(-ang),0)); o=bpy.context.object; o.scale=(1.35,1,1); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
def ruby(x,z,s,col,y=-.10):
    bm=bmesh.new(); N=8; g=[bm.verts.new((math.cos(i*math.tau/N)*s,0,math.sin(i*math.tau/N)*s)) for i in range(N)]; t=[bm.verts.new((math.cos((i+.5)*math.tau/N)*s*.58,-s*.45,math.sin((i+.5)*math.tau/N)*s*.58)) for i in range(N)]
    for i in range(N): j=(i+1)%N; bm.faces.new((g[i],g[j],t[i])); bm.faces.new((g[j],t[j],t[i]))
    bm.faces.new(t); me=bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free(); add(me,mat(col,.04,coat=1,trans=.35,emit=col,ek=.25),(x,y,z),smooth=False); bpy.ops.mesh.primitive_torus_add(major_radius=s*1.05,minor_radius=s*.16,location=(x,y+.005,z),rotation=(R(90),0,0)); bpy.context.object.data.materials.append(mat((.85,.55,.18),.25,1))
def coin(x,z,s,y=-.12):
    g=mat((.95,.60,.16),.22,1); o=lathe([(0,.0),(.70,.0),(.72,.05),(.80,.10),(.94,.10),(1,.05),(1,-.05)],g,loc=(x,y,z),rot=(90,0,0),scale=s); 
    for i in range(5): a=i*math.tau/5+math.pi/2; bpy.ops.mesh.primitive_uv_sphere_add(radius=s*.13,location=(x+math.cos(a)*s*.36,y-.03*s,z+math.sin(a)*s*.36)); q=bpy.context.object; q.scale=(1,.6,1); q.data.materials.append(g)
def key(x,z,s,y=-.13):
    g=mat((.80,.50,.16),.26,1); bpy.ops.mesh.primitive_torus_add(major_radius=s*.30,minor_radius=s*.075,location=(x-s*.55,y,z),rotation=(R(90),0,0)); bpy.context.object.data.materials.append(g); root_curve([(x-s*.25,y,z),(x+s*.3,y,z),(x+s*.85,y,z)],s*.075,s*.075,g)
    for q in(.52,.74): root_curve([(x+s*q,y,z),(x+s*q,y,z-s*.15),(x+s*q,y,z-s*.30)],s*.065,s*.065,g)
def boulder(n,hard,seed):
    e=load(ph(n),rot=(seed*50,seed*70,seed*40),size=1.0); ms=[o for o in e.children_recursive if o.type=='MESH']; pts=[o.matrix_world@v.co for o in ms for v in o.data.vertices[::7]]; lo=[min(p[i] for p in pts) for i in range(3)]; hi=[max(p[i] for p in pts) for i in range(3)]; c=[(lo[i]+hi[i])/2 for i in range(3)]; k=[.99/(hi[0]-lo[0]),.6/(hi[1]-lo[1]),.97/(hi[2]-lo[2])]
    for o in ms: M=o.matrix_world.copy(); o.parent=None; o.matrix_world=Matrix.Diagonal((*k,1))@Matrix.Translation((-c[0],-c[1],-c[2]))@M; o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    from sprites import tint; tint(e,(.55,.52,.55) if hard else (1.5,1.35,1.15),.8)
def bramble():
    rng=random.Random(6); m=tex_mat('bark_willow_02',6,tint=(.75,.62,.42)); lf=ramp_mat([(0,(.05,.12,.02)),(1,(.16,.26,.05))],.45,noise_k=.8)
    for a,b,c,d in (((-.55,.30),(-.15,.47),(.2,.22),(.55,.36)),((-.55,-.38),(-.1,-.22),(.2,-.48),(.55,-.26)),((-.40,.55),(-.46,.1),(-.34,-.2),(-.44,-.55))):
        P_=[(a[0],-.14,a[1]),(b[0],-.20,b[1]),(c[0],-.13,c[1]),(d[0],-.18,d[1])]; o=root_curve(P_,.034,.028,m)
        for i in range(13):
            t=(i+.5)/13*3; k=min(2,int(t)); f=t-k; p=[P_[k][q]*(1-f)+P_[k+1][q]*f for q in range(3)]; an=rng.uniform(0,6.28)
            if i%2: root_curve([(p[0],p[1]-.01,p[2]),(p[0]+math.cos(an)*.03,p[1]-.02,p[2]+math.sin(an)*.03),(p[0]+math.cos(an)*.075,p[1]-.03,p[2]+math.sin(an)*.075)],.013,.001,m)
            else:
                L_=.10; w=.035; me=bpy.data.meshes.new('l'); ca,sa=math.cos(an),math.sin(an); V=[(0,0,0),(L_*.45,-.01,w),(L_,-.02,0),(L_*.45,-.01,-w),(L_*.45,-.022,0)]; me.from_pydata([(p[0]+v[0]*ca-v[2]*sa,p[1]-.03+v[1],p[2]+v[0]*sa+v[2]*ca) for v in V],[],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]); add(me,lf)
def frost():
    m=mat((.80,.93,1),.12,trans=.93,ior=1.2,coat=1); t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=9; z.inputs['Detail'].default_value=12; r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.42; r.inputs[2].default_value=.62; L.new(z.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness']); v=N.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=5; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.02; L.new(v.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); return m
def sp(k):
    L='day'
    T=lambda n,t,s=.5,tg=.36,seed=1,**q:add(slab(seed,**q),tex_mat(n,.17 if n=='marble_01' else s,tint=bright(n,t,tg)))
    if k=='a': T('marble_01',(1.3,.75,.85),tg=.46,seed=3); [ruby(x,z,.05,(.75,.01,.06)) for x,z in ((-.33,.33),(.33,.33),(-.33,-.33))]; ruby(.29,-.29,.115,(.8,.01,.07))
    if k=='p':
        T('rusty_metal_02',(1.3,.42,.30),tg=.13,seed=4); 
        for x in(-.345,.345):
            for z in(-.345,.345): bpy.ops.mesh.primitive_uv_sphere_add(radius=.035,location=(x,-.08,z)); bpy.context.object.data.materials.append(tex_mat('metal_plate',3))
        root_curve([(.25,-.10,.30),(.34,-.2,.40),(.42,-.22,.36),(.47,-.2,.45)],.016,.014,tex_mat('bark_willow_02',8,tint=(1.6,1.4,1.1))); bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(.47,-.21,.46)); bpy.context.object.data.materials.append(mat((1,.7,.3),.5,emit=(1,.6,.2),ek=45)); light('POINT',(.42,-.45,.42),1.6,(1,.6,.25),.04)
    if k=='t': m=T('marble_01',(.35,1.25,.75),tg=.26,seed=5)
    if k=='k': m=add(slab(6),mat((.72,.46,.16),.3,1)); b=m.data.materials[0]; key(.24,-.31,.20)
    if k=='s': T('rock_surface',(1.4,1.1,.7),tg=.50,seed=7)
    if k=='e': o=T('burned_ground_01',(1,.9,.85),tg=.035,seed=8,worn=.035); cracks(o.data.materials[0],(1,.24,.03),9,5,.045,.0); L='fire'
    if k=='u': add(slab(9),crystal_mat((.55,.30,.95),.2)); add(slab(9,s=.90),mat((.12,.04,.25),.4),(0,.05,0))
    if k=='i': L='cold'; add(slab(10,panel=False,worn=.03),frost()); T('snow_02',(.55,.80,1.05),tg=.62,seed=10,s=.88).location=(0,.10,0)
    if k=='l': T('rusty_metal_02',(.9,.95,1.0),tg=.10,seed=11); m=tex_mat('metal_plate',6,tint=(.8,.78,.75)); chain((-.5,0,.5),(.5,0,-.5),m); chain((-.5,0,-.5),(.5,0,.5),m,y=-.20); g=mat((.70,.44,.15),.32,1); bx=add(slab(2,r=.10,s=.36,panel=False),g,(0,-.22,-.06)); root_curve([(-.10,-.24,.08),(-.10,-.24,.22),(0,-.24,.30),(.10,-.24,.22),(.10,-.24,.08)],.026,.026,m); bpy.ops.mesh.primitive_uv_sphere_add(radius=.03,location=(0,-.31,-.05)); bpy.context.object.data.materials.append(mat((.01,.01,.01),.8)); root_curve([(0,-.325,-.05),(0,-.325,-.10),(0,-.325,-.13)],.014,.018,mat((.01,.01,.01),.8))
    if k=='c':
        T('medieval_wood',(1.3,1.1,.8),tg=.17,seed=12); m=tex_mat('metal_plate',3,tint=(.55,.5,.45))
        for x in(-1,1):
            for z in(-1,1): me=bpy.data.meshes.new('c'); V=[(x*.46,-.098,z*.46),(x*.22,-.098,z*.46),(x*.22,-.098,z*.38),(x*.38,-.098,z*.38),(x*.38,-.098,z*.22),(x*.46,-.098,z*.22)]; me.from_pydata(V,[],[(0,1,2,3),(0,3,4,5)]); o=add(me,m,smooth=False); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.02
    if k=='w':
        m=mat((.85,.88,.95),.12,coat=1); t=m.node_tree; N=t.nodes; K=t.links; b=N['Principled BSDF']; z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=3.2; z.inputs['Detail'].default_value=4; z.inputs['Distortion'].default_value=1.6; r=N.new('ShaderNodeValToRGB'); cs=[(.30,(.10,.30,.75)),(.42,(.05,.62,.55)),(.50,(.85,.80,.65)),(.58,(.95,.35,.25)),(.68,(.55,.15,.75))]; r.color_ramp.elements[0].position=cs[0][0]; r.color_ramp.elements[0].color=(*cs[0][1],1); r.color_ramp.elements[1].position=cs[-1][0]; r.color_ramp.elements[1].color=(*cs[-1][1],1)
        for p,c in cs[1:-1]: x=r.color_ramp.elements.new(p); x.color=(*c,1)
        K.new(z.outputs[0],r.inputs[0]); K.new(r.outputs[0],b.inputs['Base Color']); K.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.12; add(slab(13),m); g=mat((.95,.62,.18),.2,1); bm=bmesh.new(); c=bm.verts.new((0,-.20,0)); q=[bm.verts.new((math.cos(i*math.pi/5+math.pi/2)*(.29 if i%2==0 else .125),-.09,math.sin(i*math.pi/5+math.pi/2)*(.29 if i%2==0 else .125))) for i in range(10)]; [bm.faces.new((q[i],q[(i+1)%10],c)) for i in range(10)]; me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); add(me,g,smooth=False)
    if k in('r0','r1'): boulder('namaqualand_boulder_04' if k=='r0' else 'boulder_01',0,int(k[1])+1)
    if k in('R0','R1'): boulder('namaqualand_boulder_05' if k=='R0' else 'namaqualand_boulder_02',1,int(k[1])+3)
    if k=='h': bramble()
    if k=='coin': coin(0,0,.46)
    if k=='gem': ruby(0,0,.40,(.75,.01,.07))
    return L
SPN=['a','p','t','k','s','e','u','i','l','c','w','r0','r1','R0','R1','h','coin','gem']
if __name__=='__main__':
    w,n=map(int,sys.argv[1].split('/')); jobs=[(p,v) for p in SC for v in range(3)]+[('sp',k) for k in SPN]; only=sys.argv[2:]
    for p,v in jobs[w::n]:
        if only and p not in only: continue
        reset(int(os.environ.get('SPP',72)),2)
        try:
            if p=='sp':
                L=sp(v); tile_rig(L); 
                if v=='coin' or v=='gem': pass
                shot(f'out/t/_{v}.png',int(256*float(os.environ.get('K',1))))
            else:
                T,C,k,L=SC[p]; tile_rig(L); add(slab(v+len(p)*5+3),tex_mat(T[v],.17 if T[v]=='marble_01' else k*(1+.3*v),tint=bright(T[v],C[v],.60 if v<2 else .47))); bpy.context.object; shot(f'out/t/{p}{v}.png',int(256*float(os.environ.get('K',1))))
        except Exception as ex: import traceback; print('ERR',p,v,traceback.format_exc()[-400:],flush=True)
