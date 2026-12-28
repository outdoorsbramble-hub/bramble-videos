"""The 28 Dec layout: question at the top, one big word at a time, meter down the side, whip-pans between steps, held question at the end.
python comp2.py EPDIR [t ...]    EPDIR/episode.json:
 {"slug","END","VO":{"n1":t,...},"title":["What happens if you listen to","TOO MUCH","LOUD MUSIC?"],"title_until":2.7,"skip":["n1","n23"] (lines with no word captions),
  "words":{"n2":"By the end, it isn't even SOUND."} (optional: as shown on screen; same number of words as spoken, or use _ to join words),
  "meter":[[t,frac 0-1,"100"],...] pointer slides there at t,"meter_word":"SPEAKERS","meter_on":[t0,t1],
  "whip":[t,...] fast sideways blur at these cuts,"question":[t0,["How loud is","YOURS","right now?"]] stays to the end,"sources":[[a,b,text]]}"""
import cv2,numpy as np,json,subprocess,sys,os,re
from PIL import Image,ImageDraw,ImageFont
EP=os.path.abspath(sys.argv[1]); ENG=os.path.dirname(os.path.abspath(__file__)); W,H=1080,1920; J=json.load(open(EP+'/episode.json')); dur=json.load(open(EP+'/audio/dur.json')); VO=J['VO']
BF=lambda s:ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',s); DK=(24,16,44,255); WY=J.get('word_y',1440)
def wtimes(k,txt):
    "start time of every word, by length, snapped to the pauses voice.py measured"
    D=dur[k]['dur']; ws=txt.split(); L=[len(w.replace('_',' '))+1.8+(4 if re.search(r'[.,?!]$',w) else 0) for w in ws]; c=np.cumsum([0]+L)/sum(L)*D; an=[(0,0)]
    ends=[i+1 for i,w in enumerate(ws[:-1]) if re.search(r'[.,?!]$',w)]
    for i in ends:
        g=[(a,b) for a,b in dur[k]['sil'] if b<D-.05 and a>.05]
        if g:
            a,b=min(g,key=lambda q:abs((q[0]+q[1])/2-c[i])); 
            if abs((a+b)/2-c[i])<.6 and b>an[-1][1]+.1: an.append((c[i],b))
    an.append((D,D)); xs,ys=zip(*an); return ws,[float(np.interp(x,xs,ys)) for x in c]
WD=[]
for k,t in VO.items():
    if k in J.get('skip',[]): continue
    ws,c=wtimes(k,J.get('words',{}).get(k,dur[k]['text']))
    for i,w in enumerate(ws): WD.append([t+c[i]-.03,t+c[i+1]-.03,w.replace('_',' ').strip('.,;:')])
for a,b in zip(WD,WD[1:]):
    if 0<b[0]-a[1]<.2: a[1]=b[0]
def word(tx):
    up=tx.upper(); s=132; f=BF(s)
    while f.getlength(up)>880: s-=4; f=BF(s)
    im=Image.new('RGBA',(W,240),(0,0,0,0)); d=ImageDraw.Draw(im); col=(255,214,40,255) if re.search(r'\d',tx) or tx.isupper() and len(tx)>1 else (255,255,255,255)
    d.text((W/2,128),up,font=f,fill=DK,stroke_width=18,stroke_fill=DK,anchor='mm'); d.text((W/2,118),up,font=f,fill=col,stroke_width=14,stroke_fill=DK,anchor='mm'); d.text((W/2,118),up,font=f,fill=col,anchor='mm'); return np.array(im)
def block(L,cols=((255,255,255,255),(255,214,40,255),(255,82,60,255)),sz=(70,150,150)):
    im=Image.new('RGBA',(W,640),(0,0,0,0)); d=ImageDraw.Draw(im); y=80
    for tx,s,col in zip(L,sz,cols):
        f=BF(s)
        while f.getlength(tx)>960: s-=4; f=BF(s)
        y+=s*.5; d.text((W/2,y+10),tx,font=f,fill=DK,stroke_width=17,stroke_fill=DK,anchor='mm'); d.text((W/2,y),tx,font=f,fill=col,stroke_width=14,stroke_fill=DK,anchor='mm'); y+=s*.5+22
    return np.array(im)
def over(fr,im,y,s=1.,x=0):
    if s!=1.: im=cv2.warpAffine(im,cv2.getRotationMatrix2D((im.shape[1]/2,im.shape[0]/2),0,s),(im.shape[1],im.shape[0]))
    h,w=im.shape[:2]; a=im[...,3:]/255.; r=fr[y:y+h,x:x+w]; r[:]=(r*(1-a)+im[...,2::-1]*a).astype(np.uint8)
MX,MY,MW,MH=54,J.get('meter_y',250),46,470; SEG=[(60,200,80),(90,210,80),(150,215,70),(215,215,60),(250,205,50),(252,170,45),(250,130,45),(242,90,45),(225,55,45),(170,25,40)]
def meter_base():
    im=Image.new('RGBA',(200,MH+140),(0,0,0,0)); d=ImageDraw.Draw(im); d.rounded_rectangle((MX-12,8,MX+MW+12,MH+32),34,fill=DK); d.rounded_rectangle((MX-5,15,MX+MW+5,MH+25),28,fill=(255,255,255,255)); h=(MH-4)/10
    for i,c in enumerate(SEG): y1=MH+18-i*h; d.rounded_rectangle((MX+1,y1-h+4,MX+MW-1,y1-1),9,fill=c+(255,)); d.rounded_rectangle((MX+6,y1-h+8,MX+16,y1-6),5,fill=tuple(min(255,q+60) for q in c)+(255,))
    return np.array(im)
