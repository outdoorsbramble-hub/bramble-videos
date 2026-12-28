"""The 28 Dec layout: one clean studio, one table, one repeated action.  from sets6 import *   (pulls in everything older)
studio(table=True,chair=True,far=False) seamless blue studio; table top z=1.62, y -2.1..-.6; sit Benny with SIT(b)   far=True: no back wall, floor to the horizon
Knob() big volume knob on the table .update(q 0-1); put his right hand on it with Knob.HAND   tag('40','HOURS') clay letters on a little board standing on the table
Balance() the three loops of the balance organ, with a face .update(tilt,t)"""
from sets5 import *
BLUE='#2a86c4'
def studio(table=True,chair=True,far=False,lights=True):
    M=clay; fl=M('stu',BLUE,scale=.45,bump=.35,rough=.7,var=.05)
    if far: rbox('sfl',(120,120,.4),fl,None,(0,45,-.2),bev=.05)
    else:
        n=26; pr=[(-16,0)]+[(7*0+4.2+3.4*math.sin(a),3.4*(1-math.cos(a))) for a in [math.pi/2*i/n for i in range(n+1)]]+[(7.6,22)]; v=[];f=[]
        for y,z in pr: v+=[(-16,y,z),(16,y,z)]
        for i in range(len(pr)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
        mesh('cyc',v,f,fl)
    T=None
    if table:
        T=empty('tbl'); W_=M('twood','#c98645',bump=.6); W2_=M('twood2','#a8672f'); rbox('tt',(4.5,1.6,.24),W_,T,(0,-1.35,1.5),bev=.09)
        for x in(-1.95,1.95):
            for y in(-1.95,-.75): rbox('tl',(.28,.28,1.4),W2_,T,(x,y,.7),bev=.07)
        rbox('tf',(3.7,.14,.34),W2_,T,(0,-1.98,1.24),bev=.06)
    if chair:
        c=empty('chr'); W3=M('chw3','#e0524f'); rbox('cs',(1.5,1.3,.2),W3,c,(0,.25,.82),bev=.09); rbox('cb',(1.5,.18,1.5),W3,c,(0,.95,1.75),bev=.12); [rbox('cl',(.18,.18,.8),W3,c,(x,y,.4),bev=.05) for x in(-.6,.6) for y in(-.2,.8)]
    if lights: world('#4a9fdc',.55); area((-4.2,-8,9),(0,0,2.6),3,1050,(1,.92,.8)); area((5.5,-6.5,5),(0,0,2.6),4,380,(.8,.9,1)); area((1.5,2.5,9.5),(0,-.2,3),3,460,(1,.96,.9)); area((0,-2,9),(0,8,4),6,500,(.75,.9,1))
    return T
def SIT(b,**k):
    "pose him on the chair behind the table; anything in k wins"
    d=dict(hip=(0,.15,1.12),lf=(-.42,-.75,.18),rf=(.42,-.75,.18),lh=(-.95,-.95,1.85),rh=(.95,-.95,1.85)); d.update(k); b.pose(**d)
class Knob:
    HAND=(1.42,-1.30,2.36)
    def __init__(s,loc=(1.42,-1.42,1.62)):
        M=clay; s.g=empty('knb',None,loc); rbox('kbx',(1.15,.75,.86),M('kbx','#2a2440'),s.g,(0,0,.44),bev=.14); s.d=empty('kdl',s.g,(0,-.42,.46)); inst(IB().lathe([(0,-.02),(.36,-.02),(.36,.16),(.32,.2),(0,.2)],'#ffd23c',(0,0,0),UP,30).se((0,-.215,.2),(.05,.03,.12),'#d8352e',.4,k=14).done('kdl'),(0,0,0),(0,0,0),1.).parent=s.d
        cs=('#5ddb6a','#a8e04a','#ffd23c','#ff9a1f','#ff5a3a','#d8202e')
        for i,c in enumerate(cs): a=math.radians(220-52*i); ball('kt',(.05,.035,.05),gloss('kt'+c,c,.4,.6),s.g,(.47*math.cos(a),-.39,.46+.40*math.sin(a)),seg=10,lmp=0)
    def update(s,q): s.d.rotation_euler=(0,math.radians(-130+260*q),0)
def tag(big,small,loc=(-1.50,-1.5,1.62),col='#d8352e',bg='#fff4e2',w=1.62,h=1.5):
    "little standing board, two lines: big number, small word"
    g=empty('tag',None,loc); rbox('tgb',(w,.18,h),clay('tg'+bg,bg),g,(0,0,h/2),bev=.12); n=num(big,col,.78 if len(big)<3 else .62,g); n.location=(0,-.15,h*.62); m=num(small,'#2a2440',.40,g); m.location=(0,-.15,h*.22); return g
class Balance:
    "ear balance organ: three hollow loops on a snail base, little ball rolling in each"
    def __init__(s):
        s.g=empty('bal'); M=clay('balm','#ff9f6b',rough=.4); M2=clay('balm2','#ff8fae',rough=.4); s.L=[]
        for i,(rot,c,R) in enumerate((((0,.05,0),(0,0,1.35),1.25),((.25,.6,1.15),(-1.25,.25,.85),1.0),((1.35,.15,.25),(1.15,.15,.75),1.0))):
            e=empty('lp',s.g,c); e.rotation_euler=rot; t=Tube('lpt',.24,(M,M2,M)[i],e,n=25); t.update([(R*math.cos(j*math.pi/12),0,R*math.sin(j*math.pi/12)) for j in range(25)]); b=ball('lb',.19,gloss('lb','#7fe8ff',.2,.5),e,seg=18,lmp=0); s.L.append((b,R))
        ball('bb',(1.25,.95,1.05),M,s.g,(0,0,-.55),seg=48); s.f=Face(s.g,(0,-.86,-.55),.72,M,gap=.5,browc='#8a2f4a'); inst(IB().torus(.62,.26,'#ff9f6b',k=36).torus(.24,.2,'#ff8fae',(0,-.12,0),(0,0,0)).done('snail'),(1.75,-.1,-.95),UP,1.1).parent=s.g
    def update(s,loc,rot,t,**f):
        s.g.location=loc; s.g.rotation_euler=(0,rot,0); s.f.pose(**f)
        for i,(b,R) in enumerate(s.L): a=-math.pi/2-rot*2.2+.5*math.sin(t*3.4+i*1.3); b.location=(R*math.cos(a),-.17,R*math.sin(a))
def crewcup(col='#ff7fb0'): return inst(IB().lathe([(0,0),(.2,0),(.24,.04),(.27,.5),(.23,.5),(.2,.1),(0,.1)],col,k=22).torus(.13,.045,col,(.33,0,.27),UP,1,18,8).done('ccup'+col),(0,0,0),(0,0,0),1.)
