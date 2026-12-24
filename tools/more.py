import math
from backs import poly,half,W,H
from regions import at,scene,fleur,fill,tile,C
S=lambda f,s='none',w=0,x='':f'fill="{f}" stroke="{s}" stroke-width="{w}" {x}'
P=lambda d,f,s='none',w=0,x='':f'<path d="{d}" {S(f,s,w,x)}/>'
L=lambda d,s,w=1.5:f'<path d="{d}" fill="none" stroke="{s}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
O=lambda x,y,r,f,s='none',w=0:f'<circle cx="{x}" cy="{y}" r="{r}" {S(f,s,w)}/>'
Rr=lambda x,y,w,h,f,r=0:f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"/>'
star=lambda x,y,n,a,b,f:f'<polygon points="{poly(x,y,n,a,b)}" fill="{f}"/>'
ring=lambda n,s,off=0:''.join(f'<g transform="rotate({off+i*360/n:.3f} 120 185)">{s}</g>' for i in range(n))
_n=[0]
def pat(bg,w,h,m,small='',flip=True,k=1,bgx=''):
    """half-drop repeat: motif in the middle, the same (turned over) on the corners, small ones between"""
    _n[0]+=1; i=f'p{_n[0]}'; c=((0,0),(w,0),(0,h),(w,h))
    t=bgx+at(m,w/2,h/2,k)+''.join(at(m,x,y,k,180 if flip else 0) for x,y in c)
    if small: t+=''.join(at(small,x,y) for x,y in ((w/2,0),(w/2,h),(0,h/2),(w,h/2)))
    return bg,fill(i),tile(i,w,h,t)
def grid(bg,w,h,inner): _n[0]+=1; i=f'p{_n[0]}'; return bg,fill(i),tile(i,w,h,inner)
def sc(bg,top,over=''): _n[0]+=1; a,b=scene(f's{_n[0]}',top); return bg,a+over,b
def med(base,over): return base[0],base[1]+over,base[2]
def stripes(*r): return ''.join(Rr(0,y,240,190-y,c) for y,c in r)
def waves(y,f,s,x=0,step=14): return P(f'M{-30+x} {y}'+f'q{step/2} -7 {step} 0t{step} 0'*12+'V195H-40Z',f,s,1.2)
def sky(xs,c=C): return ''.join(star(x,y,4,4.5,1.4,c) for x,y in xs)
line=lambda c,w=2:L('M0 185H240',c,w)
leaf=lambda f,v,l=26,w=8:P(f'M0 0C{-w*1.3}-{l*.25} {-w}-{l*.75} 0-{l}C{w}-{l*.75} {w*1.3}-{l*.25} 0 0Z',f)+L(f'M0 0V-{l*.8:.0f}',v,1)
gem=lambda c:P('M0-5L3.500 0L0 5L-3.500 0Z',c)
D={}
# ── Piemonte
def f(): 
    s=stripes((0,'#f3b27a'),(50,'#f0c69a'),(84,'#f6dcb8'))+O(178,44,14,'#fff3d2')+P('M-10 140L40 100L62 112L112 34L126 48L134 44L178 108L200 96L250 138V190H-10Z','#6f86ad')+P('M112 34L126 48L134 44L150 68L138 78L130 66L118 84L108 68L94 80L88 74Z','#fdf8ec')+P('M134 44L178 108L200 96L250 138V190H160L142 110L150 68Z','#4c638c','none',0,'opacity=".6"')
    s+=P('M0 136Q60 112 120 138T240 128V190H0Z','#5d8a4e')+P('M0 156Q70 134 140 156T240 150V190H0Z','#3f6e3c')+''.join(L(f'M{x} 190Q{x+10} 168 {x+26} 150','#8cb36a',1.6) for x in range(-10,240,16))
    return sc('#3f6e3c',s,line('#f6dcb8'))
def g():
    m='#e9d7b4';d='#c9ae82'
    s=sky(((40,40),(200,40),(60,86),(180,86),(30,124),(210,124)))+L('M120 16V56','#e7c36a',2.5)+star(120,18,5,6,2.5,'#e7c36a')+P('M116 58L120 34L124 58Z',m)+Rr(113,56,14,14,m)+L('M117 59v9M123 59v9','#2b3f63',2)+P('M92 118Q100 78 114 70H126Q140 78 148 118Z',m)+P('M120 70H126Q140 78 148 118H120Z',d)+''.join(L(f'M{120+x*.35} 72Q{120+x*.8} 88 {120+x} 118','#2b3f63',1) for x in (-20,-10,0,10,20))
    s+=Rr(86,118,68,7,C)+Rr(90,125,60,30,m)+''.join(Rr(x,129,6,22,'#2b3f63',3) for x in (95,106,117,128,139))+Rr(82,155,76,6,C)+Rr(86,161,68,26,m)+''.join(Rr(x,166,5,20,'#2b3f63') for x in (92,104,117.5,131,143))
    return sc('#2b3f63',s,Rr(0,182,240,6,'#e7c36a'))
nut=P('M0-13C10-13 13-4 11 3C9 10 4 13 0 16C-4 13-9 10-11 3C-13-4-10-13 0-13Z','#b5743a')+P('M-12-3C-13-12-7-18 0-16C7-18 13-12 12-3L8-7L4-2L0-7L-4-2L-8-7Z','#e4cf95')+L('M-5 2Q-4 8-1 11','#dca066',1.8)
D['piemontesi']=[('monviso','Monviso','The Stone King of the Alps',f),('mole','Mole','Mole Antonelliana, Turin',g),
('nocciole','Nocciole','Hazelnuts for gianduja',lambda:pat('#3d2417',58,66,at(leaf('#6e8f4c','#3d2417',22,8),-9,-8,1,-60)+at(leaf('#6e8f4c','#3d2417',22,8),9,-8,1,60)+nut,gem('#e4cf95'))),
('guarini','Guarini','San Lorenzo dome, Turin',lambda:med(grid('#54324a',24,24,L('M0 12L12 0L24 12L12 24Z','#7d5470',1.2)+O(12,12,1.8,'#e7c36a')),O(120,185,98,C)+O(120,185,93,'#54324a')+ring(8,L('M55 158L185 158',C,6)+L('M55 158L185 158','#b98552',2.500))+ring(16,O(120,103,3.5,'#e7c36a'))+O(120,185,25,'#e7c36a')+star(120,185,8,22,11,'#54324a')+O(120,185,6,C))),
('bicerin','Bicerin','Turin\'s layered coffee',lambda:pat('#8a3b32',68,90,L('M12-6C22-8 22 8 10 7',C,2.6)+P('M-13-16H13L10 12Q0 16-10 12Z','#3a1d12')+P('M-13-16H13L12-8H-12Z','#fff6e2')+P('M-12-8H12L11.300-2H-11.300Z','#a9713f')+Rr(-14,15,28,3,'#e7c36a',1.5)+L('M-4-21q-3-4 0-7M4-21q3-4 0-7',C,1.5),star(0,0,4,5,1.7,'#e7c36a')))]
# ── Milano
def f():
    b=('#27445c',Rr(0,0,W,H,'#27445c'),'')
    s=O(120,185,150,'#1b3145')+ring(24,L('M120 185V20','#8fb6c4',1.4))+''.join(f'<circle cx="120" cy="185" r="{r}" fill="none" stroke="#8fb6c4" stroke-width="{w}"/>' for r,w in ((40,3),(62,1.4),(84,3),(108,1.4),(132,3),(158,1.4)))+ring(24,P('M120 145L125 125H115Z','#e9c877'))+ring(12,P('M108 101Q120 86 132 101L128 121H112Z','#d58f5c','none',0,'opacity=".75"'))+O(120,185,30,'#e9dcc0')+star(120,185,8,28,12,'#a9362f')+O(120,185,8,'#e9c877')
    return b[0],b[1]+s,''
