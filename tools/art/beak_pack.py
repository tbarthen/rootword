# python beak_pack.py <art dir>: both beaks cut to the same box; prints where the shut tip is across the picture (BEAKX in render.js)
import sys; from PIL import Image; from pack import grade
A=[Image.open(f'out/s/beak{i}.png').convert('RGBA') for i in(0,1)]; B=[a.getchannel('A').point(lambda v:255*(v>20)).getbbox() for a in A]; bx=(min(b[0] for b in B)-3,0,max(b[2] for b in B)+3,max(b[3] for b in B)+1)
for i,a in enumerate(A): grade(a.crop(bx),gain=1.25,sat=1.1).save(f'{sys.argv[1]}/s/beak{i}.webp',quality=84,method=4)
c=A[0].crop((0,B[0][3]-14,A[0].width,B[0][3])).getchannel('A').getbbox(); print('BEAKX',round(((c[0]+c[2])/2-bx[0])/(bx[2]-bx[0]),3),'size',bx,'shut bottom',B[0][3],'open',B[1][3])
