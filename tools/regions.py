import math
from backs import *
C='#f6ecd2'
def tile(id,w,h,inner,ox=0,oy=0): return f'<pattern id="{id}" width="{w}" height="{h}" patternUnits="userSpaceOnUse" x="{120-w/2+ox}" y="{185-h/2+oy}">{inner}</pattern>'
fill=lambda id:f'<rect width="{W}" height="{H}" fill="url(#{id})"/>'
def scene(id,top): return half(f'<g clip-path="url(#{id})">{top}</g>'), f'<clipPath id="{id}"><rect width="240" height="185.5"/></clipPath>'
def at(s,x,y,k=1,r=0): return f'<g transform="translate({x} {y}) rotate({r}) scale({k})">{s}</g>'
def piemonte():
    n='#1f3f86'; k='M-27 9C-13 9-7-9 5-9C17-9 17 8 5 8C-3 8-7 1-1-3'
    kn=lambda c,w:f'<path d="{k}" stroke="{c}" stroke-width="{w}"/><path d="{k}" transform="rotate(180)" stroke="{c}" stroke-width="{w}"/>'
    knot=f'<g fill="none" stroke-linecap="round">{kn("#122a5e",7)}{kn("#e7c36a",3.6)}</g>'
    crown='<path d="M-10 6L-12-6L-5 0L0-9L5 0L12-6L10 6Z" fill="#f6ecd2"/><path d="M-10 8.500h20" stroke="#f6ecd2" stroke-width="2"/>'
    t=''.join(at(knot,x,y,.86) for x,y in ((30,16),(0,48),(60,48),(0,-16),(60,-16),(30,80)))+''.join(at(crown,x,y,.62) for x,y in ((0,16),(60,16),(30,48)))
    return n,fill('pi'),tile('pi',60,64,t)
def milano():
    m='#efe0d2';sh='#d3b8ab';g='#e0ac48'
    def spire(x,b,t,w): return f'<path d="M{x-w} {b}V{t+16}L{x} {t}L{x+w} {t+16}V{b}Z" fill="{m}"/><path d="M{x} {b}V{t}L{x+w} {t+16}V{b}Z" fill="{sh}"/>'
    s=''.join(f'<polygon points="{poly(x,y,4,4.5,1.4)}" fill="{C}" opacity=".8"/>' for x,y in ((42,34),(198,34),(78,52),(162,52),(24,72),(216,72)))
    s+=''.join(spire(x,185,t,5) for x,t in ((30,112),(48,98),(66,84),(84,68),(102,52),(138,52),(156,68),(174,84),(192,98),(210,112)))+spire(120,185,46,6)
    s+=f'<path d="M20 185V142L48 128L66 114L84 100L102 86L120 74L138 86L156 100L174 114L192 128L220 142V185Z" fill="{m}"/>'
    s+=f'<path d="M120 32v14" stroke="{g}" stroke-width="2"/><circle cx="120" cy="25" r="3.200" fill="{g}"/><path d="M114.500 42l5.500-15l5.500 15z" fill="{g}"/>'
    for x,t,w in ((120,104,11),(93,122,8),(147,122,8),(68,136,7),(172,136,7),(44,150,6),(196,150,6)): s+=f'<path d="M{x-w} 185V{t+w*1.3}Q{x-w} {t+3} {x} {t}Q{x+w} {t+3} {x+w} {t+w*1.3}V185Z" fill="#7d3550"/><path d="M{x} {t}V185" stroke="{m}" stroke-width="1.300"/>'
    a,b=scene('mi',s); return '#532038',a+f'<rect y="180" width="240" height="10" fill="{g}"/>'+''.join(f'<rect x="{x}" y="182" width="6" height="6" fill="#532038"/>' for x in range(3,240,12)),b
def fleur(c):
    side='<path d="M4.500 3C5-9 12-16 18-10C23-4 18 3 12.500 1C16-3 13-7 10-4C8-1 8 1 8 3Z"/><path d="M5 10C6 15 10 18 14 14C10 14 9 12 9 10Z"/><path d="M4 2Q9-9 8.500-18" fill="none" stroke="'+c+'" stroke-width="1.200"/><circle cx="8.500" cy="-19.500" r="2"/>'
    return f'<g fill="{c}"><path d="M0-25C6-16 7-6 3.500 3H-3.500C-7-6-6-16 0-25Z"/>{side}<g transform="scale(-1 1)">{side}</g><rect x="-11" y="4.500" width="22" height="4" rx="1"/><path d="M-3.500 10H3.500C3.500 16 2 20 0 24C-2 20-3.500 16-3.500 10Z"/></g>'