MB=meter_base(); LB={}
def label(tx,q):
    if (tx,int(q*9)) in LB: return LB[tx,int(q*9)]
    ls=[tx]; im=Image.new('RGBA',(520,200),(0,0,0,0)); d=ImageDraw.Draw(im); c=((90,230,110),(130,235,110),(185,235,90),(240,240,90),(255,214,60),(255,185,60),(255,150,60),(255,120,70),(255,95,80),(255,80,80))[min(9,int(q*9.99))]+(255,); d.polygon([(8,100),(50,70),(50,130)],fill=(255,255,255,255),outline=DK,width=6); y=100
    for i,l in enumerate(ls+[J.get('meter_word','')[:-1] if tx=='1' else J.get('meter_word','')]):
        f=BF((62 if len(tx)<7 else 46) if i<len(ls) else 34); 
        if i==len(ls): y-=8
        d.text((62,y),l,font=f,fill=c if i<len(ls) else (255,255,255,255),stroke_width=9,stroke_fill=DK,anchor='lm'); y+=58
    LB[tx,int(q*9)]=np.array(im); return LB[tx,int(q*9)]
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def meter(t):
    M=J['meter']; q=M[0][1]; tx=M[0][2]
    for a,b in zip(M,M[1:]):
        if t>=b[0]: e=(t-b[0])/.35; q=a[1]+(b[1]-a[1])*(ease(e)+.10*np.sin(np.pi*min(1,max(0,(t-b[0]-.25)/.3)))*(e<2)); tx=b[2]
    if tx=='?': q=.5+.42*np.sin((t-M[-1][0])*2.4)
    return max(0,min(1,q)),tx
TI=block(J['title']); QI=block(J['question'][1],((255,255,255,255),(255,214,40,255),(255,255,255,255)),(92,170,92)); WI={w[2]:word(w[2]) for w in WD}; LAST=round(J['END']*12)-1
sf=ImageFont.truetype(ENG+'/fonts/Nunito.ttf',30); sf.set_variation_by_name('Bold')
def src(tx): im=Image.new('RGBA',(W,60),(0,0,0,0)); ImageDraw.Draw(im).text((W/2,30),tx,font=sf,fill=(255,255,255,235),stroke_width=4,stroke_fill=DK,anchor='mm'); return np.array(im)
SI={s[2]:src(s[2]) for s in J.get('sources',[])}
def frame(t,still=False):
    n=min(LAST,int(t*12+1e-6)); p=f'{EP}/fr/f{n:04d}.jpg'
    if not os.path.exists(p): p=f'{EP}/st/f{n:04d}.jpg'
    im=cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    for c in J.get('whip',[]):
        u=(t-c)/.17
        if -1<u<1:
            v=1-abs(u); sh=int((.55*W)*(1-v if u>0 else v)*(1 if u<0 else -1)*v*1.6); im=np.roll(im,-sh,1); im=cv2.blur(im,(int(20+520*v**1.3)|1,1),borderType=cv2.BORDER_REFLECT); break
    if t<J['title_until']: over(im,TI,150,1+.02*np.sin(t*5))
    a,b=J['meter_on']
    if a<=t<b:
        e=ease((t-a)/.25); x=-int(200*(1-e)); q,tx=meter(t); m=MB if x==0 else np.roll(MB,x,1)*(np.arange(200)<200+x)[None,:,None].astype(np.uint8); over(im,m,MY); 
        if e>=1: over(im,label(tx,q),int(MY+MH+20-q*(MH-20)-100),x=MX+MW+14)
    for a,b,tx in WD:
        if a<=t<b: q=min(1,(t-a)/.11); over(im,WI[tx],WY-120,.72+.28*q+.12*np.sin(np.pi*q)); break
    if t>=J['question'][0]: q=min(1,(t-J['question'][0])/.2); over(im,QI,J.get('question_y',150),.7+.3*q+.1*np.sin(np.pi*q))
    for a,b,tx in J.get('sources',[]):
        if a<=t<b: over(im,SI[tx],J.get('source_y',1560))
    return im
if len(sys.argv)>2:
    os.makedirs(EP+'/st',exist_ok=True)
    for x in sys.argv[2:]: cv2.imwrite(f'{EP}/st/c{float(x):05.2f}.jpg',frame(float(x)))
    sys.exit()
miss=[i for i in range(LAST+1) if not os.path.exists(f'{EP}/fr/f{i:04d}.jpg')]; assert not miss,f'missing {miss[:9]}'
out=f"{EP}/{J['slug']}.mp4"; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',EP+'/mixn.wav','-c:v','libx264','-preset','medium','-b:v',str(J.get('kbps',7000))+'k','-maxrate','9500k','-bufsize','14000k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out],stdin=subprocess.PIPE)
for i in range(round(J['END']*24)): p.stdin.write(frame(i/24).tobytes())
p.stdin.close(); assert p.wait()==0; print(out,os.path.getsize(out)//2**20,'MB')
