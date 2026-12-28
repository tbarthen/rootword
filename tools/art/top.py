import sys; sys.path.insert(0,'.'); from wall import *
D=14.3; ZT=5.0; ZB=-1.2; CH=1.05
def hdri(n,rot=0,k=1,clampv=0,sat=1):
    w=bpy.context.scene.world; t=w.node_tree; N=t.nodes; L=t.links; b=N.get('Background') or N.new('ShaderNodeBackground'); o=[x for x in N if x.type=='OUTPUT_WORLD'] or [N.new('ShaderNodeOutputWorld')]; L.new(b.outputs[0],o[0].inputs[0]); e=N.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(os.path.abspath(f'hd/{n}.hdr')); m=N.new('ShaderNodeMapping'); tc=N.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value=(0,0,R(rot)); L.new(tc.outputs['Generated'],m.inputs[0]); L.new(m.outputs[0],e.inputs[0]); h=N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; L.new(e.outputs[0],h.inputs['Color']); L.new(h.outputs[0],b.inputs[0]); b.inputs[1].default_value=k
def tcam(px=96):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); bpy.context.scene.collection.objects.link(o); o.location=(0,-D,CH); o.rotation_euler=(R(90),0,0); d.sensor_width=36; d.lens=36*D/W; d.shift_y=((ZT+ZB)/2-CH)/W; bpy.context.scene.camera=o; d.dof.use_dof=False; return d
def ground(tex,scale=.35,tint=None,bump=.12,seed=2,depth=7,dip=0,face='excavated_soil_wall',ftint=(.5,.42,.35)):
    """the last strip of land before the cut, front edge at y=0"""
    n=pnoise(256,128,(8,4),seed,4)-.5; vs=[]; fs=[]; nx,ny=240,60
    for j in range(ny+1):
        for i in range(nx+1):
            x=-W/2-4+i/nx*(W+8); y=(j/ny)**1.6*depth*2; vs.append((x,y,(n[int(j/ny*127)][int(i/nx*255)])*bump*2-dip*y))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    k=len(vs)
    for i in range(nx+1): x,y,z=vs[i]; vs.append((x,.0+.1*math.sin(x*3),-2.2))
    top_n=len(fs)
    for i in range(nx): fs.append((i+1,i,k+i,k+i+1))
    me=bpy.data.meshes.new('g'); me.from_pydata(vs,[],fs); o=add(me,tex_mat(tex,scale,tint=tint)); me.materials.append(tex_mat(face,.4,tint=ftint)); me.polygons.foreach_set('material_index',[0]*top_n+[1]*nx); return lambda x,y: n[int(min(127,(y/2/depth)**(1/1.6)*127))][int(min(255,max(0,(x+W/2+4)/(W+8)*255)))]*bump*2-dip*y
def variants(n,size=1,pick=None):
    """each mesh of a set, as its own standing piece"""
    e=load(ph(n),size=1); out=[]
    for o in sorted([o for o in e.children_recursive if o.type=='MESH'],key=lambda o:o.name):
        if 'LOD' in o.name and 'LOD0' not in o.name: continue
        lo,hi=bounds([o]); 
        if max(hi-lo)<1e-4: continue
        M=Matrix.Scale(size/max(hi-lo),4)@Matrix.Translation((-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z))@o.matrix_world; out.append((o.data,M,o))
    for *_,o in out: o.parent=None; o.hide_render=True; o.location=(0,200,0)
    return out
def put(v,x,y,z,k=1,rz=0,tilt=(0,0)):
    me,M,_=v; c=bpy.data.objects.new('p',me); bpy.context.scene.collection.objects.link(c); c.matrix_world=Matrix.Translation((x,y,z))@Euler((R(tilt[0]),R(tilt[1]),R(rz))).to_matrix().to_4x4()@Matrix.Scale(k,4)@M; return c