def g():
    s=stripes((0,'#f4c08b'),(60,'#f7d6a6'))+O(60,44,16,'#fff1cc')
    for x,w,t,c in ((0,40,70,'#d98a5b'),(40,34,56,'#e9b66f'),(74,30,78,'#c96f52'),(150,34,62,'#e2a262'),(184,30,76,'#cf7d57'),(214,28,58,'#eabf80')):
        s+=Rr(x,t,w,120,c)+P(f'M{x-2} {t}h{w+4}l-4-9h-{w-4}z','#8a3f34')+''.join(Rr(x+5+i*(w-15)/1.6,t+10+j*20,7,11,'#5b2c33',1) for i in range(2) for j in range(4))
    s+=P('M0 150C70 112 170 112 240 150V165H0Z','#b9a58c')+P('M78 166C88 138 152 138 162 166Z','#35606b')+L('M0 144C70 106 170 106 240 144','#6d5a4d',4)+''.join(L(f'M{x} {144-28*(1-((x-120)/120)**2)-2}v-10','#6d5a4d',2) for x in range(12,240,18))+L('M0 133C70 95 170 95 240 133','#6d5a4d',2)+Rr(0,164,240,26,'#35606b')+''.join(L(f'M{x} {y}h{w}','#7fb0ae',2) for x,y,w in ((14,172,40),(80,170,60),(170,174,50),(50,180,50),(140,181,40)))
    return sc('#35606b',s,line('#7fb0ae'))
pan=P('M-13 2H13L11 17H-11Z','#c9824a')+''.join(L(f'M{x} 4L{x*.85} 16','#8f4f28',1.2) for x in (-9,-4.5,0,4.5,9))+P('M-15 3C-20-8-12-17 0-17C12-17 20-8 15 3Z','#a85a2a')+L('M-6-12L6-4M6-12L-6-4','#f3d6a0',1.8)+O(-10,-4,1.6,'#4a2415')+O(10,-3,1.6,'#4a2415')+O(0,-1,1.5,'#e2a93b')
lib=L('M0 34C-2 16-16 14-16 0M0 34C2 16 16 14 16 0M0 34V-6','#7d9a62',2.4)+P('M0-26C10-20 11-8 0-3C-11-8-10-20 0-26Z','#d9707a')+P('M0-26C4-18 4-10 0-3C-4-10-4-18 0-26Z','#f3b8b4')+P('M-16 0C-24-4-24-13-17-17C-10-13-10-4-16 0ZM16 0C24-4 24-13 17-17C10-13 10-4 16 0Z','#e9c877')+at(leaf('#7d9a62','#1f3b3a',17,6),-3,24,1,-70)+at(leaf('#7d9a62','#1f3b3a',17,6),3,24,1,70)
tram=L('M0-22L-6-15M0-22L6-15M-9-22H9','#3a3a3a',1.6)+Rr(-24,-15,48,28,'#f0b429',5)+Rr(-24,-15,48,5,'#fbf0d2',3)+''.join(Rr(x,-7,9,9,'#2c4a57',1.5) for x in (-20,-9.5,1,11.5))+Rr(-24,5,48,2.5,'#fbf0d2')+O(-13,14,4,'#3a3a3a')+O(13,14,4,'#3a3a3a')+O(0,9.500,2,'#fff6d8')
D['milanesi']=[('galleria','Galleria','The glass dome',f),('navigli','Navigli','Canals and iron bridges',g),('panettone','Panettone','Milan\'s Christmas bread',lambda:pat('#2e5a4c',54,62,pan,star(0,0,4,6,2,'#e9c877'))),
('liberty','Liberty','Art nouveau flowers',lambda:pat('#1f3b3a',62,92,lib,O(0,0,2.6,'#e9c877'))),('tram','Tram','The old yellow trams',lambda:pat('#b9493a',74,64,tram,gem(C),False))]
# ── Toscana
cyp=lambda x,y,h:P(f'M{x} {y-h}C{x+h*.16} {y-h*.6} {x+h*.14} {y-h*.12} {x} {y}C{x-h*.14} {y-h*.12} {x-h*.16} {y-h*.6} {x} {y-h}Z','#274a36')
def f():
    s=stripes((0,'#f5c98a'),(48,'#f8dcac'))+O(186,52,18,'#fff3d0')+P('M0 96Q60 66 120 94T240 84V190H0Z','#c9b25a')+P('M0 120Q80 92 150 122T240 112V190H0Z','#9caa4e')+L('M120 190C96 168 150 150 124 132C108 122 128 114 134 108','#f3e2b4',5)+Rr(126,92,22,15,'#e8c9a0')+P('M122 93L137 82L152 93Z','#b0533a')+Rr(133,98,5,9,'#6b3a2a')+cyp(116,108,34)+cyp(158,110,30)+cyp(168,114,24)+cyp(104,112,22)
    s+=P('M0 150Q60 130 130 152T240 142V190H0Z','#6f8a42')+''.join(cyp(x,y,h) for x,y,h in ((24,160,46),(42,164,36),(204,160,50),(222,164,38)))+P('M0 172Q70 158 140 174T240 168V190H0Z','#4c6d38')
    return sc('#4c6d38',s,line('#f3e2b4'))
def g():
    v='#245744';r='#b4544a'
    t=Rr(0,0,64,64,'#f3eee0')+L('M0 0H64V64H0Z',v,5)+L('M12 12H52V52H12Z',v,2.4)+P('M32 14L50 32L32 50L14 32Z',v)+P('M32 21L43 32L32 43L21 32Z','#f3eee0')+O(32,32,6,r)+''.join(O(x,y,4,r) for x in (0,64) for y in (0,64))
    return grid('#f3eee0',64,64,t)
def h():
    s=stripes((0,'#7fb8c4'),(70,'#a9d2d3'))+P('M30 60q8-14 22-8q10-12 24-2q14-4 14 10z','#fff','none',0,'opacity=".85"')+P('M160 96q8-12 20-7q10-9 20 0q12-2 12 7z','#fff','none',0,'opacity=".85"')
    t=''.join(Rr(-24,y,48,17,'#f5ead0')+''.join(P(f'M{x} {y+17}V{y+7}q3.200-6 6.400 0V{y+17}Z','#8a6f57') for x in (-21,-12.500,-3.500,5.500,14.500))+Rr(-26,y-2,52,3.500,'#d9c49c') for y in range(-96,20,20))+Rr(-17,-112,34,15,'#f5ead0')+''.join(Rr(x,-108,5,10,'#8a6f57',2.5) for x in (-12,-2.500,7))+Rr(-19,-115,38,4,'#d9c49c')+L('M0-115V-128','#8a6f57',1.5)+P('M0-128h13l-4 4l4 4h-13z','#b3322b')
    return sc('#4f8a48',s+at(t,122,166,1,5)+P('M0 162H240V190H0Z','#6aa658')+P('M0 174H240V190H0Z','#4f8a48'),line(C))
