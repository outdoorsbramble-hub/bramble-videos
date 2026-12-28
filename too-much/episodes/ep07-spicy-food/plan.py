import json
D={k:v['dur'] for k,v in json.load(open('audio/dur.json')).items()}; B=.4583333333
G=[('h',['n1']),('a',['a1','a2','a3']),('b',['b1','b2','b3']),('c',['c1','c2','c3']),('d',['d1','d2','d3']),('e',['e1','e2','e3']),('q',['q'])]; VO={}; S=[]; t=0
for g,L in G:
    if g=='a': t=8*B
    s=t; S.append([g,s]); x=s+(.05 if g=='h' else .42)
    for l in L: VO[l]=x; x+=D[l]+.42
    e=x-.42+(2.6 if g=='q' else .5); n=-(-e//B); 
    if g=='c': n=max(n,80)
    if g=='d': n=max(n,-(-n//4)*4)
    t=n*B
END=t; json.dump(dict(S=S,VO=VO,END=END),open('plan.json','w'),indent=1); print([(g,round(s,2),round(s/B,1)) for g,s in S],'END',round(END,2),'words',sum(len(v['text'].split()) for v in json.load(open('audio/dur.json')).values()),'speech',round(sum(D.values()),1))
