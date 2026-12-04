"""Add per-frame head tracks to talent judge clips (for the guest-judge photo badge).
usage: python3 -I tools/head_track.py public/assets/talent/anim"""
import sys, json, subprocess, numpy as np
D = sys.argv[1]; meta = json.load(open(D + '/clips.json'))
for k, m in meta.items():
    if not k.startswith('j'): continue
    w, h = m['w'], m['h']
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', f'{D}/{k}.webm', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 4)[..., 3] > 128
    tr = []
    for a in F:
        rows = np.where(a.any(1))[0]; top = rows[0]
        band = a[top:top + int(m['ref'] * .30)]
        ys, xs = np.where(band)
        tr.append([float(np.median(xs)), float(top)])
    tr = np.array(tr); ker = np.ones(5) / 5
    sm = np.stack([np.convolve(np.pad(tr[:, i], 2, mode='edge'), ker, 'valid') for i in range(2)], 1)
    m['head'] = [[round(x, 1), round(y, 1)] for x, y in sm]
    print(k, len(sm), sm[0])
json.dump(meta, open(D + '/clips.json', 'w'), indent=1)
