# Episode reviews & engine improvements
After every upload: an honest critique of the episode, analytics vs prediction once data exists, and the craft
improvements to make. At least one engine improvement per run when practical.

## Engine improvement backlog (top = next)
-11. **ep17 findings (two camps, cine)**: tall left/right strips (540 px) need fov ~56 and the camera 5-6 m off; a top/bottom split left no room under the words. Stacked translucent 'fog' layers add up: 14 layers at .09 turned the whole hollow white, and negative FogExp2 density (from a subtraction) makes a pink wash; clamp density and keep total layer opacity ~.4-.5. Wide shots only read with floating labels over the camps (now `K.label`). Sleeping bag is two capsules and reads as a blue sausage; the seated-in-bag pose hides the arms. Still to do: no terrain shadows (the hollow isn't darker at sunrise), the sun disc never lands in frame, the cold-air sprites are dots rather than ribbons, Bramble has no smile for the happy universe (face() only does fear).
-10. **ep16 findings (ice hole, cine)**: a hole in a sheet needs both the inner and the outer point at each end of a separately-moving wedge, or triangular gaps show (fixed in the scene). Top-down shots need `cam.up=(0,0,-1)` and the subject centred at z≈1.7 or the tracker covers his head. A camera behind him looking at a far target puts him at the bottom under the tracker: aim at a point ~1.5 m past him. Biscuit side-on near the lens reads as a long white bench: film him 3/4 front from 3 m+ at fov 34. Flat-on-belly from the front shows only hat + backpack: film slides side-on and high. Still to do: water has no reflection (reads as a black blob from above), splash drops are spheres, hands are simple gloves, the hair under the hat shows as an orange patch from behind.
-9. **ep15 findings (first cine/story episode)**: cameras must be blocked around which way Bramble FACES at that moment (first pass had 6 shots on his back or on empty snow);
   aim at the head height so faces sit mid-frame under the words (words fill y 200-800). Terrain height matters: on the windward slope add `topY(z)` to camera and target.
   Cutaways read only from a telephoto side view (40 m out, fov 16-21) with dark violet fog in the void; a wide lens shows the extrusion receding and turns to mush.
   The powder cloud is lumpy spheres (needs soft sprites); the footprint shot has no character in it; Biscuit's run (b17) is small in frame; the sausage glow is weak;
   the hand/mitt is the cine kit's simple glove. Render crf 17 gave 116 MB for 46 s: finish at crf 22 (29 MB), Windsor caps uploads at 100 MB.
-8. **ep14 findings**: the staging check flags "faces away" for every prone pose (legs-out-of-the-door, belly-flop): skip the facing test when `root.rotation.x`
   is large. Shoveling and kneel-digging both read best in profile; my first pass filmed both from behind. Ask before each shot "where is his face pointing?" and
   put the camera 60–90° off that line. The 2D crystal/section panels work but sit above characters only if the camera target is ~1 m above chest height
   (characters drop into the lower half). Fix A (13 s) still crops Bramble at the right edge. Biscuit's head poking out of the glowing door is the best
   character shot of the episode: more "peek out of a shelter" shots. The quinzhee collapse is a vertex-sag on a dome: a real crack line + falling slabs would sell it more.
-7. **ep13 findings**: first camera pass was too close again (seated Bramble filled 118–137 % of the frame): a seated full body needs 5–6 m at fov 42-44, a
   standing one 6–7 m. A seated foot can't reach a boot on the ground (shin hangs to ~0.1 m): straighten the knee (kR ~0.25) and film it 3/4 side-on; the hands
   can't reach the foot either (put them on the knees). Feet swap from grey socks to red socks to boots instantly: a pull-on action (hands at the ankle, foot
   lifts, small squash) would sell it. Two boots knocked together in front of the chest hide his torso: knock them at the side. Biscuit's pounce-lick covers ~40 % of
   Bramble from any front angle: stage it from the side. Loudness lands at -14.8 LUFS with the one-pass loudnorm in finish.sh (two-pass would hit -14).
-6. **ep12 findings**: my first camera pass put every close-up 1–2 m from Bramble (he filled 120–900 % of the frame); in this rig a close-up is ~3 m and a
   medium 4–5 m. Hand-work close-ups still crop the hat (snap test 21 s, bark 27–30 s): frame hands from 3.5 m at fov 38 and aim at chest height. The kneel at the
   fallen log reads as standing behind a white slab: film it side-on. Bark peel happens behind his own forearm. Watch `group.add(mesh).rotation.x = …`: add()
   returns the group, so that line rotated the whole fallen birch upright (cost one still pass). Snow flakes passing within ~1 m of the lens turn into white blobs:
   keep the snow box behind the subject (done in `bwBase`).
-5. **ep11 findings**: shadow acne on the far valley walls shows as a checkerboard behind close-ups (34 s): give the glacier walls `receiveShadow = false` or a
   bigger normalBias, or fit the shadow camera to the characters. Portrait frames are narrow (~25° horizontal at fov 42): two characters 1 m apart need the camera
   6–7 m away; my first pass had 7 of 15 shots too tight. Add a "both in frame" check to `staging()` (box edges inside x 60–1020). The kneeling box-handling shot
   (fix, 25–27 s) reads as a jumble from behind: film hand work from the front. The sun disc never appears in frame; a shot that looks into the sun with a
   silhouette would sell the glare better than the 2D wash. Rubbing eyes hides the face; squint reads well on its own.
-4. **ep10 findings**: the hook crane starts tight on Bramble's back (2.3–4 s) so the two trails only read from ~4.5 s: start the reveal wide/high and push in
   instead. Biscuit's jump-hug overlaps Bramble by ~50 % (staging check flags it): stage reunions side-on with a gap, or give Biscuit a proper rear-up
   pivot at the hind feet. Paw prints only read within ~12 m (stylised 2× real size already); in wides the groove ribbon does the work. Kneel reads as a
   crouch from the front (film it side-on). The fox is Biscuit's rig re-coloured: a slimmer body and pointed muzzle mesh would sell "fox" faster.
