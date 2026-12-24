import math
W,H=240,370
def poly(cx,cy,n,R,r,rot=0): return ' '.join(f'{cx+(R if i%2==0 else r)*math.sin(rot+math.pi*i/n):.2f},{cy-(R if i%2==0 else r)*math.cos(rot+math.pi*i/n):.2f}' for i in range(2*n))
def frame(body,bg,defs='',k='a',line='#fff',m=11):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="c{k}"><rect x="{m}" y="{m}" width="{W-2*m}" height="{H-2*m}" rx="7"/></clipPath>{defs}</defs><rect width="{W}" height="{H}" fill="#fbf7ec"/><g clip-path="url(#c{k})"><rect width="{W}" height="{H}" fill="{bg}"/>{body}</g><rect x="{m}" y="{m}" width="{W-2*m}" height="{H-2*m}" rx="7" fill="none" stroke="{line}" stroke-width="1.6"/></svg>'
half=lambda s:f'{s}<g transform="rotate(180 120 185)">{s}</g>'
def laggioni():
    t=54; b='#1d4f91';o='#dca032';g='#2f7f5c';c='#f7f0dc'
    p=f'<pattern id="lp" width="{t}" height="{t}" patternUnits="userSpaceOnUse" x="{120-t/2}" y="{185-t/2}"><rect width="{t}" height="{t}" fill="{c}"/>'
    for x in (0,t):
        for y in (0,t): p+=f'<polygon points="{poly(x,y,4,17,7)}" fill="{g}"/><circle cx="{x}" cy="{y}" r="4" fill="{o}"/>'
    p+=f'<polygon points="{poly(27,27,8,25.500,17)}" fill="{b}"/><polygon points="{poly(27,27,8,18.500,12.500)}" fill="{c}"/><polygon points="{poly(27,27,8,15,8,math.pi/8)}" fill="{o}"/><circle cx="27" cy="27" r="5.500" fill="{b}"/><circle cx="27" cy="27" r="2.300" fill="{c}"/>'
    for a in range(4): p+=f'<g transform="rotate({a*90} 27 27)"><path d="M27 0L30.500 4L27 8L23.500 4Z" fill="{b}"/></g>'
    p+=f'<path d="M0 0H{t}V{t}H0Z" fill="none" stroke="{b}" stroke-opacity=".25" stroke-width=".8"/></pattern>'
    return frame(f'<rect width="{W}" height="{H}" fill="url(#lp)"/>','#f7f0dc',p,'l','#1d4f91')
def risseu():
    ink='#23292d';c='#ece4d0';s=''
    d=f'<pattern id="rs" width="26" height="26" patternUnits="userSpaceOnUse" x="107" y="172"><rect width="26" height="26" fill="{ink}"/>'
    for x,y in ((0,26),(26,26),(13,13),(0,0),(26,0),(13,39)): d+=f'<circle cx="{x}" cy="{y}" r="13" fill="{ink}" stroke="{c}" stroke-width="2.200"/><circle cx="{x}" cy="{y}" r="7" fill="none" stroke="{c}" stroke-width="1.500" stroke-dasharray="1.600 2.400"/>'
    d+='</pattern>'
    s+=f'<rect width="{W}" height="{H}" fill="url(#rs)"/>'
    s+=f'<circle cx="120" cy="185" r="96" fill="{c}"/><circle cx="120" cy="185" r="92" fill="{ink}"/>'
    for i in range(24):
        s+=f'<g transform="rotate({i*15} 120 185)"><path d="M108 104c3-8 14-9 18-3c3 5-1 10-5 9c-4-1-4-5-1-6" fill="none" stroke="{c}" stroke-width="2.400" stroke-linecap="round"/></g>'
    s+=f'<circle cx="120" cy="185" r="72" fill="{c}"/><circle cx="120" cy="185" r="68.500" fill="{ink}"/>'
    for off,R,w in ((math.pi/8,52,8),(0,66,12)):
        for i in range(8 if off else 8):
            a=off+i*math.pi/4 if off else i*math.pi/4
            if not off and i%2: R2=56
            else: R2=R
            tip=(120+R2*math.sin(a),185-R2*math.cos(a)); l=(120+w*1.5*math.sin(a-math.pi/8),185-w*1.5*math.cos(a-math.pi/8)); r=(120+w*1.5*math.sin(a+math.pi/8),185-w*1.5*math.cos(a+math.pi/8))
            red='#b0392f' if not off and i%2==0 else '#8d8a80'
            s+=f'<path d="M120 185L{l[0]:.1f} {l[1]:.1f}L{tip[0]:.1f} {tip[1]:.1f}Z" fill="{c}"/><path d="M120 185L{r[0]:.1f} {r[1]:.1f}L{tip[0]:.1f} {tip[1]:.1f}Z" fill="{red}"/>'
    s+=f'<circle cx="120" cy="185" r="7" fill="{ink}" stroke="{c}" stroke-width="2"/>'
    return frame(s,ink,d,'r','#23292d')
