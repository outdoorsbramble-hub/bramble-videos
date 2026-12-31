"""BUBBLE layout (ep09). Same words at the top as comp3.py (Anton, building word by word), but: a bubble-gum bubble swells over the whole screen and pops onto the next step,
and the tracker is a bubble in the lower left that grows with the amount and turns red. No whip blur, no strip along the bottom.
python comp4.py EPDIR [t ...]    episode.json as in comp3.py, plus / instead:
  "bub":[t,...] a bubble bursts at each t (it swells for the 0.34 s before),  "pop":[t,...] burst only (when the picture itself already filled the screen)
  "count":[[t,n,radius,heat 0-1],...] what the tracker says and how big it is from t on, "unit":"PIECES", "track_on":[a,b], "track_off":[[a,b],...], "track_xy":[x,y]"""
import cv2,numpy as np,json,subprocess,sys,os,re
from PIL import Image,ImageDraw,ImageFont
EP=os.path.abspath(sys.argv[1]); ENG=os.path.dirname(os.path.abspath(__file__)); W,H=1080,1920; J=json.load(open(EP+'/episode.json')); dur=json.load(open(EP+'/audio/dur.json')); VO=J['VO']
F=lambda s:ImageFont.truetype(ENG+'/fonts/Anton-Regular.ttf',int(s)); COL={'w':(255,255,255),'g':(255,221,64),'r':(255,74,56),'p':(255,150,205)}; DK=(46,8,58)
def times(k,n):
    "n reveal moments spread over voice line k, by its real words and pauses"
    D=dur[k]['dur']; ws=dur[k]['text'].split(); L=[len(w)+1.8+(4 if re.search(r'[.,?!]$',w) else 0) for w in ws]; c=np.cumsum([0]+L)/sum(L)*D; an=[(0,0)]
    for i in [i+1 for i,w in enumerate(ws[:-1]) if re.search(r'[.,?!]$',w)]:
        g=[(a,b) for a,b in dur[k]['sil'] if b<D-.05 and a>.05]
        if g:
            a,b=min(g,key=lambda q:abs((q[0]+q[1])/2-c[i]))
            if abs((a+b)/2-c[i])<.6 and b>an[-1][1]+.1: an.append((c[i],b))
    an.append((D,D)); xs,ys=zip(*an); T=[float(np.interp(x,xs,ys)) for x in c]; return [VO[k]+float(np.interp(i/n*len(ws),range(len(ws)+1),T)) for i in range(n)]
def rows(R,y0):
    out=[]; y=y0; wi=0
    for tx,c,s in R:
        f=F(s); sp=s*.24; ws=tx.split(); w=sum(f.getlength(q) for q in ws)+sp*(len(ws)-1)
        while w>970: s-=4; f=F(s); sp=s*.24; w=sum(f.getlength(q) for q in ws)+sp*(len(ws)-1)
        x=(W-w)/2
        for q in ws:
            l=f.getlength(q); P=36; im=Image.new('RGBA',(int(l+2*P),int(s*1.32+2*P)),(0,0,0,0)); sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).text((P,P+7),q,font=f,fill=255,stroke_width=11,stroke_fill=255); b=cv2.GaussianBlur(np.array(sh),(0,0),7).astype(np.float32)/255
            d=ImageDraw.Draw(im); d.text((P,P),q,font=f,fill=COL[c]+(255,),stroke_width=9,stroke_fill=DK+(255,)); d.text((P,P),q,font=f,fill=COL[c]+(255,)); a=np.array(im).astype(np.float32); al=a[...,3:]/255; g=(b*.8)[...,None]; A=al+g*(1-al); rgb=(a[...,:3]*al+np.array(DK)*g*(1-al))/np.maximum(A,1e-4); out.append((np.dstack([rgb,A*255]).astype(np.uint8),int(x-P),int(y-P),wi)); x+=l+sp; wi+=1
        y+=s*1.24
    return out,wi
def over(fr,im,y,x=0,s=1.,al=1.):
    if s!=1.: im=cv2.warpAffine(im,cv2.getRotationMatrix2D((im.shape[1]/2,im.shape[0]/2),0,s),(im.shape[1],im.shape[0]))
    h,w=im.shape[:2]; y0,x0=max(0,y),max(0,x); y1,x1=min(H,y+h),min(W,x+w)
    if y1<=y0 or x1<=x0: return
    im=im[y0-y:y1-y,x0-x:x1-x]; a=im[...,3:]/255.*al; r=fr[y0:y1,x0:x1]; r[:]=(r*(1-a)+im[...,2::-1]*a).astype(np.uint8)
