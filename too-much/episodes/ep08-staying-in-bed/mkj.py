import json
P=json.load(open('plan.json')); D=json.load(open('audio/dur0.json')); V=P['VO']; B=.4583333333; b=lambda x:round(x*B,3); end=lambda k:V[k]+D[k]['dur']
L=[["a1",b(12),[["ONE NIGHT","w",170],["THE SWEET SPOT","g",120]]],
["a2",b(20)-.0,[["YOUR SPINE SOAKS","w",120],["UP WATER LIKE A SPONGE","w",96]]],
["a2",b(24),[["YOU WAKE UP","w",120],["TALLER","g",210]]],
["b1",b(27),[["ONE WHOLE DAY","w",150]]],
["b2",b(34),[["BLOOD FROM YOUR LEGS","w",105],["FLOODS YOUR CHEST","g",130]]],
["b3",b(38.6),[["YOUR BODY THINKS","w",105],["IT'S TOO FULL","r",150]]],
["b3",b(42),[["SO YOU PEE OUT","w",120],["THE EXTRA","g",160]]],
["b4",b(47),[["NOW STAND UP","w",120],["THE ROOM SPINS","r",140]]],
["c1",b(52),[["ONE WEEK","w",170],["USE IT OR LOSE IT","g",115]]],
["c2",b(56),[["YOUR LEGS","w",110],["HAVE NO JOB","r",150]]],
["c2",b(64),[["YOUR BODY STOPS","w",105],["BUILDING MUSCLE","w",105],["THEY SHRINK","r",150]]],
["d1",b(67),[["THREE WEEKS","w",170]]],
["d2",b(72),[["FIVE STUDENTS","g",150],["REALLY DID THIS","w",115]]],
["d2",b(79),[["EACH HEARTBEAT PUMPED","w",92],["A THIRD LESS BLOOD","g",130]]],
["d3",b(84),[["30 YEARS LATER","g",150],["THEY WERE TESTED AGAIN","w",92]]],
["d4",b(94),[["THREE WEEKS IN BED","r",112],["HURT THEIR FITNESS MORE","w",84],["THAN 30 YEARS OF AGEING","w",84]]],
["e1",b(98)-.1,[["70 DAYS","r",220]]],
["e1",b(106),[["NASA PAID A MAN","w",108],["$18,000","g",210]]],
["e2",b(113),[["NOTHING TO CARRY","w",110],["BONES LEAK CALCIUM","r",125]]],
["e2",b(119),[["YOU'RE PEEING OUT","w",105],["YOUR OWN SKELETON","g",122]]],
["e3",b(122)-.1,[["THEN HE STOOD UP","w",125]]],
["e4",b(129)-.1,[["HIS HEART HIT","w",112],["150","g",220]]],
["e4",b(133),[["EVERYTHING STARTED","w",92],["GOING BLACK","r",150]]],
["e5",b(140),[["TWO WEEKS LATER","w",112],["NEARLY BACK","g",130],["TO NORMAL","g",130]]]]
# split lines: fake voice keys for the second half of a line, by the pause voice.py measured
S={"a2":(3.27,None),"b3":(1.69,None),"d2":(2.1,None),"c2":(1.7,None),"e1":(1.2,None),"e2":(3.2,None),"e4":(2.5,None)}
H={"a2":("Your spine soaks up water, like a sponge.","so you wake up taller."),"b3":("Your body thinks it's too full,","so you pee out the extra."),"d2":("Five students really did this.","Each heartbeat pumped a third less blood."),"c2":("Your legs have no job.","So your body stops building muscle, and they shrink."),"e1":("Seventy days.","NASA paid a man eighteen thousand dollars to do it."),"e2":("With nothing to carry, your bones leak calcium.","You're peeing out your own skeleton."),"e4":("His heart hit a hundred and fifty.","Everything started going black.")}
S["a2"]=(3.65,None); seen={}; VV=dict(V)
for r in L:
    k=r[0]
    if k in S:
        i=seen.get(k,0); seen[k]=1; c=S[k][0]; nk=k+'_'+str(i); d=D[k]; VV[nk]=V[k]+(c if i else 0); sil=[[a-(c if i else 0),z-(c if i else 0)] for a,z in d['sil']]; D[nk]=dict(dur=(d['dur']-c if i else (c if k!='a2' else 2.6)),sil=[q for q in sil if q[0]>0],text=H[k][i],heard='',ok=True); r[0]=nk
for i,r in enumerate(L):
    r[1]=min(r[1]-.04,(VV[L[i+1][0]]-.09) if i+1<len(L) else 99)
json.dump(D,open('audio/dur.json','w'),indent=1)
J=dict(slug="ep08-staying-in-bed",kbps=7000,END=P['END'],VO=VV,lines=L,title=[["WHAT HAPPENS IF YOU","w",98],["STAY IN BED","g",160],["TOO LONG?","r",150]],title_until=2.75,
days=[[0,"NIGHT",1],[2.75,"NIGHT",1],[b(24)+.3,"DAY",1],[b(47)+.2,"DAY",7],[b(64)+.1,"DAY",21],[b(79),"YEAR",30],[b(84),"DAY",21],[b(94)+.3,"DAY",70],[b(133)+.2,"DAY",84]],batt=[[2.75,1.],[b(27),1.],[b(47),.80],[b(52),.78],[b(64),.55],[b(68),.52],[b(94),.34],[b(98),.30],[b(119),.16],[b(122),.14],[b(133),.04],[b(133)+.3,.1],[b(138),.95]],track_on=[2.75,b(140)],track_off=[[b(129),b(133)]],
whip=[2.75,b(24),b(47),b(64),b(133)],black=[[b(5.0),2.75,.62],[b(129),b(133),.93]],question=[P['VO']['q'],[["WHAT'S THE LONGEST","w",112],["YOU'VE EVER","w",112],["STAYED IN BED?","g",150]],"q"])
json.dump(J,open('episode.json','w'),indent=1,ensure_ascii=False)
