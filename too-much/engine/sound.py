"""Synth sound effects + pizzicato score. In mix.py:  from sound import *; S=Mix(END, VO, EP) ; S.fx(at,sound,gain) ; S.sec(a,b,'bounce'|'tip'|'panic',step) ; S.m(at,sting([...]),gain) ; S.write()"""
import numpy as np, soundfile as sf, json, librosa, math, random, subprocess, os
import scipy.signal as sg
from scipy.signal import butter,sosfilt,lfilter
SR=48000; rng=np.random.default_rng(5)
def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype="band", fs=SR, output="sos"), x).astype(np.float32)
def lp(x, hi, order=2):
    return sosfilt(butter(order, hi, btype="low", fs=SR, output="sos"), x).astype(np.float32)
def env(L, a, d):
    t = np.arange(L) / SR; return (np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)).astype(np.float32)
def tt(s): return np.arange(int(s * SR)) / SR


def click(): x = rng.standard_normal(int(0.004 * SR)).astype(np.float32); return bp(x, 1500, 7000) * env(len(x), 0.0002, 0.0012) * 3
def pop():
    t = tt(0.12); f = 900 * np.exp(-t * 18) + 280; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.04)).astype(np.float32)
def thud(f=55, d=0.25):
    t = tt(d * 2.5); s = np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 20))) * env(len(t), 0.002, d)
    nz = lp(rng.standard_normal(len(t)).astype(np.float32), 900) * env(len(t), 0.001, 0.05)
    return (s + 0.8 * nz).astype(np.float32)
def plop():
    t = tt(0.15); f = 260 * np.exp(-t * 10) + 120
    return (0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.05) + 0.4 * bp(rng.standard_normal(len(t)).astype(np.float32), 300, 2500) * env(len(t), 0.001, 0.02)).astype(np.float32)
def munch():
    out = np.zeros(int(0.32 * SR), np.float32)
    for i in range(3):
        x = bp(rng.standard_normal(int(0.07 * SR)).astype(np.float32), 600, 4500) * env(int(0.07 * SR), 0.003, 0.025)
        a = int(i * 0.09 * SR); out[a:a + len(x)] += x * (1 - 0.2 * i)
    return out * 1.6
def whoosh(d=0.6, up=True):
    L = int(d * SR); x = rng.standard_normal(L).astype(np.float32); y = np.zeros(L, np.float32)
    for i, (lo, hi) in enumerate([(300, 900), (800, 2500), (2000, 6000)]):
        e = np.sin(np.linspace(0, np.pi, L)) ** 2 * (np.linspace(0.4, 1, L) if up else np.linspace(1, 0.4, L))
        y += bp(x, lo, hi) * e * (0.6 if i else 1.0)
    return y * 1.4
def rewind(d=1.1):
    t = tt(d); f = 2200 + 900 * np.sin(2 * np.pi * 7 * t) + 1400 * t / d
    s = 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.8 * bp(rng.standard_normal(len(t)).astype(np.float32), 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t))
    return (s * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.1)).astype(np.float32)
def heart():
    out = np.zeros(int(0.6 * SR), np.float32)
    for at, g in ((0, 1.0), (0.22, 0.7)):
        x = thud(48, 0.09); a = int(at * SR); out[a:a + len(x)] += g * x[:len(out) - a]
    return out * 1.3
def flush(d=1.3):
    t = tt(d); x = rng.standard_normal(len(t)).astype(np.float32)
    y = bp(x, 200, 1800) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + 5 * t / d) * t)) * np.sin(np.pi * t / d) ** 0.7
    return y * 1.5
def rumble(d):
    t = tt(d); return (lp(rng.standard_normal(len(t)).astype(np.float32), 120, 4) * 2.2 * np.sin(np.pi * np.minimum(1, t / d)) ** 0.5).astype(np.float32)
def tick(): x = rng.standard_normal(int(0.012 * SR)).astype(np.float32); return bp(x, 2500, 6000) * env(len(x), 0.0005, 0.003) * 1.5


hz=lambda m:440*2**((m-69)/12)
def pizz(m,d=.5,b=.5):
    f=hz(m); N=int(SR/f); L=int(d*SR); x=np.zeros(L); x[:N]=lp(rng.uniform(-1,1,N).astype(np.float32),2600+m*25,2); a=np.zeros(N+2); a[0]=1; a[N]=-.5*.992; a[N+1]=-.5*.992
    y=lfilter([1],a,x); return (y/np.abs(y).max()*np.exp(-np.arange(L)/SR*4)).astype(np.float32)
