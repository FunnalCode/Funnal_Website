import cv2,sys,numpy as np
a,b,k=sys.argv[1],sys.argv[2],float(sys.argv[3]); im=cv2.imread(a); h,w=im.shape[:2]
q=cv2.resize(im,(w//4,h//4),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY); m=cv2.inRange(g,232,255); q[m==0]=0
s=w/1920; o=np.zeros_like(im)
for sd,am in ((5,.55),(16,.6),(44,.5)):
    o=cv2.add(o,cv2.convertScaleAbs(cv2.resize(cv2.GaussianBlur(q,(0,0),sd*s),(w,h),interpolation=cv2.INTER_LINEAR),alpha=am*k))
cv2.imwrite(b,cv2.subtract(cv2.add(im,o),np.zeros_like(im)),[cv2.IMWRITE_WEBP_QUALITY,84,cv2.IMWRITE_JPEG_QUALITY,90])
