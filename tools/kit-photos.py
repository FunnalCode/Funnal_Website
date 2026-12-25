# A brand kit's photos, sized for the CRM: a full one for big spaces and a small square for lists. Run: python3 tools/kit-photos.py <kit>/Photography orlestone|tenon
import cv2,sys,os,numpy as np
S=sys.argv[1]; O=os.path.join(os.path.dirname(__file__),'../assets/'+sys.argv[2]+'/')
CROP={'Solitaire':(.49,.47,.8),'Pendant':(.5,.44,.72),'Packaging':(.47,.5,.8),'Embrace':(.4,.55,.7),'Halo':(.45,.5,.86),'Cathedral':(.5,.46,.98),'Hoops':(.52,.47,.8),'Pearls':(.5,.5,.94),'Emerald':(.52,.47,.86),'Pear':(.5,.5,.84),'Band':(.49,.5,.88),'Bracelet':(.5,.47,1)}
for f in sorted(os.listdir(S)):
    n=f[:-4]; a=cv2.imread(S+'/'+f); h,w=a.shape[:2]
    if w<700: # the kit's smaller photos: enlarge carefully once, so the browser doesn't have to
        b=cv2.resize(a,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_LANCZOS4); g=cv2.GaussianBlur(b,(0,0),1.5); b=cv2.addWeighted(b,1.45,g,-.45,0)
    else: b=a
    cv2.imwrite(O+n.lower()+'.webp',b,[cv2.IMWRITE_WEBP_QUALITY,80])
    x,y,z=CROP.get(n,(.5,.5,1)); s=int(min(h,w)*z); l=int(min(max(0,w*x-s/2),w-s)); t=int(min(max(0,h*y-s/2),h-s)); c=a[t:t+s,l:l+s]
    c=cv2.resize(c,(360,360),interpolation=cv2.INTER_AREA if s>360 else cv2.INTER_CUBIC); cv2.imwrite(O+n.lower()+'-s.webp',c,[cv2.IMWRITE_WEBP_QUALITY,80])
