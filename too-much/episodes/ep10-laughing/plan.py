"""lines -> beats. One beat = 6 frames at 12 fps = .5 s (120 bpm). Writes plan.json and the SH= line of shots.py"""
import json,math,re,os
J=json.load(open('audio/dur0.json')); B=.5; D={}
for k,v in J.items(): D[k]=v['sil'][-1][0]+.05 if v['sil'] and v['dur']-v['sil'][-1][1]<.04 else v['dur']
G=[('h',['n1'],.04),('a',['a1','a2'],.62),('b',['b1','b2','b3'],.60),('c',['c1','c2'],.50),('d',['d1','d2','d3','d4'],.60),('e',['e1','e2'],.75),('f',['e3','e4'],.30),('g',['e5'],.45),('q',['q'],.45)]
GAP=dict(a=.32,b=.30,c=.34,d=.34,e=.42,f=.34); TAIL=dict(h=0,a=.35,b=.40,c=.35,d=.70,e=.45,f=.75,g=.75,q=2.35); VO={}; g0={}; t=0
for g,L,lead in G:
    b=math.ceil(t/B-.12)
    if g=='a': b=6
    if g in 'ef':
        while b%4!=2: b+=1
    g0[g]=b; x=b*B+lead
    for l in L: VO[l]=round(x,3); x+=D[l]+GAP.get(g,.3)
    t=x-GAP.get(g,.3)+TAIL[g]
END=math.ceil(t/B); r=lambda l,o=0.: round((VO[l]+o-.10)/B)
S=[('h1',0),('h2',3),('a1',6),('a2',r('a1',1.0)),('a3',r('a2')),('b1',g0['b']),('b2',r('b2')),('b3',r('b3')),('b4',r('b3',1.75)),('c1',g0['c']),('c2',r('c1',1.38)),('c3',r('c2')),('c4',r('c2',2.05)),('d1',g0['d']),('d2',r('d1',1.05)),('d3',r('d2')),('d4',r('d3')),('d5',r('d4')),('e1',g0['e']),('e2',r('e2')),('e3',r('e2',1.72)),('e4',g0['f']),('e5',r('e3',2.55)),('e6',r('e4')),('e7',g0['g']),('e8',r('e5',1.42)),('zq',g0['q']),('END',END)]
sh=','.join("('%s',%d,%d)"%(n,a,c) for (n,a),(_,c) in zip(S,S[1:])); line="SH={n:(a*.5,b*.5) for n,a,b in (%s)}"%sh
json.dump(dict(VO=VO,D=D,END=END*B,beats=END,g0=g0,S=S),open('plan.json','w'),indent=1)
for (n,a),(_,c) in zip(S,S[1:]): print(n,a,c,round(a*B,2),round((c-a)*B,2))
print('END',END*B,'beats',END,'bars',END/4,g0); print({k:v for k,v in VO.items()})
if os.path.exists('shots.py'): s=open('shots.py').read(); s=re.sub(r'^SH=.*$',lambda m:line,s,count=1,flags=re.M); open('shots.py','w').write(s)
