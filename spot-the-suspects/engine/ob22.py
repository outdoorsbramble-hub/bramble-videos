import numpy as np, cairocffi as cairo, sys
import ep22, stands as A
def img(T):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); A.scene_stands(cairo.Context(s), T)
    return np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].astype(int).copy()
A.CFG['hook'] = False
for T in [float(x) for x in sys.argv[1].split(',')]:
    A.CFG.update(skip=None, only=None); full = img(T)
    A.CFG.update(skip='thief'); nos = img(T)
    A.CFG.update(skip=None, only='thief'); alone = img(T)
    A._BG_only = True
    A.CFG.update(skip='thief', only='thief'); gnd = img(T); A.CFG.update(skip=None, only=None)
    own = (np.abs(alone - gnd).sum(2) > 30).sum(); vis = (np.abs(full - nos).sum(2) > 30).sum()
    print('thief', T, own, vis, round(vis / max(1, own), 2))
