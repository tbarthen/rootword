# grade the renders and pack them for the game: python pack.py <out dir>
import sys,os; from PIL import Image,ImageFilter,ImageEnhance,ImageChops; import numpy as np
O=sys.argv[1]; fresh=lambda src,dst:not os.path.exists(dst) or max(os.path.getmtime(x) for x in ([src] if isinstance(src,str) else src))>os.path.getmtime(dst); [os.makedirs(f'{O}/{d}',exist_ok=True) for d in('t','w','th','k','s','c')]
P='garden bones reef crystals wreck shroom ice city trench sewer lava moon'.split()
def grade(im,gain=1,con=1.08,sat=1.12,warm=0,bloom=0,gam=1):
    a=im.getchannel('A') if im.mode=='RGBA' else None; im=im.convert('RGB'); x=np.asarray(im,float)/255
    x=np.clip(x*gain,0,1)**gam; l=(x@[.21,.72,.07])[...,None]; x=l+(x-l)*sat; x=.5+(x-.5)*con if con!=1 else x; x=x*np.array([1+warm,1,1-warm]); im=Image.fromarray((np.clip(x,0,1)*255).astype('uint8'))
    if bloom: b=im.point(lambda v:max(0,(v-150)*2.4)).filter(ImageFilter.GaussianBlur(im.width/70)); im=ImageChops.screen(im,b.point(lambda v:int(v*bloom)))
    if a: im.putalpha(a)
    return im
G={'garden':dict(warm=.04,bloom=.5,gain=1.12),'bones':dict(warm=.04,bloom=.5,gain=1.1),'reef':dict(bloom=.35),'crystals':dict(bloom=.45),'wreck':dict(bloom=.35,gain=1.05),'shroom':dict(bloom=.4,sat=1.25,con=1.18),'ice':dict(bloom=.3,con=1.12),'city':dict(warm=.05,bloom=.5,sat=1.15),'trench':dict(con=1.15,gam=1.1),'sewer':dict(bloom=.6,gain=1.12,sat=1.05),'lava':dict(bloom=.7,sat=1.25,con=1.15,gam=1.1,warm=.05),'moon':dict(bloom=.5,sat=1.15)}
for n in P:
    f=f'out/top_{n}.png'
    if os.path.exists(f) and fresh(f,f'{O}/t/{n}.webp'): im=grade(Image.open(f),**G[n]); im.save(f'{O}/t/{n}.webp',quality=82,method=4); q=im.convert('RGB').crop((0,0,im.width,int(im.height*.86))); q.resize((640,int(640*q.height/q.width)),Image.LANCZOS).save(f'{O}/th/{n}.webp',quality=74,method=4)
    f=f'out/w_{n}.png'
    if os.path.exists(f) and fresh(f,f'{O}/w/{n}.webp'): grade(Image.open(f),con=1.05,sat=1.1,gain={'garden':1.1,'lava':1.15,'wreck':1.3,'trench':1.15}.get(n,1.12)).convert('RGB').save(f'{O}/w/{n}.webp',quality=74,method=4)
def row(fs,z,out,**g):
    fs=[f if os.path.exists(f) else f.replace(f[-9:],'calm.png') if False else (f if os.path.exists(f) else fs[0]) for f in fs]
    if not all(map(os.path.exists,fs)): print('missing',out); return
    if not fresh(fs,out): return
    im=Image.new('RGBA',(z*len(fs),z))
    for i,f in enumerate(fs): im.paste(Image.open(f).convert('RGBA').resize((z,z),Image.LANCZOS),(i*z,0))
    grade(im,**g).save(out,quality=86,method=4)
for n in P: row([f'out/t/{n}{i}.png' for i in range(3)],176,f'{O}/k/{n}.webp',gain=1.18,con=1.06)
row([f'out/t/_{k}.png' for k in 'a p t k s e u i l c w r0 r1 R0 R1 h coin gem'.split()],176,f'{O}/k/_.webp',gain=1.15,con=1.08,sat=1.12)
for c in range(10): row([f'out/w/{c}{f}.png' for f in('calm','happy','wow','blink')],256,f'{O}/c/{c}.webp',gain=1.3,sat=1.1)
row([f'out/w/{c}bead.png' for c in range(10)],96,f'{O}/c/bead.webp',gain=1.3,sat=1.1)
for f in open('places.txt').read().split():
    q=f'out/s/{f}.png'
    if not os.path.exists(q) or not fresh(q,f'{O}/s/{f}.webp'): continue
    im=Image.open(q).convert('RGBA'); 
    if f[:-1] not in('raven','bat'):
        b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(b)
    grade(im,gain=1.2,con=1.06,sat=1.1).save(f'{O}/s/{f}.webp',quality=82,method=4)
os.makedirs(f'{O}/ui',exist_ok=True)
for a,b,g in (('t/_coin','coin',1.25),('t/_gem','gem',1.3),('w/0calm','worm',1.35),('s/chest1','chest',1.35),('s/dial','dial',1.9),('s/watch','watch',1.45),('s/spade','spade',1.8),('s/shroom1','shroom',1.45),('s/lantern','lantern',1.7),('s/keg','keg',1.7),('s/shield','shield',1.8)):
    if not os.path.exists(f'out/{a}.png'): print('no icon',b); continue
    im=Image.open(f'out/{a}.png').convert('RGBA'); im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()); im.thumbnail((112,112),Image.LANCZOS); grade(im,gain=g,sat=1.15,con=1.1).save(f'{O}/ui/{b}.webp',quality=86,method=4)
for f in [f.strip() for f in open('places.txt').read().split()]:
    if not os.path.exists(f'{O}/s/{f}.webp'): print('no',f,end=' ')
