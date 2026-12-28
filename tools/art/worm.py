import sys; sys.path.insert(0,'.'); from lib import *; import numpy as np, bmesh
from mathutils import noise
def skin(col,rough=.34):
    m=mat(col,rough,sss=.35,coat=.55); t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; b.inputs['Coat Roughness'].default_value=.18; b.inputs['Subsurface Scale'].default_value=.05
    a=N.new('ShaderNodeVertexColor'); a.layer_name='c'; x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[6].default_value=(*col,1); L.new(a.outputs[0],x.inputs[7])
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=9; nz.inputs['Detail'].default_value=6; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.80,.70,.68,1); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].color=(1.15,1.1,1.05,1); r.color_ramp.elements[1].position=.7; L.new(nz.outputs[0],r.inputs[0]); y=N.new('ShaderNodeMix'); y.data_type='RGBA'; y.blend_type='MULTIPLY'; y.inputs[0].default_value=.75; L.new(x.outputs[2],y.inputs[6]); L.new(r.outputs[0],y.inputs[7]); 
    v=N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=16; bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.01; L.new(v.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal']); geo=N.new('ShaderNodeNewGeometry'); w=N.new('ShaderNodeMix'); w.data_type='RGBA'; L.new(geo.outputs['Backfacing'],w.inputs[0]); L.new(y.outputs[2],w.inputs[6]); w.inputs[7].default_value=(.10,.008,.008,1); L.new(w.outputs[2],b.inputs['Base Color']); return m
def ico(sub=6):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); me=bpy.data.meshes.new('i'); bm.to_mesh(me); bm.free(); return me
def setc(me,c): a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).ravel().astype(np.float32))
def G(d,w): return np.exp(-(d/w)**2)
def head(col,face='calm',belly=(1.35,1.4,1.35)):
    """a cheerful storybook worm: round head, big warm eyes, rosy cheeks. looks towards -Y"""
    from friends import eye,lid,smile,grin,blush,ball,tube,on,vcol
    e0=bpy.data.objects.new('head',None); bpy.context.scene.collection.objects.link(e0); c=(0,0,0); r=(.212,.200,.205)
    me=ico(7); n=len(me.vertices); v=np.zeros(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); x,y,z=v.T; k=np.ones((n,3))
    ck=1+.05*np.exp(-((z+.30)/.35)**2)*np.clip(-y+.3,0,1); p=v*np.array(r)*ck[:,None]; mz=np.exp(-((x/.62)**2+((z+.42)/.38)**2))*np.clip(-y,0,1); pass
    for q in(-.80,-.64): g=G(z-q-.10*y,.022); p*=(1-.022*g)[:,None]; k*=(1-.22*g)[:,None]
    lt=np.clip((-.15-z)/.5,0,1)[:,None]*np.clip(-y+.2,0,1)[:,None]; k=k*(1-lt)+k*np.array(belly)*lt; me.vertices.foreach_set('co',p.ravel()); setc(me,k); me.update(); add(me,skin(col)).parent=e0
    R2=tuple(q*1.035 for q in r); ck=(min(1,col[0]*1.3+.18),col[1]*.55+.04,col[2]*.6+.06)
    for s in(-1,1):
        blush(c,R2,s*52,-16,.058,e0,ck)
        if face=='blink': tube([on(c,R2,s*23+13*t,9+10*(1-t*t),1.0) for t in [i/6 for i in range(-6,7)]],.0085,.0085,mat((.07,.025,.02),.5),e0)
        else: eye(on(c,r,s*23,14,.86),.079 if face!='wow' else .086,(s*.05,-1,.02),pupil=30 if face!='wow' else 25,ring=(44 if face!='wow' else 40),iris=(.13,.05,.018),white=(.93,.91,.87),parent=e0); L=(on(c,r,s*23,14,.86),.079 if face!='wow' else .086); lid(*L,skin(col),(s*.05,-1,.02),{'calm':56,'happy':54,'wow':66}[face],1,e0); lid(*L,skin(col),(s*.05,-1,.02),{'calm':64,'happy':52,'wow':66}[face],0,e0)
        up={'calm':0,'happy':.010,'wow':.028,'blink':0}[face]; a=on(c,r,s*13,40,1.06); b=on(c,r,s*33,37,1.06); m_=((a[0]+b[0])/2,(a[1]+b[1])/2-.006,(a[2]+b[2])/2+.016)
    if face=='happy': grin(c,R2,27,-16,27,parent=e0,k=1.022)
    elif face=='wow': grin(c,R2,11,-21,20,parent=e0,k=1.022)
    else: smile(c,R2,27,-26,13,.0085,parent=e0)
    return e0
def bead(col):
    me=ico(6); n=len(me.vertices); v=np.zeros(n*3); me.vertices.foreach_get('co',v); v=v.reshape(-1,3); setc(me,(1+.3*np.clip(-v[:,2],0,1))[:,None]*np.ones((n,3))); add(me,skin(col))
def wlight(): light('POINT',(-1.1,-1.5,1.7),105,(1,.88,.72),.32); light('POINT',(1.3,.8,.9),60,(.55,.76,1),.3); light('AREA',(.4,-2.4,-.5),11,(1,.85,.75),2); world((.5,.5,.6),.55)
from sprites import lathe,smoothp,ramp_mat,tint,root_curve
FACES=['calm','happy','wow','blink']
SKIN=[(.86,.36,.27),(.33,.18,.42),(.20,.34,.14),(.52,.27,.09),(.62,.42,.20),(.13,.33,.40),(.50,.13,.07),(.16,.17,.42),(.55,.19,.30),(.66,.38,.06)]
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
        for s_ in(-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.074,minor_radius=.0065,major_segments=64,location=(s_*.078,-.262,-.078),rotation=(R(84),0,R(s_*14))); bpy.context.object.data.materials.append(brass()); root_curve([(s_*.150,-.245,-.07),(s_*.205,-.12,-.06),(s_*.205,.0,-.05)],.005,.005,brass()); bpy.ops.mesh.primitive_uv_sphere_add(radius=.072,location=(s_*.078,-.262,-.078),rotation=(R(84),0,R(s_*14))); o=bpy.context.object; o.scale=(1,1,.05); o.data.materials.append(mat((.95,1,1),.02,trans=1,ior=1.05,alpha=.12))
        root_curve([(-.012,-.27,-.066),(0,-.275,-.060),(.012,-.27,-.066)],.006,.006,brass())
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
        wlight(); cam((0,-5,.45),(0,0,.13),ortho=.96); e=head(SKIN[k],f); h=hat(k); h.parent=e; e.rotation_euler=(R(4),0,R(24)); render(f'out/w/{k}{f}.png',int(320*float(os.environ.get('K',1)))); print('OK',k,f,flush=True)
