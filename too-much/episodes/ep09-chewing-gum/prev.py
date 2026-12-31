import subprocess,sys,os
ns={}; exec([l for l in open('shots.py') if l.startswith('SH=')][0],ns)
for sh,(a,b) in ns['SH'].items():
    ts=[str((f+.01)/12) for f in range(round(a*12),round(b*12),3)]
    subprocess.run([sys.executable,'/home/claude/bramble-videos/too-much/engine/render.py','.',sh]+ts,env={**os.environ,'TM_SCALE':'.34'},stdout=open('r.log','a'),stderr=subprocess.STDOUT)
print('DONE',file=open('done','w'))
