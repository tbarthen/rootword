import numpy as np
import sys; sys.path.insert(0,'.'); from wall import *; import bmesh
from mathutils import noise
def tint(e,col,k=.8,rough=None,metal=None,sat=None,emit=None):
    """recolour a loaded model but keep its surface detail"""
    ms={s.material for o in e.children_recursive if o.type=='MESH' for s in o.material_slots if s.material}
    for m in ms:
        t=m.node_tree; N=t.nodes; L=t.links; b=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None)
        if not b: continue
        i=b.inputs['Base Color']; bw=N.new('ShaderNodeRGBToBW'); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; mx.inputs[7].default_value=(*col,1); g=N.new('ShaderNodeMath'); g.operation='POWER'; g.inputs[1].default_value=k
        if i.links: src=i.links[0].from_socket; L.new(src,bw.inputs[0]); L.new(bw.outputs[0],g.inputs[0]); L.new(g.outputs[0],mx.inputs[6]); L.new(mx.outputs[2],i)
        else: i.default_value=(*col,1)
        for nm,v in (('Roughness',rough),('Metallic',metal)):
            if v is not None:
                for l in list(b.inputs[nm].links): L.remove(l)
                b.inputs[nm].default_value=v
        if emit: b.inputs['Emission Color'].default_value=(*emit[0],1); b.inputs['Emission Strength'].default_value=emit[1]
    return e
def drop(e,names):   # remove parts such as display stands
    for o in list(e.children_recursive):
        if any(n in o.name.lower() for n in names): bpy.data.objects.remove(o,do_unlink=True)
def cut(e,axis,lim,keep='above'):
    """slice a stand off a scan"""
    for o in e.children_recursive:
        if o.type!='MESH': continue
        bm=bmesh.new(); bm.from_mesh(o.data); inv=o.matrix_world.inverted(); no=Vector([0,0,0]); no[axis]=1 if keep=='above' else -1; co=Vector([0,0,0]); co[axis]=lim; bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=inv@co,plane_no=(inv.to_3x3().inverted().transposed()@no),clear_inner=True); bm.to_mesh(o.data); bm.free()
def fit(e,size=2):
    lo,hi=bounds(list(e.children_recursive)); k=size/max(hi-lo); e.scale=[s*k for s in e.scale]; lo,hi=bounds(list(e.children_recursive)); e.location=e.location-(lo+hi)/2; bpy.context.view_layer.update(); return e
def crystal_mat(col,glow=.25): m=mat(tuple(c**1.8 for c in col),.05,trans=.9,ior=1.55,coat=1,emit=tuple(c**2.2 for c in col),ek=glow*.5); t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(3,3,14); L.new(tc.outputs['Object'],mp.inputs[0]); z=N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; z.inputs['Detail'].default_value=9; L.new(mp.outputs[0],z.inputs[0]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.5; bp.inputs['Distance'].default_value=.03; L.new(z.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=.35; r.inputs[2].default_value=.75; r.inputs[3].default_value=.03; r.inputs[4].default_value=.42; L.new(z.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Roughness']); q=N.new('ShaderNodeMapRange'); q.inputs[1].default_value=.4; q.inputs[2].default_value=.8; q.inputs[3].default_value=.97; q.inputs[4].default_value=.35; L.new(z.outputs[0],q.inputs[0]); L.new(q.outputs[0],b.inputs['Transmission Weight']); return m
def crystals(col,n=11,seed=1,spread=.55,h=(.6,1.9),base=True,glow=.25):
    rng=random.Random(seed); m=crystal_mat(col,glow)
    for i in range(n):
        H=rng.uniform(*h)*(1.15 if i==0 else 1)*(1-.0*i); r=H*rng.uniform(.09,.15); a=0 if i==0 else rng.uniform(-60,60); b=0 if i==0 else rng.uniform(-40,25); bm=bmesh.new(); N=6; ring0=[bm.verts.new((math.cos(k*math.tau/N)*r,math.sin(k*math.tau/N)*r,0)) for k in range(N)]; ring1=[bm.verts.new((math.cos(k*math.tau/N)*r*rng.uniform(.9,1.05),math.sin(k*math.tau/N)*r,H*rng.uniform(.74,.86))) for k in range(N)]; tip=bm.verts.new((r*rng.uniform(-.3,.3),0,H))
        for k in range(N): bm.faces.new((ring0[k],ring0[(k+1)%N],ring1[(k+1)%N],ring1[k])); bm.faces.new((ring1[k],ring1[(k+1)%N],tip))
        me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); o=add(me,m,(math.sin(R(a))*spread*.6,rng.uniform(-.2,.2),-.95),(b*.5,a,rng.uniform(0,60)),smooth=False); k=o.modifiers.new('b','BEVEL'); k.width=.012; k.segments=2
    if base:
        for i in range(5): e=load(ph('rock_moss_set_01' if i%2 else 'rock_09'),size=rng.uniform(.6,1),rot=(0,0,rng.uniform(0,360)),loc=((i-2)*.3,.12,-.95)); tint(e,(.5,.45,.55),.9)
def lathe(prof,m,seg=96,rib=None,loc=(0,0,0),rot=(0,0,0),scale=1):
    vs=[];fs=[]; n=len(prof)
    for i,(r,z) in enumerate(prof):
        for j in range(seg):
            a=j*math.tau/seg; q=r*(rib(a,i/(n-1)) if rib else 1); vs.append((math.cos(a)*q,math.sin(a)*q,z))
    for i in range(n-1):
        for j in range(seg): k=(j+1)%seg; fs.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); return add(me,m,loc,rot,scale)
def smoothp(p,k=8):
    out=[]; P_=[p[0]]+p+[p[-1]]
    for i in range(1,len(P_)-2):
        a,b,c,d=P_[i-1:i+3]
        for j in range(k): t=j/k; out.append(tuple(.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t**3) for q in (0,1)))
    return out+[p[-1]]
