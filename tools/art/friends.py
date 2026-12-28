# friendly storybook critters: round shapes, soft fur, big warm eyes and a smile
import sys; sys.path.insert(0,'.'); from lib import *; import numpy as np, bmesh
from mathutils import noise
def unit(v): v=np.array(v,float); return v/np.linalg.norm(v)
def ball(rad,loc=(0,0,0),m=None,sub=5,rot=(0,0,0),f=None,parent=None):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); me=bpy.data.meshes.new('b')
    if f:
        for v in bm.verts: v.co=Vector(f(v.co.copy()))
    bm.to_mesh(me); bm.free(); o=add(me,m,loc,rot,rad); o.parent=parent; return o
def tube(pts,r0,r1,m,parent=None):
    from wall import root_curve; o=root_curve(pts,r0,r1,m); o.parent=parent; return o
def on(c,rad,az,el,k=1.0): a,e=R(az),R(el); return (c[0]+k*rad[0]*math.cos(e)*math.sin(a),c[1]-k*rad[1]*math.cos(e)*math.cos(a),c[2]+k*rad[2]*math.sin(e))
def vcol(me,c):
    a=me.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).ravel().astype(np.float32))
def vmat(rough=.12,coat=1,sss=0):
    m=mat((1,1,1),rough,coat=coat,sss=sss); t=m.node_tree; a=t.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; t.links.new(a.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color']); t.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.03; return m
def eye(loc,r,look=(0,-1,.05),iris=(.30,.13,.035),pupil=25,ring=44,white=(.86,.84,.80),parent=None,spark=1):
    g=unit(look); o=ball(1,loc,None,6,parent=parent); o.scale=(r,)*3; me=o.data; n=len(me.vertices); q=np.zeros(n*3); me.vertices.foreach_get('co',q); q=q.reshape(-1,3)
    A=np.degrees(np.arccos(np.clip(q@g,-1,1))); w=lambda e,s=2.5:np.clip((e-A)/s+.5,0,1)[:,None]; c=np.tile(white,(n,1)); ic=np.array(iris)*(.75+1.5*np.clip((A-pupil)/(ring-pupil),0,1))[:,None]*(1.25-.7*np.clip(q[:,2:3]*2,-.4,1)); c=c*(1-w(ring))+ic*w(ring); c=c*(1-.7*np.exp(-((A-ring)/3)**2))[:,None]; c=c*(1-w(pupil))+np.array([.006,.004,.004])*w(pupil); vcol(me,c); me.materials.append(vmat())
    if spark:
        up=np.array([0,0,1.]); u=unit(up-g*(up@g)); s=np.cross(g,u); wm=mat((1,1,1),.4,emit=(1,.98,.92),ek=1.7)
        for a,b,k in((.36,-.30,.20),(-.30,.26,.09)): d=unit(g+u*a+s*b); ball((r*k,)*3,tuple(np.array(loc)+d*r*.97),wm,3,parent=parent)
    return o
def lid(loc,r,m,look,ang,top=1,parent=None):   # a soft eyelid: a slightly bigger shell, cut by a tilted plane
    g=unit(look); up=np.array([0,0,1.]); u=unit(up-g*(up@g)); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=6,radius=1); a=R(ang); no=(u if top else -u)*math.cos(a)-g*math.sin(a); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,0),plane_no=no,clear_inner=True); me=bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); n=len(me.vertices); vcol(me,np.tile([.97,.93,.92],(n,1))); o=add(me,m,loc,scale=r*1.045); o.parent=parent; k=o.modifiers.new('s','SOLIDIFY'); k.thickness=.09; k.offset=1; return o
def smile(c,rad,w=30,el=-22,lift=11,r=.012,m=None,az=0,parent=None):
    m=m or mat((.10,.02,.02),.5); tube([on(c,rad,az+w*t,el+lift*t*t,1.005) for t in [i/8 for i in range(-8,9)]],r,r,m,parent)
    for s in(-1,1): ball((r*1.25,)*3,on(c,rad,az+s*w,el+lift,1.004),m,3,parent=parent)
