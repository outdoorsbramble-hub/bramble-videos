"""Captions + title + sound -> finished mp4.  python comp.py EPDIR [t ...]   (times = test stills into st/)
EPDIR/episode.json: {"slug","word":"WATER","END":31.0,"title_until":2.9,"VO":{"n1":0.2,...},"title":["What happens if you","WALK","TOO MUCH?"] (the question split over three lines, always natural English), "captions":{"n2":["chunk","chunk"],...},"sources":[[start,end,"Source: ..."]]}
Caption chunks are spread over the line by length, snapped to the pauses that voice.py measured. CAPITALS are shown in yellow.
Amount counter: "counter":[[start,end,"5 GLASSES","in one hour"],...] stays at the top of the screen for that step. Add "caption_y":390 to put captions just under it (default 1290, lower third), and "source_y":1405 to lift the source text off props low in the frame (or a 4th value on one source line, for that line only)."""
import cv2,numpy as np,json,subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
EP=os.path.abspath(sys.argv[1]); ENG=os.path.dirname(os.path.abspath(__file__)); W,H=1080,1920
J=json.load(open(EP+'/episode.json')); dur=json.load(open(EP+'/audio/dur.json')); VO=J['VO']
caps=[]
for k,c in J['captions'].items():
    D=dur[k]['dur']; L=[len(x)+2 for x in c]; t=0; ed=[0]
    for l in L: t+=D*l/sum(L); ed.append(t)
    for a,b in dur[k]['sil']:                      # snap boundaries to real pauses
        i=min(range(1,len(ed)),key=lambda q:abs(ed[q]-b),default=0)
        if 0<i<len(ed)-1 and abs(ed[i]-b)<.45: ed[i]=b
    ed=sorted(ed)
    for i,x in enumerate(c): caps.append([VO[k]+ed[i],VO[k]+ed[i+1],x])
for a,b in zip(caps,caps[1:]): a[1]=b[0] if b[0]-a[1]<.35 else a[1]+.25
caps[-1][1]+=.3
F=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',84)
def cap(tx):
    big=any(w.strip("!?.,").isupper() and len(w)>2 for w in tx.split()); f=F
    while f.getlength(tx)>930: f=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',f.size-4)
    im=Image.new('RGBA',(W,220),(0,0,0,0)); d=ImageDraw.Draw(im); x=(W-f.getlength(tx))/2; y=110
    d.text((x+0,y+9),tx,font=f,fill=(30,18,60,255),stroke_width=15,stroke_fill=(30,18,60,255),anchor='lm')
    for i,w in enumerate(tx.split(' ')):
        up=w.strip("!?.,'").isupper() and len(w.strip('!?.,'))>1 or w[:1].isdigit()
        d.text((x,y),w,font=f,fill=(255,214,40,255) if up else (255,255,255,255),stroke_width=13,stroke_fill=(30,18,60,255),anchor='lm'); x+=f.getlength(w+' ')
    # redraw fills so strokes never cover neighbours
    x=(W-f.getlength(tx))/2
    for w in tx.split(' '):
        up=w.strip("!?.,'").isupper() and len(w.strip('!?.,'))>1 or w[:1].isdigit(); d.text((x,y),w,font=f,fill=(255,214,40,255) if up else (255,255,255,255),anchor='lm'); x+=f.getlength(w+' ')
    return np.array(im)
def src(tx):
    f=ImageFont.truetype(ENG+'/fonts/Nunito.ttf',32); f.set_variation_by_name('Bold'); im=Image.new('RGBA',(W,60),(0,0,0,0)); d=ImageDraw.Draw(im); d.text((W/2,30),tx,font=f,fill=(255,255,255,255),stroke_width=4,stroke_fill=(30,18,60,255),anchor='mm'); return np.array(im)
