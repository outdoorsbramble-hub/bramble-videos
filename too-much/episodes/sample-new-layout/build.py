import json,re
PL=json.load(open('plan.json')); s=open('../v2/shots.py').read()
def R(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
old=[l for l in s.split('\n') if l.startswith('SH=')][0]
R(old,'O'+old+"\nSAFE=lambda q:q if q<=1 else 1+(q-1)*.3"); s=s.replace("SH['","OSH['").replace("SH[name]","OSH[name]").replace("OOSH","OSH")
R("z=ease(q)*.4+q*.6; camset","q=SAFE(q); z=ease(q)*.4+q*.6; camset")
for a,b in (("14.6+1.4*T/1.37","14.6+1.4*SAFE(T/1.37)"),("-9.8+.9*T/1.37","-9.8+.9*SAFE(T/1.37)"),("-13.2+.9*T/1.83","-13.2+.9*SAFE(T/1.83)"),("-13.4+.9*T/1.83","-13.4+.9*SAFE(T/1.83)"),("-11.4+T*.8","-11.4+SAFE(T)*.8"),("-12.8+T*.8","-12.8+SAFE(T)*.8")): R(a,b)
R("g=.5+.5*min(1,T/bt)","g=.5+.5*max(-.7,min(1,T/bt))")
sh={n:(a,b,c) for n,a,b,c in PL['shots']}; B=.4583333333; OLD=dict(a4=24,a7=38,a23=108); T0=lambda n:(OLD[n]+sh[n][2])*B; D=json.load(open('audio/dur.json')); VO=PL['VO']
e4=round(VO['n7']+.62*D['n7']['dur']-T0('a4'),2); e7=round(VO['n10']+.66*D['n10']['dur']-T0('a7'),2); e23=round(VO['n27']+.80*D['n27']['dur']-T0('a23')-1.85,2)
print('delays',e4,e7,e23); json.dump([e4,e7,e23],open('delays.json','w'))
# signs arrive with the words
R("e=back((T-1.35)/.25) if T>1.35 else 0; tg.scale=(max(.001,e),)*3\n        SIT(b,rh=Knob.HAND if T<1.2","e=back((T-%s)/.25) if T>%s else 0; tg.scale=(max(.001,e),)*3\n        SIT(b,rh=Knob.HAND if T<1.2"%(e4,e4))
R("(.45,'o'),(1.3,'grit')","(.45,'o'),(1.5,'wavy'),(%s,'grit')"%e4); R("(1.2,(0,.8)),(1.45,(-.8,-.6)),(2.0,(-.8,-.6)),(2.2,(0,0))","(1.2,(0,.8)),(1.45,(0,0)),(%s,(0,0)),(%s,(-.8,-.6)),(%s,(-.8,-.6)),(%s,(0,0))"%(e4,e4+.2,e4+1.1,e4+1.3)); R("(1.2,-.12),(1.45,.08),(2.1,0.)","(1.2,-.12),(1.45,0.)")
R("e=back((T-1.0)/.25) if T>1. else 0","e=back((T-%s)/.25) if T>%s else 0"%(e7,e7))
i=s.index("def a23():"); j=s.index("def a24():"); a=s[i:j]
a=a.replace("T=t-OSH['a23'][0]; up","T=t-OSH['a23'][0]; X=T if T<1.45 else max(1.45,T-%s); up"%e23).replace("on=ease((T-2.15)/.3)","on=ease((X-2.15)/.3)").replace("show(m,T>1.9)","show(m,X>1.9)").replace("rh=kf(T,","rh=kf(X,").replace("lh=kf(T,","lh=kf(X,").replace("mouth=pick(T,","mouth=pick(X,").replace("if T<3.0 else (.6,.6)","if X<3.0 else (.6,.6)"); s=s[:i]+a+s[j:]
s+='''
def b1():
    studio(False,False); M=clay; r=random.Random(5); sp=Speakers([(-1.9,.9,1.3),(-1.9,.9,3.9),(1.9,.9,1.3),(1.9,.9,3.9)],2.5,alt=lambda i:i%2); G=[]; cs=(('#ffd23c',0,'#3a2418'),('#5ddb6a',2,'#2a2a3a'),('#ff7fb0',1,'#1a1010'))
    for i,(c,k_,h) in enumerate(cs):
        g=empty('fan'); S=M('sk%d'%k_,('#f2b48c','#8a5432','#d99a6b')[k_]); ball('fb',(.62,.5,.95),M('cr'+c,c),g,(0,0,.95),seg=32); hd=empty('fh',g,(0,0,2.35)); ball('fhd',(.68,.62,.68),S,hd,seg=38); ball('fhr',(.72,.68,.5),M('fhr'+h,h),hd,(0,.08,.36),seg=30); f_=Face(hd,(0,-.5,-.02),.5,S,gap=.48,browc=h); A=[Tube('fa',.14,M('cr'+c,c),g,n=3) for _ in(0,1)]; H=[ball('fhn',.17,S,g,seg=16) for _ in(0,1)]; [ball('ff',(.24,.34,.14),M('white','#f7f3ea'),g,(sx*.28,-.12,.1),seg=16) for sx in(-1,1)]; G.append((g,hd,f_,A,H))
    pt=empty('ptc',G[1][0],(.12,-.56,1.25)); rbox('p1',(.62,.09,.24),M('plas','#f3c79a'),pt,bev=.05,sub=2); rbox('p2',(.2,.07,.2),M('white','#f7f3ea'),pt,(0,-.05,0),bev=.03,sub=1); pt.rotation_euler=(0,.5,0); pf=puff(8,'#d8ecff',.16,3); cam=camera(46,6)
    def f(t,k):
        T=t-OSH['b1'][0]; sp.update(9,0,0,t=t,amp=.10); n=math.sin(math.pi*t/BT); hit=T-1.0; q=ease(hit/.25); pl=back((T-2.4)/.25) if T>2.4 else 0; pt.scale=(max(.001,pl),)*3; mend=ease((T-2.4)/.3)
        for i,(g,hd,f_,A,H) in enumerate(G):
            me=i==1; d=(1-q) if me else (1-.8*ease((T-1.5)/.3)); x=(-1.75,0,1.75)[i]; g.location=(x,-1.4-.5*me,.30*abs(n)*d); g.rotation_euler=(.10*q*me,.07*n*d,0); hd.rotation_euler=(.18*q*me*(1-mend),.10*n*d,0)
            look=(0,0) if me else ((-1 if i else 1)*.8*ease((T-1.4)/.2),-.1); f_.pose(look=look if not me else (0,-.6*q*(1-mend)),eye=1.+.2*q*(1-mend*me),pup=1-.25*q,brow=-.9*q*(1-mend*me),browh=.1*q,mouth='smile' if (hit<0 or (me and mend>.5)) else ('open' if me else 'wavy'),mo=(.8,.9))
            for j,sx in enumerate((-1,1)):
                up=Vector((sx*1.0,-.2,2.3+.25*n*sx)); dn=Vector((sx*.95,-.2,.75)); ch=Vector((sx*.22,-.62,1.2)); h=up.lerp(ch if me else dn,q if me else ease((T-1.5)/.3)); A[j].update([(sx*.5,0,1.5),(Vector((sx*.5,0,1.5))+h)/2+Vector((sx*.35,-.1,-.15)),h]); H[j].location=h
        for i,(o,a,h_,v) in enumerate(pf.o): u=(max(0,hit)*1.5+i/8)%1; o.hide_render=hit<0 or T>2.4; o.location=(.35+1.0*u,-2.55,1.5+1.1*u); o.scale=(.3+1.6*u*(1-u),)*3
        push(cam,T/3.5,1.2,.4,(0,0,2.55),13.4,(0,-1.8,2.2))
    return f
OSH['b1']=(72*5.5/12,82*5.5/12)
'''
f=lambda b:round(b*5.5)
SH="SH={"+",".join(f"'{n}':({f(a)}/12,{f(b)}/12)" for n,a,b,c in PL['shots'])+"}"
shift={n:round(c*5.5) for n,a,b,c in PL['shots']}
s=s.replace("from sets6 import *\n","from sets6 import *\n"+SH+"\n",1)
s+=f'''
# --- every shot keeps its own clock; SHIFT moves it (in frames, whole beats) to where she says it
SHIFT={shift}
def _w(fn,d):
    def make():
        g=fn(); return lambda t,k: g(t-d/12,k-d)
    return make
for _n in list(SHIFT): globals()[_n]=_w(globals()[_n],SHIFT[_n])
'''
open('shots.py','w').write(s)
lim=dict(a4=1.18,a7=.98,a23=1.44)
json.dump(dict(shift=shift,lim=lim,shots=[(n,f(a),f(b)) for n,a,b,c in PL['shots']]),open('reuse.json','w'))