def ramp_mat(stops,rough=.5,axis='Z',sss=0,noise_k=0,emit=0,bump=0,coat=0):
    """colour by height through the object, with mottling"""
    m=mat((1,1,1),rough,sss=sss,coat=coat); t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; g=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'],s.inputs[0]); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements.remove(r.color_ramp.elements[0]); r.color_ramp.elements[0].position=stops[0][0]; r.color_ramp.elements[0].color=(*stops[0][1],1)
    for p,c in stops[1:]: e=r.color_ramp.elements.new(p); e.color=(*c,1)
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=6; nz.inputs['Detail'].default_value=8; ad=N.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L.new(nz.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=noise_k; sb=N.new('ShaderNodeMath'); sb.inputs[1].default_value=-.5*noise_k; L.new(s.outputs[axis],sb.inputs[0]); L.new(sb.outputs[0],ad.inputs[2]); L.new(ad.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
    if emit: L.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    if bump: bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.04; L.new(nz.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def shroom(col,x=0,z=-1,h=1.2,r=.8,lean=0,glow=.15,y=0):
    cap=smoothp([(0,1),(.35,.95),(.75,.62),(1,.12),(1.0,.0),(.92,-.02),(.55,.10),(.18,.16)]); dark=tuple(c*.35 for c in col)
    m=ramp_mat([(0,tuple(c*.9+.10 for c in col)),(.4,col),(.8,tuple(c*.55 for c in col)),(1,dark)],.42,sss=.12,noise_k=.75,bump=.7,coat=.25,emit=glow*.5); sd=x*7+h; lathe([(a*r,b*r*.72) for a,b in cap],m,seg=160,loc=(x+lean*.25,y,z+h),rot=(lean*5,lean*14,0),rib=lambda a,t:1+.05*math.sin(a*3+sd)+.10*noise.noise((math.cos(a)*1.6+sd,math.sin(a)*1.6,t*2))+(.05*noise.noise((a*9,sd,0)) if t<.8 else 0))
    rg=random.Random(int(sd*100)); wm=ramp_mat([(0,(.35,.26,.18)),(1,(.82,.74,.60))],.8,noise_k=.4,bump=.5)
    for k in range(int(34*r+8)):   # scraps of veil left on the cap
        t=rg.random()**.7*.86; a=rg.uniform(0,math.tau); i=max(1,min(len(cap)-2,int(t*30))); pr,pz=cap[i]; me=bpy.data.meshes.new('w'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); q=r*rg.uniform(.02,.06)
        for v in bm.verts: v.co=v.co*(1+.5*noise.noise(v.co*2+Vector((k,0,0)))); v.co.z*=.45
        bm.to_mesh(me); bm.free(); o=add(me,wm,scale=q); o.matrix_world=Matrix.Translation((x+lean*.25,y,z+h))@Euler((R(lean*5),R(lean*14),0)).to_matrix().to_4x4()@Matrix.Translation((math.cos(a)*pr*r,math.sin(a)*pr*r,pz*r*.72))@Euler((0,math.atan2(pr,pz*1.4+.05),a)).to_matrix().to_4x4()@Matrix.Scale(q,4)
    gm=mat((.62,.48,.34),.7,sss=.3,emit=(1,.62,.3),ek=glow*1.6)
    for k in range(40):   # gills
        a=k*math.tau/40; me=bpy.data.meshes.new('g'); q=[(r*.16,0,r*.10),(r*.94,0,r*.0),(r*.55,0,r*.075),(r*.16,0,r*-.02)]; me.from_pydata([(p[0]*math.cos(a),p[0]*math.sin(a),p[2]) for p in q],[],[(0,1,2,3)]); add(me,gm,(x+lean*.25,y,z+h),(0,lean*14,0))
    st=ramp_mat([(0,(.16,.10,.06)),(.45,(.50,.40,.28)),(1,(.72,.62,.48))],.75,sss=.12,noise_k=.6,bump=.9); root_curve([(x-lean*.1,y,z-.1),(x-lean*.06,y,z+h*.3),(x+lean*.15,y,z+h*.7),(x+lean*.25,y,z+h*1.06)],r*.24,r*.15,st)
    lathe([(r*.17,0),(r*.34,-.09*r),(r*.36,-.13*r),(r*.17,-.05*r)],st,loc=(x+lean*.16,y,z+h*.72),rib=lambda a,t:1+.12*math.sin(a*7)*t)
def jelly(col,seed=0):
    m=mat(col,.15,trans=.55,ior=1.1,emit=col,ek=.55,alpha=.55,coat=.6); L=m.node_tree; N=L.nodes; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; rp=N.new('ShaderNodeMapRange'); rp.inputs[3].default_value=.16; rp.inputs[4].default_value=.95; L.links.new(lw.outputs[1],rp.inputs[0]); L.links.new(rp.outputs[0],N['Principled BSDF'].inputs['Alpha'])
    bell=smoothp([(0,.95),(.3,.9),(.62,.62),(.74,.25),(.7,.05),(.6,.0),(.55,.1),(.45,.4),(.2,.62),(0,.68)]); lathe(bell,m,rib=lambda a,t:1+.03*math.cos(a*16)*(1 if .4<t<.7 else .3))
    core=mat(tuple(min(1,c*1.2+.2) for c in col),.3,emit=tuple(min(1,c+.2) for c in col),ek=2.0,alpha=.8); 
    for k in range(4): a=k*math.tau/4+.4; o=bpy.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.035,location=(math.cos(a)*.2,math.sin(a)*.2,.6)); bpy.context.object.data.materials.append(core)
    rng=random.Random(seed)
    for k in range(26):
        a=k*math.tau/26; x,y=math.cos(a)*.62,math.sin(a)*.62; ph_=rng.uniform(0,6); ln=rng.uniform(.8,1.5); root_curve([(x+math.sin(ph_+q*1.1)*.05*q,y,-.0-q*ln/7) for q in range(8)],.009,.003,m)
    for k in range(6):
        a=k*math.tau/6; ph_=rng.uniform(0,6); root_curve([(math.cos(a)*.14+math.sin(ph_+q*1.3)*.07,math.sin(a)*.14,.5-q*.17) for q in range(9)],.055,.012,core if k%3==0 else m)
def ammonite():
    m=ramp_mat([(0,(.20,.11,.06)),(.45,(.42,.24,.12)),(.75,(.60,.42,.24)),(1,(.35,.2,.12))],.35,noise_k=.5,bump=.4,coat=.4,axis='X'); vs=[];fs=[]; T=420; S=28
    for i in range(T):
        a=i/T*math.tau*3.6; r=.09*math.exp(.128*a); w=r*.42; rb=1+.10*abs(math.sin(a*11))**.6
        for j in range(S): b=j*math.tau/S; q=w*rb; vs.append(((r+q*math.cos(b))*math.cos(a),q*math.sin(b)*.9,(r+q*math.cos(b))*math.sin(a)))
    for i in range(T-1):
        for j in range(S): k=(j+1)%S; fs.append((i*S+j,(i+1)*S+j,(i+1)*S+k,i*S+k))
    me=bpy.data.meshes.new('a'); me.from_pydata(vs,[],fs); e=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(e); o=add(me,m); o.parent=e; fit(e,1.95)
def egg(x,z,s,col,y=0,rot=0,scales=True):
    me=bpy.data.meshes.new('e'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=7,radius=1); 
    for v in bm.verts:
        p=v.co; k=1-.18*p.z; q=Vector((p.x*.72*k,p.y*.72*k,p.z))
        if scales: # overlapping scale pattern
            a=math.atan2(p.y,p.x); row=(p.z+1)*9; ri=int(row); f=row-ri; c=(a/math.tau*22+(ri%2)*.5)%1; d=math.hypot((c-.5)*1.5,f-.35); q+=Vector((p.x,p.y,p.z*.4))*max(0,.75-d)*.10
        else: q+=p*noise.noise(p*3)*.02
        v.co=q
    bm.to_mesh(me); bm.free(); m=ramp_mat([(0,tuple(c*.4 for c in col)),(.5,col),(1,tuple(min(1,c*1.7+.06) for c in col))],.24,noise_k=.35,coat=.7); add(me,m,(x,y,z),(0,rot,0),s)
def nest(cols,scales=True):
    for x,z,s,c,y,r in ((-.45,-.25,.52,cols[0],.1,-12),(.42,-.28,.5,cols[1],.05,14),(0,-.12,.62,cols[2],-.12,3)): egg(x,z,s,c,y,r,scales)
    rng=random.Random(3); tw=tex_mat('bark_willow_02',2)
    for i in range(110): a=rng.uniform(0,math.tau); r=rng.uniform(.72,.95); b=a+rng.uniform(.5,1.1); z=rng.uniform(-.92,-.45); root_curve([(math.cos(a)*r,math.sin(a)*r*.6,z),(math.cos((a+b)/2)*r*1.06,math.sin((a+b)/2)*r*.65,z+rng.uniform(-.06,.1)),(math.cos(b)*r,math.sin(b)*r*.6,z+rng.uniform(-.1,.1))],rng.uniform(.018,.04),.01,tw)
def anchor():
    m=tex_mat('rusty_metal_02',1); 
    root_curve([(0,0,.75),(0,0,0),(0,0,-.8)],.075,.1,m); root_curve([(-.45,0,.5),(0,0,.5),(.45,0,.5)],.055,.055,m); bpy.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.035,location=(0,0,.88),rotation=(R(90),0,0)); bpy.context.object.data.materials.append(m)
    root_curve([(-.72,0,-.25),(-.58,0,-.62),(-.3,0,-.85),(0,0,-.92),(.3,0,-.85),(.58,0,-.62),(.72,0,-.25)],.085,.085,m)
    for s in(-1,1): me=bpy.data.meshes.new('f'); me.from_pydata([(s*.52,-.03,-.42),(s*.92,-.03,-.42),(s*.74,-.03,-.06),(s*.52,.03,-.42),(s*.92,.03,-.42),(s*.74,.03,-.06)],[],[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)]); add(me,m,smooth=False)
    root_curve([(0,-.1,.95),(.25,-.12,.8),(.2,-.13,.4),(-.2,-.13,.1),(-.25,-.14,-.25),(.2,-.14,-.45),(.45,-.12,-.75)],.035,.03,tex_mat('wood_planks_grey',3))