def grin(c,rad,w=26,el=-16,dep=26,az=0,parent=None,k=1.012):   # an open, laughing mouth: a D laid on the face, with a tongue
    def patch(f,m,k_):
        V=[];F=[]; nu,nv=24,10
        for j in range(nv+1):
            for i in range(nu+1): a,b=f(i/nu*2-1,j/nv); V.append(on(c,rad,az+a,b,k_))
        for j in range(nv):
            for i in range(nu): p=j*(nu+1)+i; F.append((p,p+1,p+nu+2,p+nu+1))
        me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); o=add(me,m); o.parent=parent; return o
    top=lambda t:el+6*t*t; bot=lambda t:el-dep*math.sqrt(max(0,1-t*t))+6*t*t
    patch(lambda t,v:(w*t,top(t)*(1-v)+bot(t)*v),mat((.16,.012,.018),.5),k); patch(lambda t,v:(w*.62*t,(el-dep*.97*math.sqrt(max(0,1-(t*.62)**2)))*(1-v)+(el-dep*(.62+.16*(1-t*t)))*v+1),mat((.80,.22,.22),.35,sss=.2),k+.006)
    rim=[on(c,rad,az+w*t,top(t),k) for t in [i/12 for i in range(-12,13)]]+[on(c,rad,az+w*t,bot(t),k) for t in [math.sin(i/16*math.pi/2) for i in range(16,-17,-1)]]; tube(rim,.008*rad[0]/.2,.008*rad[0]/.2,mat((.30,.05,.04),.5),parent)
def blush(c,rad,az,el,r,parent=None,col=(1,.25,.2)):
    m=mat(col,.8,alpha=1); t=m.node_tree; N=t.nodes; tc=N.new('ShaderNodeTexCoord'); g=N.new('ShaderNodeTexGradient'); g.gradient_type='SPHERICAL'; mp=N.new('ShaderNodeMath'); mp.operation='MULTIPLY'; mp.inputs[1].default_value=.62; t.links.new(tc.outputs['Object'],g.inputs[0]); t.links.new(g.outputs[1],mp.inputs[0]); t.links.new(mp.outputs[0],N['Principled BSDF'].inputs['Alpha'])
    V=[];F=[]; k=20; n=8; P0=np.array(on(c,rad,az,el,1.006)); nr=unit(np.array(P0)-np.array(c)); 
    for j in range(n+1):
        for i in range(k): a=i*math.tau/k; q=np.array(on(c,rad,az+math.degrees(r*j/n*math.cos(a)/rad[0]),el+math.degrees(r*j/n*math.sin(a)/rad[2]),1.006)); V.append(tuple((q-P0)/r))
    for j in range(n):
        for i in range(k): F.append((j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i))
    me=bpy.data.meshes.new('bl'); me.from_pydata(V,[],F); o=add(me,m,tuple(P0),scale=r); o.parent=parent; o.visible_shadow=False
def fur(o,m,n=5000,ln=.10,r=.006,clump=.2):
    o.data.materials.append(m) if not o.data.materials else None; o.modifiers.new('h','PARTICLE_SYSTEM'); s=o.particle_systems[0].settings; s.type='HAIR'; s.count=n; s.hair_length=ln; s.hair_step=4; s.radius_scale=r; s.root_radius=1; s.tip_radius=.1; s.child_type='INTERPOLATED'; s.rendered_child_count=6; s.clump_factor=clump; s.roughness_2=.03; s.brownian_factor=.01; s.material=1
def soft(col,rough=.7): return mat(col,rough,sss=.15,sheen=.6)
def glossy(col): return mat(col,.25,coat=.8,sss=.08)
DK=(.045,.028,.022)
def ladybug():
    red,dk=glossy((.72,.045,.02)),glossy(DK); c=(0,.0,0); ball((.80,.72,.62),(0,.12,.05),red,6,f=lambda p:(p.x,p.y,p.z if p.z>-.35 else -.35)); ball((.70,.62,.25),(0,.12,-.22),dk)
    tube([(0,-.60*math.cos(a)+.12,.05+.625*math.sin(a)) for a in [i*math.pi/14 for i in range(1,14)]],.014,.014,dk)
    for x,az,s in((.0,32,.15),(0,70,.13),(0,48,.11),(0,-30,.13),(0,-66,.15),(0,-50,.10)):
        for i,el in enumerate((62,34,52,58,28,22)): 
            if i==[32,70,48,-30,-66,-50].index(az): p=on((0,.12,.05),(.80,.72,.62),az,el,.985); ball((s,s,.03),p,mat(DK,.38,coat=.4),4,rot=tuple(math.degrees(a) for a in (Vector(p)-Vector((0,.12,.05))).to_track_quat('Z','Y').to_euler()))
    h=(0,-.58,.02); hr=(.42,.36,.38); ball(hr,h,soft((.10,.05,.04),.4)); fc=(0,-.62,-.02); fr=(.36,.35,.32); ball(fr,fc,soft((.90,.62,.42),.5))
    for s in(-1,1): eye((s*.145,-.90,.10),.135,(s*.10,-1,.04)); blush(fc,fr,s*52,-22,.10); tube([(s*.14,-.62,.36),(s*.20,-.70,.56),(s*.30,-.76,.64)],.022,.018,dk); ball((.055,)*3,(s*.30,-.76,.65),dk,4)
    smile(fc,fr,30,-30,12,.016)
    for s in(-1,1):
        for y in(-.25,.12,.45): ball((.10,.13,.08),(s*.66,y,-.36),dk,4)
