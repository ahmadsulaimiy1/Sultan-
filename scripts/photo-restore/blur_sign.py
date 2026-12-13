import numpy as np,cv2,sys
from PIL import Image
poly=np.array([(24,104),(356,30),(360,74),(26,146)],np.float32)+np.array([60,120],np.float32)  # in 1080-wide coords
for k in ['xl','lg','800']:
    p=f'final/campus-hero-{k}.webp';im=np.asarray(Image.open(p).convert('RGB')).copy()
    f=im.shape[1]/1080;pts=(poly*f).astype(np.int32)
    m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[pts],255);m=cv2.GaussianBlur(m,(0,0),4*f).astype(np.float32)[...,None]/255
    b=cv2.GaussianBlur(im,(0,0),12*f)
    out=(im*(1-m)+b*m).astype(np.uint8);Image.fromarray(out).save(p,'WEBP',quality=88 if k=='xl' else 90,method=6)
