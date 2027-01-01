import sys, time, cairocffi as cairo, stands as S
S.WAVES[:] = [(0.0, 3.0, 1)]
for t in [float(x) for x in sys.argv[1].split(',')]:
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); c = cairo.Context(s)
    t0 = time.time(); S.scene_stands(c, t); print(t, round(time.time() - t0, 2), S.scene_stands.count)
    s.write_to_png(f'st_{t}.png')