def xyl(m,d=.35): t=np.arange(int(d*SR))/SR; f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*14)+.35*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*40)).astype(np.float32)
def tuba(m,d=.3): t=np.arange(int(d*SR))/SR; f=hz(m); y=sum(np.sin(2*np.pi*f*k*t)/k**1.3 for k in range(1,7)); return (y*np.minimum(1,t/.02)*np.exp(-t*5)*.5).astype(np.float32)
def shak(): x=rng.standard_normal(int(.06*SR)).astype(np.float32); return bp(x,5000,11000)*np.exp(-np.arange(len(x))/SR*60).astype(np.float32)
def sting(ms,d=1.2): t=np.arange(int(d*SR))/SR; return sum(sum(np.sin(2*np.pi*hz(m)*k*t*(1+.002*j))/k for k in range(1,9)) for j,m in enumerate(ms)).astype(np.float32)*np.minimum(1,t/.01).astype(np.float32)*np.exp(-t*2.5).astype(np.float32)*.12
def boing(d=.6): t=np.arange(int(d*SR))/SR; f=170+190*t/d+45*np.sin(2*np.pi*13*t); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4)).astype(np.float32)
def groan(d,f0=70): t=np.arange(int(d*SR))/SR; f=f0*(1+.35*np.sin(2*np.pi*2.3*t)+.2*np.sin(2*np.pi*5.7*t)); p=np.cumsum(f)/SR; s=sg.sawtooth(2*np.pi*p)*(.6+.4*np.sin(2*np.pi*21*t)); return lp(s.astype(np.float32),420,3)*np.sin(np.pi*t/d).astype(np.float32)**.5*1.4
def burp(d=.42): t=np.arange(int(d*SR))/SR; f=105-35*t/d+8*rng.standard_normal(1)[0]; g=(sg.sawtooth(2*np.pi*np.cumsum(f*(1+.06*np.sign(np.sin(2*np.pi*33*t))))/SR)*(.55+.45*np.sign(np.sin(2*np.pi*36*t)))).astype(np.float32); return bp(g,120,1500)*np.sin(np.pi*np.minimum(1,t/d*1.02)).astype(np.float32)**.4*2
def slide(a,b,d): t=np.arange(int(d*SR))/SR; f=a*(b/a)**(t/d); return (np.sin(2*np.pi*np.cumsum(f)/SR+.8*np.sin(2*np.pi*6*t))*np.sin(np.pi*t/d)**.6).astype(np.float32)

def spray(d,g=1.): x=rng.standard_normal(int(d*SR)).astype(np.float32); t=np.arange(len(x))/SR; return bp(x,900,6500)*(.7+.3*np.sin(2*np.pi*11*t))*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.08)*g
def fall(d): x=rng.standard_normal(int(d*SR)).astype(np.float32); t=np.arange(len(x))/SR; return (bp(x,150,1400)+.4*bp(x,1500,5000))*(.85+.15*np.sin(2*np.pi*4*t))*np.minimum(1,t/.05)*np.minimum(1,(d-t)/.08)
def squeak(f=700,d=.22): t=np.arange(int(d*SR))/SR; p=np.cumsum(f*(1+.5*t/d+.06*np.sin(2*np.pi*31*t)))/SR; return (np.sign(np.sin(2*np.pi*p))*.25+np.sin(2*np.pi*p)*.5).astype(np.float32)*np.sin(np.pi*t/d).astype(np.float32)
def gulp(): return np.concatenate([slide(190,420,.07),slide(420,150,.09)])
def quack(f=330,d=.2): t=np.arange(int(d*SR))/SR; p=np.cumsum(f*(1.15-.35*t/d))/SR; return bp(sg.sawtooth(2*np.pi*p).astype(np.float32),500,3200)*np.sin(np.pi*t/d).astype(np.float32)**.5*2.2

class Mix:
    def __init__(s,END,VO,EP):
        s.n=int(END*SR); s.EP=EP; s.v,s.s,s.mu=[np.zeros(s.n,np.float32) for _ in range(3)]
        for k,t in VO.items():
            x,r=sf.read(f'{EP}/audio/{k}.wav',dtype='float32'); x=librosa.resample(x,orig_sr=r,target_sr=SR); x=x/np.sqrt((x[np.abs(x)>.01]**2).mean())*.14; s._p(s.v,t,x)
    def _p(s,b,at,x,g=1.):
        a=int(at*SR)
        if a<0: x=x[-a:]; a=0
        e=min(s.n,a+len(x))
        if e>a: b[a:e]+=x[:e-a]*g
    def fx(s,at,x,g=1.): s._p(s.s,at,x,g)
    def m(s,at,x,g=1.): s._p(s.mu,at,x,g)
    def sec(s,a,b,kind,step=0):
        put=lambda _,at,x,g=1.: s.m(at,x,g); mus=None
        bt=60/126; prog=[(48,0),(45,1),(53,0),(55,0)]; mel=[72,76,79,76,74,72,71,67, 72,74,76,79,81,79,76,72]
        t=a;i=0
        while t<b-.05:
            root,mi=prog[(i//8)%4]; root+=step; tri=[0,3 if mi else 4,7,12]
            if kind=='bounce':
                if i%4==0: put(mus,t,tuba(root-12),.8)
                if i%4==2: put(mus,t,tuba(root-5),.6); [put(mus,t,pizz(root+12+q),.28) for q in tri[:3]]
                if i%2==0: put(mus,t,xyl(mel[(i//2)%16]+step),.22)
                put(mus,t,shak(),.12 if i%2 else .05)
            if kind=='tip':
                if i%4==0: put(mus,t,pizz([57,56,57,60][(i//4)%4]+step),.6)
                if i%8==6: put(mus,t,xyl([84,83,80,81][(i//8)%4]+step),.2)
            if kind=='panic':
                put(mus,t,pizz(root+12+tri[i%4]+(i//8)),.5); 
                if i%2==0: put(mus,t,tuba(root-12+(i//8)),.7)
                put(mus,t,shak(),.14)
            t+=bt/2; i+=1
    def write(s):
        ev=np.convolve(np.abs(s.v),np.ones(4800)/4800,'same'); d=np.clip(ev/.03,0,1); d=np.convolve(d,np.ones(7200)/7200,'same')
        m=s.v+s.s*.42*(1-.55*d)+s.mu*.5*(1-.5*d); m=np.tanh(m*1.6)/1.6; m/=np.abs(m).max()/.95; sf.write(s.EP+'/mix.wav',m,SR)
        subprocess.run(['ffmpeg','-v','error','-y','-i',s.EP+'/mix.wav','-af','alimiter=limit=0.8:level=false,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',s.EP+'/mixn.wav'],check=True)