def grass(vs,h,rng,n=1500,k=(.35,.8),depth=5,front=.6):
    for i in range(n):
        y=0.02+(rng.random()**1.8)*depth if rng.random()>front else rng.uniform(0,.35); x=rng.uniform(-W/2-1,W/2+1); put(rng.choice(vs),x,y,h(x,y)-.03,rng.uniform(*k),rng.uniform(0,360),(rng.uniform(-9,9),rng.uniform(-9,9)))
def prop(n,x,y,h,size=1,rz=0,tilt=(0,0),pick=None,sink=.04): e=load(ph(n),size=size,floor=True,pick=pick,rot=(0,0,0)); z=h(x,y)-sink; e.rotation_euler=(R(tilt[0]),R(tilt[1]),R(rz)); bpy.context.view_layer.update(); lo,hi=bounds(list(e.children_recursive)); e.location=e.location+Vector((x-(lo.x+hi.x)/2,y-(lo.y+hi.y)/2,z-lo.z)); return e
def haze(col,dens,y0=3,y1=60,z1=8):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,(y0+y1)/2,z1/2-1)); o=bpy.context.object; o.scale=(200,y1-y0,z1); m=bpy.data.materials.new('h'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); s=t.nodes.new('ShaderNodeVolumeScatter'); s.inputs['Color'].default_value=(*col,1); s.inputs['Density'].default_value=dens; q=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(s.outputs[0],q.inputs['Volume']); o.data.materials.append(m)
def shoot(out,px=96):
    tcam(); render(out,int(W*px),int(round((ZT-ZB)*px)),False)
    im=Image.open(out).convert('RGBA'); a=np.asarray(im).copy(); h=a.shape[0]; z=ZT-(np.arange(h)+.5)/h*(ZT-ZB); al=np.clip((z+1.0)/.75,0,1); al=al*al*(3-2*al); a[...,3]=(al[:,None]*255).astype('uint8'); Image.fromarray(a).save(out)

def sword(x,y,h,size=1.7,n='antique_estoc',tilt=(0,8)):
    """a blade driven into a mossy stone"""
    prop('rock_moss_set_01',x,y,h,1.5,30,pick=1,sink=.25); e=load(ph(n),size=size); lo,hi=bounds(list(e.children_recursive)); d=hi-lo; print('sword dims',tuple(d)); return e
def fill(kind='warm'):
    c={'warm':(1,.82,.58),'cool':(.7,.82,1),'mag':(.85,.75,1),'fire':(1,.6,.35)}[kind]; light('AREA',(-9,-9,7),4200,c,5,(0,0,.5))

from sprites import tint,column,shroom,crystals,egg,nest
def G_(fn,x,y,z,k=1,rz=0,tilt=0):   # place something built at the origin (sitting on z=-1)
    old=set(bpy.data.objects); fn(); new=[o for o in bpy.data.objects if o not in old]; e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    e.scale=(k,)*3; e.location=(x,y,z+k); e.rotation_euler=(0,R(tilt),R(rz)); return e
def blade(x,y,h,size=2.0,tilt=7):
    prop('rock_moss_set_01',x,y,h,1.5,30,pick=1,sink=.2); e=load(ph('antique_estoc'),size=size); e.rotation_euler=(R(180),R(tilt),R(25)); bpy.context.view_layer.update(); lo,hi=bounds(list(e.children_recursive)); e.location=e.location+Vector((x-(lo.x+hi.x)/2,y-.05-(lo.y+hi.y)/2,h(x,y)+.12-lo.z))
def sea(col=(.01,.09,.13),wave=.05,seed=1,rough=.05):
    n=pnoise(400,300,(40,30),seed,4)-.5; n2=pnoise(400,300,(9,20),seed+3,3)-.5; vs=[];fs=[]; nx,ny=500,160
    for j in range(ny+1):
        y=(j/ny)**2.6*160
        for i in range(nx+1): x=(-W/2-3+i/nx*(W+6))*(1+y*.075); vs.append((x,y,(n[int(y*7)%300][int(x*18)%400]*1.0+n2[int(y*3)%300][int(x*6)%400]*1.6)*wave*(1+min(1,y*.15))))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; fs.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],fs); add(me,mat(col,rough,ior=1.33)); m=mat((0,0,0),1,emit=tuple(c*2.2 for c in col),ek=1); fv=[]; [fv.extend([vs[i],(vs[i][0],-.01,-4)]) for i in range(nx+1)]; f2=bpy.data.meshes.new('f'); f2.from_pydata(fv,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(nx)]); add(f2,m); return lambda x,y:0
