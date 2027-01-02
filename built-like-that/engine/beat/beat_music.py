"""beat_music.py — original music-hook soundtrack, written in code (free, no samples, no licences).
Usage: python3 beat_music.py beat.json      (run beat_voice.py first: it writes "bars" into beat.json)
Quiet melody under the hook -> riser -> 0.1 s gap -> THE HIT -> driving section -> quiet dip -> second hit -> soft outro under the question.
beat.json music fields (change them EVERY episode, never reuse a tune):
  frames_per_bar 48-60 at 30 fps (54 = 133 BPM; one shot per bar)   key: semitones to transpose (-5..6)
  chords: 4 x [bass midi, [3 chord midis]]   hook: 4 bars x 8 eighth notes (midi, 0 = rest)   hook2: optional higher counter-melody
  drums: four | half | break | gallop | skip | twostep | stomp | clock | ratchet | bap | campfire | halftime | shuffle    lead: bell | piano | pluck | brass | marimba | square | glass | kalimba | rhodes | banjo | musicbox | whistle
  intro: bars before the hit    sections: [["drop",8],["big",8],["quiet",4],["big",10]]; what is left of "bars" is the outro
  fx: [["ping",sec],["boom",sec],["rumble",0,4.4],["hum",0,5.3],["ding",sec]]  story sounds (rumble = growing roar + bending steel, stops dead;
      hum = mains hum + fan that grows and stops dead; ding = appliance bell; ["clatter",0,2.95(,period)] = escalator motor + step clacks, stops dead;
      (ep32) ["road",t0,t1] cabin roar that stops dead, ["slam",sec,gain] bonnet into windscreen, ["skid",t0,t1] braking squeal, ["latch",sec] catch clicks;
      ["steam",t0,t1] = relief-valve pop + hiss that fades by t1; ["cork",sec,gain] champagne pop; ["shatter",sec,gain] glass; ["clink",sec] metal tap; ["bonk",sec] knock;
      (ep38) ["clack",sec,gain] anti-rollback clack, ["snap",sec,gain] chain snapping, ["rollback",t0,t1] train rolling back, stops dead; (ep37) ["river",t0,t1] = water roaring/gurgling into a car, stops dead; ["crack",sec,gain] = laminated glass crazing (crack, no shower);
      (ep34) ["gale",t0,t1] winter gale through a door, stops dead; (ep36) ["decomp",t0,t1] cabin decompression bang + air rush; (ep33) ["creak",t0,t1] chair tipping creak, ["splash",sec,gain] mug of coffee, ["clunk",sec] heavy weight set down)
      (ep44) ["boil",t0,t1(,gain)] rolling kettle boil that swells and stops dead, ["click",sec(,gain)] kettle switch snapping off (plastic thock + spring)
      (ep43) ["chirp",sec,gain] smoke-alarm chirp, ["beep",sec,gain] test beeps; (ep42) ["strike",sec,gain(,flare)] match scrape + flare, ["flare",sec,gain] flame whoosh, ["crackle",t0,t1(,gain)] campfire crackle bed
Writes track.wav."""
import sys,json,numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
G=json.load(open(sys.argv[1])); SR=44100; BAR=G['frames_per_bar']/30; B=BAR/4; N=G['bars']; I=G['intro']; DR=G.get('drums','four'); LEAD=G.get('lead','bell'); PU=G.get('punch',1.35)   # (ep33, owner: 'the beat drop sucks') punch scales kick, sub and the drop impacts
L=int(SR*(N*BAR+1.5)); rng=np.random.default_rng(G.get('seed',7)); X=G.get('key',0)
CH=[(r+X,[n+X for n in c]) for r,c in G['chords']]; HOOK=[[n+X if n else 0 for n in h] for h in G['hook']]
HOOK2=[[n+X if n else 0 for n in h] for h in G['hook2']] if G.get('hook2') else [[n+12 if n and n<76+X else 0 for n in h] for h in HOOK]
def f(m): return 440*2**((m-69)/12)
def bus(): return np.zeros((L,2))
def put(b,x,t,g=1,pan=0):
    i=int(t*SR)
    if i<0 or i>=L: return
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414
    n=min(len(x),L-i); b[i:i+n]+=x[:n]*g
def T(d): return np.arange(int(d*SR))/SR
def lp(x,c,o=2): return sosfilt(butter(o,min(c,20000)/(SR/2),output='sos'),x,axis=0)
def hp(x,c,o=2): return sosfilt(butter(o,c/(SR/2),'high',output='sos'),x,axis=0)
def saw(fr,t,ph=0): p=(fr*t+ph)%1; return 2*p-1-0
def sup(m,d,n=7,det=.12,c=6000):
    t=T(d); out=np.zeros((len(t),2))
    for k in range(n):
        q=(k/(n-1)-.5)*2; s=saw(f(m+q*det),t,rng.random()); a=(q*.8+1)*np.pi/4; out+=np.stack([s*np.cos(a),s*np.sin(a)],1)
    return lp(out/n*1.6,c)
def env(n,a,d,s,r):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*(s+(1-s)*np.exp(-t/d)); k=int(r*SR); e[-k:]*=np.linspace(1,0,k); return e
def kick():
    t=T(.38); ph=2*np.pi*(48*t+ (170-48)*.028*(1-np.exp(-t/.028))); x=np.sin(ph)*np.exp(-t/.16); x+=.5*np.exp(-t/.003)*rng.standard_normal(len(t))*.5; return np.tanh(x*1.9)*.9*np.minimum(1,(.38-t)/.03)
def clap():
    t=T(.28); n=rng.standard_normal(len(t)); e=sum(np.where(t>=o,np.exp(-(t-o)/.008),0) for o in(0,.011,.022))*.6+np.where(t>.03,np.exp(-(t-.03)/.075),0); return hp(lp(n*e,8500),900)*.6
def hat(d=.035): t=T(d*5); return hp(rng.standard_normal(len(t))*np.exp(-t/d),7500)*.45
def pluck(m,d=.5,br=1.):   # hook sound: bell-ish pluck
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t+1.6*br*np.exp(-t/.09)*np.sin(2*np.pi*w*2*t))*np.exp(-t/.28)+.25*np.sin(2*np.pi*w*2*t)*np.exp(-t/.12); return x*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.02)*.5
def piano(m,d=1.6):
    t=T(d); w=f(m); x=sum((.62**k)*np.sin(2*np.pi*w*(k+1)*(1+.0004*k*k)*t)*np.exp(-t*(1.4+.9*k)) for k in range(7)); return x*np.minimum(1,t/.003)*np.minimum(1,(d-t)/.05)*.35
