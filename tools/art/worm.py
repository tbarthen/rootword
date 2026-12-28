import sys; sys.path.insert(0,'.'); from lib import *; import numpy as np, bmesh
from mathutils import noise
def skin(col,rough=.34):
    m=mat(col,rough,sss=.35,coat=.55); t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; b.inputs['Coat Roughness'].default_value=.18; b.inputs['Subsurface Scale'].default_value=.05
    a=N.new('ShaderNodeVertexColor'); a.layer_name='c'; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[6].default_value=(*col,1); L.new(a.outputs[0],x.inputs[7])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; nz.inputs['Detail'].default_value=6; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.62,.5,.5,1); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].color=(1.15,1.1,1.05,1); r.color_ramp.elements[1].position=.7; L.new(nz.outputs[0],r.inputs[0]); y=N.new('ShaderNodeMix'); y.data_type='RGBA'; y.blend_type='MULTIPLY'; y.inputs[0].default_value=.75; L.new(x.outputs[2],y.inputs[6]); L.new(r.outputs[0],y.inputs[7]); 
    v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=70; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.16; bp.inputs['Distance'].default_value=.01; L.new(v.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); geo=N.new('ShaderNodeNewGeometry'); w=N.new('ShaderNodeMix'); w.data_type='RGBA'; L.new(geo.outputs['Backfacing'],w.inputs[0]); L.new(y.outputs[2],w.inputs[6]); w.inputs[7].default_value=(.10,.008,.008,1); L.new(w.outputs[2],b.inputs['Base Color']); return m
