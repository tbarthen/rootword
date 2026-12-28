import sys; sys.path.insert(0,'.'); from lib import *; import bmesh
from mathutils import noise
def slab(seed=0,r=.2,depth=.16,worn=.012,panel=True,s=.93):
    """a hand-cut slab, front at -Y, with a chiselled border"""
    n=150; co=[]; f=[]; h=s/2
    def rad(x,z):
        qx=abs(x)-h+r; qz=abs(z)-h+r; return math.hypot(max(qx,0),max(qz,0))+min(max(qx,qz),0)-r   # <0 inside
    vs=[]
    for j in range(n+1):
        for i in range(n+1):
            u=i/n*2-1; v=j/n*2-1; x=u*h*1.0; z=v*h*1.0; d=rad(x,z)
            if d>0:  # pull corner points onto the rounded outline
                cx=math.copysign(h-r,x); cz=math.copysign(h-r,z); L=math.hypot(x-cx,z-cz); x=cx+(x-cx)*r/L; z=cz+(z-cz)*r/L; d=0
            w=noise.noise((x*7+seed*9,z*7,seed*3.1))*worn+noise.noise((x*21,z*21+seed,seed*1.7))*worn*.4
            e=max(0,min(1,(-d+w*1.6)/.075)); y=-(math.sqrt(max(0,1-(1-e)**2)))*.085
            if panel:
                g=(-d-.082)/.016; y+=.018*math.exp(-g*g)
            y+=w*.55
            vs.append((x,y,z))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; f.append((a,a+1,a+n+2,a+n+1))
    edge=[i for i in range(n+1)]+[(j+1)*(n+1)-1 for j in range(1,n+1)]+[n*(n+1)+i for i in range(n-1,-1,-1)]+[j*(n+1) for j in range(n-1,0,-1)]
    b=len(vs); 
    for k in edge: x,y,z=vs[k]; vs.append((x,y+depth+.09,z))
    for k in range(len(edge)): q=(k+1)%len(edge); f.append((edge[q],edge[k],b+k,b+q))
    me=bpy.data.meshes.new('slab'); me.from_pydata(vs,[],f); me.update(); return me
def tile_rig(kind='day'):
    C={'day':((1,.9,.74),(.62,.74,1)),'sea':((.86,1,1),(.3,.8,.95)),'deep':((.75,.88,1),(.35,.55,1)),'fire':((1,.82,.6),(1,.4,.15)),'magic':((1,.92,1),(.6,.5,1)),'cold':((.96,.98,1),(.55,.75,1))}[kind]
    light('AREA',(-2.2,-2.6,3.2),155,C[0],1.6); light('AREA',(3,-2,-2.2),26,C[1],2); light('AREA',(.2,-5,.4),60,C[0],4); world((.6,.62,.7),.35)
SC={ # place: textures for three variants, tint, scale, light
 'garden':(['wood_table_worn','oak_wood_planks','raw_wooden_floor_01'],[(1.55,1.38,1.12),(1.75,1.5,1.2),(1.5,1.38,1.15)],.5,'day'),
}
def shot(out,px=256): cam((0,-8,0),ortho=1.1); render(out,px)
if __name__=='__main__':
    for n in sys.argv[1:]:
        T,C,k,L=SC[n]
        for v in range(len(T)):
            reset(64,2); tile_rig(L); m=tex_mat(T[v],k,tint=C[v]); o=add(slab(v+len(n)*5),m); shot(f'out/t/{n}{v}.png')
