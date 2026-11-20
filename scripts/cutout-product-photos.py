"""Non-generative cutouts: infer alpha only; retain every source RGB pixel.

User selected original-photo background removal on 2026-11-16.
BiRefNet preprocessing follows rembg's BiRefNet session implementation.
The authoring model and native runtime are never shipped to the website.
"""
import argparse, hashlib, json, re, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / '.product-tools/python'))
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.spatial import ConvexHull

PLACEHOLDER = '1bd16dafeeb3ac511470e7b51561497939fa27bf64f824477988b4a7b15875f3'

def white_studio_mask(image, preserve_outline=False):
    rgb = np.asarray(image)
    white = (rgb.min(axis=2) >= 245) & (rgb.max(axis=2).astype(int) - rgb.min(axis=2) <= 12)
    border = np.concatenate([white[0], white[-1], white[:, 0], white[:, -1]])
    if border.mean() < .92:
        return None
    seed = np.zeros_like(white)
    seed[0], seed[-1], seed[:, 0], seed[:, -1] = white[0], white[-1], white[:, 0], white[:, -1]
    outside = ndimage.binary_propagation(seed, mask=white)
    foreground = ~outside
    labels, count = ndimage.label(foreground)
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    keep = sizes >= max(30, sizes.max() * .01)
    keep[0] = False
    foreground = keep[labels]
    # Fill enclosed white print/window regions; the actual package's RGB stays untouched.
    foreground = ndimage.binary_fill_holes(foreground)
    if preserve_outline:
        # Display headers often step inward above the trays. A convex outline
        # would keep triangular pieces of white background around those tabs.
        return Image.fromarray(foreground.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(.35))
    return package_mask(foreground.astype(np.float32), 'studio')

