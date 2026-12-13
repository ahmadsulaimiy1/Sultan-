import sys,json,os,glob,time;sys.path.insert(0,'.')
from sr import load,upscale
from PIL import Image,ImageOps
src=json.load(open('sources.json'))
stems=sorted({os.path.basename(f)[:-8] for f in glob.glob('/home/user/Sultan-/assets/images/graded/*-lg.webp')})+['founder-ceo','imam-ahmad-sulaimiy','shaykh-abubakr-solah']
net=load(0.5)
for s in stems:
    out=f'sr/{s}.png'
    if os.path.exists(out): continue
    im=ImageOps.exif_transpose(Image.open(src[s])).convert('RGB')
    t=time.time();o=upscale(net,im)
    W=min(o.width,3200) if o.width>=o.height else round(min(o.height,3200)*o.width/o.height)
    if W<o.width: o=o.resize((W,round(o.height*W/o.width)),Image.LANCZOS)
    o.save(out,compress_level=1);print(s,im.size,'->',o.size,round(time.time()-t),'s',flush=True)
print('DONE')