def brass(m,d=.45):   # (ep32) punchy saw-brass stab: bright attack that closes down to a darker body
    t=T(d); w=f(m); x=sum(saw(w*(1+k*.004),t,rng.random()) for k in (-1,0,1))/3; y=lp(x,4200)*np.exp(-t/.09)+lp(x,1200)*.7
    return y*np.minimum(1,t/.01)*np.minimum(1,(d-t)/.03)*.42
def marimba(m,d=.55):   # (ep33) wooden mallet: fundamental + 4x partial, fast decay, soft knock on the attack
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t)*np.exp(-t/.22)+.35*np.sin(2*np.pi*w*3.93*t)*np.exp(-t/.035)+.15*np.sin(2*np.pi*w*9.2*t)*np.exp(-t/.012)
    x+=hp(rng.standard_normal(len(t)),1500)*np.exp(-t/.003)*.15; return x*np.minimum(1,t/.0015)*np.minimum(1,(d-t)/.02)*.55
def square(m,d=.32):   # (ep34) chip-style square lead: hollow square + a touch of vibrato, filtered so it sits under the voice
    t=T(d); w=f(m)*(1+.004*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.12)); x=np.sign(np.sin(2*np.pi*np.cumsum(w)/SR))*.6+.4*np.sin(2*np.pi*np.cumsum(w)/SR)
    return lp(x,3200)*np.minimum(1,t/.004)*np.exp(-t/.5)*np.minimum(1,(d-t)/.02)*.42
def glass(m,d=.6):   # (ep36) glassy FM bell: bright inharmonic attack (3.5x) that melts into a pure tone, light detune shimmer
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t+2.2*np.exp(-t/.06)*np.sin(2*np.pi*w*3.5*t))*np.exp(-t/.34)+.3*np.sin(2*np.pi*w*1.003*t)*np.exp(-t/.5)
    return x*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.02)*.5
def kalimba(m,d=.7):   # (ep37) thumb piano: soft tine (1x + 5.4x partial), woody thump, quick bloom then a long soft ring
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t)*np.exp(-t/.42)+.22*np.sin(2*np.pi*w*5.4*t)*np.exp(-t/.05)+.08*np.sin(2*np.pi*w*2.01*t)*np.exp(-t/.2)
    x+=lp(rng.standard_normal(len(t)),900)*np.exp(-t/.006)*.25; return x*np.minimum(1,t/.0015)*np.minimum(1,(d-t)/.02)*.6
def riser(d,c0=400,c1=9000):
    t=T(d); n=rng.standard_normal((len(t),2)); out=np.zeros_like(n); K=24; 
    for k in range(K):
        a,b=int(k*len(t)/K),int((k+1)*len(t)/K); out[a:b]=hp(lp(n,c0*(c1/c0)**(k/K)),250)[a:b]
    tone=np.sin(2*np.pi*np.cumsum(f(53)*2**(t/d*2))/SR)[:,None]*.12
    return (out*.35+tone)*((t/d)**2.2)[:,None]
def boom(d=2.2): t=T(d); return np.tanh(np.sin(2*np.pi*(34*t+30*.12*(1-np.exp(-t/.12))))*np.exp(-t/.7)*1.6)
def crash(d=2.4): t=T(d); return hp(rng.standard_normal((len(t),2))*np.exp(-t/.6)[:,None],3500)*.3
def tick(): t=T(.05); return np.sin(2*np.pi*2300*t)*np.exp(-t/.006)*.5
dr,mu,le,fx=bus(),bus(),bus(),bus(); kt=[]
K,C,H,HO,TK=kick(),clap(),hat(),hat(.11),tick()
def rclack(g=1.):   # (ep38) ratchet clack: a steel dog dropping onto a tooth: bright knock (1.7 + 4.1 kHz) + tiny noise tick
    t=T(.09); return (np.sin(2*np.pi*1700*t)*np.exp(-t/.012)+.5*np.sin(2*np.pi*4100*t)*np.exp(-t/.006)+hp(rng.standard_normal(len(t))*np.exp(-t/.004),3000)*.6)*.55*g
RCK=rclack()
def rhodes(m,d=.9):   # (ep41) electric piano: soft tine (FM 1:1 with a fast-decaying index) + bark on the attack + gentle tremolo
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t+1.3*np.exp(-t/.05)*np.sin(2*np.pi*w*t))*np.exp(-t/.6)+.18*np.sin(2*np.pi*w*7.1*t)*np.exp(-t/.02)
    x*=1+.12*np.sin(2*np.pi*4.2*t); return x*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.04)*.5
def banjo(m,d=.8):   # (ep42) plucked steel string (Karplus-Strong): bright twang that darkens as it rings, a tiny fret click on the attack
    n=int(d*SR); p=max(2,int(round(SR/f(m)))); buf=rng.uniform(-1,1,p); out=np.zeros(n)
    for i in range(n): out[i]=buf[i%p]; buf[i%p]=.5*(buf[i%p]+buf[(i+1)%p])*.996
    t=T(d)[:n]; out+=.3*hp(rng.standard_normal(n)*np.exp(-t/.003),2500); return out*np.minimum(1,(d-t)/.05)*.6
def musicbox(m,d=1.3):   # (ep43) music-box comb: bright steel tine (1x + 3x + 5.4x, fast-fading overtones), tiny mechanism click, long soft ring
    t=T(d); w=f(m); x=np.sin(2*np.pi*w*t)*np.exp(-t/.75)+.32*np.sin(2*np.pi*w*3.0*t)*np.exp(-t/.09)+.12*np.sin(2*np.pi*w*5.4*t)*np.exp(-t/.03)+.05*np.sin(2*np.pi*w*1.004*t)*np.exp(-t/1.1)
    x+=hp(rng.standard_normal(len(t)),4000)*np.exp(-t/.0015)*.2; return x*np.minimum(1,t/.001)*np.minimum(1,(d-t)/.05)*.55
