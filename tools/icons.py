import math,glob,base64,subprocess,sys
sys.path.insert(0,'/tmp/bk')
R='/home/claude/cirulla/'
S,C=math.sin,math.cos
def poly(cx,cy,n,a,b,rot=0): return ' '.join(f'{cx+(a if i%2==0 else b)*S(rot+math.pi*i/n):.1f},{cy-(a if i%2==0 else b)*C(rot+math.pi*i/n):.1f}' for i in range(2*n))
DEF='''<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#ecc25c"/><stop offset="1" stop-color="#b5761f"/></linearGradient>
<radialGradient id="gr" cx=".4" cy=".32" r=".8"><stop offset="0" stop-color="#fff0b8"/><stop offset=".55" stop-color="#ebbd52"/><stop offset="1" stop-color="#b87a22"/></radialGradient>
<radialGradient id="green"><stop offset="0" stop-color="#2c8065"/><stop offset="1" stop-color="#0f3b30"/></radialGradient><radialGradient id="wine"><stop offset="0" stop-color="#b3322f"/><stop offset="1" stop-color="#5d1119"/></radialGradient>
<radialGradient id="navy" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="#2f6796"/><stop offset="1" stop-color="#0d2340"/></radialGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="9" stdDeviation="10" flood-opacity=".45"/></filter></defs>'''
def svg(b,bg): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{DEF}<rect width="512" height="512" fill="{bg}"/>{b}</svg>'
def tower(night='#14304f'):
    c,k,r='#f8edcf','#d2bd8c','#b8352c'
    return f'''<path d="M256 58v26" stroke="{c}" stroke-width="7" stroke-linecap="round"/><path d="M226 112q30-44 60 0z" fill="{r}"/><rect x="229" y="110" width="54" height="48" fill="#ffe58e" stroke="{c}" stroke-width="6"/><path d="M256 110v48" stroke="{night}" stroke-width="4"/><rect x="204" y="156" width="104" height="17" rx="3" fill="{c}"/><path d="M218 173h76l8 90h-92z" fill="{c}"/><path d="M218 173h20l-5 90h-23z" fill="{k}"/><rect x="248" y="194" width="18" height="34" rx="9" fill="{night}"/><rect x="184" y="260" width="144" height="19" rx="3" fill="{c}"/><path d="M198 279h116l12 160H186z" fill="{c}"/><path d="M198 279h26l-7 160h-31z" fill="{k}"/><path d="M226 304h64v46q-3 24-32 36q-29-12-32-36z" fill="#fff" stroke="{r}" stroke-width="4"/><path d="M250 305h16v78l-8 4l-8-4zM227 328h62v16h-62z" fill="{r}"/>'''
def sea(y=404):
    o=''
    for i,(d,col) in enumerate(((0,'#235a86'),(34,'#3b86ad'),(70,'#1d4c74'))): o+=f'<path d="M{-40-(i%2)*32} {y+d}'+'q16 -20 32 0t32 0'*10+f'V560H-80z" fill="{col}" stroke="#f3e6c4" stroke-width="5"/>'
    return o
def rays(cx,cy,n,col,op,w=4.5,off=0): return ''.join(f'<path d="M{cx} {cy}L{cx+720*S(math.radians(a-w)):.0f} {cy-720*C(math.radians(a-w)):.0f}L{cx+720*S(math.radians(a+w)):.0f} {cy-720*C(math.radians(a+w)):.0f}Z" fill="{col}" opacity="{op}"/>' for a in [off+i*360/n for i in range(n)])
def coin(cx,cy,r,face=True):
    k='#6b3a10'; o=f'<g transform="translate({cx} {cy}) scale({r/200})"><circle r="200" fill="{k}"/><circle r="191" fill="url(#gr)"/><circle r="168" fill="none" stroke="{k}" stroke-width="6"/>'
    o+=''.join(f'<circle cx="{179.5*S(i*math.pi/18):.1f}" cy="{179.5*C(i*math.pi/18):.1f}" r="5.500" fill="{k}"/>' for i in range(36))
    if not face: return o+f'<polygon points="{poly(0,0,8,150,66)}" fill="#b3322b" stroke="{k}" stroke-width="7" stroke-linejoin="round"/><circle r="52" fill="url(#gr)" stroke="{k}" stroke-width="7"/></g>'
    for i in range(16):
        L=154 if i%2==0 else 140; d=f'M-17 -88Q-20 -118 0 -{L}Q20 -118 17 -88Z' if i%2==0 else f'M-13 -88C-26 -108 10 -116 -3 -{L}C24 -122 6 -106 13 -88Z'
        o+=f'<path transform="rotate({i*22.5})" d="{d}" fill="{"#c23a2c" if i%2==0 else "#f7d778"}" stroke="{k}" stroke-width="5" stroke-linejoin="round"/>'
    o+=f'''<circle r="92" fill="#ffe9a6" stroke="{k}" stroke-width="7"/><g fill="none" stroke="{k}" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"><path d="M-58 -30q20 -20 42 -5M58 -30q-20 -20 -42 -5M-2 -30q-6 28 -13 40q12 11 28 1"/><path d="M-30 37q30 27 60 0"/></g>
<path d="M-54 -12q17 -17 35 0q-17 13 -35 0zM54 -12q-17 -17 -35 0q17 13 35 0z" fill="#fff" stroke="{k}" stroke-width="5"/><circle cx="-36" cy="-13" r="6.500" fill="{k}"/><circle cx="36" cy="-13" r="6.500" fill="{k}"/><path d="M-20 38q9 -8 20 -2q11 -6 20 2q-20 21 -40 0z" fill="#c23a2c"/><circle cx="-54" cy="18" r="13" fill="#ec9358" opacity=".75"/><circle cx="54" cy="18" r="13" fill="#ec9358" opacity=".75"/></g>'''
    return o