def over(fr,im,y,s=1.):
    if s!=1.: M=cv2.getRotationMatrix2D((W/2,im.shape[0]/2),0,s); im=cv2.warpAffine(im,M,(W,im.shape[0]))
    a=im[...,3:]/255.; h=im.shape[0]; fr[y:y+h]=(fr[y:y+h]*(1-a)+im[...,2::-1]*a).astype(np.uint8)
def title(word):
    L=J.get('title') or ['What happens if you have','TOO MUCH',word+'?']   # old episodes only have word
    im=Image.new('RGBA',(W,640),(0,0,0,0)); d=ImageDraw.Draw(im); y=80
    for tx,sz,col in ((L[0],70,(255,255,255,255)),(L[1],150,(255,214,40,255)),(L[2],150,(255,82,60,255))):
        f=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',sz)
        while f.getlength(tx)>960: f=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',f.size-4)
        y+=f.size*.5; d.text((W/2,y+10),tx,font=f,fill=(30,18,60,255),stroke_width=17,stroke_fill=(30,18,60,255),anchor='mm'); d.text((W/2,y),tx,font=f,fill=col,stroke_width=14,stroke_fill=(30,18,60,255),anchor='mm'); y+=f.size*.5+22
    return np.array(im)

def counter(big,small):
    im=Image.new('RGBA',(W,260),(0,0,0,0)); d=ImageDraw.Draw(im); y=85
    for tx,sz,col in ((big,124,(255,214,40,255)),(small,54,(255,255,255,255))):
        if not tx: continue
        f=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',sz)
        while f.getlength(tx)>940: f=ImageFont.truetype(ENG+'/fonts/BowlbyOne.ttf',f.size-4)
        d.text((W/2,y),tx,font=f,fill=col,stroke_width=14,stroke_fill=(30,18,60,255),anchor='mm'); y+=112
    return np.array(im)
CY=J.get('caption_y',1290); CN=[(a,b,counter(x,y)) for a,b,x,y in J.get('counter',[])]
TI=title(J['word']); CI={c[2]:cap(c[2]) for c in caps}; SI={s[2]:src(s[2]) for s in J['sources']}; LAST=round(J['END']*12)-1
def frame(t,still=False):
    n=min(LAST,int(t*12+1e-6)); p=f'{EP}/fr/f{n:04d}.jpg'
    if still and not os.path.exists(p): p=f'{EP}/st/f{n:04d}.jpg'
    im=cv2.resize(cv2.imread(p),(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    if t<J['title_until']: over(im,TI,150,1+.02*np.sin(t*5))
    for a,b,ci in CN:
        if a<=t<b: q=min(1,(t-a)/.2); over(im,ci,130,1+.18*np.sin(np.pi*q))
    for a,b,tx in caps:
        if a<=t<b: q=min(1,(t-a)/.13); over(im,CI[tx],CY,.75+.25*q+.1*np.sin(np.pi*q))
    for a,b,tx,*y in J['sources']:
        if a<=t<b: over(im,SI[tx],y[0] if y else J.get('source_y',1500))
    return im
if len(sys.argv)>2:
    os.makedirs(EP+'/st',exist_ok=True)
    for x in sys.argv[2:]: cv2.imwrite(f'{EP}/st/c{float(x):05.2f}.jpg',frame(float(x),True))
    sys.exit()
miss=[i for i in range(LAST+1) if not os.path.exists(f'{EP}/fr/f{i:04d}.jpg')]; assert not miss,f'missing frames {miss[:9]}'
out=f"{EP}/too-much-{J['slug']}.mp4"
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i',EP+'/mixn.wav','-c:v','libx264','-preset','fast','-crf',str(J.get('crf',22)),'-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',EP+'/tmp.mp4'],stdin=subprocess.PIPE)
for i in range(round(J['END']*24)): p.stdin.write(frame(i/24).tobytes())
p.stdin.close(); assert p.wait()==0; os.replace(EP+'/tmp.mp4',out); print(out,os.path.getsize(out)//2**20,'MB')
