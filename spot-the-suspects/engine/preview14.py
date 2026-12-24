import sys, numpy as np, cv2
from ep14 import render_frame, W, H
ts = [float(x) for x in sys.argv[1].split(',')]
tiles = []
for t in ts:
    s = render_frame(t)
    a = np.ndarray((H, W, 4), np.uint8, s.get_data())[:, :, :3].copy()
    cv2.putText(a, f"{t}", (20, 1900), cv2.FONT_HERSHEY_SIMPLEX, 2, (0,0,255), 4)
    tiles.append(cv2.resize(a, (W//3, H//3), interpolation=cv2.INTER_AREA))
while len(tiles) % 4: tiles.append(np.zeros_like(tiles[0]))
rows = [np.hstack(tiles[i:i+4]) for i in range(0, len(tiles), 4)]
cv2.imwrite(sys.argv[2], np.vstack(rows))
print("ok")
