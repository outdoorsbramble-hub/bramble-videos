# Episode reviews & engine improvements
After every upload: an honest critique of the episode, analytics vs prediction once data exists, and the craft
improvements to make. At least one engine improvement per run when practical.

## Engine improvement backlog (top = next)
1. Seated poses read as standing from the front (thighs foreshortened): add a hip drop + shorter shin tuck, or film seats 3/4 side-on.
2. Orbit/fly-through cameras need a collision check against props (ep05 roots orbit grazed the boulder: grey fills the bottom third for ~1 s).
3. Smoother stream/shore banks on the lake set (low-poly "teeth" in wides).
4. Footprints that persist on snow, ice-pick props, a second location kit for river bank / summer meadow.
5. Hand poses: mitt that opens/closes around a prop; reach() is IK-lite (elbow bends, no wrist).
6. Breath puffs look like a white smear on the beard in close-ups: use a few small fading particles drifting forward.
7. Moss patches are still chunky "leaves" up close: a fuzzier moss (many tiny flat quads or a noise texture) would read better.
8. Staging helper flags framing; add a "facing" check (Bramble's back to camera in ep05's Biscuit lap went unflagged).
Done: **Staging check (ep05)**: `window.staging()` projects Bramble's and Biscuit's visible meshes to screen boxes and
`render.mjs stills` prints warnings (Biscuit covering Bramble, anyone off screen or filling > 80 % of the frame). It caught
the too-close hook camera and the off-screen Bramble on the first pass. **Moss + compass kit (ep05)**: `mossKit` (moss on
the big pine, densest on the shady side, split boulder with moss in its crack), baseplate `compass` with a needle that
always points north + `holdCompass()`, `holdMap()`, `mossBase()` (sun forced from -z so the +z face is the shady one),
trunk plan-view diagram `trunkMap()`, `globe()` hemisphere diagram, `blob()`/`sunIcon()`/`panelBg()` overlay helpers.
Done: **Biscuit rig (ep04)**: two-part legs that fold at knee/hock while trotting, hinged jaw with tongue (howl, pant),
ears that perk/flatten (`dogFace`), better sit + new `lieDog`; dusk-forest kit, headlamp spotlight + beam, moonlit `moon`
mood, quiz overlay kit (A/B cards, countdown, ✓/✗ reveal, progress pips, top-down search map).
Earlier: faces blink + mouth/brows on Bramble's lines + hat-bobble (ep02); frozen-lake set (ep02); 2-line hook with
motion in the first second (ep02); **elbows + knees + level feet** — two-part limbs, auto knee bend on the trailing
leg, crouch/sit poses (ep03); **reach() IK-lite** so mitts land on props (snow to mouth, bottle over pot, scooping)
(ep03); **per-scene transitions** (`TRANS`: flash / whip pan with motion smear / dip to black) (ep03);
winter-camp kit: tent, fire grate, pot with fill/snow heap/boil bubbles, bottle + pour stream, bowl, log seat (ep03);
`tools/sheet.sh` contact-sheet helper (ep03).

## ep01 — Snow cave (2026-12-14) — format: facts → goes wrong → fix
Prediction: decent retention for a brand-new channel thanks to the moose drama; hook is a bit slow.
What worked: clear facts with on-screen chips; the cut-away diorama explains warm/cold air well; the
"mistake → lesson" ending gives a payoff; consistent characters; captions readable.
What didn't: limbs are single blocks so walking/digging looks stiff; the opening title has 3 lines + 2 chips
(busy); the hoof/peek interior shots are dark and hard to read; the moose felt unnecessary (owner, retired);
the white flash on every cut gets repetitive; Biscuit is often small or hidden behind Bramble.
Fixes to carry forward: see backlog items 1, 2, 4, 5; keep characters unblocked in every contact sheet.
Analytics: (to fill in once data arrives)

