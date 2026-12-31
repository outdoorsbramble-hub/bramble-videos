import sys, os, subprocess, numpy as np
from ep21 import render_frame, SEGS as SCENES, W, H, FPS
name = sys.argv[1]
_, a, b = next(s for s in SCENES if s[0] == name)
n0, n1 = round(a * FPS), round(b * FPS)
tmp = f"{name}.tmp.mp4"
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgra',
    '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast',
    '-pix_fmt', 'yuv420p', '-r', str(FPS), tmp], stdin=subprocess.PIPE)
for i in range(n0, n1):
    s = render_frame(i / FPS)
    p.stdin.write(bytes(s.get_data()))
p.stdin.close()
if p.wait() == 0:
    os.rename(tmp, f"{name}.mp4"); print(name, 'done', n1 - n0)
