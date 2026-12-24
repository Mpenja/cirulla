import numpy as np, os
from PIL import Image
rng=np.random.default_rng(7); D='/home/claude/cirulla/public/tables/'; os.makedirs(D,exist_ok=True)
def noise(h,w,sy,sx=None):
    "seamless smooth noise; sy, sx are feature sizes in pixels"
    sx=sx or sy; f=np.fft.fft2(rng.standard_normal((h,w))); y=np.fft.fftfreq(h)[:,None]*sy; x=np.fft.fftfreq(w)[None]*sx
    n=np.fft.ifft2(f*np.exp(-(x*x+y*y)*8)).real; return (n-n.mean())/n.std()
def fbm(h,w,s,o=4,rx=1): return sum(noise(h,w,s/2**i,s*rx/2**i)*.55**i for i in range(o))
def warp(a,dy,dx): h,w=a.shape[:2]; Y,X=np.mgrid[:h,:w]; return a[(Y+dy).astype(int)%h,(X+dx).astype(int)%w]
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a)*(1-t)+np.array(b)*t
def shade(c,l): return c*(1+l[...,None])
def save(n,a): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(D+n+'.webp',quality=82,method=6); print(n,a.shape,os.path.getsize(D+n+'.webp')//1024,'KB')
N=512; Y,X=np.mgrid[:N,:N]
felt=lambda c:shade(np.ones((N,N,3))*c,.05*noise(N,N,1.6)+.035*noise(N,N,7,2)+.035*noise(N,N,2,7)+.03*noise(N,N,60))
save('verde',felt(np.array([30,92,74.])))
# slate: fine layered bedding with a few pale scratches
v=.07*fbm(N,N,60,5,3)+.03*noise(N,N,1.5)+.03*noise(N,N,2,60); r=np.exp(-(warp(noise(N,N,26,120),noise(N,N,60)*14,0)**2)/.0012)
save('ardesia',mix(shade(np.ones((N,N,3))*[62,71,79.],v),[118,128,134],r*.28))
# velvet damask, tone on tone
import cairosvg,io,sys; sys.path.insert(0,'/tmp/bk'); import backs
m='<path d="M64 8C108 44 116 84 64 138C12 84 20 44 64 8Z"/><path d="M64 36C86 58 88 82 64 108C40 82 42 58 64 36Z" fill="#000"/><path d="M64 48V100M52 62L64 74L76 62M50 78L64 90L78 78" stroke="#fff" stroke-width="4" fill="none"/>'
u=''.join(f'<g transform="translate({x} {y})">{m}</g>' for x,y in ((0,0),(128,0),(64,102),(-64,102),(192-0,102),(64,-102),(-64,-102),(192,-102)))
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 204" width="512" height="408"><rect width="256" height="204"/><g fill="#fff">{u}</g></svg>'
k=np.asarray(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode()))).convert('L')).astype(float)/255; h,w=k.shape
save('vino',shade(mix([88,25,36],[116,38,49],k*.8),.05*noise(h,w,1.6)+.04*noise(h,w,40)))
# oak planks
P=128; c=np.zeros((N,N,3)); 
for i in range(4):
    g=fbm(N,P*2,150,4,.05)[:,:P]; ed=np.minimum(np.arange(P),P-1-np.arange(P)); ln=np.sin((np.arange(P)[None]/8+noise(N,P,200,50)*1.8)*2*np.pi)
    b=np.array([[118,76,46],[106,66,40],[126,83,51],[111,71,43]][i],float); q=shade(np.ones((N,P,3))*b,.075*g+.045*ln+.02*noise(N,P,1.2))
    q*=np.clip(ed/3.,.28,1)[None,:,None]; j=[90,330,210,460][i]; q[j:j+3]*=.35; q[j+3:j+5]*=1.12; c[:,i*P:(i+1)*P]=q
save('osteria',c)
# gingham cloth
a=((X//64)%2)*1.; b=((Y//64)%2)*1.; t=(a+b)/2; th=.06*np.sin(X*np.pi/2)*np.sin(Y*np.pi/2)+.05*noise(N,N,1.4)
save('quadretti',shade(mix([196,128,110],[136,24,30],t),th))
# Polcevera green marble
f=fbm(N,N,110,5); wy,wx=noise(N,N,90)*38,noise(N,N,90)*38; r1=np.exp(-(warp(noise(N,N,70),wy,wx)**2)/.006); r2=np.exp(-(warp(noise(N,N,30),wx,wy)**2)/.004)
save('marmo',mix(mix(shade(np.ones((N,N,3))*[27,62,54.],.16*f),[128,164,146],r2*.22),[196,214,198],r1*.42*np.clip(.6+.5*noise(N,N,80),0,1)))
# sea seen from above
n1=np.exp(-np.abs(warp(noise(N,N,52),noise(N,N,44)*16,noise(N,N,44)*16))*5); n2=np.exp(-np.abs(warp(noise(N,N,30),noise(N,N,30)*10,noise(N,N,30)*10))*6)
save('mare',mix(mix(shade(np.ones((N,N,3))*[17,74,104.],.10*noise(N,N,120)),[62,146,164],n1*.42),[120,190,196],n1*n2*.42))
# hexagonal terracotta
A=128/np.sqrt(3)*1.; w,h=256,int(round(A*3)); w*=2; h*=2; Y2,X2=np.mgrid[:h,:w]; best=np.full((h,w),1e9); sec=np.full((h,w),1e9); idx=np.zeros((h,w),int)
cs=[(i*128+(64 if j%2 else 0),j*A*1.5,((i%4)+(j%4)*4)) for j in range(-1,6) for i in range(-1,6)]
for x,y,q in cs:
    d=np.hypot(X2-x,(Y2-y)*(4*A*1.5/h)); s=d<best; sec=np.where(s,best,np.minimum(sec,d)); idx=np.where(s,q,idx); best=np.where(s,d,best)
tone=rng.normal(0,.09,16); ed=np.clip((sec-best)/7,0,1); base=shade(np.ones((h,w,3))*[158,84,58.],tone[idx]+.05*fbm(h,w,50)+.03*noise(h,w,1.5))
save('cotto',mix([104,66,52],base,ed)*.82)
