from sets6 import *
import json
SH={k:(i*11/12,(i+1)*11/12) for i,k in enumerate(['s_h','s_a','s_b','s_c','s_d','s_e','s_q'])}
BT=5.5/12
def chilli(col='#3fae3a',L=1.,r=.17,bend=.25,stem='#2f7a34',tail=False,bump=.02):
    g=empty('chl'); M=clay('ch'+col,col,rough=.25); t=Tube('ct',r,M,g,n=5,radii=[.75,1.1,1.,.7,.12]); t.update([(0,0,0),(bend*.25,0,-L*.25),(bend*.6,0,-L*.5),(bend*.8,0,-L*.75),(bend*.7,0,-L)]); ball('ctp',r*.8,M,g,(0,0,0),seg=18); s=Tube('cs',r*.32,clay('st'+stem,stem),g,n=3); s.update([(0,0,r*.4),(-.04,0,r*1.4),(-.14,0,r*2.2)]); ball('cc',(r*.75,r*.75,r*.28),clay('st'+stem,stem),g,(0,0,r*.62),seg=16); return g
def lantern(col,sc=1.,tail=False):
    g=empty('hb'); g.scale=(sc,)*3; M=clay('ch'+col,col,rough=.25,bump=1.); ball('hb',(.36,.34,.44),M,g,(0,0,-.35),seg=36,lmp=.16 if tail else .08,shape=lambda p:Vector((p.x*(1+.12*math.cos(3*math.atan2(p.y,p.x+1e-6))),p.y*(1+.12*math.cos(3*math.atan2(p.y,p.x+1e-6))),p.z))); 
    if tail: t=Tube('ht',.09,M,g,n=4,radii=[1.3,.9,.6,.15]); t.update([(0,0,-.72),(.05,0,-.95),(.16,0,-1.12),(.30,0,-1.18)])
    s=Tube('cs',.06,clay('st#2f7a34','#2f7a34'),g,n=3); s.update([(0,0,.05),(-.04,0,.24),(-.14,0,.36)]); return g
def ghost(): 
    g=lantern('#e2301c',.95); return g
def scene(props,pose,extra=None,look=(0,0,2.95),d=11.6):
    def mk():
        studio(); b=Benny(); P=props(); cam=camera(46,5); X=extra(b) if extra else None
        def f(t,k):
            T=t%(11/12); u=2*math.pi*T/(11/12); pose(b,P,T,u,k); 
            if X: X(T,u,k)
            camset(cam,(0,-d,3.4),look,(0,-.6,3))
        return f
    return mk
def sweat(b):
    D_=[ball('sw',(.07,.07,.12),gloss('water','#2592ee',.08),b.head,seg=12,lmp=0) for _ in range(8)]
    def f(T,u,k):
        for i,o in enumerate(D_): q=(T/(11/12)+i*.125)%1; sx=(-1)**i; o.location=(sx*(.95+.7*q),-.45,.55+.35*math.sin(i)+.5*q-1.4*q*q)
    return f
def steam(b):
    A=sweat(b); P=[ball('pf',.2,clay('puff','#f4f7ff'),b.head,seg=14,lmp=.08) for _ in range(8)]
    def f(T,u,k):
        A(T,u,k)
        for i,o in enumerate(P): q=(T/(11/12)+i*.25)%1; sx=(-1)**i; o.location=(sx*(1.2+1.0*q),0,.0+.35*q); o.scale=(.4+1.1*q,)*3; o.hide_render=q>.92
    return f
def held(g,b,at,rot=(0,0,0)): g.location=at; g.rotation_euler=rot
def ph(b,P,T,u,k): SIT(b,lh=(-1.35,-.4,2.75+.1*math.sin(k*2.2)),rh=(1.35,-.4,2.75-.1*math.sin(k*2.2)),mouth='scream',cheek=1.,eye=1.18,pup=.55,brow=(-1,-1),browh=.18,hair=.9,head=(-.05,.08*math.sin(k*2.),0),k=k)
def pp():
    pl=inst(IB().lathe([(0,0),(1.25,0),(1.4,.12),(1.36,.16),(1.2,.06),(0,.06)],'#fff4e2',k=44).done('plate'),(0,-1.45,1.62),(0,0,0),1.); L=[]
    for i in range(9): a=i*2.4; r=.25+.22*(i%4); g=ghost(); g.scale=(.72,)*3; g.location=(math.cos(a)*r*1.15,-1.5+math.sin(a)*r*.6,2.1+.14*(i%3)); g.rotation_euler=(1.2,.5*i,a); L.append(g)
    return L
