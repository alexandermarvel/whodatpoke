"""Check original RGB preservation in every new promo product cutout master."""
import sys,json,hashlib
from pathlib import Path
root=Path(__file__).resolve().parent.parent;sys.path.insert(0,str(root/'.product-tools/python'))
import numpy as np
from PIL import Image
directory=root/'assets/promo-products';report=json.loads((directory/'masters/report.json').read_text());regions=json.loads((directory/'photo-regions.json').read_text())
for pid,record in report.items():
    source=directory/f'source/{pid}.webp';original=np.asarray(Image.open(source).convert('RGB'));master=np.asarray(Image.open(directory/f'masters/{pid}.png'))
    assert master.shape[:2]==original.shape[:2] and master.shape[2]==4,pid
    assert np.array_equal(original,master[:,:,:3]),'Source pixels changed for '+pid
    assert record['sha256']==hashlib.sha256(source.read_bytes()).hexdigest(),pid
    assert master[:,:,3].min()==0 and master[:,:,3].max()>220,'Missing transparent cutout for '+pid
    assert (master[:,:,3]>127).mean()>.02,'Missing physical product silhouette for '+pid
    if pid in regions:
        h,w=master.shape[:2];region=regions[pid];rw,rh=region['referenceSize'];left,top,right,bottom=region['bounds'];ys,xs=np.where(master[:,:,3]>0)
        assert xs.min()>=round(left/rw*w) and xs.max()<=round(right/rw*w) and ys.min()>=round(top/rh*h) and ys.max()<=round(bottom/rh*h),pid
print(json.dumps({'result':'PASS','newMasters':len(report),'originalRGBPreserved':True,'exactVariantRegions':len(regions)}))