def flag(a,b): return L('M-14-26V26','#5b3a22',2.5)+O(-14,-27,2.6,'#e7c36a')+P('M-13-24Q0-32 16-22V4Q0-6-13 4Z',a)+P('M-13-24Q0-32 16-22L-13 4Z',b)
sun=lambda a='#f2b632':''.join(P('M0-9C-5-14-4-20 0-24C4-20 5-14 0-9Z',a if i%2 else '#e08e24','none',0,f'transform="rotate({i*22.5})"') for i in range(16))+O(0,0,10.5,'#5b321c')+''.join(O(6.5*math.cos(i*1.05),6.5*math.sin(i*1.05),1.3,'#a8692f') for i in range(6))+O(0,0,1.4,'#a8692f')
D['toscane']=[('cipressi','Cipressi','Cypresses in the hills',f),('marmi','Marmi','Green and white marble',g),('torre','Torre','Pisa\'s leaning tower',h),
('palio','Palio','Flags of the Siena race',lambda:grid('#ecdcb8',88,76,at(flag('#2f6b4a','#c9973f'),24,38)+at(flag('#1d1d22','#fdf9ec'),68,38)+at(flag('#b3322b','#27538f'),0,76)+at(flag('#b3322b','#27538f'),88,76)+at(flag('#e08e24','#1d4f3a'),44,76)+at(flag('#b3322b','#27538f'),0,0)+at(flag('#b3322b','#27538f'),88,0)+at(flag('#e08e24','#1d4f3a'),44,0))),
('girasoli','Girasoli','Sunflower fields',lambda:pat('#35573a',58,58,sun(),leaf('#7da05a','#35573a',16,5)))]
# ── Veneto
def f():
    s=stripes((0,'#1f2a55'),(70,'#33457a'),(112,'#5b6a9c'))+O(176,46,20,'#f8e7bd')+O(168,42,17,'#1f2a55')+sky(((40,30),(84,56),(122,28),(214,88),(30,84)))
    s+=''.join(Rr(x,y,w,150-y,'#18203f') for x,y,w in ((0,108,30),(30,98,22),(52,112,26),(186,104,28),(214,96,30)))+P('M92 150V88L100 74L108 88V150Z','#18203f')+P('M128 150V120q17-26 34 0V150Z','#18203f')+''.join(Rr(x,y,4,7,'#f0c766') for x,y in ((8,118),(18,130),(38,110),(62,124),(196,116),(222,108),(230,124),(144,126)))
    s+=Rr(0,146,240,44,'#24507a')+P('M34 150C62 170 160 172 196 148C202 142 204 134 212 136L208 142C206 154 186 172 150 174H92C64 172 42 164 34 150Z','#0f1226')+L('M34 150C30 142 34 136 28 132','#e7c36a',3)+Rr(112,154,16,9,'#a9302a',2)+O(158,130,4.5,'#e9c3a0')+P('M153 135h10l3 26h-15z',C)+L('M154 140h10M153 146h11M152 152h13','#a9302a',2)+L('M166 142L182 182','#c9973f',2)+P('M152 127h13l-3-4h-7z','#f0c766')+''.join(L(f'M{x} {y}h{w}','#7fa6c9',1.8) for x,y,w in ((10,162,24),(200,166,30),(40,180,46),(120,182,40)))
    return sc('#24507a',s,line('#7fa6c9'))
def mur(a,b,c): return O(0,0,17,a)+ring0(8,P('M0-15C-5-12-5-7 0-5C5-7 5-12 0-15Z',b))+O(0,0,5,c)+O(0,0,2,C)
def ring0(n,s): return ''.join(f'<g transform="rotate({i*360/n:.2f})">{s}</g>' for i in range(n))
def g():
    k=[('#b3322b',C,'#27538f'),('#27538f','#e7c36a','#b3322b'),('#2f7f5c',C,'#e08e24'),('#e7b23f','#7c3a6b','#2f7f5c'),('#7c3a6b','#9fd0d0','#e7c36a')]
    s=''
    for j in range(-6,7):
        for i in range(-4,5):
            x=120+i*37+(18.5 if j%2 else 0);y=185+j*32; s+=at(mur(*k[abs(i*2+(1 if j%2 else 0)+j*2)%5]),round(x,1),y)
    return '#141a30',s,''
rad=P('M0 24C-15 12-13-10-3-27C-4-12-3 6 0 24Z','#8c1f3b')+P('M0 24C15 12 13-10 3-27C4-12 3 6 0 24Z','#8c1f3b')+P('M0 24C-8 8-7-14 0-31C7-14 8 8 0 24Z','#b22f50')+L('M0 26V-22M0 26Q-7 8-7-10M0 26Q7 8 7-10','#fdf3e4',2.4)+P('M-4 24h8l-1.500 7h-5z','#e9d3a4')
def h():
    b=grid('#7a1f33',20,20,O(10,10,1.5,'#c98a93')); w='#fdf7ea'
    s=''.join(f'<circle cx="120" cy="185" r="{r}" fill="none" stroke="{w}" stroke-width="{k}" {x}/>' for r,k,x in ((92,1.6,''),(86,3,'stroke-dasharray="2 4"'),(62,1.8,''),(56,2.5,'stroke-dasharray="1.500 3.500"'),(30,1.8,''),(24,2.2,'stroke-dasharray="1.500 3"')))
    s+=ring(24,f'<circle cx="120" cy="87" r="8" fill="none" stroke="{w}" stroke-width="2"/>'+O(120,87,2.3,w))+ring(12,L('M120 123C106 116 106 104 120 99C134 104 134 116 120 123Z',w,2)+L('M120 121V103M114 111h12',w,1.3)+L('M120 156C111 146 111 136 120 128C129 136 129 146 120 156Z',w,2)+O(120,143,2.6,w))+ring(8,L('M120 185C114 176 114 170 120 164C126 170 126 176 120 185',w,1.8))
    return med(b,s)
mask=P('M-25-6C-20-15-8-13 0-8C8-13 20-15 25-6C27 6 16 12 9 10C4 8 2 5 0 5C-2 5-4 8-9 10C-16 12-27 6-25-6Z','#f6ecd2','#e7c36a',1.8)+P('M-18-3C-13-8-7-5-5 0C-9 4-15 3-18-3ZM18-3C13-8 7-5 5 0C9 4 15 3 18-3Z','#2a1838')+P('M0-9C-5-16-3-23 0-28C3-23 5-16 0-9Z','#b3322b')+P('M-3-9C-12-14-14-20-13-26C-7-22-3-16-3-9ZM3-9C12-14 14-20 13-26C7-22 3-16 3-9Z','#2f7f8c')+O(0,-9,2.6,'#e7c36a')
D['trevisane']=[('gondola','Gondola','Venice by moonlight',f),('murrine','Murrine','Murano glass',g),('radicchio','Radicchio','Treviso\'s red chicory',lambda:pat('#e9e0c3',46,76,rad,gem('#5b7a4a'))),('merletto','Merletto','Burano lace',h),('maschere','Maschere','Carnival masks',lambda:pat('#3b2150',74,66,mask,star(0,0,4,6,2,'#e7c36a')))]
# ── Trieste
def f():
    t='';w,h=60,30
    for x,y in ((0,30),(60,30),(30,15),(0,0),(60,0),(30,45)): t+=O(x,y,30,'#1c4763',C,1.8)+O(x,y,22,'#2d6c88',C,1.4)+O(x,y,14,'#7fb6bd',C,1.4)+O(x,y,6,C)
    return grid('#1c4763',w,h,t)
def g():
    w='#fbf6e8';d='#d9cdb2'
    s=stripes((0,'#f0b9a0'),(56,'#f6d3b0'),(92,'#f9e5c4'))+O(52,64,15,'#fff6dc')+P('M60 152C80 124 120 126 150 130L240 118V190H50Z','#5f7f56')
    s+=Rr(112,84,46,46,w)+Rr(150,66,20,64,w)+Rr(98,96,18,34,w)+Rr(170,96,30,34,w)+Rr(164,66,6,64,d)+Rr(192,96,8,34,d)
    def cr(x,y,n): return ''.join(Rr(x+i*6,y-5,3.6,6,w) for i in range(n))
    s+=cr(112,84,6)+cr(150,66,4)+cr(98,96,3)+cr(170,96,5)+''.join(Rr(x,y,4.5,9,'#5c6d7c',2) for x,y in ((118,92),(128,92),(138,92),(118,110),(128,110),(138,110),(156,76),(156,94),(156,112),(103,104),(103,118),(175,104),(184,104),(175,118),(184,118)))
    s+=P('M84 146Q120 128 160 134T240 128V190H70Z','#47684a')+waves(156,'#3b86a0',C)+waves(167,'#26667f',C,-7)
    return sc('#26667f',s,line(C))
