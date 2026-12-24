"""Render an episode.  python render.py EPDIR            -> every missing frame of every shot (safe to re-run: it resumes)
   python render.py EPDIR SHOT t1 t2 ...  -> test stills at those times, into EPDIR/st
EPDIR/shots.py defines FPS-independent SH={'s1':(start,end),...} and one builder per shot returning f(t,k)."""
import sys,os,time,subprocess
EP=os.path.abspath(sys.argv[1]); ENG=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[ENG,EP]
if len(sys.argv)==2:
    src=open(EP+'/shots.py').read(); ns={}; line=[l for l in src.split('\n') if l.startswith('SH=')][0]; exec(line,ns)
    os.makedirs(EP+'/fr',exist_ok=True)
    os.environ.setdefault('PYTHONHASHSEED','0')   # same lumps every run, so re-rendered frames match
    for sh in ns['SH']: subprocess.run([sys.executable,__file__,EP,sh],check=True)
    sys.exit()
from kit import *; reset()
from sets import *; from items import *
exec(open(EP+'/shots.py').read())
FPS=12; sh=sys.argv[2]; ts=[float(x) for x in sys.argv[3:]]
a,b=SH[sh]; d=EP+('/st' if ts else '/fr'); os.makedirs(d,exist_ok=True)
fr=[int(t*FPS) for t in ts] or [f for f in range(round(a*FPS),round(b*FPS)) if not os.path.exists(f'{d}/f{f:04d}.jpg')]
if fr:
    sc=float(os.environ.get('TM_SCALE',1)); setup(int(720*sc)//2*2,int(1280*sc)//2*2,6); fn=globals()[sh]()
    for f in fr:
        q=time.time(); fn(f/FPS,f); boil(f//2); render(f'{d}/tmp_{sh}.jpg'); os.replace(f'{d}/tmp_{sh}.jpg',f'{d}/f{f:04d}.jpg'); print('F',sh,f,round(time.time()-q,1),flush=True)
