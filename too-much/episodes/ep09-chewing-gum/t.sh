#!/bin/bash
# t.sh SHOT off1 off2.. : stills at offsets into the shot
cd /home/claude/ep/ep09; S=$1; shift; T=$(python3 -c "
ns={};exec([l for l in open('shots.py') if l.startswith('SH=')][0],ns);a,b=ns['SH']['$S'];print(*[round(a+float(x)*(b-a)+.01,3) for x in '$*'.split()])"); TM_SCALE=${TS:-.5} /home/claude/tm-venv/bin/python /home/claude/bramble-videos/too-much/engine/render.py . $S $T 2>&1 | grep -vE "^Fra|Saved|Time|^$|Blender|Read" | tail -12
