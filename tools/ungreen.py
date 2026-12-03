"""Remove a green-screen background by flood fill from the borders; enclosed green (e.g. a shirt) is kept and recoloured white.
usage: python3 -I ungreen.py IN OUT [maxH]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src,dst=sys.argv[1],sys.argv[2];maxH=int(sys.argv[3]) if len(sys.argv)>3 else 700
a=np.array(Image.open(src).convert('RGB')).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
gs=g-np.maximum(r,b);green=gs>60
lab,n=ndimage.label(green);edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(edge));bg=ndimage.binary_dilation(bg,iterations=1)
keep=ndimage.binary_fill_holes(~bg);l2,n2=ndimage.label(keep);keep=l2==(1+int(np.argmax(ndimage.sum(keep,l2,range(1,n2+1)))))
inner=keep&(gs>40)                                   # enclosed green → white cloth with the same shading
lum=(g*0.8).clip(0,255)
for ch,base in zip(range(3),(244,242,236)):a[...,ch]=np.where(inner,(base*lum/255*1.15).clip(0,255),a[...,ch])
r,g,b=a[...,0],a[...,1],a[...,2];g2=np.where((g>np.maximum(r,b))&~inner,np.maximum(r,b),g);a[...,1]=g2   # despill edges
im=Image.fromarray(a.astype(np.uint8));alpha=Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0))
im.putalpha(alpha);im=im.crop(im.getbbox())
if im.height>maxH:im=im.resize((round(im.width*maxH/im.height),maxH),Image.LANCZOS)
im.save(dst,optimize=True);print(dst,im.size,'enclosed green px:',int(inner.sum()))
