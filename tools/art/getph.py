# usage: getph.py models a b c  |  textures res a b
import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
def get(u,o): 
  if not os.path.exists(o): os.makedirs(os.path.dirname(o),exist_ok=True); subprocess.run(['curl','-sSf','--retry','4','-m','200','-o',o,u])
def js(n): return json.loads(subprocess.run(['curl','-s','--retry','4',f'https://api.polyhaven.com/files/{n}'],capture_output=True,text=True).stdout)
k=sys.argv[1]; jobs=[]
def one(n):
  try: d=js(n)
  except Exception as x: print('skip',n,x); return []
  out=[]
  if k=='models' and 'gltf' not in d: print('no gltf',n); return []
  if k=='models':
    g=d['gltf']['1k']['gltf']; out.append((g['url'],f'ph/{n}/{n}.gltf')); out+=[(v['url'],f'ph/{n}/{p}') for p,v in g['include'].items()]
  else:
    for m,o in (('Diffuse','d'),('nor_gl','n'),('Rough','r'),('Displacement','h')):
      if m in d: out.append((d[m][r]['jpg']['url'],f'tx/{n}_{o}.jpg'))
  return out
r='2k'
if k=='textures': r=sys.argv[2]; names=sys.argv[3:]
else: names=sys.argv[2:]
with ThreadPoolExecutor(6) as e:
  for o in e.map(one,names): jobs+=o
  list(e.map(lambda j:get(*j),jobs))
print(len(jobs),'files')
