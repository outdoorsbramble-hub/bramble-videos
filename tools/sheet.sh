#!/bin/bash
# usage: sheet.sh out.jpg t1 t2 ... (uses stills/s_<t>.jpg), 3 per row at 360x640
args=(); for t in "${@:2}"; do args+=(-i "stills/s_$t.jpg"); done; n=$(( $# - 1 ))
f=""; for i in $(seq 0 $((n-1))); do f+="[$i:v]scale=360:640,drawtext=text='$(echo ${@:$((i+2)):1})':x=8:y=8:fontsize=28:fontcolor=yellow:box=1:boxcolor=black[v$i];"; done
cols=3; rows=$(( (n+cols-1)/cols )); lay=""; for i in $(seq 0 $((n-1))); do lay+="$(( (i%cols)*360 ))_$(( (i/cols)*640 ))|"; done
ff=""; for i in $(seq 0 $((n-1))); do ff+="[v$i]"; done
ffmpeg -y -loglevel error "${args[@]}" -filter_complex "${f}${ff}xstack=inputs=$n:layout=${lay%|}:fill=black" -frames:v 1 "$1"