def toscana():
    r='#b02a2a'; t=at(fleur(r),30,32,.95)+''.join(at(fleur('#c9973f'),x,y,.55) for x,y in ((0,0),(60,0),(0,64),(60,64)))
    t+='<path d="M30-8L68 32L30 72L-8 32Z" fill="none" stroke="#c9973f" stroke-width="1.300"/>'
    return '#f7eedb',fill('to'),tile('to',60,64,t)
def veneto():
    n='#17405e';p='#d88b74'
    q=lambda x,y:f'<g transform="translate({x} {y})"><circle r="19" fill="{C}"/><circle r="15.500" fill="{p}"/><g fill="{n}"><circle cx="0" cy="-7" r="5.600"/><circle cx="0" cy="7" r="5.600"/><circle cx="-7" cy="0" r="5.600"/><circle cx="7" cy="0" r="5.600"/><rect x="-5" y="-5" width="10" height="10"/></g><circle r="2.200" fill="#e7c36a"/></g>'
    o=lambda x,y:f'<path transform="translate({x} {y})" d="M0-44C6-28 30-20 30 0C30 20 6 28 0 44C-6 28-30 20-30 0C-30-20-6-28 0-44Z" fill="none" stroke="{C}" stroke-width="3.500"/>'
    t=''.join(o(x,y) for x,y in ((30,44),(0,0),(60,0),(0,88),(60,88)))+''.join(q(x,y) for x,y in ((30,44),(0,0),(60,0),(0,88),(60,88)))
    return n,fill('vn'),tile('vn',60,88,t)
def trieste():
    r='#b3262c'
    wind=''.join(f'<path d="M{x} {y}q14-9 28 0t28 0q12-7 9-14q-6-6-10 0" fill="none" stroke="{C}" stroke-width="1.800" stroke-linecap="round" opacity=".55"/>' for y,xs in ((30,(-10,72,154)),(62,(-46,30,170)),(98,(-20,164)),(134,(-50,150)),(166,(-16,166))) for x in xs)
    hal=f'<path d="M120 28L130 58L124 66V74C134 74 146 66 147 50C160 66 152 92 126 92V100H134V107H126V186H114V107H106V100H114V92C88 92 80 66 93 50C94 66 106 74 116 74V66L110 58Z" fill="{C}" stroke="{r}" stroke-width="5" paint-order="stroke"/><path d="M120 40V60" stroke="{r}" stroke-width="1.500"/>'
    a,b=scene('ts',wind+hal); return r,a+f'<circle cx="120" cy="185" r="17" fill="{C}"/><circle cx="120" cy="185" r="12" fill="{r}"/><polygon points="{poly(120,185,8,10,4)}" fill="{C}"/>',b
def trentino():
    s='<rect width="240" height="186" fill="#3d3a6b"/><path d="M0 62H240V186H0Z" fill="#7c5a8c"/><path d="M0 92H240V186H0Z" fill="#c77d8d"/><circle cx="176" cy="40" r="13" fill="#f8e7bd"/>'
    s+='<path d="M0 118L16 96L26 104L40 70L50 82L60 54L74 60L86 92L98 84L110 46L122 38L134 52L142 88L156 78L170 98L182 74L196 68L206 92L222 84L240 108V186H0Z" fill="#f0b79c"/>'
    s+='<path d="M60 54L74 60L86 92L98 84L110 46L116 80L108 110L92 104L80 118L66 90ZM122 38L134 52L142 88L156 78L170 98L160 116L144 104L132 112L128 74ZM196 68L206 92L222 84L240 108V130L214 112L200 118ZM16 96L26 104L40 70L44 98L30 122L18 112Z" fill="#c98283"/>'
    s+='<path d="M0 132Q60 112 120 130T240 126V186H0Z" fill="#4d7a5b"/>'
    s+=''.join(f'<path d="M{x} {y}l9 16h-5l7 12h-5l7 13H{x-13}l7-13h-5l7-12h-5z" fill="#1f4436"/>' for x,y in ((14,140),(38,146),(60,140),(180,140),(202,146),(226,140)))
    a,b=scene('tr',s); ed=''.join(f'<path transform="rotate({i*40} 120 185)" d="M120 185C113 173 113 164 120 155C127 164 127 173 120 185Z" fill="#fdf9ec" stroke="#b9bd9f" stroke-width="1"/>' for i in range(9))
    return '#1f4436',a+'<path d="M0 185H240" stroke="#1f4436" stroke-width="8"/><circle cx="120" cy="185" r="38" fill="#1f4436"/><circle cx="120" cy="185" r="35" fill="none" stroke="#f0b79c" stroke-width="1.500"/>'+ed+''.join(f'<circle cx="{120+5*math.cos(a*1.047):.1f}" cy="{185+5*math.sin(a*1.047):.1f}" r="2.500" fill="#e0ac48"/>' for a in range(6))+'<circle cx="120" cy="185" r="2.700" fill="#e0ac48"/>',b
