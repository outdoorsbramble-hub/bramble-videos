import numpy as np, cairocffi as cairo, sys
import rink2 as A
def img(T):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); A.scene_rink(cairo.Context(s), T)
    return np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].astype(int).copy()
for spec in sys.argv[1:]:
    x, y = map(int, spec.split(','))
    A.HIDE_AT = (x, y); vs = []
    for T in np.arange(8, 24, 1.5):
        A.CFG.update(skip=None, only=None); full = img(T)
        A.CFG.update(skip='thief'); nos = img(T)
        A.CFG.update(skip=None, only='thief'); alone = img(T)
        A.CFG.update(skip='thief', only='thief'); gnd = img(T); A.CFG.update(skip=None, only=None)
        own = (np.abs(alone - gnd).sum(2) > 30).sum(); vis = (np.abs(full - nos).sum(2) > 30).sum()
        vs.append(vis / max(1, own))
    print(spec, round(min(vs), 2), round(float(np.mean(vs)), 2), flush=True)
