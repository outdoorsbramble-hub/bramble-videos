import numpy as np, cv2
rng=np.random.default_rng(3); N=1024
def tn(beta,lo,hi):
    f=np.fft.fftfreq(N)*N; r=np.hypot(*np.meshgrid(f,f)); a=np.where((r>=lo)&(r<=hi),np.maximum(r,1)**-beta,0)
    x=np.fft.ifft2(np.fft.fft2(rng.standard_normal((N,N)))*a).real; return x/x.std()
h=tn(1.2,2,14)*.55+tn(1.3,14,80)*.16
# thumbprints: loops stamped at random (tileable)
fp=np.zeros((N,N)); y,x=np.mgrid[0:N,0:N]
for i in range(16):
    cx,cy=rng.uniform(0,N,2); th=rng.uniform(0,np.pi); s=rng.uniform(55,85)
    dx=(x-cx+N/2)%N-N/2; dy=(y-cy+N/2)%N-N/2; u=dx*np.cos(th)+dy*np.sin(th); v=-dx*np.sin(th)+dy*np.cos(th)
    d=np.hypot(u,v*.72+.0025*u*u); m=np.exp(-(np.hypot(u,v*.75)/s)**4); fp+=m*(np.sin(d*2*np.pi/8.5)*.10-.35)
h=h+fp; h=(h-h.min())/(h.max()-h.min()); cv2.imwrite('clay_h.png',(h*65535).astype(np.uint16))
