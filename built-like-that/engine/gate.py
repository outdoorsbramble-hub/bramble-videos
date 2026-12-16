"""Quality-gate helper (added ep03): contact sheets for the playbook's "watch it yourself" step.
  python3 gate.py video final.mp4 outdir   -> frames every 0.5 s for the first 5 s, then every 3 s, tiled into
                                             labelled contact sheets (outdir/sheet_N.png, 5x2 tiles each)
  python3 gate.py stills stills_dir outdir -> tiles every PNG in stills_dir (key frames before the full render)
  python3 gate.py dense final.mp4 outdir   -> EVERY 0.5 s of the whole video, 48 small tiles per sheet: the motion check
                                             (cars driving the wrong way, things clipping through each other, objects
                                             flying past the lens, black/unlit frames). Added after ep03 low-poly v1 shipped
                                             with a backwards car and a car clipping through the road.
Each tile shows the timestamp/file name and faint guides for the Shorts UI danger zones (y > 1500 and x > 1000
on a 1080x1920 frame) so clipped text or captions under the UI are easy to spot. Needs ffmpeg + Pillow."""
import sys, os, glob, subprocess, json
from PIL import Image, ImageDraw

TW, TH, COLS, ROWS = 324, 576, 5, 2

def tile(img, label):
    im = img.convert("RGB").resize((TW, TH))
    d = ImageDraw.Draw(im)
    sx, sy = TW / 1080, TH / 1920
    d.line([(0, 1500 * sy), (TW, 1500 * sy)], fill=(255, 60, 60), width=1)   # below: Shorts title/description
    d.line([(1000 * sx, 0), (1000 * sx, TH)], fill=(255, 60, 60), width=1)   # right: like/comment buttons
    d.rectangle([0, 0, TW, 22], fill=(0, 0, 0)); d.text((4, 4), label, fill=(255, 255, 0))
    return im

def sheets(tiles, outdir):
    os.makedirs(outdir, exist_ok=True); out = []
    per = COLS * ROWS
    for n in range(0, len(tiles), per):
        sh = Image.new("RGB", (TW * COLS, TH * ROWS), (20, 20, 20))
        for i, (img, lab) in enumerate(tiles[n:n + per]):
            sh.paste(tile(img, lab), ((i % COLS) * TW, (i // COLS) * TH))
        p = f"{outdir}/sheet_{n // per + 1}.png"; sh.save(p); out.append(p)
    return out

def video_times(path):
    dur = float(json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                                     "-of", "json", path]))["format"]["duration"])
    ts = [i * 0.5 for i in range(10)] + [5 + 3 * i for i in range(int((dur - 5) / 3) + 1)]
    return [t for t in ts if t < dur - 0.05] + [dur - 0.1]

if __name__ == "__main__":
    mode, src, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    tiles = []
    if mode == "dense":
        tmp = os.path.join(outdir, "_d"); os.makedirs(tmp, exist_ok=True)
        dur = float(json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", src]))["format"]["duration"])
        fs = []
        for i in range(int((dur - 0.05) / 0.5) + 1):   # (ep04) never ask for a frame at/after the end
            t = i * 0.5; f = f"{tmp}/{t:07.1f}.png"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", "-vf", "scale=216:384", f], check=True); fs.append((f, t))
        for n in range(0, len(fs), 48):
            sh = Image.new("RGB", (216 * 8, 384 * 6), (20, 20, 20))
            for i, (f, t) in enumerate(fs[n:n + 48]):
                im = Image.open(f).convert("RGB"); d = ImageDraw.Draw(im); d.rectangle([0, 0, 50, 14], fill=(0, 0, 0)); d.text((2, 2), f"{t:.1f}", fill=(255, 255, 0))
                sh.paste(im, ((i % 8) * 216, (i // 8) * 384))
            p_ = f"{outdir}/dense_{n // 48 + 1}.png"; sh.save(p_); print(p_)
        sys.exit(0)
    if mode == "video":
        tmp = os.path.join(outdir, "_f"); os.makedirs(tmp, exist_ok=True)
        for t in video_times(src):
            f = f"{tmp}/{t:07.2f}.png"
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", src, "-frames:v", "1", f], check=True)
            tiles.append((Image.open(f), f"{t:.1f}s"))
    else:
        for f in sorted(glob.glob(f"{src}/*.png")):
            tiles.append((Image.open(f), os.path.basename(f)[:-4]))
    print("\n".join(sheets(tiles, outdir)))
