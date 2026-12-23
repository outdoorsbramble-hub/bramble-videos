#!/bin/bash
# One-off per fresh container (~5 min). Blender as a Python module + voice models.
set -e; cd "$(dirname "$0")"; V=/home/claude/tm-venv; M=/home/claude/tm-models; mkdir -p $M
[ -x $V/bin/python ] || { uv venv -q --python 3.13 $V && uv pip install -q --python $V/bin/python bpy numpy; }
$V/bin/python -c "import bpy;print('blender',bpy.app.version_string)"
python3 -c "import sherpa_onnx,librosa,soundfile,cv2,PIL,scipy,num2words" 2>/dev/null || pip install --break-system-packages -q sherpa-onnx librosa soundfile opencv-python-headless pillow scipy num2words
R=https://github.com/k2-fsa/sherpa-onnx/releases/download
[ -d $M/sherpa-onnx-supertonic-3-tts-int8-2026-05-11 ] || curl -sfL $R/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj -C $M
[ -d $M/sherpa-onnx-whisper-small.en ] || curl -sfL $R/asr-models/sherpa-onnx-whisper-small.en.tar.bz2 | tar xj -C $M
echo READY: render with $V/bin/python, everything else with python3
