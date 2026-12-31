import sys,cv2,numpy as np
sys.argv=['x','.']; exec(open('/home/claude/bramble-videos/too-much/engine/comp4.py').read().split("if __name__")[0])
import cv2
T=[i*.25 for i in range(int(J['END']/.25))]
per=66
for s in range(0,len(T),per):
    ims=[]
    for t in T[s:s+per]:
        im=cv2.resize(frame(t+.01),(180,320),interpolation=cv2.INTER_AREA); cv2.putText(im,f'{t:.2f}',(3,316),0,.42,(255,255,255),1); ims.append(im)
    while len(ims)%11: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(f'p{s//per}.jpg',np.vstack([np.hstack(ims[i:i+11]) for i in range(0,len(ims),11)]))