bean=lambda f:f'<g transform="rotate(28)"><ellipse rx="9" ry="13" fill="{f}"/>'+L('M1-12C-5-4 5 4-1 12','#f0dfc0',2)+'</g>'
def h():
    q=[(8,10,0),(38,4,60),(66,16,-30),(22,34,110),(52,40,20),(80,46,75),(8,58,-50),(36,66,150),(66,70,-10)]
    t=''
    for i,(x,y,a) in enumerate(q):
        for dx in (-88,0,88):
            for dy in (-82,0,82): t+=at(bean(['#5a3018','#7a4524','#40210f'][i%3]),x+dx,y+dy,1,a)
    return grid('#e3caa0',88,82,t)
def sail(c): return P('M1-24V12H20C18-4 11-16 1-24Z',c)+P('M-2-18V12H-15C-13 0-8-10-2-18Z',C)+P('M-18 15H22L15 22H-11Z','#7a4524')
def k():
    c=['#c8372d','#e7b23f','#2f7f5c','#e2783f']; t=''
    for n,(x,y) in enumerate(((26,34),(78,34),(0,78),(52,78),(104,78),(0,-10),(52,-10),(104,-10))): t+=at(sail(c[[0,1,2,3,2,2,3,2][n]]),x,y)
    t+=''.join(L(f'M{x} {y}q6-5 12 0t12 0','#8fc3cc',1.6) for x,y in ((40,62),(-10,20),(92,20),(14,64),(66,20)))
    return grid('#2a6f8f',104,88,t)
def som():
    u=''.join(at(leaf('#d2492f' if i%2 else '#e07a35','#7d1f1c',18,6),0,-4-i*8,1,s*62) for i in range(5) for s in (-1,1))+at(leaf('#e9a23f','#7d1f1c',18,6),0,-40)
    return pat('#5a1a22',50,86,at(L('M0 14V-42','#f0c08a',1.6)+u,0,18),O(0,0,2,'#f0c08a'))
D['triestine']=[('bora','Bora','Waves under the wind',f),('miramare','Miramare','The white castle',g),('caffe','Caffè','Trieste, city of coffee',h),('barcolana','Barcolana','The autumn regatta',k),('sommaco','Sommaco','Red sumac on the Carso',som)]
# ── Trentino
ed=''.join(P('M0 0C-6-8-6-15 0-21C6-15 6-8 0 0Z','#fdf9ec','#b9bd9f',.8,f'transform="rotate({i*45})"') for i in range(8))+''.join(O(3.6*math.cos(i*1.257),3.6*math.sin(i*1.257),2.2,'#e0ac48') for i in range(5))+O(0,0,1.8,'#c98f1c')
apple=P('M0-9C8-17 21-10 17 4C14 15 6 19 0 15C-6 19-14 15-17 4C-21-10-8-17 0-9Z','#c5342e')+P('M-12-5Q-14 3-9 9Q-13 0-9-7Z','#f0a08a')+L('M0-9Q0-16 4-20','#5b3a22',2.2)+at(leaf('#6f9a4a','#3d5c2c',14,5),3,-15,1,65)
def f():
    a='#7c4a28';b='#a96b3c';c='#d9a566'
    pet=''.join(P('M0 0C-7.500-9-7.500-17 0-26C7.500-17 7.500-9 0 0Z',c,a,1.2,f'transform="rotate({i*60})"') for i in range(6))
    t=Rr(0,0,72,72,b)+L('M0 0H72V72H0Z',a,4)+O(36,36,30,'#8f5730',a,2)+at(pet,36,36)+''.join(P('M0-30A30 30 0 0 1 26-15A30 30 0 0 0 0-30Z',c,'none',0,f'transform="translate(36 36) rotate({i*60})"') for i in range(6))+O(36,36,3.5,a)+''.join(P(f'M{x} {y}m-7 0l7-7l7 7l-7 7z',c,a,1) for x in (0,72) for y in (0,72))
    return grid(b,72,72,t)
def pix(rows,cols,u,x0=0,y0=0): return '<g shape-rendering="crispEdges">'+''.join(f'<rect x="{x0+x*u}" y="{y0+y*u}" width="{u+.2}" height="{u+.2}" fill="{cols[c]}"/>' for y,r in enumerate(rows) for x,c in enumerate(r) if c in cols)+'</g>'
def g():
    fl=["....W.W.W....","...W..W..W...","..W.W.W.W.W..",".W...WWW...W.","...W..W..W...",".WWWWWWWWWWW.","...W..W..W...",".W...WWW...W.","..W.W.W.W.W..","...W..W..W...","....W.W.W...."]
    bd=["W..W..W..W..W..","WWWWWWWWWWWWWWW","R.RR.RR.RR.RR.R".replace('.','W'),"WWWWWWWWWWWWWWW",".W..W..W..W..W."]
    c=dict(W='#fbf4e4',R='#b3322b')
    return grid('#27466b',75,95,pix(["."+r+"." for r in fl],c,5,0,2.5)+pix(bd,c,5,0,65))
fir=lambda x,y,k,f:at(P('M0-40L11-22H6L16-5H8L20 12H3V20H-3V12H-20L-8-5H-16L-6-22H-11Z',f),x,y,k)
def h():
    s=stripes((0,'#16273f'),(60,'#1f3a55'),(110,'#2c5269'))+O(120,60,30,'#f8e7bd')+O(110,54,4,'#e6d09c')+O(130,68,5,'#e6d09c')+O(124,48,2.5,'#e6d09c')+sky(((36,28),(74,40),(196,30),(214,66),(28,74),(170,84)))
    s+=''.join(fir(x,y,k,'#2f6a63') for x,y,k in ((16,128,.9),(50,122,1),(86,130,.85),(154,128,.9),(190,120,1.05),(226,130,.9)))+''.join(fir(x,y,k,'#1f4d48') for x,y,k in ((0,158,1.25),(36,162,1.1),(70,156,1.2),(106,164,1.05),(138,160,1.15),(174,164,1.1),(208,156,1.25),(240,164,1.1)))+Rr(0,174,240,16,'#fdf9ec')
    return sc('#fdf9ec',s,star(120,185,6,8,3,'#1f4d48'))
D['trentine']=[('stelle','Stelle alpine','Edelweiss',lambda:pat('#365e4c',54,54,ed,O(0,0,2.4,'#e0ac48'))),('mele','Mele','Apples from the valleys',lambda:pat('#f0e2bd',56,58,apple,gem('#6f9a4a'))),('stube','Stube','Carved wood panels',f),('maglia','Maglia','Mountain knitwear',g),('bosco','Bosco','Fir woods at night',h)]
# ── Brescia
car=P('M-34 6C-34-3-22-6-10-7L-4-14H4L7-7C20-7 32-4 35 4L33 9H-33Z','#b5241f')+P('M-4-13H2L4-7H-8Z','#cfe3e4')+O(-19,9,8.5,'#26262a')+O(-19,9,4,'#e9e2cf')+O(20,9,8.500,'#26262a')+O(20,9,4,'#e9e2cf')+O(4,0,6,C)+f'<text x="4" y="3" font-family="Georgia" font-weight="700" font-size="8.500" text-anchor="middle" fill="#26262a">7</text>'+O(-1,-16,3.4,'#5b3a22')
def f():
    s=stripes((0,'#f3c79a'),(60,'#f7ddb5'))+O(120,56,17,'#fff4d6')+P('M-10 128L30 64L56 92L84 50L110 104L130 128Z','#8a7fa0')+P('M250 128L214 60L186 96L160 70L118 128Z','#7a6f94')+P('M0 128Q30 108 62 128ZM240 128Q200 104 168 128Z','#6d8f58')+Rr(0,126,240,64,'#3f8fae')+waves(150,'#317a9a',C)+waves(166,'#24637f',C,-7)
    s+=''.join(Rr(10+i*9,102,4,25,C) for i in range(6))+Rr(6,99,54,4,'#c98f5c')+''.join(O(14+i*9,113,2.4,'#f2c53d') for i in range(5))+P('M126 100V146H156C152 126 142 110 126 100Z',C)+P('M121 108V146H102C105 130 112 118 121 108Z','#e2783f')+P('M96 149H160L150 159H106Z','#7a3b26')
    return sc('#24637f',s,line(C))