def brescia():
    n='#4d5a5e';d='#3e494d';m=f'<g stroke="{C}" stroke-width="2.200" fill="none" stroke-linecap="round" opacity=".72">'
    man=m+f'<circle cx="0" cy="-11" r="2.600" fill="{C}"/><path d="M0-8V4M-8-13V-5H8V-13M-6 12V4H6V12"/></g>'
    deer=m+'<path d="M-11 0H7L11-7M-10 0V9M-6 0V9M3 0V9M7 0V9M11-7L8-15M11-7L15-15M9-12L5-13M13-11L17-11"/></g>'
    h=''.join(at(s,x,y,.95) for s,x,y in ((man,34,40),(deer,84,36),(man,132,30),(deer,190,44),(deer,38,92),(man,88,80),(man,162,82),(deer,206,98),(man,28,142),(man,212,148)))
    a,b=scene('bs',h)
    pts=[];
    for i in range(120):
        t=i*math.pi/60; R=52+17*math.cos(4*t); pts.append(f'{120+R*math.cos(t):.1f},{185+R*math.sin(t):.1f}')
    cups=[(120,185)]+[(120+44*math.cos(k*math.pi/2),185+44*math.sin(k*math.pi/2)) for k in range(4)]+[(120+52*math.cos(k*math.pi/2+math.pi/4),185+52*math.sin(k*math.pi/2+math.pi/4)) for k in range(4)]
    return n,a+f'<circle cx="120" cy="185" r="82" fill="{d}"/><circle cx="120" cy="185" r="82" fill="none" stroke="{C}" stroke-width="2" stroke-dasharray="2 5" stroke-linecap="round"/><polygon points="{" ".join(pts)}" fill="none" stroke="#e8b987" stroke-width="7" stroke-linejoin="round"/>'+''.join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7" fill="{C}"/>' for x,y in cups),b
def bergamo():
    cs=['#c23b32','#2f7a55','#e3b23f','#27538f','#d9713a'];w,h=48,74;s=''
    for i in range(-4,5):
        for j in range(-7,8):
            x=120+i*w+(w/2 if j%2 else 0); y=185+j*h/2; k=abs(round((x-120)/(w/2))*1+j*2)%5
            s+=f'<path d="M{x} {y-h/2}L{x+w/2} {y}L{x} {y+h/2}L{x-w/2} {y}Z" fill="{cs[k]}" stroke="{C}" stroke-width="2.400"/><path d="M{x} {y-h/2+13}L{x+w/2-8.500} {y}L{x} {y+h/2-13}L{x-w/2+8.500} {y}Z" fill="none" stroke="{C}" stroke-opacity=".35" stroke-width="1"/>'
    for i in range(-4,5):
        for j in range(-7,8):
            x=120+i*w+(w/2 if j%2 else 0); y=185+j*h/2; s+=f'<circle cx="{x}" cy="{y-h/2}" r="3.600" fill="#1d1a16" stroke="{C}" stroke-width="1.200"/>'
    return C,s,''
