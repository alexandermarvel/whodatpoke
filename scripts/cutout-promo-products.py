"""Preserve original product RGB; reuse the approved non-generative alpha pipeline."""
import importlib.util,json,sys,hashlib,time,argparse
from pathlib import Path
root=Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location('cutouts',root/'scripts/cutout-product-photos.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
ids=json.loads((root/'.promo-research/pending-product-artwork.json').read_text())
args=argparse.ArgumentParser();args.add_argument('--ids',nargs='*',type=int);args=args.parse_args();ids=args.ids if args.ids is not None else ids
out=root/'assets/promo-products/masters';out.mkdir(parents=True,exist_ok=True)
options=m.ort.SessionOptions();options.intra_op_num_threads=4;options.inter_op_num_threads=1
session=m.ort.InferenceSession(str(root/'.product-tools/birefnet-general-lite.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
name=session.get_inputs()[0].name;report_file=out/'report.json';report=json.loads(report_file.read_text()) if report_file.exists() else {};start=time.time()
regions=json.loads((root/'assets/promo-products/photo-regions.json').read_text())
for i,pid in enumerate(ids,1):
    source=root/f'assets/promo-products/source/{pid}.webp';dest=out/f'{pid}.png'
    image=m.Image.open(source).convert('RGB');mask=m.white_studio_mask(image);method='edge-connected white studio backdrop'
    if mask is None:
        arr=m.np.asarray(image.resize((1024,1024),m.Image.Resampling.LANCZOS),dtype=m.np.float32)/255
        tensor=((arr-m.np.array([.485,.456,.406],dtype=m.np.float32))/m.np.array([.229,.224,.225],dtype=m.np.float32)).transpose(2,0,1)[None]
        logits=session.run(None,{name:tensor})[0][0,0];pred=1/(1+m.np.exp(-m.np.clip(logits,-50,50)));pred=(pred-pred.min())/max(float(pred.max()-pred.min()),1e-6)
        mask=m.package_mask(pred,'collection-box').resize(image.size,m.Image.Resampling.LANCZOS);method='BiRefNet alpha segmentation'
    if str(pid) in regions:
        from PIL import ImageChops
        region=regions[str(pid)];rw,rh=region['referenceSize'];bounds=region['bounds'];selection=m.Image.new('L',image.size);draw=m.ImageDraw.Draw(selection)
        if region.get('polygon'):
            draw.polygon([(round(x/rw*image.width),round(y/rh*image.height)) for x,y in region['polygon']],fill=255);mask=selection.filter(m.ImageFilter.GaussianBlur(.25));method='reviewed physical package outline'
        else:
            draw.rectangle([round(bounds[0]/rw*image.width),round(bounds[1]/rh*image.height),round(bounds[2]/rw*image.width),round(bounds[3]/rh*image.height)],fill=255);mask=ImageChops.multiply(mask,selection);method+='; reviewed exact packaging variant region'
    rgba=image.convert('RGBA');rgba.putalpha(mask);rgba.save(dest,optimize=True)
    assert m.np.array_equal(m.np.asarray(image),m.np.asarray(m.Image.open(dest))[:,:,:3]),'Original RGB changed'
    report[str(pid)]={'rgbPreserved':True,'method':method,'sha256':hashlib.sha256(source.read_bytes()).hexdigest()}
    print(f'{i}/{len(ids)} {pid}: ready, {time.time()-start:.1f}s',flush=True)
(out/'report.json').write_text(json.dumps(report,indent=2))
