# Reviews

## ep01 Why are plane windows round? (2026-12-15)
Made with the owner over 4 versions. Owner feedback that is now the format: over a minute; thumbnail-style title
card that only asks the question; cold open showing the design breaking; slogan "built like that for a reason";
end with a question for comments; years spelled out for the voice (Kokoro misread "1954").
Weak spots to improve: captions timed by character count, not real word timing; the s3 flow lines are a
simple approximation; music bed is a plain synth pad.

## Account analysis 2026-12-15 09:45 (before ep02)
No usable numbers yet: ep01 TikTok (accidental 06:26 post) shows 0 views because Buffer hasn't refreshed its metrics;
YouTube/Instagram ep01 goes out tonight; Windsor shows 0 for the channel. Lessons are from my own review of ep01:
1. Drama arrives too late in ep01: the title card is static and the first failure appears ~3 s in. → Applied in ep02:
   the title card itself moves from frame 0 (square lid tipping through its own diagonal, orange glow), so something
   is breaking by 1 s while the voice asks the question.
2. ep01 captions were timed by character count and drifted. → Applied in ep02: new engine/make_voice.py voices each
   phrase separately and writes exact phrase timings (phrases.json); captions and animation beats are keyed to them.
3. Avoid the "same setup, same outcome" template (monetisation): ep01 was a history story (year stamp, fleet grounded,
   investigation). → ep02 uses a lab-test structure (TEST 01 FAIL / TEST 02 PASS), plan + section views, a "plot twist"
   beat, and real SFX (boom, clang) instead of only whooshes. Next episodes must vary again.
To check at 48 h: does the ep02 question-to-comments ("what's on your street?") get more comments than ep01's harder
question? Low-effort answer questions should beat "think of another example" questions.

## ep02 Why are manhole covers round? (2026-12-15, for 12:30)
Hook score before writing: 8/10 (cable fire blasts a 300 lb lid into the air + "its shape decides what happens next").
Quality gate (final file, frames every 0.5 s to 5 s then every 3 s, contact sheets viewed):
- Thumbnail frame 0: question + square lid tipping into a glowing square hole ✗ vs round lid ✓ — reads at a glance.
- Drama by 1.5 s: yes (lid falls through the diagonal 0.2–2.2 s). The big blast itself lands at ~6 s — later than ideal.
- Dead stretches: none > 3 s; hook 3–6 s is gas puffs + flickering cable (moving but calm).
- Readability: all text inside x 60–1020, y 150–1340; captions at y≈1450 clear of drawings and Shorts UI.
- Caption sync: exact phrase timings (new engine). Fixed before render: square lid rotated the wrong way vs the
  drawn diagonal, stray path lines (s3 pips, s5 circle), lid labels overlapping, rolling lid clipped at the frame edge.
- Facts: every on-screen fact checked against sources.md (two sources each). Accuracy 10.
- Monetisation checklist: 73.97 s ✓; distinct structure/visuals from ep01 ✓; original script, sources in description ✓;
  no stock/copyright, generic lid art (no logos) ✓; flags YT false / TikTok true / IG unset ✓; respectful (no people) ✓.
Scores: hook 7, clarity 9, visuals 8, pacing 7, ending 8, accuracy 10 → PASS (0 fix rounds after full render;
layout fixes made at key-frame stage). Would I stop scrolling? Yes for the falling-lid thumbnail + the classic question;
the blast is the payoff. Weakest point: blast could come 2–3 s earlier — next time put the most violent moment inside
the first 3 s, not after the title card.
Defaults changed this episode: (a) caption/voice timing engine (phrase-level), (b) SFX on key events + loudness
normalised to −14 LUFS (ep01 mix was ~−21 dB mean, quiet on phones), (c) viewer question made easier to answer.
Expected: better retention in the first seconds and more comments. Check at 48 h vs ep01.
Voice risk: "Reuleaux" voiced as "Roo-low" respelling; couldn't listen in this environment.