def piacenza():
    b='#a4553a';l='#8c4530';st='#ecdcc0'
    t=f'<rect width="40" height="20" fill="{b}"/><path d="M0 0H40M0 10H40M0 20H40M10 0V10M30 0V10M0 10V20M20 10V20M40 10V20" stroke="{l}" stroke-width="1.300"/>'
    s=fill('pc')+f'<circle cx="120" cy="185" r="100" fill="{st}"/><circle cx="120" cy="185" r="94" fill="none" stroke="{b}" stroke-width="2"/>'
    s+=''.join(f'<rect x="117" y="93.500" width="6" height="6" fill="{b}" transform="rotate({i*10} 120 185) rotate(45 120 96.500)"/>' for i in range(36))+'<circle cx="120" cy="185" r="83" fill="#24394a"/>'
    for i in range(12):
        s+=f'<g transform="rotate({i*30} 120 185)"><path d="M120 164V122" stroke="{st}" stroke-width="5"/><circle cx="120" cy="121" r="4.500" fill="{st}"/></g><g transform="rotate({i*30+15} 120 185)"><path d="M103 124A17.500 17.500 0 0 1 137 124" fill="none" stroke="{st}" stroke-width="4"/><circle cx="120" cy="124" r="5.500" fill="{["#c9973f","#b03a32"][i%2]}"/><path d="M117 160L111 134H129L123 160Z" fill="{["#3f6f8f","#5b8b6e"][i%2]}"/></g>'
    s+=f'<circle cx="120" cy="185" r="23" fill="{st}"/><circle cx="120" cy="185" r="17" fill="#24394a"/><polygon points="{poly(120,185,8,16,6.500)}" fill="#c9973f"/><circle cx="120" cy="185" r="4" fill="{st}"/>'
    s+=half(''.join(f'<rect x="{x}" y="24" width="14" height="14" fill="{st}"/><rect x="{x+4}" y="28" width="6" height="6" fill="#b03a32"/>' for x in (48,78,113,148,178))+f'<path d="M0 50H240M0 12H240" stroke="{st}" stroke-width="3"/>')
    return b,s,tile('pc',40,20,t)
def romagna():
    r='#b4521d'; l='#f1e5cb'
    leaf=f'<path d="M0 0C-4-6-13-4-14-11C-10-11-9-13-10-18C-5-17-2-20 0-25C2-20 5-17 10-18C9-13 10-11 14-11C13-4 4-6 0 0Z" fill="{r}"/><path d="M0 0V-18M0-6L-8-11M0-6L8-11" stroke="{l}" stroke-width="1.200"/>'
    gr='<path d="M0-14V-22Q4-26 8-24" fill="none" stroke="'+r+'" stroke-width="2" stroke-linecap="round"/>'+''.join(f'<circle cx="{(i-(n-1)/2)*8.4}" cy="{-10+j*7.4}" r="4" fill="{r}"/><circle cx="{(i-(n-1)/2)*8.4-1.2}" cy="{-11.2+j*7.4}" r="1" fill="{l}"/>' for j,n in enumerate((4,3,4,3,2,1)) for i in range(n))
    bunch=gr+at(leaf,-9,-13,.8,-52)+at(leaf,9,-13,.8,52)
    bud=f'<path d="M0-8C5-4 5 4 0 8C-5 4-5-4 0-8Z" fill="{r}"/><circle cx="-9" r="2" fill="{r}"/><circle cx="9" r="2" fill="{r}"/><circle cy="-13" r="2" fill="{r}"/><circle cy="13" r="2" fill="{r}"/>'
    t=at(bunch,36,46)+''.join(at(bunch,x,y) for x,y in ((0,0),(72,0),(0,92),(72,92)))+''.join(at(bud,x,y) for x,y in ((36,0),(36,92),(0,46),(72,46)))
    return l,fill('ro'),tile('ro',72,92,t,0,4)