TY=J.get('text_y',165); BL=[]
for k,t1,R in J['lines']: o,n=rows(R,TY); BL.append((times(k,n),t1,o))
TI,_=rows(J['title'],TY); q_o,q_n=rows(J['question'][1],TY); QT=times(J['question'][2],q_n)
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def back(x): x=max(0,min(1,x)); c=2.2; return 1+(c+1)*(x-1)**3+c*(x-1)**2
def sphere(n,base,alpha=1.):
    "shaded bubble, n px across, RGBA float"
    y,x=(np.mgrid[0:n,0:n]-(n-1)/2)/(n/2); r=np.hypot(x,y); z=np.sqrt(np.clip(1-r*r,0,1)); b=np.array(base,np.float32); lam=np.clip(.62+.30*(-x*.45-y*.65+z*.6),0,1.15)[...,None]; c=b*lam; f=(np.clip(r,0,1)**5)[...,None]; c=c*(1-.55*f)+np.array([255,205,232])*.55*f
    for cx,cy,sx,sy,k in((-.42,-.46,.17,.10,1.),(-.22,-.62,.06,.04,.8),(.45,.50,.22,.12,.22)): u=(x-cx)*.8+(y-cy)*.6; v=-(x-cx)*.6+(y-cy)*.8; h=np.exp(-((u/sy)**2+(v/sx)**2)*1.2)[...,None]*k; c=c*(1-h)+255*h
    a=np.clip((1-r)*n/2,0,1)*(alpha+(1-alpha)*np.clip(r,0,1)**4); return np.dstack([np.clip(c,0,255),a*255]).astype(np.uint8)
BIG=sphere(1000,(255,104,176)); yy,xx=np.mgrid[0:H,0:W].astype(np.float32); RD=np.hypot((xx-W/2)/(W*.62),(yy-H*.52)/(H*.60)); VG=(1-.34*np.clip(RD-.66,0,1)**1.4)[...,None]; LAST=round(J['END']*12)-1
CX,CY=W/2,H*.54; DS=np.hypot(xx-CX,yy-CY); AN=np.arctan2(yy-CY,xx-CX); RAG=sum(a*np.sin(AN*k+p) for a,k,p in((.20,5,.3),(.14,9,1.7),(.10,17,.8),(.07,31,2.2)))
PK=np.empty((H,W,3),np.float32); PK[:]=(176,104,255); PK*=(1.02-.32*np.clip(DS/1150,0,1))[...,None]
def swell(fr,u):
    "u 0..1: the bubble grows from the middle until nothing else is left"
    r=int(40+1240*u**2.1); im=cv2.resize(BIG,(2*r,2*r),interpolation=cv2.INTER_AREA if r<500 else cv2.INTER_LINEAR); over(fr,im,int(CY-r+8*np.sin(u*30)),int(CX-r))
def burst(fr,u):
    "u 0..1: it tears open from the middle; shreds fly out"
    R=1500*(u*.92+.10)**.75; m=np.clip((DS*(1+RAG*(.35+.9*u))-R)/5,0,1); e=np.clip(1-np.abs(DS*(1+RAG*(.35+.9*u))-R-22)/22,0,1)*.65; m=(m*(1 if u<.75 else (1-u)/.25))[...,None]; p=PK+(255-PK)*e[...,None]; fr[:]=(fr*(1-m)+np.clip(p,0,255)*m).astype(np.uint8)
