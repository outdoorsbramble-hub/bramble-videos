import cv2,numpy as np,sys,math
fs=sys.argv[2:]; w=400; ims=[]
for f in fs:
    im=cv2.imread(f); im=cv2.resize(im,(w,int(w*16/9)),interpolation=cv2.INTER_AREA); cv2.putText(im,f.split('/')[-1][:-4],(8,24),0,.7,(0,0,255),2); ims.append(im)
c=5
while len(ims)%c: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+c]) for i in range(0,len(ims),c)]))