def napoli():
    s='<rect width="240" height="186" fill="#f0a24f"/><path d="M0 0H240V46H0Z" fill="#e2783f"/><path d="M0 46H240V74H0Z" fill="#ea8f46"/><circle cx="120" cy="76" r="40" fill="#fbe3a4"/><circle cx="120" cy="76" r="33" fill="#f6c65e"/>'
    s+=f'<path d="M100 70C90 62 96 52 106 54C102 42 116 36 122 44C124 30 144 28 146 42C160 38 164 54 152 58C148 64 134 60 128 66C120 72 110 76 100 70Z" fill="{C}"/>'
    s+='<path d="M-8 150C26 142 58 112 84 80L96 74L108 80L118 98L132 86C140 78 146 80 152 90C172 118 206 142 250 150V186H-8Z" fill="#4a3358"/><path d="M84 80L96 74L108 80L104 92L98 84L92 100L88 90L76 112L78 88Z" fill="#c8402f"/><path d="M132 86C140 78 146 80 152 90C172 118 206 142 250 150V160C200 150 160 130 132 86Z" fill="#6a4a72"/>'
    s+=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{155-y}" fill="{c}"/>' for x,y,w,c in ((14,146,10,C),(26,142,8,'#e9b48a'),(36,147,12,C),(188,146,11,C),(201,141,8,'#e9b48a'),(211,147,13,C)))
    s+=f'<path d="M-20 158'+'q7 -8 14 0t14 0'*10+'V190H-20Z" fill="#2f86a0" stroke="'+C+'" stroke-width="1.300"/><path d="M-27 169'+'q7 -8 14 0t14 0'*11+'V190H-27Z" fill="#1f6684" stroke="'+C+'" stroke-width="1.300"/>'
    s+=f'<path d="M104 164h32l-6 9h-20z" fill="#c8402f"/><path d="M121 134v28h17zM118 140v22h-12z" fill="{C}"/>'
    a,b=scene('na',s); return '#1f6684',a+f'<path d="M0 185H240" stroke="{C}" stroke-width="2"/>',b
def sicilia():
    y='#f2c53d';r='#c8372d';b='#23579b';g='#2f7f4f'
    lem=f'<g><path d="M-12-14C-22-20-30-16-34-8C-24-4-16-6-12-14Z" fill="{g}"/><path d="M12-14C22-20 30-16 34-8C24-4 16-6 12-14Z" fill="{g}"/><path d="M0-22C3-18 6-17 10-13C17-5 16 8 8 15C5 18 3 18 0 22C-3 18-5 18-8 15C-16 8-17-5-10-13C-6-17-3-18 0-22Z" fill="{y}" stroke="#c98f1c" stroke-width="1.300"/><path d="M-7-7Q-10 0-7 7" stroke="#fff3bd" stroke-width="2.500" fill="none" stroke-linecap="round"/></g>'
    s=half(''.join(at(lem,x,yy,1,a) for x,yy,a in ((40,44,-20),(120,34,0),(200,44,20))))
    s+=half('<path d="M0 82Q20 68 40 82T80 82T120 82T160 82T200 82T240 82" fill="none" stroke="'+C+'" stroke-width="2.500" opacity="0"/>')
    s+=f'<circle cx="120" cy="185" r="98" fill="{r}"/><circle cx="120" cy="185" r="98" fill="none" stroke="{C}" stroke-width="3"/>'
    s+=''.join(f'<g transform="rotate({i*15} 120 185)"><path d="M120 91L127 99L120 107L113 99Z" fill="{[y,C][i%2]}"/></g>' for i in range(24))+f'<circle cx="120" cy="185" r="76" fill="{b}" stroke="{C}" stroke-width="3"/>'
    for i in range(12): s+=f'<g transform="rotate({i*30} 120 185)"><path d="M116 162L114 113H126L124 162Z" fill="{[y,r][i%2]}" stroke="{C}" stroke-width="1.500"/><circle cx="120" cy="124" r="3.200" fill="{[r,y][i%2]}"/><circle cx="120" cy="135" r="2.300" fill="{C}"/><circle cx="120" cy="144" r="1.800" fill="{[g,g][i%2]}"/></g><g transform="rotate({i*30+15} 120 185)"><circle cx="120" cy="120" r="4" fill="{g}" stroke="{C}" stroke-width="1.200"/></g>'
    s+=f'<circle cx="120" cy="185" r="27" fill="{y}" stroke="{C}" stroke-width="3"/><circle cx="120" cy="185" r="20" fill="{r}"/><polygon points="{poly(120,185,8,18,8)}" fill="{y}"/><circle cx="120" cy="185" r="5" fill="{b}"/>'
    return '#1d4a86',s,''
