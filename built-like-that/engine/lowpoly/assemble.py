"""Assemble a low-poly episode (added ep04): concat scenes/<key>.mp4 in timing.json order + mix.wav, two-pass loudnorm
to -14 LUFS / -1.5 dBTP, -> final.mp4. Run from the episode folder after render.js and mix_lowpoly.py."""
import json, subprocess
J = json.load(open("timing.json"))
open("list.txt", "w").write("".join(f"file 'scenes/{k}.mp4'\n" for k in J["order"]))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "cat.mp4"], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "cat.mp4", "-i", "mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", af,
                "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", "final.mp4"], check=True)
d = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "final.mp4"], text=True).strip()
print("final.mp4", d, "s; input", m["input_i"], "LUFS")