def column(broken=True):
    m=tex_mat('white_sandstone_blocks_02' if 0 else 'worn_rock_natural_01',.6,tint=(1.5,1.35,1.1)); n=60; prof=[(.42,-1+i/n*(1.5 if broken else 1.75)) for i in range(n+1)]; lathe([(.40-.03*(i/n),z) for i,(r,z) in enumerate(prof)],m,seg=240,rib=lambda a,t:1-.09*abs(math.cos(a*10))**1.6+(noise.noise((a*2,t*4,1))*.03)+(noise.noise((a*1.5,0,7))*.0))
    lathe([(0,.50),(.36,.5),(.38,.46)],m); lathe([(.0,-1.0),(.56,-1.0),(.56,-.88),(.50,-.85),(.5,-.8),(.44,-.76),(.40,-.74)],m)
    if broken: e=load(ph('namaqualand_boulder_04'),size=.8,loc=(.05,0,.5)); tint(e,(.75,.66,.5),.7)
def vent():
    m=tex_mat('dark_rock',.8,tint=(.9,.8,.85)); rng=random.Random(2)
    for x,h,r in ((0,1.25,.3),(-.42,.8,.22),(.45,.6,.2)): lathe([(r*(2.2-1.4*(i/60)**.7+.10*noise.noise((i*.3,x*9,0))),-1+h*i/60) for i in range(61)]+[(r*.55,-1+h),(r*.5,-1+h*.8)],m,rib=lambda a,t:1+.42*noise.noise((math.cos(a)*1.6,math.sin(a)*1.6,t*3+x*5))+.18*noise.noise((math.cos(a)*5,math.sin(a)*5,t*9)),loc=(x,0,0)); o=light('POINT',(x,0,-1+h*.93),5,(1,.35,.1),.05)
