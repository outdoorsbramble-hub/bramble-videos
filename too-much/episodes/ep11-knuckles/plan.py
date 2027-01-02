"""lines -> beats. One beat = 7 frames at 12 fps = .5833 s (102.9 bpm, 70 video frames a bar). Writes plan.json and the SH= line of shots.py. The drop is on beat 5; bars start on beats 5, 9, 13 ..."""
import json,math,re,os
J=json.load(open('audio/dur0.json')); B=7/12; D={}
for k,v in J.items(): D[k]=v['sil'][-1][0]+.05 if v['sil'] and v['dur']-v['sil'][-1][1]<.04 else v['dur']
G=[('h',['n1'],.04),('a',['a1','a2','a3'],.50),('b',['b1','b2'],.34),('c',['c1','c2'],.34),('d',['d1','d2','d3'],.50),('e',['e1','e2','e3'],.50),('f',['e4'],.45),('g',['e5','e6'],.42),('q',['q'],.40)]
GAP=dict(a=.34,b=.50,c=.34,d=.36,e=.38,g=.50); TAIL=dict(h=0,a=.35,b=.35,c=.40,d=.75,e=.30,f=.75,g=.60,q=2.45); VO={}; g0={}; t=0
for g,L,lead in G:
    b=math.ceil(t/B-.15)
    if g=='a': b=5
    if g in 'g':
        while b%4!=1: b+=1
    g0[g]=b; x=b*B+lead
    for l in L: VO[l]=round(x,3); x+=D[l]+GAP.get(g,.3)
    t=x-GAP.get(g,.3)+TAIL[g]
END=math.ceil(t/B); r=lambda l,o=0.: round((VO[l]+o-.12)/B)
S=[('h1',0),('h2',3),('a1',5),('a2',r('a2')),('a3',r('a3')),('b1',g0['b']),('b2',r('b2')),('c1',g0['c']),('c2',r('c2')),('c3',r('c2',2.18)),('d1',g0['d']),('d2',r('d2')),('d3',r('d2',2.0)),('d4',r('d3')),('d5',r('d3',1.72)),('e1',g0['e']),('e2',r('e2')),('e3',r('e3')),('e4',r('e3',2.2)),('e5',g0['f']),('e6',g0['g']),('e7',r('e6')),('e8',r('e6',1.75)),('zq',g0['q']),('END',END)]
sh=','.join("('%s',%d,%d)"%(n,a,c) for (n,a),(_,c) in zip(S,S[1:])); line="SH={n:(a*7/12,b*7/12) for n,a,b in (%s)}"%sh
json.dump(dict(VO=VO,D=D,END=END*B,beats=END,g0=g0,S=S),open('plan.json','w'),indent=1)
for (n,a),(_,c) in zip(S,S[1:]): print(n,a,c,round(a*B,2),round((c-a)*B,2))
print('END',END*B,'beats',END,'bars',(END-5)/4,g0); print(VO)
if os.path.exists('shots.py'): s=open('shots.py').read(); s=re.sub(r'^SH=.*$',lambda m:line,s,count=1,flags=re.M); open('shots.py','w').write(s)