def whistle(m,d=.5):   # (ep44) breathy whistle/flute: sine + a little 2x, slow vibrato that fades in, band of breath noise on the attack
    t=T(d); w=f(m)*(1+.006*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.15)); ph=2*np.pi*np.cumsum(w)/SR; x=np.sin(ph)+.18*np.sin(2*ph)+.05*np.sin(3*ph)
    br=hp(lp(rng.standard_normal(len(t)),f(m)*3),f(m)*.8)*(.35*np.exp(-t/.05)+.06); return (x*.9+br)*np.minimum(1,t/.018)*np.exp(-t/.9)*np.minimum(1,(d-t)/.03)*.5
WH={}
def vibes(m,d=1.1):   # (ep45) vibraphone: soft mallet (1x + 4x partial that fades fast), motor tremolo ~5.5 Hz, long soft ring
    t=T(d); tr=1+.28*np.sin(2*np.pi*5.5*t); y=(np.sin(2*np.pi*f(m)*t)*np.exp(-t/.55)+.35*np.sin(2*np.pi*f(m)*4*t)*np.exp(-t/.09)+.08*np.sin(2*np.pi*f(m)*10*t)*np.exp(-t/.02))*tr
    return np.tanh(y*np.minimum(1,t/.003)*1.2)*.5
VB={}
def vb(m):
    if m not in VB: VB[m]=vibes(m)
    return VB[m]
def wh(m):
    if m not in WH: WH[m]=whistle(m,B*.9)
    return WH[m]
MB={}
def mb(m):
    if m not in MB: MB[m]=musicbox(m)
    return MB[m]
BJ={}
def bj(m):
    if m not in BJ: BJ[m]=banjo(m)
    return BJ[m]
def shaker(): t=T(.06); return hp(rng.standard_normal(len(t))*np.exp(-t/.018)*np.minimum(1,t/.006),5000)*.5
SHK=shaker()
def chord(b): return CH[(b-I)%4]
def drop(b,big):
    t0=b*BAR; r,c=chord(b); h=HOOK[(b-I)%4]; h2=HOOK2[(b-I)%4]
    ks,cs={'four':((0,1,2,3),(1,3)),'half':((0,1.5,2.75),(2,)),'break':((0,.75,2.5),(1,3)),'gallop':((0,.5,2,2.5),(1,3)),'skip':((0,1.75,2.5),(1,3,3.5)),'twostep':((0,1.25,2.75),(1,3)),'stomp':((0,.5,2,3.25),(1,2.5,3)),'clock':((0,.75,1.5,2.5),(1,3)),'ratchet':((0,1.5,2.5),(1,3)),'bap':((0,.75,1.75,2.5),(1,3)),'campfire':((0,2,2.75),(1,3)),'halftime':((0,1.75,2.5),(2,)),'shuffle':((0,1.67,2.33),(1,3)),'spy':((0,1.5,2.5,3.75),(1,3))}[DR]   # (ep45) spy = surveillance groove: kick 1, and-of-2, and-of-3, the a-of-4; claps 2 + 4; ticking rim 8ths + an open hat on the a-of-2   # (ep44) shuffle = swung kettle-drum groove: kick 1, the last triplet of 2 and the swung and-of-3, claps 2 + 4 with ghost snares, triplet-swung hats   # (ep43) halftime = half-time groove: kick 1, the a-of-2 and the and-of-3, one fat snare on 3, 16th hats with a roll into the next bar   # (ep42) campfire = folk stomp-clap: stomp 1, 3 and the a-of-3, claps 2 + 4 doubled, a swung shaker on every 16th   # (ep41) bap = boom-bap: kick 1, a-of-1, a-of-2, and-of-3, snare 2 + 4, heavily swung hats   # (ep38) ratchet = kick 1, and-of-2, and-of-3 + a metal clack on every 8th (coaster lift hill)   # (ep37) clock = syncopated kick + ticking 16th rims (countdown feel)   # (ep34) twostep = UK-garage style: kick 1, the 'a' of 2, the 'a' of 3, swung hats   # (ep33) skip = kick on 1, the 'and' of 2 and 3.5; claps 2, 4 and a pickup   # (ep32) gallop = double kick on 1 and 3
    for q in ks: put(dr,K,t0+q*B,.95*PU); put(dr,np.sin(2*np.pi*f(r-12 if r>40 else r)*T(.22))*np.exp(-T(.22)/.09)*.55*(PU-1)*2,t0+q*B); kt.append(t0+q*B)
    for q in cs: put(dr,C,t0+q*B,.85)
    for q in range(4):
        put(dr,HO,t0+(q+.5)*B,.5,.15)
        for s in range(4): put(dr,H,t0+(q+s/4+(.07 if (s%2 and DR=='twostep') else .11 if (s%2 and DR=='bap') else .083 if (s%2 and DR=='shuffle') else 0))*B,.32 if s%2 else .45,(-1)**s*.35)
        if DR=='ratchet':
            for s in range(2): put(dr,RCK,t0+(q+s/2)*B,.55 if s==0 else .38,.25*(-1)**s)
        if DR=='campfire':
            for s in range(4): put(dr,SHK,t0+(q+s/4+(.09 if s%2 else 0))*B,.55 if s%2==0 else .3,.3*(-1)**s)
            if q in (1,3): put(dr,C,t0+(q+.03)*B,.45,.25)
        if DR=='shuffle': put(dr,C,t0+(q+.67)*B,.16 if q%2==0 else .1,-.2)
        if DR=='halftime' and q==3:
            for s in range(6): put(dr,H,t0+(q+.5+s/12)*B,.25+.05*s,.2*(-1)**s)
            put(dr,C,t0+(q+.75)*B,.3)
        if DR=='spy':
            put(dr,TK,t0+(q+.5)*B,.42,.35*(-1)**q)
            if q==1: put(dr,HO,t0+(q+.75)*B,.35,-.2)
        if DR=='clock':
            for s in range(4): put(dr,TK,t0+(q+s/4)*B,.5 if s==0 else .28,.4*(-1)**s)
    for s in range(8):      # driving octave bass, pushed off the kick
        d=B*.46; x=saw(f(r),T(d))*.6+np.sin(2*np.pi*f(r)*T(d))*.9+.35*saw(f(r+12)*1.004,T(d)); x=np.tanh(lp(x,900 if not big else 1300)*1.4)*env(len(x),.004,.2,.6,.02); put(mu,x,t0+s*B/2,.50 if s%2 else .34)
    for s in (0,1.5,3):     # chord stabs
        for m in c: x=sup(m,B*.9,5,.14,3800 if not big else 5200); put(mu,x*env(len(x),.004,.16,.25,.05)[:,None],t0+s*B,.17)
    for m in c+[c[0]+12]: x=sup(m,BAR,5,.18,2200); put(mu,x*env(len(x),.05,1,.8,.08)[:,None],t0,.07 if not big else .11)
    for s,m in enumerate(h):
        if m:
            put(le,(vb(m)*1.4 if LEAD=='vibes' else wh(m)*1.3 if LEAD=='whistle' else mb(m)*1.35 if LEAD=='musicbox' else bj(m)*1.4 if LEAD=='banjo' else rhodes(m)*1.3 if LEAD=='rhodes' else kalimba(m)*1.35 if LEAD=='kalimba' else glass(m,.6)*1.3 if LEAD=='glass' else square(m,B*.48)*1.25 if LEAD=='square' else piano(m,.7)*1.2 if LEAD=='piano' else marimba(m)*1.25 if LEAD=='marimba' else brass(m,B*.46)*1.3 if LEAD=='brass' else pluck(m,.5,1.0 if LEAD=='bell' else 2.4)),t0+s*B/2,.62,-.1); x=sup(m,B*.48,5,.1,5000 if big else 3200); put(le,x*env(len(x),.004,.12,.5,.03)[:,None],t0+s*B/2,.24 if not big else .32)
            if big and h2[s]: put(le,pluck(h2[s],.45,.7),t0+s*B/2,.26,.35)
    if (b-I)%4==3:          # fill at the end of every 4 bars
        for s in range(4): put(dr,C,t0+(3+s/4)*B,.35+.12*s)