def scatter(n,cnt,rng,h,k=(.4,1),y=(.05,4),pick=None,col=None,sink=.05):
    v=variants(n)
    if col: [tint(type('E',(),{'children_recursive':[q[2]]})(),col) for q in v]
    for i in range(cnt): x=rng.uniform(-10.5,10.5); yy=rng.uniform(*y); put(rng.choice(v),x,yy,h(x,yy)-sink,rng.uniform(*k),rng.uniform(0,360))
def t_garden(r):
    hdri('sunny_vondelpark',float(os.environ.get('ROT',240)),1.2); h=ground('leaves_forest_ground',.4,tint=(.75,.68,.5),seed=3,bump=.2,ftint=(.55,.48,.4)); grass(variants('grass_medium_02')+variants('grass_medium_01'),h,r,1900,(.35,.95)); scatter('flower_gazania',16,r,h,(.5,.8),(.05,1.5)); scatter('celandine_01',30,r,h,(.4,.7),(.05,2)); scatter('periwinkle_plant',14,r,h,(.5,.9),(.1,2)); scatter('fern_02',12,r,h,(.9,1.8),(.4,3))
    prop('tree_stump_01',-6.6,1.5,h,3.2,20); blade(2.6,.55,h); prop('Lantern_01',-2.7,.4,h,1.35,20); light('POINT',(-2.7,.1,.55),16,(1,.58,.22),.08); prop('rock_moss_set_01',7,1.3,h,2.4,40,pick=0); G_(lambda:shroom((.75,.06,.04),0,-1,1.15,.8,.3),-4.35,.5,0,.36); fill()
def t_bones(r):
    hdri('kiara_8_sunset',float(os.environ.get('ROT',200)),1.0); h=ground('rocky_terrain_02',.3,tint=(1.2,1.0,.75),seed=4,bump=.3,face='sandstone_cracks',ftint=(.8,.65,.5)); scatter('rock_moss_set_01',26,r,h,(.2,.7),(.1,5),col=(.9,.68,.45)); scatter('grass_medium_02',120,r,h,(.25,.55),(.05,5)); prop('dead_tree_trunk',-6.5,1.6,h,4,15); e=prop('garden_gnome',0,60,h,.1); 
    e=load('si2/triceratops.glb',size=5.2,rot=(0,-90,0)); lo,hi=bounds(list(e.children_recursive)); e.location=e.location+Vector((5.2,2.6,.0-lo.z-.75)); prop('Lantern_01',-2.6,.4,h,1.35,20); light('POINT',(-2.6,.1,.55),16,(1,.58,.22),.08); prop('picke_dirty_01',2.6,.6,h,1.8,20,(0,14)); fill()
