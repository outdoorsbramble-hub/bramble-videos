"""Occlusion check: what share of each suspect's pixels is visible at its reveal (and mid-round)."""
import sys, numpy as np, cairocffi as cairo
import ep18, library as A
def img():
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); A.scene_library(cairo.Context(s), T)
    return np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].astype(int).copy()
for name, ts in (('redbeard', (6, 8.5, 12, 16.9)), ('marge', (25, 28, 31.3)), ('barney', (36, 40, 43.7)), ('squawk', (46,))):
    for T in ts:
        A.CFG['skip'] = None; A.CFG['only'] = None; full = img()
        A.CFG['skip'] = name; nos = img()
        A.CFG['skip'] = None; A.CFG['only'] = name; alone = img()
        A.CFG['only'] = None; A.CFG['skip'] = name; A.CFG['only'] = None
        A.CFG['skip'] = None
        A.CFG['only'] = 'x' if False else None
        # ground only = alone with suspect skipped
        A.CFG['only'] = name; A.CFG['skip'] = name; gnd = img(); A.CFG['only'] = None; A.CFG['skip'] = None
        own = (np.abs(alone - gnd).sum(2) > 30).sum(); vis = (np.abs(full - nos).sum(2) > 30).sum()
        print(name, T, own, vis, round(vis / max(1, own), 2))
