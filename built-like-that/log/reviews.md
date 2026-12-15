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

## Owner feedback on ep02 (2026-12-15, live) → new defaults from ep03
Owner: "the guy needs to be more enthusiastic; more animation; more of a hook to start; I want to be shocked as to why
it is built like that to prevent what you just showed me"; also "references for the facts at the bottom of the videos".
ep02 stays as scheduled. My honest read: he's right. ep02's cold open (cable fire blast) was dramatic but NOT what the
round shape prevents, so the "why" never landed as a shock; the title card ate the first 3 s; most scenes were labels
fading in over still drawings; am_michael is flat.
Changes (in PLAYBOOK "Owner feedback 2026-12-15"):
- Hook = the exact failure the design prevents, from frame 0, and called back at the payoff.
- Voice am_michael 1.08 → am_fenrir 1.12 + excited-friend script style. Chosen by measured pitch variation on an excited
  test line (semitone SD: bm_fable 5.7, am_fenrir 5.5, am_puck 5.2, am_michael 4.4, am_adam 2.1). Sample of 4 options sent
  to the owner; switch if he prefers another.
- Engine v3 (engine/render_template.py): camera push-in/drift on every scene, KICKS punch-zoom + shake + flash on impacts,
  burst() debris particles, SRC on-screen source tags at the bottom.
Check at 48 h: ep03+ average view % and first-3-s retention vs ep01/ep02.

## ep02 REMADE before going live (2026-12-15 ~10:10, owner asked "do you want to edit and change ep2" → yes)
v1 kept in episodes/ep02-manhole-covers/v1/ for comparison. v2 swapped into the same three scheduled Buffer posts
(asset 6b2111986fcaee55c61bc87a), still 12:30.
- Hook: square 300 lb lid tips and CRASHES down the shaft at 1.45 s while the question is on screen (kick + flash +
  debris + thud), then rewinds and the narrated replay crashes again. The blast moved to the middle as "these lids
  really do fly... so when it comes crashing back down" → round lid CLANGs down and stays. Callback at the end:
  "Remember that crash? That plain iron circle is what stops it."
- Voice am_fenrir 1.12, excited script; 65.8 s (above 62 s); constant camera motion, 7 impact kicks with SFX; source tags.
Gate (final file, 0.5 s frames to 5 s then 3 s): frame 0 = question + lid tipping into shaft; crash by 1.5 s ✓;
no dead stretch; text clear of captions/UI; facts unchanged from v1 sources (all two-source) ✓; monetisation ✓.
Scores: hook 8, clarity 8, visuals 8, pacing 8, ending 8, accuracy 10 → PASS.
Fixed in gate: crash came at ~6.5 s in the first v2 cut → added the 1.5 s crash + replay; stray arc line in plot twist.
Unheard: the new voice (can't listen here) and the "Roo-low" respelling.
Post text: owner said the caption was too long → TikTok/IG now title + hashtags only; YouTube description = title, the
comment question, sources (hard rule), hashtags.