def t_reef(r): hdri('kloppenheim_06_puresky',float(os.environ.get('ROT',200)),1.1,sat=1.15); sea((.01,.12,.14),.05,2); e=load(ph('dutch_ship_large_01'),size=8,rot=(0,0,200),floor=True,loc=(6.5,16,-.6)); prop('coast_land_rocks_02',-6.8,5,lambda x,y:0,4.5,30,sink=.5); fill()
def t_crystals(r): hdri('kiara_1_dawn',float(os.environ.get('ROT',180)),1.4,sat=1.1); h=ground('rock_boulder_cracked',.3,tint=(.8,.62,1.0),seed=6,bump=.35,face='rock_boulder_cracked',ftint=(.42,.33,.55)); scatter('rock_moss_set_01',34,r,h,(.2,.8),(.1,5),col=(.55,.45,.72)); scatter('grass_medium_02',90,r,h,(.25,.5),(.05,4)); [G_(lambda c=c,q=q:crystals(c,9,60+q,glow=.9),x,y,-.15,k) for q,(c,x,y,k) in enumerate([((.35,.75,1),-4.7,1.2,.8),((.95,.35,.75),5.0,1.8,1.05),((.55,.35,1),-8.6,2.4,1.3),((.55,.35,1),9.0,1.4,.8),((.35,.75,1),2.7,.6,.42)])]; prop('Lantern_01',-2.6,.4,h,1.35,20); light('POINT',(-2.6,.1,.55),16,(1,.58,.22),.08); fill('mag')
def t_wreck(r): hdri('table_mountain_2_puresky',float(os.environ.get('ROT',200)),1.0); sea((.01,.07,.11),.09,5); e=load(ph('dutch_ship_medium'),size=8,rot=(14,24,150),loc=(5.6,9,1.4)); prop('coast_rocks_05',-6.6,5,lambda x,y:0,5,10,sink=.6); prop('coast_land_rocks_02',8.5,7,lambda x,y:0,4,80,sink=.6); prop('wine_barrel_01',-2.7,.8,lambda x,y:0,.95,20,(70,20),sink=.45); fill()
def t_shroom(r): hdri('misty_pines',float(os.environ.get('ROT',90)),1.1,sat=1.1); h=ground('mossy_rock',.35,tint=(.9,.95,.7),seed=8,bump=.3,face='forest_leaves_02',ftint=(.45,.33,.4)); grass(variants('grass_medium_01'),h,r,500,(.3,.6)); scatter('fern_02',40,r,h,(.7,1.7),(.15,5)); [G_(lambda a=a:shroom(*a),x,y,h(x,y)-.08,k) for a,x,y,k in [(((.42,.012,.008),0,-1,1.15,.8,.3),-4.6,.8,1.2),(((.02,.13,.36),0,-1,1.3,.62,-.3,.8),5,1.2,1.35),(((.20,.03,.28),0,-1,1.05,.75,.2,.8),-8,2,1.7),(((.5,.075,.01),0,-1,1.1,.7,.3,.5),8.6,1.6,1.3),(((.02,.13,.36),0,-1,1.1,.6,.3,1),2.75,.4,.55),(((.42,.012,.008),0,-1,1.0,.7,-.3),-2.7,.4,.5)]]; prop('dead_tree_trunk',7,3,h,4,20); fill('mag')
def t_ice(r): hdri('snowy_park_01',float(os.environ.get('ROT',200)),1.25); h=ground('snow_01',.3,tint=(.9,1,1.12),seed=9,bump=.4,face='snow_02',ftint=(.55,.75,1)); prop('fir_sapling_medium',-5.6,2,h,4.2); prop('fir_sapling_medium',7.4,2.8,h,5,90); prop('fir_sapling',-8.6,1.4,h,2.6); scatter('rock_moss_set_01',10,r,h,(.4,1.0),(.3,4),col=(.55,.65,.78)); G_(lambda:crystals((.55,.80,1),9,7,glow=.25),4.4,1.2,-.1,.75); prop('Lantern_01',-2.7,.4,h,1.35,20); light('POINT',(-2.7,.1,.55),20,(1,.58,.22),.08); prop('kite_shield',2.7,.5,h,1.5,15,(-12,10),sink=.35); fill('cool')
def t_city(r): hdri('rainforest_trail',float(os.environ.get('ROT',200)),1.3); h=ground('mossy_cobblestone',.4,tint=(1.1,1.05,.8),seed=10,bump=.12,face='mossy_stone_wall',ftint=(.55,.5,.4)); scatter('fern_02',34,r,h,(.7,1.7),(.3,5)); grass(variants('grass_medium_01'),h,r,350,(.3,.6)); G_(lambda:column(),-4.8,1.2,0,1.35); G_(lambda:column(),5.3,1.6,0,1.6); G_(lambda:column(),-8.2,2.8,0,1.9); e=prop('gothic_statue',8.2,2,h,4.2,-20); tint(e,(.75,.75,.6),.8,rough=.8,metal=0); e=prop('lion_head',2.75,.6,h,1.5,-20); tint(e,(1.3,1.25,1.0),.6,rough=.85,metal=0); prop('namaqualand_boulder_04',-2.8,.6,h,1.2,10); fill()
def t_trench(r): hdri('overcast_soil_puresky',float(os.environ.get('ROT',200)),1.1); sea((.005,.03,.06),.17,7); prop('coast_rocks_05',-6.8,6,lambda x,y:0,6,60,sink=.8); prop('coast_land_rocks_02',7.2,9,lambda x,y:0,7,10,sink=.8); e=load(ph('ship_pinnace'),size=7,rot=(4,8,70),floor=True,loc=(3.2,24,-.6)); fill('cool')
def t_sewer(r): hdri('moonlit_golf',float(os.environ.get('ROT',200)),3.2,sat=.9); h=ground('mossy_cobblestone',.4,tint=(.95,.98,1.0),seed=11,bump=.1,face='church_bricks_03',ftint=(.4,.4,.38)); grass(variants('grass_medium_02'),h,r,420,(.3,.7)); e=prop('large_iron_gate',5.6,1.8,h,3.4,0); e=prop('gothic_statue',-5.2,1.4,h,3.4,20); tint(e,(.9,.95,1.0),.8,rough=.85,metal=0); prop('street_lamp_01',-8.4,1.6,h,4.8); light('POINT',(-8.4,1.0,4.2),120,(1,.62,.3),.15); prop('Lantern_01',-2.7,.4,h,1.35,20); light('POINT',(-2.7,.1,.55),22,(1,.58,.22),.08); prop('namaqualand_boulder_06',2.8,.6,h,1.1,10); light('AREA',(6,12,12),2600,(.55,.72,1),6); light('AREA',(-6,-9,7),2200,(.62,.75,1),5); 
def volcano(cx=-9,cy=70,R0=26,H0=15.5):
    n=pnoise(256,256,(14,5),5,5)-.5; vs=[];fs=[]; A,B=240,90
    for j in range(B+1):
        q=j/B; r0=2.6+(R0-2.6)*q**1.5
        for i in range(A): a=i/A*math.tau; k=n[int(q*255)][int(i/A*255)]; r_=r0*(1+.22*k); z=H0*(1-q)**1.25+k*2.4*(.25+q)-2; vs.append((cx+math.cos(a)*r_,cy+math.sin(a)*r_,z))
    for j in range(B):
        for i in range(A): b=(i+1)%A; fs.append((j*A+i,j*A+b,(j+1)*A+b,(j+1)*A+i))
    me=bpy.data.meshes.new('v'); me.from_pydata(vs,[],fs); add(me,tex_mat('burned_ground_01',.09,tint=(.42,.30,.28))); g=mat((1,.2,.02),.6,emit=(1,.045,.0),ek=1.7)
    rng=random.Random(5)
    for st in (-1.75,-1.45,-1.2,-1.95):
        pts=[]; a=st
        for j in range(0,int(B*rng.uniform(.5,.95)),3): a+=rng.uniform(-.05,.05); i=int((a%math.tau)/math.tau*A)%A; v=vs[j*A+i]; pts.append((v[0],v[1]-.15,v[2]+.05))
        from sprites import root_curve as rc; rc(pts,.20,.05,g)
    light('POINT',(cx,cy-3,H0+1),60000,(1,.25,.05),2); fn=__import__('sprites'); 