def snail():
    sk=soft((.80,.52,.30),.45); c=[(-1.05,0,-.70),(-.75,0,-.66),(-.4,0,-.60),(.2,0,-.58),(.55,0,-.42),(.66,0,-.05),(.66,0,.12)]; tube(c,.05,.21,sk); ball((.055,)*3,(-1.05,0,-.70),sk,4); ball((.62,.24,.13),(-.15,0,-.62),sk)
    V=[];F=[]; n=150; sg=22
    for i in range(n+1):
        t=i/n; a=t*math.tau*2.6; r=.50*(1-t)**1.05+.015; w=.27*(1-t)**.9+.02; cx=-.20+r*math.cos(-a-.9); cz=-.02+r*math.sin(-a-.9); y=-.30*t
        for j in range(sg): b=j*math.tau/sg; q=w*(1+.03*math.sin(t*190)); V.append((cx+q*math.cos(b)*math.cos(-a-.9),y+q*1.05*math.sin(b),cz+q*math.cos(b)*math.sin(-a-.9)))
    for i in range(n):
        for j in range(sg): k=(j+1)%sg; F.append((i*sg+j,i*sg+k,(i+1)*sg+k,(i+1)*sg+j))
    me=bpy.data.meshes.new('sh'); me.from_pydata(V,[],F); t=np.repeat(np.linspace(0,1,n+1),sg); A=np.array([.62,.22,.10]);B=np.array([.95,.66,.30]); s=(.5+.5*np.sin(t*150))**2; vcol(me,(A[None]*(1-s[:,None])+B[None]*s[:,None])*(1-.25*t[:,None])); me.materials.append(vmat(.3,.7)); add(me,None); ball((.40,.22,.40),(-.20,.03,-.02),mat((.45,.16,.07),.4))
    h=(.70,-.02,.20); hr=(.30,.28,.27); ball(hr,h,sk)
    for s in(-1,1): tube([(.70+s*.13,-.06,.38),(.70+s*.17,-.08,.62)],.045,.040,sk); eye((.70+s*.18,-.10,.74),.135,(.05+s*.05,-1,.0),ring=52); lid((.70+s*.18,-.10,.74),.135,sk,(.05+s*.05,-1,0),52); blush(h,hr,s*46+8,-12,.075)
    smile(h,hr,30,-22,13,.014,az=6)
def bee():
    y=soft((.95,.52,.06),.85); b=(0,0,0); e=ball((.66,.55,.55),(-.08,0,-.05),None,6); me=e.data; n=len(me.vertices); q=np.zeros(n*3); me.vertices.foreach_get('co',q); q=q.reshape(-1,3); s=np.clip((np.sin(q[:,0]*7.2+.2)-.15)*7,0,1)[:,None]; vcol(me,np.array([.93,.50,.05])*(1-s)+np.array([.055,.030,.022])*s); m=vmat(.8,0); m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.6; me.materials.append(m); fur(e,m,3500,.07,.006)
    h=(.50,-.16,.10); hr=(.38,.35,.36); H=ball(hr,h,y); 
    for s,az in((-1,-24),(1,24)): p=on(h,hr,az,10,.92); eye(p,.125,(.10+s*.06,-1,.0)); blush(h,hr,s*54,-18,.085); tube([(.5+s*.12,-.2,.42),(.5+s*.17,-.26,.62),(.5+s*.27,-.32,.68)],.020,.016,glossy(DK)); ball((.05,)*3,(.5+s*.27,-.32,.69),glossy(DK),4)
    smile(h,hr,27,-26,12,.015)
    w=mat((.85,.94,1),.12,trans=.75,ior=1.08,alpha=.55,coat=.8,emit=(.8,.9,1),ek=.12)
    for x,r,s in((-.28,24,1),(.06,-14,.85)): ball((.23*s,.03,.46*s),(x,.05,.78),w,5,rot=(0,-r,0))
    for x in(-.35,-.05,.22): ball((.07,.07,.10),(x,-.12,-.60),glossy(DK),4)
