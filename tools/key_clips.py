"""Green-screen clips -> transparent WebM (VP9 alpha) + small sprite-sheet fallback for the painter.
usage: python3 -I key.py OUTDIR"""
import sys, json, subprocess, os, shutil, numpy as np
from PIL import Image
from scipy import ndimage

OUT = sys.argv[1]
U = '/mnt/user-data/uploads/'
# name: (file, start, end, loop, speed)
CLIPS = {
    'paint': ('e4f3b423-gemini_generated_video_19d5e445.mp4', 0.6, 8.0, True, 1.0),
    'idle':  ('190ee0e3-gemini_generated_video_f48a0c0a.mp4', 0.0, 9.8, True, 1.0),
    'dance': ('90d01e25-gemini_generated_video_7e787467.mp4', 0.7, 8.0, True, 1.0),
    'done':  ('c5259322-gemini_generated_video_9cbe14d9.mp4', 2.0, 8.8, False, 1.6),
}
TARGET_H = 440      # standing height on the 540x960 game canvas
W0, H0, FPS = 1280, 720, 24

def frames(path, a, b):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H0, W0, 3)

def key(f, bgs):
    f = f.astype(np.int16)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    gs = g - np.maximum(r, b)
    t1, t2 = bgs * .22, bgs * .55
    a = np.clip((t2 - gs) / (t2 - t1), 0, 1)
    g2 = np.where(gs > 0, np.maximum(r, b), g)          # despill
    rgb = np.stack([r, g2, b], -1).clip(0, 255).astype(np.uint8)
    a = ndimage.grey_opening(a, size=2)                  # kill single-pixel noise
    return rgb, (a * 255).astype(np.uint8)

meta = {}
os.makedirs(OUT, exist_ok=True)
for name, (fn, s, e, loop, speed) in CLIPS.items():
    F = frames(U + fn, s, e)
    if speed != 1.0:
        idx = np.round(np.arange(0, len(F), speed)).astype(int); F = F[idx[idx < len(F)]]
    border = np.concatenate([F[0, :8].reshape(-1, 3), F[0, -8:].reshape(-1, 3), F[0, :, :8].reshape(-1, 3), F[0, :, -8:].reshape(-1, 3)]).astype(int)
    bgs = float(np.median(border[:, 1] - np.maximum(border[:, 0], border[:, 2])))
    K = [key(f, bgs) for f in F]
    # biggest blob per frame keeps the character (+ brush streaks touching it)
    boxes = []
    for i, (rgb, a) in enumerate(K):
        m = a > 128
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=6))
        if n > 1:
            sz = ndimage.sum(m, lab, range(1, n + 1)); keep = lab == (1 + int(np.argmax(sz)))
            a = np.where(keep, a, 0).astype(np.uint8); K[i] = (rgb, a)
        ys, xs = np.where(a > 128); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b0 = boxes[0]
    stand_h = b0[3] - b0[1]
    scale = TARGET_H / stand_h
    x0 = max(0, min(b[0] for b in boxes) - 12); y0 = max(0, min(b[1] for b in boxes) - 12)
    x1 = min(W0, max(b[2] for b in boxes) + 12); y1 = min(H0, max(b[3] for b in boxes) + 6)
    ow, oh = int(round((x1 - x0) * scale / 2) * 2), int(round((y1 - y0) * scale / 2) * 2)
    foot = [((b0[0] + b0[2]) / 2 - x0) * scale, (b0[3] - y0) * scale]
    imgs = []
    for rgb, a in K:
        im = Image.fromarray(np.dstack([rgb, a])[y0:y1, x0:x1], 'RGBA').resize((ow, oh), Image.LANCZOS)
        imgs.append(np.array(im).astype(np.float32))
    if loop:  # seamless loop: cross-fade the tail into the head
        m = min(10, len(imgs) // 4)
        head = [imgs[len(imgs) - m + i] * (1 - i / m) + imgs[i] * (i / m) for i in range(m)]
        imgs = head + imgs[m:len(imgs) - m]
    tmp = f'/tmp/key_{name}'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    for i, im in enumerate(imgs):
        Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA').save(f'{tmp}/{i:04d}.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%04d.png', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
                    '-b:v', '0', '-crf', '32', '-auto-alt-ref', '0', '-row-mt', '1', '-deadline', 'good', '-an', f'{OUT}/{name}.webm'], check=True)
    # sprite-sheet fallback (Safari / iPhone): 8 fps, 60% size
    sub = imgs[::3]; fw, fh = int(ow * .6), int(oh * .6); cols = min(10, len(sub)); rows = (len(sub) + cols - 1) // cols
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))
    for i, im in enumerate(sub):
        sheet.paste(Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA').resize((fw, fh), Image.LANCZOS), ((i % cols) * fw, (i // cols) * fh))
    sheet.save(f'{OUT}/{name}_sheet.webp', quality=82, method=6)
    meta[name] = {'w': ow, 'h': oh, 'foot': [round(foot[0], 1), round(foot[1], 1)], 'loop': loop, 'frames': len(imgs), 'fps': FPS,
                  'sheet': {'fw': fw, 'fh': fh, 'cols': cols, 'n': len(sub), 'fps': 8}}
    Image.fromarray(imgs[len(imgs) // 2].clip(0, 255).astype(np.uint8), 'RGBA').save(f'/tmp/key_{name}_mid.png')
    print(name, meta[name], 'bgs', bgs)
json.dump(meta, open(f'{OUT}/clips.json', 'w'), indent=1)