def quiet(b,g=1.,pad=True):
    t0=b*BAR; r,c=CH[b%4] if b<I else chord(b)
    for q in range(4): put(fx,TK,t0+q*B,.35,.3*(-1)**q)
    if pad:
        for m in c: x=sup(m-12,BAR,5,.12,900); put(mu,x*env(len(x),.25,1,.9,.2)[:,None],t0,.16)
        x=np.sin(2*np.pi*f(r)*T(BAR)); put(mu,x*env(len(x),.1,1,.9,.1),t0,.22)
# --- arrangement -------------------------------------------------
SEC=[]; b0=I
for k,n in G['sections']: SEC.append((k,b0,b0+n)); b0+=n
OUT=b0; assert OUT<N, f'sections end at bar {OUT} but the video has {N} bars: shorten the sections so the outro covers the question'
QUIET=[(0,I)]+[(a,b) for k,a,b in SEC if k=='quiet']; HITS=[I]+[b for k,a,b in SEC if k=='quiet']
for a,b in QUIET:
    for q in range(a,b):
        quiet(q)
        for s,m in enumerate(HOOK[q%4 if a==0 else (q-I)%4]):
            if m and not(q==b-1 and s>5): put(le,vb(m)*1.25 if LEAD=='vibes' else mb(m)*1.2 if LEAD=='musicbox' else wh(m)*1.1 if LEAD=='whistle' else piano(m),q*BAR+s*B/2,.62,-.15)
    n=min(b-a,2.6 if a else 1.35)*BAR; put(fx,riser(n),b*BAR-n-.10,.95)
    if a and b-a>=3:
        for i in range(28): put(dr,C,(b-2)*BAR+i*(2*BAR-.25)/28,.08+.4*(i/28)**2)
for k,a,b in SEC:
    if k!='quiet':
        for q in range(a,b): drop(q,k=='big')
t0=OUT*BAR; r,c=chord(OUT)
for n in c+[c[0]+12]: put(le,piano(n,3.4),t0,.55)
put(mu,np.sin(2*np.pi*f(r)*T(3))*np.exp(-T(3)/1.1),t0,.5)
for q in range(OUT,N):                                   # soft bed so the question never sits in silence
    if q>OUT: quiet(q,pad=True)
    for s,m in enumerate(HOOK[(q-I)%4]):
        if m and q>OUT and s%2==0 and q<N-1: put(le,piano(m,2.2),q*BAR+s*B/2,.34)
def subdrop(d=1.4): t=T(d); return np.sin(2*np.pi*np.cumsum(62*np.exp(-t/.5)+32)/SR)*np.exp(-t/.55)*np.minimum(1,t/.004)
for b in HITS: put(fx,boom(),b*BAR,.78*PU); put(fx,crash(),b*BAR,.85*PU); put(fx,subdrop(),b*BAR,.7*PU)
for k,a,b in SEC:
    if k=='big' and a not in HITS: put(fx,boom(),a*BAR,.45); put(fx,crash(),a*BAR,.5)