def butterfly(col=((.10,.34,.85),(.55,.80,1))):
    dk=soft(DK); 
    def wing(s,pts,k):
        V=[(0,0,0)];n=len(pts)*8; P=smooth(pts,8); me=bpy.data.meshes.new('w'); N=10; V=[];F=[]; C=[]
        cx=.10;cz=np.mean([p[1] for p in pts])*.25
        for j in range(N+1):
            for p in P:
                u=j/N; x=cx*(1-u)+p[0]*u; z=cz*(1-u)+p[1]*u; V.append((s*x,-.10-.10*math.sin(u*1.8)+k*.03,z)); vein=0; e=np.clip((u-.80)/.05,0,1); a=np.array(col[0])*(.35+.65*u)+np.array(col[1])*.45*np.exp(-((u-.55)/.18)**2); C.append(a*(1-e)+np.array([.03,.022,.035])*e)
        L=len(P)
        for j in range(N):
            for i in range(L): F.append((j*L+i,j*L+(i+1)%L,(j+1)*L+(i+1)%L,(j+1)*L+i))
        me.from_pydata(V,[],F); vcol(me,np.array(C)); m=vmat(.45,.25); m.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.5; me.materials.append(m); add(me,None)
        for q in P[2::7]: d=ball((.019,.008,.019),(s*q[0]*.91,-.235+k*.03,q[1]*.91),mat((1,.95,.85),.5),3)
    for s in(-1,1): wing(s,[(.08,.05),(.30,.55),(.72,.86),(.96,.72),(.92,.36),(.62,.05),(.3,-.05)],0); wing(s,[(.08,-.02),(.45,-.04),(.72,-.24),(.70,-.56),(.44,-.72),(.20,-.48)],-1)
    ball((.10,.10,.36),(0,-.16,-.14),dk); h=(0,-.26,.27); hr=(.20,.18,.19); ball(hr,h,soft((.88,.58,.38),.5))
    for s in(-1,1): eye(on(h,hr,s*25,12,.9),.072,(s*.08,-1,.03)); blush(h,hr,s*56,-20,.05); tube([(s*.06,-.24,.43),(s*.12,-.27,.62),(s*.22,-.28,.70)],.012,.010,dk); ball((.03,)*3,(s*.22,-.28,.71),dk,3)
    smile(h,hr,28,-28,12,.010)
def smooth(pts,k):
    n=len(pts); out=[]
    for i in range(n):
        a,b,c,d=(np.array(pts[(i+q)%n],float) for q in(-1,0,1,2))
        for j in range(k): t=j/k; out.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return out
def mouse():
    g=soft((.42,.28,.19),.9); pk=soft((.90,.45,.38),.5); b=ball((.60,.48,.50),(-.18,.08,-.22),g,6,f=lambda p:(p.x,p.y,p.z*(1 if p.z>0 else .85))); fur(b,g,5000,.075,.005)
    h=(.42,-.12,.12); hr=(.40,.36,.36); H=ball(hr,h,g,6); fur(H,g,2600,.035,.004); ball((.17,.17,.13),(.50,-.45,.0),soft((.85,.66,.50),.8)); ball((.055,.05,.045),(.515,-.62,.06),glossy((.85,.25,.25)))
    for s in(-1,1): a=ball((.25,.07,.26),(.42+s*.33,-.02,.50),g,5,rot=(0,s*24,0)); ball((.18,.05,.19),(.42+s*.33,-.075,.50),pk,5,rot=(0,s*24,0)); eye(on(h,hr,s*30+4,14,.95),.105,(.06+s*.06,-1,.03),pupil=30,ring=60); blush(h,hr,s*62+4,-20,.08)
    mc=(.50,-.45,.0); mr=(.17,.17,.13); smile(mc,mr,38,-30,16,.010,az=6)
    for s in(-1,1): ball((.10,.13,.07),(-.05+s*.22,-.34,-.62),pk,4); ball((.065,.07,.08),(.22+s*.12,-.47,-.24),pk,4)
    tube([(-.70,.1,-.42),(-.95,.05,-.40),(-1.1,0,-.15),(-1.0,0,.12),(-1.12,0,.30)],.045,.018,pk)