def velluto():
    a='#6f1524';b='#8f2233';g='#d9ac55'
    m=f'<path d="M30 4C52 22 56 40 30 66C4 40 8 22 30 4Z" fill="{b}" stroke="{g}" stroke-width="1.500"/><path d="M30 17C41 28 42 38 30 51C18 38 19 28 30 17Z" fill="{a}" stroke="{g}" stroke-width="1"/><path d="M30 24v20M25 31l5 5l5-5M24.500 38l5.500 5l5.500-5" fill="none" stroke="{g}" stroke-width="1.300" stroke-linecap="round"/><path d="M30 17c-3-3-3-6 0-9c3 3 3 6 0 9z" fill="{g}"/><path d="M12 33c-5 3-8 1-9-3M48 33c5 3 8 1 9-3M17 53c-4 0-7 2-8 6M43 53c4 0 7 2 8 6" fill="none" stroke="{g}" stroke-width="1.300" stroke-linecap="round"/>'
    p=f'<pattern id="ve" width="60" height="100" patternUnits="userSpaceOnUse" x="90" y="150">{m}<g transform="translate(30 50)">{m}</g><g transform="translate(-30 50)">{m}</g><g transform="translate(30 -50)">{m}</g><g transform="translate(-30 -50)">{m}</g></pattern>'
    return frame(f'<rect width="{W}" height="{H}" fill="url(#ve)"/>',a,p,'v','#6f1524')
def lanterna():
    n='#14304f';c='#f3e6c4';g='#e0ac48';r='#b0392f'
    rays=''.join(f'<path d="M120 52L{120+330*math.sin(math.radians(a-3.2)):.0f} {52-330*math.cos(math.radians(a-3.2)):.0f}L{120+330*math.sin(math.radians(a+3.2)):.0f} {52-330*math.cos(math.radians(a+3.2)):.0f}Z" fill="{g}" opacity=".2"/>' for a in range(-105,106,15))
    t=f'<g>{rays}<circle cx="120" cy="52" r="20" fill="{g}" opacity=".3"/><path d="M120 28v8" stroke="{c}" stroke-width="2"/><path d="M111 44q9-14 18 0z" fill="{r}"/><rect x="112" y="44" width="16" height="15" fill="#ffe9a8" stroke="{c}" stroke-width="1.500"/><path d="M120 44v15" stroke="{n}" stroke-width="1"/><path d="M105 59h30v5h-30z" fill="{c}"/><path d="M109 64h22l2 34h-26z" fill="{c}"/><path d="M114 98v-34h-5l-2 34z" fill="#cdbb90"/><rect x="118" y="74" width="5" height="9" rx="2.500" fill="{n}"/><path d="M98 98h44v6H98z" fill="{c}"/><path d="M102 104h36l3 46H99z" fill="{c}"/><path d="M109 104h-7l-3 46h9z" fill="#cdbb90"/><path d="M112 113h17v15q-1 6-8.500 9q-7.500-3-8.500-9z" fill="#fff"/><path d="M118.600 113h3.800v23.500l-1.900.8l-1.900-.8zM112 119.500h17v3.800h-17z" fill="{r}"/></g>'
    wv=''
    for i,(y,col) in enumerate(((150,'#2d628c'),(160,'#3f7fa8'),(170,'#2d628c'))):
        wv+=f'<path d="M{-20-(i%2)*12} {y}'+''.join('q6 -8 12 0t12 0' for _ in range(13))+f'V200H-32z" fill="{col}" stroke="{c}" stroke-width="1.300"/>'
    st=''.join(f'<polygon points="{poly(x,y,4,5,1.6)}" fill="{c}"/>' for x,y in ((38,46),(202,46),(62,88),(178,88),(34,122),(206,122)))
    top=f'<g clip-path="url(#top)">{t}{st}{wv}</g>'
    return frame(half(top)+f'<path d="M0 185H240" stroke="{c}" stroke-width="1.600"/>',n,'<clipPath id="top"><rect width="240" height="185"/></clipPath>','n','#14304f')
