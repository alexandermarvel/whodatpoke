"""Independently compare saved PNG masters to the downloaded original RGB photos."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
root = Path(__file__).resolve().parent.parent
report = json.loads((root / 'assets/products/cutouts/processing-report.json').read_text())
checked = 0
for pid, item in report['products'].items():
    if item['status'] != 'ready':
        continue
    original = np.asarray(Image.open(root / f'assets/products/source/{pid}.webp').convert('RGB'))
    saved = np.asarray(Image.open(root / item['path']).convert('RGBA'))
    assert original.shape == saved[:, :, :3].shape, f'Size changed: {pid}'
    assert np.array_equal(original, saved[:, :, :3]), f'RGB changed: {pid}'
    assert saved[:, :, 3].min() == 0 and saved[:, :, 3].max() == 255, f'Invalid alpha: {pid}'
    checked += 1
print(f'PASS: {checked} saved masters preserve every original RGB pixel; only alpha changed.')