-3. **ep09 findings**: the warm `hill` mood turns the summit snow beige/sand-coloured (reads like a desert in wides): cool the hemi ground + fog and
   keep the warm light on faces only. Garment changes are instant swaps with a squash; a real pull-over (fleece lifting over the head) would read
   better. Walking on the slope: boots sink into the uphill side (tilt the root/ankles to the ground normal). The 8.5 s diagram scene has a static
   hugging Bramble behind it: give the character something to do under long overlays. Breath puffs still sit on the beard as a white ball (#6).
-2. **ep08 findings**: sky stars read small on a phone (Sirius ~30 px, Dipper stars ~15 px) and my label rings sit on top of them: draw stars as
   glow sprites whose size holds with fov, and keep rings outside the star. Four sky-only shots (~11 s) with no character in frame: next sky
   episode, keep Bramble/Biscuit silhouettes in the bottom of sky shots. The leash-yank gag reads weakly (small lean, half from behind):
   add anticipation + a bigger reaction (stumble/sit-down) and film slapstick from a front 3/4. The top-down map shot is bare white snow:
   footprints trail + a few props in frame.
-1. **ep07 findings**: plaid torso pokes through the sides of the lying sleeping bag (red blocks along the bag edges): widen
   `sbag.up` or hide the torso box when lying. Bag leg baffles read as a caterpillar up close (softer rings or a quilted texture).
   Lying Bramble's face can't turn to look at something beside him (head yaw while lying rolls the face; needs a roll axis).
   The curled Biscuit is a big grey box from behind; reads well only from his face/tail side (use `DRY`-style facing towards camera).
0. **Owner, 2026-12-21**: more varied, bigger-looking outdoors. Build a new location kit each run (river valley with banks
   and stones, frozen waterfall, ridge with a view, birch wood, lakeshore at dawn, blizzard), foreground dressing for depth.
   Next craft steps for motion: anticipation/settle on big actions, head-leads-body turns, Biscuit trot with body bounce
   and head bob.
1. Seated poses read as standing from the front (thighs foreshortened): add a hip drop + shorter shin tuck, or film seats 3/4 side-on.
2. Orbit/fly-through cameras need a collision check against props (ep05 roots orbit grazed the boulder: grey fills the bottom third for ~1 s).
3. Smoother stream/shore banks on the lake set (low-poly "teeth" in wides).
4. Footprints that persist on snow, ice-pick props, a second location kit for river bank / summer meadow.
5. Hand poses: mitt that opens/closes around a prop; reach() is IK-lite (elbow bends, no wrist).
6. Breath puffs look like a white smear on the beard in close-ups: use a few small fading particles drifting forward.
7. Moss patches are still chunky "leaves" up close: a fuzzier moss (many tiny flat quads or a noise texture) would read better.
8. Big physical events read small in wide portrait shots (ep06's snow dump lands low in frame, half under the caption band): add a quick insert/close-up camera for impacts.
9. Bramble's crouch hides his legs/feet in a dark lump at the bottom; a kneel pose (one knee down) would read better side-on.
Done: **ep15**: root `engine/cine/` (copy of the cine kit, three served from bramble-deps, `render.cjs`), **`engine/cine/cast.js`**: `makeBramble(S)` (plaid texture, front-only beard, glasses + fog lens, teal bobble hat, scarf, backpack, sausage) and `makeBiscuit(S)` (smooth husky with run/walk/sit/wag/ears/tongue/look); `engine/beat/` copy with new fx `wind`, `snowcrack`, `whumpf`, `yip`; `tools/cinesheet.sh` contact sheets for cine episodes.
Done: **ep14**: **river-valley location kit** `rv` (`rvH()`: valley floor, frozen river `rivZ(x)` with a glossy ice ribbon, frozen stream `strX(z)` up to a rock
headwall with a **frozen waterfall** at `FW` (46 icicle columns, central ice column, ice cone at its foot), 170 headwall rocks, side valley walls, 150 spruces kept off
the camera corridor/river/icefall view, river + foreground boulders, fallen log), moods `rvDusk` (pink sunset, cool hemi so the snow stays white) / `rvBlue` / `rvNight`;
**quinzhee kit** `qz`: dome that grows while shovelled (`qzShape(build, sag)`, vertex-deformed each frame) and caves into a crater (`sag`), `qzRubble(k)`, door + hood +
trench + spoil heaps `qzDig(k)`, 17 depth sticks on the ellipsoid (`qzSurf(az, el, out)`, `qzStickN(n)`), `qzVent`, night glow `qzGlow(k)` (emissive dome + warm door +
point light); props `stickHand`, `stickDog`; pose `prone(p, k, ry)` (face-down along a heading: head-in-the-door dig, belly-flop dive); `chunkArc()` thrown snow;
overlays `crystalPanel()` (loose broken grains → bonded "one solid mass"), `qzSection(u, 'stick'|'bed')` (wall thickness/stick rule; bed above the door, warm air
stays, cold air out), `grain()`, `heatWave()`. **tools/finish.sh: two-pass loudnorm** (measured values, linear) — ep14 lands at -14.2 LUFS vs ep13's -14.8.
Done: **ep12**: **birch-wood location kit** `bw` (`bwH()`, sunset mood `bwSun` → blue hour `bwDusk`, 150 birches + spruces kept out of camera corridors, rocks,
snowy bushes, light snowfall through `bwBase(md, focus, snow)`), hero spruce `heroSp` with dead lower twigs and a snappable `snapTw`, fallen birch `fallen` with
loose curls and a peelable `peel` strip, fire set `fireSet` (stick raft, wet `badPile` + `pileStick()`, bark `nest`, `teepeeK(k)` twig teepee that builds stick by
stick); **match system**: `matchG` in the right mitt + `mbox` matchbox in the left, `matchFx(t, k, burnt)` flickering flame with its own point light `matchL`,
`strikeArm(u, t0, holdTo)` strike-and-hold arm move; `thickHand` + `dripFx()` dripping wet stick, `snapState(wet, bend, gap)` (wet twig bows, dry twig breaks),
`bundle`, `barkHand`, Biscuit's giant branch `bigB` (pivots with his head, used for the sweep gag) + `dropBranch()`, `dogShiver()`; overlays `matchBar()`
(running 3-match stakes counter), `ladder()` (kindling size), `beads()` (water beading off bark); audio `strike()`, `snapfx()`, `creak()`. **Staging check now flags
a character sliced by the frame edge** (>25 % of the box outside, backlog -5).
Done: **ep11**: **glacier location kit** `glac` (`glacH()` gently rising glacier between rock walls, flow bands, trodden track, crevasse slots with white lips,
blue seracs, 25 big peaks incl. a giant behind the hut, snow-capped boulders), route `RTX(z)`, bamboo **marker wands** with orange flags (`wand()`, gag wand `GW`
wobbles), **mountain hut** (red timber, snowy roof, chimney, lit window, signpost) + `bench`, mood `glacier` (deep blue sky, hard low sun), **sun disc** with
additive halos that follows the camera (`sunDisc`, set in `renderAt`), **snow glints** (`glintFx(t, c, r, k, heightFn)`: flashing sparkle points on any terrain);
**eyewear system** `eyewear(p, 'none'|'shades'|'up'|'slit', fog)` (wraparound shades on the eyes / pushed up on the hat, fog whitens them; cardboard slit
goggles), Biscuit's `doggles`, snack box props (`snackDog`, `snackHand`); **squint expression** for Bramble and Biscuit (`p.squint` / `d.squint` 0..1 narrows
the eyes and drops/angles the brows, in `faceAnim`/`dogBlink`); `sitBench(p, k)` seated pose; overlays `uvMeter()`, `sunIco()`, `glare()` (screen wash +
bloom), `uvArrow()` (wavy UV ray), `cardStrip()`; audio `shimmer()` (glare sparkle), `bonk()` (hollow knock + boing), `heart()`, `steps()`.
Done: **ep10**: persistent **print system** (backlog #4): `drawPaw(ctx, x, y, s, 'fox'|'dog'|'boot')` draws the print shapes once into soft canvas
textures and onto 2D overlays, `printsAlong(polyline, step, side, {double, jit, turn})` lays a trail (fox: single near-perfect line; dog: paired,
wandering, double-registered), `printMesh()` = one InstancedMesh per trail, `showPrints(m, d1, d0)` reveals prints by distance (footprints appear
behind a walker), `groove()` trodden ribbon so trails read in wides; trail helpers `polyline(fn, n)` / `atLen(pl, d)` (point, tangent, normal, ry).
**Fox** character `makeFox()` (Biscuit's rig re-coloured + re-proportioned, `foxW`, `foxReset`). New poses `kneel/kneelK` (one knee down, backlog #9),
`crouchK` (blendable crouch), `sitFall(p, k)` (crouch → sat in the snow, legs out, hands behind). Woodland-clearing location kit `wood` (`woodH()`,
sunrise mood `woodSun` with a cool hemi so snow stays white, frozen creek, 150 pines/birches kept off the trails, bushes/stumps/rocks, camp with tent +
fairy lights, cold fire ring, dog bed), `sausages` + `sausageSwing()` on Biscuit, `jingle()` sleigh bells in audio.py.
Done: **ep09**: summit-hill location kit (`hill`, `hillH()` summit plateau + 16 m slope to a valley floor, rock on steep faces, trodden trail
`trailX(z)`, frozen river at z≈66, 120 snowy `pine9()` trees, 26 distant peaks, summit rocks + stone cairn, trailhead `TH9` with signpost and log bench),
moods `hill` (late-afternoon summit) / `hillAM` (bright morning), `hillBase/placeH/dogH`; **wardrobe system** `outfit(p, 'plaid'|'hoodie'|'base'|'fleece',
wet, tied)`: swaps the jacket material on torso + sleeves, cotton hoodie with hood, kangaroo pocket and drawstrings that darkens as it soaks
plus sweat patches, navy base layer, orange fleece (zip), fleece tied round the waist; poses `hug()` (arms wrapped, cold) and `shiver()`
(body tremble + teeth chatter); `snowHat`/`snowArm` (snow dumped on him); overlay helpers `fabric()` (magnified cotton whose air pockets fill with
water), `heatArrows()`, `thermoIcon()`.
Done: **ep08**: frozen-marsh location kit (`marsh`, `marshH()` flat clearing rising to low hills, glossy frozen pond `PO` with drifted patches,
reed/cattail clumps, `birch()` trees with dark marks and bare twigs placed outside two sky windows so the N-NE and SE sky stay open, far `spruce()`
silhouettes, snow-capped rocks, fallen birch log); real night sky (`sky8`: Polaris at 40°, Big Dipper (72 % size) + Kochab/Pherkad, Sirius with
halo + twinkling spikes, Orion's belt/Betelgeuse/Rigel; `skyDir`/`azAlt`/`starPos`, `skyTurn(ang)` rotates sky + star field about Polaris for
timelapses, `twinkle()`), mood `marsh`, `marshBase()`; `phone` prop + `holdPhone(p, on)` (screen faces his eyes, lights his face, dies to black);
`placeM`/`dogM`; camera helpers `camDir(pos, dir)` and `mixDir(from, star, point, w)` to frame a character and a star together; overlay helpers
`projV` (with on-screen test), `ring`, `seg`, `dipper()` (draws the Dipper star to star), `battery()`, `compassN()`.
Done: **ep07**: mountain-ridge location kit (`ridge`, `ridgeH()` shelf + drop-offs with rock on steep faces, cloud sea, 26 distant
peaks, snow-capped outcrops, sastrugi), night sky (`stars`, `moon`), moods `ridge`/`ridgeDawn`, `ridgeBase()`; sleeping kit:
`sleeper(p, at, ry, sit, {shiver})` lies Bramble down / sits him up in a mummy bag (`sbag` parts ride on the rig), `foam` pad
with `foamState(k)` unroll, inflatable `air` + `airState(k)`, `pack7`; `curlDog(d, wake)` curled-up sleeping husky with a tail
wrapped over the nose + closed eyes (`d.sleep`); teeth chatter (`p.chatter`); `breath2()` small separate breath puffs
(backlog #6); overlays `nightBar()` (moon→sun progress + clock) and `bagSection()` (cross-section: heat arrows, squash, pads);
staging check no longer counts box corners behind the camera (false "fills 389 %" warnings in close shots).
Done: **ep06**: staging check now also warns when Bramble faces away from the camera (> ~110°, backlog #8; no false alarms
on 19 ep06 stills, not yet seen firing); `fireFx(..., at)` takes any position (fire on a drift, on a raft) and `fire.rocks` can be
hidden; fire-on-snow kit: `drift` with a melt pit (`driftState(k)` lowers the snow plug, shows a meltwater `puddle`), `vaporFx`
steam, `snowFire()`, snowy pine `spine` with a loaded `bough` (`boughSnow`), falling `clump` + `heap` + `powderFx` burst,
`carry()` armful of firewood, wet-log `raft` + `raftState()` (logs drop in one by one), `crossSection()` melt diagram,
`headChip()` that keeps any chip fully on screen whatever its width.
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


## ep14 — Why Did His Snow Hut Cave In? Biscuit Stole a Stick (quinzhee, 35.4 s, ebs_uHuxOUs, publishes Tue 29 Dec 21:00 UK)
Format: goes wrong → fix, strictly forward; failure in frame 1; 4.2 s hook. Watched 8 frames of the final file + three still passes (36 stills).
- **Hook**: frame 1 = caved-in dome with Bramble's legs sticking out of the door, rubble + powder, "CAVED IN!", Biscuit named at 0.7 s. The question is asked and
  done by 4.3 s; the answer starts at 4.7 s with him on his feet. Weak: the first shot is a bit flat/pink and the crater reads better at 1–2 s than at 0 s.
- **Story/pacing**: a cut, move or new action every 1.5–3 s; gag (stick theft + belly-flop SPLAT) at 18.5–19.5 s as the mid-video lift; payoff = the same
  legs-out-of-the-door image at 23 s, but this time the roof holds (nice rhyme), then Biscuit's head pops out of the glowing door "BISCUIT'S BED NOW".
- **Facts**: 4 on screen (sinter an hour+, foot-long sticks / wall a foot thick, vent, bed above the door) from AMC, NOLS, Scout Life, Wikipedia; safety line
  about collapse risk and never digging alone in the description. The "hour or more" wording is the conservative overlap of the sources (60–90 min to 2 h).
- **Camera**: 3+ shot sizes, the 2.4 s wide shows the valley, frozen river and the frozen waterfall. First pass had 6 shots from behind Bramble (fixed);
  fix A (13 s) still crops him at the right edge, the gag wide makes the dive small in frame.
- **Lighting**: sunset → blue hour → night with the hut glowing from inside: the night shots are the prettiest of the run. Sunset snow is still a little beige.
- **Animation**: shovel scoop/toss cycle and stick pushes are readable; the collapse is a smooth sag (no cracks/slabs); Biscuit's tug-and-pop reads well; the
  belly-flop dive is quick but clear; kneel-dig is stiff (only arms move).
- **Sound**: collapse WHUMP, shovel scrapes and thumps, muffled digging inside, stick clink, yips, owl at night; loudness now -14.2 LUFS (two-pass).
- **Prediction**: if the short hook fixes the 4–9 s slide, retention at 10 s should be ≥ 0.7 (ep11: 0.49) and avg view % ≥ 70 %; reach 300–1,000 if the
  holiday dip is over. If retention holds but reach stays ~100, the problem is the feed (topic/title/first frame), not the pacing.
- **Analytics on older episodes**: ep11 (snow blind): 105 views, 42.7 %, drop from 1.12 to 0.49 between 4.3 s and 8.6 s (the 7 s hook line + switch to explanation).
- **Next**: keep the hook to one short line; real crack/slab collapse; fix the "faces away" false positive for prone poses (backlog -8).

## ep13 — Why Did His Boots Freeze Solid Overnight? (QWZZ26Mn0yM, publishes Mon 28 Dec 21:00 UK)
- **Hook**: strongest cover yet for the "physical failure" lane: frame 1 has Bramble clonking a rimed boot on the log, ice chips in the air, FROZEN SOLID!, Biscuit
  in frame and named at 0.7 s, plus a TOES gauge already sliding toward numb. The clonk is audible from frame 13 (icy knock + shimmer). Stakes are personal
  (cold feet, can't get his foot in) rather than distance/time; weaker than "two matches left", which had a hard limit.
- **Story / pacing**: forward only (morning → fix → that night → next morning), cut or move every ~2–3 s, 39.4 s. The why panel sits for 8 s; Biscuit's
  sniff-and-sneeze underneath keeps it alive, but the 250,000 card is the most "lecture" moment. The night beat (bag into the tent, top-down panel) is clear.
- **Facts**: four, all from this run's sources (RCPod, AMC, REI ×2); conservative, nothing medical. The fix now (knock the ice off, dry socks) and the fix
  tonight (boots in a plastic bag in the sleeping bag; liners + insoles inside) are both shown on screen and in the VO.
- **Funny beat**: hopping stomp at the rigid boot → topples onto his bum (WHUMP, powder) → Biscuit pounces in to lick him. Reads, but the lick is partly
  hidden by Biscuit's body.
- **Animation**: weakest shot is 3.8–6.4 s: the foot-into-boot attempt is foreshortened and the hands rest on the knees, so "won't go in" relies on the stamp.
  Sock/boot swaps are instant. Stand-ups ease well; the walk-off is smooth. Biscuit trot from the tent with the socks is a nice beat.
- **Lighting / location**: new lakeshore kit: pink-dawn ice with boulders, a glowing dome tent under stars, a bright blue morning. Three distinct looks in one
  location; the ice reads as ice only after darkening it (first pass looked like snow).
- **Camera**: 3+ sizes per scene after the fix pass (wide establishing at 2.4 s, mediums, low close for the fall, crane-up ending). First pass was far too tight.
- **Sound**: icy knocks, plastic-bag crinkle, owl, Biscuit snore + sneeze, morning birds; A-minor → D-major → soft night → D-major music. -14.8 LUFS.
- **Engine improvements this run**: `staging()` now flags a cropped hat (backlog -6); lakeshore kit `shoreBase('shoreDawn'|'shoreNight'|'shoreAM')`, dome tent
  `tent13` + `tentGlow(k)`, prop boots `makeBoot13()` + `bootFrost(k)`, `feet13(p, 'grey'|'red'|'boots')`, `chipFx()` ice shards, `playBow()`, plastic bag
  with boots `bagHand`, overlays `toesBar()`, `sweatPanel()`, `bagPlan()`, `boot2D()`, audio `iceknock()`, `crinkle()`, `sneeze()`.
- **Analytics so far**: none yet (publishes tonight). Prediction: 400–1,200 views on day 1 if the snow-skill lane holds; avg view % 60–75 %.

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

## ep06 — Fire on snow (2026-12-21, publishes 21:00 UK Mon) — format: facts → goes wrong → fix, cold open on the failure
Prediction: reach closer to ep02/ep03 (snowy winter camp, a visible failure in frame 1) than ep04's 45 views; avg view % ~50 %.
Risk: two lessons in 37 s (fire base + snowy branch) could feel busy; the melt diagram's top half is empty sky.
- **Hook**: the strongest first frame so far for "something is going wrong": fire already sitting in a pit with steam rising,
  "HIS FIRE IS SINKING?!" in orange, Bramble's glasses fogging at 2.5 s, BISCUIT chip at 0.5 s. The question lands at 2.4 s
  and the answer starts at 4.5 s, inside the ~5 s window where ep01 lost viewers.
- **Story clarity**: fail → why (cross-section + close-up of the drowned logs) → try 2 → Biscuit plants his feet → snow
  dumps → fix → warm ending. Biscuit has a real job (spots the second trap) without talking. Clear.
- **Pacing**: 36.8 s, no line gap over 0.6 s. The melt scene (7 s) is the only explainer stretch; it has a moving diagram
  (heat arrows, meltwater pocket, FIRE OUT stamp) and steam in 3D. The dump has ~0.8 s of action before the line (intended).
- **Facts**: 2 sources found this run (The Ultralight Hiker; AMC emergency winter fire). Said only what they say: fire on snow
  melts, sinks and goes out; bare ground easiest; raft of wet wood, thicker is better; snowy branches can drop and snuff it.
  I didn't invent a "why wet logs" mechanism; the line says the raft keeps the fire up off the snow. Safety line includes
  local fire rules and putting the fire out.
- **Captions/overlays**: readable. Fix scene stacks three chips (fine, they arrive one by one). The `FIRE OUT!` stamp overhangs
  the panel's top-right corner slightly.
- **Camera**: first stills were too close everywhere (Bramble filling 107–131 % of the frame in the melt close-up, Biscuit
  covering him at the start of try 2, Bramble in front of the raft). Fixed: hook ~7 m away, melt shows only the pit,
  Biscuit enters from behind, Bramble moved back-left of the raft. The branch scenes are the flattest shots (static side view).
- **Lighting**: dusk for the failure, blue hour + firelight for the fix/end; the warm glow on the snow at the end is the
  nicest lighting moment the channel has had. The hook could use a touch more fire glow (the fire is half out by design).
- **Animation**: pit plug + puddle + tilting logs sell the sinking; logs drop into the raft one by one with a hand reach.
  Weak spots: the snow clump is small in frame and lands low (backlog #8); Bramble's walk with the armful is stiff (arms locked);
  Biscuit's "won't budge" brace reads as a lean, not a dig-in; the crouch is a dark lump (backlog #9).
- **Sound**: sizzle + bubbles + PSSSH when the fire dies, whine, bark, WHUMP, wet-log thunks, ignite whoosh, A-minor → C-major
  music turn at the fix. -14.2 LUFS after a +1 dB trim (first pass was -15.1).
- **Analytics on older episodes (to 12-18)**: ep03 1,206 / 55.0 % (still ~180 views a day), ep02 447 / 49.6 %, ep01 169 / 40.8 %,
  ep04 45 / 82.9 % (17 engaged; reach collapse, not a retention problem: curve flat at 0.82 from 30 % to 80 %). ep05 not in yet.
- **Next**: compare ep05 (forest myth) and ep06 (snow camp) first-48 h reach when the data lands (~12-23/24) to test topic family vs
  format; an insert close-up for impacts; a kneel pose.

**Owner feedback on ep06 (2026-12-21):** fine to publish as is. For future episodes: smoother, less robotic animation for
Bramble and Biscuit; a more dynamic camera (shot sizes, moves, more of the landscape); outdoors that looks different each
time; a story that keeps people watching (Bramble goes missing, someone gets stuck) with a funny beat (e.g. the snow
landing on Biscuit's head); no "*glasses fog*" chips. Applied the same day: playbook "Owner direction" section; engine
`life()` secondary motion, `camLife()` handheld drift, `shots()` multi-shot cameras with an establishing wide (demo in the
try-2 scene), new walk cycle, asterisk chips removed. Tested on stills (wide + low angle reframed after the staging check
flagged Biscuit blocking Bramble).

## ep07 — Sleeping warm on snow (2026-12-22, publishes 23:00 UK Tue) — format: story with stakes (night clock) → why → gag → fix
Prediction: snowy winter-camp topic + the on-screen "till dawn?" loop should hold viewers better than ep06's straight lesson;
avg view % ~50 % at 43.6 s. Reach: if it lands near ep02/ep03 (400–1,000 in 2 days) the topic family still works; the 23:00 slot
is the B leg of the A/B test. Risk: 43.6 s is the longest since ep04; the middle has two diagram scenes back to back (why, squash).
- **Hook**: wide establishing shot of a moonlit ridge with "-15°C ON THE RIDGE / FREEZING?!", night bar at 11:40 PM, cut at 1.9 s
  to Bramble shivering in his bag with breath puffs. The question lands at 4.5 s, answer starts at 4.8 s. The first frame is a
  wide where Bramble is small: weaker cover than ep06's close fire, but the title does the work.
- **Story clarity**: stakes (can he last till dawn) → why (ground drains heat) → worse (squashed fill) → Biscuit is fine (tail over
  nose) → the plan (foam pad) → the gag (Biscuit steals it) → the fix (R-value, stack pads) → dawn payoff with MADE IT!. Clear,
  and the night bar keeps the open loop visible.
- **Pacing**: 7 scenes, a cut or move every ~2–3 s. The why + squash diagrams are 12.8 s together, the slowest stretch.
- **Facts**: 5 sources found this run (REI, Sea to Summit, AMC, Alpkit, AKC). Said only what they say; the R2 + R3.5 = R5.5 sum is
  labelled EXAMPLE on screen and in the description. "R 5+ on snow" follows AMC's "at least 5" for winter.
- **Captions/overlays**: readable; panels sit between the night bar and the caption band. The night bar's clock chip is small (38 px).
- **Camera**: first pass was far too close everywhere (cameras 1–3 m; Bramble filling 87–389 % of the frame). Pulled back to 4–6 m;
  Biscuit's shot moved to his face side; the gag re-staged so the pad is behind Bramble (Biscuit no longer jumps across the lens).
  14 set-ups incl. two wides, an overhead, low side shots and an arc.
- **Lighting**: best sky yet: stars, moon, cloud sea, blue moonlight; dawn wide is warm and clearly "morning". Night interiors of the
  shot are a bit flat/blue-grey; Bramble's face is readable but could use a warm headlamp or rim light.
- **Animation**: shiver + teeth chatter + breath puffs sell the cold; sitting up in the bag is smooth; Biscuit's hop is quick and
  lands with a settle. Weak: torso plaid pokes through the bag sides, the reach to the pack is a bit stiff, the air pad is a flat
  slab with no visible inflation detail, Biscuit's curl reads as a block from behind (see backlog -1).
- **Sound**: wind, teeth chatter, snores, rustle/zip, foam scrape, hop thump, inflating breaths, ding on R 5.5, A-minor night music
  turning to C-major at dawn. -14.5 LUFS.
- **Analytics on older episodes (to 12-19)**: ep03 1,224 / 54.6 % (tail ended 12-19: 193 → 18 a day), ep02 447 / 49.6 %, ep01 169 /
  40.8 %, ep04 59 / 73.8 % (never pushed). ep05/ep06 rows not in yet.
- **Next**: check ep05/ep06/ep07 first-48 h reach + retention when rows land (~12-23 → 12-25), especially whether the night bar holds
  viewers through the diagram middle; fix the bag/torso poke-through; a warm rim light for night faces; shorter diagram stretch.

## ep08 — The North Star myth (2026-12-23) — format: myth vs fact inside a story with stakes
Prediction: myth vs fact + navigation (ep05's 83 %, 870 day-1 views) should start well; the risk is the 15–31 s stretch of mostly sky shots
(no faces), where a curve dip would tell me to keep characters in sky shots. Expect ~60–70 % average view.
What worked: the first frame is a clear cover (Bramble's face lit by the phone + PHONE DEAD. / CAMP IS NORTH), and the phone dies on screen
at 1.3 s, so the stakes are set before the first sentence ends. The sky teaching beat is the strongest visual so far: the Dipper is drawn
star to star, the two pointers ring up, a dotted line with 1–5 ticks climbs to Polaris, then a timelapse turns the whole sky round Polaris
(the "barely moves" fact shown, not told). The top-down shot with a red SE arrow vs a green CAMP: NORTH arrow makes "he was heading south"
instant. New location reads as different from every earlier episode (birch marsh, frozen pond, reeds, starry sky), and the campfire ending
gives warm colour after 37 s of blue. Biscuit has a real job (refuses the wrong way) and is named on screen at 0.3 s.
What didn't: the slapstick yank is weak: Bramble's lean-back is small and the second shot sees him mostly side/back-on, so the gag is more
told (NOPE / ?! chips) than shown. Stars are small on a phone and my rings sit over Sirius. Four sky-only shots (≈11 s) have no character.
The overhead map shot is a bare white field. The find line (8.1 s of VO) is the densest sentence on the channel; captions run fast there.
Facts: all from this run's sources (EarthSky Polaris + Sirius pages, NASA). Stylised: the Dipper is drawn at 72 % size so it and Polaris fit
a portrait frame (5x pointer ratio kept); noted in the description. Sound: steps, twinkles, leash boing, tick plinks on the 1–5 count,
fire crackle; -14.4 LUFS. Camera: 15 set-ups in 43.2 s (face close-up, over-shoulder to Sirius, side tracking, profile yank, dog close-up,
two-shot, sky shots, top-down map, timelapse, front medium, camp wide, campfire medium).
Next: keep a character in every sky shot; build the stumble properly (anticipation, bigger fall, front 3/4); glow-sprite stars.

## ep09 — Cotton Hoodie on a Winter Climb? Biscuit Was Fine (S60Xvacgymw, 44.0 s, publishes Thu 24 Dec 23:00 UK)
Watched 12 frames of the final file + 4 contact sheets.
- **Hook**: frame 1 is a medium on Bramble soaked, hugging himself, shivering, steam coming off him, "SOAKED IN SWEAT / ON A FROZEN PEAK", Biscuit
  named on screen in the first second. Clear stakes. Weakness: the wet hoodie reads as "dark grey hoodie" more than "soaked" on a phone; the steam does
  most of the work.
- **Story**: cold open → flashback to the morning (thumbs-up, MYTH!) → the climb soaks him → why → gag → try two → vent → back at the summit dry. It's
  a clean loop (first and last shots share the summit framing). The open question ("what went wrong?") is answered at ~11 s, earlier than ideal; the
  second open thread ("will he get warm?") carries the rest.
- **Pacing**: no dead seconds in the VO, but the why scene is 8.5 s of diagram over a static hugging Bramble: the likeliest drop point. The fix scene's
  three layer pops keep it moving.
- **Facts**: 5 facts, 5 sources found this run (REI, Harvard Health, SectionHiker, Princeton Outdoor Action, Advnture), all in the description.
  The 25x figure is said as "about twenty-five times" and shown as "~25×".
- **Captions/overlays**: readable, inside the safe area. The layer list (1 BASE / 2 MID / 3 SHELL) is the clearest teaching overlay so far.
- **Camera**: 13 set-ups, mediums at ~5 m after a first pass that was far too close (3.5 m filled the frame with his torso: fixed before render).
  Low 3/4 for the gag, arc in the fix, a rear 3/4 over the valley at the end.
- **Lighting**: the morning trailhead looks crisp and wintry; the late-afternoon summit makes the snow beige (see backlog -3).
- **Animation**: hug and shiver read well; thumbs-up OK; Biscuit's shake reads thanks to the powder burst and SHAKE SHAKE text but is small in
  frame; the fleece pull-off is an arms-up pose with an instant swap. Feet sink a little on the slope.
- **Sound**: teeth chatter + wind under the hook, rewind on the flashback, fur flaps for the shake, rising plinks for each layer. Loudness -14.3 LUFS.
- **Prediction**: reach close to ep06 (snowy family + viewer-requested topic); average view % 60–70 %, a dip around 13–21 s (diagram), a smaller
  drop in the last 10 % than ep06 (0.49 → 0.30) because there is no end card.
- **Next**: cool the summit mood; give the character an action under long diagrams (or cut the diagram to ≤6 s); film the gag closer.

## ep10 — Two Trails Left Camp… Which One Is Biscuit's? (fox vs dog tracks, 39.6 s, PeIZEjdCaEg, publishes Fri 25 Dec 22:00 UK)
- **Hook**: frame 1 = worried Bramble + "BISCUIT IS GONE!" (works as a cover). The A/B question lands at 2.3 s, but the crane starts tight on his back,
  so the trails and the B badge only read from ~4 s. Should have opened the wide higher. Prediction: better 0–10 s hold than ep07 (question to answer).
- **Story/pacing**: clear stakes → wrong choice → fox gag → lesson → right choice → reunion. Weak spot: 6.6–11.6 s is 5 s of walking before the fox
  appears (two shots, chips, but no event); next time cut the walk to ~3 s and get to the reveal by 9 s.
- **Facts**: three, all from this run's sources (FMR, Woodland Trust, USFWS), shown with clear diagrams (back paw dropping into the front print, one-line
  trail, diamond vs round print). Good teaching density for 40 s.
- **Gag**: fox popping up nose to nose behind the log + Bramble falling on his bum + glasses fogging from the fox's breath reads well in the side shot.
  The powder burst is a few big translucent hexes close to camera; acceptable, not pretty.
- **Animation**: fox trot reads (black socks, big brush); walk/jog cycles fine; Biscuit's jump-hug is a tangle (overlap ~50 %), kneel looks like a crouch.
- **Camera**: 15 set-ups, 3+ sizes, high overhead on the zigzag jog is the best shot of the episode. Two shots needed 3–4 still passes to stop props
  (log, bushes, the big spruce) blocking the action: new props near the action need a quick collision/occlusion check (backlog #2 again).
- **Lighting**: sunrise key from the east with a cool sky fill keeps the snow white (ep09's beige-snow issue fixed); some mid shots are flat white.
- **Captions**: readable; words pop from 40 % scale so first frames of a chunk look small (fine in motion).
- **Sound**: wind + birds, footsteps, fox yip, whump on the fall, paw plinks, sleigh bells over the warm C-major end (Christmas Day release).
- **Older episodes**: ep06 now 1,217 views / 91.7 % avg view (best). ep07 242 first-day views, retention drop 1.06 → 0.65 between 4 s and 10 s,
  matching my ep07 note that the night-clock open was slow. ep08/ep09 data not in yet.
- **Next**: start the reveal wide; reach the first event by ~8 s; stage reunions side-on; if tracking does well, a "which way did it go?" follow-up.

## ep11 — Winter Sun Can't Hurt Your Eyes? Biscuit Wore Doggles (snow blindness, 42.8 s, 4Fwh1lPLuGo, publishes Sat 26 Dec 20:00 UK)
Watched 10 frames of the final file + three contact sheets.
- **Hook**: frame 1 = Bramble on a sunny glacier with white-fogged shades, Biscuit beside him, "ON A GLACIER / SHADES OFF?!" — the problem is readable without sound
  and the face sits below the title. Stakes ("3 KM TO THE HUT", hut in shot) land by 3.5 s; MYTH! at 7.4 s. The wide at 2.6 s shows them from behind, small: fine
  for scale, but it's 2.4 s with no face. Prediction: average view % ~60–70 %, first-10-s drop softer than ep07.
- **Story/pacing**: clear chain (shades off → why UV is strong here → what it does → fix with what you have → better fix). No dead seconds; the danger scene
  (7 s of diagram + stamps) is the slowest part. 42.8 s is ~5 s over the 37–40 s sweet spot of ep05/ep06.
- **Facts**: all five from this run's sources (Better Health Victoria, AAO, Utah Health, Smithsonian), conservative; no treatment advice; real-shades fix stated last.
- **Camera**: 3+ sizes per scene, every shot moving. First pass had most shots too tight for portrait; fixed before render. The fix close-up (box in hands,
  from the side) is the weakest framing; the bench ending is cosy and readable.
- **Lighting**: the new bright glacier mood finally gives the channel a blue-sky daytime look; snow stays white, rock walls give contrast. Shadow acne
  checkerboard on far walls in the bonk close-up (backlog -5).
- **Animation**: the squint reads at close range (eyes + brows), shades-up and goggles-on read; walk cycles fine. The eye-rub mitt covers the face for ~3 s.
  Bonk is a decent beat (wand wobble + head shake) but small in frame; could use a cutaway on impact.
- **Sound**: brighter D-major loop, minor drop with a heartbeat under the danger beat, glare shimmer, bonk + boing. Voice clear over the ducked bed.
- **Next craft steps**: shadow fix on the walls; a staging "both in frame" check; a look-into-the-sun silhouette shot kit; impact cutaway helper.

## ep12 — His Fire Won't Catch… and Only One Match Left (birch-bark tinder, 39.6 s, xr1u_N9SuGc, publishes Sun 27 Dec 20:00 UK)
Format: goes wrong → fix, strictly forward (no flashback), running 3-match counter. Watched 16 frames of the final file + three still passes.
- **Hook**: strong. Frame 1 = match dying against snowy wet logs, "FIRE WON'T CATCH!" + "2 LEFT" counter, Biscuit named at 0.7 s; the second match fails on
  camera and "1 LEFT!" stamps at 5.5 s, right inside the 4–10 s window where ep09 lost two thirds of viewers. Open question (will the last match work?) pays off at 34.4 s.
- **Story/pacing**: no dead seconds; a cut or move every 1.5–3 s; the gag (Biscuit's branch swings round, WHUMP) lands at 14.5 s as a mid-video lift.
  The fix section is fact-dense (twigs, snap test, kindling size, bark, betulin) — 5 facts in 16 s, slightly crowded; the ladder card is on screen only ~2.5 s.
- **Facts**: all from this run's sources (MDC, Smokey Bear, NPS, Survival Kompass, Gardening Know How), conservative, plus a fire-out line in the description.
- **Camera**: 3+ shot sizes, nice sunset wide at 2.2 s. Weak: snap-test and bark close-ups crop the hat and sit too tight; the end close (34.5 s) is mostly torso.
- **Lighting**: the best mood yet: low pink sun through white trunks, then blue hour where the fire glow reads warm on Bramble and Biscuit.
- **Animation**: strike-and-hold arm move reads; teepee builds stick by stick; the sit-fall after the hit is quick but readable from the front. Weak: the bark peel is
  hidden behind his forearm; kneel at the log reads as standing behind a slab.
- **Sound**: match strike/flare, sizzle on wet wood, crisp twig snap vs wet creak, crackle growing with the fire, minor → major music switch at the fix.
- **Prediction**: back in the ep06 lane (fire skill, cold open on failure, ~40 s) — expect 600–1,200 first-day views and avg view % above 70 %; the key number is
  retention at 10 s vs ep09's 0.36.
- **Analytics on older episodes**: ep08 confirmed flop (6 views, 0 on day 2); ep09 101 views, 34.9 % avg, cliff at 4.4 s (flashback cut) — see analytics.md 12-27.
- **Next**: hand-work close-ups from 3.5 m (backlog -6); film kneels side-on; give each fact card ≥ 3 s (cut one fact rather than rush).

## ep15 — The cornice (58TvzYDID2w, 46.4 s, publishes Wed 30 Dec 21:00 UK)
Honest review from the final file (log/sheets/ep15-cornice.jpg, contact sheets during the build):
- **Hook**: strongest frame 0 so far: the cutaway shows him and Biscuit on a white lip with the dark drop under it, and the four lines are complete on frame 0, said and written the same. Characters are small (~13 % of the height); a closer cutaway would sell faces, but the danger is the point.
- **Story/pacing**: no dead seconds; every bar is a new angle; the turns land (crack behind him → steps back → Biscuit still out there → can't go back → sausage → crack opens → black → he made it). The facts are spoken as story beats. Risk: 46 s is 11 s longer than ep14; the lesson block (38-43 s) is a lecture-ish coda, though short.
- **Facts/safety**: all from CAIC, SAIS, avalanche.org, advnture (sources in the description). Conservative: he does NOT go back out on the lip; "stay well back" is the takeaway. The story never tells anyone how to escape a cornice (no source for that).
- **Animation**: walk and kneel read; Biscuit's sit, run and jump-hug are cute and readable; the turn-around is a smooth yaw with no foot steps. Stiff arms in the fear pose. The hug arms pass through Biscuit a little.
- **Lighting/look**: the owner's look is there (edge light, bloom, violet whiteout, warm key on faces). The snow blows out in low angles (I darkened the snow and lowered bloom, but b11/b17 are still very white).
- **Camera**: much better after the re-block; b22 (footprints) has no character, b17 shows Biscuit too small.
- **Sound**: driving 150 BPM beat with the hit on the crack, wind bed, snow cracks, a yip and the collapse whumpf; voice sits ~6 dB above the music (owner's 4-6 dB rule from Built Like That); -14.3 LUFS.
- **Next improvements**: soft-sprite powder; a character in every wide; Biscuit's run filmed closer; mitt hands; a small step pattern when Bramble turns.

## ep16 — Through the ice (80AkENfnW4c, 29.4 s, publishes Thu 31 Dec 21:00 UK)
Honest review from 12 frames of the final file, three still passes and log/sheets/ep16-through-ice.jpg:
- **Hook**: frame 0 is a split: him in the black hole, arms up, his footprints and Biscuit behind him on the shore (the answer is in the picture before anyone says it), and his legs hanging in dark water below. Both lines are complete on frame 0 and said the same way. Weak: the underwater half is dim teal and his legs are small; the red line's glow is busy at phone size.
- **Pacing**: no set-up and no dead seconds; a new angle each 1.4 s bar (split, face close-up, top-down, waterline, underwater, over-the-shoulder POV, Biscuit close-up, side, black, top-down roll, wide, two-shot). The drop lands on the top-down at 4.2 s instead of on a set-up. The black beat (18.2-19.6) with only the red bar and heartbeat works as the low point.
- **Facts/safety**: sources disagree on the 1-10-1 timings (NWS: gasping 2-3 min or more; coldwatersafety.org calls 1-10-1 a myth), so the script uses only what all of them support: get breathing under control first, arms weaken with time so get out early, turn back the way you came, arms on, kick flat, slide, don't stand, roll away, get warm. No rescue-by-others advice on screen.
- **Animation**: gasp/flail, the turn in the water and the kick-to-flat read; the roll reads in the top-down. Weak: arms on the ice pass through the ice edge slightly; walking up the bank is a plain walk cycle; Biscuit's bark jaw is small at that distance.
- **Lighting/look**: warm sunset key against the cold blue water works; snow still blows out in some low angles (b16-b19 very white).
- **Camera**: first pass had 3 bad blocks (hands close-up inside his arm, face-down slide from the front, a far-target back shot leaving him under the tracker); all re-blocked before the render.
- **Sound**: 171 BPM skip beat with a marimba hook, a heartbeat that speeds up from 78 to 118 BPM, water slosh, a crack + splash on the snap, Biscuit yips; voice ~6.4 dB over the music; -14.2 LUFS.
- **Analytics on older episodes**: ep12 grew to 396 views but only 15 % engaged; its steepest fall is 4.8-7.5 s, as the hook question hands over to the set-up shot. ep13 has 33 views (weak). ep14/ep15 have no data yet.
- **Engine improvements made this run**: Biscuit has a hinged lower jaw for barking (`pose({bark})`, cast.js); Bramble's beard is darker with less rim light (it read as a red mask under a warm key); `heart` and `slosh` story sounds in beat_music.py.
- **Next**: water reflections/fresnel so open water reads from above; soft spray sprites; give the underwater half more light on the subject.

## ep17 two camps (2027-01-01) — nMj1DVtiNJg, 38.4 s, publishes Fri 22:00 UK
Honest review from the final file (frames at 0.5, 6, 9, 12.5, 20.5, 26, 30, 33 s) and three still passes.
- **Hook:** frame 0 reads: two Brambles side by side, orange tent vs green tent, "SAME BRAMBLE / SAME NIGHT / ONE OF THESE CAMPS / FREEZES", tracker showing HOLLOW 28°F vs SLOPE 28°F. Weakness: the two strips look alike at a glance (both have trees behind); the hollow should look more obviously low and open (creek in frame).
- **Pacing:** one shot per 1.6 s bar, the split returns at 0, 11, 26, 32 s so the 'which one?' question never goes away; black 4 A.M. bar lands on the music's quiet bar. No dead seconds; the 34-38 s question hold sits on a split that matches frame 0 for the loop.
- **Facts:** all five from UBC ATSC 113, Skurka and REI this run; '10°' is stated as 'up to', temperatures called illustrative in the description; the safe-spot line includes 'nothing above him can slide' (avalanche) and the description adds dead branches.
- **Animation:** Biscuit's walk uphill and arrival at the green tent read well; the frost shake is small. Sleeping-bag Bramble is a stiff blue sausage; payoff arms-up is good.
- **Lighting:** night is finally navy with warm tent glows (first pass was blown out: rim directionals light the whole snow plane). Sunrise is hazy pink rather than gold; slope vs hollow contrast at dawn is weak.
- **Camera:** wides with HOLLOW/SLOPE labels explain the geography; the b5 low shot of cold air sliding past is the weakest (sprites read as snow dots).
- **Sound:** voice ~5 dB over the music (target 4-6), wind bed, frost pings, three yips.
- **Older episodes:** ep13 149 views / 19 % engaged / 43 % avg view; fall at 4.7-5.9 s (hook → lecture), as predicted by the ep12 pattern. ep15/ep16: no rows yet.
- **Engine improvement this run:** `K.shotX()` (left/right column split with bloom) and `K.label()` (floating label over a 3D point) added to engine/cine/cine.js.


## ep18 tree well (2027-01-02) — co9lFvLkxj4, 32.9 s, publishes Sat 20:00 UK — WILDCARD: Biscuit's POV
Honest review from 15 frames of the final file (0.05, 3, 5.8, 7.6, 11, 13.2, 19.8, 23.2, 25, 28.5, 30.5, 31, 31.5, 32.6, 32.9 s) and five still passes.
- **Hook:** frame 0 = pup-height view with Biscuit's snout at the bottom, two legs in snowshoes sticking out of the snow at the foot of a big spruce, "I'M BISCUIT / MY HUMAN JUST FELL IN / HEAD FIRST" complete on screen and said the same way. Reads with the sound off. Weak: the legs sit small and high in the frame, and the snow under the tree is a big flat white area.
- **Pacing:** one shot per 1.73 s bar; the "wrong end" bust lands at 10.4 s, right where ep14 lost people (7-10 s), so something happens there instead of an explanation. Black beat at 22.5 s on the music's quiet bar. b9 (the run round the trunk, 15.6-17.3 s) is the weakest shot: mostly snow, nothing new happens.
- **Facts/safety:** all five from Wikipedia, Ski Utah and Timberline this run; "9 in 10" = the 90 % of volunteers who could not self-rescue (all three agree). The risky part, a dog doing the rescue, is answered inside the story ("I can't call for help. Go with a buddy who can.") and again in the description. The "snow to his face" centimetres are illustrative.
- **Animation:** kicking legs and the calm-down read; Biscuit's dig pose in the wide is convincing; the snout and paws read as a dog's view. Weak: the paws are simple capsules; hands-round-the-face in the X-ray is approximate (hands beside the head, not cupped); the sitting Bramble at the end floats a little above the snow.
- **Lighting:** first sunny daylight episode in the cine look; bright snow blew out in POV until I darkened it and lowered bloom for rig shots. X-ray blue-white reads as "inside the snow". Still quite white overall in the POV dig shots.
- **Camera:** POV at pup height with bob on runs and shake on digs is genuinely new for the channel. First pass had the camera inside Biscuit's own body and snow spray flying into the lens; both fixed before the render.
- **Sound:** 138 BPM gallop drums, square lead, new `dig` and `pant` effects, three yips; voice ~5.8 dB over the music.
- **Older episodes:** ep14 155 views / 17 % engaged / 85 % avg view; fall at 7.0-10.1 s on the 'why' line, the fourth video in a row to lose people when the explanation starts. ep15 (first story-style) 18 views / 23 % avg view on its first partial day: too early, but not a good sign. ep16/ep17: no rows.
- **Engine improvements this run:** `makePOV(cam)` (Biscuit's snout, paws and tongue on a camera) added to engine/cine/cast.js; `dig` and `pant` story sounds in beat_music.py; tree-well/X-ray notes in the PLAYBOOK engine map.
- **Next:** if the POV works, a Biscuit-POV series slot (paw care, avalanche beacon search); make the legs bigger in frame 0; give each POV shot one dark shape (trunk, Bramble, pit) so it never turns into flat white.