def tubes():
    rng=random.Random(8); t=ramp_mat([(0,(.22,.18,.15)),(1,(.60,.55,.48))],.6,noise_k=.5,bump=.7); f=ramp_mat([(0,(.5,.01,.02)),(1,(.95,.10,.06))],.4,sss=.4,emit=.12)
    for i in range(16):
        x=rng.uniform(-.65,.65); y=rng.uniform(-.25,.25); h=rng.uniform(.7,1.75); l=rng.uniform(-.25,.25); root_curve([(x*.6,y,-1),(x*.8,y,-1+h*.4),(x+l,y,-1+h)],.05,.055,t)
        for k in range(18): a=k*math.tau/18; root_curve([(x+l,y,-1.03+h),(x+l+math.cos(a)*.05,y+math.sin(a)*.05,-1+h+.12),(x+l+math.cos(a)*rng.uniform(.05,.11),y+math.sin(a)*.09,-1+h+rng.uniform(.2,.3))],.016,.004,f)
def kelp(col=(.07,.10,.02)):
    rng=random.Random(4); m=ramp_mat([(0,col),(.6,(col[0]*1.8,col[1]*1.25,col[2])),(1,(.30,.26,.06))],.3,sss=.3,noise_k=.3,coat=.4)
    for i in range(5):
        x=(i-2)*.16; ph_=rng.uniform(0,6); pts=[(x+math.sin(ph_+q*.75)*.12,rng.uniform(-.06,.06),-1+q*2/9*rng.uniform(.9,1)) for q in range(10)]; root_curve(pts,.018,.008,m)
        for q in range(1,30):
            t=q/30*9; a=int(t); f=t-a; p=[pts[a][k]*(1-f)+pts[min(9,a+1)][k]*f for k in range(3)]; s=1 if q%2 else -1; L=rng.uniform(.25,.42)*(1.15-q/50); me=bpy.data.meshes.new('b'); V=[];F=[]
            for u in range(9): w=math.sin(math.pi*(u/8)**.7)*.055; V+=[(s*L*u/8,-w*.3+.02*math.sin(u*1.7+q),.18*L*math.sin(u/8*2.2)+w),(s*L*u/8,w*.3+.02*math.sin(u*1.7+q),.18*L*math.sin(u/8*2.2)-w)]
            for u in range(8): F.append((u*2,u*2+2,u*2+3,u*2+1))
            me.from_pydata(V,[],F); add(me,m,p,(0,rng.uniform(-25,25),rng.uniform(-30,30)))
def icicles():
    rng=random.Random(5); m=mat((.75,.9,1),.05,trans=.9,ior=1.31,coat=1)
    for i in range(13): x=(i-6)*.15+rng.uniform(-.04,.04); h=rng.uniform(.5,1.85)*(1-.04*abs(i-6)); lathe([(.10*(1-k/14)**.8*(1+.16*math.sin(k*1.9+i))+.003,1-h*k/14) for k in range(15)],m,seg=24,loc=(x,rng.uniform(-.1,.1),0))
    e=load(ph('rock_09'),size=2.1,loc=(0,.1,1.0)); tint(e,(.75,.88,1),.5)
