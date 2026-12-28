import numpy as np, cairocffi as cairo, sys
import ep18, library as A
def img(T):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); A.scene_library(cairo.Context(s), T)
    return np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].astype(int).copy()
name = sys.argv[1]
for T in [float(x) for x in sys.argv[2].split(',')]:
    A.CFG.update(skip=None, only=None); full = img(T)
    A.CFG.update(skip=name); nos = img(T)
    A.CFG.update(skip=None, only=name); alone = img(T)
    A.CFG.update(skip=name, only=name); gnd = img(T); A.CFG.update(skip=None, only=None)
    own = (np.abs(alone - gnd).sum(2) > 30).sum(); vis = (np.abs(full - nos).sum(2) > 30).sum()
    print(name, T, own, vis, round(vis / max(1, own), 2))
