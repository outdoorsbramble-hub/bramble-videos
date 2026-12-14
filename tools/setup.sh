#!/bin/bash
# One-time setup per session: 3D/render deps, narrator voice model. Safe to re-run.
set -e
DEPS=/home/claude/bramble-deps
mkdir -p $DEPS && cp "$(dirname "$0")/../engine/package.json" $DEPS/
cd $DEPS && [ -d node_modules/three ] || npm install --silent
pip install --break-system-packages -q kokoro-onnx soundfile scipy 2>/dev/null
mkdir -p ~/kokoro && cd ~/kokoro
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s $f ] || curl -sSL -o $f $B$f; done
which google-chrome ffmpeg >/dev/null && echo "setup ok"
