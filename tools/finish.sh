#!/bin/bash
# Usage: tools/finish.sh <workdir> <out.mp4>  -> joins parts/*.mp4 in SCENES order + mix.wav, loudness -14 LUFS
# ep14: two-pass loudnorm (measure, then normalise with the measured values, linear) so the file lands on -14 LUFS
# instead of ~-14.8 with the old one-pass filter.
set -e
cd $1
python3 - <<'P'
import re; s=open('main.js').read(); names=re.findall(r"\['(\w+)', [\d.]+, [\d.]+\]", s[s.index('export const SCENES'):s.index('const VO')])
open('list.txt','w').write(''.join(f"file 'parts/{n}.mp4'\n" for n in names)); print(names)
P
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy video.mp4
M=$(ffmpeg -hide_banner -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "
import sys,json,re; t=sys.stdin.read(); d=json.loads(t[t.rindex('{'):t.rindex('}')+1])
print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -y -loglevel error -i video.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11:$M:linear=true -ar 48000 -c:a aac -b:a 192k -shortest out.tmp.mp4
mv out.tmp.mp4 "$2"; ffprobe -v error -show_entries format=duration,size -of compact "$2"
ffmpeg -hide_banner -i "$2" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep " I:" || true
