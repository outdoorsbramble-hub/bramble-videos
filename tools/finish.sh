#!/bin/bash
# Usage: tools/finish.sh <workdir> <out.mp4>  -> joins parts/*.mp4 in SCENES order + mix.wav, loudness -14 LUFS
set -e
cd $1
python3 - <<'P'
import re; s=open('main.js').read(); names=re.findall(r"\['(\w+)', [\d.]+, [\d.]+\]", s[s.index('export const SCENES'):s.index('const VO')])
open('list.txt','w').write(''.join(f"file 'parts/{n}.mp4'\n" for n in names)); print(names)
P
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy video.mp4
ffmpeg -y -loglevel error -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest out.tmp.mp4
mv out.tmp.mp4 "$2"; ffprobe -v error -show_entries format=duration,size -of compact "$2"