def g():
    b=grid('#5b1f2c',22,22,O(11,11,1.6,'#c9973f'))
    g_='#c9973f'; m=O(120,185,97,'#3f1520',g_,3)+ring(36,O(120,93,1.8,g_))
    side=''.join(f'<g transform="rotate({x} 120 185)">'+at(leaf('#e3c06c','#3f1520',25,8),120,121,1,58)+at(leaf(g_,'#3f1520',25,8),120,121,1,122)+O(120,121,2.6,'#f6ecd2')+'</g>' for x in range(-162,-10,19))
    m+=f'<circle cx="120" cy="185" r="64" fill="none" stroke="{g_}" stroke-width="2.500"/>'+side+f'<g transform="translate(240 0) scale(-1 1)">{side}</g>'+star(120,121,5,13,5.500,'#f6ecd2')
    m+=O(120,185,36,g_)+O(120,185,31,'#5b1f2c')+O(120,185,26,'none','#f6ecd2',1.4)+star(120,185,8,22,8,'#f6ecd2')+O(120,185,5,'#5b1f2c')
    return med(b,m)
fl=P('M-7-26H7C9-10 6-2 1 1V18H7V21H-7V18H-1V1C-6-2-9-10-7-26Z','#fff','none',0,'opacity=".28"')+P('M-7.300-20H7.300C8-9 5.500-3 0 0C-5.500-3-8-9-7.300-20Z','#f0cf73')+L('M-7-26C-9-10-6-2-1 1V18M7-26C9-10 6-2 1 1V18M-7 21H7',C,1.5)+O(-2,-8,1.2,'#fff')+O(2,-13,1.4,'#fff')+O(-1,-18,1,'#fff')
def h():
    t=Rr(0,0,60,86,'#c9623f')+''.join(at(P('M-22 40V2A22 22 0 0 1 22 2V40Z',C)+P('M-16 40V2A16 16 0 0 1 16 2V40Z','#27445c')+O(0,-34,6.5,C)+O(0,-34,3.8,'#27445c')+Rr(-30,34,60,6,C)+L('M0-14V40M-16 14H16','#5f8699',1.4),30,44) for _ in (0,))+Rr(0,0,60,3,C)
    return grid('#c9623f',60,86,t)
D['bresciane']=[('corsa','Corsa','Racing cars of the 1920s',lambda:pat('#ecdfc0',88,54,car,'',False)),('garda','Garda','Lake sails and lemon houses',f),('vittoria','Vittoria','Laurels for the Winged Victory',g),('bollicine','Bollicine','Franciacorta bubbles',lambda:pat('#2f4a3c',46,64,fl,O(0,0,3,'#f0cf73')+O(5,-6,1.6,'#f0cf73'))),('loggia','Loggia','Renaissance arches',h)]
# ── Bergamo
def f():
    a='#d9a06b';b='#b97a4c';w='#6d4a45'
    s=stripes((0,'#f2a86f'),(48,'#f5c08c'),(88,'#f8dab0'))+O(56,58,20,'#fff0c9')
    s+=Rr(150,40,14,86,b)+P('M148 41L157 26L166 41Z','#8a3f34')+Rr(96,56,12,70,b)+Rr(94,53,16,5,w)+P('M112 88A17 17 0 0 1 146 88Z','#5f8a84')+Rr(112,87,34,40,a)+L('M129 71V60','#5f8a84',2)+P('M178 92A12 12 0 0 1 202 92Z','#5f8a84')+Rr(178,91,24,36,a)+''.join(Rr(x,y,w2,130-y,c) for x,y,w2,c in ((20,104,30,a),(48,96,26,b),(72,106,28,a),(160,102,22,a),(200,100,24,b)))+''.join(P(f'M{x-2} {y}h{w2+4}l-5-7h-{w2-6}z','#8a3f34') for x,y,w2 in ((20,104,30),(48,96,26),(72,106,28),(160,102,22),(200,100,24)))
    s+=''.join(Rr(x,y,4,7,w,1) for x,y in ((28,112),(38,112),(56,106),(64,106),(80,114),(90,114),(118,98),(127,98),(136,98),(155,54),(155,72),(100,68),(100,86),(186,102),(208,110)))+P('M0 126H240V190H0Z','#9a8468')+''.join(P(f'M{x} 190V152a10 10 0 0 1 20 0V190Z',w) for x in range(8,240,34))+Rr(0,124,240,5,'#e9d7b4')+L('M0 140H240','#7d684f',1.3)
    return sc('#9a8468',s,Rr(0,181,240,8,'#4f7a4a'))
def g():
    t='';a,b=48,55.4
    def cube(x,y): return P(f'M{x} {y-b/3}l{a/2} {b/6}l-{a/2} {b/6}l-{a/2}-{b/6}z','#f3e7d4')+P(f'M{x-a/2} {y-b/6}l{a/2} {b/6}v{b/3}l-{a/2}-{b/6}z','#b4493d')+P(f'M{x+a/2} {y-b/6}l-{a/2} {b/6}v{b/3}l{a/2}-{b/6}z','#2c2a30')
    for x,y in ((24,b/3),(0,b*5/6),(48,b*5/6),(24,b/3+b),(0,-b/6),(48,-b/6)): t+=cube(x,y)
    return grid('#2c2a30',a,b,t)
pol=P('M-21 10C-22-8-12-17 0-17C12-17 22-8 21 10Z','#f2c53d','#d19a1e',1.3)+P('M-8-15C-12-10-7-6-4-9C-2-4 5-5 5-10C10-7 13-12 8-15C4-18-4-18-8-15Z','#6b3a22')+P('M-7-16q4-7 10-3l5-2l-3 5q-3 4-9 3z','#3a1d12')+Rr(-24,10,48,4,C,2)+''.join(O(x,y,.9,'#fff6d8') for x,y in ((-14,2),(-5,-1),(6,1),(14,3),(0,6),(-10,7),(10,7)))
def h():
    b=grid('#4c6d4a',26,26,L('M4 14q4-8 9 0t9 0','#6a8f60',1.4))
    m=f'<polygon points="{poly(120,185,8,104,70,.1)}" fill="{C}"/><polygon points="{poly(120,185,8,97,65,.1)}" fill="#9a7a56"/><polygon points="{poly(120,185,8,82,57,.1)}" fill="{C}"/><polygon points="{poly(120,185,8,78,54,.1)}" fill="#c9824a"/>'
    m+=ring(8,L('M120 185V140',C,3))+f'<circle cx="120" cy="185" r="34" fill="none" stroke="{C}" stroke-width="3"/>'+O(120,185,17,C)+star(120,185,8,14,6,'#9a3b2e')
    return med(b,m)
def tar():
    a='#5b3219';b='#a5673a';c='#dba968';d='#7f4a26'
    t=Rr(0,0,80,80,b)+f'<polygon points="{poly(40,40,8,38,27)}" fill="{a}"/><polygon points="{poly(40,40,8,33,23)}" fill="{c}"/><polygon points="{poly(40,40,8,25,14)}" fill="{d}"/><polygon points="{poly(40,40,8,18,10,math.pi/8)}" fill="{c}"/>'+O(40,40,5,a)+''.join(P(f'M{x} {y}m-15 0l15-15l15 15l-15 15z',c,a,2.5)+P(f'M{x} {y}m-8 0l8-8l8 8l-8 8z',d) for x in (0,80) for y in (0,80))
    return grid(b,80,80,t)
