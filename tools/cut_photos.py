"""Cuts one card out of a phone photo: finds its four edges, squares it up, and evens out the light."""
import cv2,numpy as np,sys
from PIL import Image,ImageOps
U='/mnt/user-data/uploads/'
def load(f): return cv2.cvtColor(np.asarray(ImageOps.exif_transpose(Image.open(U+f)).convert('RGB')),cv2.COLOR_RGB2BGR)
def quad(im,aspect=.541):
    P=40; real=im.shape[:2]; im=cv2.copyMakeBorder(im,P,P,P,P,cv2.BORDER_CONSTANT,value=(20,30,40)) # so a card may touch the edge of the photo
    H,W=im.shape[:2]; k=1000/max(H,W); s=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    g=cv2.GaussianBlur(s.min(2),(5,5),0); h,w=g.shape; best=None; score=0
    for t in range(90,205,8): # the light differs from photo to photo, so try many cut-offs and keep the most card-like shape
        m=(g>t).astype('uint8'); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((9,9)))
        for c in cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]:
            x,y,aa,bb=cv2.boundingRect(c); A=cv2.contourArea(c)
            if x<=1 or y<=1 or x+aa>=w-1 or y+bb>=h-1 or A<.30*w*h: continue
            (_,_),(e,f),_=cv2.minAreaRect(c); v=A/(e*f)-4*max(0,abs(min(e,f)/max(e,f)-aspect)-.02)
            if v>score: score,best=v,c
    p=best[:,0].astype(np.float32); full=p; r=cv2.boxPoints(cv2.minAreaRect(best)); r=r[np.argsort(r.sum(1))]; tl,br=r[0],r[3]; tr,bl=(r[1],r[2]) if r[1][0]>r[2][0] else (r[2],r[1])
    c4=[tl,tr,br,bl]; L=[]
    e=(P+5)*k; p=p[(p[:,0]>e)&(p[:,1]>e)&(p[:,0]<w-e)&(p[:,1]<h-e)] # the edge of the photo is not the edge of the card
    for i in range(4): # a straight line through the middle of each side, away from the round corners
        a,b=c4[i],c4[(i+1)%4]; d=b-a; n=np.linalg.norm(d); d/=n; v=p-a; along=v@d/n; off=abs(v@np.array([-d[1],d[0]])); q=p[(along>.14)&(along<.86)&(off<n*.05+8)]
        vx,vy,x,y=cv2.fitLine(q,cv2.DIST_HUBER,0,.01,.01).ravel(); L.append((vx,vy,x,y))
    def hit(A,B): M=np.array([[A[0],-B[0]],[A[1],-B[1]]]); u=np.linalg.solve(M,np.array([B[2]-A[2],B[3]-A[3]])); return [A[2]+A[0]*u[0],A[3]+A[1]*u[0]]
    return np.array([hit(L[3],L[0]),hit(L[0],L[1]),hit(L[1],L[2]),hit(L[2],L[3])],np.float32)/k-P
def cut(im,W,H,flip=False,paper=(236,244,248),inset=5,nudge=None):
    q=quad(im)
    if nudge: q[nudge[0]]+=np.array(nudge[1],np.float32)
    S=2; a,b=W*S,H*S; i=-inset*S
    M=cv2.getPerspectiveTransform(q,np.array([[i,i],[a-i,i],[a-i,b-i],[i,b-i]],np.float32)); o=cv2.warpPerspective(im,M,(a,b),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    # light: bare paper is the brightest, least coloured part; fit a smooth surface through it
    s=cv2.resize(o,(a//8,b//8),interpolation=cv2.INTER_AREA); mx,mn=s.max(2),s.min(2); yy,xx=np.mgrid[:s.shape[0],:s.shape[1]]; X=xx/s.shape[1]*2-1; Y=yy/s.shape[0]*2-1
    ok=((mx-mn)<46)&(mn>np.percentile(mn,60)*.86); B=np.stack([np.ones_like(X),X,Y,X*Y,X*X,Y*Y,X*X*Y,X*Y*Y,Y**3],-1)
    for _ in range(3):
        L=np.stack([B@np.linalg.lstsq(B[ok],s[...,c][ok],rcond=None)[0] for c in range(3)],-1); ok=(abs(s-L).max(2)<14)
    L=cv2.resize(L.astype(np.float32),(a,b),interpolation=cv2.INTER_CUBIC); o=o/L*np.array(paper,np.float32)
    # paper that is nearly paper-coloured becomes exactly that, so all cards match; ink and pale tints stay
    mx,mn=o.max(2),o.min(2); t=(np.clip((mn-196)/22,0,1)*np.clip((30-(mx-mn))/10,0,1))[...,None]; o=o*(1-t)+np.array(paper,np.float32)*t
    # the wood showing at the round corners becomes paper
    r=int(.115*a); m=np.zeros((b,a),np.uint8); cv2.rectangle(m,(r,0),(a-r,b),255,-1); cv2.rectangle(m,(0,r),(a,b-r),255,-1); [cv2.circle(m,c,r,255,-1) for c in((r,r),(a-r,r),(r,b-r),(a-r,b-r))]
    m=cv2.GaussianBlur(cv2.erode(m,np.ones((9,9))),(5,5),0)[...,None]/255.; o=o*m+np.array(paper,np.float32)*(1-m)
    o=np.clip(o,0,255).astype(np.uint8)
    if flip: o=cv2.rotate(o,cv2.ROTATE_180)
    return cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA)
