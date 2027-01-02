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

## Account analysis 2026-12-15 12:42 (before ep03)
Still no audience numbers (ep02 live 12 min; ep01 YT/IG tonight; Buffer TikTok metrics not refreshed since send — note:
metricsUpdatedAt equals the post's creation time, so treat Buffer zeros as "unknown" until that field moves past sentAt).
Lessons from my own review of ep01/ep02 + owner feedback:
1. The hook must be the failure the design prevents, visible at frame 0 (owner). → Applied: frame 0 = the bridge already
   twisting under "Why are big bridges so THICK?", hangers snap at 1.45 s, the centre span falls at ~6.6 s, and the same
   twist comes back at the payoff (split screen: 1940 thin deck twisting ✗ vs 1950 deep truss steady ✓).
2. Every episode needs a new shape (monetisation: no "same setup, same outcome"). ep01 = history story, ep02 = lab test +
   tape-rewind replay. → ep03 = live timeline (calendar + clock), oblique 3D bridge instead of flat plan views, X-ray
   cross-sections, a myth-bust beat ("textbooks say resonance — wrong, flutter"), a wind-tunnel scene. No rewind device.
3. Comment questions should be answerable in one word. → ep03 asks a yes/no ("Have you ever felt a bridge move under you?")
   with YES/NO buttons on screen. Check at 48 h: comments per 1k views vs ep01 (harder question) and ep02 (pick one of 3).

## ep03 Why are big bridges so thick? (2026-12-15, for Wed 16 Dec 12:30)
Topic was promised by ep02's teaser. Hook score before writing: 9/10 (one of the most famous engineering failures; a
bridge twisting and breaking is instantly readable). Title reframed from "stiff decks" to "so thick?" — a question a
non-engineer actually has, and the deep deck is the visible answer.
Quality gate (final file; frames every 0.5 s to 5 s then every 3 s via the new engine/gate.py contact sheets):
- Thumbnail frame 0: big question + whole bridge twisting with orange stress glows. Works on its own.
- Drama by 1.5 s: yes (twisting from frame 0; SNAP flash + debris at 1.45 s; collapse + splash 6.6–7.1 s).
- Dead stretches: none > 3 s; weakest is the cross-section (17–23 s) — added wind streaks behind it in fix round 1.
- Readability: fixed at key-frame stage — dimension labels crossed x 1000 (sections rescaled to true proportions,
  39 ft wide = 480 px), text sitting on cables in s3/s5 (moved up), tower cross-beams drawn diagonally, twist phase at frame
  0 was zero (now cos, so the thumbnail is mid-twist). Fix round 1 after full render: labels in split screen got dark pills.
- Caption sync: phrase-timed (make_voice.py). Captions at y≈1450, source tags y≈1530 (per playbook).
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Deliberately left
  out single-source numbers (28 ft tilt, 45°, 2,800 ft span). Accuracy 10.
- Monetisation checklist: 78.3 s ✓ (62–85); distinct from ep01/ep02 in structure, devices and view angles ✓; original
  researched script, sources on screen and in the YouTube description ✓; no stock/copyrighted art, generic bridge ✓;
  flags YT isAiGenerated false, TikTok true, IG unset ✓; respectful: no people shown, "No people died" stated ✓.
- Audio: −15.6 LUFS integrated after two-pass loudnorm (true-peak limit from the thuds stops it reaching −14); fine on phones.
Scores: hook 8, clarity 8, visuals 8, pacing 7, ending 8, accuracy 10 → PASS (1 small fix round).
Would I stop scrolling? Yes — a bridge twisting itself apart under "so THICK?" is a strong pattern break.
Honest weak spots: the cross-section scene is the calmest 6 s; the twist speed is schematic (faster than the real ~5 s
cycle; no on-screen claim about it); voice still unheard by me.
Defaults changed: (a) new SFX layer — wind hiss + steel creak under the twisting scenes, low boom on each collapse;
(b) yes/no comment question with on-screen buttons; (c) engine/render_template.py is now the ep03 file (adds bridge(),
wind(), section(), clock(), calendar(), splash(), dim_v() helpers). Expected: higher early retention (constant motion +
sound) and more comments (one-word answer). Check at 48 h vs ep01/ep02.
Engine improvement: engine/gate.py — one command makes the quality-gate contact sheets (0.5 s to 5 s, then 3 s) with
Shorts-UI danger lines drawn on every tile, from either the final mp4 or the key-frame stills. Saves a manual step every run.

## Owner feedback 2026-12-15 ~13:10 (after ep03 was scheduled)
- "I actually preferred the style of the first manhole video, all it needed was a better hook at the start." → PLAYBOOK
  default changed: ep02 v1 look (clean, diagram-led, steady framing, no shake/flash/punch-zoom) + the crash-first hook,
  source tags and captions kept. Applies from ep04. My read: fair — the v3 shake/flash adds noise more than clarity, and the
  v1 lab-test diagrams were the clearest explanation we've made. Check ep04+ retention against ep02 v2/ep03.
- Owner asked for other voice options → 12 Kokoro samples sent (same ep03 lines): am_fenrir (current), am_puck, am_michael,
  am_eric, am_onyx, bm_fable, bm_george, bm_lewis, af_heart, af_bella, bf_emma, bf_isabella. Waiting for his pick.
- Owner picked voice sample 03 → `am_michael` 1.08 is the default again from ep04 (with the v1 style). Note: he earlier
  called it flat when it read a calm script; keep the script short and punchy so the energy comes from the writing.
  Compare ep04+ retention with ep03 (am_fenrir).

## ep03 REMADE before going live (2026-12-15 ~15:00, owner: "remake the bridge video with the advice I gave, I still need more of a hook at the start, more 3D animation")
v1 kept in episodes/ep03-tacoma-narrows/v1/ (render, mix, voice timings). v2 swapped into the same three Buffer posts
(asset 6b2155a60bd0ffefc8a38090), still Wed 16 Dec 12:30.
- Hook: frame 0 = driver's-eye 3D view down the road, which is twisted ~45° and glowing stress-orange; at 1.2 s the road
  ahead tears away and falls into the water (splash ~2.1 s); the camera cranes up to the wreck while the voice says
  "Look at this road! It's twisting like a ribbon. This bridge is only four months old, and it's tearing itself apart!".
  The question comes after the shock (title text is on screen from frame 0 for the thumbnail).
- 3D: new engine (Cam / DL / bridge3d / piece3d / wind3d / water3d in render.py): real perspective camera paths, painter-
  sorted faces, stress-tinted deck, 3D cut-aways of the 1940 girder vs 1950 truss, low water-level collapse shot, 3D model
  in the wind tunnel, 3D split-screen callback. Only the flutter diagram stays 2D (clean lab view).
- Style: ep02 v1 look — no shake, no white flash, no punch-zoom (KICKS drive sound only). Voice am_michael 1.10 (owner's
  pick; 1.10 not 1.08 to stay under 85 s). 84.1 s.
Gate (final file, 0.5 s to 5 s then 3 s via gate.py): thumbnail frame works (question + twisted orange road); tear by
1.2 s ✓; no dead stretch; text clear of captions/UI; facts unchanged + place/age (2 sources) ✓; monetisation ✓ (84.1 s,
distinct, original, sources, flags unchanged). Fixed during build: twist invisible at first (deck widened, stress tint,
camera moved to the centre looking along the span), aerial framings drifting off-frame (along-axis portrait cameras),
split-screen overlap. Scores: hook 9, clarity 8, visuals 8, pacing 8, ending 7, accuracy 10 → PASS.
Weak spots: aerial shots still show the bridge small; the wind-test diagram is the least 3D part; −15.7 LUFS.

## ep03 v3 (2026-12-15 ~15:20, owner: "more action in the hook — someone falling or a car, something meaningful")
- Added the real abandoned car (it did go into the Narrows with the span — WSDOT eyewitness page + Spokesman-Review): it
  sits on the twisting road from frame 0 ("A CAR LEFT ON THE BRIDGE"), slides toward the low edge, and tumbles into the
  water with the torn road at 1.2–2.1 s. Collapse scene repeats it: "A car left on the bridge went down too. No people died."
- Did NOT show a person falling: nobody died; the people on the bridge crawled off. A falling figure would be false and
  risks YouTube's shocking-content rules (hard rule: respectful, accurate). Told the owner why.
- Car drawn at 2x scale to match the exaggerated deck width. Trimmed "And after Gertie," and tails to stay ≤ 85 s (84.8 s).
- Gate: hook 9, clarity 8, visuals 8, pacing 8, ending 7, accuracy 10 → PASS. Lesson for future hooks: put a relatable
  object (car, train, person-free vehicle) in the failure, close to camera — scale and stakes read instantly.

## STYLE PIVOT → LOW-POLY 3D (2026-12-15 ~18:00, owner)
Owner: blueprint style can't make a captivating hook; views "not going crazy"; pivot to low-poly 3D, and in future change the
animation completely whenever analytics/my own review say so. Agreed: the line-art look caps how visceral a failure can feel.
Built engine/lowpoly (three.js in headless Chromium, ~160 ms/frame). Style test = ep03 hook: chase cam behind a red car on
the twisting road, road tears at 1.2 s, camera follows the car down, splash ~2.3 s, crane up to the wreck. Sent to owner.
Data note: still no real view numbers in Buffer/Windsor (ep02 ~6 h old, ep01 not yet live on YT/IG), so this pivot is
judgement-led; first proper comparison = blueprint ep01/ep02 vs first low-poly episodes at 48 h.

## ep03 v4 — full LOW-POLY remake (2026-12-15 ~18:15, owner chose "remake it now")
Same script/voice/sources as v3; every scene rebuilt in engine/lowpoly: chase-cam car hook; wreck + question + date; opening-day
traffic on the rolling deck (Galloping Gertie); floating "cut-away studio" with the 25 ft truss plan squashing into the 8 ft
solid girders; 7 Nov aerial with wind, cable-band glow, bounce→twist; end-on wind test with orange vortex rings (flutter);
water-level 11:02 collapse with the car and splash; 1950 deep open truss with wind through the grates; wind tunnel with a
scale model; side-by-side 1940 vs 1950 in the same wind; orbiting 1950 bridge for the question.
Gate (final file, 0.5 s→5 s then 3 s): frame 0 = red car on the twisting road under the title (strong thumbnail); tear 1.2 s,
car over the edge 1.5–2.2 s, splash 2.3 s; no dead stretch; text clear of captions/UI; facts unchanged (2 sources each);
84.8 s; flags unchanged (stylised animation → YT not "realistic AI"). Scores: hook 9, clarity 8, visuals 8, pacing 8,
ending 7, accuracy 10 → PASS. Bugs fixed in build: stamp() argument order (no stamps were drawing), splash rings too big,
cloud blobs floating through the studio shots, camera framings. Weak spots: the Galloping Gertie and wind-tunnel shots are
wide and a bit small; the end-on flutter shot is plain. Render: ~160 ms/frame (≈7 min per episode on 2 processes).

## ep03 v5 — owner caught real bugs in the low-poly v1 (2026-12-15 ~19:00). Honest post-mortem.
Bugs he saw: (1) opening-day traffic — half the cars faced backwards but moved forwards; (2) the hook car passed through its
own slab of road as it fell. Both slipped through because my gate sampled every 3 s and motion bugs live between samples.
Also fair: big chunky polys, flat-looking water, "nothing going on". Fixes:
- Car physics rewritten: parked car creeps toward the low side; after the break it slides to the low edge, pivots DOWN around
  that edge (outside the slab) and falls with it. Traffic drives the way it faces, right-hand lanes, wheels rolling.
- New engine/lowpoly/world.js kit: choppy fine-faceted sea (150×150 segments, vertex-coloured troughs/crests), shoreline
  hills with sand→grass→forest→rock colouring and ~1,350 instanced swaying pines, snowy mountain ring, drifting clouds,
  4 boats with wakes, gull flocks, flags on the towers, lamps and railing posts, debris bursts + spray. 1940s sedan model
  (extruded rounded body, glass greenhouse, chrome, hubcaps). 3D at full resolution.
- Found and fixed during the new dense check: a flag on the tower flashing past the lens (s8 orbit), gulls flying through the
  lens (now hidden within 45 units), big pale foam facets near the lens (foam fades in only >120 units away), s8 sea black
  because a comment had swallowed the world() call, lamp posts in the chase-cam's path (camera moved into the car's lane).
- New gate step `gate.py dense` (every 0.5 s of the whole video) + 0.1 s stills through every action. Made mandatory in PLAYBOOK.
Gate v5: hook 9, clarity 8, visuals 8, pacing 8, ending 7, accuracy 10 → PASS. Swapped into the three Wed 12:30 posts.
Lesson: render cost is wasted if QA is coarse — check motion densely BEFORE the full render, not after the owner sees it.
- Owner (2026-12-15 ~19:35): "we're looking better" — approved ep03 v5 to go out as scheduled (Wed 16 Dec 12:30, all three platforms).

## Account analysis 2026-12-16 09:45 (before ep04)
First real numbers (detail table in schedule.md). Instagram: ep02 572 views / 21.5 s avg watch (33 %) / 9 likes vs ep01 114 views /
8.1 s (10.5 %) / 0 likes. YouTube: 3 views total, 1 sub. TikTok: 0 views on both.
Lessons:
1. **Frame-0 failure + short open wins on IG.** ep02 (failure moving at frame 0, crash by 1.5 s, 66 s) held viewers 2.7x longer and got 5x the
   views of ep01 (slow history open, 77 s). Slot is confounded (lunch vs evening) but hook and length point the same way. → APPLIED: ep04 opens
   on a rail already bending at frame 0 with the train in shot; it derails at 1.3 s; nothing is explained before the shock.
2. **Viewers leave around 20 s**, i.e. right after the hook payoff and first explanation. → APPLIED: a new "turn" every 8–12 s (gaps → no gap →
   "It's real" → "But modern track has no gaps!" → "So why doesn't it buckle?" → bridges) and a new visual event every ~1.5–3 s (thermometer
   moving, stamps, clacks, sparks, paint trolley). Also: aim for 65–75 s (ep04 still came out 82 s — see review).
3. **YouTube and TikTok aren't distributing yet** (3 YT views, 0 TikTok) — too little to judge content or slots there; don't change course on
   those zeros. Keep a steady 2/day so the new channels get a consistent signal; re-check TikTok post status (owner).

## ep04 Why do train tracks have gaps? (2026-12-16, for Wed 17:00)
Promised by ep03's teaser ("the rails that bent in the sun"). Topic reframed from "bridge gaps in the road" to "train tracks have gaps?" —
everybody knows the clickety-clack, and the twist (modern track has NO gaps, so how?) is a built-in second hook. Bridges kept as the payoff.
Hook score before writing: 8/10 (a train vs a visibly bending rail is instantly readable; schematic freight train, no people, no real crash
depicted). Real case (Kensington MD, 29 Jul 2002) shown only as a date card over buckled track — no train, no casualty numbers.
Quality gate (final file; 0.5 s frames to 5 s, then every 3 s; plus the dense 0.5 s motion sheets of the whole video, all viewed):
- Thumbnail frame 0: "Why do train tracks have GAPS?" + rail visibly bent with orange heat glow + train headlights coming. Works.
- Drama by 1.5 s: yes — loco hits the buckle at 1.3 s, tilts off the rails, dust + ballast, cars follow ONE derail curve (no clipping).
- Dead stretches: fixed in round 1 — top-down sun-kink shot was static for ~3.5 s (buckle now creeps from the first word + camera push-in);
  s3 date-card shot drift strengthened. Nothing static > 3 s now.
- Motion bugs found + fixed before publishing: rails rendered near-black (metalness w/o env map) so "white rails" didn't read; sparks too big;
  wheel-over-joint close-up had the loco looming into frame (cut 0.45 s earlier); s6 camera sat inside the parapet / in the car lane (cars drove
  through the lens) → moved outside and above; s3 telegraph pole sweeping across the text (camera moved to the other side); CLICK/CLACK pops
  overlapped (now placed by index); stamps cross-fading on top of each other in s4.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530 (as before).
- Facts: every spoken/on-screen fact checked against sources.md (≥2 sources each, fetched this run). Left out: casualty counts (sources
  differ: NTSB 95, AP 97), "nobody died" (not stated explicitly by either source), rail lengths (sources differ 39 ft vs 60 ft).
  Accuracy 10. Visual exaggerations (joint gap size, deck movement, buckle amplitude) carry no numeric claim.
- Monetisation checklist: 82.0 s ✓ (62–85); clearly distinct from ep01–03 (new dry farmland world instead of sea, train instead of
  car/bridge, rail-level hook, top-down shot, thermometer HUD device, no calendar/clock timeline) ✓; original script + sources on screen and
  in description ✓; no logos/liveries/copyrighted material (generic red loco, plain containers) ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: synthesised SFX (horn, brake screech, crash, clacks, weld fizz, clamp clank); two-pass loudnorm, −15.7 LUFS integrated. Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (1 fix round + 1 small re-render of s3).
Would I stop scrolling? Yes for the first 2 s (train + bent rail + question). Honest weak spots: 82 s is longer than the 65–75 s I'm now
aiming for (the welded-rail section has three ideas — weld, stretch, 27 °C — one could go); big flat yellow ground in close shots; the
train/loco is chunky next to the finer world kit; voice still unheard.
Defaults changed: (a) target length 65–75 s inside the 62–85 hard range (IG retention: viewers drop ~20 s; ep02 66 s did best) — PLAYBOOK;
(b) "a turn every 8–12 s" rule added to the hook section. Check at 48 h: ep04 IG avg watch % vs ep02 (33 %) and ep01 (10.5 %).
Engine improvements: render.js writes timing.json (frame-rounded scene lengths + CONFIG.sfx cues); new engine/lowpoly/mix_lowpoly.py
(synth SFX library: horn, screech, crash, thud, clack, creak, fizz, clank) and engine/lowpoly/assemble.py (concat + two-pass loudnorm,
faststart) — a low-poly episode no longer needs a copied 2D render.py/mix.py; world.js gains Fields (patchwork farmland + hedgerow trees)
and Dust (puffs); gate.py dense no longer crashes on the last frame.

## Owner feedback on ep04 (2026-12-16 ~10:30, live)
"I like the video, I just feel it's a little long — you can make these as long as you want or feel necessary." Then: no need to change it,
post it as it is. → ep04 goes out unchanged at 17:00 (82 s). I had already cut a 69 s version (bridge section + weld/sleeper lines removed);
discarded on his word. Standing change in PLAYBOOK: length is set by the story (no fixed cap, ≥ 62 s floor for TikTok), never padded, tangents cut.
Lesson for me: ep04's bridge joint was a tangent from the rail story — one clear story per episode.

## Account analysis 2026-12-16 12:45 (before ep05)
No new numbers since 09:45: Buffer hasn't refreshed IG/TikTok metrics since 15 Dec 23:30, YouTube Analytics (Windsor 203257) still has no
per-video rows, ep03 went out 12 minutes before this run. What we have: IG ep02 572 views / 33 % avg watch vs ep01 114 / 10.5 %; YouTube 3 views;
TikTok 0 on every post; 0 comments anywhere (incl. yes/no questions). Lessons (data + my own review of ep03/ep04):
1. **One story, no tangents, ~75 s.** Owner called ep04 (82 s, bridge-joint tangent) "a little long"; ep02 (66 s, one idea) held viewers 3x
   longer on IG. → APPLIED: ep05 is one story (Ferrybridge) from hook to payoff; every scene answers "why the shape / why did it fall";
   no side topics (draft lines on draught/steam physics and the inventors were cut). 78.5 s.
2. **Re-hook with a new device every 8–12 s** (IG viewers drop ~20 s). → APPLIED: towers-standing counter 8→5 (~14 s), "5 INCHES" x-ray (~20 s),
   "THE CURVE!" hoops (~28 s), "WAIT… straight lines" twisting-rods demo (~34 s), plan-view whirlpools (~44 s), gust chart (~51 s), rebuild (~56 s).
3. **Yes/no questions produced 0 comments so far** (ep03/ep04; tiny samples). → TEST: ep05 asks a pick-one *debate* question that many people
   get wrong ("Steam or smoke: what comes out of the top?"), with buttons on screen. Check comments/1k views vs ep03/ep04.

## ep05 Why are cooling towers this shape? (2026-12-16, for Thu 17 Dec 12:30)
Promised by ep04's teaser ("the towers the wind knocked down"). Hook score before writing: 8/10 (a 115 m tower tearing open and sinking into
its own dust is instantly readable; the "why this SHAPE?" question has a real twist: the curve is what lets a 5-inch wall stand, and
Ferrybridge shows the wind decides how thin is too thin). Real event shown schematically; no people shown; no casualty claims.
Structure (distinct from ep03/ep04): gap-between-towers "canyon" hook → crane to aerial → down-the-row domino of three collapses with a
TOWERS STANDING counter (new device; no date-card-only beat) → x-ray cut-away of the 5-inch wall → orbit with drawn hoops + waist profile →
twisting-rods "straight lines" studio demo → top-down plan view with whirlpools (first plan view in the low-poly era) → live gust chart HUD →
slipform rebuild + extra-concrete cut-away → callback ✗ / calm evening ✓ → STEAM/SMOKE pick-one. New world: grey November Yorkshire site
(muted fields, concrete apron, power-station hall, chimneys, pylons), storm sky that clears to an evening sky after the fix.
Quality gate (final file: 0.5 s frames to 5 s then every 3 s; dense 0.5 s sheets of the whole video; 0.1 s stills through the hook collapse):
- Thumbnail frame 0: "Why are cooling towers this SHAPE?" + the back-row tower glowing orange, framed between two front-row towers. Works.
- Drama by 1.5 s: yes — windward face rips open at 1.3–1.6 s, upper shell sinks and leans from ~1.6 s, dust surges by 2.5 s.
- Motion check: v1 collapse (every panel tumbling on its own) read as a hovering cloud of tiles for ~1 s → rewrote the collapse (face rips
  in, upper shell sinks as one body, lower shell bursts outward ahead of it, panels vanish into dust/heap at ground level). Wind streaks are
  deflected around every standing shell (never through) and hidden within 40 m of the lens. No vehicles. Nothing clips visibly.