D['bergamasche']=[('citta','Città Alta','The upper town',f),('colleoni','Colleoni','Chapel marble inlay',g),('osei','Polenta e osei','The famous little cake',lambda:pat('#3f6b78',64,70,pol,star(0,0,4,5,1.7,C),False)),('mura','Mura','The star-shaped walls',h),('tarsie','Tarsie','Inlaid wood',tar)]
# ── Piacenza
grain=L('M0 34C2 16-2 4 0-10','#c98f2c',2)+''.join(P('M0 0C-8-1-10-9-7-14C-1-11 2-6 0 0Z','#e3b23f','#a8731c',.8,f'transform="translate(0 {y}) scale({s} 1)"') for y in (12,4,-4,-12) for s in (1,-1))+P('M0-12C-4-18-3-23 0-27C3-23 4-18 0-12Z','#e3b23f','#a8731c',.8)+L('M0-26V-35M-5-22L-9-32M5-22L9-32','#c98f2c',1.1)
def f():
    s=stripes((0,'#f4d9a8'),(56,'#efe3bd'))+O(120,54,20,'#e9883f')+Rr(0,86,240,4,'#8aa56b')+''.join(P(f'M{x} 90C{x-6} 72 {x-5} 52 {x} 40C{x+5} 52 {x+6} 72 {x} 90Z','#4f7a55') for x in (14,30,46,62,178,194,210,226))+P('M0 90H240V190H0Z','#9bb56f')+P('M120 90C90 104 60 108 70 124C84 142 180 134 178 156C176 172 110 172 96 190H176C196 176 236 172 232 150C226 124 120 128 118 112C118 102 134 98 128 90Z','#5b9fb0')+L('M110 104Q84 112 92 120M150 136Q196 142 190 158M150 182Q170 172 196 168','#cfe6e2',1.8)
    s+=''.join(L(f'M{x} {y}q3-4 6 0','#6a8f4a',1.6) for x,y in ((20,110),(36,128),(18,150),(44,166),(210,108),(190,118),(222,126),(26,178),(64,158)))
    return sc('#5b9fb0',s)
def g():
    r='#a92a2a'; t=Rr(0,0,48,48,r)+Rr(0,0,24,24,C)+Rr(24,24,24,24,C)+Rr(6,6,12,12,r)+Rr(30,30,12,12,r)+Rr(9.500,9.500,5,5,C)+Rr(33.500,33.500,5,5,C)+star(36,12,4,8,3,C)+star(12,36,4,8,3,C)
    return grid(r,48,48,t)
def h():
    m='#f0e4cb';b='#b0563a'
    s=stripes((0,'#89b9c9'),(70,'#b5d5d6'))+''.join(P(f'M{x} 66V44L{x+5} 50L{x+10} 44V66Z',b) for x in range(18,212,19))+Rr(14,62,212,56,b)+L('M14 78H226M14 90H226M14 102H226','#8f4229',.8)+''.join(P(f'M{x} 112V88a13 13 0 0 1 26 0V112Z',m)+L(f'M{x+9} 112V90M{x+17} 112V90',b,2)+O(x+13,84,3,b) for x in (24,58,107-0,156,190))+Rr(10,116,220,6,m)+Rr(14,122,212,68,m)+''.join(P(f'M{x} 190V150Q{x+3} 134 {x+15} 128Q{x+27} 134 {x+30} 150V190Z','#4a5a66') for x in (22,64,105,146,188))
    return sc(m,s,Rr(0,182,240,6,b))
D['piacentine']=[('farnese','Farnese','The dukes\' blue lilies',lambda:pat('#e3b23f',56,64,fleur('#27538f'),gem('#8c5a14'))),('grano','Grano','Wheat from the plain',lambda:pat('#2f5a58',44,80,grain,O(0,0,2.2,'#e3b23f'))),('po','Po','The great river',f),('dado','Dado','White square of the city arms',g),('gotico','Gotico','Palazzo Gotico',h)]
# ── Romagna
def f():
    b=('#152a63',Rr(0,0,W,H,'#152a63'),''); s=''
    for j,r in enumerate((44,64,86,110,136,164,194)):
        n=8+j*4; s+=''.join(f'<g transform="rotate({(i+.5*(j%2))*360/n:.2f} 120 185)">{star(120,185-r,8,8.5-j*.1,3,"#e9b93f")}{O(120,185-r,1.6,"#fff3c4")}</g>' for i in range(n))
    s+=O(120,185,30,'#1f3f86','#e9b93f',2)+P('M115 163H125V179H137V189H125V209H115V189H103V179H115Z','#e9b93f')
    return b[0],b[1]+s,''
def umb(a,b): return O(2,3,22,'#c9a86a')+O(0,0,22,b)+''.join(P('M0 0L-8.420-20.330A22 22 0 0 1 8.420-20.330Z',a,'none',0,f'transform="rotate({i*90})"') for i in range(4))+ring0(8,L('M0 0V-22','#0002',1))+O(0,0,2.6,C)
def g():
    t=Rr(0,0,104,104,'#efd9a4')+''.join(O(x,y,1,'#d9bd80') for x,y in ((10,52),(30,8),(70,96),(95,40),(52,60),(48,30),(84,70),(20,90)))+at(umb('#c8372d',C),26,26)+at(umb('#27538f',C),78,26)+at(umb('#e7b23f',C),26,78)+at(umb('#2f7f5c',C),78,78)+at(Rr(-4,-10,8,20,'#e2783f',2),52,52,1,30)+at(Rr(-4,-10,8,20,'#3f8fae',2),52,0,1,-30)+at(Rr(-4,-10,8,20,'#3f8fae',2),52,104,1,-30)
    return grid('#efd9a4',104,104,t)
def h():
    a='#23579b';o='#dd8a2e';w='#fbf4e2';gr='#4f8a5b'
    pl=O(0,0,33,w,a,2.4)+O(0,0,28,'none',o,1.6)+ring0(12,P('M0-27C-4-24-4-21 0-19C4-21 4-24 0-27Z',a))+O(0,0,17,'none',a,1.6)+ring0(6,P('M0-2C-6-7-5-13 0-15.500C5-13 6-7 0-2Z',o))+ring0(6,f'<g transform="rotate(30)">{P("M0-4L-2-13L0-15L2-13Z",gr)}</g>')+O(0,0,4,a)
    return pat('#e9d3a0',80,80,pl,at(leaf(gr,'#e9d3a0',12,4),0,6),False)
def vela():
    s=stripes((0,'#9cc9cf'),(70,'#c6e0da'))+O(200,36,15,'#fff3cf')
    def boat(x,y,k,a,b,m): return at(L('M0 34V-74M-34 32L14-70','#5b3a22',2.5)+P('M3-66L42-40L36 26L3 22Z',a)+P('M3-30L40-16L38 6L3-6Z',b)+m+P('M-6-40L-30 18L-6 22Z',C)+P('M-42 34H50C44 50 34 54 24 54H-26C-36 52-40 44-42 34Z','#7a3b26')+L('M-41 38H48',C,2.5)+O(-32,44,2.6,C),x,y,k)
    s+=boat(72,98,1.02,'#dd8a2e','#b3322b',O(20,-42,6,'#f7e3a1'))+boat(172,104,.92,'#b3322b','#e7b23f',star(19,12,4,8,3,C))+waves(152,'#3f8f9d',C)+waves(165,'#2a6f80',C,-7)
    return sc('#2a6f80',s,line(C))
def cav():
    i='#2e2a28';b=grid('#ecdcb8',24,24,O(12,12,1.4,'#b4521d')+O(0,0,1.4,'#b4521d')+O(24,24,1.4,'#b4521d')+O(24,0,1.4,'#b4521d')+O(0,24,1.4,'#b4521d'))
    t=P('M116 185V96H124V185Z',i)+O(120,66,33,i)+O(120,66,25,'#ecdcb8')+star(120,66,8,22,10,'#b4521d')+O(120,66,6,i)+P('M84 60C74 54 74 40 84 34C81 44 84 50 92 50ZM156 60C166 54 166 40 156 34C159 44 156 50 148 50Z',i)+''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="none" stroke="#b4521d" stroke-width="3.500"/>' for x,y in ((78,84),(162,84),(100,108),(140,108)))+P('M116 128L104 138L116 146ZM124 128L136 138L124 146Z',i)
    return med(b,half(t)+O(120,185,13,i)+O(120,185,7,'#b4521d'))
