from wall import *; from sprites import tint,crystals,shroom,kelp,si,S as SPR
def things(kinds,n,rng,size=(.25,.7),big=.14,y=(-.05,.15),spin=360):
    st=[]
    for i,(p,pk,col,k) in enumerate(kinds):
        e=load(ph(p) if '/' not in p else p,size=1,pick=pk); lo,hi=bounds(list(e.children_recursive)); e.location=e.location-(lo+hi)/2; bpy.context.view_layer.update()
        if col: tint(e,col,k)
        st.append(e)
    for i in range(n): e=rng.choice(st); s=rng.uniform(*size)*(2 if rng.random()<big else 1); dup(e,rng.uniform(-W/2,W/2),rng.uniform(*y),rng.uniform(-H/2,H/2),s,[rng.uniform(0,spin) for _ in range(3)] if spin else [0,rng.uniform(0,360),0])
    for e in st:
        for o in list(e.children_recursive): bpy.data.objects.remove(o,do_unlink=True)
def group(make,n,rng,size=(.5,1),y=-.1,tiltr=40):
    old=set(bpy.data.objects); make(); new=[o for o in bpy.data.objects if o not in old]; e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in new:
        if o.parent is None: o.parent=e
    bpy.context.view_layer.update()
    for i in range(n):
        x,z,s,a=rng.uniform(-W/2,W/2),rng.uniform(-H/2,H/2),rng.uniform(*size),rng.uniform(-tiltr,tiltr); ch=[o for o in e.children_recursive if o.type in('MESH','CURVE')]
        for dx in(-W,0,W):
            for dz in(-H,0,H):
                if abs(x+dx)>W/2+2 or abs(z+dz)>H/2+2: continue
                M=Matrix.Translation((x+dx,y,z+dz))@Euler((0,R(a),0)).to_matrix().to_4x4()@Matrix.Scale(s,4)
                for o in ch: c=o.copy(); bpy.context.scene.collection.objects.link(c); c.parent=None; c.matrix_world=M@o.matrix_world
    for o in new: bpy.data.objects.remove(o,do_unlink=True)
def glowcracks(ht,o,col,k,lo,hi):
    a=np.clip((np.quantile(ht,hi)-ht)/(np.quantile(ht,hi)-np.quantile(ht,lo)),0,1)**1.6; Image.fromarray((a*255).astype('uint8')).save('tx/_glow.png'); t=o.data.materials[0].node_tree; i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(os.path.abspath('tx/_glow.png')); i.image.colorspace_settings.name='Non-Color'; u=t.nodes.new('ShaderNodeUVMap'); t.links.new(u.outputs[0],i.inputs[0]); q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=k; t.links.new(i.outputs[0],q.inputs[0]); b=t.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(*col,1); t.links.new(q.outputs[0],b.inputs['Emission Strength'])
ROCK=[('stone_01',None,None,1),('rock_09',None,None,1),('rock_moss_set_01',0,None,1),('rock_moss_set_01',1,None,1),('boulder_01',None,None,1)]
def rk(c,k=.8): return [(a,b,c,k) for a,b,_,_ in ROCK]
def w_garden(r): wall('excavated_soil_wall','brown_mud_leaves_01',(2.2,2.0,1.75),(1.9,1.65,1.4),.4,.9,3); things(ROCK,75,r); roots(22,tex_mat('bark_willow_02',1.6,tint=(1.15,1.0,.82)),r); return dict(kp=6)
def w_bones(r): wall('sandstone_cracks','dry_ground_rocks',(1.25,1.05,.85),(1.25,1.0,.75),.5,1.0,4); things(rk((1.0,.78,.52)),60,r,(.25,.8)); things([(si('trilobite2'),None,(.7,.55,.38),.7),(si('oreodon'),None,(.6,.45,.28),.8),(si('tusk'),None,(.6,.45,.28),.8)],16,r,(.6,1.1),0); return dict(kp=5.5,key=(1,.82,.58))
def w_reef(r): wall('low_tide_rocks','coral_gravel',(1.1,1.2,1.15),(1.2,1.15,1.0),.6,1.5,5); things(rk((.6,.7,.62)),45,r,(.4,1.1),.3); things([(si('acropora'),None,(1.2,.35,.30),.45),(si('acropora'),None,(.8,.45,1.1),.45),(si('acropora'),None,(1.3,.85,.25),.45)],34,r,(.6,1.1),.1,(-.05,.08),0); group(lambda:kelp((.05,.10,.03)),10,r,(.6,1.0),-.25,12); return dict(key=(.75,1,1),kp=5,amb=(.05,.42,.55),ak=.9)
def w_crystals(r): wall('dark_rock','rock_boulder_cracked',(2.0,1.7,2.7),(.8,.66,1.05),.6,1.3,6); things(rk((.42,.34,.58)),50,r,(.3,.9),.2); [group(lambda c=c,i=i:crystals(c,8,30+i,base=False,glow=1.0),9,r,(.35,.8),-.15,75) for i,c in enumerate([(.35,.75,1),(.95,.35,.75),(.55,.35,1)])]; return dict(key=(.85,.78,1),kp=3.6,amb=(.30,.22,.6),ak=.55)
def w_wreck(r): wall('seaside_rock','coast_sand_rocks_02',(.95,1.1,1.1),(1.05,1.1,1.0),.6,1.5,7); things(rk((.5,.6,.58)),40,r,(.4,1.1),.3); m=tex_mat('wood_planks_grey',.5,tint=(.75,.72,.62)); 
def timbers(r):
    m=tex_mat('wood_planks_grey',.5,tint=(.75,.72,.62))
    for i in range(16):
        x,z,a,L_=r.uniform(-W/2,W/2),r.uniform(-H/2,H/2),r.uniform(-70,70),r.uniform(1.5,4)
        for dx in(-W,0,W):
            for dz in(-H,0,H):
                if abs(x+dx)<W/2+3 and abs(z+dz)<H/2+3: bpy.ops.mesh.primitive_cube_add(size=1,location=(x+dx,-.05,z+dz),rotation=(R(12),R(a),R(4))); o=bpy.context.object; o.scale=(L_,.12,.30); o.data.materials.append(m)
