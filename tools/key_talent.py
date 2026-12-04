"""Talent Show: green-screen clips -> transparent WebM (VP9 alpha) + sprite-sheet fallback.
Kids k01..k12 (one dance/act loop each) and judges j1..j3 (idle loop + cheer one-shot).
usage: python3 -I tools/key_talent.py UPLOAD_DIR OUTDIR"""
import sys, json, subprocess, os, shutil, numpy as np
from PIL import Image
from scipy import ndimage

U, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
# name: (file, start, end, loop, target_h)   target_h = frame-0 body height in output pixels
KID_H, JUDGE_H = 320, 300
CLIPS = {
    'k01': ('a7b612c4-dancing-kid-loop.mp4', 0, 8.04, True, KID_H),
    'k02': ('132a03c7-singing-girl-loop.mp4', 0, 8.04, True, KID_H),
    'k03': ('28bcd3ca-magician-kid-loop.mp4', 0, 8.04, True, KID_H),
    'k04': ('edbc143a-headphone-dancer-loop.mp4', 0, 8.04, True, KID_H),
    'k05': ('d03768dc-ballerina-loop.mp4', 0, 8.04, True, KID_H),
    'k06': ('21c56cb2-guitar-kid-loop.mp4', 0, 8.04, True, KID_H),
    'k07': ('bb289dbf-sparkle-girl-dance-loop.mp4', 0, 8.04, True, KID_H),
    'k08': ('e50ecd21-breakdance-kid-loop.mp4', 0, 8.04, True, KID_H),
    'k09': ('0ede3f2f-juggling-girl-loop.mp4', 0, 8.04, True, KID_H),
    'k10': ('145636dd-beatbox-kid-loop.mp4', 0, 8.04, True, KID_H),
    'k11': ('28a348bb-traditional-dancer-loop.mp4', 0, 8.04, True, KID_H),
    'k12': ('ef2f731b-comedian-kid-loop.mp4', 0, 8.04, True, KID_H),
    'j1_idle':  ('f3210d4d-gemini_generated_video_043a3c14.mp4', 0.0, 3.6, True, JUDGE_H),
    'j1_cheer': ('f3210d4d-gemini_generated_video_043a3c14.mp4', 5.4, 9.9, False, JUDGE_H),
    'j2_idle':  ('d63057d4-judge-talent-show.mp4', 0.0, 3.9, True, JUDGE_H),
    'j2_cheer': ('d63057d4-judge-talent-show.mp4', 3.9, 8.04, False, JUDGE_H),
    'j3_idle':  ('df0d6429-judge2-talent-show.mp4', 0.0, 3.9, True, JUDGE_H),
    'j3_cheer': ('df0d6429-judge2-talent-show.mp4', 3.9, 8.04, False, JUDGE_H),
}
FPS = 24

def probe(p):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p],
                       capture_output=True, text=True, check=True).stdout.strip().split(',')
    return int(o[0]), int(o[1])

def frames(path, a, b, W0, H0):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(a), '-to', str(b), '-i', path, '-vf', f'fps={FPS}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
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
    a = ndimage.grey_opening(a, size=2)
    return rgb, (a * 255).astype(np.uint8)

meta = {}
os.makedirs(OUT, exist_ok=True)
for name, (fn, s, e, loop, TH) in CLIPS.items():
    W0, H0 = probe(U + fn)
    F = frames(U + fn, s, e, W0, H0)
    border = np.concatenate([F[0, :6].reshape(-1, 3), F[0, :, :6].reshape(-1, 3), F[0, :, -6:].reshape(-1, 3)]).astype(int)
    bgs = float(np.median(border[:, 1] - np.maximum(border[:, 0], border[:, 2])))
    K = [key(f, bgs) for f in F]
    boxes, body0 = [], None
    for i, (rgb, a) in enumerate(K):
        m = a > 128
        lab, n = ndimage.label(ndimage.binary_dilation(m, iterations=3))
        if n > 1:   # keep the body and props (juggling balls), drop specks
            sz = ndimage.sum(m, lab, range(1, n + 1)); big = sz.max()
            keepid = [j + 1 for j in range(n) if sz[j] >= max(60, big * .004)]
            a = np.where(np.isin(lab, keepid), a, 0).astype(np.uint8); K[i] = (rgb, a)
            if i == 0:
                bm = lab == (1 + int(np.argmax(sz))); ys, xs = np.where(bm & (a > 128)); body0 = (xs.min(), ys.min(), xs.max(), ys.max())
        ys, xs = np.where(a > 128); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
    b0 = body0 or boxes[0]
    scale = TH / (b0[3] - b0[1])
    x0 = max(0, min(b[0] for b in boxes) - 8); y0 = max(0, min(b[1] for b in boxes) - 8)
    x1 = min(W0, max(b[2] for b in boxes) + 8); y1 = min(H0, max(b[3] for b in boxes) + 4)
    ow, oh = int(round((x1 - x0) * scale / 2) * 2), int(round((y1 - y0) * scale / 2) * 2)
    foot = [((b0[0] + b0[2]) / 2 - x0) * scale, (b0[3] - y0) * scale]
    imgs = []
    for rgb, a in K:
        im = Image.fromarray(np.dstack([rgb, a])[y0:y1, x0:x1], 'RGBA').resize((ow, oh), Image.LANCZOS)
        imgs.append(np.array(im).astype(np.float32))
    if loop:
        m = min(8, len(imgs) // 4)
        head = [imgs[len(imgs) - m + i] * (1 - i / m) + imgs[i] * (i / m) for i in range(m)]
        imgs = head + imgs[m:len(imgs) - m]
    tmp = f'/tmp/kt_{name}'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
    for i, im in enumerate(imgs):
        Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA').save(f'{tmp}/{i:04d}.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%04d.png', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
                    '-b:v', '0', '-crf', '34', '-auto-alt-ref', '0', '-row-mt', '1', '-deadline', 'good', '-an', f'{OUT}/{name}.webm'], check=True)
    sub = imgs[::3]; fw, fh = int(ow * .6) // 2 * 2, int(oh * .6) // 2 * 2; cols = min(10, len(sub)); rows = (len(sub) + cols - 1) // cols
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))
    for i, im in enumerate(sub):
        sheet.paste(Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA').resize((fw, fh), Image.LANCZOS), ((i % cols) * fw, (i // cols) * fh))
    sheet.save(f'{OUT}/{name}_sheet.webp', quality=80, method=6)
    meta[name] = {'w': ow, 'h': oh, 'foot': [round(foot[0], 1), round(foot[1], 1)], 'ref': TH, 'loop': loop, 'frames': len(imgs), 'fps': FPS,
                  'sheet': {'fw': fw, 'fh': fh, 'cols': cols, 'n': len(sub), 'fps': 8}}
    Image.fromarray(imgs[len(imgs) // 2].clip(0, 255).astype(np.uint8), 'RGBA').save(f'/tmp/kt_{name}_mid.png')
    print(name, ow, oh, 'frames', len(imgs), 'bgs', round(bgs))
json.dump(meta, open(f'{OUT}/clips.json', 'w'), indent=1)
