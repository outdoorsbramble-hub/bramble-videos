import sys; sys.path.insert(0,'/home/claude/bramble-videos/too-much/engine')
from sound import *; import os
EP=os.path.dirname(os.path.abspath(__file__)); J=json.load(open(EP+'/episode.json')); S=Mix(J['END'],J['VO'],EP)
S.m(0,sting([48,55,60])); S.sec(.2,.9,'panic'); S.sec(0,.5,'bounce'); S.sec(.5,1,'tip'); S.fx(.5,boing(),.5); S.fx(.1,burp(),.5); S.write()