def package_mask(pred, product_type):
    labels, count = ndimage.label(pred > .5)
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    if not count:
        raise RuntimeError('No product detected')
    largest = int(sizes.argmax())
    chosen = [largest]
    for label in range(1, count + 1):
        if label == largest or sizes[label] < sizes[largest] * .55:
            continue
        ys, xs = np.where(labels == label)
        aspect = (xs.max() - xs.min() + 1) / (ys.max() - ys.min() + 1)
        if .45 < aspect < 1.85:
            chosen.append(label)
    # Product boxes and tins are convex. Recover window/print holes and remove detached ad logos.
    mask = Image.new('L', (pred.shape[1], pred.shape[0]))
    draw = ImageDraw.Draw(mask)
    for label in chosen:
        component = labels == label
        boundary = component & ~ndimage.binary_erosion(component)
        ys, xs = np.where(boundary)
        points = np.column_stack([xs, ys])
        if len(points) < 3:
            continue
        hull = ConvexHull(points)
        draw.polygon([tuple(map(int, point)) for point in points[hull.vertices]], fill=255)
    return mask.filter(ImageFilter.GaussianBlur(.35))

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ids', nargs='*', type=int)
    parser.add_argument('--overwrite', action='store_true')
    args = parser.parse_args()
    data = json.loads(re.search(r'window\.EXPANSION_PRODUCT_DATA\s*=\s*(.*);', (ROOT / 'expansion-product-data.js').read_text(encoding='utf-8'), re.S)[1])
    products = {p['id']: p for s in data['sets'].values() for p in s.get('products', [])
                if not p.get('localImage') or not (ROOT / p['localImage']).is_file()}
    selected = [p for p in products.values() if args.ids is None or p['id'] in args.ids]
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(str(ROOT / '.product-tools/birefnet-general-lite.onnx'), sess_options=options, providers=['CPUExecutionProvider'])
    input_name = session.get_inputs()[0].name
    outdir = ROOT / 'assets/products/cutouts'
    outdir.mkdir(parents=True, exist_ok=True)
    mean = np.array([.485, .456, .406], dtype=np.float32).reshape(1, 1, 3)
    std = np.array([.229, .224, .225], dtype=np.float32).reshape(1, 1, 3)
    report_path = outdir / 'processing-report.json'
    report = json.loads(report_path.read_text()) if report_path.exists() else {'method': 'BiRefNet-General-Lite alpha segmentation; original RGB retained', 'products': {}}
    report['products'] = {pid: item for pid, item in report['products'].items() if int(pid) in products}
    override_file = ROOT / 'assets/products/cutout-overrides.json'
    overrides = json.loads(override_file.read_text()) if override_file.exists() else {}
    start = time.time()
    for number, p in enumerate(selected, 1):
        pid = p['id']
        dest = outdir / f'{pid}.png'
        source = ROOT / f'assets/products/source/{pid}.webp'
        source_hash = hashlib.sha256(source.read_bytes()).hexdigest()
        if source_hash == PLACEHOLDER:
            report['products'][str(pid)] = {'status': 'unavailable', 'reason': 'The catalog image is a no-image placeholder.', 'sourceSha256': source_hash}
            print(f'{number}/{len(selected)} {pid}: source placeholder', flush=True)
            continue
        if dest.exists() and not args.overwrite and report['products'].get(str(pid), {}).get('sourceSha256') == source_hash:
            continue
        original = Image.open(source)
        image = original.convert('RGB')
        override = overrides.get(str(pid))
        mask = None
        mode = 'edge-connected white studio backdrop'
        if override:
            mask = Image.new('L', image.size)
            draw = ImageDraw.Draw(mask)
            for polygon in override['polygons']:
                draw.polygon([(round(x*(image.width-1)), round(y*(image.height-1))) for x,y in polygon], fill=255)
            mode = 'reviewed package outline: ' + override['reason']
        elif 'A' in original.getbands() and original.getchannel('A').getextrema()[0] < 16:
            mask = original.getchannel('A')
            mode = 'original transparency'
        else:
            mask = white_studio_mask(image, preserve_outline=p['type'] in {'booster-box','enhanced-box'})
        if mask is None:
            resized = np.asarray(image.resize((1024, 1024), Image.Resampling.LANCZOS), dtype=np.float32) / 255.
            tensor = ((resized - mean) / std).transpose(2, 0, 1)[None].astype(np.float32)
            logits = session.run(None, {input_name: tensor})[0][0, 0]
            pred = 1. / (1. + np.exp(-np.clip(logits, -50, 50)))
            pred = (pred - pred.min()) / max(float(pred.max() - pred.min()), 1e-6)
            mask = package_mask(pred, p['type']).resize(image.size, Image.Resampling.LANCZOS)
            mode = 'BiRefNet alpha with package silhouette cleanup'
        # Alpha is the only change to this full-resolution master.
        rgba = image.copy().convert('RGBA')
        rgba.putalpha(mask)
        rgba.save(dest, optimize=True)
        arr = np.asarray(rgba)
        if not np.array_equal(arr[:, :, :3], np.asarray(image)):
            raise RuntimeError(f'RGB preservation failed for {pid}')
        a = arr[:, :, 3]
        foreground = float((a > 127).mean())
        if foreground < .015 or foreground > .985:
            raise RuntimeError(f'Implausible foreground area for {pid}: {foreground}')
        report['products'][str(pid)] = {'status': 'ready', 'mode': mode, 'sourceSha256': source_hash, 'rgbPreserved': True, 'width': image.width, 'height': image.height, 'foregroundFraction': round(foreground, 4), 'path': f'assets/products/cutouts/{pid}.png'}
        report_path.write_text(json.dumps(report, indent=2), encoding='utf-8')
        print(f'{number}/{len(selected)} {pid}: ready ({foreground:.1%}), elapsed {time.time()-start:.1f}s', flush=True)
    report_path.write_text(json.dumps(report, indent=2), encoding='utf-8')
    print('Complete: ' + json.dumps({s: sum(p['status'] == s for p in report['products'].values()) for s in ['ready', 'unavailable']}), flush=True)

if __name__ == '__main__':
    main()