- Fixed in round 1 (re-rendered s1, s4–s7): date card and counter cross-faded on top of each other; "WAIT…" overlapped the STRAIGHT LINES stamp;
  "ALL 3: BACK ROW" covered a ✗; the gust chart sat empty for 3 s (trace now draws from 0.2 s, spikes turn orange on "Not the gusts!");
  extra-concrete close-up was an unreadable grey wall (camera pulled back, section outlined in green).
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440, source tags y≈1530.
- Facts: every spoken/on-screen fact checked against sources.md (≥2 sources each, fetched this run; Hansard 1965 gives the 5-inch wall).
  Left out: 44 m/s at the top (conflicts with 85 mph), 0.6 Hz, "one layer of steel" (single source), casualties, inventors. The straight-line
  demo says "this curve" (Ferrybridge's towers were cone-toroids per IASS 2024, not exact hyperboloids). Accuracy 10.
- Monetisation checklist: 78.5 s ✓ (> 62); clearly distinct from ep02–ep04 in structure, devices, world and camera grammar ✓; original
  researched script, sources on screen + in description ✓; no logos/stock/music (synth SFX + pad) ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: new synthesised `wind` gusts and `rumble` collapse roar; two-pass loudnorm. Unheard by me (can't listen here).
Scores: hook 8, clarity 8, visuals 8, pacing 7, ending 7, accuracy 10 → PASS (1 fix round).
Would I stop scrolling? Yes — a cooling tower tearing open under "this SHAPE?" is a strong pattern break and the thumbnail reads at a glance.
Honest weak spots: the collapse is stylised (tiles, not slabs); s2's x-ray shot is clever but abstract (a thin line + arrows); s3 opens with
~2.5 s of plain orbit before the hoops draw; the s9 end card is long (8.7 s) for a pick-one question; 78.5 s is still above the ~70 s I'd like.
Defaults changed: (a) comment question = pick-one debate (test vs yes/no); (b) storm→calm sky switch as an emotional "after the fix" beat.
Expected: more comments than ep03/ep04 at 48 h; ep05 IG avg watch % ≥ ep02's 33 % if the one-story rule works.
Engine improvements: world.js Fields gains `pal`, `verge`, `flatR` (custom palettes + a flat site disc, reusable for any industrial site);
mix_lowpoly.py gains `wind` and `rumble` SFX; ep05 scene.js has a reusable cooling-tower kit (instanced shell panels that wobble, glow,
rip, sink and settle — the same pattern fits chimneys, silos, domes), wind streaks that flow around obstacles, and a cut-away `wallSection` helper.

## Account analysis 2026-12-17 09:45 (before ep06) — first ages past 24 h (table in schedule.md)
IG: ep02 1,131 views / 32 % avg watch / 18 likes / 1 share / 2 saves (35 h, still growing ~2x since 11 h); ep01 114 / 10.5 % (28 h, flat);
ep03 177 / 21 % (11 h); ep04 130 / 18 % (6 h). Same age (~11 h): ep02 572 vs ep03 177. YouTube ~1 view per Short. TikTok 0 on every post.
0 comments anywhere. Avg watch seconds on IG fall with every low-poly episode: 21.2 s (ep02) → 17.7 s (ep03) → 15.1 s (ep04).
Lessons:
1. **The question itself must be a famous curiosity.** ep02's "why are manhole covers round?" is a question people already wonder about; it is
   the only breakout. "Why are big bridges so thick?" / "why do train tracks have gaps?" are questions I had to explain first. Style (2D vs
   low-poly) and length (66 s vs 82–85 s) are confounded with this, so it's one lesson, not proof. → APPLIED: ep06 is the well-known "why is
   there a giant ball inside this skyscraper?" — viewers have seen the ball, few know why; the ball (the subject) is on screen from frame 0.
2. **Shorter and the payoff object early.** Watch seconds fall as videos got longer and the subject appeared later (ep04: the gaps never show
   in the hook). → APPLIED: ep06 is 72.7 s (shortest low-poly so far) and the ball is the hook shot itself; the "why it sways" explanation
   starts at 14 s, the "opposite swing" trick lands at ~46 s, with a new device every ~3 s.
3. **TikTok isn't distributing at all** (0 views on 4 sent posts over 3 days) while IG shows the same files — not a content problem; I can't
   fix it from Buffer. Flag to owner again (check the posts are public, account is Personal and not restricted). YouTube still ~1 view each:
   no feed testing yet; don't change course on those zeros.
Plan if lesson 1 fails: if ep05/ep06 (both familiar-ish questions, ≤ 79 s) also sit < 200 IG views at 11 h, test one episode in the 2D
blueprint style (ep02's look, the owner's original favourite) to separate style from topic.

## ep06 Why is there a giant ball inside this skyscraper? (2026-12-17, for Thu 21:00)
Promised by ep05's teaser ("the giant ball hanging inside a skyscraper"). Hook score before writing: 7/10 — no collapse exists for this
topic (a damper is about comfort, not collapse; claiming otherwise would fail accuracy), so the drama is the real Aug 2015 typhoon: a
660-tonne gold ball swinging a full metre inside a skyscraper while the city tilts behind rain-streaked glass. Strong, famous image; less
violent than ep03–05. Twist built in: "how does a ball stop a tower? It swings the OTHER way".
Structure (deliberately unlike ep03–ep05, which all opened outdoors on a collapse and craned up): INTERIOR hook (first indoor scene on the
channel; the hall is parented to the swaying tower so the camera rolls with the building) → wall fade + pull-out to the whole tower in the
typhoon with the top turned to x-ray glass → Taipei / Aug 2015 / Soudelor date cards over the storm city → back inside: 1-METRE measuring
bar → telephoto side elevation with the bent centreline (push / lean / spring back) → 0→508 m counter → spirit-level "TOP FLOORS" bubble →
SEASICK → x-ray: 41 plates stack up with a counter, cables, 660 TONNES → WAIT: tower vs ball opposite arrows → side-by-side NO BALL / WITH BALL
in the same gusts with energy bars → callback REMEMBER THIS? → storm clears to dusk, slogan → TERRIFYING / AWESOME pick-one.
New world: dusk storm city (instanced lit buildings, river, dark green basin hills, racing clouds, wind streaks), Taipei-101-style stacked tower.
Quality gate (final file: 0.5 s frames to 5 s then every 3 s; dense 0.5 s sheets of the whole video, all viewed; stills before the render):
- Thumbnail frame 0: "Why is there a giant BALL inside this skyscraper?" over the gold ball, cables, railing and windows. Reads at a glance.
- Drama by 1.5 s: the ball is swinging from frame 0 (yellow swing arrow), room rolling, rain on the glass; "660 TONNES" lands at 2.2 s. It is
  motion, not destruction — honest hook 7.
- Fixed before the full render (stills): ball hidden behind the gallery slab (raised to eye level), camera too far, flat grey floor (tiled),
  measuring bar off-screen, pull-out flying through mullions (walls now fade out), x-ray too faint. Fixed after the dense check (re-rendered
  s3, s4): s4 opened with ~2.5 s of an empty bumper ring (plates now stack from "90 floors up"), the "~90 FLOORS UP" tag overlapped the plate
  counter, s3's height-ruler arrow floated off the tower and the counter lagged the voice. No vehicles; nothing passes through anything; no
  objects past the lens (wind streaks hidden within 120 m).
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530; "SWAY EXAGGERATED" tag on every shot where the building's
  motion is shown bigger than life (interior roll included).
- Facts: every spoken/on-screen fact checked against sources.md (≥2 sources each, fetched this run). Left out: "world's biggest damper"
  (now "formerly"), cable count (single source), "most it has ever moved", "the tower would fall without it" (sources say comfort, not collapse).
  Accuracy 10.
- Monetisation checklist: 72.7 s ✓ (> 62, no padding); clearly distinct from ep03–ep05 (interior hook, city at dusk, no collapse, new HUD devices,
  side-by-side comparison) ✓; original researched script, sources on screen + in description ✓; no logos/stock/music, building shown generically
  and schematically ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: new synthesised `rain` bed and `whoosh` (camera moves) + wind/creak/clank; two-pass loudnorm. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS (1 fix round + 2 scene re-renders).
Would I stop scrolling? Probably — a giant gold ball swinging inside a skyscraper in a storm is a known "wait, what?" image, and the title asks
exactly what people wonder. Honest weak spots: the hook is motion, not a crash; the x-ray shots are muddy (window texture over the ball); the
bumper posts read a bit like a stand the ball sits on; the end card tower is busy behind the buttons.
Defaults changed: (a) topic rule — prefer questions people already ask (famous curiosity) over questions I have to set up; (b) a "SWAY/SIZE
EXAGGERATED" tag whenever motion is exaggerated (accuracy safeguard for schematic animation). Expected: IG avg watch ≥ 20 s and more views at
11 h than ep03/ep04; comments from the opinion-style pick-one (vs ep05's knowledge pick-one).
Engine improvements: mix_lowpoly.py gains `rain` (hiss + drop ticks bed) and `whoosh` SFX; ep06 scene.js adds a reusable tower kit (stacked
frustum sections that bend with sway(y) = S·(y/H)², per-section x-ray), interior-camera helper `camRoom` (camera in a moving object's local
frame, rolls with it), shell fade-out for leaving an interior, a city kit (instanced lit buildings + river + hills), and HUD helpers
(spirit level, energy bars, swing-direction arrow).

## Owner feedback on ep06 (2026-12-17 ~10:20, live)
"It's just a little bit quiet when nothing's happening" — wants a soundtrack that suits each video; explicitly NOT a remake of ep06 (usage is
running low this week). Cause: the old music bed was a near-silent drone (gain 0.028). Fix: new engine/lowpoly/music.py — synthesised scene-aware
soundtrack with moods, ducked under the voice (ep06 offline test: gaps now ~6 dB under speech instead of near silence). Default from ep07 on;
mood chosen per episode. Check later: IG average watch % vs ep02–ep06 (the bed should help the quiet stretches hold viewers).

## Account analysis 2026-12-20 12:45 (before ep07) — first read with YouTube distributing (table in schedule.md)
Big change since the last read: YouTube started showing the low-poly Shorts (ep03 324, ep04 1,233, ep05 1,291, ep06 261 views) while the two 2D
episodes sit at 3 and 31. IG ep05 became a second breakout (1,219 views, 25 s avg). TikTok is still 0 on every post. Comments 0 everywhere.
Lessons:
1. **Real structural failure in the hook holds YouTube viewers best.** Avg viewed: ep04 (rail buckles, train derails) 60 %, ep03 (bridge tears)
   54 %, ep06 (ball swinging, no failure) 44 %. ep04/ep05 (both "something real breaks") are the two 1k+ videos. → APPLIED: ep07 opens inside the
   failure the design prevents (flat wheels grinding the rail, sparks from frame 0), adds a second real event (BART squeal, 2016 fix) and a
   "dark side" twist that ends on a real risk (hunting can derail). No invented crash: honest grind + tagged EFFECT EXAGGERATED.
2. **Lunch beats evening on Instagram, every time** (1,136 / 293 / 1,219 vs 117 / 133 / 147). YouTube is mixed (17:00 ep04 is a top result).
   → APPLIED to timing: 21:00 dropped from the rotation (see schedule.md); if output must drop to one a day, keep 12:30.
3. **Zero comments across yes/no, pick-one debate and opinion questions** (6 episodes, ~6k views). → APPLIED: new question type — local
   experience ("Which train screeches worst near you?"), easy to answer with a place name and nothing to get "wrong". Check comments per 1k views.
Also confirmed: the low-poly 3D style is what YouTube distributes; 77–85 s lengths held 54–60 % on YouTube, so length is not the problem there.

## ep07 Why are train wheels cones? (2026-12-20, for Sun 19:00)
Promised by ep06's teaser ("why train wheels are secretly cones"). Hook score before writing: 7/10 — no famous collapse belongs to this design,
so the drama is the failure it prevents, shown honestly: a flat-wheeled metro screaming round a tight tunnel bend at the camera with a spark
fountain at the outer flange, then "It's real" (BART's cylindrical wheels squealed; 2016 taper) and a twist (too fast, cones "hunt" and can derail).
Structure (deliberately unlike ep04–ep06, which were all outdoor daylight/dusk worlds with one continuous set): first UNDERGROUND set (dark curved
tunnel, lamp pools, orange spark light) → macro under the bogie → hard switch to a bright grid-floor test-lab studio for the mechanism →
2D cut-through diagrams (one wheel morphing flat→cone; both wheels on their rails with sliding contacts and a tilting axle) → top-down path traces
(self-centring in cyan, hunting in red) → back to the tunnel for BART and the callback. No collapse, no exterior, no city.
Quality gate (final file: 0.5 s frames to 5 s then every 3 s; dense 0.5 s sheets of the whole video, all viewed; three rounds of stills first):
- Thumbnail frame 0: "Why are train wheels CONES?" over the dark train face; headlights, glowing rail and sparks at the wheel below. Reads at a glance.
- Drama by 1.5 s: sparks and squeal from frame 0, train advancing on the camera; FLAT WHEELS arrow at 0.3 s. Grind, not a crash — honest hook 7.
- Fixed before the full render (stills): car body clipping the wheels (raised 0.4 m), tunnel panels mis-rotated, floor sector broken, tunnel too
  bright, sparks invisible at hook distance and absent at frame 0 (bigger, outward spray, negative birth times allowed), end card camera inside
  the train, end-on wheelset wider than the frame, unreadable slope guide (replaced by a 2D wheel cut-through), label overlaps in s7.
- Fixed after the dense check (re-rendered s5, s8, s7): s5 was ~6 s of a near-static end-on shot where the drift didn't read → new 2D cut-through of
  both wheels (contact points slide, axle tilts, BIG/SMALL radius lines); hunting swing too subtle → yaw and trace exaggerated (tagged);
  "UP TO 50% QUIETER" overstated BART's "could cut noise by as much as 50%" → "COULD BE UP TO 50% QUIETER".
- Motion check: train drives forward on the curve, wheels turning; sparks fall clear and never pass the lens; nothing passes through anything except
  a ~1 cm flange/rail overlap at peak hunting yaw (exaggerated, sub-frame). Weak spots: macro-shot sparks read like a noisy patch; the flange-gap
  close-up (s6 end) is murky; the top-down curve overview is static for ~1.5 s before its labels arrive.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Left out (single source): Klingel 1883,
  Shinkansen, Queensland Railways, who invented coning. Accuracy 10.
- Monetisation checklist: 77.4 s ✓; clearly distinct from ep04–ep06 (underground + studio, diagrams, no collapse) ✓; original researched script,
  sources on screen + in description ✓; generic train (no BART livery/logo), synthesised music/SFX, no stock ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: music mood tension; new synthesised `squeal`, `grind`, `roll` SFX; speech −20.3 dB vs gaps −25.4 dB RMS (5.1 dB, inside the 5–8 dB target).
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (1 fix round after the full render).
Would I stop scrolling? Probably: a train screaming at you in a tunnel with sparks, under "train wheels are CONES?", is a surprising claim most
people have never heard. It is not a collapse, so I expect it below ep04/ep05 on YouTube and around ep03.
Defaults changed: (a) evening rotation 17:00/19:00 only (21:00 dropped; schedule.md); (b) new comment-question type: local experience;
(c) mixed-set structure (dark story set + bright explainer studio + 2D cut-through diagrams) as an option for mechanism topics.
Expected: YouTube avg viewed ≥ 50 %; ≥1 comment (first ever) from the local question; IG ~150–300 (evening slot).
Engine improvements: mix_lowpoly.py gains `squeal` (stick-slip flange squeal), `grind` (steel-on-steel hiss + crackle) and `roll` (tunnel rumble +
wheel beats). ep07 scene.js adds reusable kits: curved tunnel (instanced horseshoe ring panels, lamps, trays, walkway, per-piece rail-head heat
tint), generic metro train that follows a curve, lathe wheelsets with live taper morph + `wheelsetPose` (drift, roll, spin), deterministic
world-space `Sparks`, grid-floor studio with straight + curved test track, `trace()` path overlay, `wheelPair()` cut-through, noise `meter()`.

## Account analysis 2026-12-21 09:45 (before ep08) — table in schedule.md
New since the last read: ep07 (coned wheels, Sun 19:00) reached **1,295 YouTube views in ~14.5 h**, the fastest start so far (ep04/ep05 needed ~3 days for ~1.2k).
Its Instagram is the weakest low-poly reel (143 views and 12.9 s average watch, 17 %, at 4.4 h). Comments are still 0 on every post and every platform, and TikTok is still 0 on all 7 posts.
YouTube average viewed is ep05 69.6 % (best, 78 s), ep04 60 %, ep03 54 % and ep06 45 %; per-video subscribers are ep05 2, ep03/ep04 1 each. The channel has 5 subscribers.
Lessons:
1. **A surprising claim in the title plus continuous danger on screen works on YouTube even without a collapse.** ep07 ("train wheels are CONES?",
   sparks from frame 0) started faster than the two collapse episodes. The common factor of the YouTube winners (ep04, ep05, ep07) is a hook where something
   is visibly going wrong from frame 0, under a question with a counter-intuitive subject. ep06 (motion, no danger) is the outlier at 45 %.
   → APPLIED: ep08 opens on the danger every driver fears: a car hitting standing water at motorway speed in rain, spray from frame 0, wheels turned
   but the car going straight on. It's relatable (not a historic disaster), real physics and shown as a SIMULATION.
2. **Instagram is a lunchtime platform for us; YouTube doesn't care.** IG lunch posts get 293–1,219 views and evening posts 117–147 (ep07 at 19:00 is
   the 4th evening flop and has the lowest IG watch %). YouTube's best start (ep07) was a Sunday 19:00. → APPLIED: ep08 takes the 12:30 lunch slot (Mon).
   Keep the evening slot for YouTube, where it performs, and don't drop to 1/day.
3. **0 comments after 7 episodes, whatever the question style** (yes/no, pick-one, opinion, local experience). Theory: a question costs effort, but an
   ACTION with a binary result the viewer produces themselves is worth reporting. → APPLIED: ep08 ends with "do the 20p test: pass or fail?" (useful, takes
   10 seconds at the car, one-word answer). If it is still 0, try a "guess the number" posed in the first 5 s and answered at the end.

## ep08 Why do tyres have grooves? (2026-12-21, for Mon 12:30)
Promised by ep07's teaser ("why tyres have grooves"). Hook score before writing: 7/10. There's no famous historic disaster for this topic, so the drama is
the real danger every driver fears: a car aquaplaning at motorway speed in rain, wheels turned but sliding straight on, shown as a generic SIMULATION
(no people, no crash). Twists: "race cars use slicks with NO grooves", NASA grooving runways (1960s), and the action ending (20p test).
Structure (deliberately unlike ep05–ep07: no collapse, no interior, no tunnel): first RAINY MOTORWAY set (rain, wet asphalt, standing water, spray) →
crane overhead path trace → road-level side dolly with a 3D water sheet → 2D wedge cross-section → footprint-from-below flow diagram over grooved-tyre
spray jets → bright dry RACE TRACK with rain arriving → grooved RUNWAY with a jet landing roll → grooved highway with traffic and a bar chart → tyre LAB
with live wear gauge → callback (✗ vs ✓) → 20p coin close-up. Four new sets in one episode, so the "templated" risk is low.
Quality gate (final file: 0.5 s frames to 5 s, then every 3 s; dense 0.5 s sheets of the whole video, all viewed; 4 rounds of stills before rendering):
- Fixed before the full render (stills): spray read as grey rocks (now fine translucent mist; hidden within 6 m of the lens); car pillar boxes stuck out as
  spikes (removed); hook framing cut the car off; rain streaks huge in the crane shot (shorter, hidden within 3.5 m); "LIFT!" under the caption; 20p coin
  rendered black (metal with no reflections) and camera inside the tread; dry footprint showed water; jet framed too tight; highway traffic off screen;
  overlapping labels in the wear scene.
- Gate round 1 (full render) FAILED on the hook: nothing went wrong until ~7 s (the slide only began on the "front wheels turn" line). Also a 5 s static
  wheel close-up (with wheel-spin strobing), a static end card, and a garbled brand over light skies. Fixed: steering at 0.5 s, yaw visible from ~1.2 s,
  "SLIDING!" pop at 1.2 s; slower cosmetic wheel spin in close-ups; dolly + 3D water sheet in s2; camera dolly in the slick close-up; slow arc on the end
  card; brand on a dark pill (engine).
- Gate round 2: the front 3/4 "wheels turned" close-up read badly once the car yawed early → replaced by the crane carrying both WHEELS TURNED and CAR
  STRAIGHT ON. Re-rendered s1.
- Thumbnail frame 0: "Why do tyres have GROOVES?" over a red car ploughing spray through standing water on a wet motorway. Reads at a glance.
- Drama by 1.5 s: spray from frame 0, "SLIDING!" at 1.2 s, car visibly sideways by 2.5 s. It's a slide, not a crash: honest hook 7.
- Motion check: car drives forward, wheels turning; spray falls clear and is hidden near the lens; nothing passes through anything; jet rolls forward on its
  gear; no floating props between sets (each set is its own group, toggled per scene).
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Tags: SIMULATION, GAP EXAGGERATED, SCHEMATIC · NOT TO
  SCALE, GROOVE SPACING SCHEMATIC, TYRE SHOWN 3x SIZE · DEPTHS TO SCALE. "Tens of litres every second" rests on Continental (up to 30 L/s) and Pirelli
  (25–65 L/s), with on-screen qualifier "PER TYRE, AT SPEED, IN STANDING WATER". Left out (single source): braking-distance numbers and the exact 30 L/s
  claim in the voice. Accuracy 10.
- Monetisation checklist: 75.3 s ✓; clearly distinct from ep05–ep07 ✓; original researched script, sources on screen and in the description ✓; generic
  car, race car, jet and coin (no logos, liveries or coin design), synthesised music and SFX, no stock ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: music mood storm; new synthesised `spray` and `road` SFX + rain/whoosh/thud/rumble; two-pass loudnorm. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (2 fix rounds).
Would I stop scrolling? Probably: a car sliding sideways through spray on a rainy motorway is a fear every driver has felt, and "why do tyres have grooves?"
is a question people already ask. Honest weak spots: the hatchback is chunky and plain; the spray still looks like bubbles close up; the runway shot is
small and slow for ~4 s; the 20p close-up can't really show the band hidden vs showing (the tags carry it); and a lot of the explanation is 2D panels.
Defaults changed: (a) comment question type → action + binary result ("do the 20p test: pass or fail?"); (b) hook rule tightened: the failure must
START by ~1 s even when the narration names it later (a 7 s wait failed the gate); (c) brand shown on a dark pill (engine, all future episodes).
Expected: YouTube ≥ 1k views at 48 h and avg viewed ≥ 55 %; IG > 300 (lunch); the first ever comment(s).
Engine improvements: make_voice.py no longer splits phrases on decimals or thousands (1.6, 10,000); mix_lowpoly.py gains `spray` and `road` SFX;
lib.js brand on a pill. ep08 scene.js adds reusable kits: makeTyre (carcass + instanced tread blocks, setDepth wear), hatchback with swappable slick/grooved
tyres, generic open-wheel race car, generic airliner, deterministic world-space Spray (jets back + sideways, lens-safe), Rain, stripeTex (mip-mapped
grooves and kerbs without moiré), motorway / race-track / runway / tyre-lab sets, wedgeDiagram, footprint diagram.

## Account analysis 2026-12-21 12:45 (before ep09)
Data: YouTube Windsor 203257 (Analytics cache 3 h + Data API today), Buffer metrics (IG last refreshed 20 Dec 23:27, TikTok all 0). Table in schedule.md.
1. **YouTube has a hard ceiling at ~1.25k views and we keep hitting it.** ep04 1,233 (5 days), ep05 1,292 (4 days), ep07 1,298 (17.5 h, +3 in the last 3 h).
   Three different slots and days, the same number: that's the first test audience. Nothing has been pushed to a second wave, not even ep05 with our best
   retention (69.6 % avg viewed). So retention alone isn't what's missing. The other second-wave signals are near zero: 0 comments ever, 1 share, ~2 subs per
   1k views. → APPLIED to ep09: (a) a two-sided twist built to be shared/argued about (too tight SNAPS in the cold, too loose sags into trees → blackout);
   (b) a loop ending: the end card returns to the hook's freezing-night pylon set, so the last frame flows into the first; (c) shorter (69.7 s vs 75–77 s).
2. **Several real-failure beats beat one.** ep05 (three collapses + date cards) held 69.6 %; ep06 (one dramatic moment, then explanation) 45 %. → APPLIED:
   ep09 has three separate failure beats: the snap at 0.9 s (sim), the 1998 pylon chain collapse at ~29 s, and the 2003 flash + city blackout at ~43 s.
3. **Comments: still 0 after 8 episodes.** ep08's action question (20p test) is too new to judge. Kept the action format but made it even easier (count the wires
   on the nearest pylon → reply with a number). If ep08 and ep09 both stay at 0, switch to a "guess the number" posed in the first 5 s and answered at the end.

## ep09 Why do power lines sag? (2026-12-21, for Mon 17:00)
Promised by ep08's teaser. Hook score before writing: 8/10. A tight line snapping on a freezing night is simulated (labelled), but the real failures carry the middle:
the 1998 ice storm and the 2003 blackout. Structure is deliberately unlike ep06–ep08 (interior skyscraper, metro tunnel/lab, rainy motorway): a winter blue-hour
pylon valley (new palette: navy sky with a pink horizon, snow), a grey ice-storm row, a summer-dusk corridor with a city, and a 2D design diagram. The "Goldilocks"
two-sided story (fails both ways) is a new episode shape too.
Quality gate (final file: 0.5 s frames to 5 s, then every 3 s; dense 0.5 s sheets of the whole video, all viewed; 3 rounds of key stills + a 0.1–0.2 s motion
check of the snap, the snap close-up and the pylon collapse, all before rendering):
- Fixed before the full render: snow and rain drew as a single vertical column (consecutive rngf seeds give near-identical first values → hash-based randoms);
  the summer wires were invisible (attach points in world space added to a group already offset by 9 km → converted to group-local); the city didn't go dark
  (window texture was also the base colour → swap to a dark-window map); the flash glow was drawn at the break even for the later ground-hit sparks; the hook
  framing was too far (break tiny); frame 0 had no visible danger (now TOO TIGHT + red gauge from frame 0); s1's last shot looked at the gap between the halves;
  storm fog hid the collapse (fog pushed out, camera brought low and close).
- Gate round 1 (full render) FAILED on pacing: a near-static 5 s storm wide shot (22–27 s), a slow summer stretch (37–42 s), and the thermometer over a tag at 20 s.
  Fixed with a tracking move along the iced row, a dolly-in on the tree span, and the thermometer moved down. Re-rendered s2–s4.
- Thumbnail frame 0: "Why do power lines SAG?" over a low shot of pylons in snow at blue hour, a taut line, TOO TIGHT + gauge in the red. Reads at a glance.
- Drama by 1.5 s: the line snaps at 0.9 s with sparks and a flash, and the halves are on the snow by ~2 s. Second snap (close, from below) at ~10.5 s.
- Motion check: halves fall clear of the tower (they hang from the insulator outside the legs, then lie along the line); pylons fold along the line and come to
  rest at ground level; no wires through anything; the sparks fall to the ground and vanish.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "about 1,000 steel pylons" (Wikipedia
  ~1,000, CBC >1,000, Hydro-Québec 900 in Quebec alone), "millions", "some for weeks", "about 50 million" (SciAm 50 M, CBS >50 M, Wikipedia est. 55 M), "freezing
  rain · day 1–5" (CBC: five days). Left out: ice thickness numbers, exact sag/tension values. Tags: SIMULATION (snap, tree contact), SCHEMATIC, ICE THICKNESS
  EXAGGERATED, SCHEMATIC CITY, NOT TO SCALE. Accuracy 10.
- Monetisation checklist: 69.7 s ✓; distinct from ep06–ep08 ✓; original researched script, sources on screen and in the description ✓; generic pylons/city, no
  logos, synthesised music + SFX, no stock ✓; flags YT false / IG unset ✓ (TikTok not posted: channel disconnected in Buffer).
- Audio: music mood tension; new synthesised `hum` (mains buzz) and `zap` (arc) SFX; speech −19.9 dB vs gaps −26.5 dB RMS (6.6 dB, inside the 5–8 target).
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (2 fix rounds incl. pre-render).
Would I stop scrolling? Yes, probably. A wire snapping with sparks under "Why do power lines SAG?" is an instant why, and it's a question people already ask.
Honest weak spots: the rewind shot (3–4.5 s) is slow and the hero line isn't singled out; the sag change in s2 is small on screen (the gauge carries it); the
storm wreck at the end of s3 is small; the city blackout is fast (one beat); the diagram is a 2D panel for 8 s.
Defaults changed: (a) target length ~70 s (was 75–77) + loop ending (end card on the hook's set), to test against the YouTube 1.25k ceiling;
(b) "two-sided failure" structure (fails if too X AND if too Y) as a new episode shape to rotate in.
Expected: YouTube > 1.3k at 48 h (break the ceiling) with avg viewed ≥ 65 %; at least one comment; IG ~150 (evening).
Engine improvements: mix_lowpoly.py gains `hum` and `zap`; ep09 scene.js adds reusable kits: instanced lattice pylon (makePylon, split at the waist with
poseCollapse), live catenary wires (makeRow/updateRow with ice sleeves, group-local), snapped-line halves (halfPts), world-space Sparks with a flash PointLight,
banded city with a light-off wave, ridges(), 2D gauge/thermometer/snow/rain (hash-based, no columns), pullArrows, glow.

## Owner direction 2026-12-21 afternoon (after ep09): someone gets affected, from frame 0
Owner: the videos need more life; he liked the snap and the blackout but wants the failure to affect SOMEONE, shown at the start, possibly a recurring default
character. Decision: a recurring original low-poly character, NORM, in every episode's hook (failure hits his everyday moment by ~1 s, he reacts), never
hurt, never placed inside real disasters (those stay schematic), and a callback where the right design protects him. Rules in PLAYBOOK.md ("OWNER DIRECTION
2026-12-21 afternoon"). Expected: higher swipe-stop and retention (a relatable person in frame 0), more comments (people react to Norm), and a stronger
"consistent persona" for YouTube's inauthentic-content review. Check against ep04/ep05/ep07 (~1.25k YT ceiling) from ep10 on.

## Account analysis 2026-12-21 15:45 (before ep10) — table in schedule.md
1. **Relatable danger wins on YouTube: ep08 (aquaplaning) made 742 views in ~3 h, our fastest start ever.** ep07 needed ~14.5 h for 1,295. The topic is something
   every viewer has lived through (driving in rain); the collapse episodes are historic and distant. That's the same bet as the owner's Norm direction: put an
   ordinary person in an ordinary moment and let the failure hit him. → APPLIED: ep10's hook is Norm with a mug of tea stepping onto a garden footbridge that snaps.
2. **The ~1.25k first-wave ceiling holds.** ep07 is flat at 1,298 (unchanged since 12:45). ep08 is the test that matters: if it passes ~1.3k by Wed it's the first second
   wave, and the relatable/everyday hook gets the credit. ep09 (loop ending, two-sided story) and ep10 (Norm) give two more variables this week, so compare them at 48 h.
3. **Comments: still 0, including ep08's 20p-test action at 742 views / 13 likes.** An action that needs a coin and a car is too much effort mid-scroll. → APPLIED:
   ep10 asks for the smallest action possible (knock on the nearest wall), with three one-word answers shown as buttons. If ep08–ep10 all stay at 0, next try a
   "guess the number" posed in the first 5 s and answered at the end.

## ep10 Why is concrete full of steel? (2026-12-21, for Mon 21:00) — FIRST NORM EPISODE
Promised by ep09's teaser. Hook score before writing: 7/10. There's no famous historic failure that's safe and clear to show, so the drama is Norm's own: his
plain concrete footbridge snaps into the stream under his first step (labelled SIMULATION). He hops back onto the bank, drops his mug, and gets splashed. He's
never hurt. Real history (Monier's 1867 planters, the Pantheon) stays free of people.
Structure (deliberately unlike ep07–ep09: tunnel/lab, rainy motorway, winter pylons): spring-morning stream set with a cottage, ducks and birds → materials lab
(squeeze vs pull rigs) → side-on simulation with a dip under the slab → formwork pour + x-ray bars → heat panel → sepia 1867 garden → sunny Roman piazza with a
cutaway dome → callback on Norm's rebuilt bridge → end card that eases back to the hook framing (loop). A character across five scenes is new for the channel.
Quality gate (stills: 4 rounds of key frames before rendering; final file: 0.5 s frames to 5 s then every 3 s, plus dense 0.5 s sheets of the whole video, all viewed):
- Fixed before the full render: Norm too close and cut off by the frame (camera turned to look back along the slab as he walks towards us); title over his face;
  lab and garden cameras pointed at empty space (sets are offset ±600 m: cameras now offset too); slab invisible side-on in a vertical frame (wider side camera,
  thicker slab); splash drops like hail (smaller, translucent); planter mesh bars sticking out sideways (rebuilt as rods along the wall); Pantheon cutaway showed the
  wrong half (sphere phi 0..π is +z); Norm moonwalking backwards on the end card (now stands still); mug state differing between separately rendered scenes (fixed
  resting spot); meters and stamps over Norm's face; "NO STEEL" ring/tag clipped at the edge in the thumbnail (removed).
- Gate fixes on the final file: pot-break beat too weak (pieces fall further, soil slumps; re-rendered s4); "DOME: SQUEEZE ONLY" overclaimed, since the Pantheon has
  a little tension (Wikipedia: max 0.128 MPa) → "DOME: ALMOST ALL SQUEEZE" (re-rendered s5).
- Thumbnail frame 0: "Why is concrete FULL OF STEEL?" over Norm in his orange beanie, mug in hand, walking towards a concrete slab over a stream. It reads, but the
  failure isn't in frame 0 yet (crack from 0.15 s, CRACK! 0.55 s, SNAP! 0.88 s).
- Drama by 1.5 s: yes. The slab snaps in a V at 0.88 s, with splash and chips; Norm jumps back with a shocked face, arms flung up.
- Motion check: Norm walks the way he faces; the halves pivot on the bank edges and drop into the water (nothing through anything); the mug falls onto the bank;
  no props carried between sets; birds/ducks don't cross the lens.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530. Captions follow the phrase timing (make_voice phrases.json).
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Tags: SIMULATION, BEND EXAGGERATED, X-RAY VIEW, SCHEMATIC TEST
  RIGS, GROWTH EXAGGERATED, SCHEMATIC, CUTAWAY · SCHEMATIC. Left out: Monier's 1877 beam patent (one source this run), strengths in MPa. Accuracy 10.
- Monetisation checklist: 71.7 s ✓; clearly distinct from ep07–ep09 ✓ (new character, new sets, new shape); original researched script, sources on screen and in the
  description ✓; original character, generic buildings, synthesised music + SFX, no stock ✓; flags YT false / IG unset ✓ (TikTok not connected).
- Audio: music mood wonder; new synthesised `crack` and `splash` SFX; speech −20.5 dB vs gaps −26.3 dB RMS (5.8 dB, inside the 5–8 target). Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (1 fix round on the final file, after 4 still rounds).
Would I stop scrolling? Probably. A cartoon guy with a cuppa stepping onto a bridge that snaps under him is a "whoa" anyone gets, and "why is concrete full of steel?"
is a question people half-know. Honest weak spots: Norm's face is small in the hook (the vertical frame needs the slab too); frame 0 has no danger yet; the heat panel
(~5 s) and the Pantheon crane (~5 s) are slow; the pour reads as a rising grey block rather than wet concrete; Norm's limbs are stiff capsules.
Defaults changed: (a) the recurring character Norm is now in the engine (engine/lowpoly/norm.js) and in every hook from here on, per the owner;
(b) comment action made smaller (knock on a wall, three one-word buttons).
Expected: YouTube ≥ 1k at 48 h with avg viewed ≥ 60 % (a 21:00 slot sample with a strong everyday hook); IG ~150 (evening); first comment ("concrete"/"brick").
Engine improvements: NEW engine/lowpoly/norm.js, the reusable Norm kit (body/limb rig, walk cycle, idle breathing + blinks, faces calm/happy/shock/worried/squint,
reactions flinch/jumpBack/lookUp/shrug/thumbsUp/point/arms/squint, a mug with steam that can be dropped or left at a fixed rest spot). mix_lowpoly.py gains `crack`
(brittle concrete snap + grit) and `splash` (slab into water). ep10 scene.js kits: deformable slab + bars (bendTo), snap halves pivoting on supports, Drops
(splash/chips/soil), stream bank extrusion + animated water + ducks, cottage, lathe planter (whole/broken pieces) with iron-mesh x-ray, materials lab
(press + pull rig), Pantheon with a cutaway (half-shells + section faces), forceArrows (squeeze/stretch along a projected beam).

## Owner direction 2026-12-21 evening (after ep10): no name, a different person every time, better looking and smoother
Owner: ep10 is fine to post. For future videos: don't introduce or name the character, use a different person every episode, and make them look better (Norm
looked generic, with ugly, floaty animation). Decision: "Norm" is retired from ep11 on. New kit engine/lowpoly/person.js: `personSpec(seed, overrides)` generates
a varied person (skin tone, height/build, 8 hair styles, beard/glasses, jacket/hoodie/coat/sweater/shirt, jeans/trousers/skirt/shorts, scarf). Proportions are
closer to real (head ~1/7 of height, not ep10's chibi head), limbs are tapered, and there are hands with thumbs. Animation: a real gait (hip swing, knee flex in
swing, flat foot + toe-off, pelvis bob/yaw, shoulder counter-rotation), `phaseFor(distance)` so feet don't slide, idle weight shift, reactions blended with an
overshooting ease, hair/ponytail/scarf lag. Checked in a new harness (engine/lowpoly/demo: line-up, face close-up, side-view gait): six seeds give six clearly
different people, and the gait reads naturally side-on. Still to improve per episode: faces are simple and long hair is chunky. Rules in PLAYBOOK.md (evening
direction). Each episode logs its person's seed in episodes.json; no repeated look within ~5 episodes.

## Account analysis 2026-12-22 09:45 (before ep11) — table in schedule.md
1. **3 a day did not cost per-post YouTube views.** Monday's three posts all reached the same first-wave level within a day: ep08 12:30 1,277 (~21 h),
   ep09 17:00 1,164 (~16.5 h), ep10 21:00 1,151 (~12.5 h), against ep04/ep05/ep07's ~1.25k ceiling on 1-2-post days. Subscribers went 6 → 11 in ~18 h,
   the best day so far. So frequency isn't the limit; each video still stops at ~1.2k, which is a per-video (hook/retention) ceiling. Keep 3/day.
2. **A person in the hook lifts engagement.** ep10 (first episode with someone in the failure) has the best like rate yet: 38 likes / 1,151 views = 3.3 %
   (ep09 2.9 %, ep07 2.2 %, ep08 1.4 %), and on Instagram 214 views in 2.5 h at 21:00 (the earlier 21:00 reel, ep06, has 148 in total). ep09 at 17:00 got 345 IG
   views, the best evening reel. → APPLIED: a new person (seed 37, mustard raincoat, ponytail) walks towards camera with the train looming behind her and
   gets sprayed by the pumped mud at 0.95 s; same person in the callback.
3. **Instagram only breaks out at lunch** (ep02 1,137, ep05 1,220, ep08 1,264, all 12:30; every other slot 118–345), and comments are still 0 on all 10
   episodes, including ep10's knock-on-a-wall action. → APPLIED: this 12:30 episode uses an everyday sight (stones by every railway), and tests a guess
   question posed early (5 s: "where does the word ballast come from? answer at the end") with the reveal and "comment your guess" at the end.

## ep11 Why do train tracks sit on stones? (2026-12-22, for Tue 12:30)
Promised by ep10's teaser. Hook score before writing: 7/10 → angle chosen for drama: a train on a track laid straight on wet ground (SIMULATION), every
sleeper plunging and squirting mud ("mud pumping", a real trackbed fault, two university sources), a passer-by sprayed and jumping back (never hurt).
Structure deliberately unlike ep08–ep10 (rainy motorway, winter pylons, spring stream): an autumn branch line after rain; a cutaway diorama of the trackbed
(new device: the layers as a cake slice, with load fans and drainage drops); a "same track, two kinds of stone" test (round pebbles vs sharp ballast, the track
shoved sideways); a tamping machine; a sepia 1800s quay with a sailing ship for the end-card reveal. No loop ending this time (the reveal needed its own set).
Person: personSpec(37) with ponytail, mustard coat, dark skin, white trainers — clearly not ep10's Norm look.
Quality gate (3 rounds of key stills before rendering; final file: 0.5 s frames to 5 s then every 3 s, plus dense 0.5 s sheets of the whole video, all viewed):
- Fixed before the full render: the train nose was a rotated box that read as a yellow cube (now an extruded cab profile with a yellow lower panel); the hook
  camera was too close (train cut off) and a fence ran across the foreground (fence moved to the far side); the person walked away from camera (now towards it,
  train behind); the big squirt fired where no wheel was (now at the person's sleeper as the leading axle passes); s1 slow-motion camera sat under the train
  (now outside, looking down at the sleeper ends); RAIL / SIDEWAYS SHOVE tags clipped at the frame edge; the ship was hidden behind the quay and inside its own
  hull (quay lowered, ship raised, camera at a 3/4 bow view, stones on deck).
- Gate round 1 (full render) FAILED: s1 had a ~2.5 s empty stretch before the train arrived; the shove in s4 was too small to see; s5's camera saw the side of
  the tamper and the sunk sleeper was invisible; a stills run also showed the tamper leaking into s4 when scenes render out of order (now hidden in mode()).
  Fixed: train starts closer, shove ~2x, sink 0.2 m (tagged), camera low by the tines with red "sunk" / green "lifted" arrows. Re-rendered s1, s4, s5.
- Thumbnail frame 0: "Why do train tracks SIT ON STONES?" over a passer-by in a mustard coat walking towards camera with a maroon train looming right behind
  her on a stoneless, muddy track. Reads at a glance; the mud spray starts at 0.4 s, so frame 0 itself shows the threat more than the failure.
- Drama by 1.5 s: yes. Mud squirts from the sleepers from 0.4 s, she's sprayed at 0.95 s (SPLAT!) and jumps back; IT SINKS! at 1.7 s.
- Motion check: train drives the way it faces, wheels turn, the cars pitch over the sinking sleepers; mud comes from the sleeper ends as each leading axle
  passes; the person walks the way she faces with planted feet; nothing passes through anything; the tamper no longer leaks into other scenes.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "a real fault on wet trackbeds"; "probably
  reused" ships' ballast (RailScot: "no doubt"); "near Newcastle / Tyneside". Tags: SIMULATION (no-stone track, shove test), SLOW MOTION, SINK/SHOVE EXAGGERATED,
  CUTAWAY · SCHEMATIC, SCHEMATIC · 1800s. Left out: ballast depths, stone sizes, slab-track costs (one source each). Accuracy 10.
- Monetisation checklist: 77.9 s ✓ (62–85); clearly distinct from ep08–ep10 ✓ (new person, new sets, cutaway device, A/B stone test, no loop); original
  researched script with sources on screen and in the description ✓; generic train (invented livery), no logos, synthesised music + SFX, no stock ✓;
  flags YT false / IG unset ✓ (TikTok: no Built Like That channel in Buffer).
- Audio: music mood tension; new synthesised `squelch` and `gravel`; hook SFX lowered so the question is clear. By a phrase-mask measure speech sits only ~2.4 dB
  over the gaps, because the gaps here are short and carry the music swells + event SFX (the hook's post-question hit is louder than the question, on purpose).
  Unheard by me; if the owner finds it busy, lower the music bed for episodes with lots of SFX.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (1 fix round on the final file, after 3 still rounds).
Would I stop scrolling? Yes, probably. A train looming behind someone while the track squirts mud at her is a clear "whoa, why?", and nearly everyone has seen
those stones. Honest weak spots: 77.9 s is longer than ep09/ep10 (~70 s); the end card holds one sepia ship shot for ~15 s; the slow-motion close-up has a quiet
2 s after the bogie passes; the cutaway's load fans are flat 2D shapes; the person's face is small in the hook.
Defaults changed: (a) no loop ending this time (the reveal needed its own set) — compare ep11's retention with ep09/ep10, which looped; (b) comment test:
"guess" posed early, answered at the end. Expected: YouTube > 1.3k at 48 h (lunch + everyday subject), IG 800+ at lunch, at least one comment with a guess.
Engine improvements: mix_lowpoly.py gains `squelch` (mud pumped out under a sleeper) and `gravel` (stones shifting/crunching). ep11 scene.js kits: regional
2-car train with an extruded cab and per-car pitch over a deformable track (sleepers instanced, rails deformable), mud-pumping track state (sinkAt per axle,
settlement behind the train) with deterministic per-axle mud bursts, instanced ballast with a round/sharp swap and a sideways-shove deformation, cutaway
trackbed diorama with load-fan and drainage overlays, tamping machine with tines, sepia quay with sailing ship and wagonway wagon.

## Owner feedback 2026-12-22 (after ep11): "much better video"; logo stamp on the slogan; TikTok placeholder
- Logo: new engine `L.logoSlam()` + SFX `slam` (playbook "OWNER DIRECTION 2026-12-22"). Default for every episode from ep12. ep11 not re-posted, per the owner.
- TikTok: owner asked to upload to the TikTok channel in Buffer for now ("just a placeholder"): ep11 scheduled there for 12:30 (6b2a507b7397126ce61d1352).
  Future episodes go to it too until the owner says otherwise.

## Account analysis 2026-12-22 12:45 (before ep12) — table in schedule.md
1. **The ~1.2k YouTube ceiling holds, and it's per video, not per day.** ep08/ep09/ep10 have stopped at 1,278 / 1,180 / 1,167 (ep04/05/07 ~1.25–1.3k before
   them) whatever the slot. Subscribers didn't move this morning (11). The lever left is the swipe decision in the first second: ep11's frame 0 showed a threat
   (train behind her) rather than the failure. → APPLIED: ep12's frame 0 already shows the failure itself: the passenger's face, his window with a crack star
   already on it, and "CRACK!" on screen at frame 0; the crack keeps running to 1.9 s.
2. **A person close to camera, reacting, earns likes.** Like rate: ep10 3.3 %, ep09 2.9 % (people in the hook) vs ep08 1.4 %. ep11's honest weak spot was the
   small face in the hook. → APPLIED: face-and-window close-up (face ~25 % of the frame width), shocked "O" mouth, jolt back, tea spilling.
3. **Comments are still 0 on all 11 episodes** (yes/no, pick-one, opinion, local experience, action, guess). The guess test (ep11) is too young to read.
   → APPLIED a different variant: a real-world action people will actually do on their next flight, with the exact two-word reply on screen ("COMMENT
   'FOUND IT'"), so commenting costs nothing to think about. Compare with ep11's guess at 48 h.

## ep12 Why do plane windows have tiny holes? (2026-12-22, for Tue 17:00)
Promised by ep11's teaser. Hook score before writing: 8/10 — the most dramatic safe angle is a passenger's own window cracking at 35,000 ft (SIMULATION), with
a real, harmless event to back it: 2 May 2018, a jet flying Chicago → Newark landed early in Cleveland with one cracked window pane and the cabin never lost
pressure (PBS/AP + ABC7). Fatal window accidents were deliberately left out.
Structure deliberately unlike ep09–ep11 (outdoor winter pylons, spring stream, autumn railway, all with someone walking): everything happens to someone SEATED
indoors; new sets: an airliner cabin (window row, seats, other passengers, cloud deck streaming past), the exterior jet above the clouds, and a dark navy
"exploded view" studio with air molecules (a new device for the channel: the physics shown as particles). Ending goes cabin → sunset close-up → exterior jet.
Person: personSpec(12): older man, short grey hair, round glasses, light skin, teal sweater — clearly unlike ep10 (Norm) and ep11 (ponytail, mustard coat).
Quality gate (5 still rounds before the full render, then the final file at 0.5 s to 5 s + every 3 s, plus dense 0.5 s sheets of the whole first render, all viewed):
- Fixed before the full render: camera near plane 0.5 m clipped every close-up (the hole was invisible in the macro shot) → 0.03 m; first hook camera saw the
  back of his head and then cut the hero window off → hero window moved beside his head (HX = −0.2) and the camera re-aimed; beard mesh looked like tusks in
  close-up → no beard; s3 labels off screen / panes edge-on → wider camera + fixed-position labels; s5 seat backs blocked the window pair → seats + people hidden
  for that shot; s7 his head blocked the window → hidden; CABIN/OUTSIDE tags collided with pane labels; crack too thin to read at phone size → 2x lines + glow.
- Gate round 1 (full render) FAILED on: hook flinch raised his arm over his face at 0.5–1.0 s (face hidden at the key moment) → replaced with a jolt back +
  shocked face; "ALTITUDE 35,000 FT" tag sat on the hole → removed (s1 says it); the 2018 card hid the jet → card moved up; crack finished by 0.6 s leaving a
  2 s still → now keeps running to 1.9 s; the end card held one window close-up for ~9 s → the NEXT line now cuts to the jet flying into the sunset.
  Re-rendered h, s1, s7.
- Thumbnail frame 0: "Why do plane windows HAVE TINY HOLES?" over a passenger's face beside his window, a crack star on the glass, "CRACK!" and the hole visible
  at the bottom of the pane. Reads at a glance.
- Drama by 1.5 s: yes. Crack from frame 0, glass SFX at 0.04 s, he jolts with a shocked face and tea droplets fly at 0.17 s, crack rings grow to 1.9 s.
- Motion check: nothing passes through anything; the jet flies the way it faces; tea falls with gravity; the outer pane alone cracks in the studio, the gap air
  then leaks outward. Dead stretches: s2's first ~2 s (panes before they slide) and s5's first ~1.5 s are calm but have voice + a stamp.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530. "THE REAL WALL" sits close to "THE HOLE" for ~1 s at 32 s (both readable).
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "landed early" (diverted), "one cracked
  window pane", no airline name or passenger count, "< 1/4 of sea-level pressure" (3.4 vs ~14.6 psi), no cabin psi (one source). Tags: SIMULATION (hook, he's
  fine, fog comparison), SCHEMATIC: NOT THE REAL AIRCRAFT, EXPLODED VIEW · HOLE ENLARGED, NOT TO SCALE. Accuracy 10.
- Monetisation checklist: 80.0 s ✓ (62–85); clearly distinct from ep09–ep11 ✓ (indoor seated person, three new sets, particle physics device); original
  researched script with sources on screen and in the description ✓; generic jet (no livery), no logos, synthesised music + SFX ✓; flags YT false / TikTok true /
  IG unset ✓.
- Audio: music mood tension; new synthesised `glass` (pane crack: snap + glassy ping + running crackle) and `cabin` (cruise roar bed). Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (1 fix round on the final file, after 5 still rounds).
Would I stop scrolling? Yes, I think so: your own plane window cracking is a universal fear, and the face makes it personal; the hole is something everyone has
seen and wondered about (a question people already ask). Honest weak spots: 80 s is the longest since ep04 (the 2018 card + the studio section could be
tighter); the cabin wall is a flat grey; the sip in the callback happens below frame; the studio middle section (s2–s4, ~37 s) has no person in it.
Defaults changed: none permanently. Tested: (a) a seated, indoor person (all earlier people were walking outdoors); (b) particles as an explanation device;
(c) the 'FOUND IT' literal-reply comment ask. Expected: YouTube past the ~1.2k plateau (famous curiosity + face-and-failure frame 0), IG 300+ at 17:00, ≥1 comment.
Engine improvements: mix_lowpoly.py gains `glass` and `cabin`. ep12 scene.js kits: airliner cabin (window wall with rounded-rect openings, bezels, three-pane
windows with a breather hole, overhead bins, seat rows, extra seated passengers), `seated()` pose helper for person.js (thighs forward, shins down, jolt, sip),
`Crack` (animated canvas crack texture: rays + rings grow with u), `Deck` (streaming instanced cloud deck), fog texture, exploded-view studio (glass panes with
glowing rims, grid floor), air-molecule particles with flow-through-the-hole and leak-out states, sunset/exterior palettes.

## Account analysis 2026-12-22 15:45 (before ep13) — table in schedule.md
1. **ep11 is the fastest starter we've had: 796 YouTube views and 32 likes in ~3 h (4.0 % like rate, best ever; ep08–ep10 needed ~a day for ~1.2k at
   1.4–3.3 %), and the channel gained 2 subscribers this afternoon (13).** What's different: a person visibly hit by the failure inside the first second
   (sprayed with mud) + an everyday thing everyone has seen. → APPLIED: ep13's hook is a person's own moment ruined: a hiker's selfie at a dam viewpoint, the
   straight wall already cracked and spurting behind him at frame 0, bursting at 0.4 s while he reacts (hands on head).
2. **Comments are still 0 on all 11 published episodes**; ep11's "guess, answered at the end" had none after 3 h. My read: when the video gives the answer,
   there's nothing left to say. → APPLIED: an UNREVEALED numeric guess ("Guess how thick Hoover Dam is at the top. Comment a number!"), with the answer only in
   the YouTube description, so the cheapest possible comment (one number) is also the only way to settle it.
3. **YouTube treats every slot the same (~1.2k first wave at 12:30, 17:00 and 21:00); Instagram only breaks out at lunch.** Nothing to change in the owner's
   timing; the per-video ceiling is the hook/topic, not the slot. → kept 21:00 for ep13 and put the effort into frame 0.

## ep13 Why are giant dams curved? (2026-12-22, for Tue 21:00)
Promised by ep12's teaser. Hook score before writing: 8/10 — a dam bursting is about as dramatic as safe engineering gets, and "why are dams curved?" is a
question people already ask. Real event handled respectfully: Malpasset, France, 2 Dec 1959 (a thin arch dam; the rock under one side gave way; the flood
reached Fréjus; more than 400 people died), shown at night as a SCHEMATIC with no people and a quiet text card, no SFX on the death toll line. Vajont was
deliberately left out (the dam survived; the story is the landslide, and it's far darker).
Structure deliberately unlike ep10–ep12 (stream bridge, autumn railway, airliner cabin + studio): a new desert red-rock canyon set with a turquoise lake;
new devices: a block-built dam that bows / bursts / curves / thickens on demand, a top-down PLAN VIEW with force arrows, an arch bridge standing over the gorge
that tips onto its side and becomes the dam, a night-time historical reconstruction, and a stepped-wedge gravity-dam comparison. Person: personSpec(71),
young man, curly black hair, brown skin, cobalt jacket, khaki shorts, holding a phone — unlike ep10 (Norm), ep11 (woman, ponytail, mustard coat), ep12
(older man, grey hair, teal sweater).
Quality gate (3 still rounds before the full render, a dense 6 fps check of the hook + s1, then the final file at 0.5 s to 5 s + every 3 s, all viewed):
- Fixed before the full render: lake invisible (ShapeGeometry flipped face-down → DoubleSide); hook camera too close (the dam read as a grey wall, nothing
  else) → camera 4.6 m beyond him and 4.4 m up, looking past him at the dam, him on the right third; the T-pose "arms" reaction → hands on head; plan views
  cut the dam's ends → cameras raised to ~175 m; the Malpasset wedge was hidden behind its own canyon wall → camera moved to the other rim + brighter rock;
  the flood aerial flew over a giant blue box → camera rises upstream and looks down the valley; gravity-dam shot from the rim showed only sand → camera
  inside the canyon; logo slam over his face → moved to the free side; end card was 60 % flat lake → downstream view of the arch.
- Fixed after the dense hook/s1 check: a white "foam" box at the flood front looked like a slab in daylight → foam front only in the night scene (s1 re-rendered).
- Thumbnail frame 0: "Why are giant dams CURVED?" over a cracked grey dam wall with water already spurting through the crack, "CRACK!", and the hiker
  holding his phone up on the right. Reads at a glance, though the lake behind the wall is only a sliver at the top.
- Drama by 1.5 s: yes. Jets from frame 0, burst at 0.4 s (BOOM!), blocks and water blast out by 1.0 s, his hands on his head by 0.85 s.
- Motion check: blocks fly downstream with gravity and settle on the canyon floor; water blobs arc down and slide along the floor; the arch breaks from the
  side whose rock went; nothing passes through anything; birds hidden near the lens. Dead stretches: none over ~2 s.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "more than 400" (sources give 421, 423
  and 424); "the rock under one side gave way" (fault / left-abutment wedge); "200 m" for Hoover's 660 ft base; no Malpasset height (60 / 66 / 66.5 m disagree).
  Tags: SIMULATION (hook, curved holds), SCHEMATIC · BEND EXAGGERATED, SCHEMATIC · NO PEOPLE SHOWN, SCHEMATIC · NOT THE REAL DAM. Accuracy 10.
- Monetisation checklist: 76.7 s ✓ (62–85); clearly distinct from ep10–ep12 ✓ (new set, plan view, tipping-arch device, night reconstruction); original
  researched script with sources on screen and in the description ✓; generic dam (no real-dam likeness claimed), no logos, synthesised music + SFX ✓;
  flags YT false / TikTok true / IG unset ✓.
- Audio: music mood storm; new synthesised `torrent` (dam-breach roar). Hook SFX lowered so the question stays clear (hook mix ~2.3 dB above the narration
  sections). Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS (gate on the final file found nothing new after the s1 fix).
Would I stop scrolling? Yes: a dam bursting behind someone's selfie is a clear "whoa", and the plan-view "plank vs arch" is the kind of reveal that gets
shared. Honest weak spots: the person is smaller than ep12's face close-up (the dam has to fit in the frame); no person for ~45 s in the middle (s2–s5); the
water is chunky white blobs rather than a sheet; the night sequence is dim on a phone; the end card repeats one dam shot for ~10 s.
Defaults changed: none permanently. Tested: (a) unrevealed guess as the comment ask (answer only in the description); (b) plan view + tipping-arch analogy as
the explanation device. Expected: YouTube past ~1.3k at 48 h (famous curiosity + a failure on frame 0), ≥1 comment with a number.
Engine improvements: mix_lowpoly.py gains `torrent` (dam breach / flood roar with white-water hiss and boulder knocks). ep13 scene.js kits: desert red-rock
canyon (vertex-coloured strata walls, rim plateau, shrubs, mesas, viewpoint railing), `Dam` (instanced two-layer block dam: curve, bow, crest/base thickness
for gravity wedges, mid or one-side burst with flying blocks, per-layer stress colours), `Water` (stateless particle jets from emitters that land and slide
downstream), flood sheet, reservoir polygon that follows the dam face, voussoir arch bridge that tips into a dam plan, plan-view push arrows and animated
flow arrows round an arch, dimension line helper.

## Owner feedback 2026-12-22 night (after ep13): drop the "schematic / not real" labels
- Owner: "remove the, like where you say schematic or not real, because obviously it's not." ep13 had already gone out at 21:00 (YT/IG/TikTok placeholder all
  sent), so it keeps its labels (a published post can't be swapped and we never delete one). From ep14 on: no SIMULATION / SCHEMATIC / NOT THE REAL / NO PEOPLE
  SHOWN / EXAGGERATED tags; the script makes "what if" vs real clear, real events keep their date/place card. Playbook updated ("OWNER DIRECTION 2026-12-22 night").

## Account analysis 2026-12-23 09:45 (before ep14) — table in schedule.md
1. **The comment tests finally worked.** ep13 (unrevealed numeric guess, answer only in the description) has **2 YouTube comments** in ~12.5 h — the first
   comments on any of our 13 videos — and the most likes yet (55, 4.3 %). Instagram ep11 (guess posed early, answered at the end) got **3 IG comments**.
   Reading: give people a number to say and keep the answer out of the video. → APPLIED: ep14 asks "How many steel ropes hold the lift you use every day?
   Comment a number!" with the answer (4–8) only in the YouTube description.
2. **Instagram evening posts are slow burners, not dead.** After a day-plus ep09 (Mon 17:00) reached 1,214 IG views and ep10 (Mon 21:00) 1,046 — as many as
   the lunch posts (1.1–1.3k). Earlier "IG evening is weak" readings were taken too early (most evening reels were measured at <12 h). → Timing: no reason to
   move 17:00 or 21:00; judge IG at ≥36 h from now on.
3. **Retention drops when the middle has no person or stakes.** YouTube Analytics now has ep07 (coned wheels, a long grid-floor lab section): 43.8 % average
   viewed vs 69.5 % for ep05 and 60.2 % for ep04; ep12 (37 s studio middle, nobody in it) is the slowest of the last four on YouTube (1,144 at ~16.5 h, 2.3 %
   likes vs 2.6–4.3 %). → APPLIED: ep14 has no studio at all; she stays in her lift through the explanation (the governor trips HER car, the jaws clamp beside
   her), and the history beat is a real scene with people (the 1854 crowd), not a diagram.

## ep14 Why don't lifts fall? (2026-12-23, for Wed 12:30)
Promised by ep13's teaser. Hook score before writing: 8/10 — "every rope snaps" is a universal fear, the lift is somewhere everyone stands every day, and
the payoff (sparks, then it just stops) is a real "wait, why?" moment. Most dramatic angle found: a cutaway tower (front of the building sliced off) so the
whole fall, the snapping ropes AND the safety jaws are visible in one vertical frame, with her inside.
Accuracy choice: the what-if drop is deliberately short (free fall ~0.75 s, jaws bite, stopped by ~1.5 s, about a floor and a half) because a real overspeed
trip happens quickly; a long plunge would have misrepresented how the safety works. Same for the governor beat: the car speeds up from 2.5 to ~3.1 m/s
(~120 %), then the governor trips (first draft showed 9.6 m/s — fixed before upload). Script marks the what-if ("Imagine every rope snaps"); real events keep
their date card (NEW YORK · 1854; CHICAGO · 16 NOV 2018). No disclaimer tags (owner 2026-12-22). Chicago is a generic tower with the car doors closed: no
people shown. Otis is a generic top-hatted figure; the 1854 crowd is generic.
Structure deliberately unlike ep11–ep13 (outdoor railway, airliner cabin + studio, desert canyon + plan view): an indoor dusk CUTAWAY TOWER (shaft, office
floors either side, floor plates streaming past), a slow-motion REPLAY of the hook from the safety gear (new device), a SEPIA 1854 exhibition hall with a
crowd, a macro of the wagon spring, the machine-room governor, a night x-ray for the real event, the pit, and a pull-back to a dusk skyline.
Person: personSpec(1401) — woman, black hair in a bun, dark skin 0x7a4e32, glasses, rust coat over cream, navy trousers, 1.68 m, coffee cup. Unlike ep11
(woman, ponytail, mustard coat, light skin), ep12 (older man, grey hair, seated), ep13 (young man, curly hair, cobalt jacket).
Lessons applied (from this morning's analysis): (1) comment ask = unrevealed number ("How many steel ropes hold the lift you use every day? Comment a
number!"; answer 4–8 only in the description); (3) no studio — she is on screen in the hook, the replay, the governor beat, the ropes shot, the pit and the
callback; her coffee floats beside her in the free fall and smashes on the floor when the jaws bite (a small "affected, never hurt" beat).
Quality gate (3 still rounds before the full render, a 10 fps check of the hook and a 6 fps check of the replay from the rendered scenes, then the final file
at 0.5 s to 5 s + every 3 s, plus a 1.5 fps sheet of 14–40 s, all viewed):
- Fixed before the full render: s1 replay shots pointed at bare walls (camera behind the side wall) → cameras moved in front of the wall plane, framing her
  plus the safety gear; the T-pose "arms" reaction → hands on head; hook rope break hidden behind the title → break point just above the crosshead, camera
  further back, a flash at the break on frame 0, SNAP! moved to the side; 1854 rope only 1 m long → platform lowered; pit buffers hidden by the ground plane
  (it ran across the pit) → ground built with a hole for the tower; machine-room and pit lights added.
- Fixed after the first full render: one-handed reaction read as a wave → she lets go of the coffee (free arm), cup floats then drops; head cut off in the
  replay jaw shot → reframed; NEW YORK · 1854 card overlapped the ELISHA OTIS tag → card leaves first; governor speed overstated (9.6 m/s) → ~3.1 m/s;
  GOVERNOR and 2ND ROPE labels collided → GOVERNOR leaves first.
- Thumbnail frame 0: "Why don't lifts FALL?" over the lit car at floor 40 with her inside, ropes parting above the car with a flash and "SNAP!". Readable;
  the break itself is small (ropes are thin) — the honest weak spot of the frame.
- Drama by 1.5 s: yes — ropes parting at frame 0, car drops from 0.1 s, sparks + SCREECH at 0.75 s, STOPPED. at 1.6 s, hands on head.
- Motion check: car falls straight between the rails, upper rope ends recoil upward, lower ends whip and settle on the roof, sparks only while braking, cup
  falls only when the car decelerates; nothing passes through anything; birds and cars only in wide shots. Dead stretches: none over ~2 s.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "1854" (ASME, Guinness, Wikipedia; PBS
  says 1853), "has the rope cut" (an assistant with an axe), "a few inches", "several steel ropes, far more than it needs" (no fixed count on screen), "all six
  people got out safely". Accuracy 10.
- Monetisation checklist: 77.5 s ✓ (62–85); clearly distinct from ep11–ep13 ✓; original researched script with sources on screen and in the description ✓; no
  logos/brands (generic lift, generic tower), synthesised music + SFX ✓; flags YT false / TikTok true / IG unset ✓.
- Audio: music mood tension; new synthesised SFX `snap` (steel rope parting) and `crowd` (1850s crowd gasp + cheer). Level proxy: speech −19.5 dB RMS, gaps
  −25.9 dB (6.4 dB under, inside the 5–8 dB target). Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: a lift with someone in it, the ropes going, sparks — and it stops. It's a question people already ask. Honest weak spots: the
snapping ropes are thin on a phone; the governor shot is abstract (a wheel and two red weights) and leans on its labels; the shaft palette is brown-grey;
the person is mid-size in the hook (the whole car has to fit).
Defaults changed: none permanently. Tested: (a) a slow-motion REPLAY of the hook as the "so what grabbed it?" beat (if retention at 5–12 s holds better than
ep12/ep13, make it a rotating device); (b) the unrevealed-number comment ask again, to see whether ep13's 2 comments repeat.
Engine improvements: mix_lowpoly.py gains `snap` and `crowd`; world.js now exports the `Sparks` kit (was copied per episode, ep07 → ep14). ep14 scene.js kits:
cutaway tower (shaft, guide rails, landing doors, numbered floor plates, office floors with lit walls, desks), lift car with sling, safety gear and clamping jaws,
hoist ropes that snap (recoiling upper ends, whipping lower ends), machine room with traction sheave and a governor whose flyweights move out + a rope grip,
governor rope with moving markers, pit buffers, fall/brake profile `drop(tau)`, `cupAt()` (a held object floating in free fall then dropping when the car
brakes), sepia 1854 exhibition hall (iron dome ribs, bunting, crowd with cheering arms), ratchet tower with teeth, wagon spring whose bow sets its span.

## Account analysis 2026-12-23 12:45 (before ep15) — table in schedule.md
Data limits this run: Windsor lost access to the Built Like That YouTube account (only Bramble's is configured), so no retention or subscriber read; Buffer's metrics
were last refreshed last night. Lessons from what there is:
1. **YouTube has a hard first-wave plateau (~1.13–1.31k) for every post since Sunday, whatever the slot, topic or hook.** The only thing that moved between posts was
   engagement: ep13's unrevealed number got the first comments and the best like rate (4.3–4.6 %). → APPLIED: ep15 keeps the unrevealed-number ask but makes it
   something you can only answer by WATCHING AGAIN ("Count the fins", fins visible, number never spoken, answer in the description). Expect: more comments and a
   longer average view than ep14 if rewatches count.
2. **Instagram breakouts (≥1k) are the episodes where the failure hits an everyday thing next to a person straight away** (ep08 aquaplaning 29 s avg watch, ep09
   blackout 24 s, ep10 slab snap 31.5 s), not the ones that open on something remote (ep07 13 s, ep12 cabin 15.5 s). → APPLIED: ep15's hook is a chimney coming down
   right behind someone flying a kite in a park, collapse under way by 1.5 s, and a real dated event lands at ~30 s as the re-hook.
3. **Explanations without the person still creep in.** ep15's two diagram beats (overhead swirls, fin slices) have no person in shot — ~13 s in total, shorter than
   ep12's 37 s studio and ep13's 45 s. The rest (rewind, rhythm, 1957, callback) keeps him on screen. Check ep15's retention against ep14 when Windsor is back.

## ep15 Why do tall chimneys wear spirals? (2026-12-23, for Wed 17:00)
Promised by ep14's teaser. Hook score before writing: 7.5/10 — "spirals on chimneys" is a thing people notice but rarely question, so the hook has to carry it:
a tall chimney swinging and coming down behind a man flying a kite is about as strong as the topic gets. The "wait, what?" turn is real physics: the wind blows
one way but the chimney swings ACROSS it (the kite shows the wind direction).
Real event: Cedar Point, Ohio, 14 Jan 2002 (VertiGo; the park was closed for winter; one 265 ft / 81 m tower snapped in steady wind, vortex shedding). Shown as
generic towers in the snow, no people, no ride name on screen ("OHIO, USA · JANUARY 2002 / A theme park shut for winter"). Sway figures left out (sources disagree).
Structure deliberately unlike ep12–ep14 (cabin + studio; desert canyon + plan view; dusk cutaway tower + sepia 1854): a bright spring park and brick works with a
kite; new devices: a top-down "LOOKING DOWN" view over the chimney mouth with 3D-anchored swirl lines (Karman street, LEFT / RIGHT / LEFT), a sway meter + trail
of the top for resonance, a snowy winter reconstruction, fins that spiral up the stack, height slices with out-of-step swirls, a side-by-side twin, and an orbit
end card that doubles as the comment question.
Person: personSpec(1501) — man, short black hair, light-tan skin, red hoodie, jeans, white trainers, 1.78 m, kite. Unlike ep12 (older man, grey hair, teal),
ep13 (young man, curly hair, cobalt), ep14 (woman, bun, glasses, rust coat).
Quality gate (2 still rounds before the full render using a new projection helper to frame shots by numbers, then the whole final at 0.5 s (dense), the
standard 0.5 s / 3 s sheets, and spot frames of the 2002 collapse — all viewed):
- Fixed before the full render: person off-frame left in the hook / rhythm / callback shots (screen right = −x when looking down +z) → cameras re-placed with a
  projection check; chimney too small and its fall ran off-screen and onto the sheds → wider lens, fall direction angled away from camera (new `psi`), buckle
  point lowered so the top lies flat in the yard; white end caps on the stack segments (top looked solid from above) → open-ended segments + dark mouth;
  kite missing from the wind shot → camera moved behind the kite; logo slam over the chimney → moved to the free side.
- Fixed after the full render: "LOOKING DOWN" and "WIND ↓" tags overlapped for 0.3 s; the snapped 2002 tower ended propped on its stump half out of frame →
  the broken end now falls too (new `dropTo`) and the camera follows it down (s2 + s4 re-rendered).
- Thumbnail frame 0: "Why do tall chimneys wear SPIRALS?" over a plain chimney mid-swing with "CLANG!", the man on the right with hands on his head. Reads, but
  a still can't show the swing: the frame-0 drama is only the sound word + his pose. Honest weak spot.
- Drama by 1.5 s: yes — swinging + CLANG from frame 0, BANG + buckle at 0.5 s, clearly toppling by 1.5 s, CRASH + dust at ~2.3 s.
- Motion check: the top section pivots on the break edge and lands in the empty yard, the stump springs back, dust where it lands; the 2002 tower's broken end
  kicks back and falls with the section (no clipping through the stump); kite + tail stream downwind; nothing passes through anything. Dead stretches: none > ~2 s.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530. The NEXT title overlaps the chimney top in the last 3 s (outlined, readable).
- Facts: every on-screen/spoken fact checked against sources.md (≥2 sources each, fetched this run). Kept conservative: "a tall steel ride tower" (no name),
  "81 m", "steady wind", "shut for winter", "Christopher Scruton" named with the patent/Wikipedia crediting him and Walshe (both named in the description). Accuracy 10.
- Monetisation checklist: 76.8 s ✓ (62–85); clearly distinct from ep12–ep14 ✓; original researched script, sources on screen + description ✓; generic chimney/works/
  towers, no logos, synthesised music + SFX ✓; flags YT false / IG unset ✓; TikTok: no channel to post to.
- Audio: music mood tension; new synthesised SFX `aeolian` (pulsing vortex hum). Mix normalised −14 LUFS by assemble.py. Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably yes: a factory chimney coming down behind a guy with a kite is a clear "whoa", and the top-down swirl shot is the most
explanatory visual we've made. Honest weak spots: his hands-on-head pose is held for the whole hook (no change of reaction); in the wide shots he is small;
the 2002 towers are plain poles; the kite line cuts across the frame in the rhythm shot; the two diagram beats have no person in shot.
Defaults changed: none permanently. Tested: (a) "count it on screen" comment ask (rewatch bait, answer only in the description); (b) top-down view as the core
explainer device (if ep15's 3–15 s retention beats ep14, make plan/top-down views a rotating device).
Engine improvements: person.js `react.prev` (chain reactions smoothly: the new pose starts from the previous one, e.g. kite-line hold → thumbs up, instead of
snapping back to idle); mix_lowpoly.py gains `aeolian`. ep15 scene.js kits: `Chimney` (tapered segmented stack: first-mode bending sway, buckle + rigid topple
about the break edge in any direction `psi`, broken end that falls with it `dropTo`, three-start helical strakes that grow `grow`), diamond kite with bow tail and
sagging line (`kiteAt`, release + drift), 3D-anchored `swirl()` / `poly()` / `arrow3()` overlay helpers, `windStreaks()` (streaks deflected round a cylinder),
`meter()`, snowy winter park with frozen lake, bare trees and deterministic snowfall.

## Instagram via Windsor, 2026-12-23 ~13:30 (owner connected builtlikethat_ig; table in schedule.md)
New metric: **skip rate** (share of viewers who swipe away in the first seconds) = the direct score of the hook.
1. The hook matters most on Instagram, but it isn't the whole story. The worst skip rates (ep01 77 %, ep06 48 %, ep12 43 %) all went nowhere (118–160 views), and the
   best (ep05 cooling towers 21 %) broke out. But Tuesday's ep11 and ep13 skipped at a healthy 28 % and still sit at 200–300 views after 16–25 h, while Monday's
   three (28–32 %) all passed 1k. So a skip rate under ~32 % gets a reel into the next pool, and what happens there decides the rest. ep12 (window holes, 43 %)
   confirms the earlier lesson: a remote setting (airliner cabin) opened weakly.
2. Avg watch time tracks breakouts: 1k+ reels hold 21–34 s; the stalled ones 13–16 s (ep04, ep07, ep11, ep12, ep14 so far). Something that holds people past
   ~20 s is what gets pushed. ep10 (33.9 s) and ep03 (30.5 s) had the longest-running physical event before the explanation.
3. Followers are tiny (3) even with ~7.6k views: the account gets reach but no follow-through. The end card shows NEXT, but there's no reason to follow.
   → Next episode to TEST: a spoken "Follow for part two" style hook on the NEXT teaser is cheap; but the channel is about stand-alone answers, so first try
   pinning the series identity (same opening sting + "Built Like That #16") and compare follows per 1k views.
Gate target from now: aim for an IG skip rate ≤ 30 % and avg watch ≥ 20 s; read both at ≥ 36 h. Check ep15 (17:00) on the 24 Dec runs.

## Account analysis 2026-12-23 15:45 (before ep16) — table in schedule.md
Data limits: YouTube unchanged since last night (Buffer not refreshed, Windsor still lacks 203257); Instagram live via Windsor.
1. **Length tracks the Instagram breakouts.** Monday's three 1k+ reels ran 69.7–75.3 s; every reel since (76.7–80 s) stalled at 150–300 views with 15–22 s average
   watch, even with healthy skip rates (ep11 and ep13 at 28 %). Not proof (other things changed too), but the cheapest lever I control. → APPLIED: ep16 is 65.7 s,
   the shortest since ep02 (cut the post-question hook hold from 1.9 s to 0.45 s and wrote to ~165 words). Expect: higher avg watch % and a better IG push.
2. **The breakouts keep one physical disaster running through the first ~15 s** (car aquaplaning, line snapping into a blackout, slab snapping into the stream).
   → APPLIED: ep16's oil disaster runs continuously for 13 s across three shots (wide hook, close rip with the oil gushing out, black wash on the beach next morning)
   before any explanation.
3. **Reach without follows** (IG 3 followers on ~7.6k views; YT ~16 subs on ~11.7k). → TEST from ep16: the brand pill reads "BUILT LIKE THAT · #16" for the whole video
   (series identity). Compare followers/subs gained per 1k views for ep16+ vs ep08–ep15.

## ep16 Why do oil tankers have two hulls? (2026-12-23, for Wed 21:00)
Promised by ep15's teaser. Hook score before writing: 7.5/10 — a tanker ripping open with oil pouring out is a universally understood disaster, and "two hulls"
is a question people half-know. Most dramatic angle: the tear happens next to someone on a beach and the oil is at her boots by morning (what-if; she is never
in the real event). The real event (Exxon Valdez, night, generic ship, no wildlife or people shown) carries the "it's real" re-hook at ~31 s.
Structure deliberately unlike ep13–ep15 (canyon + plan view; dusk cutaway tower; spring park + top-down swirls): a cold sound at dawn, an X-RAY CUTAWAY with a
transparent sea seen past her on a pier (new device: oil level visibly drops, the gap floods blue), a night aerial for the real event, a sunny callback.
Person: personSpec(1601) — older woman, long grey hair, medium skin, teal raincoat, orange scarf, green wellies. Unlike ep13 (young man, cobalt), ep14 (woman, bun,
glasses, rust coat), ep15 (man, red hoodie).
Quality gate (4 still rounds framed with proj.mjs + a new tanker-framing helper, one full render, a 0.5 s dense check of the whole file, 2 fix rounds, then the
final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: person off-frame in the hook (screen right = −x again), tanker a speck at 330 m → reef moved to 210 m with the gash near the stern
  so the white block shares the frame; waves washing over her feet (beach too low for the sea amplitude) → steeper beach, calmer sea; underwater shot unreadable
  (dark, hull bottom unlit) → replaced by an above-water close-up of the rip; pier deck hid the cutaway's underwater half → camera moved off the deck; side-by-side
  cutaways would have been tiny in a vertical frame → sequential single/double from the same framing; slick triangles "hidden" at −40 m showed through the x-ray
  sea → degenerate triangles instead.
- Fixed after the full render: hole rim was orange and read as fire → bare-steel grey; end card was a 10 s static shot → push-in on a glowing, pulsing gap; the
  11 MILLION counter disagreed with the caption while counting → shows 11 MILLION with a pop; hook held 1.9 s of a slow wide shot → cut at 2.6 s to the close rip.
  Also "Just after midnight" had one source → card now "Prince William Sound, at night" (History.com 00:04 + EVOSTC 12:04 a.m.).
- Thumbnail frame 0: "Why do oil tankers have TWO HULLS?" over the tanker on the reef with white spray and "CRUNCH!", her on the left with hands on head. Reads;
  the oil itself is small in the wide shot — the honest weak spot.
- Drama by 1.5 s: yes — grinding + spray + CRUNCH at 0, oil globs from 0.25 s, OIL! at 0.75 s; big close rip at 2.6–5 s.
- Motion check: tanker slides along its heading and stops on the reef (drives the way it faces); oil jets out of the side and lands on the water; rock rises under the
  cutaway keel, single hull leaks from the bottom and the oil rises to the surface, double hull floods only the gap; new tanker sails bow-first. Nothing passes
  through anything that shouldn't. Dead stretches: s3 (gap explanation, ~7 s, same framing but with the hull drop, rip and flood) is the slowest beat.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530; the brand pill is a little longer with "· #16" (left edge unchanged).
- Facts: all spoken/on-screen facts in sources.md with ≥2 sources each (NOAA, History.com, Alaska DEC, EVOSTC, IMO, Transport Canada). Left out (one source only):
  1,300 miles of coastline; how much a double hull would have saved. Gap width is never stated on screen (it's the comment answer). Accuracy 10.
- Monetisation checklist: 65.7 s ✓ (62–85); clearly distinct from ep13–ep15 ✓; original researched script with sources on screen and in the description ✓; generic
  ships, no logos or hull names, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel to post to.
- Audio: music mood tension; new synthesised SFX `gush` (oil glugging out); loudness normalised to −14 LUFS by assemble.py. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: a tanker tearing open with oil pouring out is instantly readable, and the x-ray cutaway answers the question cleanly. Honest weak
spots: in the wide hook the oil is small and her pose is one held reaction; the cutaway interior below the waterline is dark (oil behind a tinted sea); the
next-morning beach shot is the least polished (black wash reads as a dark wedge).
Defaults changed: (a) LENGTH target now ~64–70 s (was 75–80 in practice) — check IG avg watch / skip and YT views against ep11–ep15; (b) series number on the brand
pill (test). Kept: unrevealed-number comment ask.
Engine improvements: lib.js `brand()` shows `CONFIG.epno` ("BUILT LIKE THAT · #16"); world.js `Sea.far` kept so x-ray scenes can hide the far plane; mix_lowpoly.py
gains `gush`. ep16 scene.js kits: `Tanker` (crude tanker with deck pipes, accommodation block, night lights, `hole(u)` torn side plating), `Cutaway` (sliced hull,
single/double, droppable inner hull, oil level, flooding gap, rising reef rock), `Slick` (faceted oil sheet with a ragged front, degenerate when off), `Blobs`
(instanced glob emitter on paths: oil, foam, fish), `hookShip()` (slide-and-stop on a reef keyed to a hull point), dawn sound set (shingle beach, headlands, beacon, pier).

## Account analysis 2026-12-24 09:45 (before ep17) — table in schedule.md
Data: YouTube via Buffer (metrics refreshed 24 Dec 02:29; Windsor still has no 203257); Instagram live via Windsor (builtlikethat_ig).
1. **Cutting length did not rescue Instagram.** ep16 (65.7 s, shortest since ep02) sits at 141 views / 15.1 s avg watch / 32.6 % skip at ~12.5 h — the same stall
   (140–300 views) as every reel since Tuesday at 77–80 s, in all three slots. Avg watch as a share of length rose a little (23 % vs ~20 %), views didn't. So the
   Tue–Thu stall is not length and not the slot. Remaining suspects: content (Monday's three were everyday-object failures) or account-level distribution after
   a burst of 3/day from a 3-follower account. I can't separate those yet; flagging it to the owner honestly. Keeping ~64 s (no harm seen) but no longer
   treating length as the lever.
2. **YouTube: the most violent on-screen failure wins.** At the same age (~13–19 h) ep13 (dam bursting behind a selfie) had 1,283 views and 56 likes; ep14
   (lift drop, 1,033 / 31) and ep15 (chimney, 1,092 / 27) are 15–20 % lower. The big, whole-structure collapse in frame beat the contained failures.
   → APPLIED: ep17's hook is a whole tower crane going over, in one continuous shot with the person in frame, from frame 0 (already leaning) to the crash at ~8 s,
   then the camera follows it down to the wreck.
3. **Comment asks: the unrevealed number worked once (ep13: 2) then 0 on ep14–ep16.** Not a reliable lever. Kept for ep17 (cheap; blocks glow on screen while asked),
   but next episode should test something new (e.g. a pinned-style "A or B?" that splits people), and judge on YouTube where comments exist at all.
New device tested on ep17 (from my own review, not the data): a LIVE GAUGE that climbs on screen while the trolley runs out (number/level changing in real time
as a retention hook in the explanation), and a "wait, what?" twist at ~45 s (cranes are left free to spin in the wind at night).

## ep17 Why do cranes carry giant concrete blocks? (2026-12-24, for Thu 12:30)
Promised by ep16's teaser. Hook score before writing: 7/10 — "the blocks on a crane" is something everyone has seen and few can explain, and a whole tower crane
going over behind someone is about as big a failure as a street scene allows. Most dramatic angle: one continuous shot, crane already leaning at frame 0 with an
EMPTY short arm (the thumbnail answers "what's missing?"). No real accident used (none needed, and real crane collapses involve deaths); the hook is a clear "imagine".
"Wait, what?" turn at ~38 s is real and sourced twice (HSE): a crane left for the night has its slew brake released so the top weathervanes; locked, a storm can bring it down.
Structure deliberately unlike ep14–ep16 (cutaway lift tower; park + top-down swirls; dawn beach + x-ray hull): a sunny city street from a low pavement camera, a side-on
see-saw diagram drawn over the real crane, a LIVE GAUGE (new device) that climbs as the trolley runs out, a dusk/storm weathervane sequence, a fast replay callback.
Person: personSpec(1701) — young woman, black ponytail, dark-brown skin, mustard jacket, black jeans, white trainers, coffee. Unlike ep14 (bun, glasses, rust coat),
ep15 (man, red hoodie), ep16 (older woman, grey hair, teal raincoat).
Quality gate (2 still rounds framed with proj.mjs, a full render, the whole file at 0.5 s (dense) + 0.5 s/3 s sheets, 1 fix round (6 scenes re-rendered) + an end-card
fix, final file re-checked at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: a row of buildings sat between the side camera and the crane; the person filled half the frame and hid the crane base → moved back;
  crane lean at frame 0 too small to read (4°) → 7.5° with a faster early lean and a bouncing jib; snowy mountains read as a white cone behind the crane → removed.
- Fixed after the full render: the jib's crash happened off-frame right → the camera now pans with the fall to the wreck; LOAD/BLOCKS labels collided with captions →
  arrows and labels above the objects; NIGHT and BRAKE OFF, BRAKE OFF and FREE TO SPIN overlapped → staggered; the gauge flickered yellow/red at STOP → pinned at the
  limit; NEXT text sat on the glowing (orange) blocks → moved to the top after the comment ask fades.
- Thumbnail frame 0: "Why do cranes carry CONCRETE BLOCKS?" over a leaning yellow crane, NO BLOCKS tag on the empty short arm, CREAK!, her with coffee on the left. Reads.
- Drama by 1.5 s: yes but measured — CREAK at 0, CRACK + base tearing up at 0.35 s, jib bouncing, load swinging, lean 7.5° → ~11°. The big moment (jib hits the ground) is
  at ~8 s, with THUD of the load at ~4.5 s. Honest weak spot: the first 3 s are a slow, creaking lean, not a crash.
- Motion check: the crane tips about the front edge of its pad (pad lifts out of the ground), the load lands and stays, the jib folds on its pin so its tip never goes through
  the ground, the mast comes down after it; coffee falls to the pavement and stays; the trolley only moves along the jib; the weathervaning top turns about the mast.
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530. Person's torso is behind the captions in the street shots (face clear).
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (HowStuffWorks, ScienceABC, Heavy Equipment College, Maxim Crane, HSE alert, HSE RR1172). Kept
  conservative: "one typical crane: about 10 tonnes, 30 metres out" (the 300 t-m example in two sources); left out 18 t max / 182 t pad (one source each). Accuracy 10.
- Monetisation checklist: 63.6 s ✓ (62–85); clearly distinct from ep14–ep16 ✓; original researched script, sources on screen + description ✓; generic crane, no logos or
  brand colours of real manufacturers, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel to post to.
- Audio: music mood tension; existing SFX only (creak, crack, gravel, thud, crash, clank, roll, wind, slam). Integrated loudness −15.4 LUFS measured. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: a whole tower crane leaning over a street is unusual and the empty arm + title makes the question obvious. Not as instant as a crash on
frame 0 — the topple takes 8 s, which I chose to keep one continuous disaster on screen (lesson 2), but it trades away a hard first-second impact.
Defaults changed: none permanently. Tested: live on-screen gauge as the explanation device; a "wait, what?" twist late (~38 s) as a second re-hook.
Engine improvements: lib.js `L.gauge(v, a, label, red, y)` (live horizontal meter with red limit line, from ep17). ep17 scene.js kits: `Crane` (lattice tower crane: pad,
mast, slewing head, cab with warning lamp, apex + live tie rods, triangular jib with trolley, counter-jib with winch and droppable concrete blocks, aviation lights; pose:
yaw, theta = tip about the pad edge, slew, droop, fold = jib hinge, d, blocks fractional = dropping in, sway), `Load` (beam bundle on a hook block with slings + cable,
layers), `hookPose()` (inverted-pendulum style topple with jib fold so the tip stays on the ground, deterministic landing scan for the load), city street + building
site set (pavement, Heras fence, concrete frame going up, portacabins, instanced city with a window texture), windArrows(), pivotTri()/beam() see-saw overlay.

## Account analysis 2026-12-24 12:45 (before ep18) — table in schedule.md
Data: almost nothing new since 09:45 (YouTube via Buffer still at the 02:29 refresh; Instagram +0–20 views per reel; ep17 only 13 min old).
1. **The Instagram stall is now 10 reels long (Tue–Thu, every slot, 63–80 s), so it isn't length or slot.** The three 1k+ breakouts in the 3/day era (Mon:
   tyres, power lines, concrete) were all things the viewer meets every day; the stalled ones are things they watch from a distance (dams, chimneys, tankers,
   lifts, plane windows, cranes). → APPLIED: ep18 is about the viewer's OWN car — the most personal object we've done — and the hook shows the misconception
   most people hold ("old cars were built like tanks") failing.
2. **Comments stay at ~0 whatever the ask** (yes/no, pick-one, local experience, action, unrevealed number; only ep13 got 2 and ep11 got 3 on IG).
   → APPLIED (test): the cheapest reply possible about the viewer's own thing: "Old car or new? What year is yours? Comment the year!" Compare comments per 1k views.
3. **Hard impact in the first second beats a slow failure** (ep17's own note: the 8 s topple had no early hit). → APPLIED: the car hits the wall at 0.03 s, with
   BANG on frame 0, and the dummy whips forward by 0.3 s.

## ep18 Why are cars built to crumple? (2026-12-24, for Thu 17:00)
Promised by ep17's teaser. Hook score before writing: 7.5/10 — a car slamming a crash barrier is instantly readable, and the twist ("not a dent… but the dummy takes
the whole hit") flips a belief most viewers hold. Most dramatic real angle: the September 2009 IIHS test where a 1959 car's cabin caved in against a 2009 car
(shown as generic 1950s/2000s cars, no makes; archive grain + date card; dummies only, no people).
Structure deliberately unlike ep15–ep17 (snowy park + top-down swirls; dawn beach + x-ray hull; sunny street + see-saw + gauge): an INDOOR crash-test hall (new set),
slow-motion replays and a window close-up on the dummy, a LIVE FORCE GRAPH drawn in sync with the replays (new device: spike vs hump, same area), an x-ray
safety-cell cage, a head-on archive sequence from a high angle, then the callback with the engineer.
Person: personSpec(1801) — middle-aged man, bald, glasses, pale skin, hi-vis yellow jacket over navy, navy trousers, 1.84 m (a test engineer). Unlike ep14–ep17.
Quality gate (3 still rounds framed with proj.mjs, a full render, the whole file at 0.5 s (dense), 2 fix rounds, final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: the engineer stood with his back to camera in the middle of the hook → moved behind the lane facing the camera; flood-lamp heads were
  big white rectangles in the foreground → dark housings with a small lit face, -z stands moved out of shot; dust puffs read as grey boulders → removed; the dummy and
  crumple close-ups were too tight → pulled back; the red car's approach was out of frame → new chase camera behind it.
- Fixed after the full render: s1 opened on an empty barrier for ~1.3 s → the camera now tracks the tank car in; the graph sat empty for ~5 s → the tank now drives
  in on screen while the axes appear, and SAME SHOVE = SAME AREA only shows once both curves exist; the archive sequence showed an empty floor for ~5 s → high
  diagonal camera that sees both cars approaching from the first frame; a cone in the foreground → removed; the hook's impact point was hidden behind the barrier's
  plain concrete side → chevrons on the barrier sides (thumbnail now: chevron wall + nose + dummy + shocked engineer + BANG).
- Motion check: cars drive the way they face, wheels turn with distance, the tank stops dead and rebounds without passing into the barrier, the crumple front folds
  back to the wall (never through it), front wheels shift back with the crush, the 2009/1959 noses meet at one point and both crumple; dummies stay in their seats.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (HowStuffWorks, Wikipedia, IIHS Classroom, Open Culture, GM Authority). Kept conservative: no
  makes named; "head-on at 40 mph"; the force graph is schematic (4x width, 1/4 height, equal area) and the tank/red cars are a clear "imagine". Accuracy 10.
- Monetisation checklist: 66.7 s ✓ (62–85); clearly distinct from ep15–ep17 ✓; original researched script, sources on screen + description ✓; generic cars, no
  badges or logos, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel to post to.
- Audio: music mood tension; new SFX `crunch` (body crumpling: low hit + run of metal crinkles + ring + tinkles) and `beep` (test-hall warning pips); −15.3 LUFS. Unheard by me.
Scores: hook 7, clarity 9, visuals 7, pacing 6, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes, probably: BANG + a car against a chevron wall + a crash dummy is instantly "crash test", and the graph/x-ray make the answer obvious.
Honest weak spots: the hook's tank car is dark grey in a dark hall and doesn't break (the drama is the stop and the dummy, not wreckage); the engineer is small
in the hook; the hall ceiling lights clutter the title area; the archive cars are simple; ~3 s lull at 19.5–22.5 s (empty graph axes while the
tank car is still driving in, after 2 fix rounds — next time start the replay car inside the frame when a graph opens).
Defaults changed: none permanently. Tested: a personal one-number comment ask ("what year is yours?"); the live force graph as the explainer device.
Engine improvements: mix_lowpoly.py gains `crunch` and `beep`. ep18 scene.js kits: `Car` (deformable low-poly car from a side profile: per-face paint/roof/glass/lights,
open near-side windows, crush(c, cc) = accordion crumple zone + cabin collapse, modern and 1950s-style profiles with fins and chrome bumpers, x-ray cage + zone overlay),
`Dummy` (seated, belted crash dummy with target decals, pose(lean, whip)), crash-test hall set (chevron barrier, flood stands, high-speed cameras, beacon, lanes),
`forceGraph()` (live force-time curves with equal-area shading, 4x LONGER / ¼ THE FORCE annotations), archive `grain()` overlay.

## Account analysis 2026-12-24 15:45 (before ep19) — table in schedule.md
Data: YouTube via Buffer still frozen at the 02:29 refresh (Windsor has no 203257); Instagram live via Windsor.
1. **ep17's slow topple has the weakest Instagram watch of the week**: 13.0 s average watch (lowest of all 10 reels in the table) and 34.7 % skip at ~3 h. The
   8-second lean confirms the ep17 note: a failure that takes seconds to arrive loses people. → APPLIED: ep19's frame 0 is already mid-whip (wing bent up,
   BUMP! on frame 0) and the person is hit by 1.25 s (cabin jolt, drink jumps).
2. **The Instagram stall is now 11 reels and every slot**; the only clear content split is still "things the viewer meets daily" (Mon: tyres, power lines,
   concrete, all 1k+) vs "things watched from a distance". ep18 (own car) is the first test and isn't out yet. → APPLIED: ep19 is told from the viewer's own
   seat ("next time YOUR wing wobbles"), a fear most flyers have actually felt, and it answers a question people already ask ("is the wing supposed to bend?").
3. **Comments ≈ 0 whatever the ask; a split A/B that costs one letter is untested.** → APPLIED (test): "Window seat or aisle? Comment W or A!" with two big
   buttons. Compare comments per 1k views with ep13 (unrevealed number, 2) and ep18 (year of your car).

## ep19 Why do plane wings bend? (2026-12-24, for Thu 21:00)
Promised by ep18's teaser. Hook score before writing: 7/10 — a wing visibly flapping outside your window is something many flyers have seen and feared, and
the question is one people already search for. Most dramatic honest angle: real flex in turbulence in the hook (not a failure), then the "what if" stiff wing
that slams the jolt into the cabin and cracks at the root (stopped at the crack: nobody hurt, no break-up, no crash implied), then the real 2010 test.
I chose NOT to use the famous 1995 777 wing-break clip: the 154 % break figure couldn't be traced to Boeing/FAA (Migflug), so it fails the two-source rule.
Structure deliberately unlike ep16–ep18 (dawn beach + x-ray hull; sunny street + see-saw + gauge; crash hall + force graph): sky above a cloud deck from a
window-seat camera, a head-on flying view, a cabin interior with a seated passenger, a short dark static-test hangar, sunset end card. Callback line to ep18
("like a crumple zone") to tie the series together.
Person: personSpec(1901) — young man, curly black hair, brown skin, purple hoodie, jeans, white trainers, window seat with a cup. Unlike ep14–ep18.
Quality gate (2 still rounds, a full render, the whole file at 0.5 s (dense), 1 fix round re-rendering 5 scenes, final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: the window-seat camera looked down on a flat white wing that merged with the clouds → camera dropped to 1.3 m above the
  wing so it reads as a long plank curving up to the winglet against the sky, clouds pushed 110 m down, wing paint a shade greyer; the "Terrifying?" close-up
  showed the back of his head → camera now pushes in along the line to his face and he looks only half toward the window; the wing-root shot was an
  unreadable grey blur → new camera behind/outboard looking at the root with the fuselage windows behind; head-on view too small → closer, at wing level;
  the hangar's 25 FT bracket was off the left edge → camera shifted.
- Fixed after the full render: the spilled drink rendered as big orange balls (and one near the lens in s2) → droplets halved in size and coffee-brown;
  ACCURACY: the head-on gust bend (peak ~6.9 m on a 14.9 m model semi-span = 46 %) would have looked bigger than the 150 % test bend I quote (25 %) →
  all turbulence bends cut so they peak at ≤ ~20 % of span (below the test bend), hook bounce made faster (1.4 Hz) instead of bigger so it still reads.
- Thumbnail frame 0: "Why do plane wings BEND?" over the classic window-seat view of a wing curved up to its winglet, BUMP!, white whip marks. Reads; honest
  weak spot: it's a bending wing, not a breaking one — the drama is the fear, not wreckage.
- Drama by 1.5 s: BUMP! + whip at 0, second BUMP! at ~1 s, cabin jolt with the drink jumping at 1.25–1.5 s.
- Motion check: the wing bends as one smooth cantilever curve (flat at the root, steepest at the tip), engines and winglets ride the bend; stiff wing stays
  rigid while the whole jet jolts; the crack runs across the root and stops (no break-up); test-rig rods follow the wing up; the jet always flies nose-first.
  Nothing passes through anything. Dead-ish stretch: the hangar scene's last ~4 s (bend complete, only the gauge filling).
- Readability: text inside x 60–1000, y 150–1500; captions y≈1440, sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Boeing release, AIN, Migflug/14 CFR 25.303, Mental Floss, SlashGear, Airways). Left out:
  777 154 % break, 787 "26 ft before failing" (contradicts Boeing), A350 17 ft, in-flight flex distances. Accuracy 10.
- Monetisation checklist: 64.7 s ✓ (62–85); clearly distinct from ep16–ep18 ✓; original researched script, sources on screen + description ✓; generic
  airliner with no livery or logos, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel to post to.
- Audio: music mood `storm` (first non-tension mood since ep15) — new SFX `bump` (turbulence thump + tray rattle + air roar); −15.3 LUFS measured. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably, if I've ever flown: "is the wing meant to do that?" is a real worry, and the answer (springs, then a 25-foot test bend) pays it
off fast. Honest weak spots: the hook is a wobble, not a collapse; the head-on bends are realistic and therefore subtle; the cabin camera crowds him against
the window frame; the hangar is static once the bend is done.
Defaults changed: none permanently. Tested: A/B one-letter comment ask (W or A); music mood storm; series callback line to the previous episode.
Engine improvements: mix_lowpoly.py gains `bump`. ep19 scene.js kits: `Wing` (bendable airliner wing strip with set(D, stiff): cantilever bend, engine +
winglet ride the curve, world(s, f) points for overlays), `Jet` (generic airliner with two bendable wings), `flex()`/`bob()` turbulence (damped wing ring
after each bump + body bob), window-seat `wingView()` + head-on `frontView()` cameras, static-test hangar (gantry, pull rods via L.setRod, striped tip
ruler, 25 FT bracket), `crack2D()` glowing root crack, `whip()` motion marks, `upArrows()` lift/gust arrows, cabin (from ep12) with seatbelt signs and a
wing outside the windows.

## Account analysis 2026-12-25 09:45 (before ep20) — table in schedule.md
Data: YouTube via Buffer (fresh, 06:47 refresh); Instagram live via Windsor.
1. **Instagram skip rate follows how obvious the failure is at frame 0.** The two newest reels have the highest skips of the run (ep18 crumple 47.8 %, ep19 wings
   43.0 %), next to ep12 (42.7 %, a hairline crack). The lowest skips are the hooks where something big visibly breaks on frame 0 (ep10 slab snap 28.2 %, ep11
   mud spray 28.3 %, ep13 dam burst 28.8 %). A stop or a wobble isn't read as "something happened". → APPLIED: frame 0 = a base already snapping out with POP! and
   shock lines, then a chain (POPs at 1.05 s and 2.05 s, then three more in s1) so there's a new hit every ~1 s for the first 10 s.
2. **"Things you own" did not rescue Instagram** (ep18 own car: 127 views, worst skip of the run). The IG stall (≈120–220 per reel) is now 13 reels long in every
   slot, length and topic type, so it looks account-level; I'll stop steering topics by IG and judge content on YouTube + IG skip/avg watch. YouTube's ceiling
   (~1.0–1.3k in the first wave) holds in every slot, including Christmas Eve; the one real dud is ep16 tankers (527 at 34 h), a distant ship hook.
   → APPLIED: the hero object is hand-sized and fills the frame (kitchen counter at bottle height), and the topic passes the owner's surprise test
   ("a sealed fizzy drink pushes as hard as a car tyre"; "the feet are a dome in disguise").
3. **Comments: only number guesses have ever produced YouTube comments** (ep13 2, ep17 1; year-of-your-car and W/A got 0). → APPLIED: a number the viewer gets by
   doing something with an object in their own kitchen ("count its feet, comment the number").

## ep20 Why do fizzy bottles have bumpy bottoms? (2026-12-25, for Fri 12:30)
Promised by ep19's teaser. Topic surprise test (owner 24 Dec): "huh" answers = a sealed bottle holds car-tyre pressure, and the feet are a dome in disguise (most
people guess "to stand up" or "decoration"). Hook score before writing: 7/10 — a row of bottles bursting their bottoms out and toppling like skittles is instantly
readable and odd; not a "whole structure collapses" disaster, but a real failure mode (flat PET bases evert under pressure: DuPont patent US3727783).
Structure deliberately unlike ep17–ep19 (street + see-saw + gauge; crash hall + force graph; sky + cabin + test hangar): NO PERSON (owner's new default), a
sunny kitchen counter filmed at bottle height like a miniature world, a live-morphing bottle base (flat → bulge → round → five feet), round pressure dials,
an "egg can't stand" history beat with a base cup sliding under. Music mood `bright` (first use).
Quality gate (2 still rounds, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering h + s1 and s4, final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: every camera was ~2x too close (bottles filled the frame, bases cut off) → pulled back to ~1 m for whole bottles, 0.45 m for base
  close-ups; bubbles too big → smaller; the egg-bottle fell straight at the lens → it now rocks and falls sideways; the inspection shot swung the bottle out of
  frame (tilt applied before spin) → spin about its own axis first, then tilt (Euler order XYZ); two tags overlapping in s5; FLAT/BUMPY labels sat on the caption.
- Fixed after the full render: a ~3 s lull at 2.1–5 s (two bottles down, then "Imagine they were flat" over a still close-up) → a third POP at 2.05 s in the hook,
  hook tail trimmed 0.6 s, and the close-up bottle now creaks and trembles for 1.5 s before its pop; ACCURACY wording: "an extra part on every bottle" →
  "an extra part to make and glue" (Wikipedia says MOST early two-litres had the cup).
- Thumbnail frame 0: "Why do fizzy bottles have BUMPY BOTTOMS?" over a row of fizzy bottles, the nearest with its base bulging, POP! and shock lines. Reads.
- Drama by 1.5 s: POP at 0 (topples by 1.0 s), second POP at 1.05 s.
- Motion check: bottles always rest ON the counter (lowest point solved every frame from the tilted shape), topple about their base, never through each other or
  the counter; the base morph is continuous; the cup slides in, the bottle lowers into it without clipping. Dead-ish stretch: start of s5 (~1 s standing).
- Readability: text within x 60–1000, y 150–1500; captions y≈1440, sources y≈1530; one tag (SEALED = PUSHING OUT) sits on the bottle label briefly.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (ChemEd X, Physics Factbook, RAC, IPM, DuPont patent US3727783, US patent 5988416, Wikipedia).
  Kept conservative: "as hard as a car tyre, sometimes harder" (2.5–4 bar vs 2–2.8 bar), no burst figures, no brands, the topple chain is a clear "imagine". Accuracy 10.
- Monetisation checklist: 73.9 s ✓ (62–85); clearly distinct from ep17–ep19 ✓ (no person, new set, new devices); original researched script, sources on screen +
  description ✓; generic bottles with an invented bubble label, no logos, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `bright`, new SFX `pop` (plastic base snapping) and `hiss` (carbonation); −15.6 LUFS measured; gaps ~11 dB under speech. Unheard by me.
Scores: hook 7, clarity 9, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: POP + a bottle bursting its bottom out is odd enough to make you look, and everyone has the object in their fridge.
Honest weak spots: it's a small-object hook, not a disaster; the liquid reads cola-brown rather than orange; 73.9 s is above the ~64–70 s default (196 words);
the end card is a static row; the kitchen is plain compared with the outdoor sets.
Defaults changed: NO PERSON by default (owner direction, first episode). Tested: physical-action number ask; music mood bright; small-object macro set.
Engine improvements: mix_lowpoly.py gains `pop` and `hiss`. ep20 scene.js kits: `Bottle` (PET bottle mesh rebuilt each frame from a profile with a morphable base:
bulge/round/petaloid feet; liquid + bubbles inside; label; minY() keeps any tilt resting on the surface), `topple()` pop–wobble–fall timeline, kitchen counter set
(wood top, tiled wall with window, garden, kettle steam, fruit bowl, plant), round pressure `dial()`, `thermo()`, `heatLines()`, `pushArrows()`, `burst()` shock lines.

## Account analysis 2026-12-25 12:45 (before ep21) — table in schedule.md
Data: YouTube via Buffer (no refresh since 06:47, so the same numbers as the 09:41 run); Instagram live via Windsor (moved only a few views since 09:45).
1. **The last two Instagram skip rates are the worst of the run (ep18 47.8 %, ep19 43.1 %) and both hooks were "something bends/dents" rather than "something
   bursts"; the bursts (ep10 slab, ep11 mud spray, ep13 dam) sit at 28 %.** → APPLIED: frame 0 = a blast already bursting out of the tunnel (shock dome, ground
   ring, dust, BOOM!) with an echo boom at 1.5 s, a second BOOM on the first spoken word (3.1 s) and the train bursting out at ~5.7 s.
2. **YouTube's first wave is flat at ~1.0–1.3k whatever the slot or topic; the two duds (ep16 tankers 527 at 34 h, ep19 wings 512 at 10 h) were the two least
   surprising answers.** → APPLIED: owner's surprise test — the answer here ("the long nose is there to stop a BOOM, and it was copied from a bird") is not
   something most viewers would guess; a mystery hook ("before the train") the explanation has to pay off.
3. **Only unrevealed number guesses have produced YouTube comments (ep13 2, ep17 1).** → APPLIED: "How many times denser is water than air? Comment your number!"
   with the answer only in the description.

## ep21 Why do bullet trains have such long noses? (2026-12-25, for Fri 17:00)
Promised by ep20's teaser. Topic surprise test: pass ("it's to stop tunnels going BOOM" + "copied from a kingfisher's beak"). Hook score before writing: 8/10 — a
tunnel firing a boom out BEFORE the train arrives is a genuine "wait, why?" moment, and it's the real reason (tunnel boom). Structure deliberately unlike
ep18–ep20 (crash hall, sky + cabin, kitchen counter macro): three new sets — a Japanese-style valley with a portal, paddy fields and a village; a mountain
sliced open like a cake to show the wave racing through the tunnel; a reed pond with a low-poly kingfisher. No person (owner default). Music mood `wonder`.
Quality gate (1 stills round of 19 key frames + 2 fix rounds of stills, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering 8 of 10 scenes,
final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: the tunnel's black arch plane was single-sided and facing inward (portal looked hollow/grey); the kingfisher was parented to the
  pond group and given world coordinates (rendered 6 km away — invisible); the s2 aerial missed the portal (camera moved to look back up the valley so the boom
  and the 400 m ring are both in frame); cutaway cameras too high (the tunnel was a thin strip under a wall of rock) → lower and closer; the boom's ground ring
  swept under the camera as a white band → fades by 0.9 s; dust puffs trailing the train looked like grey boxes → removed; s6 close camera too close.
- Fixed after the full render (dense sheet): a 4 s near-empty stretch at 22.5–28.5 s (static exit shot, then an empty tunnel mouth while the nose was still
  off-screen) → s3 tail trimmed 0.35 s and the s4 camera now tracks the approaching nose from frame 0; the stone splash never showed (the cut to the beak close-up
  came first) → stone earlier, close-up later; two shots had a house roof filling half the frame (s6 side shot, s8 slogan shot) → cameras moved clear of the
  village; hook had a 1.5 s lull → a valley-echo boom at 1.5 s ("boom…"); part of the nose rendered with a hole from one angle (mixed face winding) → DoubleSide.
- Thumbnail frame 0: "Why do bullet trains have SUCH LONG NOSES?" over a tunnel portal with a blast dome bursting out, shock rings, BOOM!, village roofs in the
  foreground. Reads as "something exploded out of that tunnel".
- Drama by 1.5 s: BOOM at 0, dome + dust by 0.5 s, echo boom at 1.5 s.
- Motion check: the train always runs nose-first along the rails and only appears once it is through the portal's black arch; the wave always runs ahead of the
  nose and stops at the far portal; the kingfisher dives head-first along its path into the water; the stone falls straight into its splash. Nothing clips.
  Honest weak spots: the cutaway is a diagram (strata section) rather than a beautiful shot; s6's first cutaway second is mostly rock before the nose enters.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (JRPass, Trellis/GreenBiz, Gigazine, Wikipedia 500 Series + Tunnel boom, RTRI Quarterly Report;
  density: Wikipedia + theweatherprediction.com). The graph shows the same final pressure for both noses with different steepness, matching "not how much air,
  how suddenly" (RTRI: noses are optimised to cut the maximum pressure gradient). Left out: nose lengths (one source), the owl pantograph (tangent), tunnel hoods
  (cut for length), dB figures. Accuracy 10.
- Monetisation checklist: 73.3 s ✓ (62–85); clearly distinct from ep18–ep20 ✓ (three new sets, new devices: sound ring on a map, cake-slice cutaway, a bird);
  original researched script, sources on screen + description ✓; generic white train with no operator livery or logo, synthesised music + SFX ✓; flags YT
  isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `wonder`, new SFX `boom` (tunnel boom: crack + low thump + rattle + valley echo) and `rush` (train pass-by); −15.3 LUFS measured. Unheard by me.
Scores: hook 8, clarity 8, visuals 8, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes, I think so: a tunnel going BOOM with nothing coming out of it is a proper mystery, and the kingfisher payoff is a real "huh".
Honest weak spots: 73 s is above the ~64–70 s default (199 words); the cutaway scenes are diagrammatic and the strata wall dominates some frames; the end card
returns to the pond, not the train.
Defaults changed: none permanently. Tested: a mystery hook ("before the train") the explanation pays off; music mood `wonder`; a live pressure graph comparing
two curves of the same height (how SUDDEN, not how much).
Engine improvements: mix_lowpoly.py gains `boom` and `rush`. ep21 scene.js kits: `Train` (superellipse-section bullet train with a nose that morphs live from
blunt to beak, vertex-coloured windows/stripe/cockpit, bogies, bellows, pantograph), `Boom` (shock dome + ground ring bursting from any point), `Birds`
(flock that scatters from the trees), `Kingfisher` (10x-scale low-poly bird with dive pose), valley terrain with a portal cutting + village + paddy colours,
cake-slice mountain cutaway with strata texture and a pressure-wave slab (sharp vs soft textures), `graph()` (live pressure-vs-time curves), 2D ground ring
drawn on the terrain (`s2`).

## Account analysis 2026-12-25 15:45 (before ep22) — table in schedule.md
Data: YouTube via Buffer (no refresh since 06:47); Instagram live via Windsor.
1. **ep20 fizzy bottles is an Instagram breakout: 1,387 views / 1,238 reach in ~3 h, skip rate 18 % (best ever; the run was 28–48 %), average watch 30.2 s (best
   since ep10).** It was a lunch post on the third day of 3/day, so the 13-reel stall was not frequency or an account-level penalty. What it did differently: an
   everyday hand-sized object filling the frame, the failure already bursting at frame 0, and a chain of hits about every second for 10 s (POP, POP, POP).
   → APPLIED: frame 0 = a bolt already shearing out of a joint in a big magnifier (SNAP!) with lightning, then pings at 0.55, 1.1 and 1.6 s, then more bolts,
   a CRACK and the lean in s1 — a hit roughly every second for the first 8 s. The magnifier gives the same "small object fills the frame" read inside a big story.
2. **Skip rate tracks how obvious the frame-0 failure is** (confirmed again: 18 % burst chain vs 43–47 % bends/dents). The ep22 topic is a near-miss (nothing really
   broke), so the hook is a clearly framed "picture this" what-if with real-looking bolts breaking, and the script says plainly that it never happened (rewind + NIST twist).
3. **Comments: only unrevealed number guesses work on YouTube** (ep13 2, ep17 1). → APPLIED: "How tall is it, in feet?" with a ? FT bracket; answer only in the description.

## ep22 Why does this skyscraper stand on stilts? (2026-12-25, for Fri 21:00)
Promised by ep21's teaser. Topic surprise test: pass ("a church wouldn't sell its corner, so the tower stands on legs over it" + "it was secretly re-welded at night
before a hurricane"). Hook score before writing: 8/10 — a skyscraper bending in a hurricane with bolts shearing is high drama; it's a what-if, so it's framed as one.
Structure deliberately unlike ep19–ep21 (sky + cabin, kitchen macro, valley + train): a NEW LOOK — night storm city with rain and lightning, a 2D magnifier on a
bolted joint, an x-ray of the braces, a rewind, a schematic hurricane map, a wind-tunnel lab. No person. Music mood `storm`.
Quality gate (1 stills round of 22 key frames + 1 fix round, full render, the whole file at 0.5 s (dense), 2 fix rounds re-rendering s3 and s4, final file at
0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: the hook camera was so close the stilts were hidden behind the caption zone (pulled back so legs + church sit above the captions);
  park trees in front of the hook camera hid the legs (removed along the camera line); map land polygon was self-intersecting (a thin sliver); +160% was red on
  red braces (now yellow, outlined); s7 sparks crashed on negative frame times (index wrap).
- Fixed after the full render: s3's key beat ("four legs in the middle of each side") had the legs down in the caption zone with four overlapping LEG tags → camera
  lowered and closer, church framed between two orange legs, two tags; s4 legs also in the caption zone → lowered; load dots on the far face drew over a building
  in front (2D overlay ignores occlusion) → near face only. ACCURACY: "carry the WHOLE tower / ALL THE LOAD → 4 LEGS" overstated it (the tower also has a central
  core) → re-voiced "carry the weight down to those legs", tag WEIGHT → THE LEGS.
- Thumbnail frame 0: "Why does this skyscraper STAND ON STILTS?" over a night storm, lightning, the tower on its legs with the church underneath, a magnifier with a
  bolt shearing out and SNAP!. Reads; the bend itself is subtle in frame 0 (the magnifier carries the drama).
- Drama by 1.5 s: SNAP at 0 with lightning, PING at 1.1 s, a fourth bolt at 1.6 s.
- Motion check: the tower bends as one cantilever (legs fixed, crown and braces ride the same curve via the shader); bolts fly out and fall; the tower drops onto
  its legs around the church without clipping; the hurricane moves along a continuous track. Weak spots: s3's empty-corner shot (~2.5 s, slow camera + tags), the
  lab model is static for the first 2 s (streamlines move), distant city windows shimmer as noise at night.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (PBS Building Big, Wikipedia, Engineers Ireland, NIST blog, J. Struct. Eng. 2019). Hedged: the
  1-in-16 figure is stated with its condition (power out + damper stopped); the NIST twist says "may never have been the worst case" (study of a similar tower).
  Left out: students' names (private people), damper weight (sources disagree), stilt height (one source). Accuracy 10.
- Monetisation checklist: 81.1 s ✓ (62–85; long but no filler — 12 beats); clearly distinct from ep19–ep21 ✓; original researched script, sources on screen +
  description ✓; generic tower, no logos or company name on screen, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `storm`, new SFX `ping` (bolt shearing) and `thunder`; −15.3 LUFS measured. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: lightning, a skyscraper and bolts popping out is a strong first second, and "a church wouldn't sell" is a real "huh". Honest weak
spots: at 81 s it's the longest since ep07 (the story has 12 beats; I chose not to cut the NIST twist because it keeps the hook honest); the lean in frame 0 is
small; night city textures shimmer.
Defaults changed: none permanently. Tested: a near-miss story told as a framed what-if + rewind; world-space bend shader; a 2D magnifier as the "hand-sized
object" inside a big-structure story (ep20's IG lesson).
Engine improvements: mix_lowpoly.py gains `ping` (bolt shearing) and `thunder`. ep22 scene.js kits: `bendMat()` (bends any material as a cantilever in world space
in the vertex shader — tower, crown and braces bend together with no geometry rebuild; `bent(p)` gives the matching point for 2D overlays), low-poly Midtown city
(instanced towers with window + lit-window emissive textures, day/dusk/storm/night/gold modes with power-cut dimming), x-ray facade mode with stacked chevron
braces, `joint()` 2D magnifier (bolts shear and fly, joint tears, weld bead ↔ bolts, cover plate welded on with a running bead), `plan()` inset with wind angle,
`lightning()`, camera-following rain, schematic east-coast hurricane map with a moving spiral, wind-tunnel lab with turntable model and streamlines.

## Account analysis 2026-12-26 09:45 (before ep23) — table in schedule.md
Data: Instagram live via Windsor (builtlikethat_ig) + Buffer IG metrics (23:28); YouTube via Buffer, which has NOT refreshed YouTube since 25 Dec 06:47 (ep20–ep22
show 0 views), so YouTube can't be judged for the last three episodes.
1. **ep22 Citicorp is the second Instagram breakout in a row-of-three: 1,188 views / 1,059 reach at ~12 h, skip 25.9 %, avg watch 25.7 s, 14 likes.** ep20 is at
   1,397 (skip 18.3 %, 30.3 s). ep21 bullet train, between them, stalled at 246 (skip 39.6 %). What ep20 and ep22 share and ep21 lacks: a CLOSE, obvious object
   physically breaking at frame 0 (bottle base POPs; a bolt SNAPs out in a magnifier), then a new hit about every second. ep21's frame 0 was a distant tunnel mouth
   with a blast dome: an effect with no broken thing in it. → APPLIED: frame 0 = a silo roof already blowing off in a fireball in the middle of the frame, then a
   new BOOM about every 0.5 s as the blast chains silo to silo down the row to the headhouse (h + s1, ~6 s of one disaster).
2. **Slot is not the lever on Instagram:** the breakouts went out at 12:30 (ep20) and 21:00 (ep22); the 17:00 post between them stalled. Keep the owner's three
   slots, no nudge. 3/day is not hurting Instagram (two 1k+ reels on one 3-post day).
3. **Comments:** still only unrevealed number guesses have ever produced YouTube comments (ep13 2, ep17 1); IG comments on ep11 only. → APPLIED: an unrevealed
   millimetre guess ("how thick can dust get before the rules say clean it?"), answer only in the description.

## ep23 Why do grain silos explode? (2026-12-26, for Sat 12:30)
Promised by ep22's teaser. Topic surprise test: pass ("silos full of FOOD blow up — the dust in the air burns all at once, and the first blast shakes loose a worse
second one" + "they're built with panels meant to break first"). Hook score before writing: 8/10 — a row of silos blowing their roofs off one after another is a big,
whole-structure failure (ep17 YouTube lesson) with a new hit every half second (ep20/ep22 IG lesson). Structure deliberately unlike ep20–ep22 (kitchen macro, valley +
train, night storm city): a GOLDEN-HOUR grain terminal on a river in wheat country, a half-cutaway silo, a cut-open bucket elevator, a conveyor-gallery tunnel
(first time the camera goes INSIDE a structure for the failure), a dusk aftermath and a two-silo side-by-side test. No person. Music `tension`.
Quality gate (1 stills round of 21 key frames + 2 fix rounds of stills, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering s6 and s11 + a still
check, final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: hook camera too close (silos filled the frame, the first fireball half off-screen left) → pulled back and aimed so frame 0's fireball
  sits mid-frame; cutaway pile invisible (half-cone back faces culled) → DoubleSide; bucket elevator showed no buckets (InstancedMesh frustum-culled by its bounding
  sphere at the ground) → frustumCulled false + lighter casing; cutaway silo framed too tight (pile under the captions) → camera back; s10 hero too close; s11 3D
  ledge macro unreadable → a clear 2D dust-on-a-ledge panel with a ruler.
- Fixed after the full render: s6 opened on ~1.7 s of empty tunnel before blast 1 → blast 1 now on "The cruel part?" so the shock clears every ledge before blast 2
  (matches "shakes loose dust from every ledge"); s11 CTA panel was static for ~4 s → the dust layer now builds up while the question is asked (and a commented-out
  fill call drew it as a dark wedge — caught in the check still, fixed). Engine: music.py crashed on a hi-hat in the last few samples → guarded.
- Thumbnail frame 0: "Why do grain silos EXPLODE?" over a golden wheat-country terminal, the nearest silo's roof blowing off in a fireball, BOOM!. Reads instantly.
- Drama by 1.5 s: BOOMs at 0, 0.5, 1.0 and 1.45 s marching down the row; the headhouse goes at 3.75 s.
- Motion check: lids fly up and away from the row and fall; fireballs grow then turn to rising smoke; buckets run up one side and down the other round the pulleys;
  the gallery shock front travels from the far end to the camera and each ledge's dust lifts as it passes; the vent panels hinge up from their outer edges; nothing
  clips. Weak spots: the cutaway's "fire" is a flat orange volume; s7 is a slow 11 s hold (deliberately quiet for the deaths, captions + tags move every ~2 s);
  s8's fan arrows are small.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (OSU Extension, U. of Arkansas Extension, 64 Parishes, WWL-TV, Dust Safety Science, e2g,
  Wikipedia, OSHA). "Many blasts start in the bucket elevator" (UAEX says "most", OSU "many" → used the weaker word). Westwego shown schematically with no people
  and the date card; the hook terminal carries no date or place. Left out: Galveston's toll (only a combined figure found), pressure numbers (one source), the
  exact silo count (one source). Accuracy 10.
- Monetisation checklist: 75.0 s ✓ (62–85); clearly distinct from ep20–ep22 ✓ (new palette, interior tunnel, side-by-side test, chain-reaction hook); original
  researched script, sources on screen + description ✓; generic terminal with no company names or logos, synthesised music + SFX ✓; flags YT isAiGenerated false /
  IG unset ✓; TikTok: no channel.
- Audio: music `tension`, new SFX `whoomph` (dust deflagration: swelling roar + chest thump + crackle) layered with `boom` on the chain; −15.4 LUFS measured. Unheard.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: silos popping their roofs off one after another is an instant "what?!", and "it's the flour dust" is a genuine surprise.
Honest weak spots: 75 s is over the ~64–70 s default (196 words, 12 beats); s7's long quiet hold may cost retention but it's the respectful choice; the cutaway
fire is plain.
Defaults changed: none permanently. Tested: a CHAIN-REACTION hook (a new boom every 0.5 s across a whole structure); camera inside the structure for the key
mechanism (gallery tunnel); golden-hour palette for the first time.
Engine improvements: world.js gains `Fireballs` (reusable blast fireballs that swell, rise, fade into lingering smoke; `fire: false` = smoke-only columns);
mix_lowpoly.py gains `whoomph`; music.py end-of-track hi-hat crash fixed. ep23 scene.js kits: silo terminal (two rows of silos with flying lids + scorched rims,
gallery, headhouse that can collapse into rubble, bucket-elevator casing, dust cyclone + duct, river + quay + barge + lorries), half-cutaway silo with instanced
floating dust, rising fire volume and growing grain pile, cut-open bucket elevator (buckets on a belt loop round head/boot pulleys, glowing bearing), conveyor
gallery tunnel (ledges with dust layers lifted by a travelling shock front), vented-vs-unvented silo pair with hinged vent panels, 2D thermometer, padlock icon.

## Account analysis 2026-12-26 12:45 (before ep24) — table in schedule.md
Data: YouTube via Buffer, which finally refreshed YouTube at 26 Dec 11:24 (first fresh numbers since 25 Dec 06:47); Instagram via Buffer (12:30) + Windsor
builtlikethat_ig (skip rate, avg watch, followers 4). Windsor still has no Built Like That YouTube.
1. **YouTube and Instagram reward different things, and only a close object breaking at frame 0 serves both.** Friday's three Shorts all reached the usual
   ~1.1–1.2k first wave on YouTube within 14–23 h, and the Instagram flop of the three (ep21 bullet train: 289 views, skip 39 %) had by far the best YouTube like rate
   (44 likes, 3.9 %; the others 1.6–2.4 %). So YouTube responds to a curious question (likes), while Instagram's skip rate only drops when frame 0 shows a close,
   obvious thing physically breaking (ep20 18 %, ep22 26 % vs 39–48 % for everything else). → APPLIED: a surprising everyday question ("tiny hole?") AND a
   hand-sized padlock filling the frame, already CRACKING at frame 0 in x-ray, with a crack/clunk about every 1–1.5 s for ~10 s.
2. **Second test of the ep20 recipe with a different object and set.** ep20 (fizzy bottles, kitchen) is still the best reel (1,397, avg watch 30 s); every
   big-structure episode except ep22 (which used a hand-sized 2D magnifier) stalled. ep24 is the first hand-sized object since ep20 — if it also beats ~1k on IG
   with skip < 30 %, the "object you own, breaking at frame 0" rule becomes the default topic filter. Compare at ≥36 h.
3. **Comments are still ~0 everywhere** (1 YouTube comment since ep13's 2; 0 on IG since ep11). The only asks that ever produced comments were unrevealed number
   guesses; ep20's "count the feet" got 0 despite 1.4k IG views. I kept a count ask for ep24 ("how many holes does yours have?") because the answer genuinely
   varies by lock (so it can't be looked up in the comments) — logged as a deliberate re-test; if it gets 0 again, go back to unrevealed guesses for good.
Timing: no nudge — on YouTube the 12:30/17:00/21:00 posts came out level for their age; on Instagram the slot explains nothing.

## ep24 Why do padlocks have a tiny hole? (2026-12-26, for Sat 17:00)
Promised by ep23's teaser. Topic surprise test: pass ("it's a DRAIN: rain gets in, freezes, grows 9 % and can crack the insides; and it's where the oil goes").
Hook score before writing: 7/10 — an honest what-if (a padlock frozen solid and cracking from the inside, key won't turn) on an object everyone has handled; not
as violent as a structure collapsing, but it's close, physical and immediately relatable. Structure deliberately unlike ep21–ep23 (valley + train, night storm
city, golden silo terminal): a frosty macro garden gate, a cut-away padlock with pins, springs and latch, and a NEW DEVICE — a time-lapse REWIND with a clock
(dawn → back to 6 PM dusk rain → 3 AM night frost → dawn thaw) so the "why" is told as the lock's night. No person. Music `tension`.
Quality gate (1 stills round of 18 key frames + 1 fix round of stills, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering s2/s6/s7 + a
check still, final file at 0.5 s to 5 s + every 3 s — all viewed):
- Fixed before the full render: the lock hung ~1 m below its hasp (body offset wrong) so every camera pointed at the shackle → padlock pivot set on the staple
  and all cameras re-aimed; frost specks were huge white blobs that hid the x-ray → smaller, denser and faded in x-ray; labels clipped at the right edge
  (SPRINGS, RUST) and WATER over the source tag → moved; FROZEN SOLID tag hidden behind the lock → moved under the title; frame-0 crack not yet drawn at t=0 →
  starts already growing.
- Fixed after the full render: s6's oil can and spray were below the frame (the camera rose too early) → camera holds low on the can until the spray ends, then
  rises for the CLICK; s7's "with hole" lock was as frosted as the no-hole lock (the comparison didn't read) → nearly clear; s2 had ~4 s of dim dusk before
  anything inside was visible → x-ray and water start as soon as "rain runs in" is said. Gate boards had bright gaps behind the locks → closed + dark backing.
- Thumbnail frame 0: "Why do padlocks have a TINY HOLE?" over a frosty x-ray padlock on a gate with white ice inside, a crack and burst, CRACK!. Reads; the
  lock fills ~half the width (smaller than ep20's bottle, my main doubt).
- Drama by 1.5 s: CRACK at 0, CRACK + pin split at 0.9 s, ice squeezing out of the keyway at 1.5 s; key clunk ~6.6 s, CRACK ~7 s.
- Motion check: key slides straight up into the keyway and only jiggles (never turns); water level rises then freezes bottom-up and grows; pin halves split
  apart; drain drips fall from the hole under gravity; shackle lifts on the CLICK; the lock swings slightly on the staple without leaving it. Weak spots: the
  hasp staple reads as a dark loop rather than a clean hasp; s7 locks are small (the shackle pop is small at that size); the frost reads a bit like speckle.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Monroe Engineering, House Digest, allpadlocks, Kenyans.co.ke citing Family Handyman,
  Master Lock, UIUC Physics Van, InspectAPedia). Changed "through the keyhole" to "through every gap" before voicing (the keyway is on the underside of a
  hanging lock, so rain running up into it would be wrong). Left out: freezing-force figures, "hang it hole-down" advice and lubrication intervals (not two
  sources). Description notes that not every padlock has the hole. Accuracy 10.
- Monetisation checklist: 66.8 s ✓ (62–85, back inside the ~64–70 s default); clearly distinct from ep21–ep23 ✓; original researched script, sources on screen
  + description ✓; generic padlock (no brand on screen), synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `tension`, new SFX `ice` (ice snap + glassy tink + crystalline crackle, layered with a quiet `crack`) and `click` (lock opening); −15.3 LUFS
  integrated measured on the final file. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: "a tiny hole" is a question people have actually wondered about, and a frozen lock cracking in x-ray is a clear "what?".
Honest weak spots: the frame-0 break is a crack overlay on ice rather than a big physical burst like ep20's popping bottles; the gate background is the same
wood in most shots (variety comes from x-ray and the time-of-day cycle).
Defaults changed: none permanently. Tested: the time-lapse REWIND device (clock + sky cycle) to tell the cause as a story; a second hand-sized-object episode.
Engine improvements: mix_lowpoly.py gains `ice` and `click`. ep24 scene.js kits: `Padlock` (laminated body that goes x-ray, shackle that pops open, plug,
pin stacks that can split, helical springs, latch, water that rises / freezes bottom-up / grows 9 %, ice crystals, ice spike from the keyway, rust spots,
frost, a key that slides in / jams / turns, optional drain hole), garden-gate hasp + staple, `sky()` time-of-day presets (dawn/dusk/night/day with stars, moon
and lit house windows), `clock()` HUD with a REWIND mode, `thermo()` with a 0 °C line, rain streaks, drips that run down a shackle or fall from a hole, oil
can + spray mist, `crack()` 2D growing crack lines.

## Account analysis 2026-12-26 15:50 (before ep25) — table in schedule.md
Data: YouTube via Buffer (still from 26 Dec 11:24, no newer refresh); Instagram via Windsor builtlikethat_ig (cache) + Buffer (12:30). Windsor has no Built Like
That YouTube.
1. **A constant stream of hits fixes the skip rate even on a big structure, but reach still follows the everyday object.** ep23 (grain silos, a new BOOM every
   ~0.5 s) has a 22.1 % IG skip rate at ~3 h — second only to ep20's 18 % and far better than every other big-structure reel (36–48 %) — yet only 240 views at 3 h,
   where ep20 (fizzy bottle) had 1.4k at the same age. So: the hit-every-half-second opening is how to keep people past 3 s; the hand-sized object people own is
   what makes Instagram push it. → APPLIED: a coin (in everyone's pocket) filling the frame with a SNIP every 0.55 s for the first ~9 s (10 snips).
2. **Famous curiosities beat set-up questions** (manhole covers on day 1, fizzy bottles, padlock holes; YouTube's best like rates come from questions people
   already wonder about: ep21 3.9 %). "Why do coins have ridges?" is one of the most-asked everyday curiosities, so the title asks it word for word, and the
   surprise ("people shaved silver off them, and it was treason") is the payoff. → APPLIED.
3. **Comments are still ~0.** The only asks that ever produced YouTube comments were unrevealed number guesses (ep13). Counting asks (ep15, ep20, ep24 pending)
   got nothing. → APPLIED: back to an unrevealed number guess ("how many ridges on a US quarter?", answer 119 in the description only). If ep24's count ask also
   gets 0, count asks are retired.
Timing: no nudge (Friday's 21:00 reel is our second-best on Instagram; YouTube slots level).

## ep25 Why do coins have ridges on the edge? (2026-12-26, for Sat 21:00)
Promised by ep24's teaser. Topic surprise test: pass ("ridges were anti-theft: people shaved slivers of silver off coins and it was high treason; a ridged edge
shows any shave"). Hook score before writing: 7/10 — real practice (clipping) shown on an invented coin, close and physical with a hit every 0.55 s, but a
snip is smaller than ep20's bursting bottles. Structure deliberately unlike ep22–ep24 (night storm city, golden silo terminal, frosty gate with time-lapse): a
dark CANDLELIT 1600s WORKBENCH (first warm interior), then a mint with a screw press and furnace, then a daylight kitchen table; a crime-story arc
(the crime → how bad it got → the punishment → the fix → the fix tested → today). No person. Music `tension`.
Quality gate (4 rounds of key stills, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering s1/s2/s9 + check stills, final file at 0.5 s to
5 s + every 3 s — all viewed):
- Fixed before the full render: the hook coin overfilled the frame and the shears were off screen → camera pulled back and centred, the coin now turns so each
  bite comes to the front where the blades cut; shears were dark sticks → lighter steel blades with red handles; the shears' tangent ignored the coin's
  rotation (fixed in Shears.place); the crucible was smaller than a sliver → scaled 1.6x, slivers shrink as they drop in, molten level raised; the ingot pour
  hid behind the pot → pot tips sideways into a mould beside it; scale, kitchen coins, comparison and furnace shots all cropped → re-framed (wider fov for the
  comparison, smaller coins); the spread of clipped coins cluttered the warrant shot → hidden there.
- Fixed after the full render: the end-card coin filled the whole frame → camera pulled back so it spins on the table beside the candle; the top-view
  "clipping" shot was ~3.5 s of a still coin → it now turns slowly under the dashed outline; the clipped coin landed in the heap 2 s before the cut → lands later.
- Thumbnail frame 0: "Why do coins have RIDGES?" over a big silver coin with one bite already gone, shears closing on its front edge. Reads.
- Drama by 1.5 s: SNIPs at 0.05, 0.6 and 1.15 s with slivers flying; snips continue to ~5 s, crucible by ~6 s, coin flipped into the heap ~8 s.
- Motion check: shears close on the coin edge and the chord cut appears at that frame; slivers arc to the pile and stay; the ridged coin's ridges disappear
  exactly along the cut; press ram and screw move together; ejected coin lands on the tray; the spinning coin stays on the table. Weak spots: a flying sliver
  reads as a dark blade for a frame or two; the furnace chute coins are small; the crucible coals are chunky.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530 (as every episode).
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Royal Mint Museum, Royal Mint, Royal Mint Old Bailey cases PDF, APS News, Newton Project
  Oxford x2, Wikipedia x2, Britannia Coin Co, Mental Floss, Reader's Digest). Kept Newton to "joined the Royal Mint" (Warden 1696) because Reader's Digest's
  "Newton introduced milled edges" contradicts the Royal Mint Museum's 1662 date. Left out: a "half their weight" figure, Newton in disguise (one source
  each), DECUS ET TUTAMEN (cut for length). Coin designs are original (a BUILT LIKE THAT legend round a crowned shield; generic "1" and "10" modern coins).
  Accuracy 10.
- Monetisation checklist: 71.3 s ✓ (62–85; a little over the ~64–70 s default because the story has six beats); clearly distinct from ep22–ep24 ✓; original
  researched script, sources on screen + description ✓; no logos, no real coin designs, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓;
  TikTok: no channel.
- Audio: music `tension`, new SFX `snip` (shears biting metal) and `clink` (coins on a pile); −15.4 LUFS integrated, −1.2 dB peak on the final file. Unheard.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: it's a question everyone has wondered about, and shears chewing a silver coin is an instant "wait, why?"; the treason turn at
~25 s is a good re-hook.
Honest weak spots: a snip is a small event next to ep20's popping bottles; 71 s is a few seconds over the default; candlelit scenes are dark-ish on phones.
Defaults changed: none permanently. Tested: a warm candlelit interior palette (first in the channel), a crime-story arc, and coins turning to bring each bite to
the cutting point; back to the unrevealed-number comment ask.
Engine improvements: mix_lowpoly.py gains `snip` and `clink`. ep25 scene.js kits: procedural `Coin` (any radius, plain or reeded edge, straight chord bites that
wipe out ridges, canvas face designs old/new/copper/nickel), `sliverGeo`, `Shears` (tin snips that cut along a coin's chord, scale with the coin), `snipState()`
choreography (open/move/close between bites + bite list), candle with flicker + snuff smoke + dust motes, crucible on a brazier with molten pour + ingot,
balance scale, parchment warrant, 1600s screw press with swinging arm, mint furnace with chute + coin stacks, light presets candle/dark/mint/day.

## Account analysis 2026-12-27 09:45 (before ep26) — table in schedule.md
Data: Instagram via Windsor builtlikethat_ig (live) + Buffer (23:28); YouTube via Buffer (frozen at 26 Dec 11:24 — ep23–ep25 read 0, not judged). Windsor has no
Built Like That YouTube.
1. **The hand-sized-object rule is now 3 for 3 on Instagram.** ep20 bottle 1,404, ep24 padlock 1,199, ep25 coin 1,304 (at ~12 h) vs every big structure since Tue at
   150–490 (only ep22 Citicorp, told through a hand-sized bolt magnifier, also passed 1k). Skip rate no longer separates them (silo 24 %, padlock 26 %, coin 26 %): reach
   follows the everyday object. → APPLIED: jeans, the most-owned object yet, with the pocket filling the frame and breaking at frame 0. Keep as the default topic filter.
2. **The crime/story arc holds watch time.** ep25 coins (a story with a crime, a punishment and a fix) kept 29.9 s average watch on a 71 s video (42 %), level with
   ep20's 30.3 s, while ep24 padlock (a mechanism told as a time-lapse) held 21.7 s on 67 s (32 %). → APPLIED: ep26 is told as a story with people's decisions in it
   (a customer's request, a tailor's improvised fix, a patent he couldn't afford, a later complaint and fix), with a re-hook every ~8 s.
3. **Unrevealed number guesses are the only ask that gets comments.** ep25's "how many ridges on a US quarter?" got 3 IG comments (first on IG since ep11); ep24's
   "count your holes" got 0, ep20's "count the feet" 0. Count asks are retired. → APPLIED: "how much did that first pair cost?" (answer $3, description only).
Timing: no nudge (Saturday's best reels were 17:00 and 21:00 on content; Friday's were 12:30 and 21:00). 3/day isn't hurting per-post reach on Instagram.

## ep26 Why do jeans have tiny metal studs? (2026-12-27, for Sun 12:30)
Promised by ep25's teaser. Topic surprise test: pass ("a tailor's fix for a woodcutter whose pockets kept ripping: the copper rivets he used on horse blankets; and
the back-pocket ones were hidden in 1937 because they scratched saddles and furniture"). Hook score before writing: 7/10 → 8 as built — an honest what-if on the
most-owned object yet: a loaded pocket popping stitch by stitch (16 POPs, ~0.5 s apart) until the corner rips and an iron wedge crashes to the floor.
Structure deliberately unlike ep23–ep25 (golden silo terminal, frosty gate time-lapse, candlelit workbench crime story): a SUNLIT LOG CABIN (first bright daylight
interior) + an 1870s tailor's shop with a desert window; the "cause" told with a live gauge and streaming pull dots on the same pocket; the fix tested on the hook's
own pocket; the comparison shown one after the other in the hook's framing (playbook: no side-by-side of wide objects in a vertical frame). No person. Music `bright`.
Quality gate (3 rounds of key stills, full render, the whole file at 0.5 s (dense), 1 fix round re-rendering s1/s6/s7/s8 + check stills, final file at 0.5 s to
5 s + every 3 s — all viewed):
- Fixed before the full render: the frame-0 tear was almost invisible (the flap moved towards a straight-on camera) → flap peels sideways and down, the tear starts
  at ~40 %, camera yawed to the torn side; the iron wedge was so dark it read as a hole → lighter steel; comparison of two pairs side by side was tiny → one after
  the other in the hook framing; the s7 seat was swamped by a set wall from another scene (sets overlapped) → seat moved to its own place; the hammer swung off
  frame → smaller swing, wider camera; back-pocket rivets and scratches out of frame → rivets moved in, camera at seat level.
- Fixed after the full render: ~2.5 s static wide shot after the floor CLANK → reveal faster, s1 0.5 s shorter, trousers centred with the wedge in frame; RIIIP!
  word carried over the cut onto the riveted pocket in s8 → limited to the stitches-only shot; patent number tag overlapped the sheet's heading → moved low;
  s7 seat shot framed half on an empty wall → camera higher, ringed rivets.
- Thumbnail frame 0: "Why do jeans have METAL STUDS?" over a denim pocket stuffed with an iron wedge and a file handle, top corner peeling open with the stitches gone.
- Drama by 1.5 s: POPs at 0.0, 0.5, 1.0, 1.5 s with bursts; the corner keeps tearing until RIIIP at ~6.3 s, CLANK at ~7.1 s.
- Motion check: popped stitches fly off and fall; the flap peels progressively from the corner down the side; the wedge leaves through the torn corner, falls, lands
  flat on the floor with the file and nails; hammer comes down on each corner as the rivet appears; the patent sheet drops onto the desk; the swatch slides with
  its rivets on the seat and the scratches build up under them. Weak spots: the seat close-up (s7) is the most abstract shot; the off-white trousers on the bench are
  large and plain; s3 is 9 s in one slowly moving shot (the tags and caption carry it).
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Levi Strauss & Co. PDF + 80-year cover-up + Fab Facts, National Archives, History.com, ipwatchdog,
  Nevada Magazine, Levi's blog, Denim Hunters, NPR). Said "around 1870" because the sources differ (late 1870 vs January 1871); said "couldn't afford the patent"
  without the $68 figure (one source); left out the letter's year (one source), the crotch rivet and gold-miner framing (the sources say a woodcutter). Accuracy 10.
- Monetisation checklist: 69.5 s ✓ (62–85); clearly distinct from ep23–ep25 ✓; original researched script, sources on screen + description ✓; generic trousers, no
  brand marks/logos, drawn letter and patent sheet, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `bright`, new SFX `rip` (cloth tearing) with `pop` + quiet `snap` on every stitch; −15.5 LUFS integrated on the final file. Unheard by me.
Scores: hook 8, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes, I think so: everyone owns jeans, the stitches visibly popping in the first second is an instant "oh no", and the woodcutter/patent story
gives the middle a narrative.
Defaults changed: none permanently. Tested: a bright daylight palette after two dark episodes; music `bright` on a breaking hook; the fix tested on the hook's own object.
Engine improvements: mix_lowpoly.py gains `rip` (heavy cloth tearing). ep26 scene.js kits: `Trousers` (hanging work trousers, blue denim or off-white duck canvas
textures, a deformable patch pocket with load bulge / tear front / open flap, 44 instanced stitches that pop and fly off or glow red under strain, copper rivet domes,
an iron wedge + file in the pocket), `clothTex()` twill textures with stitched hem, sunlit log cabin with pine window + light beam + dust, 1870s tailor's shop with
desert window, cloth bolts, shears, rivet tin, horse blanket rack with riveted strap, hammer, letter/envelope/patent sheets, varnished seat with a live scratch texture.

## Account analysis 2026-12-27 12:45 (before ep27) — table in schedule.md
Data: Instagram via Windsor builtlikethat_ig (live) + Buffer (11:30); YouTube via Buffer (frozen at 26 Dec 11:24 — ep23–ep26 read 0, not judged). Windsor has no
Built Like That YouTube (get_connectors 12:44).
1. **Instagram reach has a ceiling, and followers don't come with it.** Every hand-sized-object reel stops at ~1.2–1.4k (ep20 1,404, ep22 1,189, ep24 1,199, ep25 1,304
   — none moved since this morning) and ~15k total views have produced 4 followers. Views come from non-followers who watch and leave: nothing gives them a reason to
   follow. → APPLIED: first explicit follow ask, spoken and on screen ("Follow for the next one:" + a pink "+ FOLLOW" pill beside the NEXT teaser). Measure
   followers gained per 1k views on ep27 vs ep20–ep26; keep it if followers move, drop it if retention at the end falls.
2. **Story beats hold watch time better than a mechanism alone** (ep25 coins 29.9 s, ep20 30.3 s vs ep24 padlock 21.7 s, ep23 silo 22.6 s). Food-can ridges is a
   mechanism topic, so → APPLIED: two story re-hooks — "the first cans were opened with a hammer and chisel" (~33 s) and the fizzy-drink-can twist (~55 s), plus a
   chain collapse in the hook instead of a single break.
3. **Hit rate in the first seconds still sets the skip rate** (18–26 % for chains of hits vs 36–48 % for single slow failures). → APPLIED: 15 dents ~0.47 s apart
   from before frame 0 to the collapse at ~6.3 s, with CRUNCH/DENT words and a dent SFX on each.
Timing: no nudge (17:00 performs when the content does; 3/day isn't hurting per-post reach on Instagram).

## ep27 Why do food cans have ridges? (2026-12-27, for Sun 17:00)
Promised by ep26's teaser. Topic surprise test: pass ("there's a vacuum inside, so the air outside is squeezing every can; a thin smooth wall caves into flat panels,
and the first cans were so thick you needed a hammer and chisel"). Hook score before writing: 7/10 — an honest "imagine them smooth" on an object everyone owns,
a chain of dents and a stack collapse; smaller per-hit than ep20's bursting bottles.
Structure deliberately unlike ep24–ep26 (frosty gate time-lapse, candlelit workbench crime story, sunlit cabin story): a COOL BLUE NIGHT CANNERY WAREHOUSE with sodium
lamps (first cold industrial palette), a dark x-ray lab with a grid floor, a steaming pressure-cooker retort, a sepia 1810 table; told as physics → history → twist
rather than a person's story. No person. Music `tension`.
Quality gate (3 rounds of key stills, full render, the whole file at 0.5 s (dense), 2 fix rounds re-rendering h/s1/s10 then s2/s7, final file at 0.5 s to 5 s +
every 3 s — all viewed):
- Fixed before the full render: cans filled the frame and dents didn't read through busy stripes → camera pulled back, simpler labels (one colour + thin band),
  dents 0.55 R deep and vertex-shaded darker where the wall caves in; s2 dent hidden by the x-ray → x-ray clears just before the CRUNCH; retort shot cramped and the
  door dome was a full sphere cap → wider camera, shallow dome door; steam read as grey balls → many soft basic-material puffs; soda crush looked like jelly → it is
  now squeezed flat from the pads' sides with kinks, and the pads pull back to show it; thickness bar and cardboard insets moved below the can; frame 0 had no pop word.
- Fixed after the full render: a 1.8 s gap with no hit before the collapse → three more dents (15 in all); the 10 s end card was a flat wall of cans → wide shot of
  the whole ridged pallet in the warehouse.
- Accuracy fixes found in the gate: "NOTHING PUSHING BACK" overstated a partial vacuum → "LESS PUSHING BACK"; the s7 gauge "SQUEEZE ON THE WALL" implied the ridged can
  gets less pressure → both gauges now read "WALL BENDING IN" (the pressure is the same; the ridged wall bends less).
- Thumbnail frame 0: "Why do food cans have RIDGES?" over a pallet stack of cans, two walls already caved into dark flat panels, DENT! word. Reads, but the dent is a
  shading change more than a burst.
- Drama by 1.5 s: dents at −0.7, −0.25, 0.22, 0.69, 1.16 s…; topples at ~6.3 s, cans tumble and clatter to the floor by ~7.5 s.
- Motion check: each can sinks as the one below it squashes; falling cans tip about their front edge, drop clear of the stack, land lying down and slide; the beading
  rollers press in as the rings appear; the crushed soda can stays crushed. Weak spots: the retort is the most abstract shot; the 1810 iron can reads a little like a
  bucket under the sepia tint.
- Readability: all text inside x 60–1000, y 150–1500; captions y≈1440; sources y≈1530.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (CFIA metal can defects manual, U.S. Army MD0708, US patent 5,137,171, Food Republic, Sciencing,
  Smithsonian, Wikipedia). Left out: "up to 150 % more panelling resistance" (one source), "a sealed soda can holds a person" (one source), retort temperatures,
  "cheaper" as the reason cans thinned. Accuracy 10.
- Monetisation checklist: 76.1 s ✓ (62–85; over the ~64–70 s default because of the extra twist beat); clearly distinct from ep24–ep26 ✓; original researched script,
  sources on screen + description ✓; generic cans, no brands/text, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
- Audio: music `tension`, new SFX `dent` (hollow falling BONK + tin crinkle + thud) with quiet `crunch` layers; −15.3 LUFS integrated on the final file. Unheard by me.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: everyone has a cupboard of these, and a stack caving in can by can then toppling is a clear "wait, what?"; the hammer-and-chisel fact
is a good mid-video turn. Less instant than the popping bottles.
Defaults changed: none permanently. Tested: explicit FOLLOW ask with the NEXT teaser (first time); a cold industrial palette; physics → history → twist structure.
Engine improvements: mix_lowpoly.py gains `dent` (thin can wall oil-canning in). ep27 scene.js kits: deformable `Can` (food can / fizzy drink can / thick iron can;
flat vertical panel dents with darkened vertex shading, rolled beads that morph in, squash, side-crush; x-ray mode), `Stack` (pallet of cans: chain dents with
columns sinking, front cans that tip about their edge, drop and slide), night cannery warehouse (racking, background pallets, sodium lamps, forklift, dust), x-ray lab
with pedestal + beading rollers + crush pads, retort pressure vessel with swinging dome door, can basket on rails, steam puffs and dial, 1810 table with hammer +
chisel; 2D `squeeze()` (arrows in/out round any can), `ellipseRing()` hoops, `plan()` top-view dent inset, `cardboard()` inset, `sepia()`.

## Account analysis 2026-12-27 15:45 (before ep28, the first music-hook episode) — table in schedule.md
Data: Instagram via Windsor builtlikethat_ig (live); YouTube via Buffer (frozen at 26 Dec 11:24; ep23–ep26 read 0, not judged). Windsor get_connectors (15:44) lists
no Built Like That YouTube → retention is unavailable, not estimated. No music-hook episode has been published yet, so there is nothing to compare with the
old-format baseline (eps 20–25: skip 26.7 % mean, avg watch 25.1 s mean); ep28 is the first data point and is logged in hooks.json with results null.
1. **The everyday-object rule still holds in the latest numbers.** Sunday's jeans reel has a low skip (22.7 %) but a short average watch (18.8 s) at ~3 h; early
   reads always look low, but avg watch is set early and 18.8 s is the weakest since ep19. Its story was slow to start (a pocket ripping stitch by stitch). → APPLIED:
   the new format's hook says the whole story in one breath and the DROP lands at 7.5 s on a bright new picture, so the story starts moving before the old
   formats' ~10 s mark.
2. **Low skip = something close visibly failing at frame 0** (18–26 % for bursts/chains vs 36–48 % for slow stops). → APPLIED: frame 0 = glowing waves already pouring
   out of a glass-door microwave over a queue of people with their arms up; a new ring passes every ~0.3 s.
3. **Followers barely move (5 from ~15k views).** The ep27 follow-ask test can't be read until ep27 has been out 36 h. → No follow ask this time (the format ends on the
   held question), so ep27 stays a clean single test.
HOOK LAB — the ONE thing changed vs the reference build (sample-beat): STAGING. The sample toppled a giant tower over a street crowd; ep28 puts the failure on an object
the viewer owns, in a small room full of people (IG data: owned objects 3–4x the reach of big structures). Drop time (~7.5 s vs 7.2 s), the pre-drop/drop shape,
the people-in-frame-0 rule and the held question are kept as in the sample so staging is the variable. Judge on 3+ episodes.
Timing: no nudge.

## ep28 Why do microwave doors have a mesh? (2026-12-27, for Sun 21:00) — FIRST MUSIC-HOOK EPISODE
Promised by ep27's teaser. Topic surprise test: pass ("the door is a metal wall with holes about 1 mm wide; the waves are ~12 cm long so they can't get out, light is
thousands of times smaller so you see through"; plus the Wi-Fi twist). Topic 7/10, hook score before writing 7/10 (an honest "imagine" with people affected, not
hurt; less visceral than a burst bottle).
Format: hook over a D-minor pre-drop (piano, tick, riser, 0.1 s gap) → DROP at 7.47 s exactly on the cut to the bright x-ray lab (flash), narrator silent 0.48 s after it;
one shot per bar at 128.6 BPM; quiet dip bars 18–20 (someone reaches for the door mid-cook, x-ray waves inside, latch starts to move) → second drop at 39.2 s on the door
swinging open (WAVES: OFF); slogan + logo slam + an appliance ding; question last, captioned, alone, held 2.5 s. New tune: Andalusian Dm-C-Bb-A loop, 'break' drums,
'pluck' lead (sample: F minor i-VI-III-VII, four-on-the-floor, bell). Distinct from ep25–ep27 (candle workbench, sunlit cabin, night warehouse; all old format).
Quality gate (3 rounds of key stills, full render, frames every 0.5 s for 0–8 s and 66–71 s + every 3 s, plus the drop / second drop / logo frames — all viewed):
- Fixed before the full render: frame 0 had people blocking the microwave → three-quarter view with the glass door, rings and people together; the over-the-microwave
  shot was a giant arm → camera raised above the oven; the "worst moment" had a person walking into the lens → people step aside; a floating display in the
  cutaway; the macro hole was at the very edge of the sheet (beige gap) → moved to the middle; the 12 cm wave was seen through the sheet → cameras moved to the
  inside of the oven; router shot pointed at a plant; two people walked into the calm/outro cameras.
- Fixed after the full render (re-rendered b28–b31, b33–b37 only): the question's third caption line sat on the Shorts UI line (y 1505) → question block raised 100 px;
  outro camera was the back of a head → side view with the open microwave.
- Accuracy fixes found in the gate: "a tiny bit leaks out, far below the safety limit" → FDA says an oven in good condition doesn't leak, while the law allows a
  small amount and the limit is "far below the level known to harm people" → re-voiced "a tiny bit can leak, far below harmful levels"; the LEAK-vs-LIMIT gauge implied an
  unsourced ratio → replaced with "LEGAL LIMIT: 5 mW/cm² AT 5 cm" + "FAR BELOW HARMFUL LEVELS"; "1947" on the first oven dropped (APS and IEEE disagree on the year);
  the candy bar year is "the 1940s" (APS 1945 patent vs IEEE 1946).
- Drop check: line 2 ends 6.67 s, riser + gap, cut + flash at 7.47 s, next line 7.95 s. Second drop 39.20 s, next line 39.67 s.
- Audio: voice −17.3 dB vs music under him −25.5 dB (8.2 dB, inside 6–9 ✓); gaps −21.1 dB; −14.0 LUFS integrated on final.mp4. Unheard by me.
- Readability: captions auto-fit inside x 60–1000, y ≤ 1500 (question raised); source tags y 1580 centred (as the sample).
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (FDA, Oregon Health Authority, MIT Engineering, HyperPhysics, U. of Illinois, Mental Floss, APS,
  IEEE Spectrum, Gizmodo, SlashGear). Accuracy 10.
- Monetisation checklist: 70.9 s ✓ (62–75); clearly distinct from ep25–ep27 and from the sample (new set, tune, drums, staging) ✓; original researched script,
  sources on screen + description ✓; generic microwave/laptop/router, no brands, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
Scores: hook 7, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Probably: a microwave blasting glowing rings over people with their arms up is an instant "wait, what?", and the drop into the bright lab feels
like the story starting. Weak spots: people in the calm/outro shots stand in a frozen mid-stride; the interlock diagram's latch hooks are crude (the lamps carry it);
the hook's people are toy-like at the edges of the frame rather than the centre.
Defaults changed: none beyond the owner's format. Kit improvements: beat_music.py gains fx 'hum' (mains hum + fan that grows and stops dead) and 'ding' (appliance bell).
ep28 scene.js kits: makeMicro() (microwave with glass/mesh door, opening door, x-ray cutaway with magnetron + waveguide, turntable + soup, live display, interior
lamp), office kitchen (counter, cabinets, fridge, router shelf, table + laptop with live screen, chair, 6 Figs with mug-in-hand), torus wave-ring emitter + beam light,
wave3() sine along any 3D polyline (2D overlay), clipped 3D wave tube + its mirror for reflections off a plane (localClippingEnabled), perforated-sheet macro with
hole-centre maths and light streaks, glass-pane set, 2D interlock diagram, candy-bar melt inset, sepia 1940s radar lab + first oven, Wi-Fi icon with bars/slash.
Next: if ep28's IG skip rate beats the baseline (<26.7 %) and avg watch holds ≥25 s, keep owned-object staging and change ONE other thing on ep29 (candidate: drop
earlier, ~5.5 s, since a 7.5 s pre-drop is long against IG's 3 s skip window).

## 2026-12-28 09:41 run — account + hook analysis before ep29
Instagram (Windsor, 09:50): ep28 (first music-hook reel, Sun 21:00) at 12.6 h: 1,223 views, reach 1,074, **skip 25.7 %**, **avg watch 27.1 s**, 18 likes, 0 comments/shares/saves.
Old-format baseline (eps 20–25): skip 26.7 % mean, avg watch 25.1 s mean. So the format is slightly better on both, but it's one reel, within the spread of the old
format (skip 18–39 %), and an evening reel still climbing. YouTube: ep28 not refreshed in Buffer yet; retention unavailable (no Built Like That YouTube in Windsor).
1. **The music-hook format is at least not worse.** First reel: skip −1 point, avg watch +2 s vs the old mean, and reach in the same 1.2–1.4k band as the best
   owned-object reels. → Keep the format as the owner asked; judge after 3+ reels.
2. **Everyday-thing topics keep the reach band whatever the slot.** All three Sunday reels (jeans 12:30, cans 17:00, microwave 21:00) reached 1.2–1.3k by this morning,
   and Saturday's silo (a big structure) stayed at 541. → APPLIED: ep29 is a thing nearly everyone uses (an escalator), shown in a crowded station.
3. **The 7.5 s pre-drop is long against Instagram's 3 s skip window and the ~25 s average watch.** ep26's slow start (a pocket ripping stitch by stitch) had the
   lowest avg watch of the week at first read. → APPLIED as this episode's ONE hook change: the drop lands at 6.0 s (two short hook lines over 3 bars at 120 BPM)
   instead of 7.47 s, so the story starts ~1.5 s sooner. Staging category (everyday thing, crowded place, people affected) stays as ep28 so the drop time is the variable.
Also noted: ep27 shows a 49 s average watch on a 66 s reel, far above anything before; treated as a possible metric glitch until it settles. Followers 5 → 7.

## ep29 Why do escalators have brushes on the sides? (2026-12-28, for Mon 12:30) — music-hook #2
No teaser was promised. Topic surprise test: pass ("they aren't shoe cleaners: they push your foot, laces and straps away from the gap between the moving steps and
the still side wall; US officials logged 77 trapped shoes in about two years, nearly all soft clogs"). Topic 8/10 (a myth almost everyone believes, a thing everyone
uses). Hook score before writing 7/10 (a generic "can happen" snag with a crowd, a stop button and a lurch; nobody hurt; less visceral than a burst).
Format: hook over an E-minor pre-drop (bell + escalator clatter that stops dead on the cut to black) → DROP at 6.00 s exactly on the cut to the bright x-ray studio
(flash), narrator silent 0.46 s after it; one shot per bar at 120 BPM with half-time drums; quiet dip bars 19–21 (dim red: a soft shoe's toe rides into the top
comb, the comb lifts) → second drop at 44.0 s on STOP / COMB SWITCH TRIPPED; slogan + logo slam + ping; question last, captioned, alone, held 2.7 s.
New tune vs ep28: 120 BPM (ep28 128.6), E minor Em-Am-C-B (ep28 Dm-C-Bb-A), half-time drums (ep28 break), bell lead (ep28 pluck). New set: station atrium with
an up + down escalator, mezzanine, shops and departure board; bright white x-ray studio. Distinct from ep26–ep28 (sunlit cabin, night warehouse, office kitchen).
Quality gate (4 rounds of key stills; full render; frames every 0.5 s for 0–8 s and 61–66 s, every 3 s, plus both drops and the logo — all viewed):
- Fixed before the full render: brush ribbons had their arguments in the wrong order (rendered as white bands and the bristles were missing entirely) → fixed,
  now black bristle rows on both skirts; metal materials rendered nearly black without an environment map → lowered metalness everywhere; the hook camera was outside the
  balustrade (cladding hid the foot) → moved inside, in front of her looking back down at her and the riders behind; riders slid relative to the stairs → riders now
  snap to the step grid (s0 = 0.2 + 0.4 n) and walk on/off at the landings; close-ups were blocked by dark trousers → hero dressed in light jeans, white trainers,
  red laces (`dress()`); the outro wide camera sat inside a pillar → moved; clog seen head-on looked like a face → three-quarter view.
- Fixed after the full render (re-rendered b01, b02, b09, b10 only): the calm brush shot was static for 2.5 s → camera now rises and drifts so the riders approach;
  the BRUSHES label sat on the caption line → fixed position with an arrow.
- Drop check: line 2 ends 5.08 s, black 5.9 s, cut + flash 6.00 s, next line 6.46 s. Second drop 44.00 s, next line 44.46 s.
- Audio: voice −17.4 dB vs music under him −25.7 dB (8.3 dB, inside 6–9 ✓); gaps −21.9 dB; −14.0 LUFS integrated on final.mp4. Unheard by me.
- Readability: captions auto-fit inside x 60–1000 and sit above y 1500; question block raised to 1330 and above the Shorts UI line.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (CPSC, OHS Online, Elevator World, Mental Floss, Jalopnik/Schindler, Maryland DLLR, California
  Title 8 §3090, Fire Engineering, Pennsylvania Code, Technical Safety BC, US Patent 5,307,918). "Red" stop button needed a second source: found in California §3090
  + Fire Engineering. Left out: a gap size in mm (one source), code years. Accuracy 10.
- Monetisation checklist: 66.0 s ✓ (62–75); distinct from ep26–ep28 and the sample (set, tune, drums, staging) ✓; original researched script, sources on screen +
  description ✓; generic shoes/shops/station, no brands, synthesised music + SFX ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
Scores: hook 7, clarity 8, visuals 7, pacing 7, ending 8, accuracy 10 → PASS.
Would I stop scrolling? Probably: a crowd on an escalator, a woman yanking at her snagged foot and a big SNAG! reads in the first frame; the STOP! and the lurch keep
it going. Weak spots: the red lace itself is small in the hook (the ring and the word carry it); the toy figures' close-up legs are chunky; the quiet dip's clog toe
at the comb is dim. HOOK LAB change: drop at 6.0 s (was 7.47 s) — judge with ep30/ep31 before keeping it.
Kit: `beat_music.py` gains fx `clatter` (escalator motor + step clacks that grow and stop dead). ep29 scene.js kits: `Esc` escalator class (moving stairs on a
30° incline with fillets, skirts, brush rows that can grow in with setDrawRange, gap glow, glass, deck, cladding that can go x-ray, handrails, combs with teeth,
landing plates, stop-button post, status lamp), riders snapped to the step grid with walk-on/walk-off, `dress()` for Fig trousers/shoes, soft clog, station atrium
(shops, mezzanine, departure board, columns, ceiling strips), white x-ray studio.

## 2026-12-28 12:41 run — account + hook analysis before ep30
Instagram (Windsor, 12:50): ep28 (music-hook #1) has settled: 1,225 views, reach 1,075, skip 25.7 %, avg watch 27.1 s (flat since 09:50). ep29 (music-hook #2, 12:30)
had no insights yet at 19 min. YouTube: ep29 never went out (Buffer free-plan cap, see schedule.md); retention unavailable (no Built Like That YouTube in Windsor).
1. **One music-hook reel in, it sits right on the old format's numbers** (skip 25.7 vs 26.7 % mean; avg 27.1 vs 25.1 s; reach in the same 1.1–1.3k band). Not worse, not
   clearly better. → Keep the owner's format; judge the 6 s drop on ep29–ep31 together.
2. **Skip rate has tracked how violent and close frame 0 is** (old format: bursting bottle 18 %, snapping jeans/coins ~20–26 %, slow tunnel boom 39 %). Both music-hook
   reels so far opened on slower hazards (glowing rings, a snagged lace). → APPLIED as this episode's ONE hook change: a hard, close physical break from frame 0 (a garage
   roof already lifting with steam, then BANG at 0.12 s and the tank blasting out), with people reacting in the same frame. Drop time kept at ~6 s (5.8 s) so ep29's test
   isn't confounded.
3. **The everyday-object reach band holds whatever the slot** (Sunday 12:30 / 17:00 / 21:00 all 1.2–1.3k). → Applied: a thing most homes have (a water heater / hot water
   cylinder) with a hidden safety part, rather than a big structure.
Also found: **Buffer's free plan now allows only 1 YouTube Short per 24 h** (ep29 YouTube errored). YouTube posts now queue one a day; logged in schedule.md and sent
to the owner.

## ep30 Why does your water heater have this little valve? (2026-12-28, IG Mon 17:00; YouTube Tue 21:10) — music-hook #3
No teaser was promised. Topic surprise test: pass ("that little lever valve on your water heater is what stops it turning into a rocket: if the heat control fails, the
water gets hotter than 100 °C without boiling, and if the tank splits it flashes into steam ~1,600× bigger"). Topic 8/10 (most homes have one, almost nobody knows what
the valve is for). Hook score before writing 8/10 (a roof bursting at a garden party with guests looking up; honest "can" — documented by InspectAPedia and a 1993 UPI
report; generic, nobody hurt).
Format: hook over a C-minor pre-drop (piano + rumble that stops dead on the cut to black, boom on the burst) → DROP at 5.80 s exactly on the cut to the bright pale-blue
x-ray studio (flash), narrator silent 4.87–6.28 s; one shot per bar at 124 BPM with four-on-the-floor drums; quiet dip bars 17–19 (dim red: pressure and heat climbing,
lever trembling) → second drop at 38.67 s on the valve popping (new kit fx 'steam'); slogan + logo slam + ding over the calm garden party (same garden, nothing happens);
question last, captioned, alone, held 4.0 s.
Distinct from ep27–ep29: sunny back garden + garage and a pale-blue studio (vs night warehouse, office kitchen, station); C minor / four / piano / 124 BPM (vs E minor /
half / bell / 120 and D minor / break / pluck / 128.6); a blast-off hook (vs a pallet collapse, glowing rings, a snag).
Quality gate (3 rounds of key stills; full render; frames every 0.5 s for 0–8 s and 60.7–65.7 s, every 3 s, plus both drops — all viewed):
- Fixed before the full render: fonts the page expects (SpaceGrotesk-Bold.ttf / JetBrainsMono-ExtraBold.ttf names) were missing in the fresh session (page 404 → render
  timeout); flashes fired at full strength before their start time (negative t) on frame 0 and two other shots → guarded; pressure arrows pointed INTO the tank (would
  imply outside air pushing in) → arrows now push outwards inside the tank, and a separate press-down set for "holds it down"; steam rendered muddy grey → emissive
  white; a roof panel flew at the lens and the steam trail hid the tank → panels thrown sideways, smaller/shorter trail; the up-shot showed only cloud (and a giant arm) →
  crane back following the tank, then an over-the-tank shot looking down on the roofless garage and the party; x-ray studio murky → lighter jacket/liner, brighter water;
  the valve vented from its body → now only from the discharge pipe at the floor; the drip was invisible (shared transparent material at opacity 0) → own material + puddle.
- Fixed after the full render (re-rendered b30–b33 only): the question's widest line reached x ≈ 1,005 (caption fit 940 px = x 70–1010) → kit fit narrowed to 900 px
  (x 90–990) for every future episode. Lines in other bars that also touch x ~1,010 for under a second each were left (≈10 px; logged, not worth a re-render).
- Drop check: line 2 ends 4.87 s, black ~5.7 s, cut + flash 5.80 s, next line 6.28 s. Second drop 38.67 s, next line 39.05 s.
- Audio: voice −17.3 dB vs music under him −25.6 dB (8.3 dB, inside 6–9 ✓); gaps −22.4 dB; −14.1 LUFS integrated on final.mp4. Unheard by me.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (InspectAPedia, UPI 1993, InterNACHI ×2, Watts, This Old House, National Board, Wikipedia, U. of
  Illinois). Left out: DIY lever testing (sources disagree), the National Board's car-height energy figure (one source), real victims, UK cylinder settings. "150 PSI /
  210°F" is the typical US residential setting (Watts) and the script says "about". Water/steam cubes drawn at a side ratio of 11.8 (≈1,640× volume) under "OVER 1,000×".
  Accuracy 10.
- Monetisation checklist: 65.7 s ✓ (62–75); distinct from ep27–ep29 ✓; original researched script, sources on screen + description ✓; generic heater, no brands, synthesised
  music + SFX ✓; flags YT isAiGenerated false / IG unset (Buffer default false) ✓; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: a garage roof bursting at a barbecue with a tank shooting into the sky is the most violent, readable frame 0 of the music-hook run. Weak spots:
the x-ray studio is a little grey and samey across bars 3–11; guests are small in the second hook beat (the over-the-tank shot); the drip close-up is dim.
HOOK LAB change: frame-0 intensity (hard close break) with the drop held at ~6 s. Judge with ep29/ep31 on IG skip rate.
Kit: beat_music.py fx `steam` (valve pop + hiss); beat.js caption fit 900 px. ep30 scene.js kits: `Heater` (water heater with x-ray liner/water/elements/probe, thermostat
lamp, T&P valve with test lever, discharge pipe to 15 cm above the floor, water stream, drip + puddle, bulge/shake), back-garden party set (house, garage with blow-off roof
halves and interior bulb, fence, trees, patio, table, BBQ smoke, bunting, 8 guests with calm/hook poses), blast() (roof seam steam, burst, tank ballistic flight with a
steam trail, debris), thermo() HUD, pressDown()/presArrows(), crackLine(), cubes() volume comparison, pale-blue studio.

## 2026-12-28 15:41 run — account + hook analysis before ep31
Instagram (Windsor, 15:45, cached): ep28 settled at 1,226 / skip 25.7 % / avg 27.1 s. ep29 (music-hook #2, 12:30, drop at 6.0 s, slow lace snag in a station) reads 193 views, skip
43.7 %, avg 12.8 s at under 3 h — the worst early read since ep21 (39 %); ep26 at a similar age was 365 views / 22.7 %. ep30 (17:00) not out yet. YouTube: metrics frozen; retention
unavailable (no Built Like That YouTube in Windsor).
1. **Hook speed and setting matter more than the music shape.** ep29's high skip matches the old-format pattern (slow hazards, settings people don't own: tunnel boom 39 %, escalator 44 %)
   while ep28's owned-object reel sat right on the old numbers. → Don't judge the 6 s drop from ep29 alone; slot/topic confound it. Keep the drop at 6 s through ep31.
2. **The old IG winners were hand-sized things filling the frame** (bottle 18 % skip / 1.4k, jeans 20 %, coin and padlock 26 %); all three music-hook reels so far were room- or
   structure-scale (microwave, escalator, garage). → APPLIED as ep31's ONE hook change: staging scale — a macro of a champagne bottle filling the frame with its cork already firing at
   frame 0, a POP every ~0.5 s, and the guests flinching right behind it.
3. **Topicality is free reach.** → ep31 is a New Year topic (cork safety is a real seasonal warning from eye doctors); the YouTube copy lands 30 Dec.

## ep31 Why does champagne have a little wire cage? (2026-12-28, IG Mon 21:00; YouTube Wed 30 Dec 21:15) — music-hook #4
No teaser was promised. Topic surprise test: pass ("that little wire cage is holding back two to three times a car tyre's pressure: without it a cork can leave at 50 mph, and before it
existed corks were tied down with string"). Topic 7.5/10 (everyone has seen the cage; few know why; seasonal). Hook score before writing 8/10 (a party table of bottles firing their own
corks at the guests, a flute smashed; honestly worded "imagine"/"could"; nobody hurt).
Format: hook over a G-minor pre-drop (pluck melody, six cork pops, glass shatter) → black ~3.1 s → calm caged bottle, twist "What stops them? Twisted wire." (ends 5.56 s) → DROP 6.00 s
exactly on the cut to the bright warm-cream x-ray studio (flash), narrator silent 5.56-6.60 s; one shot per bar at 120 BPM with 'break' drums; quiet dip bars 15-17 (dim candlelit cellar:
a bottle bursts, a string-tied cork strains and creeps) → second drop 36.0 s on the 1844 metal cap landing (clink); safety beats at the party; slogan + logo + glass clink over the toast;
question last, captioned, alone, held 3.7 s.
Distinct from ep28-ep30: night party, chalk cellar and warm-cream studio (vs office kitchen, station, garden + pale-blue studio); G minor / break / pluck / 120 BPM (ep30 C minor / four /
piano / 124; ep29 E minor / half / bell / 120); a macro pop-chain hook (vs garage blast, lace snag, wave rings).
Quality gate (2 rounds of key stills; full render; final frames every 0.5 s for 0-8 s and 59-63.5 s, every 3 s, plus the second drop — all viewed):
- Fixed before the full render: the cellar worker was placed in world coordinates inside an offset group (invisible) → local; the calm push-in ended on a guest's head (face cut
  at the top) → camera now looks down onto the cage; studio drop too far away; the 50 mph cork left the frame → slower, camera follows it; the cork-into-glass shot missed the glass
  → re-aimed; foam from the hook leaked into the calm shot (instanced particles keep their last matrices) → mode() now clears them; frame 0 had a white flash washing it out → removed;
  worker's body filled the string close-ups → hidden there.
- Fixed after the full render (re-rendered b23 + b25 only): the safety close-ups had giant sleeves clipping across the frame and the bottle seemed to point at guests → palm on the
  cork without a sleeve, b23 shot from behind the host's shoulder with the bottle pointing into the empty corner, b25 looking down onto the turning label (floor behind).
- Left as is: b23 bottle reads a little small/dark; a guest's legs at the top edge of b25; the "METAL CAP" tag sits over the cork for ~1 s.
- Drop check: hook ends 5.56 s, black then cut + flash + hit 6.00 s, next line 6.60 s. Second hit 36.0 s, line starts 36.0 s ("Eighteen forty-four" — on the hit, as the turn).
- Audio: voice −17.4 dB vs music under him −25.3 dB (7.9 dB, inside 6-9 ✓; needed the new beat_mix.py music gain 1.4 — the pluck/break track sat 10.8 dB under at 1.0); gaps −22.0 dB;
  −14.0 LUFS integrated on final.mp4. Unheard by me.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (AAO, ScienceDaily, ITV/BMJ, worldsteel, UMC, Wikipedia, VinePair, National Geographic, Gizmodo). Left out: "cellar
  workers wore iron masks" (no second source), who invented the full wire cage (sources disagree; the script only says "then a twisted steel wire cage"). The 2D pressure bars show the
  bottle 2.6× the tyre (inside the quoted 2-3×). Accuracy 10.
- Monetisation checklist: 64.0 s ✓ (62-75); distinct from ep28-ep30 ✓; original researched script, sources on screen + description ✓; generic bottles ("CUVÉE" label, no brands),
  synthesised music + SFX ✓; alcohol shown only in an educational safety context, no drinking to excess, madeForKids false ✓; flags YT isAiGenerated false / IG unset ✓; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: a bottle firing its cork straight up out of frame with a room of people flinching behind it, POP after POP, is the closest and busiest frame 0 of the
music-hook run. Weak spots: the safety section (b22-b26) is the least polished part (toy hands, small bottle in b23); the cellar is dark.
HOOK LAB change: staging scale (hand-sized owned object in macro at frame 0). Judge with ep28/ep30 (and ep32+) on IG skip rate at ≥36 h.
Kit: beat_music.py fx `cork`, `shatter`, `clink`; beat_mix.py optional music-gain argument. ep31 scene.js kits: `Bottle` (lathe champagne bottle with label, x-ray liquid + instanced bubbles,
cork plug + mushroom, plaque, 4-leg wire cage with neck ring + twist loop and partial build, hand-tied string that stretches, lift/wobble/spin/tilt), flyingCork, flute, `Foam`,
`Shards` (instanced glass), `Confetti`, New Year living-room set (night windows, banner, fairy lights, balloons, sofa, table, ice bucket), warm-cream studio with pedestals,
candlelit chalk cellar (vault, racks of 72 bottles, bench, candles, worker), bars() pressure comparison, eye() icon, spinArrow(), sepia().

## ep31 v2 — new hook after owner feedback (2026-12-28 evening, live chat)
Owner: "Why is the first hook on the video, everyone's standing still? ... you've put no effort into the start ... add way more detail to the people ... I want the champagne
bottle hitting someone's eye or hitting someone ... You don't need to add the word pop ... you're failing to do that."
He is right: v1's hook was six corks flying past people frozen in one arms-up pose, with POP! words doing the work; nothing hit anyone. Fixed for this episode before it went out:
- Frame 0 now: the party is dancing (bounce, sway, flutes raised) and a cork, with a motion streak, is already on its way into a man's face; it strikes at 0.2 s (impact burst +
  knock sound + camera shake): his head snaps back, hands to his face, he staggers and his flute flies and shatters on the floor. A second cork shatters a woman's flute in
  her hand at 0.6 s. Then everyone reacts on their own beat: two duck under the table edge, three flee, the back row turn away covering their faces; corks keep firing.
  Shown as a knock, no injury on screen.
- People: kit Fig got eye whites, brows, nose, ears and a shock expression (`expr`); striped party hats and flutes in hand (kept upright).
- No sound-effect words anywhere (removed POP!, SMASH!, BANG!; kept the 50 MPH fact).
- Re-rendered the 16 bars with people or those words; audio re-made with the new hit timing (kit fx `bonk`); voice now 6.9 dB over the music; −14.0 LUFS.
- Instagram post 6b328ad526472f34b86670f5 (21:00 tonight) now carries v2 (asset 6b32bf54b9f28b2a7143e9d4). YouTube: another session had already scheduled v1 via Windsor
  (P6wds3ttnOc, Tue 29 Dec 12:30); swapping it needs the owner's OK (asked).
Gate v2: hook 8 (a real hit on a person at 0.2 s, everyone moving; still toy-like figures), clarity 8, visuals 7, pacing 8, ending 7, accuracy 10.
Standing rule written into PLAYBOOK ("OWNER DIRECTION 2026-12-28 evening").

## ep32 Why does your car bonnet have two catches? — 2026-12-29 09:41 run (music-hook #5)
HOOK LAB / account analysis first (Buffer metrics 09:31, Windsor IG + YouTube 286774):
1. Monday's three music-hook reels (ep29 escalator, ep30 water heater, ep31 champagne v2) all stalled on Instagram at 184-235 views, skip 34-47 %, average watch 10-16 s and 0 likes, while
   Sunday's ep28 (first music hook, 7.5 s drop) settled at 1,226 / 25.7 % / 27.1 s and the old format averages 26.7 % / 25.1 s. The ~6 s drop test now has three episodes and all three lost. But skip
   is decided in the first ~3 s, before any drop, so the drop is unlikely to be the cause; what ep29-ep31 share in the first seconds is a first line that DESCRIBES the danger and a busy,
   small-object frame 0. The old format's IG winners (skip 18-26 %) all opened on the curiosity question about an owned object. Lesson applied: ep32's first line is the question.
2. A whole day stalling in every slot (and 0 likes on all three) could also be an account-level dip. Judge ep32-ep34 before blaming the format; if they also stall at ~200 whatever the hook, the
   issue is distribution (3 a day, or reels read as too similar) and the owner hears it plainly.
3. YouTube retention (first time readable, newest Short with data = ep25 coins, old format): the curve holds ~100 % for ~5 s, slides to 80 % by ~14 s and 63 % at halfway, and the single
   biggest loss is 80-90 % of the video (0.47 -> 0.17) — the slogan/logo end card. Relative retention 0.33-0.47 (below similar Shorts). Keep the slogan beat short and the question straight after
   it (ep32: slogan 58.5 s, question 61.2 s). No music-hook episode has YouTube analytics yet (lag ~2 days).
ONE CHANGE in this hook: the FIRST LINE is the curiosity question about the viewer's own object ("Why does your bonnet have two catches?") instead of a line describing the danger. Drop kept at 6.4 s
(3 bars at 112.5 BPM, near the tested ~6 s) so the line is the variable. Judge on IG skip rate at ≥36 h, with ep33-ep34.
Topic test: pass ("that annoying second catch you fumble for under the bonnet is there so a released bonnet can't fly up over your windscreen at 70; in the US it's the law"). Topic 7.5/10 (everyone
has met the catch; few know why; their own car). Hook score before writing 8/10 (a bonnet slamming onto the windscreen in front of two people at motorway speed; honestly worded "if one let go").
Format: hook over the F#-minor pre-drop (brass/piano melody, cabin road roar, slam at 0.2 s, skid) → black 4.05 s → calm: the same car on the home drive, "The second one saves you." (ends 5.67 s) →
DROP 6.40 s exactly on the cut to the bright mint studio (flash), narrator silent 5.67-6.93 s; one shot per bar at 112.5 BPM with NEW 'gallop' drums and NEW 'brass' lead; quiet dip bars 13-15
(dusk / dim red motorway: first catch gone, bonnet trembling) → second drop 34.13 s "The second hook holds" (HELD, latch click); law card, recall, how to shut it; slogan + logo + latch click;
question last, captioned, alone, held 2.6 s.
Distinct from ep29-ep31: motorway, mint studio, home drive (vs station, garden, party); F# minor / gallop / brass / 112.5 BPM (vs Em/half/bell/120, Cm/four/piano/124, Gm/break/pluck/120); vehicle
hook seen from outside, inside and alongside.
Quality gate (3 still rounds; full render; final frames every 0.5 s for 0-8 s and 61-66 s, every 3 s between, frame-exact 0-7, plus the drops — all viewed):
- Fixed before the full render: x-ray body stayed opaque (three.js needs needsUpdate when 'transparent' flips) → the catch close-ups now hide the car shell and show bonnet underside, slam panel,
  striker, jaw and hook as a clean cutaway; the jaw was hidden inside the slam panel → moved on top; frame 0 showed the bonnet already flat (no motion) → starts lifting, hits at 0.2 s; the
  back-seat-only hook showed backs of heads → hook is now three shots (front 3/4 with both faces / back-seat red wall + cracks / side view with faces); Figs in the drive and studio were placed in
  world coordinates inside offset groups → local; owner close-ups too close; a roof prism floated over the house → removed; quiet-dip interior was black → brighter and from the back seat.
- Fixed after the full render (re-rendered b00-b04, b01, b11): two lines reworded for accuracy ("Lose one at speed, and you're driving blind" contradicted the twist → "If one let go at speed,
  you'd be blind!"; "Most bonnets open at the front" has no source for "most" → "Bonnets like this open at the front"); b01 camera closer (the car was small and calm); b11 label moved off the parts.
- Drop check: hook ends 5.67 s, black 6.30-6.37, cut + flash + hit 6.40 s, next line 6.93 s. Second hit 34.13 s on "The second hook holds".
- Audio: voice −17.4 dB vs music under him −24.6 dB (7.2 dB, inside 6-9 ✓, music gain 1.45); gaps −20.6 dB; −14.3 LUFS integrated. Not listened to by ear.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Hyundai, Honda, Volvo, Mazda manuals; 49 CFR 571.113; NHTSA letter; Cars.com; NPR). Left out: aerodynamics of why it lifts, "most
  bonnets", MOT. On screen: no brands (generic cars); Tesla is named only in the description's answer. Accuracy 10.
- Monetisation checklist: 66.1 s ✓; distinct from ep29-ep31 ✓; original researched script, on-screen sources + description ✓; synthesised music and SFX, no logos ✓; nobody hurt (a knock against
  the glass, they brake and pull over) ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: a bonnet flying up and smashing onto the windscreen at speed, with two faces right behind it, is a fear most drivers have had. Weak spots: the boxy toy car (readable
but plain), the side-on studio shots are a little empty, and the law card/recall stretch (b18-b21) is the least visual part.
Kit: beat_music.py drums 'gallop', lead 'brass', fx 'road', 'slam', 'skid', 'latch'. ep32 scene.js kits: `Car` (extruded low-poly hatchback with glasshouse, interior, seats, wheel, lights, hinged
bonnet with striker + safety hook, slam panel + jaw, engine bay, x-ray and `cut` cutaway modes), seated Fig `seat()`, motorway set (lanes, barriers, instanced trees, lamp posts, traffic both ways),
mint studio, home drive with brick house, car park row, 2D cracks()/impact()/wind()/speedo()/lawCard()/tick()/cross().

## ep33 Why does your office chair have five legs? — 2026-12-29 12:41 run (music-hook #6)
HOOK LAB / account analysis first (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. Monday's three music-hook reels are settled and all stalled: ep29 240 views / 47.0 % skip / 13.0 s, ep30 187 / 34.1 % / 10.3 s, ep31 230 / 37.8 % / 16.4 s, 0 likes each (16-24 h). ep28
   (7.5 s drop) 1,226 / 25.7 % / 27.1 s; old format 26.7 % / 25.1 s. The ~6 s drop has now lost three times out of three, so it is dropped: ep33 goes back to 7.2 s. (Skip is decided early,
   so the first line / frame 0 is still the bigger suspect: ep32's question-first test continues and is judged on ep32-ep34.)
2. ep32 (question first line) had 0 views at 10 minutes: no read yet. A whole day stalling in every slot remains possible distribution trouble; flagged in schedule.md, judged on ep32-ep34.
3. YouTube: Windsor still has no Short newer than ep25 (lag), so no music-hook retention yet; the ep25 curve (biggest loss at the slogan/logo card) stands. The new INNOVATION.md evidence
   (fizzy bottles: steady fall 8-20 s, steepest 16-19.5 s in the explanation) points at the middle, so ep33 tells the middle as tests (lean test, plan diagrams, lab push test) with no history.
ONE MAIN CHANGE in the hook: DROP TIME back to 7.2 s (4 bars at 133 BPM). Logged in hooks.json + experiments.json (written after the build: INNOVATION.md appeared at 13:01 mid-build).
Topic test: pass ("four legs tip because the edge behind you is only 71 % of the way out, and the seat swivels so a gap always ends up behind you; five pushes it to 81 %"). Topic 7.5/10 (everyone
sits on one; most think 'stability' vaguely, nobody knows the gap/swivel reason or the push test). Hook score before writing 8/10 (someone tipping back in an office is a fear everyone has had;
coffee knocked over a colleague at 0.3 s).
OWNER LIVE 13:13 (after watching ep32): "the detail on the stuff is so bad ... one plank of bonnet ... add as much detail as you can" and the music "you can barely hear it ... not even that
catchy ... the beat drop sucks". He is right: the ep32 bonnet was an extruded slab and I passed it. Applied to ep33 before the full render (the first render was stopped): chairs rebuilt
(padded seat + back with piping, curved back on a shell, T-armrests, mechanism + lever, gas-lift bellows, ribbed tapered legs, twin-wheel castors), office props everywhere (keyboards with keys,
mice + mats, phones, paper stacks, pen pots, sticky notes, monitors with UI, pedestals, cables, pictures, clock, notice board, ceiling grid, water cooler); music now 4.6 dB under the voice
(was 7.2), a repeating one-bar riff + counter-line, and `punch` (kick sub, sub-drop, bigger boom/crash): music alone jumps ~9.5 dB at the drop. Default in PLAYBOOK from now on.
Format: hook over the A-minor pre-drop (marimba riff, chair creak, knock + splash at 0.3 s) → black 5.16-5.28 → calm five-legged office "On five? You stay up." (ends 6.71 s) → DROP 7.20 s exactly on
the cut to the bright peach studio (flash), narrator silent 6.71-7.74 s; one shot per bar at 133 BPM with NEW 'skip' drums + NEW 'marimba' lead; quiet dip bars 19-21 (dim lab: disks stacked,
push, creak) → second drop 39.6 s "It must not tip." (NO TIP); rule cards (BIFMA, OSHA, DoD), six legs + 3/4/5/6 line-up, don't lean back; slogan + logo; question last, alone, held 3.9 s.
Distinct from ep30-ep32: office / peach studio / grey lab (vs garden, party, motorway); A minor / skip / marimba / 133 BPM (vs Cm four piano 124, Gm break pluck 120, F#m gallop brass 112.5);
plan-view geometry graphics are new to the channel.
Quality gate (4 still rounds, then the full render; final frames every 0.5 s for 0-8 s and 63.4-68.4 s, every 3 s between — all viewed):
- Drop check: hook ends 6.71 s, black 5.16-5.28 and 7.10-7.17, cut + flash + hit 7.20 s, next line 7.74 s. Second hit 39.6 s on "It must not tip." (line starts 39.69).
- Frame 0: the man already tipping back with arms up and feet in the air, the passer-by right behind him with the mug, colleagues moving: drama + people from frame 0 ✓. Hit at 0.3 s ✓.
- Captions fit 900 px and clear the Shorts UI; question block raised to 1330 ✓. Nobody shown hurt (a knocked mug and a splash; we cut before he lands) ✓.
- Audio: voice −17.3 dB vs music under him −21.9 dB (4.6 dB: the owner's new 4-6 target, outside the task's older 6-9 on purpose); gaps −21.4 dB; final −14 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (OSHA, DoD EWG, US Army PHC, Laughing Squid/Rabbit Hole, Engines of Our Ingenuity, Flexispot, BIFMA X5.1 report, US 6,626,404,
  Emory EHSO; geometry checked by hand: cos 60/45/36/30). Left out: any date for the switch to five legs (only a second-hand patent mention), injury statistics. Accuracy 10.
- Monetisation checklist: 68.4 s ✓; distinct from ep30-ep32 ✓; original researched script, sources on screen + in the description ✓; synthesised music/SFX, generic screens, no logos ✓; YouTube
  made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 8 (big step up in detail), pacing 8, ending 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: a man going over backwards in his chair while knocking a colleague's coffee is instantly readable. Weak spots: the hook teeters longer than a real chair would (cartoon
timing), the Figs are still simple next to the new chairs, the swivel diagrams are abstract, and the outer skeleton (hook / studio / dim dip / cards / calm ending) is close to ep32's: the next
episode should change the structure after the drop (INNOVATION.md).
Kit: beat_music.py drums 'skip', lead 'marimba', `punch` (kick sub + sub-drop), fx 'creak', 'splash', 'clunk'; beat_mix.py lighter ducking (4-6 dB target). ep33 scene.js kits: detailed `Chair`
(n legs, morphing legs, tip over the support edge in any direction, swivel, recline, edge()), seated `sit()` with flail/kick, detailed office desks + room, peach studio, BIFMA test lab with disks
and ram, 2D poly()/reach()/edgeArrow()/ghostSeat()/plumb()/card()/pct()/gauge().

## ep34 Why do tall buildings have revolving doors? — 2026-12-29 15:41 run (music-hook #7, first full INNOVATION.md episode)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube curves (newest with data are still old-format; music-hook Shorts not in Windsor yet): ep24 padlock (66.8 s) holds ~1.05 to 5 s, then slides 1.02 -> 0.64 between 5.3 and 20 s, all inside
   the time-lapse REWIND explanation (s1 end + s2), steepest 6-10.7 s; a second big loss 50-60 s (0.34 -> 0.12) across the side-by-side comparison + slogan/end card. ep23 silos (75 s): steady
   slide 5-15 s, a sharp step 37.5-40.5 s (0.59 -> 0.50) inside the 1977 HISTORY scene (s7), and 64-67 s (0.36 -> 0.24) at the slogan/end. ep25 (09:47 read): biggest loss at the slogan/logo card.
   On three videos: people leave during the slow explanation straight after the hook, in long history beats, and when the slogan says it is over.
2. Instagram: ep32 (question as the first line) reached 1,116 views / skip 22.0 % / avg 25.1 s in ~3 h, the old format's level, after ep29-31 stalled at ~200 / 34-47 %. First data point FOR the
   question-first line; also proves Monday's stall was not 3 a day (same slots, same frequency). ep33 (17:00) not readable yet.
3. Benchmarks: not refreshed (today's entry exists; 3-day rule), so no new outside pattern; used the owner's INNOVATION ideas (answer by 15 s; a wrong answer busted).
LESSONS APPLIED: (a) the story after the drop is a quiz with two busted guesses, the surprising answer lands by 17.6 s (vs ~25 s+ on recent episodes); (b) no history block in the middle: the 1888
patent is one busted guess and the 1942 fire is one card after the slogan; (c) the slogan + logo moved to the middle (39 s), so the end is a stat straight into the question.
EXPERIMENT (logged in experiments.json before building): WRONG GUESSES BUSTED + SLOGAN IN THE MIDDLE. Also different from ep33: winter night city + x-ray tower (vs office/peach/lab), vertical crane
camera up the tower, guess cards + NOPE/CLOSER stamps + air-flow particles + plan view, B minor 138.5 BPM with NEW 'twostep' drums + NEW 'square' lead, ending without the slogan, hook staging a
public building in a gale. Sameness test on stills (log/sheets/ep34.jpg vs ep33.jpg): pass.
Topic test: pass ("revolving doors are there because a tall tower in winter is a chimney that sucks freezing air in at the bottom, sometimes harder than you can push a door"). Topic 8/10.
Hook score before writing 7.5/10 (a gale through a lobby, a door slamming onto a courier's parcels, a leaflet in a face; honest 'imagine').
Quality gate (4 still rounds, then the full render; re-rendered b04-b06 + b27-b28 after the first stills check; final frames every 0.5 s for 0-8 s and 66-70.5 s, every 3 s between — all viewed):
- Fixed before/while rendering: snowflakes and air particles passing the lens showed as giant hexagons (now culled near the camera, updated after the camera is set); street shots looked away from
  the walkers (vertical frames are only ~29° wide: re-aimed along the pavement); the x-ray tower was hidden behind the city (front-quadrant blocks capped at 24 m); plan views were too close and had
  transom bars across them; the drop shot (b04) was the same framing as the calm shot before it → new low, bright, golden reverse angle so the drop lands on a clearly new picture.
- Drop check: hook ends 6.62 s, black 5.04-5.12 and 6.83-6.90, cut + flash + hit 6.93 s, next line 7.45 s. Second hit 46.8 s on "Push hard, and the wings fold flat" (BOOK-FOLD).
- Frame 0: the courier in the doorway with three parcels, snow streaming past people already moving; the door hits the parcels at 0.3 s (impact burst, shake). Nobody shown hurt.
- Captions within 900 px; the question block sits above y 1350, alone, held 2.9 s after he stops.
- Audio: voice −17.3 dB vs music under him −23.4 dB = 6.1 dB (meets both the routine's 6-9 and the owner's newer 4-6 at the shared edge); music alone jumps −21.3 → −11.1 dB at the drop;
  final −14 LUFS two-pass. Not listened to by ear ("M I T" is spelt out for the voice).
- Facts: every spoken/on-screen fact in sources.md with ≥2 sources (Energy Vanguard, NRC CBD 107, WBEZ, Wikipedia x2, BNP Media/Boon Edam, MIT Facilities, Slate). The hook's gale is an honest
  "imagine". Accuracy 10.
- Monetisation checklist: 71.1 s ✓ (62-85); clearly distinct from ep31-ep33 ✓; original researched script, sources on screen + description ✓; synthesised music/SFX, generic "TOWER ONE", no logos
  or real brands ✓; the 1942 fire is a text card only (no people, no flames) ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 8, pacing 8, ending 7, freshness 9, accuracy 10 → PASS.
Would I stop scrolling? Yes: snow and leaflets blasting into a lobby and a door slamming onto someone's parcels reads in a second. Weak spots: frame 0 is busy and its lower third is a dark mat; the
x-ray chimney is clear but small on a phone; the fire dip's smoke barely reads; the plan view still shows the facade line as a dark band; 71 s is at the long end.
Kit: beat_music.py drums 'twostep' (swung hats), lead 'square', fx 'gale'. ep34 scene.js kits: `Revolver` (4-wing revolving door with curved drum walls, brass posts/rails, canopy + downlights,
push bars, `set(th, fold)` with book-fold), `swingDoor()`, glass tower lobby (lifts with indicators, reception desk, turnstiles, columns, plants, leaflet stand, directory), solid curtain-wall tower +
x-ray version (slabs, core, lift cars), snowy street (kerb, snow banks, bollards, lamp posts with lights, bus shelter, shopfronts) + instanced night city, instanced snow with gale streaming through a
gap, `airX()` stack-effect particles, `airDoor()` draught particles, `through()` people walking round a revolving door in step with the wings, scarf/beanie/coat/hi-vis add-ons for Fig.

## ep35 Why does your seatbelt lock? — 2026-12-30 09:41 run (FIRST STORY-STYLE episode, music-hook #8)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube: the first music-hook Short now has a curve. ep28 microwave (70.9 s, 1,127 views, 56.5 % avg): holds 1.10+ to 4 s, then the steepest fall of the video 0.93 -> 0.78 between 9.2 and 11.3 s,
   2-4 s after the 7.47 s drop, on the textbook lines "Inside, a magnetron fires microwaves. They shake the water in your food" over the x-ray lab; then a steady slide to 0.55 by half way; a last step
   at 65 s when the question starts. Same lesson as the old-format curves: people leave the moment the story turns into a lecture.
2. Instagram (13-21 h): ep32 bonnet 1,161 / skip 22.6 % / 26.8 s; ep33 chair 958 / 28.1 % / 21.6 s; ep34 revolving doors 192 / 33.7 % / 20.6 s. Owned objects hold ~1k; the two public-building topics
   (escalator, revolving doors) both stalled at ~200. ep34's quiz structure can't be judged apart from its topic yet.
3. Benchmarks: not refreshed (3-day rule). The owner's reference (STORY_STYLE.md, approved sample) is the pattern applied.
LESSONS APPLIED: (a) no lecture after the drop: every fact is the thing holding her during one emergency stop (pendulum, pawl, second lock), with a distance tracker as the reason to keep watching;
(b) owned object (your car's belt) after two public-building stalls; (c) the question sits over the loop back to the opening set, so the end doesn't feel like an end card.
EXPERIMENT (logged before building): one emergency stop told in slow motion, story style, macro cuts inside the reel, live distance tracker. Also different from ep34: cine look, words at the top,
night rain road + macro, F# minor 109 BPM half-time piano, slogan on the second drop, 63.8 s. Sameness test on stills: PASS (log/sheets/ep35.jpg).
Topic test: pass ("your belt doesn't feel you pull it; a tiny weight inside feels the CAR brake, and that's why it jams on a steep drive"). Topic 8/10. Hook score before writing 8/10 (a driver thrown
forward, bag and coffee hitting her, an honest 'imagine').
Quality gate (4 still rounds, full render, then 6 shots re-rendered and spliced; final frames every 0.5 s for 0-8 s and 58.8-63.7 s, every 3 s between — all viewed):
- Fixed before the render: hook camera showed her back (moved to a front 3/4); POV shots rendered the inside of her head (she is hidden in POV shots); the lorry read pink (the kit's rim lights sit behind
  the subject, but our cameras look forward: moved them to the sides); a foot-on-pedal close-up was unreadable (replaced by her car's own brake lights flaring); x-ray shot reframed until the glowing
  belt clearly runs down the pillar into the reel; a stray plate hid the second-lock arm; the steep drive had a flat ground (now tilted).
- Fixed after the full render (re-rendered 13 s): the tracker said 0.9 m while he says "three metres" (now 3 / 2 / 1 exactly on the words); words of the calm shot hung over the drop shot; a face close
  that pushed into the lens at 2 s.
- Frame 0: her already thrown forward with the slack belt, words complete; the bag hits her arm and the coffee bursts at 0.3 s. Nobody hurt: black at 2.85-3.25 s before the wheel.
- Drop: speech ends 5.9 s, black 6.42-6.6 s, cut + drop 6.6 s on the brake lights, next words 7.11 s. Music alone -19.8 -> -10.0 dB at the drop; second drop 44.0 s on "She stops".
- Words: top, building line by line, auto-fit to 940 px; the question block alone and held 2.6 s after he stops (61.2 -> 63.8 s). The tracker sits in the bottom strip like the approved sample.
- Audio: voice -17.3 dB vs music under him -23.7 dB = 6.4 dB (routine 6-9 ✓, owner's 4-6 just above); final two-pass -14 LUFS. Not listened to by ear.
- Facts: pendulum + pawl + ratchet, centrifugal second lock, "almost instantly", tilt on a steep incline, pendulum back to rest — each from ≥2 of HowStuffWorks / EngineerFix / ScienceInsights; 1959
  (description only) from Volvo Group + History.com. The driver and the stop are invented and framed as "imagine" / a story. Accuracy 10.
- Monetisation checklist: 63.8 s ✓; clearly distinct from ep32-ep34 ✓; original researched script, sources in the description ✓; synthesised music, no logos/brands (plain lorry, generic car) ✓;
  nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7 (big look upgrade; the car and lorry models are still simple and two macro shots are abstract), pacing 8, ending 7, freshness 9, accuracy 10 → PASS.
Would I stop scrolling? Yes: a woman flying out of her seat under "IMAGINE YOUR BELT DIDN'T LOCK" reads in a second. Weak spots: the car looks boxy next to the hero; the second-drop shot is a bit
washed out by the headlights; hair still looks like tubes; 1.5-2.2 s is a very close face.
Kit: ep35 scene.js — `ribbon()` (flat belt/strap through any points, rebuilt per frame), seated-driver `pose()` with lean/fly/brace and a belt that follows her shoulder, car with cutaway door + wipers +
interior (dash dials, wheel, seats, cup, bag, B-pillar reel + D-ring), wet night road with scrolling dashes/lamps, brake-light reflections and rain that skips the cabin, plain lorry with flaring brake lights,
macro inertia reel (toothed ratchet, pawl, pendulum, centrifugal arm, sparks, tilt), distance `tracker()`, logo `stamp()` for the cine kit, `splash()` droplets.

## ep36 Why do plane oxygen masks run out so fast? — 2026-12-30 12:41 run (STORY STYLE #2, split-screen race, music-hook #9)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube: Windsor still only has data to ~28 Dec, so no music-hook Short after ep28 and no story-style Short has a curve. Read one more old-format curve, ep27 food cans (76 s, 1,162 views,
   52 % avg): holds ~1.06 to 5 s, then 1.04 -> 0.73 between 5.3 and 15.2 s, steepest 11.4-13.7 s, in s2 "The cause? Food cans are sealed with the air pushed out..." (the lecture right after the hook);
   a slow slide through the middle; the sharpest step 0.37 -> 0.19 at 61.6-66.2 s on "Smooth caves in. Ridges hold. It's built like that for a reason." into the question. Five curves now agree
   (ep23/24/25/27/28): the lecture after the hook and the slogan-as-ending are where people go.
2. Instagram (~16-20 h): ep33 chair 971 / skip 28.3 % / 21.5 s; ep34 revolving doors 196 / 33.1 % / 21.2 s (settled, stalled). ep35 seatbelt (story style #1) went out at 12:34: no data yet.
   Followers 8. Benchmarks not refreshed (3-day rule; next on 1 Jan).
LESSONS APPLIED: (a) no "the cause?" lecture: the first story shot is her pulling the mask, and every fact is something happening to her or the pilots; the surprising answer is complete by 24.7 s;
(b) the slogan sits on the second drop at 49.5 s with two more story beats after it, then the question, so "built like that" no longer means "it's over"; (c) a live tracker (altitude) again, but as a RACE
against the canister, so there is a reason to watch to the end.
EXPERIMENT (logged before building): SPLIT-SCREEN RACE (cabin / cockpit / diving plane at once, one altitude tracker to a green 10,000 ft line). Also different from ep35: bright cold-blue cabin +
golden-hour sky (vs wet red/teal night road), an ensemble of 12 passengers + 2 pilots (vs one driver), cockpit + exterior chase cameras, C minor 120 BPM with NEW 'stomp' drums + NEW 'glass' lead,
ending on the plane cruising into the sunset (no loop). Sameness test on stills: PASS (log/sheets/ep36.jpg). WILDCARD counting starts at ep34: ep37 must be a never-made format.
Topic test: pass ("the masks only last minutes on purpose: the pilots are already diving to air you can breathe; the flat bag and the burning smell are normal"). Topic 8/10. Hook score before writing 8/10
(a whole cabin in fog with masks falling onto people, an honest "imagine").
Quality gate (3 still rounds, full render ~34 min, then 3 ranges re-rendered and spliced; final frames every 0.5 s for 0-8.5 s and 59-64 s, every 3 s between, plus the dive shot — all viewed):
- Fixed before the render: faces washed out (key light moved back to ~4 m), row-0 passenger and an empty seat filling frame 0, cameras inside seat backs (3 shots), pilots outside the narrow vertical frame
  (seats moved in, camera back), the drop shot unreadable (now her yanking the mask down, the mask following her hand), canister split framing, the plane too close.
- Fixed after the full render (re-rendered 2.7-7.6 s, 19.9-22.6 s, 56.6-64 s): "MINUTES." sat over her forehead (reframed lower); a cloud whited out the first frames of the dive shot (clouds now culled near
  the camera, camera set before the clouds); clouds popping behind the question (slower, lower). ACCURACY fix: "The cabin loses its air" / tracker "NO AIR" overstated a decompression (the air thins,
  it isn't gone): re-voiced as "The cabin loses pressure." and the tracker reads "THIN AIR".
- Frame 0: the cabin already in fog, papers flying, masks falling, every passenger with arms up / shielding; a mask hits in front of her face at 0.3 s (burst, shake). Nobody hurt.
- Drop: hook speech ends 7.36 s, black 7.45-8.0 s (-29.5 dB), cut + drop 8.0 s on her pulling the mask (-14.4 dB), next words 8.46 s. Music alone -19.5 -> -8.6 dB at the drop. Second drop 46.0 s.
- Words: top, building line by line, auto-fit to 940 px; the question block alone and held 3.6 s after he stops (60.4 -> 64.0 s). Altitude tracker in the bottom strip like ep35.
- Audio: voice -17.3 dB vs music under him -23.8 dB = 6.5 dB (routine 6-9 ✓); final -14.0 LUFS integrated. Not listened to by ear.
- Facts: each spoken fact with ≥2 sources in sources.md (SKYbrary, Wikipedia, Gizmodo, Ask the Captain, Yahoo/T+L, Flight Safety Foundation/FAA, UBC). "Only minutes" is the wording all four duration
  sources support (they give 10-14, 12-20 and 15+ min). The flight and passengers are invented and framed with "Imagine"; the altitude tracker compresses time and never states a duration. Accuracy 10.
- Monetisation checklist: 64.0 s ✓; clearly distinct from ep33-ep35 ✓; original researched script, sources in the description ✓; synthesised music, a generic white/blue airliner with no name or
  logo ✓; nobody injured (the man only gets drowsy, then breathes) ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7 (cabin, crowd and cockpit read well; the cockpit-from-behind shot shows mostly the backs of two heads, the canister is abstract, hair still tube-like), pacing 8,
ending 7, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Yes: a whole cabin in fog with masks dropping onto people under "IMAGINE THIS AT 35,000 FEET" reads instantly. Weak spots: the first 2 s are busy (papers, masks, arms) and the
mask hit is small; the pilots are only seen from behind in their main shot; the drop frame is very bright for a few frames.
Kit: beat_music.py drums 'stomp', lead 'glass', fx 'decomp'. ep36 scene.js kits: airliner cabin (curved fuselage, bins, windows, 3+3 seats with screens, PSU hatches), dangling oxygen masks with drop +
swing + `hold` (follows a hand), face masks parented to any Hero's head, seated `seat()` poses (rest/up/flail/shield/face/pull/help/fumble/thumb/laugh), cabin fog, flying papers, cockpit (panel with live
canvas PFD + altitude, yokes, seats, two pilots), exterior airliner (lathe fuselage, wings, engines, fin, window rows) + instanced clouds with camera cull, cutaway chemical oxygen generator (burn front,
firing pin, O2 particles along a tube), altitude tracker with a green target line.

## ep37 Why do car side windows shatter into cubes? — 2026-12-30 15:41 run (WILDCARD: first-person survival game, music-hook #10)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube: still no Short after ep28 with data (Windsor data to ~28 Dec), so the newest curve is still ep28 microwave: steepest fall 9.2-11.3 s, 2-4 s after the drop, on lecture lines. Not re-read (no new data).
2. Instagram: ep35 seatbelt (story style #1, 12:30 today) at ~3 h: 181 views / skip 28.7 % / avg watch 11.9 s. The skip is normal, so the hook works; the watch time is the lowest since ep30, i.e. people
   leave within ~5 s of the 6.6 s drop, in the first story shots (brake lights, her foot, her face). One 3-hour read is thin, but it points the same way as every YouTube curve: the seconds right after the
   drop are where we lose people. Tuesday settled: bonnet 1,161, chair 1,001, revolving doors 218. Followers 8.
3. Benchmarks: not refreshed (3-day rule; next on 1 Jan).
LESSONS APPLIED: (a) give the viewer something to DO right after the drop: the first story shot asks them a question with two buttons and a countdown, so the seconds after the drop are a game, not a scene;
(b) the surprising answer IS the right choice (windscreen built to hold you in, side glass built to burst so you get out), landing on the second drop at 40 s, with the slogan and a twist after it;
(c) the comment ask is an action with a one-word answer about the viewer's own car (go check the label: laminated or tempered?).
EXPERIMENT (logged before building): WILDCARD "YOU'RE IN THE SEAT": first-person camera at the key moments, three timed A/B choices with a 3-2-1 ring, wrong pick played out first, a WATER LEVEL tracker.
Also different from ep36: brown river in daylight (vs cold-blue cabin), POV + front-through-the-windscreen + waterline cameras, 90 BPM 'clock' drums + 'kalimba' lead (NEW), two people (vs ensemble), ending on a
parked car's window label (vs plane into sunset). Sameness test on stills: PASS (log/sheets/ep37.jpg).
Topic test: pass ("your windscreen is built NOT to break, your side windows are built TO break, both on purpose"). Topic 8/10. Hook score before writing 8/10 (a car going into a river with water hitting both of
them, an honest "imagine"). Topic choice note: a second car topic in three episodes (ep35 seatbelt), accepted because the setting, format and danger are different; avoid a third.
Quality gate (6 still rounds, full render ~20 min, then 0-2.33 s re-rendered and spliced; final frames every 0.5 s for 0-8.5 s and 59-63.9 s, every 3 s between — all viewed):
- Fixed before the render: the river did not read as water (flat beige; now a streaked, scrolling texture with a sky reflection), droplets looked like beige balls (now small, glassy streaks along their path),
  many first-person shots were unreadable (camera in the door panel, behind seat backs, inside the head): rebuilt as front-through-the-windscreen, back-seat and outside-at-the-waterline shots that read, keeping
  first person for the wheel, the tool and the windscreen hit; the bank people stood inside the bank; the street camera was behind a wall; words over faces in the window shots (re-aimed).
- Fixed after the full render: 0.5-2.3 s was nearly static with no water hitting anyone (now water floods over the bonnet, two arcs of spray hit the windscreen and a jet from the dash hits both of them, both
  keep moving).
- Frame 0: the red car nose-down in the river, spray bursting, both people inside with arms up. Words complete on frame 0. Nobody hurt.
- Drop: hook speech ends 7.12 s, black 7.7-8.0 s, cut + drop 8.0 s on first person (hands on the wheel) with choice 1, next words 8.49 s. Music alone -24.8 -> -13.4 dB at the drop. Second drop 40.0 s on the burst.
- Words: top, auto-fit to 940 px; choice buttons x 60-990 above the tracker; the question block alone (no buttons, no tracker) held 4.7 s after he stops (59.3 -> 64.0 s).
- Audio: voice -17.4 dB vs music under him -23.6 dB = 6.2 dB (routine 6-9 ✓; owner's 4-6 just above); final -14.1 LUFS integrated. Not listened to by ear.
- Facts: each spoken fact with ≥2 sources in sources.md (Jalopnik, HowStuffWorks, NPR, Arnold Clark, Kids and Car Safety, AAA, Cars.com). The car, river and people are invented and framed with "Imagine".
  "The windscreen won't break" in the hook is what a fist/escape tool meets (laminated glass cracks but stays in one piece), and the story says so at 28 s ("It cracks, but it holds"). Accuracy 10.
- Monetisation checklist: 64.0 s ✓; clearly distinct from ep34-ep36 ✓; original researched script, sources in the description ✓; synthesised music, a generic badge-less car, an invented window label ✓;
  nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 7 (water hitting both from frame 0, readable car-in-river, but toy-like and busy), clarity 8 (the A/B game makes the logic obvious), visuals 6 (two murky beats: the dead window button and the
dip; simple car; the people read less polished than ep35/36), pacing 8, ending 7, freshness 9, accuracy 10 → PASS.
Would I stop scrolling? Probably: "IMAGINE YOUR CAR GOES INTO A RIVER" over water smashing into a car with two people inside reads at once, and the buttons ask me to play. Weak spots: interior shots are
dimmer than the cabin of ep36; the people are smaller than in ep35/36's close-ups; the crash-hall shot is very brief.
Kit: beat_music.py drums 'clock' (ticking 16th rims + syncopated kick), lead 'kalimba', fx 'river' (water pouring in, stops dead) and 'crack' (laminated glass crazing). ep37 scene.js kits: `buildCar()` (car as a
function: mirrors, grille, plate, arches, door switch panel + LED, buckle, phone, escape-tool pocket, side panes per side, `crackTex()` crack web on any pane, cabin water surface), `Spray()` streak droplets,
`shatter()` tempered pane bursting into ~420 rounded cubes, POV `Arm()` (sleeve + hand placed by two points) and `POV` camera parented to the car, `riverSet()` scrolling river with sky-reflection water,
pressure arrows, exploded laminated layers, crash hall + dummy, street at dusk with an etched glass label, choice `cards()` with a 3-2-1 ring, WATER LEVEL `tracker()`.

## ep38 Why do roller coasters click? — 2026-12-31 09:41 run (FIRST HYBRID: 3D detailed riders + blueprint cut-ins)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube ep29 escalator brushes (first YouTube curve of a music-hook episode after ep28): holds 1.11-1.17 to 4.6 s, then the steepest fall 1.11 -> 0.82 between 4.6 and 9.9 s, 0-4 s after the 6.0 s drop,
   on the explanation diagram ("Every step moves. The side wall doesn't."). Smaller steps on a statistic (17-19 s), a mechanism line (32-35 s) and the ending (57-60 s). Same leak as ep27/ep28: lecture after the drop.
2. Instagram: the three story-style episodes are the weakest of the run (207 / 134 / 45 views, avg watch 9.6-13.6 s, skip up to 45 %) against ep32/ep33 (1,161 / 1,015, 21-27 s). Verdicts: KILL for ep35-ep37.
3. Benchmarks: not refreshed (29 Dec entry; next on 1 Jan).
LESSONS APPLIED: (a) no lecture after the drop: the drop shot IS the answer (the latch catching the train); (b) the explanation is one continuous zoom with a counter that ticks with the beat instead of a list of
facts; (c) owner live: people far more detailed and always moving, and nothing in the hook that explains why.
OWNER DIRECTION mid-run (~10:00): told him in the chat what would change (hybrid like the chair video, detailed fluid riders, hook without the answer) and rebuilt: a blueprint-only version was already drawn,
so its diagrams became the cut-ins (with the cars shown empty as a cutaway) and the people moved to new 3D shots.
Topic test: pass ("the clicking isn't the chain, it's a ratchet waiting to catch you if the chain snaps"). Topic 8/10. Hook score before writing 8/10 (a train rolling backwards with screaming riders, framed "Imagine").
Quality gate (3D stills x6 rounds, 2D stills x4 rounds, full render, final frames every 0.5 s for 0-8 s and 57.7-62.2 s, every 3 s between, all viewed):
- Fixed before the render: track was invisible from side angles (instanced meshes culled + a track-table bug that put the hill 40 m away), station posts/roof blocked the wide shot (hidden for that shot),
  arms like "bunny ears" in 2D (now 3D riders), wheel-section labels off-screen, a stray line from text paths, the question's first line losing "honest:" (colour-prefix parser).
- Fixed after the full render (accuracy): "every lift hill" -> "the lift hill" (some lifts are cables or launches), "steel teeth/latch" -> "metal" (what the sources say), patents counter capped at 100+;
  visual drop/jam/snap moments re-timed to the re-voiced words; logo clipped to a circle.
- Frame 0: six riders screaming with arms up, chain just snapped (links flying by 0.4 s), the front rider's cap flies into the face of the rider behind at 0.36 s. Nobody hurt.
- Drop: hook speech ends 6.96 s, black 7.0-7.6 s, cut + drop 7.6 s on the bright blueprint catch, next word 8.13 s. Music alone -19.3 -> -9.1 dB at the drop. Second drop 39.9 s on the 1910 sheet.
- Captions: bottom pill, auto-fit 900 px, inside the safe area; the question block alone, held 2.7 s after he stops (60.0 -> 62.7 s).
- Audio: voice -17.3 dB vs music under him -23.6 dB = 6.3 dB (routine 6-9 ✓, owner's 4-6 just above); final -14.0 LUFS. Not listened to by ear.
- Facts: every spoken fact has 2 sources in sources.md (Wikipedia Lift hill, HowStuffWorks, EMSD Hong Kong, Lemelson-MIT, Wikipedia John A. Miller). The snapping chain is imagined and framed "Imagine".
- Monetisation checklist: 62.7 s ✓; distinct from ep35-ep37 in look and structure ✓; original researched script, sources in the description ✓; synthesised music, invented park and cars ✓; nobody injured ✓;
  YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 8 (detailed riders and a real park; the quiet dip is sparse), pacing 7, ending 7, freshness 9, accuracy 10 → PASS.
Would I stop scrolling? Yes: a coaster rolling backwards with screaming faces from the first frame, and the drop pays it off at once.
Kit: beat_music.py drums 'ratchet' (metal clack on every eighth), fx 'clack', 'snap', 'rollback'. ep38 kits: lowpoly/scene.js `Rider` (detailed seated/standing person with ride()/stand() layered-noise
motion, blink, expressions), coaster track on an integrated pitch table (`tp()`, `place()`), `buildCar()`, instanced chain with a snap, theme park + station + Ferris wheel; render.py composites 3D frames
(f3d/) under cairo captions, blueprint cut-ins (zoom with counter, test log, 1910 sheet, upstop-wheel section).

## ep39 How does the petrol pump know your tank is full? — 2026-12-31 12:41 run (HYBRID #2: myths busted after the drop)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube: no new curve. Windsor's newest Short with data is still ep29 (cache to ~29 Dec; force_refresh is not in the plan). ep27/ep28/ep29 all fall hardest 0-4 s after the drop, on an explanation.
   Not estimated further.
2. Instagram: story-style trio settled at 56-210 views (avg watch 9.5-13.4 s); ep32/ep33 (owned object, question-led) 1,015-1,161. ep38 (hybrid #1) posted at 12:32, no data yet.
3. Benchmarks: not refreshed (29 Dec; next on 1 Jan).
LESSONS APPLIED: (a) the moment after the drop must give the viewer something to DO: two popular wrong answers are put up and busted on screen (guess along), the real answer lands at 19.8 s;
(b) a question people already ask about a thing nearly everyone uses (the pump clicking off), as ep32/ep33's winners did; (c) owner 31 Dec: hybrid look, detailed always-moving people, no reason in the hook.
Topic test: pass ("it's not a sensor, it's a tiny hole at the tip that stops breathing when the petrol covers it"). Topic 8/10. Hook score before writing 8/10 (petrol gushing over people's shoes, everyone moving).
Quality gate (3D stills x3 rounds, 2D stills x2 rounds, full render, final frames every 0.5 s for 0-8 s and 58-63 s, every 3 s between, plus key frames, all viewed):
- Fixed before the render: two cameras on the wrong side of the car / inside an island (empty beige frames), the nozzle 60 % too big, the question camera inside the driver's head, droplets reading as pebbles,
  dark stroke making highlighted caption words muddy, the tank in the dip sitting under the captions, an empty 1.3 s in MYTH 02.
- Fixed after the full render: "over his shoes" was spoken over the woman's shot -> "over everyone's shoes"; hook shortened ("across the forecourt") so it ends 0.42 s before the drop;
  the pump display ticking behind the question showed through the words -> background blurred to a glow so the question is alone.
- Frame 0: petrol already gushing past the nozzle, driver on his phone with a puddle forming at his feet; the splash hits his trainers at 0.3 s and he jumps back. Nobody hurt.
- Drop: hook speech ends 6.78 s, black 6.85-7.2 s, cut + drop 7.2 s on the MYTH 01 blueprint, next word 7.61 s. Second drop 34.2 s on the handle cutaway; no speech over either.
- Captions: highlighter style, auto-fit 900 px, y 1420, inside the safe area; the question block alone, held 4.7 s after he stops (58.3 -> 63.0 s).
- Audio: voice -17.4 dB vs music under him -23.4 dB = 6.0 dB (task 6-9 ✓, owner's 4-6 ✓ at the edge); final -14.4 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources in sources.md (HowStuffWorks, Mental Floss, Hagerty, Science ABC, US patent 5,067,533). Not used: the 1939 Richard Corson story (only one source).
  The overflowing pump is imagined and framed "Imagine". Prices on the pump display are invented, no claim is made about them.
- Monetisation checklist: 63.0 s ✓; distinct from ep36-ep38 in structure and palette ✓; original researched script, sources in the description ✓; synthesised music, invented forecourt with no brand ✓;
  nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Scores: hook 8, clarity 8, visuals 7 (people and forecourt good; blueprint parts plainer than ep38's), pacing 8, ending 7, freshness 7, accuracy 10 → PASS.
Would I stop scrolling? Yes: petrol pouring over someone's trainers in the first second, and "most people think it's a sensor... busted" gives a reason to stay.
Honest doubt: the handle cutaway (latch/trigger) is a simplified schematic; it reads with the labels, not on its own.
Kit: ep39 lowpoly/scene.js `act()` (standing/walking/phone/react pose for the ep38 Rider), detailed hatchback `buildCar()` with fuel flap, `nozzleMesh()`, `buildPump()` with a live canvas display
(`drawScreen()`), petrol pour/splash instanced drops, growing puddle chains, night forecourt + canopy + shop set; render.py `busted()` stamp, `card()` myth card, 2D nozzle drawing with zoom/scan/pipe/air,
tank gauges, handle cutaway, highlighter `caption()`, blurred 3D background behind the question.

## ep40 Why won't your washing machine door open? — 2026-12-31 15:41 run (HYBRID #3: TELESTRATOR REPLAY)
WHERE VIEWERS LEAVE / account analysis (Windsor IG builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube: no new curve (cache ~6 h, data to ~29 Dec; newest Short with data still ep29). ep27/ep28/ep29 all fall hardest 0-4 s after the drop, on an explanation. Not estimated further.
2. Instagram: ep38 (hybrid #1) 146 views / skip 33 % / 12.7 s at ~3 h, the same stall as the story-style trio. Across eps 28-38, the reels that opened on the curiosity question about the viewer's own
   object (ep32 bonnet, ep33 chair) reached 1,015-1,161; 'Imagine ...' / statement openers reached 61-268 in 7 of 8 (ep28 microwave the exception). Topic type matters too (public buildings 2 of 2 stalled).
3. Benchmarks: not refreshed (29 Dec; next on 1 Jan).
LESSONS (applied): (a) open on the question people already ask about a thing they own ('Why won't your washing machine door open?'), then 'Imagine ...' as the second line; (b) do not leave the exciting
moment at the drop: replay it and explain on top of it (telestrator ink over the 3D) before cutting to a diagram; (c) owned/everyday object, not a public building.
Topic test: pass ("the door is held by a metal strip that's been heated; you're waiting for it to cool"). Topic 8/10. Hook score before writing 8/10 (door bursting mid-spin, towel in a face, flood, everyone moving).
Topic choice: no NEXT teaser was owed. Fire-exit push bars were researched first (strong drama) and dropped: a public-building topic (stalled twice on IG) and a hook that edges towards a crowd crush.
Quality gate (3D stills x3 rounds, 2D stills x2 rounds, full render, final frames every 0.5 s for 0-8 s and 58.5-63 s, every 3 s between, plus a re-check after fixes, all viewed):
- Fixed before the render: the hook camera showed backs only (now the woman and man chat side-on, faces visible), the wait shot looked at her back and her raised arm (now beside the machine, facing us),
  the door close-up was blocked by her legs, an empty drum when the door opens (laundry added), the payoff camera too close, labels overlapping ('STRIP OF 2 METALS' / 'GROWS MORE'; 'SWITCH' / 'LOCK HOUSING'),
  the LOCKED stamp too close to the captions, captions too similar to ep38's dim-preview pill (now condensed uppercase word-by-word build).
- Fixed after the full render: the woman left the frame at 1-2 s in the first hook shot (camera pulled back, b00/b01/b04 re-rendered); the picture-in-picture covered her face in the wait (moved left).
- Frame 0: the door already bursting open with laundry and water flying, woman and man beside it; towel hits his face at 0.3 s, splash on her legs at 0.12 s. Nobody hurt.
- Drop: hook speech ends 6.7 s, black 6.9-7.47 s, cut + drop 7.47 s on the REWIND (new shot), next word 8.0 s. Second drop 42.93 s on the click/door close-up; no speech over either. Music alone -22.3 -> -11.8 dB at the drop.
- Captions: Anton uppercase, auto-fit 900 px, y 1450, inside the safe area; the question block alone over a blurred background, held 4.8 s after he stops (58.7 -> 63.5 s).
- Audio: voice -17.4 dB vs music under him -23.5 dB = 6.1 dB (task 6-9 ✓, owner's 4-6 just above); final -14.4 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources in sources.md (Whitegoods Help, AEG UK, LG UK, Beko UK, Coolblue). The burst door is imagined and framed "Imagine". 'Most machines' (not all) in the description.
- Monetisation checklist: 63.5 s ✓; distinct from ep37-ep39 in structure, setting and captions ✓; original researched script, sources in the description ✓; synthesised music, invented launderette and signs ✓;
  nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep40 6-still sheet (log/sheets/ep40.jpg) beside ep38/ep39: bright launderette, ink drawn over live 3D (never done before), uppercase captions; the blueprint cutaway section still
looks like ep39's cutaways (channel style the owner asked for). A stranger would see the same channel, not the same template. 
Scores: hook 8, clarity 8, visuals 8, pacing 8, ending 7, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Yes: a washing machine door blowing open in a busy launderette with a towel hitting someone in the face, under a question everyone has asked.
Honest doubts: the hook's first shot is wide, so faces are small; the bench man's raised-legs pose is a bit stiff; the replay's 'IF IT OPENS...' slow motion is short (1.8 s).
Kit: engine/beat/rider.js (Rider + act() + helpers folded into the kit, now used by ep38-ep40); beat_music.py fx 'spin' (drum whine), 'slap' (wet towel), 'rewind' (tape scrub);
ep40 lowpoly/scene.js: hookAt(Th) pattern (hook posed at any hook-time, so the same moment can be rewound and replayed in slow motion), telestrator ink helpers (inkCircle, inkArrow, inkLabel, spinArrows,
heat, badge, scan) drawn in the 3D overlay with proj(), buildWasher() (door with hinge, drum texture, display canvas, lock slot), flapping cloth(), launderette set; render.py lock() section, strip() bimetal, pip().

## ep41 Why is the British plug so big? — 2027-01-01 09:41 run (WILDCARD: countdown of secrets) → IG Fri 12:30, YouTube Fri 12:30
ACCOUNT ANALYSIS (Windsor builtlikethat_ig + YouTube 286774, Buffer):
1. YouTube curves, NEW this run. ep32 bonnet (66.1 s, 1,024 views, 33.9 %): flat ~1.03 to 4.6 s, then the steepest fall of any curve so far, 0.96 -> 0.60 between 5.3 s and 9.9 s, from the pre-drop line
   'The second one saves you' (the hook gave the answer away) through the 6.4 s drop into 'Bonnets like this open at the front...'; half gone by 13 s. ep31 champagne (64 s, 405 views, 73 %): 1.28 -> 0.94
   between 4.5 s and 9.6 s, again from the hook line that names the answer ('What stops them? Twisted wire.') through the first textbook line after the drop; a last step 0.59 -> 0.44 at 56-59 s before the question.
2. Instagram: the three hybrids (ep38-40) 112-164 views, skip 36-50 %, avg watch 7-12 s. ep40's question-first opener did not save its first seconds (50 % skip, NYE 21:00).
3. Benchmarks refreshed: ranked/numbered list titles are 2 of the 5 biggest seen; premise-in-a-few-words titles; older hits are 10-30 s (we can't: 62 s floor).
LESSONS (applied): (a) the hook names NO answer, not even a hint (both new curves fall hardest right after hook lines that named it, exactly what the owner said on 31 Dec); (b) the first shot after the
drop is an event with a person (he pulls the plug half out), not a textbook line; (c) give a reason to stay to the end: a numbered countdown with a 0/4 tracker and a payoff every ~8-10 s.
Topic test: pass ("it's big because it hides four safety tricks: sleeved pins, a longer earth pin that opens shutters, and a fuse in every plug because of the ring"). Topic 8/10 (a question people really ask,
UK-wide and well known abroad). Hook score before writing 8/10 (sparks at a man's fingers, a cable smoking under a woman's feet, everyone moving). No NEXT teaser was owed; ep41 was the planned WILDCARD.
Quality gate (3D stills x5 rounds, 2D stills x2 rounds, two full renders, final frames every 0.5 s for 0-8 s and 63.4-68 s, every 3 s between, plus full-size caption crops, all viewed):
- Fixed before the render: both arms flying up in the recoil (now the stung hand snaps to his chest), the hook camera missing the socket and then the man, a camera inside the coffee table and one inside the
  sofa, side-on plug macros that read as grey slabs (replaced by a blueprint section for secret 4 and a pins-up plug lying on the worktop for secret 3), giant macro-hand fingers, bubble-sphere smoke (now 2D wisps),
  the tracker running off the right edge and hard to read on bright 3D (moved left, dark backing), '?' boxes instead of ticks (font lacked the glyph: ticks drawn), the logo staying on into the payoff,
  frame-0 caption faded in (now fully on at frame 0), a weak frame-0 spark (bigger burst + glow).
- Fixed after the first full render: the engine's own captions ghosted faintly under ours in every 3D shot (L.caption disabled in setup; all 3D bars re-rendered).
- Frame 0: sparks burst at his fingers on the plug, caption 'Why is the British plug' fully on; he snaps back at 0.1 s; the armchair man startles. Nobody hurt.
- Drop: hook speech ends 7.43 s, 0.1 s gap, cut + drop 7.6 s onto the new medium shot (he pulls the plug), next word 8.06 s. Second drop 43.07 s on the fuse blowing; no speech over either.
  Music alone -19.8 -> -8.6 dB at the drop, -19.9 -> -8.7 dB at the second.
- Captions: slide-up Space Grotesk with a cyan ticker bar, auto-fit 880 px, y 1470, inside the safe area; checked at full size on six frames. Question block alone over the blurred room, held 4.7 s after he stops (63.7 -> 68.4 s).
- Audio: voice -17.3 dB vs music under him -23.5 dB = 6.2 dB (task 6-9 ✓, owner's 4-6 just above); final -14.3 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources in sources.md (Wikipedia BS 1363, Museum of Plugs and Sockets, IET, Drax; Maplin). Hedged where sources hedge: 'on most sockets' (shutters), 'most British sockets' (ring).
  'The plug dates from 1947' (not 'all this': the sleeves came in 1984). The trickless plug and the cooking cable are framed 'Imagine'; the step-on-a-plug beat is a joke, not a claim.
- Monetisation checklist: 68.4 s ✓; distinct from ep38-ep40 in structure (countdown), setting (night home), music, captions ✓; original researched script, sources in the description ✓; synthesised music,
  invented room, unbranded plug ✓; nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep41 6-still sheet (log/sheets/ep41.jpg) beside ep39/ep40: night home, SECRET N slams + 0/4 tracker, pins-up macro, exploded turntable, vote tiles. The blueprint sections are the channel look the owner
chose, so they rhyme with ep39/40 on purpose; a stranger would see the same channel, not the same template.
Scores: hook 7, clarity 8, visuals 7, pacing 8, ending 7, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Probably: sparks at a socket under 'Why is the British plug so big?', a question people already ask.
Honest doubts: the low shot of the smoking cable (2-4 s) reads weakly (her lifted feet, faint glow); people are still a bit stiff; the man's green top repeats ep40's man (different person, same colour);
a 3 s wordless stretch before the second drop is deliberate (the cable warming in the dark) but could lose a few.
Kit: beat_music.py NEW drums 'bap' (boom-bap, swung), lead 'rhodes', fx 'arc' (electrical crackle) and 'fuse' (cartridge pop). ep41 scene.js: buildPlug() (BS 1363 proportions, sleeved pins, fuse, coloured wires,
cover that lifts off for an exploded view), buildSocket() (double socket), buildBadPlug(), buildHand() (macro hand), kitchen-living room at night set, sparks(), smoke2D(); render.py: tracker() + slam()
(countdown overlay), slide-up caption(), vote-tile question(), sleeves()/shutters()/ring()/fuse() sections. IMPORTANT for every hybrid: set `L.caption = () => {}` in setup or the engine's captions ghost under render.py's.

## ep42 Why do matches only light on the box? — 2027-01-01 12:41 run (HYBRID: try-fail relay on the drop) → IG Fri 17:00, YouTube Fri 17:00
ACCOUNT ANALYSIS (Windsor builtlikethat_ig + YouTube 286774, Buffer): nothing new since 09:50 (YouTube cache still ends ~30 Dec, newest curves ep31/ep32; IG ep38-40 moved by ≤20 views; ep41 not yet read).
The leak stands: both newest curves fall hardest from the last hook line through the drop into the first textbook line (5-10 s); IG hybrids skip 36-50 %, avg 7-13 s.
LESSONS (applied): (a) the 6 s after the drop must be events with a person and a guess, not a lecture → a relay of four attempts, one per half bar, with a fail/pass scoreboard; (b) keep the hook free of any reason (the twist 'Once, they did.' is a promise);
(c) start the explanation from inside the exciting picture (the macro flame blooms into the blueprint) instead of cutting away.
Topic test: pass ('the match is only half the fire: the phosphorus lives on the box'). Topic 8/10 (a thing everyone owns, a question people really ask). Hook score before writing 8/10 (three flares hitting three people in 5 s, everyone moving). No NEXT teaser was owed.
Quality gate (3D stills x4 rounds, blueprint stills x2, one full render + one 2D-only fix round; final frames every 0.5 s 0-8 s and 59.8-64.3 s, every 3 s between, plus spot checks, all viewed):
- Fixed before the render: stale world matrices (wp() now updateWorldMatrix(true,false)) that sent cameras and the boulder to the wrong place; a teammate blocking the H1 camera; H2 framed on legs only; H3 man hidden; table match flames pointing sideways (now separate upright flames);
  the log pile and boulder leaking into the hook and payoff (now visible only in the relay); the match flame pointing along the stick in the macro (now kept upright in world space); payoff framing.
- Fixed after the first full render (2D only, no 3D re-render): frame-0 caption tile was empty (now fully on at frame 0); question lines at three sizes (one size now); caption tile width capped at 870 px (clears the Shorts buttons); sepia tag 'ON ANYTHING' → 'ON ALMOST ANYTHING' (matches the sources).
- Frame 0: the pocket box already flaring with sparks at his chin, caption 'Why do matches' on; he jolts back at 0.1 s; C on the log and B react. Nobody hurt.
- Drop: hook speech ends 6.39 s, cut + drop 7.2 s onto the relay (new shot, new light), next word 7.59 s. Second drop 43.2 s on the Pasch split; speech 41.0-42.06 then 43.88. Music alone -19.2 -> -9.1 dB at the drop, -18.5 -> -9.1 at the second.
- Captions: NEW sticker tiles (cream, tilted ±1.2°, navy Space Grotesk, key words on orange/cyan blocks), y 1455, ≤ 870 px wide. Question alone over the blurred fire with an '18 _ _' guess box, held 4.2 s after he stops (60.56 -> 64.8 s).
- Audio: voice -17.4 dB vs music under him -23.6 dB = 6.2 dB (task 6-9 ✓); final -14.2 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources (sources.md). Hedged where sources hedge: 'almost anything', 'a speck'. The hook is 'Imagine'; the relay shows the design, not a lab test; 'not poisonous' = the museum's 'non-poisonous'.
- Monetisation checklist: 64.8 s ✓; distinct from ep39-41 in structure (relay), setting (outdoor dusk), music (new drums + lead), captions, camera (handheld) ✓; original script, sources in the description ✓; synthesised music, invented brandless box ✓; nobody injured ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep42 sheet (log/sheets/ep42.jpg) beside ep40/ep41: outdoor dusk vs launderette/night room, relay scoreboard vs 0/4 tracker, sepia replay, sticker captions. The blueprint sections are the owner's chosen look, so they rhyme on purpose; not the same template.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Yes, probably: a box of matches going off in someone's shirt pocket under 'Why do matches only light on the box?'.
Honest doubts: the three failed strikes are subtle (a small dust puff; the scoreboard carries them); people still move a bit stiffly; the sepia replay uses the modern hook people (a callback, not history); the captions are a little smaller than ep41's.
Kit: beat_music.py NEW drums 'campfire' (stomp-clap + swung shaker), lead 'banjo' (Karplus-Strong), fx 'strike' (scrape + optional flare), 'flare' (whoosh), 'crackle' (campfire bed). ep42 scene.js: Flame() (additive cone flame, any size), Match(), buildBox() (matchbox with strikers), campsite at dusk (pines, tents, fire ring, log seat, camping table + lantern), upright() (keeps a flame vertical on a moving hand), handheld cam();
render.py: sticker caption(), relay() scoreboard, eqbar() HEAD + STRIP = FIRE, sepia() old-film replay of earlier 3D frames, flame()/matchv()/strip() blueprint drawings, the 18__ guess-box question.

## ep43 Why does your smoke alarm chirp at 3am? — 2027-01-01 15:41 run (HYBRID: one night, one shot) → IG Fri 21:00, YouTube Fri 21:00
ACCOUNT ANALYSIS (Windsor builtlikethat_ig + YouTube 286774, Buffer): YouTube still ends ~30 Dec (newest curves ep31/ep32, both falling hardest 5-10 s through the drop into the first textbook line). Instagram: ep41's countdown with a persistent
SECRETS FOUND tracker read 221 views / 28.9 % skip / 16.4 s avg at ~3 h, the best early read since ep34; the hybrids ep38-40 sit at 112-171 views, 36-50 % skip, 7-13 s.
LESSONS (applied): (a) a running tracker the viewer watches build seems to hold people better than a lecture after the drop → ep43 keeps a tracker but in a new shape: a clock and a battery bar racing down to a warning line, one continuous shot;
(b) the hook names no reason ('It's not bad luck.' is a promise); (c) a cutaway 'dollhouse' set lets one unbroken camera move cover three rooms and four hours with no cut to a diagram: the explanation rides in a small blueprint inset while the night keeps running.
Topic test: pass ('a worn battery's voltage sags in the cold, and homes are coldest 2-6 a.m.'). Topic 8/10 (almost everyone has been woken by it; people really ask it). Hook score before writing 8/10 (chirp, swat, a cover bonking a forehead, everyone moving).
No NEXT teaser was owed.
Quality gate (3D stills x3 rounds, composite stills x2, one full 3D render + a 2-bar hook re-render for brightness; final frames every 0.5 s 0-8 s and 63-67.5 s, every 3 s between, all viewed):
- Fixed before the render: dad faced away / face tilted out of view (camera raised, head tilt reduced); pillow floating above mum's head; calm shot too dark; stair treads floating in the living room (removed); morning dad's head through the ceiling (moved to the 2nd step);
  mum walking across the lens in the morning (moved behind him); night view in the window in the morning (day texture); neighbour houses z-fighting the side walls.
- Fixed after the first render (2D only): the inset's VOLTAGE label over its title; LOW BATTERY over the WARNING LINE label; a stray line from the question text into the clock face (cairo current point: new_path before arcs). Hook bars b00-b01 re-rendered brighter.
- Frame 0: the alarm flashing red with rings, dad mid-swat on the chair, the loose cover already falling; it hits at 0.27 s. Caption 'Why does your smoke alarm' on frame 0.
- Drop: hook speech ends 6.12 s, cut + drop 6.8 s onto the wide cutaway house (new shot, new light), next word 7.37 s. Second drop 38.53 s on the chirp; speech 34.5-35.1 then 39.2. Music alone -19.5 -> -10.3 dB at the drop, -19.0 -> -10.5 at the second.
- Captions: NEW karaoke sweep (whole line dim, words light as spoken, cyan underline), y 1460, ≤ 860 px wide. Question alone over the blurred morning with a clock face, held 4.3 s after he stops (63.7 -> 68.0 s).
- Audio: voice -17.2 dB vs music under him -24.1 dB = 6.9 dB (task 6-9 ✓); final -14.3 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2 sources (sources.md). Hedged: 'might not have enough', 'it can stop', 'a main reason'. The family, the house and the light-off times are an invented typical night; the 2-6 a.m. window and the mechanism are sourced.
- Monetisation checklist: 68.0 s ✓; distinct from ep40-42 in structure (one-shot time-lapse race), camera (no cuts for 32 s), setting (night dollhouse), music (new drums + lead), captions ✓; original script, sources in the description ✓; synthesised music, unbranded alarm ✓; nobody injured ✓;
  YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep43 sheet (log/sheets/ep43.jpg) beside ep41/ep42: cutaway dollhouse at night with a big clock tracker vs plug countdown vs campsite relay. The blueprint cut-ins and the people kit rhyme on purpose (owner's chosen hybrid); not the same template.
Scores: hook 8, clarity 8, visuals 8, pacing 7, ending 7, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Yes: a man on a chair swatting a chirping alarm at 3 a.m. under 'Why does your smoke alarm chirp at 3 a.m.?' is something nearly everyone has lived.
Honest doubts: the middle of the one-shot (13-31 s) is slow by design and could lose people; the near-black dip is 4 s with little on screen but the tracker; the hook is comic rather than a disaster; mum's pillow reads more like a cap.
Kit: beat_music.py NEW drums 'halftime', lead 'musicbox' (also replaces the piano in the pre-drop when chosen), fx 'chirp', 'beep'. ep43 scene.js: cutaway terraced house (3 floors, frost windows, moon, neighbours), Alarm() with a loose cover, Chair(), Bed()/Duvet()/Pillow()/Lamp(), lying pose (lie(): basis quaternion LIEQ, eyes shut) and sitting-up in bed (sitBed()), stepladder;
render.py: night tracker (clock + two bars + dashed warning line), round blueprint inset, karaoke caption(), clock-face question, x3d.sh (extract rendered bars into f3d/).

## ep44 Why does your kettle switch itself off? — 2027-01-02 09:41 run (HYBRID: the kettle race, pick one) → IG Sat 12:30, YouTube Sat 12:30
ACCOUNT ANALYSIS (Windsor builtlikethat_ig + YouTube 286774, Buffer): YouTube data now reaches ~31 Dec. New curves (both under 200 views, indicative): ep33 (68.4 s) flat to 6.8 s, then the steepest fall 0.97 -> 0.68 at 8.2-13.0 s, 1-6 s after the 7.2 s drop, on the
first explanation shots; a second slide 0.47 -> 0.27 at 40-48 s on the rules / lab-test section. ep34 (71.1 s) 1.05 -> 0.89 at 5-7.8 s around the drop, 0.77 -> 0.64 at 17.8-22.8 s right after the answer, and 0.55 -> 0.44 at 40-42.7 s,
straight after the MID-VIDEO slogan + logo (39 s). Instagram: ep41 (countdown + SECRETS FOUND tracker) 973 views / 29.0 % skip / 18.7 s avg / 15 likes, best since ep32; ep42 (relay + scoreboard) 596 / 30.5 % / 12.5 s; ep43 (one-shot) 140 at 13 h.
LESSONS (applied): (a) a running scoreboard the viewer watches fill is the common factor in the two recoveries (ep41, ep42) → ep44 keeps one, in a new shape (three-lane race tracker with a finishing order); (b) the seconds after the drop still leak → the drop lands on a BET
(which kettle clicks off first?) so the viewer has something to predict within 5 s; (c) the slogan beat costs viewers wherever it sits (ep34) → it is one short line on a morning wide, straight into the question, and the question pays off the bet.
Topic test: pass ('it's the STEAM that switches it off; with the lid open it keeps boiling; an empty kettle clicks off first, thanks to a second switch'). Topic 8/10 (everyone owns one; UK audience). Hook score before writing 8/10 (steam blast in the face, mug flying, everyone moving).
No NEXT teaser was owed.
Quality gate (3D stills x4 rounds, blueprint stills x2, composite stills x2, one full 3D render + b17 and b21 re-rendered for framing, composite rendered twice; final frames every 0.5 s 0-8 s and 63.3-67.8 s, every 3 s between, all viewed):
- Fixed before the full render: hook mug read as the woman's (man restaged, steam jet into his face added); base-light glow pooling on the worktop (kettle point light cut to 0.03); H3 too close; wide shot too loose; switch-on shot hid kettle C (camera moved onto the row's axis).
- Fixed after: the tracker covered heads in the wide shots (scaled to 0.76, top 118-364); lid-open ink ran into the tracker (drawn in 3D with projected positions, b17 re-rendered); the drop-2 macro read as a black dot (b21 re-framed as a medium on kettle B);
  the logo covered a face (moved to y 880); captions reached y 1512 (moved to 1440); tick glyphs missing in the font (drawn as lines).
- ACCURACY fix at the gate: the hook said 'No thermometer', but temperature-control kettles have electronic sensors (Explain That Stuff) → re-voiced as 'It has no timer. So how does it know?'.
- Frame 0: the kettle at a violent boil with its lid about to flip, the man leaning over it holding a mug, steam; the burst hits him at 0.3 s and the mug flies. Caption 'WHY DOES YOUR KETTLE' on frame 0.
- Drop: hook speech ends 5.97 s, cut + drop 6.4 s onto the wide three-kettle shot (new angle, brighter), next word 7.0 s. Second drop 44.8 s on kettle B clicking off; speech 42.6 then 45.55. Music alone -18.8 -> -9.1 dB at the drop, -18.3 -> -9.3 at the second.
- Captions: NEW label-maker tape (black embossed tape printed out word by word, key words on yellow/orange/cyan tape), y 1440, ≤ 840 px wide. Question alone over the blurred island with A/B/C chips, held 4.3 s after he stops (63.9 -> 68.27 s).
- Audio: voice -17.4 dB vs music under him -25.0 dB = 7.6 dB (task 6-9 ✓); final -14.0 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources (sources.md). The race is an invented time-lapse (TIME-LAPSE tag); only the finishing ORDER is claimed, no times or temperatures. 1955 kettle drawn as a generic outline, brand only in the sources.
- Monetisation checklist: 68.3 s ✓; distinct from ep41-43 in structure (race with a bet), setting (daylight kitchen), camera (locked-off angles + switch punch-ins), music (new drums + lead), captions ✓; original script, sources in the description ✓; synthesised music, no brands ✓;
  nobody injured (a steam burst startles him, he recoils; nothing shown hurt) ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep44 sheet (log/sheets/ep44.jpg) beside ep42/ep43: bright daytime kitchen with three coloured kettles and a three-lane race board vs dusk campsite relay vs night dollhouse time-lapse. The dark tracker box at the top rhymes with ep43's on purpose (the scoreboard is the direction being kept); not the same template.
Scores: hook 8, clarity 8, visuals 8, pacing 7, ending 8, freshness 8, accuracy 10 → PASS.
Would I stop scrolling? Probably: a kettle blasting steam into a man's face with the question on screen, then 'three kettles, which clicks off first?' is a bet most people will want to see settled.
Honest doubts: the A-switch macro (24 s) is hard to read; the 1955 drawing is plain; the middle blueprint (27.7-36.3 s) is 8.5 s without people, which ep33's curve says can lose viewers; the steam burst is soft rather than violent.
Kit: beat_music.py NEW drums 'shuffle', lead 'whistle', fx 'boil', 'click'. ep44 scene.js: Kettle() (lathe jug with an open top, hinged lid, spout, handle with grip insert, water window with a live level, switch + light, power base), Mug(), morning kitchen with an island, raceState() shared with render.py,
2D steam wisps / jet / fog overlays; render.py: race tracker (three lanes, heat + water + status + finishing order), label-tape caption(), kettle_section() blueprint (water, bubbles, element glow, boil-dry disc, steam disc), steamdots() along a path, tick()/cross().

## 2027-01-02 12:41 run — ep45 Why does gas smell like rotten eggs? (WILDCARD: CCTV + gas vision) → IG + YouTube Sat 17:00
ANALYTICS FIRST: no new YouTube curve (Windsor's YouTube data still ends ~31 Dec; ep35 has 50 views = noise; ep33/ep34 curves read at 09:41: the steepest falls are 1-6 s after the drop on the first explanation shots, and right after a slogan beat). Instagram at 12:45: ep41 countdown + tracker 1,065 / 29.0 % skip / 20.6 s avg (best reel since ep32);
ep42 relay + scoreboard 679 / 31.0 % / 12.5 s; ep43 one-shot time-lapse 142 / 31.1 % / 14.9 s at 16 h (evening); ep44 just live.
LESSONS (applied): (a) the first 3 s now hold on Instagram for every episode with the question-first line + a physical hit (skip 29-31 % on ep41-43 vs 36-50 % on ep38-40) → kept (first line 'Why does gas smell like rotten eggs?', a flame flash blowing a man back into a tray at 0.12 s);
(b) a live number the viewer watches move is still the one post-drop device with a lift (ep41, ep42), while a 32 s unbroken shot (ep43) got no reach → ep45 carries a GAS-IN-THE-AIR meter with a red danger line through the CCTV scenes and cuts between cameras on the beat; (c) the explanation right after the drop loses people →
the first 14 s after the drop are a story on CCTV (a bag knocks a knob, the gas pours out, she can't smell it), and the answer arrives as a design you can SEE on the meter: the smell line sits at 1 %, the danger line at 5 %.
Topic test: pass ('natural gas has no smell at all; the stink is added on purpose so your nose is the alarm, at a fifth of the danger level'). Topic 9/10 (everyone has smelled it; most people think that is what gas smells like). Hook score before writing 8/10 (flame flash in a party kitchen, people blown back and ducking).
WILDCARD (ep45 was due): found CCTV footage in false-colour 'gas vision' + a replay of the same morning with one change (the stink). Never made here.
No NEXT teaser was owed.
Quality gate (3D stills x4 rounds, blueprint stills x1, composite stills x1, full 3D render + 8 bars re-rendered for framing, composite rendered three times; final frames every 0.5 s 0-8 s and 59-63.5 s, every 3 s between, plus 36 extra frames through the story, all viewed):
- Fixed before the full render: hook camera showed only his back and the tray-carrier's arm across the lens (restaged side-on, camera moved to the fridge side); the gas was invisible (particle alpha bug: the spread phase faded to zero; fixed and strengthened); CAM 2 cut off the light switch (re-aimed); frame 0 had no danger in it (a faint green gas haze round the hob on frame 0 and the flash moved from 0.22 to 0.12 s).
- Fixed after: her head filled the lens at the start of the drop shot (path moved back, b03 re-rendered); she sat at the very edge of CAM 2 (moved to the sofa's centre, b04-b06, b09, b21-b23 re-rendered); the REPLAY badge and the step ticks overlapped the meter (moved down); four white flashes in the blueprints (kept only the second drop's);
  a missing ✓ glyph in the meter (text only) and tick numbers under the line labels (removed).
- Frame 0: a man holding a lit lighter to the hob inside a green gas haze, a friend with a tray behind him, bunting and balloons; the flame flash blooms at 0.12 s and he is blown back arms up, glasses fly at 0.36 s. Caption '> WHY DOES GAS SMELL' on frame 0.
- Drop: hook speech ends 5.24 s, silence, cut + drop 6.0 s onto CCTV CAM 1 in gas vision (new place, new look) with a white flash; next word 6.5 s. Second drop 28.0 s on 'SO NOW, THEY MAKE IT STINK' (dip speech ends 27.8 s). Music alone -19.8 -> -10.2 dB at the drop, -19.5 -> -10.5 at the second.
- Captions: NEW terminal log (monospace green typed out with a block cursor, key words red/cyan/amber/yellow), y 1450, ≤ 900 px wide. Question alone over the blurred lounge with EGGS / CABBAGE chips, held 4.1 s after he stops (59.9 -> 64.0 s).
- Audio: voice -17.2 dB vs music under him -23.6 dB = 6.4 dB (task 6-9 ✓, owner's 4-6 just above); final -14.0 LUFS. Not listened to by ear.
- Facts: every spoken/on-screen fact has 2+ sources (sources.md). Sources differ on the 1937 death toll (294, 295+, 'nearly 300') and on what made the spark, so the script says only 'one spark' and 'nearly 300 people died'. 'Under one part in a billion' (0.14-0.36 ppb in the two sources). The 1/5 rule is labelled THE US RULE; the GB card says only that the law requires a stench.
  The flat, the party and her morning are an invented 'imagine' story; the CCTV is labelled TIME-LAPSE x40; the description says the footage is animation. The 1937 card shows a building outline only, no people, no blast.
- Monetisation checklist: 64.0 s ✓; distinct from ep42-44 in structure (CCTV + replay), camera (fixed security cams), palette (false-colour teal), music (new drums + lead), captions ✓; original script, sources in the description ✓; synthesised music, no brands ✓;
  nobody injured (a flash startles him back, glasses fall; no burns, nothing shown hurt; the real disaster has no people on screen) ✓; YouTube made_for_kids false, category 27; IG AI flag unset; TikTok: no channel.
Sameness test: ep45 sheet (log/sheets/ep45.jpg) beside ep43/ep44: teal security-camera frames with a HUD and glowing gas vs a night dollhouse time-lapse and a bright kitchen race. The hook is again a person at a kitchen appliance (ep44 kettle), which is the weakest point for freshness; everything after the drop is a different template.
Scores: hook 8, clarity 8, visuals 7, pacing 8, ending 7, freshness 9, accuracy 10 → PASS.
Would I stop scrolling? Yes: a flame flash knocking a man across a party with 'why does gas smell like rotten eggs?' on screen, then 'real gas has no smell at all' is a twist most people haven't heard.
Honest doubts: people are small in the CCTV shots and her 'I smell it' reaction (44 s) is hard to read at phone size; the 1937 card is 8 s of line drawing; the calm hob shot is plain; the hook is another kitchen.
Kit: beat_music.py NEW drums 'spy', lead 'vibes', fx 'hiss', 'whoomph', 'sniff'. ep45 scene.js: flat set (kitchen with gas hob + knobs, lounge with sofa, sash window that opens, door + light switch, party dressing), gasDraw() (3D particle paths drawn in the overlay, rising to the ceiling then spreading and thickening with the level, drains to a window),
gasVision() false colour, cctv() scanlines/vignette, walkTo() along a path, sit() on a sofa; render.py: CCTV hud() (REC, CAM, time-lapse clock, GAS VISION badge), meter() with danger + smell lines, terminal caption(), 1937 archive card, odorant injector, nose + one-in-a-billion, one-fifth rule.