def ping(w=2700): t=T(.7); return sum(np.sin(2*np.pi*w*k*t)*np.exp(-t*(7+3*i)) for i,k in enumerate((1,1.51,2.27)))*.25
FALL=np.zeros((L,2))
for x in G.get('fx',[]):
    if x[0]=='ping': put(fx,ping(2300+1200*rng.random()),x[1],.55,.3)
    elif x[0]=='boom': put(fx,boom(1.2),x[1],.5)
    elif x[0]=='ding':   # (ep28) appliance bell: bright struck bar, long ring
        t=T(2.4); w=f(88+X); y=sum(a*np.sin(2*np.pi*w*k*t)*np.exp(-t*dd) for a,k,dd in ((1,1,1.6),(.5,2.76,3.5),(.25,5.4,6),(.12,8.9,9)))*np.minimum(1,t/.002); put(fx,y*.32,x[1],.9,.2)
    elif x[0]=='hum':    # (ep28) electrical hum + fan that grows, stops dead at the end (e.g. microwave / transformer)
        d=x[2]-x[1]; t=T(d); g=(.35+.65*(t/d)**1.2); h=sum(np.sign(np.sin(2*np.pi*100*k*t))*(.5**k) for k in (1,2,3))*.06+np.sin(2*np.pi*50*t)*.08
        fan=lp(hp(rng.standard_normal(len(t)),300),1800)*.05*(1+.3*np.sin(2*np.pi*6*t)); y=lp(h,1400)+fan; y=(y*g); y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); FALL[i:i+len(y)]+=np.stack([y,y],1)*.9
    elif x[0]=='clatter':  # (ep29) escalator: motor hum + steps clacking past the comb, growing, stops dead at the end (put the end on the cut to black)
        d=x[2]-x[1]; t=T(d); g=(.4+.6*(t/d)**1.3); y=lp(np.sin(2*np.pi*55*t)+.5*np.sign(np.sin(2*np.pi*110*t))*.3,700)*.07
        tk=np.zeros(len(t)); per=x[3] if len(x)>3 else .23; ck=np.sin(2*np.pi*1700*T(.03))*np.exp(-T(.03)/.005)+.6*hp(rng.standard_normal(len(T(.03))),2500)*np.exp(-T(.03)/.004)
        for j in range(int(d/per)):
            i=int((j*per+.01*rng.random())*SR); n=min(len(ck),len(tk)-i); tk[i:i+n]+=ck[:n]*(.7+.3*rng.random())*(1 if j%2 else .7)
        y=(y+tk*.22)*g; y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); FALL[i:i+len(y)]+=np.stack([y,y],1)*.9
    elif x[0]=='steam':    # (ep30) relief valve / steam jet: sharp pop, then a hiss that rises fast and fades out by the end time
        d=x[2]-x[1]; t=T(d); n=rng.standard_normal(len(t)); e=np.minimum(1,t/.03)*np.exp(-np.maximum(0,t-.25)/(d*.45))
        y=hp(lp(n,9000),1800)*e*.32+hp(n,5000)*e*.12; pp=np.sin(2*np.pi*900*T(.06))*np.exp(-T(.06)/.01); y[:len(pp)]+=pp*.6
        y[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR)); i=int(x[1]*SR); FALL[i:i+len(y)]+=np.stack([y,y[::-1]*0+y],1)*.9
    elif x[0]=='cork':     # (ep31) champagne cork pop: hollow 'thoop' + transient + a short fizz after; ["cork",sec(,gain)]
        t=T(.9); fr=900*np.exp(-t/.012)+260; y=np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t/.035)*.9+hp(rng.standard_normal(len(t)),1500)*np.exp(-t/.006)*.7
        y+=hp(lp(rng.standard_normal(len(t)),11000),4000)*np.minimum(1,t/.05)*np.exp(-t/.3)*.12; g=x[2] if len(x)>2 else 1; i=int(x[1]*SR); n=min(len(y),L-i); pn=(rng.random()-.5)*.8
        FALL[i:i+n]+=np.stack([y[:n]*(1-pn*.5),y[:n]*(1+pn*.5)],1)*.95*g
    elif x[0]=='shatter':  # (ep31) glass breaking: noise crack + a shower of bright tinkles; ["shatter",sec(,gain)]
        t=T(1.4); y=hp(rng.standard_normal(len(t)),2500)*np.exp(-t/.05)*.8; g=x[2] if len(x)>2 else 1
        for j in range(26):
            o=.01+.5*rng.random()**1.6; w=3000+5000*rng.random(); k=int(o*SR); tt=T(.25); y[k:k+len(tt)]+=np.sin(2*np.pi*w*tt)*np.exp(-tt/.03)*.22*(1-o)
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.8*g
    elif x[0]=='bonk':     # (ep31) a cork knocking into someone / something solid: hollow low knock; ["bonk",sec]
        t=T(.35); y=np.sin(2*np.pi*np.cumsum(190+260*np.exp(-t/.01))/SR)*np.exp(-t/.06)+hp(rng.standard_normal(len(t)),1200)*np.exp(-t/.004)*.6; i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.95
    elif x[0]=='clink':    # (ep31) small metal tap (wire / cap); ["clink",sec]
        t=T(.4); y=sum(np.sin(2*np.pi*w*t)*np.exp(-t*d) for w,d in ((2100,14),(3350,20),(5200,30)))*.25; i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.8
    elif x[0]=='road':     # (ep32) motorway cabin: tyre roar + wind that grows, stops dead at the end (put the end on the cut to black); ["road",t0,t1]
        d=x[2]-x[1]; t=T(d); g=(.55+.45*(t/d)); n=rng.standard_normal(len(t)); y=lp(n,380,3)*.9+hp(lp(n,2600),700)*.18*(1+.4*np.sin(2*np.pi*.7*t))
        y=y/np.abs(y).max()*.5*g; y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); FALL[i:i+len(y)]+=np.stack([y,y[::-1]*0+y],1)*.8
    elif x[0]=='slam':     # (ep32) a car bonnet slamming into the windscreen: low metal thump + panel clang + glass crack; ["slam",sec(,gain)]
        t=T(1.2); y=np.sin(2*np.pi*np.cumsum(60+120*np.exp(-t/.02))/SR)*np.exp(-t/.14)*1.1+sum(np.sin(2*np.pi*w*t)*np.exp(-t*dd) for w,dd in ((410,9),(630,12),(1180,16)))*.25
        y+=hp(rng.standard_normal(len(t)),2200)*np.exp(-t/.03)*.6; g=x[2] if len(x)>2 else 1
        for j in range(10): o=.02+.25*rng.random(); k=int(o*SR); tt=T(.06); y[k:k+len(tt)]+=hp(rng.standard_normal(len(tt)),3000)*np.exp(-tt/.008)*.3
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.9*g
    elif x[0]=='skid':     # (ep32) tyres skidding under hard braking: squeal that slides down and fades; ["skid",t0,t1]
        d=x[2]-x[1]; t=T(d); fr=1150-260*(t/d); y=np.sin(2*np.pi*np.cumsum(fr+30*np.sin(2*np.pi*13*t))/SR)*.35+hp(rng.standard_normal(len(t)),1500)*.12
        y*=np.minimum(1,t/.05)*(1-(t/d)**2); i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.6
    elif x[0]=='latch':    # (ep32) a latch / safety hook snapping into place: short metal click + low knock; ["latch",sec]
        t=T(.35); y=sum(np.sin(2*np.pi*w*t)*np.exp(-t*dd) for w,dd in ((1800,40),(2900,55)))*.35+np.sin(2*np.pi*np.cumsum(140+200*np.exp(-t/.01))/SR)*np.exp(-t/.05)*.7
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.9
    elif x[0]=='creak':    # (ep33) a chair tipping: woody/metal creak that groans up in pitch; ["creak",t0,t1]
        d=x[2]-x[1]; t=T(d); fr=95+70*(t/d)+12*np.sin(2*np.pi*3.1*t); y=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))*(.5+.5*np.sin(2*np.pi*23*t)**2)
        y=lp(hp(y,300),2600)*.16*np.minimum(1,t/.08)*np.minimum(1,(d-t)/.08); i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.9
    elif x[0]=='splash':   # (ep33) a mug of coffee splashing: wet burst + droplets; ["splash",sec(,gain)]
        t=T(.8); y=lp(hp(rng.standard_normal(len(t)),500),5000)*np.exp(-t/.09)*.7; g=x[2] if len(x)>2 else 1
        for j in range(14): o=.03+.5*rng.random(); k=int(o*SR); tt=T(.05); y[k:k+len(tt)]+=np.sin(2*np.pi*(900+900*rng.random())*tt)*np.exp(-tt/.01)*.18
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.9*g
    elif x[0]=='clunk':    # (ep33) a heavy test weight set down: dull metal clunk; ["clunk",sec]
        t=T(.5); y=np.sin(2*np.pi*np.cumsum(90+160*np.exp(-t/.015))/SR)*np.exp(-t/.09)+sum(np.sin(2*np.pi*w*t)*np.exp(-t*dd) for w,dd in ((520,18),(870,25)))*.2
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.85
    elif x[0]=='river':    # (ep37) river pouring into a car: low roar + gurgle bubbles, swells, stops dead at the end; ["river",t0,t1]
        d=x[2]-x[1]; t=T(d); n=rng.standard_normal(len(t)); g=.55+.45*np.minimum(1,t/1.2)
        y=lp(n,420,2)*1.0+hp(lp(n,2400),600)*.22*(1+.5*np.sin(2*np.pi*1.7*t))
        for j in range(int(d*9)):
            o=rng.random()*d; k=int(o*SR); tt=T(.08); fr=300+500*rng.random(); y[k:k+len(tt)]+=np.sin(2*np.pi*np.cumsum(fr*(1+3*tt))/SR)[:len(y)-k]*np.exp(-tt/.02)[:len(y)-k]*.35
        y=y/np.abs(y).max()*.55*g*np.minimum(1,t/.02); y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); n2=min(len(y),L-i); FALL[i:i+n2]+=np.stack([y[:n2],np.roll(y,200)[:n2]],1)*.85
    elif x[0]=='crack':    # (ep37) laminated glass crazing: sharp crack + a few creaking ticks, no falling shower; ["crack",sec(,gain)]
        t=T(.7); y=hp(rng.standard_normal(len(t)),1800)*np.exp(-t/.012)*.9+np.sin(2*np.pi*np.cumsum(240+400*np.exp(-t/.01))/SR)*np.exp(-t/.05)*.5; g=x[2] if len(x)>2 else 1
        for j in range(7): o=.03+.4*rng.random(); k=int(o*SR); tt=T(.02); y[k:k+len(tt)]+=hp(rng.standard_normal(len(tt)),3500)*np.exp(-tt/.003)*.35
        i=int(x[1]*SR); n=min(len(y),L-i); FALL[i:i+n]+=np.stack([y[:n],y[:n]],1)*.85*g
    elif x[0]=='gale':     # (ep34) a winter gale howling through an open door: roar + whistle that swells, stops dead at the end (cut to black); ["gale",t0,t1]
        d=x[2]-x[1]; t=T(d); n=rng.standard_normal(len(t)); g=(.6+.4*np.sin(np.pi*np.minimum(1,t/d*1.3)))
        y=lp(n,500,2)*.8+hp(lp(n,3000),900)*.25*(1+.5*np.sin(2*np.pi*.9*t)); y+=np.sin(2*np.pi*np.cumsum(620+180*np.sin(2*np.pi*.37*t)+90*np.sin(2*np.pi*1.3*t))/SR)*.05
        y=y/np.abs(y).max()*.55*g*np.minimum(1,t/.03); y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); n2=min(len(y),L-i); FALL[i:i+n2]+=np.stack([y[:n2],np.roll(y,300)[:n2]],1)*.85
    elif x[0]=='decomp':   # (ep36) cabin decompression: a hard bang, then a roaring rush of air that thins out, stops dead at the end; ["decomp",t0,t1]
        d=x[2]-x[1]; t=T(d); n=rng.standard_normal(len(t)); g=np.exp(-t/(d*.8))*.7+.3
        y=lp(n,700,2)*1.0+hp(lp(n,5000),1200)*.35; y=y/np.abs(y).max()*.6*g*np.minimum(1,t/.004); y+=np.tanh(np.sin(2*np.pi*(40*t+25*.1*(1-np.exp(-t/.1))))*np.exp(-t/.35)*2)*.9
        y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); n2=min(len(y),L-i); FALL[i:i+n2]+=np.stack([y[:n2],np.roll(y,250)[:n2]],1)*.8
    elif x[0]=='clack':    # (ep38) the anti-rollback dog slamming into a tooth: big metal clack + low thud + ring; ["clack",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(1.2); y=np.zeros(len(t)); c=rclack(2.0); y[:len(c)]+=c; y+=np.sin(2*np.pi*70*t)*np.exp(-t/.09)*.9+np.sin(2*np.pi*930*t)*np.exp(-t/.35)*.18; put(fx,y*g,x[1],.9)
    elif x[0]=='snap':     # (ep38) a lift chain snapping: sharp crack + a rattle of links whipping away; ["snap",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(1.0); y=hp(rng.standard_normal(len(t))*np.exp(-t/.02),1500)*1.2+np.sin(2*np.pi*2600*t)*np.exp(-t/.05)*.5
        for i in range(14): c=rclack(.5*(1-i/14)); j=int((.05+i*.045+.01*rng.random())*SR); y[j:j+len(c)]+=c[:max(0,len(y)-j)]
        put(fx,y*g,x[1],.9)
    elif x[0]=='rollback': # (ep38) a coaster train rolling backwards: wheel rumble + rail hum that speeds up, stops dead at the end; ["rollback",t0,t1]
        d=x[2]-x[1]; t=T(d); sp=(t/d)**1.5; ph=np.cumsum(30+90*sp)/SR; nn=rng.standard_normal(len(t)); y=lp(nn,300)*(.3+.6*sp)+lp(nn,1400)*.5*sp+np.sin(2*np.pi*ph*3)*.25*sp
        clk=np.zeros(len(t)); tt=0.
        while tt<d-.05: j=int(tt*SR); c=rclack(.35); clk[j:j+len(c)]+=c[:max(0,len(clk)-j)]; tt+=.32/(1+5*(tt/d)**1.5)
        put(fx,(y*.5+clk)*np.minimum(1,t/.05),x[1],.8)
    elif x[0]=='rumble':
        d=x[2]-x[1]; t=T(d); g=(t/d)**1.3; rb=lp(rng.standard_normal((len(t),2)),110,3); rb/=np.abs(rb).max(); fall=rb*(.35+.9*g)[:,None]
        gr=np.sin(2*np.pi*np.cumsum(70+45*np.sin(2*np.pi*.6*t)+60*g+14*np.sin(2*np.pi*7*t))/SR); gr=lp(np.sign(gr)*np.abs(gr)**.4,900)*(.10+.16*g)*(.6+.4*np.sin(2*np.pi*1.1*t)); fall+=gr[:,None]
        fall[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR))[:,None]; i=int(x[1]*SR); FALL[i:i+len(fall)]+=fall*.5
    elif x[0]=='spin':     # (ep40) washing machine drum at full spin: motor whine + drum rumble + a thumping wobble, stops dead at the end (cut to black); ["spin",t0,t1]
        d=x[2]-x[1]; t=T(d); nn=rng.standard_normal(len(t)); wob=.6+.4*np.sin(2*np.pi*(26.6/2)*t)
        y=np.sin(2*np.pi*np.cumsum(820+60*np.sin(2*np.pi*.4*t))/SR)*.10+np.sin(2*np.pi*np.cumsum(1640+90*np.sin(2*np.pi*.4*t))/SR)*.04+lp(nn,220,2)*.9*wob+hp(lp(nn,3000),900)*.18
        y=y/np.abs(y).max()*.6*np.minimum(1,t/.05); y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); i=int(x[1]*SR); n2=min(len(y),L-i); FALL[i:i+n2]+=np.stack([y[:n2],np.roll(y,150)[:n2]],1)*.8
    elif x[0]=='slap':     # (ep40) a wet towel slapping into someone: wet smack (noise burst + low thud) and drips; ["slap",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.6); y=lp(hp(rng.standard_normal(len(t)),700),6000)*np.exp(-t/.025)*1.1+np.sin(2*np.pi*95*t)*np.exp(-t/.06)*.8
        for j in range(8): k=int((.06+.06*j+.03*rng.random())*SR); tt=T(.03); y[k:k+len(tt)]+=np.sin(2*np.pi*(900+900*rng.random())*tt)*np.exp(-tt/.006)*.25
        put(fx,y*g,x[1],.9,.15)
    elif x[0]=='strike':   # (ep42) a match struck: a short gritty scrape, then the head flaring (hiss + soft whump); ["strike",sec(,gain(,flare 0/1))]
        g=x[2] if len(x)>2 else 1.; t=T(.16); scr=hp(rng.standard_normal(len(t)),1800)*np.sin(np.pi*t/.16)*(.6+.4*np.sin(2*np.pi*90*t))*.7; put(fx,np.stack([scr,scr],1)*g,x[1],1.)
        if len(x)<4 or x[3]: t=T(1.1); fl=hp(rng.standard_normal(len(t)),700)*np.exp(-t/.25)*np.minimum(1,t/.02)*.55+np.sin(2*np.pi*(70*t-20*t*t))*np.exp(-t/.12)*.5; fl=lp(fl,5000); put(fx,np.stack([fl,fl*.9],1)*g,x[1]+.12,1.)
    elif x[0]=='flare':    # (ep42) a flame whooshing up (pocket / campfire): airy roar that swells and settles; ["flare",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(1.6); w=lp(hp(rng.standard_normal(len(t)),300),2500)*(np.minimum(1,t/.06)*np.exp(-t/.5))*.8+np.sin(2*np.pi*55*t)*np.exp(-t/.2)*.4; put(fx,np.stack([w,w*.92],1)*g,x[1],1.)
    elif x[0]=='crackle':  # (ep42) campfire crackle bed: random wood pops over a soft roar, stops dead at the end; ["crackle",t0,t1(,gain)]
        g=x[3] if len(x)>3 else 1.; d=x[2]-x[1]; t=T(d); bed=lp(rng.standard_normal(len(t)),900)*.12; 
        for k in range(int(d*9)):
            i=int(rng.uniform(0,len(t)-2000)); u=np.arange(1500)/SR; bed[i:i+1500]+=hp(rng.standard_normal(1500),1500)*np.exp(-u/.004)*rng.uniform(.2,.9)
        put(fx,np.stack([bed,bed[::-1]*.0+bed],1)*g,x[1],1.)
    elif x[0]=='arc':      # (ep41) electrical arc: a snapping crackle burst (random clicks + buzz) that dies away; ["arc",sec(,dur(,gain))]
        d=x[2] if len(x)>2 else .6; g=x[3] if len(x)>3 else 1.; t=T(d); y=np.sign(np.sin(2*np.pi*100*t))*.08*np.exp(-t/(d*.5)); k=0.
        while k<d*.85: j=int(k*SR); tt=T(.012); y[j:j+len(tt)]+=hp(rng.standard_normal(len(tt)),2000)[:len(y)-j]*np.exp(-tt/.002)[:len(y)-j]*(.9*np.exp(-k/d*2)); k+=.004+.03*rng.random()
        y+=hp(rng.standard_normal(len(t)),4000)*np.exp(-t/.03)*.6; put(fx,y*g,x[1],.85,.2)
    elif x[0]=='fuse':     # (ep41) a cartridge fuse blowing: small sharp pop + a tick of glassy tinkle; ["fuse",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.5); y=hp(rng.standard_normal(len(t)),1500)*np.exp(-t/.006)*1.1+np.sin(2*np.pi*np.cumsum(1400*np.exp(-t/.01)+300)/SR)*np.exp(-t/.03)*.5
        y+=np.sin(2*np.pi*4200*t)*np.exp(-t/.04)*.12; put(fx,y*g,x[1],.9)
    elif x[0]=='boil':     # (ep44) kettle at a rolling boil: low roar + bubbling pops + a rising hiss, swells in and stops dead at the end; ["boil",t0,t1(,gain)]
        g=x[3] if len(x)>3 else 1.; d=x[2]-x[1]; t=T(d); nn=rng.standard_normal(len(t)); y=lp(nn,380,2)*.8+hp(lp(nn,6000),2500)*.16*(1+.3*np.sin(2*np.pi*.8*t))
        for j in range(int(d*40)):
            k=int(rng.random()*(len(t)-3000)); tt=T(.05); y[k:k+len(tt)]+=np.sin(2*np.pi*np.cumsum((250+600*rng.random())*(1+4*tt))/SR)*np.exp(-tt/.01)*.35
        y=y/np.abs(y).max()*.55*np.minimum(1,t/.25); y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); put(fx,np.stack([y,np.roll(y,180)],1)*g,x[1],.8)
    elif x[0]=='hiss':     # (ep45) gas escaping from an unlit hob: steady thin hiss (band noise 2.5-9 kHz) with a faint flutter, fades in, stops dead at the end; ["hiss",t0,t1(,gain)]
        g=x[3] if len(x)>3 else 1.; d=x[2]-x[1]; t=T(d); y=lp(hp(rng.standard_normal(len(t)),2500),9000)*(1+.15*np.sin(2*np.pi*7*t))*np.minimum(1,t/.4)*.5; y[-int(.02*SR):]*=np.linspace(1,0,int(.02*SR)); put(fx,np.stack([y,np.roll(y,90)],1)*g,x[1],.8)
    elif x[0]=='whoomph':  # (ep45) gas lighting all at once: a deep soft whump + a roaring flare of air that dies away; ["whoomph",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(1.8); w=np.sin(2*np.pi*np.cumsum(90*np.exp(-t/.08)+38)/SR)*np.exp(-t/.25)*1.1+lp(hp(rng.standard_normal(len(t)),150),3000)*np.minimum(1,t/.02)*np.exp(-t/.45)*.9; w=np.tanh(w*1.3); put(fx,np.stack([w,w*.95],1)*g,x[1],1.)
    elif x[0]=='sniff':    # (ep45) two quick sniffs: short airy noise bursts through the nose; ["sniff",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.18); b1=lp(hp(rng.standard_normal(len(t)),1200),5000)*np.sin(np.pi*t/.18)**2*.6
        for k in (0,.26): put(fx,np.stack([b1,b1],1)*g,x[1]+k,.9)
    elif x[0]=='click':    # (ep44) a kettle switch snapping off: hard plastic thock + a short spring ring; ["click",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.4); y=hp(rng.standard_normal(len(t)),1200)*np.exp(-t/.004)*.9+np.sin(2*np.pi*np.cumsum(300+900*np.exp(-t/.006))/SR)*np.exp(-t/.03)*.8+np.sin(2*np.pi*2400*t)*np.exp(-t/.06)*.12
        put(fx,np.stack([y,y],1)*g,x[1],.95)
    elif x[0]=='chirp':    # (ep43) smoke alarm low-battery chirp: one short harsh piezo beep (~3.2 kHz square, 0.09 s); ["chirp",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.12); y=np.sign(np.sin(2*np.pi*3200*t))*.5+np.sin(2*np.pi*6400*t)*.15; y=lp(y,9000)*np.minimum(1,t/.003)*np.where(t<.09,1,np.exp(-(t-.09)/.008)); put(fx,np.stack([y,y],1)*g,x[1],.9)
    elif x[0]=='beep':     # (ep43) smoke alarm test beep: two loud piezo beeps (0.22 s each); ["beep",sec(,gain)]
        g=x[2] if len(x)>2 else 1.; t=T(.6); y=np.sign(np.sin(2*np.pi*3100*t))*.45*((t<.22)|((t>.32)&(t<.54))); y=lp(y,8000); put(fx,np.stack([y,y],1)*g,x[1],.8)
    elif x[0]=='rewind':   # (ep40) tape rewind: fast falling chirps + hiss, like a VHS scrubbing back; ["rewind",t0,t1]
        d=x[2]-x[1]; t=T(d); y=hp(rng.standard_normal(len(t)),2500)*.12; k=0.
        while k<d-.03: j=int(k*SR); tt=T(.05); y[j:j+len(tt)]+=np.sin(2*np.pi*np.cumsum(2600*np.exp(-tt/.02)+500)/SR)[:len(y)-j]*np.exp(-tt/.02)[:len(y)-j]*.5; k+=.045
        put(fx,y*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.03),x[1],.8)