def ico(sub=6):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); me=bpy.data.meshes.new('i'); bm.to_mesh(me); bm.free(); return me
def setc(me,c): a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).ravel().astype(np.float32))
def G(d,w): return np.exp(-(d/w)**2)
def head(col,face='calm',belly=(1.45,1.5,1.4)):
    """a young burrowing wyrm: tapering snout, side-set golden eyes, ringed neck. looks towards -Y"""
    import random as rd
    e0=bpy.data.objects.new('head',None); bpy.context.scene.collection.objects.link(e0)
    me=ico(8); n=len(me.vertices); v=np.zeros(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); x,y,z=v.T
    t=(1-y)/2                                  # 0 neck .. 1 snout
    wx=np.interp(t,[0,.3,.55,.72,.88,1],[.185,.185,.190,.160,.125,.10]); wz=np.interp(t,[0,.3,.55,.72,.88,1],[.185,.178,.165,.128,.100,.085])
    Y=-.33*np.sign(t-.38)*np.abs((t-.38)/.62)**1.0*np.where(t>.38,1,.62/.38*.55)
    s=np.sqrt(np.clip(1-y*y,1e-9,1)); fat=np.clip(s*1.0,0,1)**.72; cx=x/s; cz=z/s; X=cx*fat*wx; Z=cz*fat*wz; c=np.ones((n,3))
    drop=-.05*np.clip(t-.5,0,1); Z=Z+drop
    ax=np.abs(cx); front=np.clip((t-.42)/.1,0,1)
    # brow ridges, bridge of the nose, nostrils
    Z+=.020*np.exp(-(((np.abs(X)-.105)/.035)**2+((Y+.085)/.09)**2))*(cz>0); Z-=.010*np.exp(-((X/.03)**2+((Y+.13)/.08)**2))*(cz>0)
    no=np.exp(-(((np.abs(X)-.045)/.011)**2+((Y+.315)/.010)**2+((Z-.0)/.02)**2)); Y+=no*.03; c*=(1-.8*no)[:,None]
    # neck rings
    for k in range(4): yy=.055+k*.042; g=G(Y-yy,.0085); q=1-.075*g; X*=q; Z*=q; c*=(1-.35*g)[:,None]
    # mouth: a long quiet line running back under the eye
    zm=np.interp(Y,[-.40,-.33,-.2,-.09,-.02],[-.062,-.060,-.052,-.036,-.012]); d=Z-zm; on=np.clip((-.0-Y)/.03,0,1)*(np.abs(cz)<.95)
    op={'calm':0,'blink':0,'happy':13,'wow':25}[face]
    gr=G(d,.0065)*on; X*=(1-.09*gr); Z+=0; c*=(1-.75*gr)[:,None]; lip=(G(d-.016,.011)+G(d+.017,.012))*on; X*=(1+.03*lip); 
    # belly and muzzle are paler, back is darker and freckled
    lt=np.clip((-.02-Z)/.06,0,1); c=c*(1-lt[:,None])+c*np.array(belly)*lt[:,None]; c*=(1-.42*np.clip((Z-.03)/.1,0,1))[:,None]
    if op:
        low=(d<0)&(Y<.0); a=np.radians(op)*np.clip(-Y/.05,0,1); hy,hz=.0,-.014; yy=Y-hy; zz=Z-hz; ca,sa=np.cos(a),np.sin(a); Y2=hy+yy*ca-zz*sa*0; Z2=hz+zz*ca+yy*sa; Y=np.where(low,Y2,Y); Z=np.where(low,Z2,Z)
        ins=(np.abs(d)<.017)&(Y<.0); X=np.where(ins,X*.62,X); Y=np.where(ins,Y*.72,Y); c=np.where(ins[:,None],np.array([.30,.03,.03]),c)
    p=np.stack([X,Y,Z],1); me.vertices.foreach_set('co',p.ravel()); setc(me,c); me.update(); H=add(me,skin(col)); H.parent=e0
    if op:
        T=ico(4); o=add(T,mat((.72,.13,.13),.25,sss=.3,coat=.7),(0,-.16,-.075-op*.0016),(op*.75,0,0),(.055,.13,.014)); o.parent=e0
    for sd in(-1,1):
        ex,ey,ez=sd*.128,-.085,.062; R0=.060
        e=ico(6); n=len(e.vertices); q=np.zeros(n*3); e.vertices.foreach_get('co',q); q=q.reshape(-1,3); g=np.array([sd*.62,-.80,.12]); g/=np.linalg.norm(g); up=np.array([0,0,1.]); u=up-g*(up@g); u/=np.linalg.norm(u); w=np.cross(g,u); A=np.degrees(np.arccos(np.clip(q@g,-1,1))); pu=np.sqrt((np.degrees(q@w)/(20 if face!='wow' else 15))**2+(np.degrees(q@u)/(29 if face!='wow' else 22))**2)
        th=np.arctan2(q@u,q@w); fib=.72+.28*np.sin(th*41+3*np.sin(th*7)); ir=np.clip((66-A)/3,0,1); pp=np.clip((1-pu)/.08,0,1)*(q@g>0); I=np.stack([1.0*fib,.56*fib,.07*fib],1)*(.45+.85*np.clip((A-10)/40,0,1))[:,None]; cc=np.tile([.10,.05,.03],(n,1)); cc=cc*(1-ir[:,None])+I*ir[:,None]; cc*=(1-.8*G(A-66,5))[:,None]; cc=cc*(1-pp[:,None])+np.array([.003,.002,.002])*pp[:,None]; setc(e,cc)
        m=mat((1,1,1),.1,coat=1); L=m.node_tree; a=L.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; L.links.new(a.outputs[0],L.nodes['Principled BSDF'].inputs['Base Color']); L.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.02; o=add(e,m,(ex,ey,ez),scale=R0); o.parent=e0
        uo,lo={'calm':(36,40),'blink':(-4,4),'happy':(16,14),'wow':(50,46)}[face]
        for top in(1,0):      # lids are shells of the eyeball, cut by a tilted plane
            l=ico(6); bm=bmesh.new(); bm.from_mesh(l); ang=R(uo if top else lo); no=u*math.cos(ang)-g*math.sin(ang) if top else -u*math.cos(ang)-g*math.sin(ang); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=no,clear_inner=True); bm.to_mesh(l); bm.free(); n=len(l.vertices); setc(l,np.tile([.86,.82,.80] if top else [.95,.92,.9],(n,1))); o=add(l,skin(col),(ex,ey,ez),scale=R0*1.10); o.parent=e0; k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.13; k.offset=1; k=o.modifiers.new('b','SUBSURF'); k.render_levels=0
    return e0
def bead(col):
    me=ico(6); n=len(me.vertices); v=np.zeros(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); setc(me,(1+.3*np.clip(-v[:,2],0,1))[:,None]*np.ones((n,3))); add(me,skin(col))
