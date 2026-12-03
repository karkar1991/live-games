"""Remove a painted (fake) checkerboard / light background by flood-filling from the borders.
usage: python3 -I unchecker.py IN OUT [maxH]"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
src,dst=sys.argv[1],sys.argv[2];maxH=int(sys.argv[3]) if len(sys.argv)>3 else 700
im=Image.open(src).convert('RGB');a=np.array(im).astype(int)
mx,mn=a.max(2),a.min(2)
bgish=(mn>185)&((mx-mn)<22)                       # light, grey/white = checker squares
lab,n=ndimage.label(bgish)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(edge))
bg=ndimage.binary_opening(bg,iterations=1)
keep=~bg
lab2,n2=ndimage.label(keep);sz=ndimage.sum(keep,lab2,range(1,n2+1))
keep=lab2==(1+int(np.argmax(sz)))                 # biggest piece = the character
keep=ndimage.binary_fill_holes(keep)
alpha=Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
out=im.copy();out.putalpha(alpha)
bb=out.getbbox();out=out.crop(bb)
if out.height>maxH:out=out.resize((round(out.width*maxH/out.height),maxH),Image.LANCZOS)
out.save(dst,optimize=True);print(dst,out.size)