s_h=scene(pp,ph,steam)
def pa(b,P,T,u,k): held(P,b,(1.18,-1.35,2.72+.05*math.sin(u)),(0,.25,0)); SIT(b,rh=(1.12,-1.05,2.45+.05*math.sin(u)),mouth='grin',look=(0,0),brow=(.4,.4),browh=.1,head=(0,.08*math.sin(u),0),hair=.05,k=k)
s_a=scene(lambda:chilli(),pa)
def pb(b,P,T,u,k): held(P,b,(-1.35,-1.4,2.28)); SIT(b,rh=(1.25,-.6,3.05+.12*math.sin(k*2.)),lh=(-.95,-.95,1.85),mouth='o',look=(0,0),eye=1.1,pup=.75,brow=(-.8,-.8),browh=.12,head=(0,.04*math.sin(k*2.),0),hair=.35,k=k)
s_b=scene(lambda:lantern('#ff8a1f',1.25),pb,steam)
def pc(b,P,T,u,k): held(P,b,(-1.45,-1.4,2.32)); SIT(b,lean=.12,lh=(-.42,-.95,2.0),rh=(.42,-.95,2.0),mouth='wavy',look=(.3*math.sin(u),-.5),eye=1.1,pup=.7,brow=(-1,-1),browh=.12,head=(.08,.06*math.sin(k*1.7),0),hair=.3,belly=1.12+.06*math.sin(k*2.),k=k)
s_c=scene(lambda:lantern('#e2301c',1.3),pc,sweat)
def pd(b,P,T,u,k): held(P,b,(-1.5,-1.4,2.55)); SIT(b,lh=(-.92,-.35,3.05),rh=(.92,-.35,3.05),mouth='grit',look=(0,0),lid=(.25,.25),eye=1.05,brow=(-1,-1),browh=.06,head=(.06,.05*math.sin(k*2.3),.03*math.sin(k*1.9)),hair=.7,k=k)
def bolts(b):
    L=[Tube('bl',.06,gloss('zap','#ffe04a',.4,1.6),b.head,n=4) for _ in range(6)]
    def f(T,u,k):
        for i,o in enumerate(L): a=.35+i*(math.pi-.7)/5; R0=1.45+.12*math.sin(k*1.9+i); pt=lambda r,da:(math.cos(a+da)*r,-.1,math.sin(a+da)*r+.1); o.update([pt(R0,0),pt(R0+.25,.10),pt(R0+.35,-.06),pt(R0+.65,.03)]); o.o.hide_render=(k//2+i)%3==0
    return f
s_d=scene(lambda:lantern('#b3121a',1.35,True),pd,bolts)
def pe(b,P,T,u,k): SIT(b,lean=.10,lh=(-.95,-1.0,1.85),rh=(.42,-1.25,2.55),mouth='full',cheek=1.6+.1*math.sin(k*2.),look=(0,-.2),eye=1.2,pup=.5,brow=(-1,-1),browh=.18,head=(.05,.04*math.sin(k*2.1),0),hair=.5,belly=1.1+.08*math.sin(k*2.),k=k)
s_e=scene(pp,pe,sweat)
def pq(b,P,T,u,k): held(P,b,(1.18,-1.35,2.72+.05*math.sin(u)),(0,.25,0)); SIT(b,lean=.1,rh=(1.12,-1.05,2.45+.05*math.sin(u)),mouth='smile',brow=(.6,-.1),browh=.1,head=(-.05,.10*math.sin(u),.03),k=k)
s_q=scene(lambda:chilli('#e2301c'),pq)
