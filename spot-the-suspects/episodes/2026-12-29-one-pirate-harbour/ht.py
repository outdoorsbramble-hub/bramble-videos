import sys, time, cairocffi as cairo, harbour as A
for i, t in enumerate(float(x) for x in sys.argv[1].split(',')):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); c = cairo.Context(s)
    t0 = time.time(); A.scene_harbour(c, t); print(t, round(time.time() - t0, 2), A.scene_harbour.count)
    s.write_to_png(f'ht{i}.png')