def bat(ph_):
    f={0:.9,1:.1,2:-.7}[ph_]; fur=mat((.045,.028,.024),.8,sheen=1); wing=mat((.07,.03,.028),.5,sss=.5,coat=.2); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1); me=bpy.data.meshes.new('b')
    for v in bm.verts: p=v.co.copy(); v.co=Vector((p.x*.17,p.y*.17,p.z*.27))*(1+.10*noise.noise(p*7))
    bm.to_mesh(me); bm.free(); add(me,fur)
    for s in(-1,1):
        me=bpy.data.meshes.new('ear'); me.from_pydata([(s*.03,-.05,.2),(s*.13,0,.2),(s*.12,-.03,.42)],[],[(0,1,2)]); add(me,wing); bones=[(0,.10),(.42,.42*f+.22),(1.0,.55*f+.05),(.82,.22*f-.28),(.55,.12*f-.38),(.28,-.30)]; sh=(s*.10,.02,.10); el=(s*.42,.05,.42*f+.22)
        tips=[(s*1.02,.05,.62*f+.05),(s*.92,.05,.30*f-.30),(s*.62,.05,.12*f-.45),(s*.30,.05,-.34)]; B=[sh,el]; root_curve([sh,((sh[0]+el[0])/2,.03,(sh[2]+el[2])/2+.03),el],.03,.02,fur)
        for t in tips: root_curve([el,((el[0]*1+t[0])/2+s*.03,.03,(el[2]+t[2])/2+.04),t],.013,.005,wing)
        poly=[sh,el]+[tips[0]]; outl=[tips[0]]
        for a,b in zip(tips,tips[1:]): mx=((a[0]+b[0])/2*.93,.05,(a[2]+b[2])/2+.10); outl+=[mx,b]
        V=[sh,el]+outl+[(s*.08,.03,-.18)]; F=[(1,i,i+1) for i in range(2,len(V)-1)]+[(0,1,len(V)-1)]; me=bpy.data.meshes.new('w'); me.from_pydata(V,[],F); add(me,wing,smooth=False)
        e=bpy.ops.mesh.primitive_uv_sphere_add(radius=.018,location=(s*.055,-.165,.16)); bpy.context.object.data.materials.append(mat((.02,.01,.01),.05,coat=1))
def barramundi(col=None,k=.7):
    e=load('kh/fish.glb',rot=(0,0,90),size=2)
    if col: tint(e,col,k)
    return e
def ship(n,rot): return load(ph(n),rot=rot,size=2)
def candles():
    load(ph('brass_candleholders'),size=1.9)
def statue(n,col,k,rot,lim):
    e=load(ph(n),size=2); cut(e,2,lim); tint(e,col,k,rough=.38,metal=0); e.rotation_euler=[R(a) for a in rot]; bpy.context.view_layer.update(); lo,hi=bounds(list(e.children_recursive)); e.location=(0,0,0); return fit(e,2)
def big_only(n):
    e=load(ph(n),size=2); ms=[o for o in e.children_recursive if o.type=='MESH']; t=max(ms,key=lambda o:(bounds([o])[1]-bounds([o])[0]).z)
    x=(bounds([t])[0].x+bounds([t])[1].x)/2; return e
def unstand(n,col,k,lim,axis=2):
    e=load(si(n),size=2); 
    if lim is not None: cut(e,axis,lim)
    if col: tint(e,col,k)
    return fit(e)