def sardegna():
    u=8;bg='#7f1d26';g='#e3b04b';k='#1c1a20';t='#2d6e74';o=[]
    def px(x,y,c,w=1): o.append(f'<rect x="{x*u}" y="{y*u+1}" width="{w*u+.3}" height="{u+.3}" fill="{c}"/>')
    bird=["..........G.G","...........G.","..........CC.","C.........CKG","CC........CC.","GCC......CCC.",".GCCCCCCCCC..","..CGCGCGCCC..","...CCCCCCC...",".....G..G....","....GG.GG...."]
    col=dict(G=g,C=C,K=k)
    def art(x0,y0,flip=False):
        for y,row in enumerate(bird):
            for x,ch in enumerate(row):
                if ch!='.': px(x0+(12-x if flip else x),y0+y,col[ch])
    for x in range(30):
        px(x,0,k);px(x,1,g if x%2 else k);px(x,2,k)
        d=abs((x%10)-4.5); px(x,3+int(d),C); px(x,4+int(d),t if d<4 else bg); px(x,8,k); px(x,9,g if x%2==0 else k); px(x,10,k)
    art(0,11); art(17,11,True)
    for y in range(11,22): px(14,y,g,2)
    for y in (12,15,18): px(13,y,C);px(16,y,C);px(12,y-1,C) if y!=12 else None;px(17,y-1,C) if y!=12 else None
    for x in range(30): px(x,22,k)
    top='<g shape-rendering="crispEdges">'+''.join(o)+'</g>'; o.clear()
    for i in range(3):
        for dy in range(-3,4):
            w=3-abs(dy); 
    a,b=scene('sa',top); mid=''
    return bg,a,b
R=[('genovesi','Lanterna','Genoa\'s lighthouse',None),('piemontesi','Nodi','Savoy knots',piemonte),('milanesi','Duomo','Milan cathedral',milano),('toscane','Giglio','Florentine lily',toscana),('trevisane','Trafori','Venetian Gothic tracery',veneto),('triestine','Alabarda','Trieste halberd and the bora',trieste),('trentine','Dolomiti','Dolomites and edelweiss',trentino),('bresciane','Camuni','Val Camonica rock carvings',brescia),('bergamasche','Arlecchino','Harlequin, from Bergamo',bergamo),('piacentine','Rosone','Cathedral rose window',piacenza),('romagnole','Ruggine','Rust-printed linen',romagna),('napoletane','Vesuvio','Vesuvius and the bay',napoli),('siciliane','Carretto','Sicilian cart wheel, lemons',sicilia),('sarde','Tappeto','Woven birds',sardegna)]
import cairosvg,io,os,subprocess
from PIL import Image
G=[('laggioni',laggioni()),('risseu',risseu()),('velluto',velluto()),('lanterna',lanterna()),('croce',croce()),('basilico',basilico())]
def crop(svg): # keep only the art inside the ivory margin
    svg=svg.replace('viewBox="0 0 240 370" preserveAspectRatio="xMidYMid slice"','viewBox="11.800 11.800 216.400 346.400" width="400" height="640"',1)
    return svg.replace(' rx="7"/></clipPath>','/></clipPath>',1).replace(' rx="7" fill="none"',' fill="none" opacity="0"')
if __name__=='__main__':
    out=G+[(n.lower(),(lambda x,i=i:frame(x[1],x[0],x[2],'k'+str(i),'#0000'))(f())) for i,(d,n,t,f) in enumerate(R) if f]
    h='<style>body{margin:0;background:#1c5646;display:flex;flex-wrap:wrap;width:2000px}svg{display:block;width:400px;height:640px}</style>'+''.join(crop(v) for n,v in out)
    open('x.html','w').write(h)
    subprocess.run('google-chrome --headless --no-sandbox --force-device-scale-factor=1 --window-size=2000,2560 --screenshot=x.png file:///tmp/bk/x.html',shell=True,capture_output=True)
    im=Image.open('x.png').convert('RGB'); D='/home/claude/cirulla/public/backs/'; os.makedirs(D,exist_ok=True); tot=0
    for i,(n,v) in enumerate(out):
        a=im.crop((i%5*400,i//5*640,i%5*400+400,i//5*640+640)).resize((340,544),Image.LANCZOS); a.save(D+n+'.webp',quality=84,method=6); tot+=os.path.getsize(D+n+'.webp')
    print(len(out),tot//1024,'KB'); im.resize((1500,1920)).save('x2.png')
