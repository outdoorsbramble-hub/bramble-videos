import numpy as np, cairocffi as cairo, sys
import square as A
def img(T):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); A.scene_square(cairo.Context(s), T)
    return np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].astype(int).copy()
name = sys.argv[1]
t0, t1, dt = [float(x) for x in sys.argv[2].split(':')]
res = []
T = t0
while T <= t1 + 1e-6:
    A.CFG.update(skip=set(), only=None); full = img(T)
    A.CFG.update(skip={name}); nos = img(T)
    A.CFG.update(skip=set(), only=name); alone = img(T)
    A.CFG.update(skip={name}, only=name); gnd = img(T); A.CFG.update(skip=set(), only=None)
    own = (np.abs(alone - gnd).sum(2) > 30).sum(); vis = (np.abs(full - nos).sum(2) > 30).sum()
    r = vis / max(1, own); res.append((r, T))
    T += dt
res.sort()
print(name, 'min', [(round(r, 2), round(t, 2)) for r, t in res[:6]], 'mean', round(sum(r for r, _ in res) / len(res), 2))
