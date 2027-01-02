import json
P=json.load(open('plan.json')); D=json.load(open('audio/dur0.json')); V=dict(P['VO']); B=7/12; S={n:b*B for n,b in P['S']}
# split long lines in captions at a measured pause: key -> [(seconds into the line, spoken words)...]
SP={"a1":[(0,"One crack."),(.80,"On one hand only.")],"a2":[(0,"Your bones pull apart,"),(1.46,"and the gap between them doubles.")],"a3":[(0,"A gas bubble bursts in,"),(1.20,"like a firework.")],"b1":[(0.13,"Two cracks."),(1.05,"Nothing.")],"b2":[(0,"That bubble takes"),(.78,"twenty minutes to melt away.")],"c1":[(.13,"Five cracks a day."),(1.54,"Now it's a habit.")],
"c2":[(0,"In one study, people like this"),(2.16,"had thicker cartilage,"),(3.40,"the padding on your bones.")],"d1":[(0,"Ten years."),(.98,"That's eighteen thousand cracks.")],"d2":[(0,"Another study found puffy hands,"),(2.08,"and a weaker grip.")],"d3":[(0,"One person yanked so hard,"),(1.73,"they tore the band"),(2.62,"that holds a tendon down.")],
"e2":[(0,"One boy was told"),(.72,"he'd get arthritis.")],"e3":[(0,"So for fifty years,"),(1.21,"he cracked one hand,"),(2.56,"and never the other.")],"e5":[(0,"No arthritis."),(1.01,"In either hand.")],"e6":[(0,"He won a prize for it,"),(1.76,"and said:"),(2.80,"Mother, you were wrong!")]}
for k,L in SP.items():
    d=P['D'][k]
    for i,(c,tx) in enumerate(L): e=L[i+1][0]-.05 if i+1<len(L) else d; V[f'{k}_{i}']=V[k]+c; D[f'{k}_{i}']=dict(dur=e-c,sil=[],text=tx,heard='',ok=True)
V['e6_2']=V['e6']+2.11+.0; D['e6_2']=dict(dur=P['D']['e6']-2.11,sil=[(.42,.71)],text="Mother, you were wrong!",heard='',ok=True); D['e6_1']['dur']=.30
D['e6_0'].update(dur=1.02,text='He won a prize'); V['e6_0']=V['e6']
L=[["a1_0",0,[["1 CRACK","g",112]]],["a1_1",0,[["ON ONE HAND ONLY","g",112]]],["a2_0",0,[["YOUR BONES","w",125],["PULL APART","g",175]]],["a2_1",0,[["THE GAP BETWEEN","w",115],["THEM DOUBLES","g",165]]],["a3_0",0,[["A GAS BUBBLE","w",130],["BURSTS IN","g",185]]],["a3_1",0,[["LIKE A","w",120],["FIREWORK","g",190]]],
["b1_0",0,[["2 CRACKS","g",112]]],["b1_1",0,[["NOTHING","w",112]]],["b2_0",0,[["THAT BUBBLE TAKES","w",118]]],["b2_1",0,[["20 MINUTES","g",185],["TO MELT AWAY","w",125]]],
["c1_0",0,[["5 CRACKS A DAY","g",150]]],["c1_1",0,[["NOW IT'S","w",125],["A HABIT","g",185]]],["c2_0",0,[["IN ONE STUDY","w",125],["PEOPLE LIKE THIS","w",130]]],["c2_1",0,[["HAD THICKER","w",125],["CARTILAGE","g",185]]],["c2_2",0,[["THE PADDING","g",165],["ON YOUR BONES","w",125]]],
["d1_0",0,[["10 YEARS","g",112]]],["d1_1",0,[["18,000 CRACKS","g",112]]],["d2_0",0,[["ANOTHER STUDY FOUND","w",105],["PUFFY HANDS","g",175]]],["d2_1",0,[["AND A","w",120],["WEAKER GRIP","g",170]]],["d3_0",0,[["ONE PERSON","w",130],["YANKED SO HARD","g",150]]],["d3_1",0,[["THEY TORE","w",125],["THE BAND","r",185]]],["d3_2",0,[["THAT HOLDS","w",125],["A TENDON DOWN","g",150]]],
["e1",0,[["36,500 CRACKS","r",118]]],["e2_0",0,[["ONE BOY WAS TOLD","w",130]]],["e2_1",0,[["HE'D GET","w",125],["ARTHRITIS","g",185]]],["e3_0",0,[["SO FOR","w",120],["50 YEARS","g",190]]],["e3_1",0,[["HE CRACKED","w",125],["ONE HAND","g",185]]],["e3_2",0,[["AND NEVER","w",125],["THE OTHER","g",180]]],
["e4",0,[["THEN HE","w",125],["COMPARED THEM","g",155]]],["e5_0",0,[["NO ARTHRITIS","g",165]]],["e5_1",0,[["IN EITHER HAND","g",150]]],["e6_0",0,[["HE WON","w",130],["A PRIZE","g",185]]],["e6_1",0,[["AND SAID","w",130]]],["e6_2",0,[["MOTHER,","w",130],["YOU WERE WRONG!","g",145]]]]
cut=dict(a1_1=S['a2'],a2_1=S['a3'],a3_1=S['b1'],b1_1=S['b2'],b2_1=S['c1'],c1_1=S['c2'],c2_0=S['c3'],d1_1=S['d2'],e1=S['e2'],c2_2=S['d1'],d2_0=S['d3'],d2_1=S['d4'],d3_0=S['d5'],d3_2=S['e1'],e2_1=S['e3'],e3_2=S['e5'],e4=S['e6']-.3,e5_1=S['e7'],e6_0=S['e8'],e6_2=S['zq'])
for i,r in enumerate(L): nx=V[L[i+1][0]]-.07 if i+1<len(L) else 99; r[1]=round(min(nx,cut.get(r[0],99)-.02),3)
json.dump(D,open('audio/dur.json','w'),indent=1)
T=[[0,1],[S['a2'],1],[S['b2'],2],[S['c1'],2],[S['c1']+.30,5,.01,'A DAY'],[S['c3'],5,.01,'A DAY'],[S['d2'],18250],[S['e3'],0],[S['e3']+.05,36500,1.6],[S['e4'],36500]]
on=[[S[a],S[b]] for a,b in(('a2','b1'),('b2','c2'),('c3','d1'),('e3','e7'))]
J=dict(slug="ep11-knuckles",kbps=7000,END=P['END'],VO=V,lines=L,title=[["WHAT HAPPENS IF YOU","w",92],["CRACK YOUR KNUCKLES","g",108],["TOO MUCH?","r",150]],title_until=2.45,track=T,track_y=1420,track_on=on,hi=[[S['e4'],S['e5']]],black=[[S['e4']+1.75,S['e5'],.9]],cuts=[S[k] for k in('a1','b1','c1','d1','e1','e6')],question=[V['q'],[["SO, DO YOU","w",130],["CRACK YOURS?","g",170]],"q"])
json.dump(J,open('episode.json','w'),indent=1,ensure_ascii=False); print('ok',J['END'])