def batty(ph):
    f={0:.55,1:.08,2:-.42}[ph]; g=soft((.26,.15,.30),.9); w=mat((.50,.24,.42),.55,sss=.35); pk=soft((.85,.42,.45),.6); z0=.05
    b=ball((.33,.29,.32),(0,0,z0),g,6); fur(b,g,4500,.055,.005); c=(0,0,z0); r=(.345,.305,.335)
    for s in(-1,1):
        ball((.115,.05,.19),(s*.20,-.02,z0+.36),g,5,rot=(0,s*20,0)); ball((.072,.03,.13),(s*.20,-.065,z0+.355),pk,5,rot=(0,s*20,0))
        tip=(s*1.0,.06,z0+f*.95+.10); top=[(s*.24,.05,z0+.10),(s*.62,.05,z0+f*.62+.24),tip]; bot=[(s*.92,.05,z0+f*.7-.22),(s*.66,.05,z0+f*.4-.26),(s*.42,.05,z0+f*.18-.28),(s*.22,.05,z0-.12)]
        out=[]; P=[tip]+bot
        for a,d in zip(P,P[1:]):
            for i in range(8): t=i/8; k=math.sin(t*math.pi)*.075; out.append((a[0]*(1-t)+d[0]*t,.05,a[2]*(1-t)+d[2]*t+k))
        out.append(bot[-1]); up=[tuple((1-t)**2*np.array(top[0])+2*t*(1-t)*np.array((s*.55,.05,z0+f*.55+.38))+t*t*np.array(tip)) for t in [i/len(out) for i in range(len(out)+1)]][1:]; low=out[::-1]; n=min(len(up),len(low)); V=list(up[:n])+list(low[:n]); me=bpy.data.meshes.new('w'); me.from_pydata(V,[],[(i,i+1,n+i+1,n+i) for i in range(n-1)]); o=add(me,w); o.modifiers.new('s','SOLIDIFY').thickness=.025
        el=up[n//2]
        for d in bot[:3]: tube([el,((el[0]+d[0])/2,.03,(el[2]+d[2])/2+.03),d],.016,.008,g)
        tube([top[0]]+up[::4]+[tip],.028,.014,g); eye(on(c,r,s*25,14,.93),.098,(s*.06,-1,.0),pupil=30,ring=52); blush(c,r,s*55,-12,.07); ball((.05,.05,.04),(s*.11,-.08,z0-.33),pk,4)
    ball((.035,.03,.025),on(c,r,0,-4,1.02),glossy((.80,.30,.32)),4); smile(c,r,24,-24,11,.012)
    for s in(-1,1): o=ball((.014,.012,.03),on(c,r,s*9,-27,1.01),mat((1,.98,.92),.3),3)
def crabby():
    c_=glossy((.86,.20,.07)); lt=glossy((.95,.42,.20)); b=(0,0,-.10); r=(.66,.46,.42); ball(r,b,c_,6,f=lambda p:Vector(p)*(1+.012*noise.noise(p*9)))
    for i in range(9): q=on(b,r,-60+i*15,40+8*math.sin(i*2.1),.985); ball((.035,)*3,q,lt,3)
    for s in(-1,1):
        tube([(s*.17,-.25,.22),(s*.19,-.30,.50)],.05,.045,c_); eye((s*.20,-.33,.62),.155,(s*.04,-1,.02)); blush(b,r,s*44,-6,.11); tube([(s*.55,-.12,-.08),(s*.80,-.2,.02),(s*.86,-.25,.22)],.085,.075,c_)
        ball((.21,.15,.25),(s*.88,-.26,.42),c_,5,rot=(0,s*12,0)); ball((.10,.17,.17),(s*(.88+.03),-.28,.60),mat((.012,.02,.02),.9),4) if 0 else None
        tube([(s*.78,-.28,.50),(s*.72,-.28,.72),(s*.82,-.28,.86)],.085,.03,c_); tube([(s*1.0,-.28,.50),(s*1.09,-.28,.70),(s*.97,-.28,.88)],.085,.03,lt)
        for k in range(3): tube([(s*(.42+.05*k),.05*k,-.36),(s*(.66+.07*k),-.02+.05*k,-.40),(s*(.70+.11*k),-.05,-.62+.05*k)],.065,.040,c_); ball((.046,)*3,(s*(.70+.11*k),-.05,-.62+.05*k),c_,4)
    smile(b,r,24,-10,10,.020)
def turtle():
    sk=soft((.30,.52,.20),.45); sh=vmat(.35,.5); c=(-.12,.05,.0); r=(.74,.52,.46); o=ball((1,1,1),c,None,6,f=lambda p:(p.x,p.y,p.z if p.z>-.15 else -.15+(p.z+.15)*.3)); o.scale=r; me=o.data; n=len(me.vertices); q=np.zeros(n*3); me.vertices.foreach_get('co',q); q=q.reshape(-1,3); rng=np.random.default_rng(2); S=np.array([(.0,-.55,.8),(-.62,-.45,.6),(.62,-.45,.6),(-.35,-.95,.05),(.32,-.95,.05),(-.9,-.55,.0),(.9,-.5,.0),(0,.4,.9),(-.6,.3,.7),(.6,.3,.7),(-.95,.3,.1),(.95,.3,.1)]); S/=np.linalg.norm(S,axis=1)[:,None]; d=np.sort(np.linalg.norm(q[:,None]-S[None],axis=2),1); e=np.clip((d[:,1]-d[:,0]-.03)/.09,0,1)[:,None]; vcol(me,np.array([.70,.50,.20])*(1-e)+np.array([.32,.17,.06])*e*(1.25-.6*d[:,:1])); me.vertices.foreach_set('co',(q*(1+.035*e)).ravel()); me.materials.append(sh); ball((.66,.46,.14),(-.12,.05,-.12),soft((.85,.70,.40)))
    h=(.80,-.12,.16); hr=(.30,.27,.27); tube([(.4,-.05,-.05),(.62,-.08,.0),(.76,-.1,.08)],.16,.17,sk); ball(hr,h,sk)
    for s in(-1,1): eye(on(h,hr,s*28+6,14,.93),.100,(.08+s*.06,-1,.02),ring=54); lid(on(h,hr,s*28+6,14,.93),.100,sk,(.08+s*.06,-1,.02),56); blush(h,hr,s*58+6,-18,.065)
    smile(h,hr,28,-24,12,.013,az=6)
    fl=lambda a:ball((.46,.05,.17),a[0],sk,5,rot=a[1]); fl(((.30,-.42,-.34),(20,48,0))); fl(((.24,.42,-.10),(-20,18,0))); ball((.24,.05,.12),(-.72,-.30,-.24),sk,5,rot=(10,-30,0)); ball((.10,.04,.05),(-.88,.03,-.06),sk,4)
def starfish():
    m=soft((.92,.42,.16),.55); lt=soft((1,.74,.42),.5); r=(.42,.24,.42)
    for i in range(5):
        a=math.pi/2+i*math.tau/5; d=(math.cos(a),0,math.sin(a)); o=tube([(d[0]*.1,0,d[2]*.1),(d[0]*.45,0,d[2]*.45),(d[0]*.85+.05*math.sin(i*2),0,d[2]*.85)],.27,.13,m); ball((.135,)*3,(d[0]*.85+.05*math.sin(i*2),0,d[2]*.85),m,4)
        for q in(.52,.68,.82): ball((.036,)*3,(d[0]*q+.04*math.sin(i*2)*q,-.20+(q-.4)*.16,d[2]*q),lt,3)
    ball(r,(0,0,0),m)
    for s in(-1,1): eye((s*.15,-.22,.09),.115,(s*.06,-1,.02),ring=54); lid((s*.15,-.22,.09),.115,m,(s*.06,-1,.02),54); blush((0,0,0),r,s*48,-14,.08)
    smile((0,0,0),r,26,-24,12,.015)
def face_on(e,c,r,s=1): pass
ALL={'ladybug':('day',ladybug),'snail':('day',snail),'bee':('day',bee),'butterfly':('day',butterfly),'butterfly2':('day',lambda:butterfly(((.85,.26,.04),(1,.72,.25)))),'mouse':('day',mouse),'crab':('day',crabby),'turtle':('day',turtle),'starfish':('day',starfish),'bat0':('day',lambda:batty(0)),'bat1':('day',lambda:batty(1)),'bat2':('day',lambda:batty(2))}
if __name__=='__main__':
    from sprites import aim
    w,n=map(int,sys.argv[1].split('/'))
    for k in (sys.argv[2:] or list(ALL))[w::n]:
        kind,f=ALL[k]; reset(int(os.environ.get('SPP',72)),2); rig(kind); light('AREA',(-1,-7,1.5),170,(1,.93,.85),4); f(); aim() if k[:3]!='bat' else cam((0,-10,.9),(0,0,.1),ortho=2.3); render(f'out/s/{k}.png',int(330*float(os.environ.get('K',1)))); print('OK',k,flush=True)