## ep02 — Thin ice (2026-12-15, publishes 19:30 UK) — format: facts → goes wrong → fix, flash-forward cold open
Prediction: better 0–3 s hold than ep01 (question title + cracks moving immediately + both characters in frame);
possible dip in "rewind" (8 s of walking to the shore with only one chip).
Hook: strong question, Biscuit named on screen in the first second, crack motion. Cover frame is readable but the
characters are smallish under the title.
Story/pacing: clear cause → effect; Biscuit is the hero (owner wanted him involved). No dead seconds, but rewind and
mistake are the slowest beats. 59.8 s.
Facts: six, all from MN DNR / Edmonton / FOX Weather pages read this run; chart scene makes "white ice = double" obvious.
Captions: readable; Bramble's own lines now in warm orange so viewers know who is talking. One chip collision in the
inlet aerial was caught on the final-frame check and fixed before upload.
Camera: first stills were far too tight (backpack filling the frame, slabs off-screen) — fixed by pulling back. The
dog-safety scene still shows Bramble mostly side-on, so the pat reads weakly; chart figures are small.
Animation: blinks + talking mouth make Bramble feel more alive; Biscuit's brace pose reads well. Still stiff: block
limbs, auger not clearly in his hands, the turn-around is a spin in place.
Lighting: good arc — overcast for danger, golden relief, dusk campfire ending; shiny phong ice looks right.
Sound: lake-ice "pew" crack sounds are distinctive; stream babble at the inlet; -14.7 LUFS (ok).
Changes next: hands-on-props (backlog 2), smoother stream banks (4), keep testing the flash-forward hook only if
ep02's 0–3 s retention beats ep01.
Analytics: (fill in once data arrives)

## ep03 — Eating snow for water (2026-12-16, publishes 00:30 UK Thu / 7:30 pm ET) — format: myth vs fact
Prediction: hook should hold at least as well as ep02 (question title + "MYTH OR FACT?" chip + Bramble already moving);
the MYTH! stamp at 8.3 s is a mid-video re-hook. Risk: the 10 s "cold" fact scene is one static shot (shivering) —
the likeliest retention dip. 54 s total, shortest so far.
Hook: readable cover (title, both characters, tent colour pop); the snowball reaching his mouth happens ~3 s in,
which is a bit late — the "bite" should be inside the first 1.5 s next time.
Story/pacing: clear myth → 2 facts → fix → how-to steps → payoff; Biscuit has three jobs (doubts, fetches the pot,
sniffs the yellow snow — the comedy beat) and is named in the title, on screen at 0.6 s and twice in VO.
Facts: six, each from a page read this run (Cleveland Clinic, Univ. of Utah Health, NWS La Crosse, Caltech Alpine
Club, SectionHiker/CDC). Snow ratio phrased "on average" because NWS calls 12:1 an Upper-Midwest average.
Captions/overlays: readable; stamps give the format a clear identity. The yellow patch is half-hidden behind Biscuit
in the "Not that snow" shot, so the joke reads mostly through the NOPE! stamp.
Camera: first contact sheet was far too tight (dog filling frame); pulled every camera back. Final framing is
clean except the end shot where Biscuit drinking is only half in frame at the right edge.
Animation: knees/elbows are a visible step up — the crouch, sitting on the log and the bottle pour finally look
like poses rather than rotated blocks. Biscuit still stiff (block legs). The cold scene shiver is subtle.
Lighting: day → overcast (cold) → studio → golden fire → dusk is a good arc; fire under the pot is capped so the
flames no longer poke through the pot.
Sound: chewing crunch, stamp thud, teeth chatter, pour, bubbling boil and dog lapping all match the picture;
-14.2 LUFS.
Changes next: Biscuit leg/jaw rig (backlog 1); add movement to long fact scenes (cut to a second angle every ~4 s);
get the first action into the first second.
Analytics: (fill in once data arrives)

## ep04 — Lost at sunset (2026-12-17, publishes 23:00 UK) — format: Would you survive? (3 A/B choices)
Prediction: better hold through 5–10 s than ep01 (the first question is promised in the hook and the A/B cards land
at 8.4 s; no lecture between hook and question). Risk: 59 s is long, and the 1-second countdowns are dead-ish air
(only ticks + "PICK ONE"). If avg view % beats ep01's 44 % the format stays in rotation.
- **Hook**: strong cover frame ("WOULD YOU SURVIVE? / LOST AT SUNSET", Bramble scratching his head, Biscuit named at
  0.5 s). Sunset light is the warmest first frame we've had. Weakness: Bramble isn't *doing* much in the first second.
- **Story clarity**: three clean beats with escalating darkness (sunset → blue hour → moonlit night) — the light itself
  tells the story. The searchers' torches at the end close the loop nicely.
- **Pacing**: tight; no gap > 0.4 s between lines except the three countdowns. The b-line "I'm sure of it!" at 5.7 s
  bridges hook → question. a3 is the longest scene (11.4 s) but has the whistle blasts + howl as payoff.
- **Facts**: all from 3 sources found this run (USFS, Utah Be Ready, SAR via CBC); conservative, nothing risky to copy.
  "Forest rangers" in VO = US Forest Service in the description (fine). Didn't overstate the search-area claim.
- **Captions/overlays**: readable; cards + countdown sit above Bramble's head after the framing fix. The search-map
  panels cover Bramble's upper body for ~4 s (acceptable: it's the explainer moment).
