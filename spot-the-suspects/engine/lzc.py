import sys, cairocffi as cairo, cv2, numpy as np
import library as L
out = []
for spec in sys.argv[1].split(','):
    t, x, y = [float(v) for v in spec.split(':')]
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); L.scene_library(cairo.Context(s), t)
    a = np.ndarray((1920, 1080, 4), np.uint8, s.get_data())[:, :, :3].copy()
    x0, y0 = int(max(0, min(780, x - 150))), int(max(0, min(1620, y - 150)))
    out.append(cv2.resize(a[y0:y0+300, x0:x0+300], (450, 450), interpolation=cv2.INTER_CUBIC))
cv2.imwrite(sys.argv[2], np.hstack(out))
