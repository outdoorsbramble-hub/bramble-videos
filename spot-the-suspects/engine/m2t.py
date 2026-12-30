import sys, cairocffi as cairo, market2 as M, numpy as np, cv2
# args: st:cx:cy:zoom,... out.png   (zoomed world crops)
tiles=[]
for spec in sys.argv[1].split(','):
    st,cx,cy,z=[float(v) for v in spec.split(':')]
    s=cairo.ImageSurface(cairo.FORMAT_RGB24,1080,1920); c=cairo.Context(s)
    c.translate(540,960); c.scale(z,z); c.translate(-cx,-cy)
    M.scene_market(c,st)
    a=np.ndarray((1920,1080,4),np.uint8,s.get_data())[:,:,:3].copy()
    tiles.append(cv2.resize(a,(540,960),interpolation=cv2.INTER_AREA))
cv2.imwrite(sys.argv[2],np.hstack(tiles))