def flame(x,z,s=.1,y=-.1): lathe([(0,0),(.35*s,.25*s),(.42*s,.6*s),(.25*s,1.2*s),(.08*s,1.8*s),(0,2.1*s)],mat((1,.6,.2),.5,emit=(1,.55,.15),ek=22),seg=20,loc=(x,y,z)); light('POINT',(x,y-.1,z+s),4,(1,.55,.2),.05)
def lantern(): load(ph('Lantern_01'),size=2); bpy.ops.mesh.primitive_uv_sphere_add(radius=.10,location=(0,0,-.10)); bpy.context.object.data.materials.append(mat((1,.6,.2),.5,emit=(1,.55,.18),ek=30)); light('POINT',(0,-.0,-.1),6,(1,.55,.2),.1)
def raven(phase=0,x0=0):
    """swooping, seen from the side, beak to the right; every feather is its own blade"""
    e=bpy.data.objects.new('rv',None); bpy.context.scene.collection.objects.link(e); rng=random.Random(4)
    fm=mat((.018,.018,.028),.32,coat=.25,sheen=.3); L=fm.node_tree; N=L.nodes; b=N['Principled BSDF']; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.012,.011,.016,1); r.color_ramp.elements[1].color=(.05,.09,.22,1); L.links.new(lw.outputs[1],r.inputs[0]); L.links.new(r.outputs[0],b.inputs['Base Color']); wv=N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value=14; wv.bands_direction='DIAGONAL'; tc=N.new('ShaderNodeTexCoord'); L.links.new(tc.outputs['Object'],wv.inputs[0]); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.02; L.links.new(wv.outputs[0],bp.inputs['Height']); L.links.new(bp.outputs[0],b.inputs['Normal'])
    def feather(base,d,up,ln,w,curl=.12):   # base point, direction, surface normal
        d=Vector(d).normalized(); up=Vector(up).normalized(); sd=d.cross(up).normalized(); V=[];F=[]; n=10
        for i in range(n+1):
            t=i/n; ww=w*(math.sin(math.pi*min(1,t*.86+.10))**.55)*(1 if t<.8 else (1-t)/.2*.75+.25); c=Vector(base)+d*ln*t-up*curl*ln*t*t
            V+=[c-sd*ww*.62,c+up*w*.16,c+sd*ww*.38]
        for i in range(n): k=i*3; F+=[(k,k+1,k+4,k+3),(k+1,k+2,k+5,k+4)]
        me=bpy.data.meshes.new('f'); me.from_pydata([tuple(v) for v in V],[],F); o=add(me,fm); o.parent=e
    prof=[(-.62,.035,.0),(-.45,.10,.0),(-.2,.17,.0),(.05,.20,-.01),(.28,.165,.03),(.42,.125,.08),(.55,.12,.11),(.66,.085,.105),(.70,.05,.10)]
    def P(x):
        for a,b2 in zip(prof,prof[1:]):
            if a[0]<=x<=b2[0]: t=(x-a[0])/(b2[0]-a[0]); return a[1]+(b2[1]-a[1])*t,a[2]+(b2[2]-a[2])*t
        return .03,.1
    vs=[];fs=[]
    for i in range(41):
        x=-.62+1.32*i/40; r_,z=P(x)
        for j in range(24): a=j*math.tau/24; vs.append((x,math.cos(a)*r_*.9,z+math.sin(a)*r_))
    for i in range(40):
        for j in range(24): k=(j+1)%24; fs.append((i*24+j,i*24+k,(i+1)*24+k,(i+1)*24+j))
    me=bpy.data.meshes.new('b'); me.from_pydata(vs,[],fs); add(me,fm).parent=e
    for i in range(52):      # body contour feathers, back to front so they lap
        x=.64-1.2*i/52; 
        for j in range(20):
            a=(j+(i%2)*.5)*math.tau/20; r_,z=P(x); up=Vector((.0,math.cos(a),math.sin(a))); s=.05+.075*max(0,min(1,(.6-x)/.8)); feather((x,math.cos(a)*r_*.9,z+math.sin(a)*r_),Vector((-1,0,0))+up*.16,up,s*1.6*rng.uniform(.85,1.1),s*.55,.05)
    for i in range(11): a=(i-5)*.085; feather((-.52,0,.0),(-1,a*1.4,-.10+abs(a)*.2),(0,0,1),.62-abs(a)*.18,.085,.03)
    w={0:(62,.95),1:(18,1.0),2:(-34,.95)}[phase]; th=R(w[0])
    for s in(-1,1):
        def W(u,x,out=0): # span u, chord x -> world
            fold=.18*math.sin(u*2.4); return Vector((x,s*(.13+math.cos(th*(.55+.6*u))*u),.09+math.sin(th*(.55+.6*u))*u+fold*.2))
        nrm=Vector((0,-s*math.sin(th),math.cos(th)))
        for i in range(12): u=.62+.36*i/11; g=1-i/11; feather(W(u*w[1],.12-.05*i/11),Vector((-.95*g-.12,s*math.cos(th)*(.25+.95*(1-g)),math.sin(th)*(.25+.95*(1-g)))),nrm,.66-.12*abs(i-7)/7,.085,.10)
        for i in range(13): u=.05+.58*i/12; feather(W(u*w[1],.05),(-1,s*.10,.0),nrm,.44,.09,.08)
        for row,(ln,x) in enumerate([(.30,.09),(.20,.14),(.13,.18),(.09,.20)]):
            for i in range(26+row*8): u=.02+.97*i/(25+row*8); feather(W(u*w[1],x-.07*max(0,u-.6))+nrm*(.012+.010*row),Vector((-1,s*.35*u*math.cos(th),.35*u*math.sin(th))),nrm,ln*(1-.25*u),ln*.26+.012,.06)
    bk=mat((.02,.02,.024),.28,coat=.6)
    for top in(1,0): 
        o=lathe([(.052*(1-(i/12)**1.6)+.002,i/12*(.30 if top else .25)) for i in range(13)],bk,seg=20,loc=(.655,0,.112 if top else .092),rot=(0,94 if top else 104,0)); o.scale=(1.0 if top else .5,.72,1); o.parent=e
        if top:
            for v in o.data.vertices: v.co.x+= .9*max(0,v.co.z-.16)**1.6
    for s in(-1,1): bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(.565,s*.098,.145)); o=bpy.context.object; o.data.materials.append(mat((.25,.10,.02),.05,coat=1)); o.parent=e; bpy.ops.mesh.primitive_uv_sphere_add(radius=.017,location=(.570,s*.110,.146)); o=bpy.context.object; o.data.materials.append(mat((.002,.002,.002),.04,coat=1)); o.parent=e
    leg=mat((.03,.028,.03),.5)
    for s in(-1,1):
        c=root_curve([(-.02,s*.07,-.12),(.02,s*.08,-.24),(.08,s*.08,-.36)],.028,.016,leg); c.parent=e
        for k in range(4): a=(k-1)*.55; q=root_curve([(.08,s*.08,-.36),(.08+.10*math.cos(a)*(1 if k<3 else -1),s*.08+.08*math.sin(a),-.38),(.08+.15*math.cos(a)*(1 if k<3 else -1),s*.08+.11*math.sin(a),-.46)],.014,.004,leg); q.parent=e
    e.rotation_euler=(R(14),R(16),R(-24)); e.scale=(.62,)*3; bpy.context.view_layer.update(); return e
def aim(pad=1.05):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); X=[];Z=[]
    for o in bpy.data.objects:
        if o.type not in('MESH','CURVE') or o.hide_render: continue
        e=o.evaluated_get(dg); m=e.to_mesh(); n=len(m.vertices)
        if not n: continue
        a=np.empty(n*3); m.vertices.foreach_get('co',a); a=a.reshape(-1,3); M=np.array(o.matrix_world); p=a@M[:3,:3].T+M[:3,3]; X+=[p[:,0].min(),p[:,0].max()]; z=p[:,2]+p[:,1]*.08; Z+=[z.min(),z.max()]; e.to_mesh_clear()
    cx=(min(X)+max(X))/2; cz=(min(Z)+max(Z))/2; cam((cx,-10,cz+.8),(cx,0,cz),ortho=max(max(X)-min(X),max(Z)-min(Z))*pad)
