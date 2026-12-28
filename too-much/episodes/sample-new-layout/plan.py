"""Lay the shots out around the voice: she speaks, a pause, then the next thing. Every cut on the beat; shots keep their phase on the beat (shift = even number of beats)."""
import json,math
D={k:v['dur'] for k,v in json.load(open('audio/dur.json')).items()}; SIL=json.load(open('audio/dur.json')); B=.4583333333
OLD=dict(h1=0,h2=4,h3=6,h4=8,a1=12,a2=16,a3=20,a4=24,a5=30,a6=34,a7=38,a8=43,a9=47,a10=50,a11=55,a12=58,a13=64,a14=68,a15=72,b1=72,a16=78,a17=80,a18=83,a19=86,a20=93,a21=97,a22=101,a23=108,a24=116)
# shot, lines, lead, tail, event=(old shot time of the event, line, how far through the line), extra
P=[('a1',['n3'],.75,.75,None),('a2',['n4'],.5,.5,None),('a3',['n5'],.5,.6,None),
('a4',['n6','n7'],.45,.7,None),('a5',['n8'],.45,.45,None),('a6',['n9'],.4,.8,None),
('a7',['n10'],.45,.6,None),('a8',['n11'],.5,1.25,(.80,'n11',.88)),('a9',['n12'],.55,.6,None),
('a10',['n13'],.5,1.3,None),('a11',['n14','n15'],.5,.5,(.0,'n14',.62)),('a12',['n16'],.7,1.2,(1.25,'n16',1.0)),
('Q',),('a13',['n17'],.6,.45,None),('a14',['n18'],.4,1.1,(.85,'n18',.86)),('a15',['n19'],.5,None,None),('b1',[],0,.6,None),('a16',[],0,None,None),
('DROP',),('a17',['n20'],.7,1.0,None),('a18',['n21'],.4,.95,(.70,'n21',.9)),('a19',['n22'],.5,.65,(1.0,'n22',.5)),
('a20',['n23'],.55,.9,None),('a21',['n24'],.4,.55,(1.0,'n24',.9)),('a22',['n25'],.45,1.2,(2.35,'n25',1.02)),
('a23',['n26','n27'],.55,.8,None),('a24',['n28'],.5,2.6,None)]
VO={'n1':.05,'n2':5.5}; S=[('h1',0,0),('h2',6,6),('h3',9,10),('h4',12,12)]; b=16; quiet=drop=None
bt=lambda t:t/B
for i,p in enumerate(P):
    if p[0]=='Q':
        while b%4: b+=1
        quiet=b; continue
    if p[0]=='DROP':
        while b%4 or b-S[-1][1]<2: b+=1
        drop=b; continue
    n,L,lead,tail,ev=p; s=b; t=s*B+lead
    for l in L: VO[l]=t; t+=D[l]+(.75 if n!='a11' else .85)
    if L: end=VO[L[-1]]+D[L[-1]]
    if n=='a15': cut=VO['n19']+SIL['n19']['sil'][0][1] if SIL['n19']['sil'] else VO['n19']+1.4; e=round(bt(cut-.05))
    elif n=='b1': e=math.ceil(bt(VO['n19']+D['n19']+tail))
    elif n=='a16': e=b+2
    else: e=math.ceil(bt(end+tail)-.15)
    if ev: x=bt(VO[ev[1]]+ev[2]*D[ev[1]]-ev[0]); c=[q for q in range(int(x)-3,int(x)+4) if (q-OLD[n])%2==0]; base=min(c,key=lambda q:abs(q-x))
    else: base=s if (s-OLD[n])%2==0 else s+1
    S.append((n,s,base)); b=e
# stretch the shot before each aligned cut so there is no hole
END=b; R=[]
for (n,s,ba),nx in zip(S,[x[1] for x in S[1:]]+[END]): R.append((n,s,nx,ba-OLD[n]))
json.dump(dict(shots=R,VO=VO,quiet=quiet,drop=drop,END=END),open('plan.json','w'),indent=1)
f=lambda b:round(b*5.5)
for n,s,e,sh in R: print(n,s,e,'shift',sh,round(s*B,2),'-',round(e*B,2),'len',round((e-s)*B,2))
print('END',END*B,'quiet',quiet,quiet%4,'drop',drop,drop%4,'speech',round(sum(D.values())/(END*B),2))
