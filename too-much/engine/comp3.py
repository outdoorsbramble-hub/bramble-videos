"""STORY STYLE layout (ep08): big Anton capitals at the top, building word by word and staying until the thought is finished; day counter and body battery along the bottom; soft glow and dark corners.
python comp3.py EPDIR [t ...]    EPDIR/episode.json:
 {"slug","END","VO":{...},
  "lines":[[key, t_end, [["ONE NIGHT","w",150],["THE SWEET SPOT","g",110]]],...]  key = voice line whose words time the reveal (number of words on screen may differ, they are spread over the line); t_end = when the block goes; colours w g r
  "title":[rows],"title_until":s,   whole from frame 0
  "days":[[t,"DAY",n],...] counter rolls to n from t (0.7 s),  "batt":[[t,0-1],...] eased,  "track_on":[a,b], "track_off":[[a,b]] hides it (when it would cover his legs),
  "whip":[t,...],"black":[[t0,t1,amount 0-1],...] closing iris (blacks out from the edges),"question":[t0,rows]}"""
import cv2,numpy as np,json,subprocess,sys,os,re
from PIL import Image,ImageDraw,ImageFont
EP=os.path.abspath(sys.argv[1]); ENG=os.path.dirname(os.path.abspath(__file__)); W,H=1080,1920; J=json.load(open(EP+'/episode.json')); dur=json.load(open(EP+'/audio/dur.json')); VO=J['VO']
F=lambda s:ImageFont.truetype(ENG+'/fonts/Anton-Regular.ttf',s); COL={'w':(255,255,255),'g':(255,209,46),'r':(255,74,56)}; DK=(10,8,30)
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
    "[(image,x,y,word index)...] one image per word, centred rows"
    out=[]; y=y0; wi=0
    for tx,c,s in R:
        f=F(s); sp=s*.24; ws=tx.split(); w=sum(f.getlength(q) for q in ws)+sp*(len(ws)-1)
        while w>970: s-=4; f=F(s); sp=s*.24; w=sum(f.getlength(q) for q in ws)+sp*(len(ws)-1)
        x=(W-w)/2
        for q in ws:
            l=f.getlength(q); P=34; im=Image.new('RGBA',(int(l+2*P),int(s*1.32+2*P)),(0,0,0,0)); sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).text((P,P+6),q,font=f,fill=255,stroke_width=9,stroke_fill=255); b=cv2.GaussianBlur(np.array(sh),(0,0),9).astype(np.float32)/255
            d=ImageDraw.Draw(im); d.text((P,P),q,font=f,fill=COL[c]+(255,),stroke_width=7,stroke_fill=DK+(255,)); d.text((P,P),q,font=f,fill=COL[c]+(255,)); a=np.array(im).astype(np.float32); al=a[...,3:]/255; g=(b*.75)[...,None]; A=al+g*(1-al); rgb=(a[...,:3]*al+np.array(DK)*g*(1-al))/np.maximum(A,1e-4); out.append((np.dstack([rgb,A*255]).astype(np.uint8),int(x-P),int(y-P),wi)); x+=l+sp; wi+=1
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
def lerpc(q): 
    st=[(0,(235,46,40)),(.3,(255,120,40)),(.55,(255,205,46)),(1,(74,214,96))]
    for (a,c),(b,d) in zip(st,st[1:]):
        if q<=b: u=(q-a)/(b-a); return tuple(int(x+(y-x)*u) for x,y in zip(c,d))
    return st[-1][1]
