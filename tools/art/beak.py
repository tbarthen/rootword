# the raven seen from underground: a beak as long as the worm's tunnel, pointing down. python beak.py -> out/s/beak0.png (shut), beak1.png (open)
from friends import *
def loft(prof,m,k=40):
    V=[];F=[]; n=len(prof)
    for x,y,z,a,b in prof:
        for i in range(k): t=i*math.tau/k; V.append((x+a*math.cos(t),y+b*math.sin(t),z))
    for j in range(n-1):
        for i in range(k): F.append((j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i))
    V.append((prof[-1][0],prof[-1][1],prof[-1][2]-.02)); e=len(V)-1; F+=[((n-1)*k+i,(n-1)*k+(i+1)%k,e) for i in range(k)]
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); me.validate(); o=add(me,m); [setattr(p,'use_smooth',True) for p in me.polygons]; return o
def bill(op):
    horn=mat((.050,.052,.062),.26,coat=.9); T=[i/40 for i in range(41)]; L=3.3
    up=loft([(.14+op*.42*t-.20*t**7+.10*math.sin(t*3.1),0,.35-(L+.35)*t,.47*(1-t)**.62+.035,.44*(1-t)**.70+.03) for t in T],horn)
    lo=loft([(-.26-op*.46*t+.12*t,.02,.35-(L*.93+.35)*t,.30*(1-t)**.66+.02,.36*(1-t)**.72+.02) for t in T],horn)
    for o in(up,lo):
        t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=.35; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.03
    fe=mat((.020,.022,.034),.42,sheen=.7,coat=.3); hd=ball((1.02,.95,1.10),(0,.1,1.15),fe,5); nk=ball((1.22,1.1,2.9),(0,.25,3.6),fe,5)
    tuft=[]
    import random; rn=random.Random(4)
    def quill(p,d,ln,w): tube([p,tuple(p[i]+d[i]*ln*.5+(0,-.03,0)[i] for i in range(3)),tuple(p[i]+d[i]*ln for i in range(3))],w,.004,fe)
    fm=mat((.030,.034,.055),.5,sheen=.6); fur(hd,fm,9000,.17,.010,.45); fur(nk,fm,14000,.20,.010,.45)
    for k in range(80):    # bristles over the root of the beak
        a=rn.uniform(-1.4,1.4); p=(.46*math.sin(a)+.02,-.45*math.cos(a),.42); quill(p,(math.sin(a)*.10,-.10,-1),rn.uniform(.35,.75),.028)
    e=(.36,-.86,1.10); eye(e,.29,(.05,-1,-.35),iris=(.42,.20,.05),pupil=27,ring=62,spark=1); lid(e,.29,fe,(.05,-1,-.35),58)
if __name__=='__main__':
    for i in(0,1):
        reset(int(os.environ.get('SPP',72)),2); rig('day'); light('AREA',(-3,-7,-2),260,(1,.86,.66),4); light('AREA',(4,-5,3),180,(.7,.82,1),3); bill(i); cam((0,-12,.2),(0,0,.2),ortho=7.4); render(f'out/s/beak{i}.png',int(900*float(os.environ.get('K',1)))); print('OK',i,flush=True)
