import sys, cairocffi as cairo, cv2, numpy as np, museum
t = float(sys.argv[1]); boxes = [tuple(map(int, b.split(':'))) for b in sys.argv[2].split(',')]
s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); museum.scene_museum(cairo.Context(s), t)
a = np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].copy()
tiles = [cv2.resize(a[y:y+h, x:x+w], (w*2, h*2), interpolation=cv2.INTER_CUBIC) for x, y, w, h in [(b[0], b[1], 300, 300) for b in boxes]]
cv2.imwrite(sys.argv[3], np.hstack(tiles))