- **Camera**: first pass was too tight (cards on his face, Biscuit blocking him in a1, his back to camera in "bright").
  Fixed: ~6.5–7.5 m at fov 41–42 with the target raised to ~1.45 m so characters sit in the lower half under the cards.
- **Lighting**: night was unreadable on the first stills; new `moon` mood + stronger headlamp fixed it. Headlamp beam
  cone sometimes swings up into the sky when he turns his head (reads OK, but it's a big pale wedge).
- **Animation**: Biscuit's jaw/ear rig sells the howl; trot legs now fold (checked on a still) but this episode barely
  shows him walking. Bramble's seated pose on the log reads almost as standing from the front (backlog #1).
  Whistle-to-mouth via reach() works. Cloth hand-off to the branch is a small pop (hand → branch at 2.4 s).
- **Sound**: pea-whistle synth with rattle, synthetic howl, ticks, correct/wrong ding/buzz; music drops out for
  countdowns. Loudness -14.3 LUFS. Howl is a bit sine-y.
- **Analytics so far**: ep01 96 views, 44.5 % avg view, big drop 4.6–9.2 s (after hook, into the first fact), flat
  after the drama tease at 44 s. ep02/ep03: no rows yet. 61 % of views from the US.
- **Next**: compare ep04's 5–10 s retention vs ep01 when it lands (~12-19/20); try a shorter quiz (2 choices, ~40 s)
  if the countdowns show dips; fix seated pose (backlog #1).

**Owner feedback on ep04 (2026-12-17):** "It was a good video." Only change: no voiced lines for Bramble; the narrator is enough. Applied to the playbook from ep05 on (no re-make of ep04).

## ep05 — Moss myth (2026-12-20, publishes 20:00 UK Sun) — format: myth vs fact (repeat of ep03's winner), 40 s
Prediction: avg view % ≥ ep03's 54 % thanks to the shorter middle; completion clearly higher. Risk: a navigation myth is
less "winter survival" than the channel so far, and there's no danger/drama, only curiosity.
- **Hook**: question title over a mossy trunk with Bramble's hand on the moss and Biscuit named at 0.5 s; "NORTH!" chip as
  he points. Clear and on-topic; less visual tension than ep02/ep04 (nothing is going wrong yet). Cover frame works.
- **Story clarity**: claim → MYTH stamp at 6.6 s → why (no roots, dries out) → where it really grows (diagram) → Biscuit
  proves it by sniffing a lap round the tree → hemisphere flip → fix (map + compass) → walk off together. Clean.
- **Pacing**: 40.3 s, no gap > 0.5 s between lines. roots (7.3 s) and south (7.5 s) are the densest stretches; both have
  a moving diagram, so no static lecture, but they're where I'd expect the curve to slide.
- **Facts**: 4 sources found this run (Will County Forest Preserve, PopSci, Woodland Trust, NPS). Kept to what they say:
  "a hint, never a compass", "no real roots", NPS map/compass advice. Nothing risky to copy.
- **Captions/overlays**: readable; trunk plan-view is the best explainer graphic so far (N/E/S/W + sun + shade wedge).
  The globe's top label sits close to the panel edge. "LEARN THEM BEFORE YOU GO" chip is small (50 px).
- **Camera**: first stills were bad (cameras inside forest trees, Bramble filling the frame, characters off the narrow
  portrait frame). Fixed by moving the action to the open side of the set and keeping everyone within ~±1 m of the
  camera axis. The orbit is a nice new move but passes too close to the boulder at ~14 s (backlog #2). In the Biscuit
  lap Bramble is seen from behind.
- **Lighting**: overcast daytime → golden for the fix/end gives a small "it's going to be fine" lift; the shady
  north face reads slightly darker, which supports the point.
- **Animation**: compass needle swings and settles (visible in close-up); Biscuit's trot lap reads. Bramble's arm in the
  hook pose crosses his chest stiffly; walking with the compass held looks fine. Moss is chunky up close (backlog #7).
- **Sound**: birds, sniffs, map rustle, compass click with needle ticks, stamp thuds, light C-major loop. -14.6 LUFS.
- **Analytics on older episodes (to 12-17)**: ep03 1,013 views / 54.2 % (best), ep02 447 / 49.6 %, ep01 169 / 40.8 %,
  ep04 too fresh. ep03 curve: holds ≥ 1.0 to ~5.5 s, then a smooth slide to 0.40 at 70 % with no cliff.
- **Next**: check ep04 (quiz) and ep05 (short myth) retention when data lands (~12-23); if ep05 ≥ ep03, keep myth vs fact
  as the base format at ~40 s and rotate the quiz in for variety. Fix the orbit collision before reusing it.
