import json,glob,subprocess,re,os
want={'triceratops':'Triceratops','mammoth':'Mammuthus','puffer':'Diodon','seadragon':'Phyllopteryx','shark':'Carcharhinus','boxfish':'Lactophrys','megalodon':'Carcharocles','crab':'Blue Crab','kingcrab':'Lithodidae','spidercrab':'Leptomithrax','beetle':'Julodis','longhorn':'Psalidognathus','dobson':'Corydalus','bird':'Cher Ami','murex':'Venus Comb','sunstar':'Pycnopodia','star':'Linckia','crownstar':'Acanthaster','acropora':'Acropora secale','stylaster':'Stylaster alaskanus','favia':'Favia','diplocaulus':'Diplocaulus','trilobite':'Psychopyge','trilobite2':'Coltraneia','tusk':'Tusk','tortoise':'Geochelone','oreodon':'Merycoidodon','taotie':'fangyi','ewer':'gong</em>','vase':'Baluster vase, one'}
rows={}
for f in glob.glob('si_*.json'):
  try:
    for r in json.load(open(f)).get('rows',[]): rows.setdefault(r['content']['uri'],r)
  except: pass
sel={}
for n,k in want.items():
  c=[r for r in rows.values() if k in (r['title'] or '')]
  if not c: print('none',n); continue
  pk=c[0]['content']['model_url']; c=[r for r in c if r['content']['model_url']==pk]
  rank={'Medium':0,'AR':1,'Low':2,'High':3}
  c.sort(key=lambda r:rank.get(r['content'].get('quality'),9)); u=c[0]['content']['uri']; sel[n]=dict(title=c[0]['title'],pkg=pk,uri=u,q=c[0]['content'].get('quality'))
json.dump(sel,open('si/sel.json','w'),indent=1)
ps=[subprocess.Popen(['curl','-sL','-m','200','-o',f'si/{n}.glb',s['uri']]) for n,s in sel.items()]
[p.wait() for p in ps]
for n,s in sel.items(): print(n,s['q'],os.path.getsize(f'si/{n}.glb') if os.path.exists(f'si/{n}.glb') else None,re.sub('<.*?>','',s['title'])[:40])