def t_lava(r): hdri('belfast_sunset',float(os.environ.get('ROT',200)),.5,sat=1.5); volcano(); h=ground('burned_ground_01',.3,tint=(1.1,.75,.6),seed=13,bump=.4,face='burned_ground_01',ftint=(.8,.45,.35)); scatter('namaqualand_boulder_02',16,r,h,(.5,1.7),(.4,5),col=(.35,.27,.25)); scatter('rock_moss_set_01',30,r,h,(.2,.7),(.1,5),col=(.35,.27,.25)); pass; 
def lavaend(): 
    light('POINT',(5.2,1.4,.5),180,(1,.28,.05),.6); light('POINT',(-4.4,2.4,.4),120,(1,.28,.05),.6); G_(lambda:nest([(.28,.03,.02),(.05,.12,.10),(.42,.17,.03)]),2.9,.6,0,.62); fill('fire')
_tl=t_lava
def t_lava(r): _tl(r); lavaend(); prop('ornate_war_hammer',-2.7,.6,lambda x,y:0,1.7,10,(0,-14))
def stars():
    w=bpy.context.scene.world; t=w.node_tree; N=t.nodes; L=t.links; b=N.get('Background') or N.new('ShaderNodeBackground'); o=[x for x in N if x.type=='OUTPUT_WORLD'] or [N.new('ShaderNodeOutputWorld')]; L.new(b.outputs[0],o[0].inputs[0]); b.inputs[1].default_value=1
    rng=np.random.default_rng(4); H_,W_=2048,4096; n1=np.kron(pnoise(512,256,(6,5),9,5),np.ones((8,8)))[:H_,:W_]; n2=np.kron(pnoise(512,256,(9,7),12,5),np.ones((8,8)))[:H_,:W_]
    from PIL import ImageFilter
    def bl(a): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)),float)/255
    n1=bl(n1); n2=bl(n2); y=np.linspace(0,1,H_)[:,None]; g=np.clip((n1-.42)*3,0,1)**1.5; q=np.clip((n2-.5)*3,0,1)**1.4
    a=np.stack([.010+.10*g+.05*q,.012+.035*g+.09*q,.035+.15*g+.13*q],-1)*1.3
    for k,(cnt,s_) in enumerate([(14000,0),(260,0),(26,1)]):
        for yy,xx in zip(rng.integers(4,H_-4,cnt),rng.integers(4,W_-4,cnt)): c=np.array([[1,.85,.7],[.75,.85,1],[1,1,1]][rng.integers(3)])*(rng.uniform(.25,1)*(1+2*k)); a[yy-s_:yy+s_+1,xx-s_:xx+s_+1]+=c*(.8 if s_<2 else .45)
    i=bpy.data.images.new('st',W_,H_,float_buffer=True); i.pixels.foreach_set(np.concatenate([a[::-1],np.ones((H_,W_,1))],-1).astype('float32').ravel()); i.pack(); e=N.new('ShaderNodeTexEnvironment'); e.image=i; L.new(e.outputs[0],b.inputs[0])