def wlight(): light('POINT',(-1.1,-1.5,1.7),105,(1,.88,.72),.32); light('POINT',(1.3,.8,.9),60,(.55,.76,1),.3); light('AREA',(.4,-2.4,-.5),11,(1,.85,.75),2); world((.5,.5,.6),.55)
from sprites import lathe,smoothp,ramp_mat,tint,root_curve
FACES=['calm','happy','wow','blink']
SKIN=[(.70,.27,.19),(.33,.18,.42),(.20,.34,.14),(.52,.27,.09),(.62,.42,.20),(.13,.33,.40),(.50,.13,.07),(.16,.17,.42),(.55,.19,.30),(.66,.38,.06)]
def hat(k):
    e=bpy.data.objects.new('hat',None); bpy.context.scene.collection.objects.link(e); old=set(bpy.data.objects)
    brass=lambda:mat((.75,.45,.14),.28,1); gold=lambda:mat((.95,.62,.18),.18,1); steel=lambda:tex_mat('metal_plate_02' if os.path.exists('tx/metal_plate_02_d.jpg') else 'metal_plate',3,tint=(1.1,1.1,1.15))
    lea=lambda t=(1,1,1),n='brown_leather':tex_mat(n,5,tint=t)
    if k==0:   # miner's helm: hard leather, brass comb and a lit lamp
        L=lea((.8,.6,.42)); lathe(smoothp([(.165,.0),(.160,.05),(.135,.105),(.08,.145),(0,.155)]),L,rib=lambda a,t:1+.03*math.cos(a*2)); lathe([(.155,.008),(.215,-.006),(.222,-.012),(.215,-.018),(.155,-.006)],L); lathe([(.168,.004),(.172,.012),(.168,.03),(.164,.03)],brass())
        root_curve([(0,-.165,.04),(0,-.125,.118),(0,0,.163),(0,.125,.118),(0,.165,.04)],.012,.012,brass()); lathe([(0,0),(.034,0),(.044,.02),(.048,.05),(.040,.052),(.030,.02),(0,.012)],brass(),loc=(0,-.150,.085),rot=(80,0,0)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.022,location=(0,-.178,.088)); bpy.context.object.data.materials.append(mat((1,.7,.3),.5,emit=(1,.62,.25),ek=40)); light('POINT',(0,-.25,.09),.35,(1,.65,.3),.03)
    if k==1:   # fool's cap
        for i,(a,c) in enumerate([(-68,(.42,.03,.05)),(0,(.10,.22,.10)),(68,(.50,.30,.04))]):
            m=tex_mat('velour_velvet' if os.path.exists('tx/velour_velvet_d.jpg') else 'denim_fabric',5,tint=tuple(x*2.6 for x in c)); s_=math.sin(R(a)); pts=[(s_*.05,.02,.03),(s_*.15,-.0,.13),(s_*.24+(.02 if a==0 else 0),-.03 if a else -.12,.16 if a else .22),(s_*.31,-.06 if a else -.21,.07 if a else .13)]; root_curve(pts,.125,.018,m); bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=pts[-1]); bpy.context.object.data.materials.append(gold())
        lathe([(.163,-.01),(.176,.0),(.178,.022),(.163,.034)],lea((.5,.4,.3)))
    if k==2:   # scholar's spectacles
        for s_ in(-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.063,minor_radius=.0065,major_segments=64,location=(s_*.150,-.140,-.075),rotation=(R(76),0,R(s_*38))); bpy.context.object.data.materials.append(brass()); root_curve([(s_*.21,-.10,-.07),(s_*.21,.0,-.06),(s_*.19,.09,-.06)],.005,.005,brass()); bpy.ops.mesh.primitive_uv_sphere_add(radius=.061,location=(s_*.150,-.140,-.075),rotation=(R(76),0,R(s_*38))); o=bpy.context.object; o.scale=(1,1,.05); o.data.materials.append(mat((.95,1,1),.02,trans=1,ior=1.05,alpha=.12))
        root_curve([(-.09,-.175,-.07),(0,-.185,-.052),(.09,-.175,-.07)],.006,.006,brass())
    if k==3:   # ranger's hat with a pheasant feather
        F=tex_mat('fabric_leather_01',5,tint=(.42,.36,.22)); lathe(smoothp([(.145,0),(.148,.06),(.135,.125),(.09,.15),(0,.138)]),F,rib=lambda a,t:1+.05*math.cos(a*2)*t); o=lathe([(.14,.004),(.20,.0),(.265,.006),(.275,.012),(.262,.014),(.20,.008),(.14,.012)],F)
        for v in o.data.vertices: r_=math.hypot(v.co.x,v.co.y); v.co.z+=.9*max(0,abs(v.co.x)-.16)**1.3-.25*max(0,abs(v.co.y)-.17)
        lathe([(.150,.006),(.154,.02),(.151,.034)],lea((.4,.25,.15))); fe=ramp_mat([(0,(.10,.03,.01)),(.5,(.45,.14,.03)),(1,(.10,.16,.10))],.5,noise_k=.8)
        me=bpy.data.meshes.new('f'); V=[];Q=[]
        for i in range(13): t=i/12; w=.030*math.sin(math.pi*min(1,t*.9+.08))**.6; c=(.150+.06*t,.0+.20*t,.02+.27*t-.10*t*t); V+=[(c[0]-w*.3,c[1]-w,c[2]+w*.6),(c[0]+.006,c[1],c[2]),(c[0]+w*.3,c[1]+w,c[2]-w*.6)]
        for i in range(12): Q+=[(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]
        me.from_pydata(V,[],Q); add(me,fe)
    if k==4:   # innkeeper's toque
        F=tex_mat('fabric_leather_02' if os.path.exists('tx/fabric_leather_02_d.jpg') else 'rough_plaster_brick',4,tint=(1.6,1.5,1.35)) if 0 else mat((.72,.66,.56),.9,sheen=.6); lathe([(.148,0),(.152,.05),(.150,.10)],F); lathe(smoothp([(.148,.09),(.20,.14),(.215,.20),(.17,.25),(.08,.262),(0,.25)]),F,seg=200,rib=lambda a,t:1+.07*abs(math.sin(a*8.5))*(1-t*.6)+.02*math.sin(a*3))
    if k==5:   # corsair's tricorn
        F=lea((.28,.22,.2)); lathe(smoothp([(.145,0),(.146,.06),(.125,.11),(0,.125)]),F); o=lathe([(.14,.0)]+[(.14+.15*i/10,.0) for i in range(1,11)],F,seg=150)
        for v in o.data.vertices: a=math.atan2(v.co.x,-v.co.y); q=(math.hypot(v.co.x,v.co.y)-.14)/.15; f=abs(math.sin(a*1.5)); v.co.z+=q*(.17*f+.01); r_=1-.42*q*f; v.co.x*=r_; v.co.y*=r_
        o.modifiers.new('s','SOLIDIFY').thickness=.006; g=gold(); root_curve([((.14+.15)*(1-.42*abs(math.sin(a*1.5)))*math.sin(a),-(.14+.15)*(1-.42*abs(math.sin(a*1.5)))*math.cos(a),.17*abs(math.sin(a*1.5))+.012) for a in [i*math.tau/60 for i in range(61)]],.006,.006,g)
    if k==6:   # norse helm
        S_=steel(); lathe(smoothp([(.165,-.01),(.160,.05),(.125,.12),(.06,.165),(0,.185)]),S_); lathe([(.166,-.014),(.176,-.008),(.176,.028),(.166,.034)],brass()); 
        for a in (0,90): c=[(.172*math.cos(t)*(math.cos(R(a))),.172*math.cos(t)*math.sin(R(a)),.02+.168*math.sin(t)) for t in [i*math.pi/16 for i in range(17)]]; root_curve(c,.011,.011,brass())
        for i in range(14): a=i*math.tau/14; bpy.ops.mesh.primitive_uv_sphere_add(radius=.008,location=(.177*math.cos(a),.177*math.sin(a),.010)); bpy.context.object.data.materials.append(S_)
        h=ramp_mat([(0,(.60,.48,.32)),(.6,(.35,.24,.14)),(1,(.05,.035,.03))],.4,noise_k=.3,bump=.6,coat=.3)
        for s_ in(-1,1): root_curve([(s_*.14,0,.05),(s_*.22,0,.07),(s_*.285,-.01,.14),(s_*.28,-.03,.24),(s_*.23,-.05,.30)],.042,.006,h)
    if k==7:   # wizard's hat
        F=tex_mat('fabric_leather_01',5,tint=(.20,.22,.50)); o=lathe([(.150*(1-i/40)**.85+.004,i/40*.44) for i in range(41)],F,rib=lambda a,t:1+.05*math.sin(a*3+t*14)*min(1,t*3)+.03*math.sin(t*46))
        for v in o.data.vertices: q=max(0,v.co.z-.15); v.co.y+=q*q*2.2; v.co.x+=q*q*1.5; v.co.z-=q*q*.9
        o=lathe([(.145,.004),(.21,.0),(.285,.002),(.292,.008),(.28,.012),(.20,.008),(.145,.014)],F)
        for v in o.data.vertices: a=math.atan2(v.co.y,v.co.x); v.co.z+=.022*math.sin(a*3+1)*max(0,(math.hypot(v.co.x,v.co.y)-.15)/.14)
        lathe([(.152,.008),(.157,.022),(.152,.042)],lea((.6,.4,.25))); bpy.ops.mesh.primitive_torus_add(major_radius=.022,minor_radius=.005,location=(0,-.158,.026),rotation=(R(82),0,0)); bpy.context.object.data.materials.append(gold())
    if k==8:   # gentleman's topper
        F=mat((.022,.018,.026),.35,sheen=.8,coat=.2); lathe(smoothp([(.140,0),(.132,.08),(.138,.18),(.150,.225),(.146,.232),(0,.234)]),F); o=lathe([(.136,.004),(.19,.0),(.222,.01),(.226,.018),(.215,.018),(.18,.008),(.136,.012)],F); lathe([(.142,.008),(.1435,.02),(.140,.052)],mat((.35,.03,.08),.4,sheen=.5)); 
        for v in o.data.vertices: v.co.z+=.6*max(0,abs(v.co.x)-.17)
    if k==9:   # the old king's crown
        g=gold(); o=lathe([(.158,.0),(.166,.0),(.166,.05),(.172,.13),(.166,.13),(.158,.05)],g,seg=160)
        for v in o.data.vertices:
            if v.co.z>.1: a=math.atan2(v.co.y,v.co.x); v.co.z=.062+.105*abs(math.cos(a*4))**1.5
        lathe([(.166,.002),(.174,.006),(.166,.012)],g); lathe([(.167,.044),(.175,.05),(.167,.056)],g)
        for i in range(8): a=i*math.tau/8; c=[(.6,.01,.03),(.02,.25,.10),(.04,.09,.6)][i%3]; bpy.ops.mesh.primitive_uv_sphere_add(radius=.017,location=(.170*math.cos(a),.170*math.sin(a),.028)); o=bpy.context.object; o.scale=(1,1,.8); o.data.materials.append(mat(c,.05,trans=.4,coat=1,emit=c,ek=.15)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.012,location=(.170*math.cos(a),.170*math.sin(a),.172)); bpy.context.object.data.materials.append(g)
        lathe(smoothp([(.156,.02),(.150,.09),(.10,.13),(0,.14)]),mat((.25,.02,.05),.8,sheen=1),rib=lambda a,t:1+.05*math.sin(a*9))
    for o in set(bpy.data.objects)-old:
        if o.parent is None: o.parent=e
    e.location=(0,.045,.115); e.rotation_euler=(R(-7),0,0); e.scale=(1.05,)*3; return e
if __name__=='__main__':
    w,n=map(int,sys.argv[1].split('/')); jobs=[(k,f) for k in range(10) for f in FACES]+[(k,'bead') for k in range(10)]; only=sys.argv[2:] 
    for k,f in jobs[w::n]:
        if only and f'{k}{f}' not in only: continue
        reset(int(os.environ.get('SPP',72)),2)
        if f=='bead': light('AREA',(-5,-6,8),680,(1,.9,.78),4); light('AREA',(6,3,4),420,(.6,.78,1),3); world((.5,.5,.6),.4); cam(ortho=2.1); bead(SKIN[k]); render(f'out/w/{k}bead.png',128); continue
        wlight(); cam((0,-5,.45),(0,0,.13),ortho=.96); e=head(SKIN[k],f); h=hat(k); h.parent=e; e.rotation_euler=(R(6),0,R(38)); render(f'out/w/{k}{f}.png',int(320*float(os.environ.get('K',1)))); print('OK',k,f,flush=True)
