
import more,regions,os,subprocess,glob,json
from regions import G,R,crop
from backs import frame
from PIL import Image
D='/home/claude/cirulla/public/backs/'
reg={d:(n.lower(),n,t,f) for d,n,t,f in R}
notes=dict(laggioni='Genoese painted tiles',risseu='Ligurian pebble mosaic',velluto='Genoese velvet',lanterna="Genoa's lighthouse",croce='Cross of St George',basilico='Basil, for pesto')
sets={'genovesi':[(k,k.capitalize(),notes[k],dict(G)[k]) for k in ('lanterna','laggioni','risseu','velluto','croce','basilico')]}
n=0
def art(f):
    global n; n+=1; x=f(); return frame(x[1],x[0],x[2],'q'+str(n),'#0000')
nn=dict(piemontesi='Savoy knots',milanesi='The cathedral',toscane='The Florentine lily',trevisane='Venetian Gothic windows',triestine="The city's halberd",trentine='Dolomites and edelweiss',bresciane='Val Camonica carvings',bergamasche='Harlequin, from Bergamo',piacentine='Rose window',romagnole='Rust-printed linen',napoletane='Vesuvius and the bay',siciliane='Painted cart wheel',sarde='Woven birds')
for d,l in more.D.items(): i,name,t,f=reg[d]; sets[d]=[(i,name,nn[d],art(f))]+[(a,b,c,art(f)) for a,b,c,f in l]
al=[x for l in sets.values() for x in l]; assert len({x[0] for x in al})==len(al)==84 and all(len(l)==6 for l in sets.values())
for f in glob.glob(D+'*'): os.remove(f)
os.makedirs(D,exist_ok=True); tot=0
for p in range(0,84,20):
    part=al[p:p+20]
    open('x.html','w').write('<meta charset="utf-8"><style>body{margin:0;background:#1c5646;display:flex;flex-wrap:wrap;width:2000px}svg{display:block;width:400px;height:640px}</style>'+''.join(crop(x[3]) for x in part))
    subprocess.run('google-chrome --headless --no-sandbox --force-device-scale-factor=1 --window-size=2000,2560 --screenshot=x.png file:///tmp/bk/x.html',shell=True,capture_output=True)
    im=Image.open('x.png').convert('RGB')
    for i,x in enumerate(part):
        im.crop((i%5*400,i//5*640,i%5*400+400,i//5*640+640)).resize((300,480),Image.LANCZOS).save(D+x[0]+'.webp',quality=80,method=6); tot+=os.path.getsize(D+x[0]+'.webp')
print(len(al),tot//1024,'KB')
q=lambda t:json.dumps(t,ensure_ascii=False)
ts='// Card backs, all drawn for this game: six for every deck, each inspired by its own part of Italy. The first is the default.\nexport interface Back { id: string; name: string; note: string }\nexport const BACKS: Record<string, Back[]> = {\n'
for d,l in sets.items(): ts+=f'  {d}: [\n'+''.join(f'    {{ id: {q(a)}, name: {q(b)}, note: {q(c)} }},\n' for a,b,c,_ in l)+'  ],\n'
ts+='};\nexport const backUrl = (id: string) => `${import.meta.env.BASE_URL}backs/${id}.webp`;\n/** The back chosen for a deck, or its first one. */\nexport const backFor = (chosen: Record<string, string>, deck: string) => { const l = BACKS[deck]!; return (l.find(b => b.id === chosen[deck]) ?? l[0]!).id; };\n'
open('/home/claude/cirulla/src/backs.ts','w').write(ts)