def t_moon(r): stars(); h=ground('moon_01',.25,tint=(1.25,1.2,1.1),seed=14,bump=.45,face='moon_01',ftint=(.7,.66,.6)); scatter('moon_rock_01',12,r,h,(.4,1.2),(.2,5)); scatter('moon_rock_03',10,r,h,(.4,1.4),(.2,5)); [G_(lambda c=c,q=q:crystals(c,8,70+q,base=False,glow=1.0),x,y,-.2,k) for q,(c,x,y,k) in enumerate([((.95,.8,.4),-4.8,1.2,.75),((.95,.8,.4),5.4,1.8,1.1),((.5,.7,1),-8.2,2.2,1.0)])]; bpy.ops.mesh.primitive_uv_sphere_add(radius=9,segments=96,ring_count=64,location=(21,75,19)); o=bpy.context.object; o.data.materials.append(tex_mat('moon_meteor_01',.1,tint=(.9,1.35,2.2))); light('SUN',(-8,-6,9),2.6,(1,.94,.85),.05)
if __name__=='__main__':
    n=sys.argv[1]; px=int(sys.argv[2]); reset(int(os.environ.get('SPP',32 if px<60 else 64)),int(os.environ.get('TH',2))); globals()['t_'+n](random.Random(len(n)*3+1)); shoot('out/top_%s%s.png'%(n,os.environ.get('ROT','')),px); print('OK',n)