def tracker(t):
    n=0; pn=0; word='DAY'
    for a,w,v in J['days']:
        if t>=a: n=pn+(v-pn)*ease((t-a)/.8) if w=='DAY' and word in('DAY','NIGHT') else v; pn=v; word=w
    b=J['batt'][0][1]
    for (a,x),(c,y) in zip(J['batt'],J['batt'][1:]):
        if t>=a: b=x+(y-x)*ease((t-a)/max(.01,c-a))
    if t>=J['batt'][-1][0]: b=J['batt'][-1][1]
    key=(word,int(round(n)),round(b*80),int(t*5)%2 if b<.16 else 0)
    if key in CA: return CA[key]
    im=Image.new('RGBA',(W,150),(0,0,0,0)); d=ImageDraw.Draw(im); c=lerpc(b); d.rounded_rectangle((96,8,W-150,138),36,fill=DK+(205,)); f=F(74); s=f"{word} {int(round(n))}" if word else ''; d.text((134,72),s,font=f,fill=(255,255,255,255),anchor='lm')
    x0,x1=430,W-206; d.rounded_rectangle((x0,34,x1,112),20,outline=(255,255,255,255),width=7); d.rounded_rectangle((x1+4,56,x1+20,90),6,fill=(255,255,255,255)); m=10; g=(x1-x0-28)/m; k=b*m
    for i in range(m):
        if k>i+.02:
            u=min(1,k-i); xx=x0+15+i*g
            if key[3] and b<.16: continue
            d.rounded_rectangle((xx,49,xx+max(8,(g-7)*u),97),7,fill=c+(255,))
    CA[key]=np.array(im); return CA[key]
CA={}
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); RD=np.hypot((xx-W/2)/(W*.62),(yy-H*.52)/(H*.60)); VG=(1-.42*np.clip(RD-.62,0,1)**1.4)[...,None]; LAST=round(J['END']*12)-1; SC=J.get('exposure',1.)
def frame(t):
    n=min(LAST,int(t*12+1e-6)); p=f'{EP}/fr/f{n:04d}.jpg'
    if not os.path.exists(p): p=f'{EP}/st/f{n:04d}.jpg'
    im=cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    sm=cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA).astype(np.float32); hi=np.clip(sm-175,0,80)*1.1; gl=cv2.GaussianBlur(hi,(0,0),6)*.38+cv2.GaussianBlur(hi,(0,0),20)*.34; gl=cv2.resize(gl,(W,H),interpolation=cv2.INTER_CUBIC); x=im.astype(np.float32); x=255-(255-x)*(255-np.clip(gl,0,255))/255; x*=VG
    for a,b,am in J.get('black',[]):
        if a<=t<b: q=ease((t-a)/(b-a))*am; R0=1.75-1.65*q; m=np.clip((R0-RD*1.25)/.45,0,1)[...,None]; x*=m
    im=np.clip(x,0,255).astype(np.uint8)
    for c in J.get('whip',[]):
        u=(t-c)/.17
        if -1<u<1: v=1-abs(u); sh=int((.55*W)*(1-v if u>0 else v)*(1 if u<0 else -1)*v*1.6); im=np.roll(im,-sh,1); im=cv2.blur(im,(int(20+520*v**1.3)|1,1),borderType=cv2.BORDER_REFLECT); break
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
    a,b=J['track_on']
    if a<=t<b and not any(p<=t<q for p,q in J.get('track_off',[])): over(im,tracker(t),J.get('track_y',1440)+int(200*(1-ease((t-a)/.3))))
    return im
if len(sys.argv)>2:
    os.makedirs(EP+'/ct',exist_ok=True)
    for x in sys.argv[2:]: cv2.imwrite(f'{EP}/ct/c{float(x):05.2f}.jpg',frame(float(x)))
    sys.exit()
miss=[i for i in range(LAST+1) if not os.path.exists(f'{EP}/fr/f{i:04d}.jpg')]; assert not miss,f'missing {miss[:9]}'
out=f"{EP}/{J['slug']}.mp4"; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',EP+'/mixn.wav','-c:v','libx264','-preset','medium','-b:v',str(J.get('kbps',7000))+'k','-maxrate','9500k','-bufsize','14000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
for i in range(round(J['END']*24)): p.stdin.write(frame(i/24).tobytes())
p.stdin.close(); assert p.wait()==0; print(out,os.path.getsize(out)//2**20,'MB')
