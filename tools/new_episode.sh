#!/bin/bash
# Usage: tools/new_episode.sh ep02-fire-on-snow   -> makes /home/claude/work/<name> from engine/
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"; W=/home/claude/work/$1
mkdir -p $W && cp $REPO/engine/* $W/ && ln -sfn /home/claude/bramble-deps/node_modules $W/node_modules && rm -f $W/dur.json
echo $W
