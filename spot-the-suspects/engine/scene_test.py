import sys, time, cairocffi as cairo, aquarium as mall
ts = [float(x) for x in sys.argv[1].split(',')]
out = []
for t in ts:
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); c = cairo.Context(s)
    t0 = time.time(); mall.scene_aquarium(c, t); print(t, round(time.time() - t0, 2), mall.scene_aquarium.count)
    c.set_source_rgba(0, 0, 0, 0.5); c.rectangle(0, 0, 1080, 330); c.fill()
    s.write_to_png(f'tm{len(out)}.png'); out.append(f'tm{len(out)}.png')