S={}
def D(n,kind,f,px=300,**k): S[n]=(kind,f,px,k)
si=lambda n:f'si2/{n}.glb'
def one(p,rot=(0,0,0),pick=None,**k): return lambda:load(ph(p) if not p.endswith('.glb') else p,rot=rot,size=2,pick=pick)
D('pot','day',one('brass_pot_01',(8,12,0))); D('goblets','day',one('brass_goblets',(5,0,0))); D('vase1','day',one('brass_vase_01',(5,-14,0))); D('vase3','day',one('brass_vase_03',(5,10,0))); D('urn','day',one('antique_ceramic_vase_01',(5,16,0)))
D('spade','day',one('rusted_spade_01',(0,35,0))); D('dagger','day',one('ornate_medieval_dagger',(0,0,0))); D('hammer','day',one('ornate_war_hammer')); D('mace','day',one('ornate_medieval_mace')); D('sword','day',one('antique_estoc',(0,0,0))); D('shield','day',one('kite_shield')); D('pick','day',one('picke_dirty_01'))
D('tuber','day',one('food_ginger_01',(0,20,0))); D('spud','day',one('sweet_potato',(0,40,0)))
D('trilobite','day',one(si('trilobite'),(0,0,0))); D('megalodon','day',one(si('megalodon'))); D('oreodon','day',one(si('oreodon'),(0,0,0))); D('diplocaulus','day',one(si('diplocaulus'))); D('ammonite','day',ammonite); D('nest','day',lambda:nest([(.26,.21,.13),(.20,.20,.15),(.30,.23,.14)],False)); D('dragoneggs','fire',lambda:nest([(.28,.03,.02),(.05,.12,.10),(.42,.17,.03)]),420)
D('trike','day',one(si('triceratops'),(0,-90,0)),1100); D('mammoth','cold',lambda:tint(load(si('mammoth'),rot=(-90,0,90),size=2),(.42,.31,.20),.6,rough=.6),1100)
D('beetle','day',lambda:tint(load(si('beetle'),size=2),(.25,1.0,.55),.55,rough=.18)); D('longhorn','day',one(si('longhorn'))); D('dobson','day',one(si('dobson'))); D('rat','day',one('street_rat',(0,0,60)))
D('acropora','sea',lambda:unstand('acropora',(1.0,.42,.36),.45,-.42)); D('favia','sea',lambda:unstand('favia',(.55,.75,.35),.35,-.42)); D('sunstar','sea',lambda:tint(load(si('crownstar'),size=2),(1.0,.36,.12),.5)); D('star2','sea',one(si('sunstar'))); D('murex','sea',one(si('murex'))); D('lambis','sea',one('lambis_shell',(70,0,0)))
D('crab','sea',lambda:tint(load(si('crab'),size=2),(.42,.10,.05),.75,rough=.22)); D('kingcrab','sea',one(si('kingcrab'))); D('puffer','sea',one(si('puffer'))); D('seadragon','sea',lambda:tint(load(si('seadragon'),size=2),(1.6,.75,.25),.6))
D('fish1','sea',lambda:barramundi()); D('fish2','sea',lambda:barramundi((2.6,1.0,.25),.9)); D('fish3','sea',lambda:barramundi((.45,.75,1.15),.75))
D('ray','deep',lambda:statue('bronze_ray_statue',(.10,.17,.26),.4,(0,0,0),-.22),500); D('shark','deep',lambda:statue('bronze_shark_statue',(.20,.27,.34),.35,(0,0,-50),.04),600); D('whale','deep',lambda:statue('bronze_whale_statue',(.10,.16,.24),.4,(0,65,20),-.22),900)
D('jelly1','deep',lambda:jelly((1,.35,.55)),360); D('jelly2','deep',lambda:jelly((.25,.65,1),3),360); D('jelly3','deep',lambda:jelly((.65,.4,1),5),360)
D('kelp','sea',kelp,420); D('kelp2','sea',lambda:kelp((.22,.05,.05)),420); D('anchor','sea',lambda:anchor()); D('barrel','sea',one('wine_barrel_01',(0,25,0))); D('cannon','sea',one('cannon_01',(0,0,60)),420); D('compass','sea',one('seadogs_compass',(60,0,0))); D('chestlet','sea',one('treasure_chest',(8,0,25)))
D('galleon','sea',lambda:ship('dutch_ship_large_01',(0,14,0)),1200); D('wreck2','sea',lambda:ship('dutch_ship_medium',(0,-18,180)),1200); D('pinnace','deep',lambda:ship('ship_pinnace',(0,16,70)),1200)
for i,c in enumerate([(.35,.75,1),(.95,.35,.75),(.55,.35,1)]): D(f'crystal{i+1}','magic',(lambda c,i:lambda:crystals(c,11,i+2))(c,i),420)
D('emerald','magic',lambda:crystals((.12,.85,.45),9,9)); D('obsidian','fire',lambda:crystals((.10,.05,.07),9,12,glow=0)); D('icecrystal','cold',lambda:crystals((.72,.9,1),12,7,glow=.08),420); D('bigcrystal','magic',lambda:crystals((.6,.45,1),22,21,spread=1.1,h=(.8,2.1),glow=.35),900)
def sh(*a): return lambda:[shroom(*x) for x in a]
D('shroom1','magic',sh(((.45,.015,.01),0,-1,1.15,.8,.3),((.5,.02,.012),-.55,-1,.6,.38,-.5))); D('shroom2','magic',sh(((.02,.14,.40),0,-1,1.3,.62,-.3,.5),((.03,.20,.45),.5,-1,.8,.4,.6,.5),((.02,.18,.45),-.45,-1,.55,.3,-.4,.5))); D('shroom3','magic',sh(((.25,.035,.30),.1,-1,1.05,.75,.2,.4),((.28,.05,.33),-.6,-1,.6,.34,-.3,.4)))
D('grove','magic',sh(((.20,.025,.28),0,-1,1.45,.62,.2,.35),((.02,.14,.36),-.72,-1,.95,.45,-.5,.5),((.5,.08,.01),.68,-1,1.0,.46,.5,.3),((.04,.22,.38),.32,-1,.5,.24,.3,.6,-.3),((.42,.02,.02),-.3,-1,.45,.24,-.2,.3,-.3)),1000)
D('fern','day',one('fern_02',pick=1)); D('icicles','cold',icicles,420); D('tusk','cold',one(si('tusk')))
D('column','day',column,420); D('bust','day',one('marble_bust_01'),380); D('lion','day',one('lion_head'),380); D('horse','day',one('horse_head'),420); D('taotie','day',one(si('taotie')),420); D('diya','day',lambda:(load(ph('brass_diya_lantern'),size=2))); D('door','day',one('large_castle_door'),900); D('gothic','day',one('gothic_statue'),900); D('gate','day',one('large_iron_gate'),900)
D('candle','day',lambda:load(ph('wooden_candlestick'),size=2)); D('chandelier','day',one('lantern_chandelier_01')); D('lantern','day',lantern); D('mirror','day',one('ornate_mirror_01')); D('watch','day',one('vintage_pocket_watch')); D('bull','day',one('bull_head'),420)
D('vent','fire',vent,420); D('tubes','deep',tubes,420); D('moonrock1','cold',one('moon_rock_01')); D('moonrock2','cold',one('moon_rock_03'))
for i in range(3): D(f'bat{i}','magic',(lambda i:lambda:bat(i))(i))
for i in range(3): D(f'raven{i}','day',(lambda i:lambda:raven(i))(i),420)
def chest(op):
    e=load(ph('treasure_chest'),size=2); c={o.name.split('.')[0]:o for o in e.children_recursive if o.type=='MESH'}
    if op:
        for n in('treasure_chest_lid',): o=c[n]; pv=Vector((0,.52,.23)); o.matrix_world=Matrix.Translation(pv)@Matrix.Rotation(R(-68),4,'X')@Matrix.Translation(-pv)@o.matrix_world
        rng=random.Random(3); g=mat((.95,.58,.14),.22,1)
        me=bpy.data.meshes.new('h'); N_=60; V=[(-.88+1.76*i/N_,-.44+.88*j/N_,.08+.26*math.cos((i/N_-.5)*2.6)*math.cos((j/N_-.5)*2.2)) for j in range(N_+1) for i in range(N_+1)]; me.from_pydata(V,[],[(j*(N_+1)+i,j*(N_+1)+i+1,(j+1)*(N_+1)+i+1,(j+1)*(N_+1)+i) for j in range(N_) for i in range(N_)]); add(me,g)
        for i in range(420): x,y=rng.uniform(-.84,.84),rng.uniform(-.42,.42); z=.10+.26*math.cos(x/1.76*2.6)*math.cos(y/.88*2.2); lathe([(0,.012),(.052,.012),(.056,.018),(.066,.018),(.070,.008),(.070,-.008),(0,-.012)],g,seg=24,loc=(x,y,z),rot=(rng.uniform(-40,40),rng.uniform(-40,40),0))
        for i,cl in enumerate([(.7,.01,.05),(.02,.42,.15),(.03,.10,.65),(.7,.01,.05),(.5,.2,.9)]): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.095,location=(-.6+i*.29,-.25+.1*(i%2),.36+.06*(i in(1,2,3)))); bpy.context.object.data.materials.append(mat(cl,.05,trans=.5,coat=1,emit=cl,ek=.3))
        light('POINT',(0,-.2,.9),26,(1,.75,.35),.15)
    em=bpy.data.objects.new('t',None); bpy.context.scene.collection.objects.link(em)
    for o in list(bpy.data.objects):
        if o.parent is None and o.type in('MESH','EMPTY') and o is not em: o.parent=em
    em.rotation_euler=(R(12 if not op else 20),0,R(-24))
D('chest0','day',lambda:chest(0),420); D('chest1','day',lambda:chest(1),420); D('chestlet','sea',lambda:chest(1),300)
D('keg','day',one('wine_barrel_01',(0,25,0))); D('dial','day',one('seadogs_compass',(60,0,0)))
def tint0(n,c): 
    def f(): e=one(n)(); return e
    return f
if __name__=='__main__':
    names=sys.argv[2:] or list(S); w,n=map(int,sys.argv[1].split('/'))
    for n_ in names[w::n]:
        kind,f,px,k=S[n_]
        try: reset(int(os.environ.get('SPP',72)),2); rig(kind); f(); aim() if n_[:-1] not in('raven','bat') else cam((0,-10,.8+(.1 if n_[0]=='b' else 0)),(0,0,.1 if n_[0]=='b' else 0),ortho=2.3); render(f'out/s/{n_}.png',int(px*float(os.environ.get('K',1)))); print('OK',n_,flush=True)
        except Exception as ex: print('ERR',n_,repr(ex)[:300],flush=True)