D['romagnole']=[('mosaico','Mosaico','Ravenna\'s starry vault',f),('ombrelloni','Ombrelloni','Beach umbrellas',g),('faenza','Faenza','Painted ceramics',h),('vele','Vele','Painted sails of the Adriatic',vela),('caveja','Caveja','The ox-cart pin of Romagna',cav)]
# ── Napoli
horn=P('M-8-18C-10-4-2 8 12 22C8 6 10-8 8-18Z','#cf2a27')+P('M-5-15C-6-4 0 6 7 14C2 4 0-6 0-15Z','#ee6b5c')+Rr(-9.5,-24,19,7,'#e7b23f',2)+f'<circle cx="0" cy="-28" r="3.600" fill="none" stroke="#e7b23f" stroke-width="2"/>'
def f():
    b=grid('#2c6b4a',30,30,Rr(0,0,15,15,'#f6ecd2')+Rr(15,15,15,15,'#f6ecd2')+Rr(15,0,15,15,'#cf4a3b')+Rr(0,15,15,15,'#cf4a3b'))
    m=O(120,185,99,C)+O(120,185,95,'#d99a4e')+O(120,185,84,'#c8372d')+''.join(O(120+r*math.cos(a),185+r*math.sin(a),4.5,'#8a5a2a') for r,a in ((90,.4),(90,1.5),(90,2.7),(90,3.6),(90,4.7),(90,5.8)))
    for r,a,q in ((52,.3,15),(58,1.4,13),(50,2.5,16),(56,3.5,14),(54,4.55,15),(57,5.5,13),(14,1.0,15)): m+=O(round(120+r*math.cos(a),1),round(185+r*math.sin(a),1),q,'#fdf3dc')+O(round(120+r*math.cos(a)-3,1),round(185+r*math.sin(a)-3,1),q*.55,'#fffdf4')
    for r,a,k in ((34,.9,20),(36,3.0,160),(36,5.0,280),(70,2,60),(71,4.050,200),(71,.0,330)): m+=at(leaf('#3f8a45','#256030',24,8),round(120+r*math.cos(a),1),round(185+r*math.sin(a)+8,1),1,k)
    return med(b,m)
def g():
    y='#f0c33c';b='#2c5f9e';gr='#4d8f4f'
    t=Rr(0,0,72,72,'#fbf3da')+L('M0 0H72V72H0Z',b,3)+L('M4 4H68V68H4Z',y,3)+L('M36 8C52 22 52 50 36 64C20 50 20 22 36 8M8 36C22 20 50 20 64 36C50 52 22 52 8 36',gr,2.4)+''.join(at(P('M0-9C5-8 7 0 5 5C3 8 1 9 0 11C-1 9-3 8-5 5C-7 0-5-8 0-9Z',y,'#c08d1a',1)+at(leaf(gr,'#fbf3da',9,3.5),0,-8,1,50),x,yy,1,a) for x,yy,a in ((36,14,0),(58,36,90),(36,58,180),(14,36,270)))+star(36,36,8,11,5,b)+O(36,36,3.5,y)
    return grid('#fbf3da',72,72,t)
