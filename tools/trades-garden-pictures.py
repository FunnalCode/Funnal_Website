# turn finished renders into the web pictures: planner views, job thumbnails and the pencil drawings
import cv2,os,numpy as np
G='/home/claude/v/go/'; A='/home/claude/funnal_website/assets/crm/studio/'; os.makedirs(A,exist_ok=True); q=lambda f,im,k:cv2.imwrite(A+f+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,k])
sub={}
def get(n):
    for f in (G+n+'.webp',): 
        if os.path.exists(f): return cv2.imread(f)
    s={'s1':'a1','s2':'a2','s3':'a3','s4':'b1','s5':'b2x','s6':'t1','ine':'b4','ind':'b3'}.get(n) or ('b2' if n[0]=='e' else 'a6'); s='a5' if s=='b2x' else s
    print('stand-in',n); return cv2.resize(cv2.imread(f'/home/claude/v/g/{s}.png'),(1152,648))
for n in ('s1','s2','s3','s4','s5','s6'): q(n,get(n),80)
q('depth',cv2.imread(G+'depth.png'),80)
for n in ('ine','ind'): q(n,get(n),82)
for l in 'ed':
    for c in range(3):
        for w in range(4,8):
            im=get(f'{l}{c}-{w}'); q(f'{l}{c}-{w}',im,81); h=im.shape[0]; t=im[int(h*.17):int(h*.17)+330, 150:150+930]; t=cv2.resize(t,(465,165),interpolation=cv2.INTER_AREA); q(f't-{l}{c}-{w}',t,76)
for w in range(4,8):
    im=get(f'd1-{w}').astype(np.float32); g=cv2.cvtColor(cv2.bilateralFilter(im,7,38,5),cv2.COLOR_BGR2GRAY); L=np.log(g+9); e=np.zeros_like(L)
    for s,k in ((.8,1.),(1.7,.55)): d=cv2.GaussianBlur(L,(0,0),s)-cv2.GaussianBlur(L,(0,0),s*1.7); e+=np.clip(-d*k*7.5,0,1)
    H,W=e.shape; yy,xx=np.mgrid[0:H,0:W]; f=np.exp(-(((xx/W-.462-(yy/H-.55)*.04)/.282)**12+((yy/H-.565-(xx/W-.48)*.03)/.262)**12)); soft=np.clip(cv2.GaussianBlur(e,(0,0),2.2),0,1)*.5; e=np.clip(e,0,1)**.85*f+soft*(1-f)*.45; shade=cv2.GaussianBlur(g,(0,0),3)/255*.10*f
    bg=np.array([47,37,28],np.float32); out=bg+(np.array([246,242,236],np.float32)-bg)*(np.clip(e+shade,0,1)[...,None]); gx=((xx%72==0)|(yy%72==0))*7.; q(f'k-{w}',np.clip(out+gx[...,None],0,255).astype(np.uint8),74)
e=get('e0-6'); q('card',cv2.resize(e[70:640,190:950],(800,600),interpolation=cv2.INTER_AREA),78)
