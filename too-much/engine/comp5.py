"""LAUGH LINE layout (ep10). Words at the top as comp3/comp4 (Anton, building word by word). No bubble, no strip: a glowing line runs across the lower part of the frame like a heartbeat,
each spike one laugh. It goes green, gold, red, goes flat when somebody faints, and splits into many lines when the laughing spreads.
python comp5.py EPDIR [t ...]    episode.json as in comp4.py, with
  "wave":[[t, amplitude 0-1, heat 0-1, lines],...], "wave_y":1490, "track_on":[a,b], "track_off":[[a,b],...], "cuts":[t,...] a short white flash and shake when a floor breaks"""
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
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); RD=np.hypot((xx-W/2)/(W*.62),(yy-H*.52)/(H*.60)); VG=(1-.34*np.clip(RD-.66,0,1)**1.4)[...,None]; LAST=round(J['END']*12)-1
PX=np.arange(0,W,3,dtype=np.float32)
def mixc(a,b,q): return tuple(x+(y-x)*q for x,y in zip(a,b))
def heatc(h): return mixc((70,235,120),(255,214,60),h*2) if h<.5 else mixc((255,214,60),(255,58,46),h*2-1)
def wave(x,t,a,ph):
    "laugh trace: bursts of sharp double spikes, four a second, running right to left"
    u=(x/W*1.15+t*.62+ph)*3.45; f=u%1; e=np.exp(-((f-.30)/.055)**2)*1.-np.exp(-((f-.42)/.06)**2)*.62+np.exp(-((f-.62)/.09)**2)*.22; return a*e*(.72+.28*np.sin(np.floor(u)*2.4+ph*7))
def tracker(x,t):
    "draws on the float image x"
    Wv=J['wave']; i=max(k for k,w in enumerate(Wv) if w[0]<=t+1e-6); w=Wv[i]; p=Wv[max(0,i-1)]; q=min(1,(t-w[0])/.12); a=p[1]+(w[1]-p[1])*q; h=w[2]; n=int(w[3]); y0=w[4] if len(w)>4 else J.get('wave_y',1540); top=min(y0-230,H-400); ly=np.zeros((400,W),np.float32); dk=np.zeros((400,W),np.float32)
    for m in range(n):
        al=1. if m==0 else .55; off=0 if n==1 else ((m+1)//2)*(-1)**m*(13 if n>5 else 20); y=y0-top+off-wave(PX,t,a*(118 if m==0 else 92),m*.37); pts=np.stack([PX,y],1).round().astype(np.int32)[None]; 
        if m==0: cv2.polylines(dk,pts,False,1.,24,cv2.LINE_AA)
        cv2.polylines(ly,pts,False,al,9 if m==0 else 5,cv2.LINE_AA)
    c=np.array(heatc(h)[::-1],np.float32); g=cv2.GaussianBlur(ly,(0,0),13)*1.5; r=x[top:top+400]; d=cv2.GaussianBlur(dk,(0,0),5)[...,None]*.50; r[:]=r*(1-d); r[:]=r*(1-np.clip(g,0,.6)[...,None])+c*np.clip(g,0,.6)[...,None]; L_=np.clip(ly,0,1)[...,None]; r[:]=r*(1-L_)+(c*.55+255*.45)*L_
def frame(t):
    n=min(LAST,int(t*12+1e-6)); p=f'{EP}/fr/f{n:04d}.jpg'
    if not os.path.exists(p): p=f'{EP}/st/f{n:04d}.jpg'
    while not os.path.exists(p) and n>0: n-=1; p=f'{EP}/st/f{n:04d}.jpg'
    im=cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    sm=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA).astype(np.float32); hi=np.clip(sm-190,0,65)*.9; gl=cv2.GaussianBlur(hi,(0,0),6)*.34+cv2.GaussianBlur(hi,(0,0),20)*.26; gl=cv2.resize(gl,(W,H),interpolation=cv2.INTER_CUBIC); x=im.astype(np.float32); g_=x.mean(2,keepdims=True); x=g_+(x-g_)*1.10; x=255-(255-x)*(255-np.clip(gl,0,255))/255; x*=VG
    for a,b,am in J.get('black',[]):
        if a<=t<b: q=ease((t-a)/(b-a))*am; R0=1.75-1.65*q; m=np.clip((R0-RD*1.25)/.45,0,1)[...,None]; x*=m
    a,b=J['track_on']
    if a<=t<b and not any(p<=t<q for p,q in J.get('track_off',[])): tracker(x,t)
    for c in J.get('cuts',[]):
        if c<=t<c+.17: x+=(255-x)*.55*(1-(t-c)/.17)
    im=np.clip(x,0,255).astype(np.uint8)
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
