import sys, time, cairocffi as cairo, zoo
ts = [float(x) for x in sys.argv[1].split(',')]
for i, t in enumerate(ts):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, 1080, 1920); c = cairo.Context(s)
    t0 = time.time(); zoo.scene_zoo(c, t); print(t, round(time.time() - t0, 2), 'people', zoo.scene_zoo.count)
    c.set_source_rgba(0, 0, 0, 0.5); c.rectangle(0, 0, 1080, 330); c.fill()
    s.write_to_png(f'/tmp/claude-0/zt{i}.png')
