#!/bin/bash
# cinesheet.sh <episode dir> <out.jpg> t1 t2 ... : render cine-kit stills and tile them (8 per row, 240x426 each)
EP=$1; OUT=$2; shift 2; export NODE_PATH=$(npm root -g); rm -rf $EP/st
node "$(dirname "$0")/../engine/cine/render.cjs" $EP stills "$@" 2>&1 | grep -v "GL Driver" | grep -iv "stall" | tail -3
F=$(ls $EP/st/*.jpg); n=$(echo "$F" | wc -l); i=0; fc=""; ins=""
for f in $F; do ins="$ins -i $f"; fc="$fc[$i]scale=240:426[a$i];"; i=$((i+1)); done
while [ $((i%8)) -ne 0 ]; do ins="$ins -f lavfi -i color=black:s=240x426"; fc="$fc[$i]null[a$i];"; i=$((i+1)); done
r=0; rows=""; for ((k=0;k<i;k+=8)); do fc="$fc$(for ((j=k;j<k+8;j++)); do echo -n "[a$j]"; done)hstack=8[r$r];"; rows="$rows[r$r]"; r=$((r+1)); done
if [ $r -gt 1 ]; then fc="$fc${rows}vstack=$r"; else fc="${fc%;}"; fc="${fc%\[r0\]}"; fi
ffmpeg -loglevel error -y $ins -filter_complex "$fc" -frames:v 1 $OUT