def croce():
    r='#a9302a';c='#f8efdb';d=f'<pattern id="croxp" width="30" height="30" patternUnits="userSpaceOnUse" x="105" y="170"><path d="M15 0L30 15L15 30L0 15Z" fill="none" stroke="{c}" stroke-width="1.300"/><path d="M13.200 8.500h3.600v4.700h4.700v3.600h-4.700v4.700h-3.600v-4.700H8.500v-3.600h4.700z" fill="{c}"/><circle r="2.200" fill="{c}"/><circle cx="30" r="2.200" fill="{c}"/><circle cy="30" r="2.200" fill="{c}"/><circle cx="30" cy="30" r="2.200" fill="{c}"/></pattern>'
    s=f'<rect width="{W}" height="{H}" fill="url(#croxp)"/><g><path d="M120 108Q176 140 176 185Q176 230 120 262Q64 230 64 185Q64 140 120 108Z" fill="{c}"/><path d="M120 116Q169 145 169 185Q169 225 120 254Q71 225 71 185Q71 145 120 116Z" fill="{r}"/><circle cx="120" cy="185" r="42" fill="{c}"/><path d="M112 145.500a40 40 0 0 1 16 0V177h31.500a40 40 0 0 1 0 16H128v31.500a40 40 0 0 1-16 0V193H80.500a40 40 0 0 1 0-16H112z" fill="{r}"/><circle cx="120" cy="185" r="38" fill="none" stroke="{c}" stroke-width="1.200" opacity=".7"/></g>'
    s+=half(f'<path d="M120 120c-6 5-6 10 0 15c6-5 6-10 0-15M108 131c4 6 8 7 12 4M132 131c-4 6-8 7-12 4" fill="none" stroke="{c}" stroke-width="1.600" stroke-linecap="round"/>')
    return frame(s,r,d,'c','#a9302a')
def basilico():
    k='#1e4a35';l='#5f9a56';l2='#7db36b';c='#f3ecd2'
    leaf=lambda f:f'<path d="M0 0C-11-8-11-22 0-31C11-22 11-8 0 0Z" fill="{f}"/><path d="M0 0V-26M0-8L-6-13M0-8L6-13M0-15L-5-20M0-15L5-20" stroke="{k}" stroke-width="1" fill="none"/>'
    sp=f'<g transform="translate(30 32)">'+''.join(f'<g transform="rotate({a}) scale({s})">{leaf(f)}</g>' for a,s,f in ((0,.82,l2),(180,.82,l2),(90,.82,l),(270,.82,l)))+f'<circle r="3.200" fill="{c}"/></g>'
    p=f'<pattern id="ba" width="60" height="64" patternUnits="userSpaceOnUse" x="90" y="153">{sp}'+''.join(f'<polygon points="{poly(x,y,4,7,2.4)}" fill="{c}"/>' for x in (0,60) for y in (0,64))+'</pattern>'
    return frame(f'<rect width="{W}" height="{H}" fill="url(#ba)"/>',k,p,'b','#1e4a35')
B=[('Laggioni',laggioni()),('Risseu',risseu()),('Velluto',velluto()),('Lanterna',lanterna()),('Croce',croce()),('Basilico',basilico())]
if __name__=='__main__':
    h='<style>body{margin:0;background:radial-gradient(#1c5646,#113a30);display:grid;grid-template-columns:repeat(6,250px);gap:22px;padding:24px;width:1610px;box-sizing:border-box;color:#fff;font:600 20px system-ui}.c{text-align:center}.big svg{width:240px;height:370px;border-radius:12px;box-shadow:0 4px 14px #0008;display:block}.s{display:flex;justify-content:center;margin-top:16px}.s svg{width:64px;height:98px;border-radius:5px;box-shadow:0 1px 4px #0009;margin-left:-22px}</style>'
    for i,(n,s) in enumerate(B): h+=f'<div class="c"><div style="margin-bottom:10px">{i+1}. {n}</div><div class="big">{s}</div><div class="s">{s*3}</div></div>'
    open('b.html','w').write(h)
