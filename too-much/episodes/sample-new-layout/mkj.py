import json
dur=json.load(open('audio/dur.json'))
VO=dict(n1=.05,n2=3.62,n3=6.0,n4=7.42,n5=9.42,n6=11.1,n7=13.85,n8=15.72,n9=17.48,n10=19.76,n11=21.58,n12=22.98,n13=25.22,n14=26.68,n15=29.5,n16=31.22,n17=33.12,n18=37.17,n19=39.46,n20=42.74,n21=46.42,n22=49.62,n23=53.4)
J=dict(slug="ep06b-loud-music",END=57.3333,VO=VO,skip=['n1','n23'],title=["What happens if you listen to","TOO MUCH","LOUD MUSIC?"],title_until=2.75,word_y=1470,source_y=1590,
words=dict(n2="By the end, it isn't even SOUND",n5="Safe for 40_HOURS a week.",n6="100_SPEAKERS. 20_MINUTES, tops.",n9="1,000. Under 3_MINUTES.",n10="THREADS between the hairs SNAP.",n11="Everything goes MUFFLED.",n12="1_MILLION. INSTANT damage.",n13="The hearing cells DIE.",n14="A CHICKEN can grow them back. You CAN'T.",n15="Now the BASS shakes your CHEST.",n16="A LUNG can spring a LEAK.",n17="RARE. But it's happened, at REAL concerts.",n18="10_BILLION. Your EARDRUMS BURST.",n19="A VOLCANO once did that to SAILORS, 40_MILES away.",n20="100_BILLION. The AIR can't shake any HARDER.",n21="So it stops being SOUND, and becomes a BLAST.",n22="NO concert gets close. But if your ears RING, take a BREAK.",n3="1_SPEAKER. EASY."),
meter=[[5.5,.03,"1"],[11.0,.30,"100"],[17.4167,.45,"1,000"],[22.9167,.64,"1 MILLION"],[36.6667,.85,"10 BILLION"],[42.6667,1.,"100 BILLION"],[49.9,.03,"1"]],meter_word="SPEAKERS",meter_on=[5.55,53.35],
whip=[5.5,11.0,17.4167,22.9167,36.6667,42.6667],question=[53.4,["So, how loud is","YOURS,","right now?"]],
sources=[[9.4,10.9,"Source: World Health Organization"],[12.3,13.7,"Source: World Health Organization"],[13.9,17.3,"Sources: Univ. of Manchester, Noise & Health journal"],[18.4,19.6,"Source: World Health Organization"],[19.8,22.8,"Sources: US Nat. Institutes of Health, Univ. of Kentucky"],[23.5,25.1,"Source: American Speech-Language-Hearing Assoc."],[25.3,29.2,"Sources: Stanford Medicine, Univ. of Rochester"],[31.2,35.6,"Source: Thorax medical journal, 2004"],[39.6,42.5,"Sources: Nautilus, BBC Wildlife (Krakatoa, 1883)"],[44.4,49.3,"Sources: Nautilus, BBC Science Focus"]])
for k,v in J['words'].items():
    a,b=len(v.split()),len(dur[k]['text'].split()); print(k,a,b) if a!=b else 0
L=list(VO.items())
for (k,t),(k2,t2) in zip(L,L[1:]): 
    g=t2-t-dur[k]['dur']; 
    if g<.04: print('OVERLAP',k,k2,round(g,2))
json.dump(J,open('episode.json','w'),indent=1)
