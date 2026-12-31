"""lines -> beats. One beat = 5 frames at 12 fps = .41667 s (144 bpm). Writes plan.json and the SH= line of shots.py"""
import json,math,re,os
J=json.load(open('audio/dur0.json')); B=5/12; D={}
for k,v in J.items(): D[k]=v['sil'][-1][0]+.05 if v['sil'] and v['dur']-v['sil'][-1][1]<.04 else v['dur']
G=[('h',['n1'],.04),('a',['a1','a2','a3'],.30),('b',['b1','b2','b3'],.30),('c',['c1','c2','c3'],.30),('d',['d1','d2','d3'],.30),('i',['d4'],.45),('e',['e1','e2','e3','e4','e5'],.32),('q',['q'],.40)]
GAP=dict(a=.30,b=.32,c=.28,d=.30,e=.36); TAIL=dict(h=0,a=.30,b=.62,c=1.75,d=.25,i=.55,e=1.05,q=2.75); VO={}; g0={}; t=0
for g,L,lead in G:
    b=math.ceil(t/B-.12)
    if g=='a': b=6
    if g in 'ie':
        while b%4!=2: b+=1
    g0[g]=b; x=b*B+lead
    for l in L: VO[l]=round(x,3); x+=D[l]+GAP.get(g,.3)
    t=x-GAP.get(g,.3)+TAIL[g]
END=math.ceil(t/B); r=lambda l,o=0.: round((VO[l]+o-.10)/B)
S=[('h1',0),('h2',3),('a1',6),('a2',r('a1',1.0)),('a3',r('a2')),('a4',r('a3')),('b1',g0['b']),('b2',r('b1',1.02)),('b3',r('b2')),('b4',r('b2',2.05)),('b5',r('b3')),('c1',g0['c']),('c2',r('c2')),('c3',r('c3')),('c4',r('c3',2.0)),('d1',g0['d']),('d2',r('d1',1.45)),('d3',r('d2')),('d4',r('d3')),('i1',g0['i']),('i2',r('d4',2.15)),('e1',g0['e']),('e2',r('e2')),('e3',r('e3')),('e4',r('e4')),('e5',r('e5')),('zq',g0['q']),('END',END)]
sh=','.join("('%s',%d,%d)"%(n,a,c) for (n,a),(_,c) in zip(S,S[1:])); line="SH={n:(a*5/12,b*5/12) for n,a,b in (%s)}"%sh
json.dump(dict(VO=VO,D=D,END=END*B,beats=END,g0=g0,S=S),open('plan.json','w'),indent=1)
for (n,a),(_,c) in zip(S,S[1:]): print(n,a,c,round(a*B,2),round((c-a)*B,2))
print('END',END*B,'beats',END,'bars',END/4,g0); print({k:v for k,v in VO.items()})
if os.path.exists('shots.py'): s=open('shots.py').read(); s=re.sub(r'^SH=.*$',lambda m:line,s,count=1,flags=re.M); open('shots.py','w').write(s)