def w_wreck2(r): w_wreck(r); timbers(r); things([('wine_barrel_01',None,(.55,.42,.30),.8)],7,r,(.8,1.1),0,(-.1,.1)); group(lambda:kelp((.03,.07,.03)),9,r,(.6,1.0),-.25,12); return dict(key=(.7,.95,1),kp=4.2,amb=(.03,.26,.42),ak=.9)
def w_shroom(r): wall('mossy_rock','forest_leaves_02',(.95,.85,.95),(1.0,.75,.8),.5,1.3,8); things(rk((.5,.42,.45)),35,r,(.3,.8),.2); roots(16,tex_mat('bark_willow_02',1.6,tint=(.85,.7,.72)),r); [group(lambda a=a:shroom(*a),12,r,(.35,.75),-.3,35) for a in [((.75,.10,.05),0,-.5,.8,.6,.2,.4),((.10,.35,.75),0,-.5,.9,.5,-.3,1.2),((.5,.14,.6),0,-.5,.7,.55,.2,1.0)]]; return dict(key=(1,.82,.9),kp=4.2,amb=(.35,.2,.45),ak=.6)
def w_ice(r): wall('snow_02','dark_rock',(.72,.88,1.05),(2.6,3.4,4.6),.6,1.5,9,mask_k=4); things(rk((.45,.55,.68)),30,r,(.3,.8),.2); group(lambda:crystals((.55,.80,1),9,41,base=False,glow=.35),16,r,(.4,.95),-.1,80); return dict(key=(1,.97,.92),kp=3.6,amb=(.35,.6,1),ak=.75)
def w_city(r): wall('castle_brick_broken_06','mossy_stone_wall',(1.3,1.15,.95),(1.25,1.2,.95),.35,.5,10,rep=(2,1)); things(rk((.75,.66,.5)),18,r,(.3,.7),.1); roots(20,tex_mat('bark_willow_02',1.6,tint=(1.1,1.0,.8)),r); return dict(key=(1,.86,.62),kp=5.5)
def w_trench(r): wall('dark_rock','rock_boulder_cracked',(3.2,3.7,4.5),(.8,1.0,1.25),.7,1.9,11); things(rk((.35,.42,.52)),45,r,(.4,1.2),.3); things([(si('acropora'),None,(.35,.5,.75),.5),(si('favia'),None,(.5,.55,.75),.6)],10,r,(.5,.9),0,(-.05,.08),0); return dict(key=(.55,.78,1),kp=3.4,amb=(.02,.10,.32),ak=1.0)
def w_sewer(r): wall('church_bricks_03','mossy_brick',(1.2,1.2,1.05),(2.3,2.4,1.9),.3,.45,12,rep=(2,1)); things(rk((.55,.56,.48)),14,r,(.3,.6),.1); roots(10,tex_mat('bark_willow_02',1.6,tint=(.8,.78,.62)),r); return dict(key=(1,.80,.55),kp=4.6,amb=(.2,.32,.32),ak=.5)
def w_lava(r): o,ht=wall('burned_ground_01','dark_rock',(1.0,.8,.72),(.85,.62,.55),.9,1.1,13,mask_k=4); glowcracks(ht,o,(1,.16,.01),5,.0,.11); things(rk((.26,.20,.19)),65,r,(.35,1.0),.2); return dict(key=(1,.62,.38),kp=3.6,amb=(.45,.12,.05),ak=.5)
def w_moon(r): wall('moon_01','moon_meteor_01',(1.35,1.3,1.2),(1.3,1.2,1.1),.6,1.5,14); things([('moon_rock_01',None,None,1),('moon_rock_03',None,None,1),('moon_rock_05',None,None,1)],55,r,(.35,1.1),.25); group(lambda:crystals((.95,.85,.45),6,51,base=False,glow=.5),6,r,(.3,.55),-.1,80); return dict(key=(1,.95,.84),kp=4.6,amb=(.18,.2,.42),ak=.45)
w_wreck=w_wreck; FN={k[2:]:v for k,v in list(globals().items()) if k.startswith('w_')}
FN['wreck']=w_wreck2
if __name__=='__main__':
    n=sys.argv[1]; px=int(sys.argv[2]); reset(int(os.environ.get('SPP',24 if px<60 else 44)),int(os.environ.get('TH',2))); a=FN[n](random.Random(len(n)*7+3)); finish(f'out/w_{n}.png',px=px,**a); print('OK',n)