def mixc(a,b,q): return tuple(x+(y-x)*q for x,y in zip(a,b))
CA={}
def tracker(fr,t):
    n=0;r=0;h=0;t0=-9
    for a,v,rr,hh in J['count']:
        if t>=a: pn,pr,ph=n,r,h; q=back((t-a)/.45); n,r,h,t0=v,pr+(rr-pr)*q,ph+(hh-ph)*min(1,max(0,q)),a
    if r<6: return
    r*=1+.030*np.sin(t*5)*(1+2*h); w=(.05+.05*h)*np.exp(-(t-t0)*3)*np.sin((t-t0)*26)+(.02*h*np.sin(t*31)); key=round(h*12)
    if key not in CA: CA[key]=sphere(420,mixc((255,110,182),(255,52,44),key/12),.80)
    im=cv2.resize(CA[key],(max(4,int(2*r*(1+w))),max(4,int(2*r*(1-w)))),interpolation=cv2.INTER_AREA); x,y=J.get('track_xy',(196,1400)); over(fr,im,int(y-im.shape[0]/2),int(x-im.shape[1]/2))
    k=('n',n,int(r/3))
    if k not in CA:
        g=Image.new('RGBA',(460,460),(0,0,0,0)); d=ImageDraw.Draw(g); s=str(n); f=F(r*(1.02 if len(s)<2 else .92)); d.text((230,230-r*.12),s,font=f,fill=(255,255,255,255),anchor='mm',stroke_width=max(4,int(r*.06)),stroke_fill=DK+(255,)); u=J.get('unit','PIECES'); u=u[:-1] if n==1 and u.endswith('S') else u; d.text((230,230+r*.50),u,font=F(r*.30),fill=(255,255,255,255),anchor='mm',stroke_width=max(3,int(r*.03)),stroke_fill=DK+(255,)); CA[k]=np.array(g)
    over(fr,CA[k],int(y-230),int(x-230))
def frame(t):
    n=min(LAST,int(t*12+1e-6)); p=f'{EP}/fr/f{n:04d}.jpg'
    if not os.path.exists(p): p=f'{EP}/st/f{n:04d}.jpg'
    while not os.path.exists(p) and n>0: n-=1; p=f'{EP}/st/f{n:04d}.jpg'
    im=cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    sm=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA).astype(np.float32); hi=np.clip(sm-190,0,65)*.9; gl=cv2.GaussianBlur(hi,(0,0),6)*.34+cv2.GaussianBlur(hi,(0,0),20)*.26; gl=cv2.resize(gl,(W,H),interpolation=cv2.INTER_CUBIC); x=im.astype(np.float32); g_=x.mean(2,keepdims=True); x=g_+(x-g_)*1.10; x=255-(255-x)*(255-np.clip(gl,0,255))/255; x*=VG
    for a,b,am in J.get('black',[]):
        if a<=t<b: q=ease((t-a)/(b-a))*am; R0=1.75-1.65*q; m=np.clip((R0-RD*1.25)/.45,0,1)[...,None]; x*=m
    im=np.clip(x,0,255).astype(np.uint8)
    a,b=J['track_on']
    if a<=t<b and not any(p<=t<q for p,q in J.get('track_off',[])): tracker(im,t)
    for c in J.get('bub',[]):
        if c-.34<=t<c: swell(im,(t-c+.34+1/24)/.36)
    for c in J.get('bub',[])+J.get('pop',[]):
        if c<=t<c+.25: burst(im,(t-c)/.25)
    if t<J['title_until']:
        for g,x_,y_,_ in TI: over(im,g,y_,x_)
    for ts,t1,o in BL:
        if ts[0]-.05<=t<t1:
            for g,x_,y_,i in o:
                q=(t-ts[i]+.05)/.14
                if q>0: q=min(1,q); over(im,g,y_,x_,.80+.20*q+.10*np.sin(np.pi*q),min(1,q*1.6))
    if t>=QT[0]-.05:
        for g,x_,y_,i in q_o:
            q=(t-QT[i]+.05)/.14
            if q>0: q=min(1,q); over(im,g,y_,x_,.80+.20*q+.10*np.sin(np.pi*q),min(1,q*1.6))
    return im
if __name__=='__main__':
    if len(sys.argv)>2:
        os.makedirs(EP+'/ct',exist_ok=True)
        for x in sys.argv[2:]: cv2.imwrite(f'{EP}/ct/c{float(x):05.2f}.jpg',frame(float(x)))
        sys.exit()
    miss=[i for i in range(LAST+1) if not os.path.exists(f'{EP}/fr/f{i:04d}.jpg')]; assert not miss,f'missing {miss[:9]}'
    out=f"{EP}/{J['slug']}.mp4"; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',EP+'/mixn.wav','-c:v','libx264','-preset','medium','-b:v',str(J.get('kbps',7000))+'k','-maxrate','9500k','-bufsize','14000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(round(J['END']*24)): p.stdin.write(frame(i/24).tobytes())
    p.stdin.close(); assert p.wait()==0; print(out,os.path.getsize(out)//2**20,'MB')
