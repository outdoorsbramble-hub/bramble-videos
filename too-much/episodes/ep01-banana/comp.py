import cv2,numpy as np,json,subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920
exec([l for l in open('mix.py') if l.startswith('VO=')][0].split(';')[0]); dur=json.load(open('../voice/dur.json'))
CH=dict(n1=["What if you ate","TEN MILLION bananas?!"],n2=["One banana?","Delicious!"],n3=["Ten bananas?","Oh no.","Your tummy starts","to RUMBLE!"],n4=["400 bananas?","That's HEAVIER","than a 10-year-old!"],n5=["Eating that many","in one day","could be really","DANGEROUS","for your heart"],n6=["Oh, and guess what?","Bananas are","a tiny bit","RADIOACTIVE!"],n7=["But to get","radiation sickness","you'd need to eat","TEN MILLION","all at once!"],n8=["That's enough","to BURY","your whole house!"],n9=["How many","could YOU eat?"])
BR=dict(n3=[0,.88,1.52],n4=[0,1.3],n6=[.14,1.26])   # known pause positions for chunk starts
GR=dict(n3=[[0],[1],[2,3]],n4=[[0],[1,2]],n6=[[0],[1,2,3]])
caps=[]
for k,c in CH.items():
    D=dur[k]['dur']; g=GR.get(k,[list(range(len(c)))]); b=BR.get(k,[0])+[D]
    for q,ix in enumerate(g):
        L=[len(c[i])+2 for i in ix]; t=b[q]
        for i,l in zip(ix,L): e=t+(b[q+1]-b[q])*l/sum(L); caps.append([VO[k]+t,VO[k]+e,c[i]]); t=e
for a,b in zip(caps,caps[1:]): a[1]=b[0] if b[0]-a[1]<.35 else a[1]+.25
caps[-1][1]+=.3
F=ImageFont.truetype('BowlbyOne.ttf',84)
def cap(tx):
    big=any(w.strip("!?.,").isupper() and len(w)>2 for w in tx.split()); f=F
    while f.getlength(tx)>930: f=ImageFont.truetype('BowlbyOne.ttf',f.size-4)
    im=Image.new('RGBA',(W,220),(0,0,0,0)); d=ImageDraw.Draw(im); x=(W-f.getlength(tx))/2; y=110
    d.text((x+0,y+9),tx,font=f,fill=(30,18,60,255),stroke_width=15,stroke_fill=(30,18,60,255),anchor='lm')
    for i,w in enumerate(tx.split(' ')):
        up=w.strip("!?.,'").isupper() and len(w.strip('!?.,'))>1 or w[:3]=='400'
        d.text((x,y),w,font=f,fill=(255,214,40,255) if up else (255,255,255,255),stroke_width=13,stroke_fill=(30,18,60,255),anchor='lm'); x+=f.getlength(w+' ')
    # redraw fills so strokes never cover neighbours
    x=(W-f.getlength(tx))/2
    for w in tx.split(' '):
        up=w.strip("!?.,'").isupper() and len(w.strip('!?.,'))>1 or w[:3]=='400'; d.text((x,y),w,font=f,fill=(255,214,40,255) if up else (255,255,255,255),anchor='lm'); x+=f.getlength(w+' ')
    return np.array(im)
SRC=[(13.8,17.6,'Source: BBC, St George\'s Hospital dietitian'),(18.8,21.5,'Source: US EPA'),(21.8,25.8,'Sources: Japan Ministry of the Environment, US EPA')]
def src(tx):
    f=ImageFont.truetype('Nunito.ttf',27); f.set_variation_by_name('Bold'); im=Image.new('RGBA',(W,60),(0,0,0,0)); d=ImageDraw.Draw(im); d.text((W/2,30),tx,font=f,fill=(255,255,255,255),stroke_width=4,stroke_fill=(30,18,60,255),anchor='mm'); return np.array(im)
CI={c[2]:cap(c[2]) for c in caps}; SI={s[2]:src(s[2]) for s in SRC}
def over(fr,im,y,s=1.):
    if s!=1.: M=cv2.getRotationMatrix2D((W/2,im.shape[0]/2),0,s); im=cv2.warpAffine(im,M,(W,im.shape[0]))
    a=im[...,3:]/255.; h=im.shape[0]; fr[y:y+h]=(fr[y:y+h]*(1-a)+im[...,2::-1]*a).astype(np.uint8)
def frame(t):
    im=cv2.imread(f'fr/f{min(371,int(t*12+1e-6)):04d}.jpg'); im=cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4); im=cv2.addWeighted(im,1.35,cv2.GaussianBlur(im,(0,0),2),-.35,0)
    for a,b,tx in caps:
        if a<=t<b: q=min(1,(t-a)/.13); over(im,CI[tx],1290,.75+.25*q+.1*np.sin(np.pi*q))
    for a,b,tx in SRC:
        if a<=t<b: over(im,SI[tx],1500)
    return im
if __name__=='__main__':
    if len(sys.argv)>1:
        for x in sys.argv[1:]: cv2.imwrite(f'st/c{float(x):05.2f}.jpg',frame(float(x)))
        sys.exit()
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','24','-i','-','-i','mixn.wav','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(31*24): p.stdin.write(frame(i/24).tobytes())
    p.stdin.close(); assert p.wait()==0; os.replace('tmp.mp4','How-Much-Banana-Is-Too-Much-3D-Clay.mp4')