pul=P('M-16-6C-14-22-6-32 2-36C12-28 17-18 16-6Z','#fdf9ee','#cfc4a8',1)+P('M-16-6C-18 12-8 22 0 22C8 22 18 12 16-6Z','#f3cfa6')+P('M-17-8H17C18 4 12 8 7 5C4 12 1 14-2 13C-5 12-5 8-5 5C-12 8-18 3-17-8Z','#1d1a1c')+O(-8,-2,2.4,'#fdf9ee')+O(8,-2,2.4,'#fdf9ee')+L('M-5 16Q0 19 5 16','#8c3a2c',1.8)+P('M-20 22C-12 28 12 28 20 22L16 32H-16Z','#fdf9ee','#cfc4a8',1)
fish=P('M-26 0C-16-9 6-9 18-1L28-8C26-2 26 2 28 8L18 1C6 9-16 9-26 0Z','#9fc4cf')+P('M-26 0C-16-9 6-9 18-1C6-3-14-3-26 0Z','#2f6f94')+O(-18,-1.5,1.8,'#16222e')+L('M-12-5Q-9 0-12 5','#2f6f94',1.3)+L('M-6 2H12','#fdf9ee',1.3)
D['napoletane']=[('corni','Corni','Lucky red horns',lambda:pat('#16315c',44,66,horn,star(0,0,4,5,1.7,'#e7b23f'))),('pizza','Pizza','Margherita, naturally',f),('maiolica','Maiolica','Santa Chiara cloister tiles',g),('pulcinella','Pulcinella','The Neapolitan mask',lambda:pat('#a92a2a',72,124,pul,star(0,0,4,6,2,'#e7b23f'))),('alici','Alici','Anchovies from the gulf',lambda:pat('#f3e3bd',72,40,fish,'',True))]
# ── Sicilia
lem=P('M0-19C3-16 6-15 9-11C15-4 14 7 7 13C4 15 3 16 0 19C-3 16-4 15-7 13C-14 7-15-4-9-11C-6-15-3-16 0-19Z','#f2c53d','#c98f1c',1.3)+L('M-7-5Q-9 1-6 7','#fff3bd',2.4)
def f():
    s=stripes((0,'#e8875a'),(46,'#f0a970'),(86,'#f6cf98'))+O(188,46,17,'#fff0c6')+P('M96 40C84 26 100 14 112 22C116 6 142 8 142 22C158 18 164 36 148 42C136 48 108 50 96 40Z',C)+P('M-20 150L70 82L100 58L112 54L122 60L134 54L146 60L176 88L260 148V190H-20Z','#3c3550')+P('M70 82L100 58L112 54L122 60L134 54L146 60L176 88L160 92L150 82L140 98L128 80L114 100L104 82L92 96L84 84Z','#fdf8ec')+L('M122 60C118 80 130 92 122 112C116 126 126 134 124 146','#e2502f',5)+L('M122 60C118 80 130 92 122 112C116 126 126 134 124 146','#f6b13f',2)
    s+=P('M0 146Q60 128 120 146T240 142V190H0Z','#5f8a4a')+''.join(at(''.join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="13" fill="#3f7a4a" stroke="#2a5a38" stroke-width="1" transform="rotate({a} {x} {y})"/>' for x,y,a in ((0,0,0),(-11,-16,-28),(11,-16,28),(0,-24,0)))+O(-15,-29,3.4,'#d2412f')+O(16,-29,3.4,'#e7902f')+O(0,-38,3.4,'#d2412f'),x,y) for x,y in ((30,176),(208,174),(74,186)))
    return sc('#5f8a4a',s,line('#f6cf98'))
def fico():
    p=lambda x,y,a,k=1:f'<g transform="translate({x} {y}) rotate({a}) scale({k})"><ellipse cy="-13" rx="10" ry="15" fill="#4f9a63" stroke="#2c6a44" stroke-width="1.200"/>'+''.join(O(dx,dy,1,'#dff0c0') for dx,dy in ((-4,-19),(4,-19),(0,-13),(-4,-7),(4,-7)))+'</g>'
    fr=lambda x,y,a,c:f'<g transform="translate({x} {y}) rotate({a})"><ellipse cy="-6" rx="4.500" ry="6.500" fill="{c}"/><path d="M-3-11.500H3" stroke="#7d1f2c" stroke-width="1.500"/></g>'
    return pat('#f0c98a',66,78,at(p(0,26,0,1.1)+p(-6,2,-34)+p(6,2,34)+fr(-20,-16,-50,'#c8322f')+fr(-10,-21,-14,'#e2783f')+fr(20,-16,50,'#c8322f')+fr(10,-21,14,'#d9437a'),0,2),gem('#c8322f'))
def cal():
    y='#efbd35';b='#23579b';g_='#3f8a57';w='#fbf3dc'
    A=Rr(0,0,48,30,b)+P('M0 30C6 8 18 8 24 30C30 8 42 8 48 30Z',y)+P('M6 30C9 17 15 17 18 30ZM30 30C33 17 39 17 42 30Z',w)+O(24,10,4,w)+O(0,10,4,w)+O(48,10,4,w)
    B=Rr(0,30,48,30,w)+at(ring0(8,P('M0-13C-4-9-3-5 0-3C3-5 4-9 0-13Z',b))+O(0,0,3.4,y),24,45)+at(gem(g_),0,45,1.6)+at(gem(g_),48,45,1.6)
    Cc=Rr(0,60,48,22,g_)+P('M0 71L12 61L24 71L36 61L48 71L36 81L24 71L12 81Z',y,w,1.4)+O(12,71,3,b)+O(36,71,3,b)
    return grid(w,48,82,A+B+Cc+''.join(L(f'M0 {q}H48','#fff',1.6) for q in (0,30,60,82)))
def g():
    m='#f0d29a';d='#c99a5c'
    s=stripes((0,'#3f7fa8'),(56,'#6aa6bf'),(100,'#a9cdcc'))+O(196,38,15,'#fff3cf')+P('M46 78L120 44L194 78Z',m)+P('M64 75L120 50L176 75Z',d)+Rr(46,77,148,9,m)+''.join(Rr(x,79,4,7,d) for x in range(52,192,11))+''.join(P(f'M{x} 92L{x-1.500} 146H{x+13.500}L{x+12} 92Z',m)+Rr(x-2,86,16,6,m)+L(f'M{x+4} 93V145M{x+8} 93V145',d,1.4) for x in (52,77,102,127,152,177))+Rr(40,146,160,6,m)+Rr(34,152,172,7,d)+P('M0 158Q60 148 120 158T240 154V190H0Z','#a9a257')+P('M0 172Q70 162 150 174T240 170V190H0Z','#7f8a45')
    s+=''.join(L(f'M{x} 172V152','#6b4a2c',4)+O(x,146,13,'#5f7f4a')+O(x-9,152,8,'#5f7f4a')+O(x+9,152,8,'#6f8f58') for x in (18,224))
    return sc('#7f8a45',s,line(m))
D['siciliane']=[('limoni','Limoni','Lemon groves',lambda:pat('#1f6a6d',52,64,at(leaf('#4f9a55','#1f6a6d',20,7),-3,-14,1,-62)+at(leaf('#4f9a55','#1f6a6d',20,7),3,-14,1,62)+lem,star(0,0,5,5,2.5,'#fff')+O(0,0,1.5,'#f2c53d'))),('etna','Etna','Snow, fire and prickly pears',f),('fichi','Fichi d\'India','Prickly pears',fico),('caltagirone','Caltagirone','The tiled staircase',cal),('templi','Templi','Greek temples of Agrigento',g)]
# ── Sardegna
def f():
    a='#a08d78';b='#7d6b5a';c='#c2b09a'
    s=stripes((0,'#e79a63'),(52,'#f0b97e'),(94,'#f7dba8'))+O(62,62,18,'#fff1c9')+P('M0 134Q50 112 110 130T240 122V190H0Z','#8f9a55')
    def tower(x,yb,wb,wt,n,h2):
        o=''
        for i in range(n):
            y=yb-(i+1)*h2; k=wb+(wt-wb)*i/(n-1); m=max(3,round(k/13)); o+=''.join(f'<rect x="{x-k/2+j*k/m+.6:.1f}" y="{y}" width="{k/m-1.2:.1f}" height="{h2-1.2}" rx="2" fill="{[a,b,c][(i*2+j*3)%3]}"/>' for j in range(m))
        return P(f'M{x-wb/2} {yb}L{x-wt/2} {yb-n*h2}H{x+wt/2}L{x+wb/2} {yb}Z','#5b4c40')+o
    s+=tower(170,160,56,42,6,9)+tower(78,162,50,38,5,9)+tower(124,164,86,58,12,9.4)+P('M114 164V142Q124 128 134 142V164Z','#2f2620')+P('M0 160Q70 148 130 162T240 156V190H0Z','#6d7f45')+''.join(L(f'M{x} 180q-3-9-7-11M{x} 180q0-10 1-14M{x} 180q3-9 7-10','#a9b56a',1.8) for x in (24,58,190,220))
    return sc('#6d7f45',s,line('#f7dba8'))
def cor():
    c='#d8402f';d='#f07a5f'
    m=L('M0 34C-2 20 4 10 0-4C-3-14 2-22 0-34M0 20C-10 16-16 8-18-4M-14 6C-20 4-24 0-25-7M0 6C10 2 16-6 17-18M13-5C19-7 23-12 24-18M0-10C-6-14-10-20-10-28M8 0',c,5.5)+L('M0 33C-2 20 4 10 0-4C-3-14 2-22 0-33M-1 19C-10 15-15 7-17-3M1 5C10 1 15-7 16-17',d,1.6)
    return pat('#15506a',62,88,m,O(0,0,3,'none','#8fc7cf',1.5)+O(5,-7,1.8,'none','#8fc7cf',1.2))
def fen():
    p='#f08a8f';d='#d9606e'
    m=L('M-2 8V32M4 8V20L-2 24',d,2)+P('M-14 2C-14-8 0-11 12-5C18-2 20 2 22 7C10 12-14 14-14 2Z',p)+P('M0-3C8-4 16 0 21 6C12 8 0 6 0-3Z',d)+L('M-11 0C-22-6-6-18-12-27C-15-33-21-31-22-27',p,4.4)+P('M-24-29L-29-20L-22-23Z','#2e2a30')+O(-19.5,-29,1.1,'#2e2a30')
    return pat('#bfe0d8',66,80,m,L('M-7 0q3.500-4 7 0t7 0','#7fb8b4',1.7),False)
def fil():
    g_='#f0cf73';b=grid('#3a1022',28,28,O(14,14,1.7,'#a87a3a')+L('M0 0m-4 0h8M0 0m0-4v8M28 28m-4 0h8M28 28m0-4v8M28 0m-4 0h8M28 0m0-4v8M0 28m-4 0h8M0 28m0-4v8','#7d4a3a',1.2))
    ringc=lambda r,w,x='':f'<circle cx="120" cy="185" r="{r}" fill="none" stroke="{g_}" stroke-width="{w}" {x}/>'
    m=O(120,185,95,'#24081a')+ringc(95,2.5)+ringc(89,3.4,'stroke-dasharray="0.100 6.210" stroke-linecap="round"')+ringc(83,1.6)+ring(16,L('M120 103C106 106 108 124 120 122C130 120 126 108 119 112',g_,1.7)+O(120,131,2.4,g_))+ringc(49,1.6)+ringc(44,3,'stroke-dasharray="0.100 5.530" stroke-linecap="round"')+ring(12,L('M120 185C110 168 112 154 120 146C128 154 130 168 120 185',g_,1.4)+O(120,155,1.8,g_))+O(120,185,12,'#c8322f',g_,2.500)+O(116.500,181,3,'#f59a8c')
    return med(b,m)
def mir():
    s=L('M0 38C3 14-3-8 0-34','#8a5a34',2)+''.join(at(leaf('#4f8a5b','#1d3b30',21,6.5),0,y,1,a) for y,a in ((26,-58),(26,58),(10,-54),(10,54),(-6,-48),(-6,48),(-20,-36),(-20,36),(-30,0)))+''.join(O(x,y,4.4,'#3b2f6b')+O(x-1.3,y-1.4,1.2,'#9a8fd0') for x,y in ((-9,18),(10,15),(-8,1),(9,-1),(-5,-15),(6,-17)))
    return pat('#efe2c4',58,98,s,gem('#3b2f6b'))
D['sarde']=[('nuraghe','Nuraghe','Bronze Age towers',f),('corallo','Corallo','Red coral',cor),('fenicotteri','Fenicotteri','Flamingos of the lagoons',fen),('filigrana','Filigrana','Gold filigree buttons',fil),('mirto','Mirto','Myrtle berries',mir)]
