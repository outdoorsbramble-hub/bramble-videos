#!/bin/bash
# extract rendered 3D bars into f3d/%05d.jpg at their global frame numbers (68 frames per bar)
mkdir -p f3d
for f in scenes/b??.mp4; do n=$(basename $f .mp4); n=$((10#${n#b})); [ -e f3d/.done_$n ] && continue
  ffmpeg -loglevel error -y -i $f -q:v 2 -start_number $((n*68)) f3d/%05d.jpg && touch f3d/.done_$n; done