def card(w,h,inner,rot,x,y): return f'<g transform="translate({x} {y}) rotate({rot})" filter="url(#sh)"><rect x="{-w/2}" y="{-h/2}" width="{w}" height="{h}" rx="20" fill="#fffaf0" stroke="#d9cda9" stroke-width="2"/>{inner}</g>'
def dia(x,y,s): return f'<path transform="translate({x} {y}) scale({s})" d="M0 -30Q9 -9 25 0Q9 9 0 30Q-9 9 -25 0Q-9 -9 0 -30Z" fill="#d3221f"/>'
star=lambda x,y,s:f'<polygon points="{poly(x,y,4,s,s*.3)}" fill="#f8edcf"/>'
T=lambda t,y,s,x=256,f='CD',w=900:f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{s}" text-anchor="middle" fill="url(#g)" stroke="#4a1a08" stroke-width="12" paint-order="stroke" stroke-linejoin="round">{t}</text>'
I=[]
I.append(('Lanterna',svg(rays(256,132,16,'#ffd978',.24)+'<circle cx="256" cy="134" r="70" fill="#ffe58e" opacity=".35"/>'+tower()+sea()+star(82,86,17)+star(436,96,17)+star(62,260,12)+star(454,270,12),'url(#navy)')))
I.append(('Sun coin',svg(rays(256,256,20,'#f0b84a',.13,4.5)+'<g filter="url(#sh)">'+coin(256,256,214)+'</g>','url(#wine)')))
sette=''.join(dia(x,y,1.12) for x,y in ((-56,-118),(56,-118),(0,-62),(-56,-2),(56,-2),(-56,116),(56,116)))
I.append(('Settebello',svg(rays(256,256,20,'#fff',.05)+card(236,350,'',-24,176,268)+card(236,350,'',-9,222,258)+card(236,350,sette,9,292,258),'url(#green)')))
I.append(('Gold C',svg(rays(256,256,20,'#f0b84a',.10)+'<g filter="url(#sh)">'+T('C',398,440,238)+'</g>'+'<g filter="url(#sh)">'+coin(290,250,82)+'</g>','url(#wine)')))
rib='<g filter="url(#sh)"><path d="M20 356l62-14v84l-62 10l24-42zM492 356l-62-14v84l62 10l-24-42z" fill="#b5761f"/><path d="M62 334q194-34 388 0v78q-194-34-388 0z" fill="url(#g)" stroke="#6b3a10" stroke-width="5"/><path id="rp" d="M62 400q194-34 388 0" fill="none"/><text font-family="Molle" font-size="66" fill="#6a1716" text-anchor="middle"><textPath href="#rp" startOffset="50%">Cirulla</textPath></text></g>'
I.append(('Quindici',svg(rays(256,220,20,'#fff',.06)+'<g filter="url(#sh)">'+T('15',300,300)+'</g>'+rib,'url(#green)')))
mini=f'<clipPath id="cc"><rect x="-117" y="-177" width="234" height="354" rx="10"/></clipPath><g clip-path="url(#cc)"><rect x="-117" y="-177" width="234" height="354" fill="#14304f"/><g transform="translate(-256 -256) translate(56 25) scale(.78)">{rays(256,132,16,"#ffd978",.24)}{tower()}{sea(404)}</g></g>'
I.append(('Lanterna card',svg(rays(256,256,20,'#f0b84a',.10)+card(258,378,'',-20,186,268)+card(258,378,mini,7,284,254),'url(#wine)')))
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
def fonts():
    a=glob.glob(R+'node_modules/@fontsource/cinzel-decorative/files/*latin-900-normal.woff2')[0]; m=glob.glob(R+'node_modules/@fontsource/molle/files/*latin-400-italic.woff2')[0]
    return f"@font-face{{font-family:CD;font-weight:900;src:url(data:font/woff2;base64,{b64(a)})}}@font-face{{font-family:Molle;src:url(data:font/woff2;base64,{b64(m)})}}"
def shot(html,out,w,h): open('/tmp/ico/p.html','w').write(html); subprocess.run(['/usr/bin/google-chrome','--headless','--no-sandbox','--hide-scrollbars',f'--window-size={w},{h}','--virtual-time-budget=2000','--screenshot='+out,'file:///tmp/ico/p.html'],capture_output=True)
if __name__=='__main__':
    iso=lambda s:f'<img src="data:image/svg+xml;base64,{base64.b64encode(s.replace("<defs>","<style>"+fonts()+"</style><defs>",1).encode()).decode()}">'
    cur=f'<img src="data:image/png;base64,{b64(R+"public/icons/icon-512.png")}">'
    h='<meta charset=utf8><style>body{margin:0;width:1080px;background:linear-gradient(160deg,#6d8fae,#c99f8f);font:600 24px Inter,system-ui,sans-serif;color:#fff}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:26px 0;padding:30px;text-align:center}.g img{width:290px;border-radius:65px;display:block;margin:0 auto 10px;box-shadow:0 6px 20px #0005}.s{display:flex;justify-content:space-around;padding:22px 20px;background:#0003;font-size:15px;text-align:center;font-weight:500}.s img{width:90px;border-radius:20px;display:block;margin-bottom:6px}</style><div class=g>'
    h+=''.join(f'<div>{iso(s)}{i+1}. {n}</div>' for i,(n,s) in enumerate(I))+'</div><div class=s>'+''.join(f'<div>{x}{n}</div>' for x,n in [(cur,'Now')]+[(iso(s),str(i+1)) for i,(_,s) in enumerate(I)])+'</div>'
    shot(h,'/home/claude/icon-options.png',1080,900)