# sidechain, reverb, glue
sc=np.ones(L); tt=np.arange(int(.3*SR))/SR; duck=1-.72*np.exp(-tt/.09)
for t in kt: i=int(t*SR); n=min(len(duck),L-i); sc[i:i+n]=np.minimum(sc[i:i+n],duck[:n])
mu*=sc[:,None]; le*=(0.45+.55*sc)[:,None]
ir=rng.standard_normal((int(1.9*SR),2))*np.exp(-np.arange(int(1.9*SR))/SR/.42)[:,None]; ir=hp(lp(ir,6500),250); ir/=np.sqrt((ir**2).sum(0))
def rev(x,g): return np.stack([fftconvolve(x[:,k],ir[:,k])[:L] for k in(0,1)],1)*g
d=int(B*.75*SR); ec=np.zeros_like(le); ec[d:]=le[:-d]*.28; ec[2*d:]+=le[:-2*d,::-1]*.14
mix=dr+mu+hp(le+ec,160)+fx+rev(le,.30)+rev(fx,.12)+rev(mu,.08)
for b in HITS:               # hard gap just before each hit
    i=int(b*BAR*SR); n=int(.10*SR); mix[i-n:i]*=np.linspace(.35,0,n)[:,None]
mix=hp(mix,28)*.62
for a,b in QUIET: mix[int(a*BAR*SR):int(b*BAR*SR)]*=.72
mix=np.tanh(mix*1.05)/1.05; mix+=FALL*.42; e=int((N*BAR)*SR); mix=mix[:e]; k=int(.5*SR); mix[-k:]*=np.linspace(1,0,k)[:,None]
mix/=np.abs(mix).max()/.93; wavfile.write('track.wav',SR,(mix*32767).astype(np.int16))
print('track.wav',round(N*BAR,2),'s; hits at',[round(b*BAR,2) for b in HITS])
