import json,math
D={k:v['dur'] for k,v in json.load(open('audio/dur.json')).items()}; B=.4583333333
# trailing silence is not speech
for k,v in json.load(open('audio/dur.json')).items():
    if v['sil'] and v['dur']-v['sil'][-1][1]<.04: D[k]=v['sil'][-1][0]+.04
G=[('h',['n1'],.04),('a',['a1','a2'],.36),('b',['b1','b2','b3','b4'],.36),('c',['c1','c2'],.36),('d',['d1','d2','d3','d4'],.36),('e',['e1','e2'],.55),('f',['e3'],.35),('F',['e4'],.42),('g',['e5'],.36),('q',['q'],.36)]; VO={}; S=[]; t=0
for g,L,lead in G:
    b=round(t/B)
    if g=='a': b=6
    if g in 'eF':
        while b%4!=2: b+=1
    s=b*B; S.append([g,s,b]); x=s+lead
    for l in L: VO[l]=x; x+=D[l]+(.29 if g=='d' else .36)
    e=x-(.29 if g=='d' else .36)+dict(q=2.45,F=.25,f=.0,d=.08).get(g,.34); t=math.ceil(e/B-.05)*B
END=t; json.dump(dict(S=S,VO=VO,END=END),open('plan.json','w'),indent=1)
for g,s,b in S: print(g,b,round(s,2),[(l,round(VO[l],2),round(VO[l]+D[l],2),'beat',round(VO[l]/B,1),round((VO[l]+D[l])/B,1)) for l in [q for q in G if q[0]==g][0][1]])
print('END',END,END/B)
