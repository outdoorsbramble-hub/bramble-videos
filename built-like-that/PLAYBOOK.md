> **OWNER DIRECTION 2027-01-02 ~09:00 UK (newest): "please can you re design the people in the videos they are so ugly".** Done the same morning: `engine/beat/rider.js` is a NEW people kit
> (one sculpted head with no jaw ball, open eyes with iris + pupil + catch-light and lids that blink via `eyes(k)`, soft nose, real lips that part and smile, cheeks, ears, proper neck, shaped male/female torsos,
> tapered arms and legs with no puppet balls, hands with a palm, four fingers and a thumb, collars, hems, cuffs, sneakers, fabric weave; hair styles 0 side-part crop, 1 ponytail, 2 bun, 3 balding with grey side curls
> + glasses (`glasses: false` to drop), 4 bob). Same API and joint lengths, so `act()`, `ride()`, `stand()` poses work unchanged. Before/after: `episodes/sample-people/people_before_after.jpg`; turnaround harness
> `episodes/sample-people/lowpoly/scene.js` (render stills of b00-b04 to check people after any change). ep38-ep43 now import `rider_v1.js` (the old kit) so they re-render as published; never use v1 for new episodes.
> Lids: do NOT set `lid[i].scale` / `.position` any more (ep43 did); call `r.eyes(0)` for shut eyes (sleeping), `r.eyes(1)` open. Check faces in close stills before every render.

# Built Like That — producer playbook

> **OWNER DIRECTION 2026-12-31 ~10:00 UK (newest; overrides the blueprint-only style trial below):** "the chair video that I just saw wasn't too bad... it had a good combination of
> the animation that we're trying to go for, plus the blueprints. So ideally we can keep it like that, but... I just need way more detail actually on the actual animation figures...
> It's just the fact that you're literally animating like still people... I want to make it more fluid... the actual characters need to be more detailed, like more real life looking.
> ...with the hook, you literally explain the whole thing in the hook already... it was good that you made the guy fall over on his chair, but you literally explained why he fell over straight away."
> - STYLE = the ep33 (office chair) mix: 3D animated scenes with people (low-poly kit + `Fig`) for the story, and blueprint diagram cut-ins for the explaining. This is the HYBRID; the style trial
>   below is replaced by it (blueprint-only and low-poly-only pairs are no longer needed).
> - PEOPLE: far more detail and more lifelike (clothes with collars/cuffs/seams, hands with thumbs, hair, faces that react) and FLUID motion: nobody frozen, continuous secondary motion
>   (sway, breathing, head bob, follow-through on arms). Check people in close stills before every render.
> - HOOK: show the failure and the drama, but NEVER the reason. No "because", no answer words, no hint of the design in the hook; the why arrives only after the drop.

> **OWNER DIRECTION 2026-12-30, 22:35 UK (newest; overrides STORY_STYLE.md, the cine kit, the low-poly look and INNOVATION.md's story-style default FOR THIS CHANNEL):**
> "I think we need to go back to the blueprint sort of style videos we had originally, and just simply add the music and the little hook at the start... I want to see the sort of
> blueprint-esque and animation style like that. I've watched our recent videos and they're not performing well... they're really bad."
> - LOOK = the original 2D blueprint (ep02 v1): navy grid, frame border, "BUILT LIKE THAT / DWG No." header, line drawings drawn in, orange = danger, cyan = the clever bit, mono labels
>   ("ELEVATION", "PLAN", "TEST 01"), calm framing, bottom caption pill in Space Grotesk with key words coloured. People, when needed, are blueprint figures (outlined tubes).
> - KEEP the locked music hook: pre-drop hook with the failure hitting people from frame 0, drop on the cut to the first story shot, narrator over quieter music, question last, alone, held 2 s+, 62 s+.
> - Kit: `episodes/sample-blueprint/render.py` (cairo, renders 24 s in ~10 s) + `engine/beat/` for voice, music and mix. Fonts: Space Grotesk (github floriankarsten/space-grotesk 2.0.0 zip,
>   ttf/static) and JetBrains Mono (/mnt/skills/examples/canvas-design/canvas-fonts/) into ~/.fonts, `fc-cache -f`; `pip install cairocffi`.
> - OWNER APPROVED THE BLUEPRINT SAMPLE (30 Dec, ~22:50 UK, after watching it): "upload a couple of these, see if the views are any good. If not... the one after this one, the animation
>   style you've made seems to be working a little bit better, but just keep trialing between them all. Ideally I'd kind of want like a mix of like this one and the one that was doing alright."
>   (The sample itself is 24 s with no sources: never post it.)
> - **STYLE TRIAL, in this order:**
>   1. ep38 and ep39: BLUEPRINT (sample-blueprint look) + music hook. Full episodes, 62 s+, sourced, monetisation checklist as always.
>   2. Judge both at ~24 h (Instagram views, skip, avg watch) and on YouTube when its data arrives, against the LOW-POLY baseline that was "doing alright": Instagram ep23-ep28 and ep32-ep33
>      ~950-1,340 views at 24-48 h, skip 20-28 %, avg watch 21-30 s; YouTube ep20-ep28 ~1,000-1,400 views, 52-59 % average viewed. If blueprint lands below that, switch to LOW-POLY
>      (`engine/lowpoly/`, the ep28-ep33 music-hook build with ep32/33's model detail and louder music) for the next two.
>   3. Then a HYBRID, the owner's ideal: low-poly 3D models and people shot on a blueprint set (navy background, grid floor, cyan/white edge lines, orange for danger, mono labels,
>      bottom caption pill) with blueprint line-diagram cut-ins for the explanation.
>   4. Keep trialling between the three in pairs, log every pair's numbers in log/schedule.md with a verdict, and tell the owner plainly which is winning. The cine/story style is OUT
>      unless he asks for it again. Inside a pair, keep the look fixed so the comparison is clean; vary topic, structure and staging as INNOVATION.md asks.
> - YouTube ep36 (cL-p38pnm20) and ep37 (dK1kRLpsp4k) were pulled at his request: set back to private with no publish time (Windsor cannot delete; he can delete them in YouTube Studio). Their Thursday
>   slots are free again: the next YouTube upload takes the earliest free slot from now, not after ep37.

> **READ `/INNOVATION.md` (repo root) FIRST, owner's priority since 2026-12-29: every episode must visibly change, based on where viewers left and what better Shorts do. It overrides older format rules here, except the owner's LOCKED list in it.**

> **START HERE: the 2026-12-29 DETAIL + MUSIC direction, the 2026-12-28 evening HOOK direction (physical hit on a person, everyone moving, no POP words), then the 2026-12-27 MUSIC-HOOK FORMAT + HOOK LAB sections, override older rules.**
> **UPLOADS CHANGED 2026-12-28 19:35 (owner: "I've linked the Built Like That YouTube now via Windsor AI. Can you use that instead of Buffer?"):
> YouTube = Windsor account `286774` (connector `youtube`, login sannshopify@gmail.com, channel name "Built Like That"). Instagram stays on Buffer.
> The Buffer 1-a-day YouTube cap no longer matters. This overrides every older line about Buffer for YouTube, "never upload with Windsor", id 203257 and the
> one-per-24-h YouTube queue.**

## YouTube via Windsor (2026-12-28)
- Before every upload: `get_data` (connector youtube, accounts ["286774"], field account_name) must return exactly "Built Like That". If not, upload nothing to
  YouTube, still post Instagram, and tell the owner. NEVER use 251835, 252044, 252121 or 252156: those are other channels.
- `youtube_upload_video`: commit-SHA raw.githubusercontent.com URL of the mp4 (max 100 MB; keep it in the repo until the upload AND the Buffer asset are done),
  title "<Question>? #shorts", the usual sourced description, tags, category_id "27", made_for_kids false, privacy_status "private", publish_at = the slot (ISO 8601).
  If the slot is under 15 min away use privacy_status "public" without publish_at.
- NEVER also create a YouTube post in Buffer: it would publish twice. Three old ones (ep29-31) sit in Buffer as DRAFTS on purpose; leave them.
- YouTube slots are 12:30 / 17:00 / 21:00 UK, max 3 a day. `log/youtube_queue.json` is the record of what is booked (Windsor does not show publish times).
  A new episode takes its own Instagram slot, and on YouTube the EARLIEST FREE slot after the last booked one. Because of the old cap YouTube runs two slots behind
  Instagram; that is fine. Do not squeeze in extra posts to catch up (owner is wary of posting too close together).
- If Windsor refuses (daily limit or error): do not loop. Leave the mp4 in videos/, set the queue row to "failed" with the exact error, tell the owner; the next run
  uploads waiting videos first.
- RETENTION IS NOW AVAILABLE for this channel: average_view_percentage, average_view_duration, engaged_views / views, subscribers_gained, and the curve
  (`audience_watch_ratio` by `elapsed_video_time_ratio`, one video at a time with a `video` filter). Analytics lag about 2 days. Use it in HOOK LAB every run.

Everything for the channel **Built Like That** lives in `built-like-that/`. Never touch Bramble Outdoors files
outside this folder, and never use Bramble's YouTube account.

- Publishing: **Buffer** (organization "twitchclipdd", id 6828b15830d408bb78643809). Built Like That channels:
  YouTube "Built Like That" **6b208536b77058c040c71f13**, TikTok "builtlikethat_" **6b208a4bb77058c040c79d8e**,
  Instagram "builtlikethat_ig" **6b20893eb77058c040c790e8**. Use ONLY these three ids (check with list_channels
  if anything errors; never guess). Every episode goes to all three.
- Windsor.ai is NOT used to upload Built Like That (its free plan's 1 upload/day belongs to Bramble). Windsor may
  be used read-only for YouTube analytics: connector `youtube`, accounts ["203257"] (Built Like That) only.
  (owner, 2026-12-23) Windsor also has the Built Like That INSTAGRAM, read-only: connector `instagram`, accounts ["17841473046649254"] (builtlikethat_ig) only
  (never "tickbybit" or other accounts). Use it for per-reel views, reach, avg watch (`media_reel_avg_watch_time`, ms), **skip rate** (`media_reel_skip_rate`
  = the hook score), likes/comments/shares/saves and `followers_count`. As of 23 Dec the Built Like That YouTube (203257) is NOT in Windsor: use Buffer's
  YouTube metrics and never read the other YouTube accounts listed there.
- Hosting: push the mp4 to `built-like-that/videos/<slug>.mp4`, then Buffer `upload_asset` with
  url `https://raw.githubusercontent.com/outdoorsbramble-hub/bramble-videos/main/built-like-that/videos/<slug>.mp4`
  (one asset, reused for all three posts). Once the asset is "ready", delete the mp4 from the repo and push.
- The owner has handed over all posting decisions: how many per day, which times, what works. No questions; log
  every decision with its reason in `log/schedule.md`.

## What the channel is
Blueprint-style animated Shorts on the engineering behind everyday things: why it is *built like that*.
Each episode answers one "why is X shaped/built like that?" question with real history, real physics.
Audience goal: monetisation via YouTube Partner Program, so every episode must be original, educational,
clearly different from the last, with a real narrative (YouTube's inauthentic-content rules).

## OWNER DIRECTION 2026-12-29 midday (after watching ep32) — FAR MORE DETAIL ON EVERY MODEL + LOUDER, CATCHIER MUSIC WITH A REAL DROP. Overrides anything plainer below.
Owner: "the detail on the stuff is so bad ... we're looking at one plank of bonnet ... what even am I looking at? ... add as much detail as you can." And: "you can barely hear [the music], and it's not
even that catchy ... the beat drop sucks ... make one that sounds good."
- DETAIL: no hero object may be a plain box/slab. Model what makes it recognisable: rounded/bevelled shapes (ExtrudeGeometry + bevel, smooth normals), seams/piping, panel lines, fixings,
  hinges, labels/textures (canvas textures for screens, keys, notices), secondary parts (ep33 chair: padded seat + backrest with piping, curved back on a plastic shell, T-armrests,
  mechanism + lever, gas-lift bellows, ribbed tapered legs, twin-wheel hooded castors). Sets get props everywhere (ep33 office: keyboards with keys, mice + mats, phones, paper stacks, pen pots,
  sticky notes, monitors with UI, drawer pedestals, cables, pictures, clock, notice board, ceiling grid, water cooler). GATE QUESTION on every close-up still: "can a stranger tell what this is
  and which part we are looking at?" If not, add detail or label it before the full render.
- MUSIC: voice only 4-6 dB above the music under him (beat_mix.py now ducks less; was 6-9 dB). A short catchy RIFF (one bar, repeated, answered on bar 4) rather than a wandering melody, plus a
  higher counter-line (hook2) in the big sections. The DROP must hit: beat_music.py `punch` (default 1.35, ep33 1.45) scales the kick, adds a sub under it and a sub-drop sweep + bigger boom/crash
  at each hit. Check by numbers: music alone should jump ~9 dB at the drop (ep33: -21.5 -> -12.0 dB RMS) and the mix ~4 dB.
- ep32 (bonnet) is the example of what not to do: the bonnet and car were plain extrusions with no panel gaps, badge, wipers, lights detail or engine-bay parts.

## OWNER DIRECTION 2026-12-28 evening (after ep31 v1) — THE HOOK MUST BE PHYSICAL DRAMA WITH PEOPLE IN MOTION. Overrides anything softer below.
Owner: "Why is the first hook on the video, everyone's standing still? ... add way more detail to the people ... I want like the champagne bottle hitting someone's eye or hitting
someone ... You don't need to add like the word pop ... You really need to hook something with a dramatic start, and you're failing to do that."
- Frame 0: the failure is already ON its way into a person (mid-air, mid-fall, mid-burst), and it STRIKES someone within ~0.3 s: a cork in the face, a lid on the foot, spray in the eyes.
  Show the hit and the reaction (head snaps back, hands to face, stagger, something knocked out of their hand). Shown as a knock, not an injury: no blood, wounds or lingering pain
  (advertiser-friendly; the "nobody shown hurt" hard rule still means no injury on screen).
- EVERYONE moves from frame 0: dancing/working/chatting with real motion, then each reacts at their own moment (duck, flee, cover face, recoil). No frozen poses in the hook, ever.
- No sound-effect words on screen (POP!, BANG!, SMASH!, HISS...). Let the picture, the impact burst and the sound do it. Captions only.
- People with more detail: the kit Fig now has eye whites, brows, nose, ears and `f.expr(k)` (0 calm .. 1 shocked: brows up, mouth open); give them costume/props for the setting
  (ep31: striped party hats, a flute in hand kept upright with `upright()`). Medium shots that show faces reacting are wanted in the hook (no extreme face close-ups).
- Make small fast objects readable: a 2D motion streak behind them and a spiky impact burst where they land (ep31 `streaks()` / `impact()`); camera shake on each hit.
- Reference: episodes/ep31-champagne-cage/lowpoly/scene.js `celebrate()`, `recoil()`, `duck()`, `cover()`, `hookPeople()`, `targets()` (measures where a head/hand will be at the
  impact time so the object really hits it).

## OWNER DIRECTION 2026-12-27 — MUSIC-HOOK FORMAT, EVERY NEW EPISODE. Overrides every older structure, hook, soundtrack, caption, ending and person rule below.
Owner sent a viral example, had a sample built (Citicorp, `episodes/sample-beat/`), and approved version 2 ("that's much better… apply this to future Built
Like That"). Episodes already made or scheduled stay as they are: never re-make them (he is conscious of usage).
**Shape**
1. **Hook, 0 to ~7 s, quiet melody.** Frame 0 is already mid-disaster: the thing failing AND people caught up in it (running, sliding, grabbing, looking up).
   Three fast shots (outside / inside with people / the worst moment), narrator says the whole story in one breath, cut to black just BEFORE impact, then a
   sudden calm shot with the twist ("and nobody inside was told"). No title card, no logo, no zoom on an empty building (he called that weak).
   If the failure never really happened, the words must say so ("feared", "could", "imagine"). People are affected, never hurt or crushed on screen.
2. **PRE-DROP -> DROP (owner's must-keep, 2026-12-27: "almost like a pre-drop when they were explaining the first animation and question, and then the beat
   drop was on the start of the new thing. Make sure you keep that sort of hook for future videos").** All of point 1 plays over the PRE-DROP: melody, no
   drums, a riser building under his last line, then a 0.1 s silence. THE DROP lands on the exact frame of the cut to the first shot of the story proper (new
   place, new light, brightest and clearest picture). He finishes the hook before it and stays silent ~0.5 s after it. `beat_voice.py` stops the build if a
   line runs over the drop. Tune, tempo and staging may change every episode; this pre-drop/drop shape may not. HOOK LAB may move the drop (5-8 s), never remove it.
3. **Story on the beat:** one shot per bar (1.6-2 s), short spoken lines, captions that follow him. One idea per shot.
4. **Quiet dip** (a second, shorter pre-drop) at the tensest point (~60 %), then a **second drop** on the shot where the story turns.
5. "It's built like that for a reason" + logo stamp. A spoken NEXT teaser is optional and comes BEFORE the question.
6. **The question is last, captioned, alone, and HELD at least 2 s after he stops talking** (owner: "I want to ask it, and then it stays up there for a couple
   of seconds so people can ponder"). No logo, pill, teaser, answer or fade over it; soft music underneath. `beat_voice.py` enforces this.
**Sound:** narration ALWAYS (am_michael). Music under him at 4-6 dB (owner 2026-12-29: was too quiet at 6-9), blooming in the gaps. Original music only; a new tune every episode.
**People:** use `Fig` from the kit (he approved the smooth toy figures' video); no face close-ups. Vary seeds. More of them, in more shots, beats one hero.
**Length** 62-75 s. Truthfulness, sources and the monetisation checklist are unchanged. No two episodes in a row may share hook staging, tune or drum pattern.
**Build** (cheap: reuse the kit, do not rebuild it)
- Setup in a fresh session: `pip install --break-system-packages kokoro-onnx soundfile scipy`; copy Anton-Regular.ttf to `~/.fonts/`
  (`find /usr/share/fonts -iname 'Anton*'`, otherwise npm `@fontsource/anton` converted with fonttools) beside the usual Space Grotesk / JetBrains Mono.
- `voice/beat.json` (copy the shape from `episodes/sample-beat/voice/beat.json`) -> `engine/beat/beat_voice.py` -> `beat_music.py` -> `beat_mix.py` -> mix.wav.
- `lowpoly/scene.js`: one scene per bar, `import … from '/engine/beat/beat.js'`. The sample shows a street crowd, taxis, a tilting office, flying paper, toppling.
- Render all bars with `engine/lowpoly/render.js … video` (two processes, about 15 min), concat, mux mix.wav, loudnorm -14. Stills before the full render;
  look at the first 7 s and the last 4 s at full size. The render takes longer than 10 min: run it with nohup and poll in the foreground.

## HOOK LAB (owner 2026-12-27: "see whether the hook at the start is captivating enough, see where the retention is, and tailor your music, animation and story")
Keep `log/hooks.json`: one row per episode with hook staging, first line, twist, hit time, bpm, key, drums, lead, shots before the hit, people on screen, and
later the results. Every run, BEFORE writing the new hook:
- Instagram (Windsor `builtlikethat_ig`): skip rate, average watch time, views, reach, shares, saves, follows at 24 h and 48 h+.
- YouTube: views and likes from Buffer. Retention (`audience_watch_ratio` by `elapsed_video_time_ratio`, average_view_percentage, subscribers_gained) ONLY if the
  Built Like That channel appears in Windsor get_connectors / account_name. On 2026-12-27 it did not: say so, never estimate it. When it does appear, read the
  curve at the hook, at the hit, at the dip and at the question, and name the exact shot where people leave.
- Baseline = old format, eps 20-25 on Instagram: skip rate 18-39 % (mean 26.7 %), average watch 20-30 s (mean 25.1 s).
- How to read it: high skip = the first second is weak (picture or first words). Low skip but short watch = the story or music after the hit is losing them.
- Change ONE main thing per episode (staging, first line, twist, tune/drums, hit time) and log what and why. Judge a change on 3+ episodes, not one. Slot and
  topic also move the numbers, so compare like with like. Keep what wins, drop what loses, and tell the owner plainly if the new format does worse than the old.

## Episode format (current default)
Length: **as long as the story needs, and no longer** (owner, 2026-12-16 after ep04: "I like the video, I just feel it's a little long —
you can make these as long as you want or feel necessary"). No fixed upper cap (Shorts allow up to 3 min); the only floor is **> 60 s
(keep ≥ 62 s)** for TikTok Creator Rewards. Never pad, and cut whole tangents rather than squeezing lines (ep04 at 82 s felt a little long;
its bridge section was a tangent). Working guide from IG data: most stories fit 65–75 s (ep02 66 s held 33 % avg watch, ep01 77 s 10.5 %). 1080x1920, 30 fps. Scenes, in order:
1. **Title card (2–3 s)** — first frame IS the thumbnail, and it MOVES from frame 0 (since ep02: the wrong design
   is already failing while the voice asks the question): big question ("Why are plane windows round?", key word
   orange), a wrong-vs-right drawing (✗ / ✓) and the stamp "WHY IS IT BUILT LIKE THAT?". Everything visible at
   frame 0. Voice says ONLY the question — nothing more, go straight into the hook.
2. **Cold-open failure** — show the design BREAKING: a real failure from history (respectful, schematic, never
   people or gore) or, if none exists, what *would* break with the wrong design (e.g. square manhole cover
   dropping down the hole). End with a big "WHY?".
3. **"The cause?"** one-line turn into the explanation (don't repeat the title question word for word).
4. **Explanation** — 2–3 scenes of the physics/engineering, animated (forces, flows, loads, before/after).
5. **History/proof** — who found out, how, the fix (stamps like "1954", "FLEET GROUNDED").
6. **Comparison** — wrong vs right side by side.
7. **Slogan** — "...It's built like that for a reason." + BUILT LIKE THAT stamp.
8. **Viewer question** — since ep03 prefer a one-word answer (buttons on screen); since ep05 TEST a pick-one *debate* question many people get wrong (ep05: "Steam or smoke?") because yes/no got 0 comments on ep03/ep04 — compare comments per 1k views; ask something people can answer in the comments ("Can you think of something else
   with rounded corners for the same reason? Tell me in the comments."), big "?" + COMMENT BELOW, then
   "NEXT: <next episode's question>" (must match the next topic in TOPICS.md).

## OWNER DIRECTION 2026-12-24 evening (after ep19): MORE INTERESTING TOPICS + A PERSON ONLY IF THEY LOOK GOOD. Overrides topic and person rules below.
Owner: "there's definitely a drop in how interesting the topics are. Why do plane wings bend? Everyone kind of knows they bend. Unlike the first one, why are
plane windows round… The only other thing I've seen you add is a person, but they look really bad. You don't have to add one. If you do, make them look half
decent or even nice to look at."
- **Topic test (score it before the hook score):** "Would most viewers be surprised by the ANSWER, not just the picture?" A good topic has a hidden reason nobody
  guesses (round windows = corners crack planes apart; round manhole lids can't fall in). Reject topics where the viewer already knows the gist (wings bend,
  crumple zones crumple, cranes have counterweights). Write the one-line "huh, I never knew that" answer first; if it isn't surprising, pick another topic.
  The promised NEXT teaser still gets made, but no new teaser may promise a topic that fails this test.
- **Person optional.** Default from ep20: NO person, unless the person looks genuinely good. The current person.js figure (blocky faceted head, chunky hair
  lumps, stiff limbs) does NOT pass, so either leave people out (tell the story with the object, the event, hands, silhouettes or a crowd at distance) or first
  rebuild the person kit (smooth-shaded head with proper proportions, hair as one sculpted shape, clean simple face like good stylised 3D characters) and check
  it in close-up stills before using it. Never show the current figure in close-up again. The "someone affected" idea (owner 2026-12-21) is now optional.

## OWNER DIRECTION 2026-12-22 night (after ep13): NO "SCHEMATIC" / "SIMULATION" / "NOT REAL" LABELS. Overrides every tag rule below.
Owner: "remove the, like where you say schematic or not real, because obviously it's not." From ep14 on, draw NO disclaimer tags on screen: no SIMULATION,
SCHEMATIC, NOT THE REAL …, NO PEOPLE SHOWN, NOT TO SCALE, EXAGGERATED, ENLARGED (the small grey `small(L, …)` pill at y≈1360). The cartoon style already
makes it obvious. Accuracy stays 10 without them: the script itself must make clear what is a "what if" ("Imagine…", "Build it straight and…") versus what
really happened (real events keep their DATE / PLACE card and the spoken year), never present an invented event as real, and still exaggerate only for
clarity. Sources tags (bottom-left) stay. ep13 went out with the labels (already published at 21:00, can't be replaced).

## OWNER DIRECTION 2026-12-21 evening (after ep10) — AN UNNAMED, DIFFERENT PERSON EVERY EPISODE. Overrides the "Norm" direction below.
Owner after ep10: "you don't have to introduce him. Don't say his name. I don't really want him to have a name. And make it like a different person every time …
and maybe make the person look a bit better. It was such a generic-looking person with such fluid, ugly animation." From ep11 on:
- **No recurring character, no name.** Never name or introduce the person in the voice, captions or tags ("NORM" tags/lines are gone). Say "someone", "you",
  or nothing; the picture shows who it happens to.
- **A different person every episode**, varied on purpose across episodes: age, gender presentation, skin tone, height/build, hair, clothes. Log each episode's
  person (seed + overrides) in episodes.json and don't repeat a look within ~5 episodes.
- **Better-looking, smoother**: use `engine/lowpoly/person.js` (`Person` + `personSpec(seed, overrides)`), NOT norm.js (kept only for ep10 re-renders). It has
  realistic proportions, tapered limbs, varied hair/clothes, a proper gait (use `p.phaseFor(distance)` so feet don't slide), idle weight shift, overshooting
  reaction blends and hair/scarf lag. Check every new person in the harness before the episode (`node render.js engine/lowpoly/demo/lowpoly stills a:0.3 b:1
  c:1.2`: line-up, face close-up, side-view gait) and keep improving the kit when something looks stiff or ugly.
- Everything else from the afternoon direction still holds: the failure hits the person's everyday moment by ~1 s and they react; affected, never hurt; never
  placed inside real disasters; the callback shows the right design protecting them; background life in every shot.

## OWNER DIRECTION 2026-12-21 afternoon (after ep09) — SOMEONE GETS AFFECTED, FROM FRAME 0. Overrides the hook recipes below. (Name/recurring-character parts SUPERSEDED by the evening direction above.)
Owner: "I'm missing a bit of life in these videos… I liked the blackout and the snap, but I need that to affect someone. Start the video with that, so you
actually see: oh wow, that affected someone. It can be a default character that gets affected every time." From ep10 on:
- **Recurring character: NORM** (the ordinary guy things happen to; owner can rename him). One original low-poly design reused in every episode so he's
  recognisable: chunky rounded body, orange beanie, navy jacket, big readable face (eyes, brows, mouth as simple shapes that can change: calm / shock / relief).
  Build him once as a reusable kit (engine/lowpoly/norm.js: build, pose, walk, idle breathing + blinks, reactions: flinch, jump back, drop what he's holding,
  look up, shrug, thumbs-up) and import it in each scene.js. Original design only: never resembles a known character or mascot.
- **The hook is Norm's moment.** Frame 0 shows Norm in an everyday moment right next to the thing (making tea by the window under the power line, walking over
  the manhole, driving the hatchback). The failure hits HIS world by ~1 s and he reacts (lights die mid-sip, he hops back as the lid drops, the car slides
  with him gripping the wheel). The title question sits over that shot, so the thumbnail = Norm + the failure.
- **Affected, never hurt.** Allowed: startle, near miss, inconvenience (dark house, soaked by spray, stuck in a stopped train), comic reaction. Not allowed:
  Norm (or anyone) injured, killed, falling, trapped in danger, bleeding, crowds panicking (advertiser-friendly + community guidelines + respect).
- **Real disasters stay real.** Never put Norm inside a real historic event (that would invent a victim). Norm stars in the (unlabelled, since 2026-12-22) "what if"
  hook and in everyday-consequence beats; real events (Tacoma, Ferrybridge, 1998 ice storm, 2003 blackout) stay schematic, with no people, e.g. Norm watches the
  archive version on his TV/phone, or the real event is shown as its own date-carded sequence.
- **Payoff callback with Norm:** same moment, built the right way, nothing happens to him ("that's why it's built like that"), plus a small relief/funny beat.
- **More life everywhere:** Norm's idle motion, background life in every shot (birds, cars, lit windows, steam from his mug, wind in trees), and at least one
  small human beat in the middle (Norm reacting to the explanation: squinting at the diagram, measuring the sag with his arms).
- Accuracy rules are unchanged: real facts sourced twice; invented "what if" moments made clear by the script (no on-screen SIMULATION tag since 2026-12-22).

## Updates 2026-12-21 (ep10, first Norm episode)
- (SUPERSEDED for new episodes by person.js, see the evening direction) NORM KIT: `import { Norm } from '/engine/lowpoly/norm.js'`; `const n = new Norm(group, { mug: true })`; per frame `n.update(t, { pos, yaw, walk, walkAmt,
  react: { kind, u }, expr, look: [yaw, pitch], drop })`. He is ~2.3 m tall incl. beanie (chunky); feet at pos.y. For a dropped mug in later scenes pass
  `drop: { t0: -5, rest: v3(...) }` so separately rendered scenes agree. Framing that worked in a vertical frame: camera ~6 m away, looking back along the thing
  (slab/road/track) as Norm walks towards camera; target y ≈ 1.75 m so his head sits below the title (y≈650) and his feet above the captions.
- Sets offset from the origin (±600 m) need the offset in every camera position too (ep10 round-1 stills pointed at empty sky).
- Vertical frames can't show a 4–5 m span side-on from close: go ~9–10 m away, exaggerate the bend (tag it) and carry it with projected 2D arrows.
- SFX `crack` (concrete snap) and `splash` (slab into water). ep10 kits listed in reviews.md.
- Comment action default: the smallest possible action with one-word answers as on-screen buttons (ep10: knock on the nearest wall: concrete, brick or wood?).

## OWNER DIRECTION 2026-12-22 (after ep11): LOGO STAMP on the slogan
Owner: "much better video, just when you say built like that can you make like a logo and slam it down on the video like a stamp". From ep12 on, the slogan line
("It's built like that for a reason") gets `L.logoSlam(t0, t, x, y, h)` (engine/lowpoly/lib.js: the brand badge from brand/avatar_800.png, navy plane-window shape,
cyan ring, BUILT / LIKE / THAT stacked, THAT orange) slammed down from 2.6x with a squash, ink ring and orange specks, then held tilted. Use it INSTEAD of the old
`L.stamp('BUILT LIKE THAT', ...)` pill. t0 ≈ L.P(slogan, i, 0.5) (on "built like that"); add SFX `['key', t0 + 0.16, 'slam', 0.9]`. Default x 540, y ≈ 640,
h ≈ 500; keep it off the person's face. ep11 was NOT re-posted (owner: no need to recreate); ep11 s6 in the repo now shows it as the reference.

## Updates 2026-12-22 (ep11)
- 3/day confirmed harmless on YouTube (Mon's 12:30/17:00/21:00 all reached ~1.15–1.28k within a day). Keep the owner's three slots.
- TikTok (owner 2026-12-22): Buffer's third channel, TikTok "infiniteasmr_yt" (6b2a35e101be4a856cadebdf), is the PLACEHOLDER TikTok for Built Like That for now: post
  every episode there too (tiktok.title + isAiGenerated true, title + hashtags only). Re-check list_channels each run in case the owner swaps it.
- Comment test running: a GUESS posed in the first ~5 s and answered at the end (ep11: where the word "ballast" comes from). Compare comments with ep08–ep10.
- Loop ending is optional: drop it when the reveal needs its own set (ep11), and compare retention.
- A scene that sets a prop visible (e.g. a machine) must be undone in mode(), because render processes draw scenes in any order (ep11 tamper leaked into s4).
- SFX `squelch` (mud pumping) and `gravel` (stones). ep11 kits listed in reviews.md (train over a deformable track, ballast round/sharp swap, cutaway trackbed,
  tamping machine, sepia quay + ship).

## Updates 2026-12-22 (ep12)
- Frame 0 must show the FAILURE already happening (crack/break visible + its pop word on frame 0), not just the threat; keep the event running to ~2 s.
- Close-ups: set `L.camera.near = 0.03` in setup (the engine default 0.5 m clips anything closer, e.g. ep12's hole macro rendered empty).
- Reactions with an arm raise ('flinch', 'handsHead') hide the face from a front 3/4 camera: for the key hook moment prefer a body jolt + shocked face.
- Seated people: ep12 `seated(p, t, st, sip)` in episodes/ep12-window-holes/lowpoly/scene.js (call after nothing else; it wraps p.update). The person.js beard
  mesh reads badly in close-up: avoid beard for faces closer than ~1.5 m until the kit is improved.
- SFX `glass` (pane cracking) and `cabin` (airliner cruise roar bed). ep12 kits listed in reviews.md (cabin, Crack texture, cloud Deck, exploded-view studio, air particles).

## Updates 2026-12-22 (ep13)
- Comment ask under test: an UNREVEALED guess with a one-number reply (answer only in the YouTube description). Compare with ep11 (guess answered in-video) and
  ep12 (literal "FOUND IT") at 48 h; 0 comments on everything so far.
- Wide sets with a person: the camera goes 4–5 m beyond the person and ~4 m up, looking PAST them at the failure, person on one third (a selfie-style camera
  1–2 m away hid the failure behind them). Keep the logo slam on the side away from the person.
- ShapeGeometry rebuilt as a horizontal surface can end up facing down: give flat water/terrain shapes `side: THREE.DoubleSide`.
- Plan views of something ~70 m wide need the camera ~170 m up at fov 50 in a vertical frame.
- SFX `torrent` (dam breach / flood roar). ep13 kits listed in reviews.md (canyon, Dam, Water jets, flood sheet, tipping arch bridge, plan-view flow arrows).

## Updates 2026-12-23 (ep14)
- Comment ask default from ep14: an UNREVEALED number guess with the answer only in the YouTube description. ep13 got the first 2 YouTube comments we've ever had
  this way (ep11's in-video-answered guess got 3 on IG, 0 on YouTube). Keep it until a run of episodes says otherwise.
- Judge Instagram at ≥36 h: evening reels that looked dead at 2–12 h (ep09 17:00, ep10 21:00) reached 1.0–1.2k, level with lunch.
- Keep the person on screen through the explanation (retention: ep07's long lab section 43.8 % avg viewed vs 60–70 % for ep04/ep05). Prefer showing the mechanism
  working on HER thing (ep14: the governor trips her lift) over a separate studio.
- "What if" physics stays realistic in scale: show a failure the way the real safety system would meet it (ep14: drop ~1.5 floors, governor trips at ~120 %).
- Cameras near a cut-open set: keep the camera in front of the cut plane (z > the front face) and the line of sight clear of side walls; check the first stills.
- A ground plane must not run across a pit or basement you want to show (ep14 pit buffers were hidden): build the ground with a hole (Shape + holes, DoubleSide).
- Held props in a falling vehicle: in free fall they float with the person (no relative motion); they drop when the vehicle brakes (ep14 `cupAt`).
- Engine: `Sparks` now exported from world.js (import { Sparks } from '/engine/lowpoly/world.js'); SFX `snap` (steel rope parting) and `crowd` (gasp + cheer). ep14 kits
  listed in reviews.md (cutaway tower, lift car + safety gear, snapping ropes, governor, pit buffers, 1854 exhibition hall, ratchet tower, wagon spring).

## Updates 2026-12-23 (ep15)
- Framing by numbers: before stills, check where the person, the hero object and its fall land on screen with `node engine/lowpoly/proj.mjs` (three.js in node:
  `new PerspectiveCamera(fov, 1080/1920)`, `lookAt`, `project`). Remember: a camera looking down +z has screen RIGHT = −x. Saved two still rounds on ep15.
- A long falling section must end ON the ground: either break it low (pivot height ≈ 0) or let the broken end fall too (ep15 Chimney `dropTo`); a section
  left propped on its stump reads as a glitch.
- Cylinders built from stacked segments: open-ended geometry + DoubleSide, or the end caps show as white discs from above.
- Comment ask under test: "count it on screen" (the fins are visible, the number is never said; answer only in the YouTube description).
- Person kit: `react: { kind, u, prev: { kind } }` chains poses smoothly (no snap back to idle between two reactions).
- Buffer (23 Dec): only YouTube + Instagram are connected; the TikTok placeholder is gone too. Windsor lost the Built Like That YouTube account (only Bramble's
  251835 is configured): never read Bramble's; use Buffer's YouTube metrics until the owner re-grants 203257.
- raw.githubusercontent.com/.../main/... can 404 for a minute after a push (CDN cache): use the commit-SHA URL for upload_asset instead.
- Engine: SFX `aeolian` (vortex hum). ep15 kits listed in reviews.md (Chimney with sway / topple / strakes, kite, 3D swirl overlays, wind streaks, meter, snowy park).

## Updates 2026-12-23 (ep16)
- LENGTH default is now ~64–70 s (aim for ~165 spoken words; keep ≥62 s). IG data: Monday's 1k+ reels were 70–75 s, every 77–80 s reel since stalled at 150–300 with
  15–22 s average watch. Hold after the title question ≤0.5 s, then cut to the closest, most dramatic shot of the failure.
- Keep one physical disaster running through the first ~12–15 s across several shots before the explanation.
- Series-number test: `CONFIG.epno = N` puts "BUILT LIKE THAT · #N" on the brand pill (lib.js). Compare follows per 1k views from ep16 on.
- X-ray views: set the Sea material transparent (~0.34), hide `sea.far`, show a dark seabed; never hide geometry by pushing it to y −40 under a see-through sea
  (it shows) — collapse it to a degenerate triangle instead.
- Don't stand the camera on a pier/deck when the subject is below deck level: the deck hides it. Side-by-side comparisons of wide objects don't fit a vertical
  frame: show them one after the other from the same framing.
- Bright orange edges on dark holes read as fire: use bare-steel grey for torn metal.
- Engine: SFX `gush`; ep16 kits listed in reviews.md (Tanker + hole, Cutaway, Slick, Blobs, hookShip, dawn sound set + pier). `node engine/lowpoly/shipframe.mjs` frames
  a ship-on-a-reef shot (bow/stern/block/gash/person on screen for a heading + reef point) before stills.

## Monetisation first (owner, 2026-12-15)
The point of the channel is income. Read MONETISATION.md every run: YouTube Partner Program, TikTok Creator
Rewards and Instagram rules, plus the per-episode checklist. Creative freedom never overrides it.

## Creative freedom (owner, 2026-12-15)
The owner trusts your own judgement as much as the analytics: "go as dramatic as you want; change the art style
or the voice; whatever you feel you need to do, do it." So the format, style and voice below are the current
DEFAULTS, not fixed rules. Change anything that would make the channel better (art style, colour, voice,
pacing, length, structure, music, captions), but:
- change on purpose: say what you changed, why, and what result you expect in log/reviews.md, then check it
  against the numbers on later episodes; keep what works, revert what doesn't;
- prefer one or two big changes at a time so you can tell what made the difference;
- keep the channel recognisable (name, "built like that" slogan, a consistent look across a run of episodes)
  unless you decide a full rebrand is worth it, and log that decision;
- the hard rules (accuracy, respect, no copyrighted material, slots, Buffer channels) never change.
When you change a default, update this playbook so the next run builds on it.

## Owner feedback 2026-12-15 (after ep02) — these override the defaults below
1. **Shock, then "THAT's why."** Open INSIDE the disaster that this exact design prevents, from frame 0: the thing
   breaking, falling, collapsing, big and violent (schematic, no people). The rest of the video must pay it off: "this
   shape exists to stop THAT." The hook failure and the design must be the SAME story (ep02 opened on a cable-fire blast,
   which roundness does not prevent; the lid crashing down the shaft was the real failure and should have opened).
   Bring the failure back at the payoff ("Remember that? Here's what stops it.") so the viewer is shocked by the why.
2. **Enthusiastic narrator.** (Voice SUPERSEDED after ep03: owner chose `am_michael` 1.08 — keep the lively script style.) Voice was `am_fenrir` speed 1.12 (Kokoro; highest pitch variation of the US
   voices tested 2026-12-15; am_michael was flat). Write like an excited friend: short punchy lines, "!" where it
   earns it, direct address ("Look at this!", "Watch what happens."), one "wait, what?" turn per episode. No lecturing.
3. **More animation.** (SUPERSEDED after ep03 — see the next section: v1 style, no shake/flash.) Nothing static, ever: engine v3 applies a slow push-in + drift to every scene and a punch-zoom,
   shake and flash on every impact (`KICKS` in render.py); use `burst()` debris on failures. Every scene needs a moving
   main object, not just fading labels. Aim for a new visual event at least every 1.5 s.
4. **Sources on screen.** While a fact is spoken, show a source tag bottom-left (`SRC` in render.py, y≈1530, short
   publisher names, e.g. "SOURCES: Science News · Wikipedia"). Full links stay in the YouTube description.

## Owner feedback 2026-12-15 (after ep03) — STYLE = ep02 v1, with a better hook. Overrides point 3 above.
Owner: "I actually preferred the style of the first manhole video, all it needed was a better hook at the start."
Reference: `episodes/ep02-manhole-covers/v1/render.py` (the v1 look). From ep04 on:
- Look and pacing of ep02 v1: clean blueprint line drawings that explain (plan views, sections, labelled "TEST 01 FAIL /
  TEST 02 PASS"-style diagrams), one clear idea per scene, labels drawn in as each line is spoken, calm steady framing.
- Drop the engine-v3 extras that v1 didn't have: NO screen shake, NO white flash, NO punch-zoom (set KICKS strength 0 or
  remove; keep at most a very slow push-in) and no debris storms. Impacts are shown by the drawing itself + a sound.
- KEEP from the later feedback: the hook (the exact failure the design prevents, moving from frame 0, landing by 1.5 s,
  called back at the payoff), on-screen source tags, phrase-timed captions, sound effects on real events, ≥62 s.
- Voice: owner picked sample 03 = Kokoro `am_michael` speed 1.08 (2026-12-15, from 12 samples). Default from ep04.
- ep03 was remade (v2) in this style on owner request. Owner also wants MORE 3D ANIMATION and a bigger hook: use the 3D engine
  (perspective camera moving smoothly through a 3D model of the thing) for most scenes; open inside the failure from a
  close, dramatic camera (ep03 v2: driver's-eye view of the road tearing away at 1.2 s), question after the shock.
- Put something relatable IN the failure, close to camera (owner after ep03: "something meaningful at the start, so a viewer
  thinks: oh god, that's what happens if it's not built like that") — e.g. ep03 v3's real abandoned car tumbling in. Only
  show what really happened (sourced); never invent victims or show people falling/hurt (accuracy + shock-content rules).

## STYLE PIVOT 2026-12-15 evening (owner): LOW-POLY 3D. Overrides the blueprint look and the "ep02 v1 style" section.
Owner: "I don't think you're able to make a captivating hook with this animation theme. Pivot to a low-poly 3D art style —
more free rein to make a proper animation. We don't have to stick to the blueprint thing. Views aren't going crazy."
- Engine: `engine/lowpoly/` — three.js rendered in headless Chromium (SwiftShader WebGL) by `node render.js <episode>/lowpoly
  video|stills [keys | key:t ...]` (~300 ms/frame at full res + world kit; ~8 min per 85 s video on 2 processes). `lib.js` = Engine: sky + fog,
  faceted animated sea, low-poly hills with pine trees, clouds, sun with soft shadows, splash particles, rods, camera paths,
  2D overlay (big white/orange title with dark outline, TikTok-style captions with yellow key words, tags, stamps, arrows,
  source tags). Episode = `episodes/<ep>/lowpoly/scene.js` exporting CONFIG, setup(L), SCENES, SRC (see ep03).
  Setup: `cd engine/lowpoly && npm install` (three 0.160.0); fonts as before.
- Look: flat-shaded chunky models, stormy/natural palette, ONE saturated hero object (ep03: a red car), real shadows,
  cinematic moving camera that follows the action (chase cam, over-the-edge follow, crane up to reveal).
- Hook recipe (ep03 test): frame 0 = chase cam behind the hero object inside the failure (already twisting/cracking),
  failure lands at ~1.2 s, camera follows the object down, splash/impact by ~2.3 s, then crane up to reveal the whole
  wreck while the question stays on screen. Only show what really happened (sourced); no people hurt or falling.
- Pipeline since ep04 (no 2D render.py needed): `node render.js <ep>/lowpoly stills|video ...` also writes `<ep>/timing.json` (scene
  lengths + `CONFIG.sfx(L)` cues: [scene, t, kind, gain]); then in the episode folder `python3 ../../engine/lowpoly/mix_lowpoly.py`
  (kinds: thud, crash, horn, screech, clack, creak, fizz, clank) and `python3 ../../engine/lowpoly/assemble.py` (concat + two-pass loudnorm
  → final.mp4). World kit also has `Fields` (patchwork farmland + hedgerow trees, for land episodes) and `Dust` (puffs). ep04 scene.js has a
  reusable railway kit (instanced rails/sleepers following a buckle, freight train whose cars all follow one derail curve).
  Rendering: ~0.3 s/frame; run two `render.js video` processes on half the scenes each (~7 min for 82 s).
  ep05 added: Fields options `pal` (custom field colours), `verge: null`, `flatR` (flat site disc); SFX kinds `wind`, `rumble`; ep05 scene.js =
  reusable instanced-panel shell kit (cooling towers; adapt for chimneys/silos/domes: wobble, stress glow, rip, sink-into-dust collapse), wind
  streaks that flow around obstacles and never pass the lens, storm->calm sky switch, `wallSection` cut-away outline. ~0.7 s/frame with
  10k instanced panels (13 min for 78 s on 2 processes).
  Collapse lesson (ep05 motion check): panels tumbling independently read as a hovering cloud — collapse structures as coherent bodies that
  sink/lean, with the break front bursting outward and pieces vanishing into dust at ground level.
- STANDING RULE (owner): while analysing the videos and analytics, I may completely change the animation style, voice,
  structure or anything else whenever the data or my own honest review says it isn't working — learn from every video.
  Change on purpose, log why in reviews.md, and check the change against later numbers.

## Owner feedback 2026-12-15 night (after low-poly v1) — QUALITY BAR. Overrides anything looser above.
Owner caught a car driving backwards and the falling car clipping through the road: "you shouldn't even be creating the video
with these simple mistakes … put proper effort in … smaller polys, smoother … more going on … it's unpleasing to watch."
- MOTION CHECK is now mandatory before ANY full render is scheduled: render stills every 0.1 s through every moving action
  (falls, crashes, vehicles) and run `python3 engine/gate.py dense final.mp4 <out>` (every 0.5 s of the whole video) and
  LOOK at every sheet. Fail on: vehicles moving the wrong way for where they face, anything passing through anything,
  objects flying past the lens, black/unlit or empty frames, floating props left over from another scene.
- Physics rules: vehicles drive the way they face, on the correct side, wheels turning; anything falling off a surface pivots
  around that surface's edge and falls clear of it (never through it); debris small and many.
- Visual density (engine/lowpoly/world.js kit): fine-faceted choppy sea with crest foam, height-coloured hills with hundreds
  of swaying pines, distant snowy mountains, drifting clouds, boats with wakes, gull flocks, flags, lamps/railings, debris
  and spray. Every shot needs background life plus a moving hero object. 3D renders at full resolution (scale 1.0).

## Soundtrack (owner, 2026-12-17 after ep06: "a little bit quiet when nothing's happening") — STANDING DEFAULT
Every episode gets a music bed from `engine/lowpoly/music.py` (wired into mix_lowpoly.py automatically): fully synthesised in numpy (no
samples, no stock/copyrighted music), chord loop + pad, pulse bass, pluck arpeggio, soft drums, hook hit, riser + hit into the slogan.
Layers follow the scenes (hook = tension, middle = groove, slogan = lift, end card = light) and it is sidechain-ducked ~10 dB under the
narration so it swells in the gaps. Pick a mood per episode in scene.js: `CONFIG.music = { mood: 'tension' | 'wonder' | 'storm' | 'bright' }`
(disasters/storms → storm or tension; clever-design reveals → wonder or bright). Gate check: listen-proxy by level — gaps should sit about
5–8 dB under speech (ep06 test: speech −19.3 dB, gaps −25.5 dB RMS). Owner asked not to remake ep06 for this (usage), so it starts with ep07.

## Topic + honesty rules added 2026-12-17 (ep06, from IG data)
- Prefer questions people ALREADY ask (famous curiosities: manhole covers was the only breakout, 1,131 IG views vs ~110–180 for questions I had to
  set up). Put the subject of the question on screen from frame 0.
- When a topic has no real failure (e.g. dampers are about comfort), don't invent one: use the most dramatic REAL moment (ep06: the ball
  swinging a metre in a typhoon) and keep accuracy 10.
- (SUPERSEDED 2026-12-22, owner: no disclaimer tags) Exaggerated motion/size used to get a small "SWAY EXAGGERATED" tag (ep06 `exag()`); don't draw it now.
- ep06 kits for reuse: tower with stacked bending sections + x-ray section, `camRoom` (camera inside a moving object, rolls with it), interior
  shell fade-out, dusk city (instanced lit buildings, river, hills), HUD helpers (spirit level, energy bars, swing arrow). SFX `rain`, `whoosh`.

## The hook is everything (owner priority) — see the 2026-12-21 NORM direction above: the hook now always shows the failure affecting Norm
The first 3 seconds must make a viewer think "wait — WHY?". Pick topics and framings with a genuinely dramatic,
visual hook: something real breaking, collapsing, exploding, sinking or failing (historic disasters shown
schematically and respectfully), or a striking "what would happen if" that looks dangerous. A dry fact is not
a hook. Before writing, score the hook 1–10 for drama and curiosity; under 7 → find a stronger angle or a
different topic (except the topic promised by the last NEXT teaser — then find its most dramatic angle).
The title card question + the first broken-design frame must work as the thumbnail on their own.
Re-hook rule (since ep04, from IG retention): a new turn every 8–12 s ("But wait…", "It's real.", "So why doesn't it…?") and a new
visual event every 1.5–3 s; the first 20 s decide most of the watch time.

## Quality gate — a proper think before every upload (owner priority)
Never schedule a video that has not passed this, and write the result in log/reviews.md:
1. **Account analysis first** (before choosing the angle): per episode and platform — views at 48 h, average
   view % / retention, likes, comments, shares, subs gained. What do the best and worst have in common (topic,
   hook type, length, slot)? Write 2–3 concrete lessons and APPLY at least one to this episode.
2. **Watch it yourself**: extract frames from the FINAL file — every 0.5 s for the first 5 s, then every 3 s —
   view them as contact sheets, and check: does frame 0 work as a thumbnail? is something dramatic happening
   by 1.5 s? any dead/static stretch over ~3 s? text readable, nothing clipped or covered by captions or the
   Shorts UI? captions in sync with voice durations? every fact on screen matches sources.md?
3. **Score it** 1–10 on: hook, clarity of explanation, visuals/animation, pacing, ending/CTA, accuracy.
   Publish only if hook ≥ 7, accuracy = 10, and no other score < 6. Otherwise fix and re-render (max 2 fix
   rounds; if it still fails, skip the slot rather than post something weak, and log why).
4. Be honest: "would I stop scrolling for this?" If not, it isn't ready.
5. Monetisation checklist (MONETISATION.md): length 62–85 s, clearly distinct from the last 3 episodes in
   structure and visuals, original script with sources, no stock/copyrighted material, AI flags set per
   platform. Any fail = fix before scheduling.

## Style (current default)
Navy #0E2747 blueprint grid (48 px minor, 240 px major), frame border, header "BUILT LIKE THAT" / "DWG No. NNN".
Ink #EAF2FF, dim #9CC4FF, orange #FF8A3D (danger/stress/emphasis), cyan #6FD3FF (correct/flow).
Fonts: Space Grotesk (titles, captions), JetBrains Mono (labels). Line drawings revealed by stroke, glows on
hot spots, dashed animated flow lines. Captions: 70 px Space Grotesk bold on dark pill at y≈1430, key words
orange. Keep important content between y 150 and 1500 and x 60–1000 (Shorts UI covers the rest).

## Voice
Kokoro local voice `am_michael`, speed 1.08 — owner's pick from 12 samples on 2026-12-15 (ep02 v2 + ep03 used am_fenrir
1.12). Let the script carry the energy (short punchy lines, direct address).
`cd voice && python3 ../../../engine/make_voice.py lines.json am_michael 1.08 [keys]`.
Since ep02 each line is voiced phrase by phrase (split at , . ? ! : ;) and `phrases.json` holds exact start/end per
phrase; `lines.json` entries are a string or {"cap": caption text, "say": spoken text} with the same phrase count.
Key animation beats to phrases with `P(key, phrase_index, fraction)` in render.py. Mix ends with loudnorm −14 LUFS
(`ffmpeg ... -af "loudnorm=I=-14:TP=-1.5:LRA=11"`).
**Write every year and number as words in the voice text** ("nineteen fifty-four"); captions/screen keep digits.
Keep a `spoken` override when they differ (episode 1: lines.json holds caption text, the year was voiced from
a respelled copy).

## Each run
0. Setup (fresh machine): `pip install --break-system-packages kokoro-onnx soundfile cairocffi`; fonts into
   ~/.fonts from GitHub (Space Grotesk 2.0.0 release zip from floriankarsten/space-grotesk, JetBrains Mono v2.304
   release zip), delete any __MACOSX folder, `fc-cache -f`. make_voice.py downloads the model on first use.
1. Read this file, `TOPICS.md`, `log/episodes.json`, `log/reviews.md`.
2. Analytics: YouTube via Windsor `get_data` (connector youtube, accounts ["203257"] only; `get_fields` first):
   views, average view percentage, likes, comments, subscribers gained per video. TikTok/Instagram via Buffer
   `list_posts` (channelIds = the three above, includeMetrics true). Record per-episode numbers by slot in
   log/schedule.md and note what worked in reviews.md.
3. Pick the next topic (the one promised by the last episode's NEXT teaser). Research with web search; every fact
   from ≥2 sources found this run; list them in `episodes/<slug>/sources.md` and in the description.
4. Copy `engine/render_template.py` (now the ep03 v2 file: phrase-timed captions, stamp/mark helpers, 2D wind/section/clock/
   calendar helpers AND the 3D engine — Cam, cam_path, DL display list, water3d; bridge3d/piece3d are ep03-specific models,
   write new 3D models for each topic; replace the scenes) + `mix.py`
   (event SFX helper `add`) into `episodes/epNN-<slug>/`, rewrite the scenes for the topic,
   write `voice/lines.json` (captions) and spoken text, generate voice.
5. Draw key frames at full size (busiest moments), view a contact sheet (`python3 ../../engine/gate.py stills stills <outdir>`),
   fix layout faults BEFORE the full render. Render scenes in parallel (one `render.py video <key>` process per scene).
6. Render, mix, assemble (`render.py video`, `mix.py`, concat, mux with two-pass loudnorm). Then run the **Quality gate**
   above: `python3 ../../engine/gate.py video final.mp4 <outdir>` makes the 0.5 s/3 s contact sheets with UI guide lines.
7. Schedule (Buffer `create_post`, schedulingType automatic, mode customScheduled, dueAt with +00:00/+01:00
   Europe/London offset, at least 30 min in the future):
   - YouTube: metadata.youtube {type "short", title "<Question>? #shorts" (≤100 chars), categoryId "27",
     madeForKids false, privacy "public", isAiGenerated false}; text = 2–3 sentence summary + viewer question + "Next episode: …" +
     "Sources:" list + "#engineering #howthingswork #shorts" (+1–2 topic tags).
   - TikTok: metadata.tiktok {title "<Question>?", isAiGenerated true}; text = title + 4–5 hashtags only (owner, after ep02).
   - Instagram: metadata.instagram {type "reel", shouldShareToFeed true}; text = title + hashtags only (owner, after ep02).
   - YouTube description (owner, after ep02): title, the comment question, Sources list, hashtags. Keep it short.
   Slot: the slot chosen in log/schedule.md for today (see "Timing" below). Never post at night/early morning UK.
8. Delete the mp4 from `videos/`, append to `log/episodes.json` (slug, title, date, slot, Buffer post ids),
   mark the topic done in TOPICS.md, write an honest review in `log/reviews.md` (hook, pacing, facts, animation,
   captions, sound) and make at least one concrete engine/template improvement when practical. Commit and push.
9. Send the owner a short summary (SendUserMessage): title, link, go-live time, honest review, analytics takeaway.

## Timing update 2026-12-20 (data, superseded 2026-12-21 by the owner's 12:30/17:00/21:00): evening slot alternated 17:00 / 19:00 only — 21:00 dropped (IG evening posts 117–147 views vs lunch
293–1,219; the one 21:00 sample was the weakest low-poly episode on YouTube; 21:00 leaves no room before the 23:00 cut-off). Keep 2/day; if
output has to fall to 1/day, keep the 12:30 lunch slot. Comment question default from ep07: test a local-experience question (0 comments so far
on yes/no, pick-one and opinion questions).
ep07 kits for reuse (episodes/ep07-coned-wheels/lowpoly/scene.js): curved tunnel + metro train on a curve, lathe wheelsets with live taper morph,
world-space Sparks, grid-floor test-lab studio (straight + curved track), trace() path overlay, 2D cut-through diagrams, noise meter.
SFX added: `squeal`, `grind`, `roll`.

## Updates 2026-12-21 (ep08)
- Hook timing rule (gate failure on ep08 round 1): the failure must visibly START by ~1 s and be unmistakable by 2.5 s, even if the narration names it later.
  Never let the explanatory line ("the front wheels turn") hold back the visual event.
- Comment question default from ep09: an ACTION with a one-word result the viewer produces (ep08: "do the 20p test: pass or fail?"). 0 comments so far on
  yes/no, pick-one, opinion and local-experience questions.
- Close-ups of fast wheels: spin them at ~0.1x real rate (real rates strobe at 30 fps).
- Engine: brand is drawn on a dark pill (lib.js); make_voice.py keeps decimals in one phrase; SFX `spray`, `road`. ep08 kits (episodes/ep08-tyre-grooves/lowpoly/
  scene.js): makeTyre + setDepth (tread wear), hatchback (slick/grooved), race car, airliner, Spray, Rain, stripeTex, motorway/race/runway/lab sets,
  wedgeDiagram, footprint.

## Updates 2026-12-21 (ep09)
- Length default ~70 s (was 75–77) + LOOP ending: the end card returns to the hook's set so the last frame flows into the first (test vs the YouTube ~1.25k
  first-wave ceiling hit by ep04/ep05/ep07). New episode shape to rotate in: "fails both ways" (too tight snaps / too loose sags) with 2–3 real failure beats.
- Random overlays (snow, rain, sparks): use hash(i, k), never rngf(i + c) — consecutive seeds give near-identical first values (drew a single column of flakes).
- Objects in a moved group (e.g. a set 9 km away): convert world points to the group's local space before building geometry.
- Engine: SFX `hum` (mains buzz) and `zap` (arc / flashover). ep09 kits (episodes/ep09-power-lines-sag/lowpoly/scene.js): lattice pylon with collapse, catenary
  wires with ice + icicles, snapped line, Sparks + flash light, banded city blackout, winter blue-hour / ice-storm / summer-dusk palettes, gauge + thermometer HUD.
- TikTok: Buffer channel 6b208a4bb77058c040c79d8e was gone from the org on 21 Dec 13:18 (403). Until the owner reconnects it, post YouTube + Instagram only and
  re-check list_channels every run.

## Timing and frequency — OWNER DECISION 2026-12-21: 3 A DAY at 12:30 · 17:00 · 21:00 (overrides the 2-a-day plan below)
Owner: "upload 3 videos a day from now: one at 12:30, the other 2 at other times", then (rejecting 08:30 as too soon): "12:30, 5 o'clock and 9 o'clock".
The task runs 09:41, 12:41 and 15:41: 09:41 → today 12:30; 12:41 → today 17:00; 15:41 → today 21:00. Frequency is fixed at 3/day by the owner. 17:00 and
21:00 may be nudged by up to an hour with data (keep ≥4 h apart, before 23:00); 21:00 replaces the 17/19 alternation and brings back the slot dropped
on 20 Dec, so watch its numbers (IG evening posts have been weak; YouTube doesn't seem to mind). Report honestly if 3/day hurts per-post views or quality.
Owner also wants every finished episode's mp4 sent in the chat (SendUserFile) with the summary.

## Timing and frequency (owner decision 2026-12-15: 2 a day, lunchtime + evening) — superseded on frequency by the section above
Two slots per day (Europe/London): **lunch 12:30** and **evening**, at least 4 hours apart. The task runs
twice a day (09:41 and 12:41 UK); each run makes ONE episode for the earliest open slot that is at least
2 hours away and within the next 30 hours. If none, log one line and stop.
Testing inside the owner's plan: evening slot rotates 17:00 / 19:00 / 21:00 day by day for three weeks
(≥5 episodes each), then lock in the winner. Lunch stays 12:30 for three weeks, then test 12:00 vs 13:00.
Compare views after 48 h and average view % per slot on the same platform. Never more than 2 posts a day.
Frequency is also yours to analyse (owner, 2026-12-15): start at 2/day, then judge from the data whether
posting more or less helps. Every few days, compare per-post views at 48 h and retention for days with 2 posts
vs earlier days, and check whether the lunch post is eating into the evening post's views (or vice versa). If
2/day lowers per-post performance, or quality drops, go to 1/day; if both posts hold up well for 2+ weeks, you
may keep 2/day (the task runs twice a day, so 2 is the ceiling). Same for times: drop a slot that keeps
under-performing, try a new one. Write every change + reason in log/schedule.md.

## Hard rules
One episode per run, max three posts per day (owner, 2026-12-21), ≥4 h apart. Account 203257 only. Accurate, sourced facts; when unsure, leave it out.
Never depict or name real private people; historic accidents shown schematically and respectfully.
No copyrighted characters, logos or other channels' content. Every episode clearly different.

## Updates 2026-12-24 (ep17)
- Length is NOT the Instagram lever (ep16 at 65.7 s stalled like the 77–80 s reels). Keep ~63–70 s because it costs nothing, but look elsewhere (content type, account-level).
- YouTube rewards the biggest whole-structure failure in frame (ep13 dam burst > ep14 lift / ep15 chimney at the same age): prefer hooks where the WHOLE thing goes.
- New explainer device: `L.gauge(v, a, label, red, y)` (lib.js) — a live meter that climbs while the mechanism works (ep17 PULL ON THE TOWER). Use for any "more X =
  more Y" explanation instead of a static diagram.
- A slow topple (~8 s) keeps one disaster running but has no hard impact in the first second: next time pair it with an early mini-impact (something hits the ground
  at ~0.5–1 s) or start later in the fall.
- ep17 kits listed in reviews.md (Crane with tip/fold/slew/blocks, Load, city street + building site set, see-saw overlay, wind arrows).

## Updates 2026-12-24 (ep18)
- Topic lever under test (IG stall since Tue in every slot and length): prefer things the viewer personally OWNS or uses daily (Monday's 1k+ reels were tyres, power
  lines, concrete; the stalled ones were dams, chimneys, tankers, cranes). ep18 = their own car. Compare IG reach/avg watch at ≥36 h with ep13–ep17.
- Comment ask under test: a personal one-number fact about the viewer's own thing ("What year is yours? Comment the year!").
- A cut must never open on an empty set: if the hero object arrives from off screen, track it with the camera or start it in shot (ep18 round 1 had ~1.3 s and ~5 s
  of empty floor while slow-mo cars were still out of frame). Check the first frame of EVERY scene in the dense sheet.
- In a vertical frame the side of a big prop hides whatever is behind it: paint the visible sides too (ep18 barrier sides got chevrons so the impact reads at frame 0).
- Engine: SFX `crunch` (car body crumpling) and `beep` (warning pips). ep18 kits listed in reviews.md (deformable Car with crush(c, cc) + x-ray cage, crash Dummy,
  crash-test hall, forceGraph(), archive grain()).

## Updates 2026-12-24 (ep19)
- Bending/deforming objects: keep "exaggerated for clarity" BELOW any real figure quoted in the same video (ep19 round 1 showed turbulence bends bigger than
  the 150 % test bend it then quoted; fixed). Make motion readable with speed (frequency) rather than size when the size is constrained by facts.
- A famous clip/figure everyone repeats still needs two traceable sources: the 777 "broke at 154 %" wing test failed that check and was left out.
- Comment ask under test: one-letter A/B split ("Window seat or aisle? Comment W or A!", buttons on screen). Compare with ep13 (number) and ep18 (year).
- Music mood `storm` used for a weather hook (ep19); first non-tension mood since ep15 — compare.
- Engine: SFX `bump` (turbulence jolt). ep19 kits (episodes/ep19-plane-wings/lowpoly/scene.js): bendable `Wing` + `Jet`, `flex()/bob()` turbulence,
  window-seat wingView / head-on frontView cameras, static-test hangar with pull rods + tip ruler, crack2D(), whip(), upArrows().

## Updates 2026-12-25 (ep20)
- No person by default (owner 24 Dec) works: a hand-sized object filling the frame carries the story. Kitchen counter macro set + morphing `Bottle` kit in
  episodes/ep20-fizzy-bottles/lowpoly/scene.js (any profile-based object: cans, jars, tanks; base shape morphs live).
- IG skip rate tracks how obvious the frame-0 failure is (28 % for snaps/bursts vs 43–48 % for stops/wobbles): frame 0 must show something visibly breaking, and
  keep a new hit roughly every second through the first ~10 s (ep20: a chain of POPs). Check the dense sheet for any 2 s+ gap in the first 10 s.
- Tilted objects resting on a surface: solve the lowest point every frame (Bottle.minY) instead of hand-placing; spin about the object's own axis BEFORE tilting
  (Euler 'XYZ' in three.js applies Z, then Y, then X).
- Buffer upload: if the commit-SHA raw URL returns 503, use the /main/ raw URL (worked 25 Dec); direct PUT to uploads.buffer.com is blocked in this sandbox.
- Engine: SFX `pop` (plastic snap) and `hiss` (carbonation). Music mood `bright` first used (ep20) — compare.

## Updates 2026-12-25 (ep21)
- Mystery hook that works without a person: the EFFECT arrives before the cause (the tunnel booms before the train). Show the effect at frame 0, hold the cause
  back ~5 s, and let the explanation pay it off. Compare IG skip rate and YouTube 48 h views with ep18–ep20.
- Parenting gotcha: an object added to an offset set group takes LOCAL coordinates (ep21's kingfisher vanished 6 km away). Put movable heroes in L.scene, or
  convert with group.worldToLocal.
- Single-sided planes (black tunnel mouths, signs) must be DoubleSide or face the camera; check with a still from the outside.
- Big sets with a village: check every camera against nearby houses (two shots had a roof filling half the frame); keep cameras between the track and the
  first row of houses (|z| < ~18 when houses start at |z| = 24).
- Engine: SFX `boom` (tunnel boom) and `rush` (train pass-by). ep21 kits (episodes/ep21-bullet-train-nose/lowpoly/scene.js): morphing `Train`, `Boom` blast dome,
  `Birds` scatter, `Kingfisher`, valley + portal + village, cake-slice mountain cutaway with a pressure-wave slab, `graph()` live curves, terrain ground ring.

## Updates 2026-12-25 (ep22)
- ep20 (fizzy bottles) broke out on Instagram (1.4k in 3 h, skip 18 %, avg watch 30 s) as the third post of a 3/day day: the IG stall was content, not frequency
  or the account. Keep the recipe: a hand-sized object filling (part of) the frame, failure already bursting at frame 0, a new hit about every second for ~10 s.
  For big-structure stories, a 2D magnifier on the small part that fails (ep22 `joint()`: bolts shearing) gives the same read.
- Near-miss stories (nothing actually broke): frame the hook as "Picture…", then REWIND to normal and give the real story; keep any later expert doubt in (ep22 NIST).
- 2D overlays ignore occlusion: don't draw flow dots/labels on parts of a model that something else hides from the camera.
- "Carries the whole/all the load" claims need a source that says exactly that (ep22 tower also has a core): say "the weight" or name the path.
- Engine: `bendMat(m)` (ep22 scene.js) bends any material as a cantilever in world space in the vertex shader (shared uniforms; shadows stay unbent); SFX `ping`
  (bolt shearing) and `thunder`. ep22 kits listed in reviews.md (Midtown city with day/dusk/storm/night modes, x-ray chevron braces, joint magnifier, hurricane map, lab).

## Updates 2026-12-26 (ep23)
- IG lesson confirmed (ep20 1.4k / ep22 1.2k vs ep21 246): frame 0 needs a CLOSE, obvious thing physically breaking; a distant "effect" (ep21 tunnel boom dome)
  doesn't stop the scroll. ep23 tests a chain reaction (a new BOOM every ~0.5 s across a whole structure). Compare skip rate with ep20/ep22.
- Slot is not the Instagram lever (breakouts at 12:30 and 21:00, stall at 17:00): keep the owner's slots.
- Buffer stopped refreshing YouTube metrics after 25 Dec 06:47 (new Shorts read 0): note it and judge YouTube when it refreshes; don't read zeros as flops.
- InstancedMesh children of an offset group get frustum-culled by the geometry's bounding sphere at the group origin: set `frustumCulled = false` (ep23 buckets
  vanished). Half-cut shapes (thetaLength = PI cones/cylinders) need DoubleSide or the cut half is invisible from the front.
- Never put a `//` comment in the middle of a one-line JS statement chain when patching by script: it silently comments out the rest of the line (ep23 s11).
- Engine: `Fireballs` in world.js (import { Fireballs } from '/engine/lowpoly/world.js'): fb.reset(); fb.add(pos, t0, size, { smoke, up, life, smokeLife, fire });
  fb.update(t) — blasts that swell, rise and fade into smoke; { fire: false } entries with staggered t0 make lingering smoke columns. SFX `whoomph` (dust/gas
  deflagration). ep23 kits listed in reviews.md (silo terminal, cutaway silo with dust, bucket elevator, gallery tunnel with shock front, vent-panel test).

## Updates 2026-12-26 (ep24)
- YouTube and Instagram reward different things: YouTube's like rate follows the curiosity of the question (ep21 bullet train 3.9 % likes while it flopped on
  IG), Instagram's skip rate follows how obviously something close breaks at frame 0. Pick topics that do both: a surprising question about an object people
  own, with that object breaking in the first frame.
- Hanging/pivoting props: put the group pivot exactly where the prop rests (ep24 padlock pivot on the hasp staple) and aim cameras from the real geometry; a
  wrong body offset sent every round-1 camera at the shackle.
- Frost/dust specks on a macro object must stay tiny (≈1 % of the object) and fade out when the object goes x-ray, or they read as white blobs.
- When the scene's action is low (a spray can under the object), hold the camera low on it until the action ends, then move; check the dense sheet for props
  below frame.
- New story device: time-lapse REWIND (`clock()` HUD with REWIND mode + `sky()` dawn/dusk/night/day presets in episodes/ep24-padlock-hole/lowpoly/scene.js) to
  tell "how it got like this" as one night.
- Engine: SFX `ice` (ice cracking) and `click` (lock opening). ep24 kits listed in reviews.md (Padlock with x-ray/pins/springs/latch/water→ice/rust/key/drain,
  hasp + staple, rain, drips, oil can + mist, crack()).

## Updates 2026-12-26 (ep25)
- IG skip rate follows the hit rate in the first seconds even for big structures (ep23 silo chain: 22 % skip), but reach still follows the everyday object
  (ep23 240 views at 3 h vs ep20 1.4k): combine both — an object people own + a new hit every ~0.5 s for the first ~9 s (ep25: SNIP x10).
- Comment ask default is back to an UNREVEALED NUMBER GUESS with the answer only in the YouTube description (only format that ever got YouTube comments).
- To keep the cutting point in frame when a tool works its way round an object, turn the object to bring each spot to the tool (ep25 coin turns between snips).
- Fix for Shears-style props placed relative to a rotated object: use the angle in WORLD space (local angle minus the object's rotation.y) for the tool's direction.
- Engine: SFX `snip` (shears biting metal) and `clink` (coins on a pile). ep25 kits listed in reviews.md (procedural Coin with reeded edge + chord bites, Shears,
  snipState, candle/crucible/scale/warrant/screw press/furnace, candle/dark/mint/day light presets).

## Updates 2026-12-27 (ep26)
- Instagram: the hand-sized object people own is now 3 for 3 (bottle 1.4k, padlock 1.2k, coin 1.3k vs big structures 150–490). Default topic filter: an everyday
  object in the viewer's pocket/home, breaking in the first frame. A story arc with people's decisions (ep25 crime, ep26 tailor + patent) holds watch time better
  than a mechanism alone (ep25 30 s avg vs ep24 22 s).
- Comment ask default: UNREVEALED NUMBER GUESS only (ep25 got 3 IG comments); count-it-yourself asks are retired (0 on ep15, ep20, ep24).
- A flap/tear that moves straight towards a front camera is invisible: peel it sideways and down, and yaw the camera towards the torn side (ep26 round 1).
- Keep every set in its own place: a second set's back wall at z = 6 sat inside the shop set and would have blocked it (ep26 seat moved to x −80).
- Pop words that run past a cut land on the next shot: limit them to the shot they belong to.
- Engine: SFX `rip` (cloth tearing). ep26 kits listed in reviews.md (Trousers with deformable patch pocket, popping stitches, rivets, wedge; clothTex; sunlit cabin;
  1870s tailor's shop; horse-blanket rack; letter/patent sheets; live scratch texture).

## Updates 2026-12-27 (ep27)
- Instagram reach tops out at ~1.2–1.4k per reel and ~15k views produced 4 followers. TEST from ep27: an explicit follow ask at the end ("Follow for the next one:" spoken
  + a pink "+ FOLLOW" pill beside the NEXT teaser, s10 in episodes/ep27-food-can-ridges/lowpoly/scene.js). Judge followers gained per 1k views vs ep20–ep26.
- Gauges must measure the thing that differs: when the load is the same and the design resists it better, label the gauge with the response ("WALL BENDING IN"),
  not the load ("SQUEEZE"); and never say "nothing" for a partial vacuum.
- Dents on a flat-shaded object don't read from geometry alone: darken the vertex colour where the surface caves in (ep27 `Can` shading) and keep labels simple.
- A long hit chain needs hits right up to the big event: check the dense sheet for any gap > 1 s in the first ~8 s (ep27 had 1.8 s before the collapse; fixed).
- Engine: SFX `dent` (thin can wall caving in). ep27 kits listed in reviews.md (deformable Can + Stack, warehouse, x-ray lab with beading rollers, retort, 1810 table,
  squeeze()/ellipseRing()/plan()/cardboard()).

## Updates 2026-12-27 (ep28, first music-hook episode)
- Build notes for the format: `beat_voice.py` places each line at its "at" bar; when lines run "late", copy the printed real starts back into "at" (one quick
  re-run) so shots and words stay locked. Keep the question block above the Shorts UI: in the outro call `caps(L, VO, T, 1330)` once the question starts
  (three question lines at the default y reach 1505).
- `beat_music.py` fx now also has `hum` (grows, stops dead — put its end on the cut to black) and `ding` (appliance bell; good on the slogan).
- Fresh-session fonts: Anton is in /usr/share/fonts/truetype/google-fonts/ofl/anton; JetBrains Mono in /mnt/skills/examples/canvas-design/canvas-fonts;
  Space Grotesk from `npm pack @fontsource/space-grotesk` (latin-700 woff2 → ttf with fonttools + brotli).
- Render speed in this format: ~0.6–1.5 s/frame per process with Figs and transparent rings; 38 bars on two processes ≈ 20 min. Re-render only the bars a fix touches.
- Leak/safety wording: say what the source says ("far below harmful levels", "can leak"); never draw a gauge that implies a ratio no source gives.
- HOOK LAB: ep28 = first data point (staging change: owned object in a room of people). Compare its IG skip/avg watch with the old-format baseline at ≥36 h.

## Updates 2026-12-28 (ep29, music-hook #2)
- HOOK LAB: ep28 (first music-hook reel) read skip 25.7 % / avg watch 27.1 s at 12.6 h vs the old baseline 26.7 % / 25.1 s: not worse, one data point. ep29 tests an
  EARLIER DROP (6.0 s, two short hook lines over 3 bars at 120 BPM) with the same staging category; compare ep29–ep31 before keeping it.
- `add(par, geometry, material, x)` mistakes are silent: a material passed in the wrong slot renders as a plain WHITE MeshBasicMaterial (ep29 brushes). If something
  shows up flat white, check the call.
- Metalness above ~0.3 renders near-black in these sets (no environment map): keep metal at 0.1–0.25 and use colour + roughness for the look.
- People on moving stairs: snap riders to the step grid (travel position 0.2 + 0.4 n) or they float/sink up to 12 cm against the treads; ride cameras with the steps.
- Dark Fig trousers kill close-ups of feet: `dress(f, legColour, shoeColour)` (ep29 scene.js) before any foot shot.
- Engine: `beat_music.py` fx `clatter`. ep29 kits listed in reviews.md (Esc escalator class, station atrium, x-ray studio, soft clog).

## Updates 2026-12-28 (ep30, music-hook #3)
- **YouTube cap:** Buffer (help page "Temporary YouTube Shorts limits") allows 1 Short per 24 h per YouTube channel on the Free plan, 3 on paid; ep29's 12:30 YouTube post
  errored "would go over this channel's daily posting limit". Until the owner changes the plan: Instagram posts at the owner's 12:30 / 17:00 / 21:00; YouTube gets ONE post
  a day, in episode order, at ~21:05 + 5 min per day (each ≥24 h 5 min after the previous YouTube SEND time; when it drifts past ~22:00, skip one day to reset). Before
  scheduling, list_posts the YouTube channel (scheduled + sent) and take the next free 24 h window. A YouTube post in status "error" is not published: reschedule it,
  never delete it.
- Captions: `caps()` now fits 900 px (x 90–990); 940 reached x ≈ 1,010 under the Shorts buttons.
- Fresh-session fonts: page.html loads /fonts/SpaceGrotesk-Bold.ttf and /fonts/JetBrainsMono-ExtraBold.ttf by those exact names — copy the converted Space Grotesk 700
  and JetBrains Mono Bold to those names in ~/.fonts, or the page 404s and render.js times out after 120 s.
- `flash(L, t - t0)` with t < t0 draws a FULL-strength flash (clamp of a negative): guard it with `if (t >= t0)`.
- Pressure arrows must show the right direction: water in a tank pushes OUT on the walls; "pressure holds it down" = arrows pressing down on the surface.
- Steam with the Dust kit: give the puffs an emissive grey-white (else they read muddy), keep trails short and small so the hero object stays visible, and remember
  Dust spawns puffs 0.6 m ABOVE the emitter point.
- HOOK LAB: ep30 = frame-0 intensity test (hard close break) with the drop kept at ~6 s; ep29–ep31 judge the earlier drop.
- Engine: `beat_music.py` fx `steam` (valve pop + hiss). ep30 kits listed in reviews.md (Heater with x-ray + T&P valve, back-garden party + blow-off garage roof, blast(),
  thermo(), cubes(), pale-blue studio).

## Updates 2026-12-28 (ep31, music-hook #4)
- HOOK LAB: ep29 (station escalator, slow lace snag, 6.0 s drop) read skip 43.7 % / avg 12.8 s at <3 h — like the old format's slow, non-owned hooks. ep31 tests STAGING SCALE: a macro
  of a hand-sized owned object (champagne bottle) filling the frame with its cork already firing at frame 0 and people flinching right behind; POP every ~0.5 s; drop held at 6.0 s.
- Instanced particle kits (Foam, Shards, Confetti) keep their last matrices between shots: call update() with an empty source list in mode() or old particles leak into the next shot.
- Hand close-ups: never show a sleeve cylinder in a close-up (it clips across the frame); a palm on the object alone reads fine. Shoot safety "how to hold it" beats from behind the
  holder's shoulder (pointing into an empty corner) or from above (floor behind), never towards the guests.
- beat_mix.py takes an optional music gain (python3 beat_mix.py 1.4) when the printed voice-over-music gap is outside 6-9 dB (ep31's pluck/break track sat 10.8 dB under at 1.0).
- Engine: beat_music.py fx `cork` (pop), `shatter` (glass), `clink` (metal tap / glasses). ep31 kits listed in reviews.md (Bottle with cage/string/x-ray bubbles, Foam, Shards, Confetti,
  New Year party room, warm-cream studio, candlelit chalk cellar).

## Updates 2026-12-29 (ep32, music-hook #5)
- HOOK LAB: ep29-ep31 (all with the ~6 s drop) stalled on IG at ~200 views, skip 34-47 %, vs ep28 25.7 % and the old 26.7 %. Skip is decided before the drop, so ep32 tests the FIRST LINE: open on
  the curiosity question about the viewer's own object ("Why does your bonnet have two catches?"), as the old format's winners did. Judge with ep33-ep34; if they stall at ~200 whatever the hook,
  suspect distribution (3/day, or reels read as too similar) and tell the owner.
- YouTube retention is readable (newest with data: ep25): the biggest single loss is at the slogan/logo end card (80-90 % of the video). Keep the slogan beat short and the question right after it.
- three.js: flipping `material.transparent` after first render needs `material.needsUpdate = true` (the OPAQUE shader define is cached) — ep32's x-ray stayed solid until fixed. For mechanism
  close-ups inside a solid body, hiding the shell (`Car.set({ cut: 1 })`) reads cleaner than a transparent body.
- Any hook that may be read as "one failure = disaster" must not contradict the twist (ep32 round 1: "Lose one ... driving blind" vs "the second one saves you" → "If one let go ... you'd be blind").
- Engine: beat_music.py drums 'gallop', lead 'brass', fx 'road', 'slam', 'skid', 'latch'. ep32 kits listed in reviews.md (Car with hinged bonnet + latch parts, seated Fig, motorway, drive, car park).

## Updates 2026-12-29 (ep34, music-hook #7, first full INNOVATION.md episode)
- RETENTION, three old-format curves agree (ep23, ep24, ep25): viewers leave in the slow explanation right after the hook (5-20 s), in long HISTORY scenes, and at the slogan/end card. So by default:
  reach the surprising answer by ~15-18 s, keep history to one beat or one card, and do not end on the slogan (ep34 put it mid-video). Judge on ep34-ep36's curves before calling it proven.
- Instagram: ep32's question-first line brought IG back to 1.1k / 22 % skip after three stalls; keep the curiosity question as the first spoken line until ep33-ep35 say otherwise.
  Monday's stall was not caused by 3 a day (Tuesday's 12:30 recovered in the same slot pattern).
- Vertical frames are only ~29° wide at fov 50: aim street shots ALONG the pavement, with people walking towards the camera, not across it.
- Instanced particles (snow, air) must be updated AFTER the camera is set and culled within ~2 m of the lens, or they render as giant blobs (ep34 `doSnow()` / `doAir()` in the SCENES wrapper).
- The drop shot must be a new picture, not the calm shot's framing: ep34's first drop shot repeated the calm angle and was re-rendered as a low, bright reverse angle.
- Engine: beat_music.py drums 'twostep', lead 'square', fx 'gale'. ep34 kits listed in reviews.md (Revolver with book-fold, swing doors, glass-tower lobby + x-ray tower, snowy street + city,
  airX/airDoor particles, through()).

## Updates 2026-12-30 (ep35, FIRST STORY-STYLE episode on the cine kit)
- STORY STYLE fits the locked music hook: "Imagine <it failed>" worst moment on frame 0 -> black before impact -> "two seconds earlier" calm (split with the tracker) -> black 0.1 s -> DROP on the
  moment it goes wrong -> the whole story inside that one event, facts told as the thing saving her -> near-black countdown dip -> second drop on the turn + slogan/logo -> payoff -> question over the
  loop back to the opening set. Judge on ep35-ep37 before calling it proven (ep28's curve: the lecture right after the drop is where people leave).
- YouTube ep28 curve: steepest fall 2-4 s AFTER the drop, on explanation lines. Never open the story section with "how it works"; open on the next thing that happens to the person.
- Cine-kit gotchas: `lights()` puts the rim lights at z -3 (behind a subject seen from +z); for forward-looking cameras (behind a car) move them to the sides or they flood the subject (the lorry
  read pink). A camera inside a person renders their insides: hide the hero in POV shots and keep close-ups ≥1.2 m at fov 30-36 when they lean forward. Looking straight down needs `c.up.set(0,0,1)`.
- Keep any tracker in step with the words (ep35 round 1 showed 0.9 m while he said "three metres"): drive it from a table keyed to the line times.
- Render speed: ~0.37 s/frame alone, ~0.7 s/frame with two processes on 2 cores (64 s ≈ 15 min). The CRF 17 master was 140 MB: re-encode the upload with `-crf 21 -maxrate 8M -bufsize 16M` (≈40 MB).
  Fix shots by rendering only their frame ranges and splicing with ffmpeg trim (frames = Math.round(sec * 30)).
- Comment ask: unrevealed YEAR guess ("what year was this belt invented?", answer in the description), a variant of the number guess.
- Kits listed in reviews.md (ep35: ribbon belt, seated driver pose, car interior + cutaway, wet night road + lorry, macro inertia reel, tracker, logo stamp for cine).

## Updates 2026-12-30 (ep36, STORY STYLE #2, split-screen race)
- RETENTION, five old-format curves now agree (ep23/24/25/27/28): the lecture right after the hook ("The cause? ...") and the slogan used as the ending are where people leave. Default from now on:
  open the story with what the person does next, finish the surprising answer by ~25 s, and put the slogan on the second drop with story beats after it (ep34-ep36 test this; judge with their curves).
- WILDCARD counting (INNOVATION.md "every fourth episode") starts at ep34: ep37 must be a format this channel has never made.
- Accuracy wording: "loses pressure" / "thin air", never "loses its air" / "no air", for a decompression. Where sources give different durations, say only what all of them support ("only minutes").
- Cine-kit gotchas: vertical frames at fov 46 are only ~27° wide: two people side by side must sit within ~0.4 m of the axis or move the camera back; check every cabin/aisle camera is not inside a seat
  back; set the camera BEFORE any per-frame instanced update that culls near it (ext() clouds); a key spot light closer than ~3 m washes skin out (ep36 round 1 turned brown skin beige).
- Render speed: a full-frame crowd + 260 transparent fog spheres costs ~3.8 s/frame with two processes (hook), vs ~1.4 s elsewhere; budget ~35 min for 64 s, or keep fog to the hook only.
- Engine: beat_music.py drums 'stomp', lead 'glass', fx 'decomp'. ep36 kits listed in reviews.md (airliner cabin + masks + seated poses, cockpit with live PFD, exterior airliner + clouds, cutaway oxygen
  generator, altitude tracker).

## Updates 2026-12-30 (ep37, WILDCARD: first-person survival GAME)
- New device to judge on ep37's numbers (and only reuse if it wins): A/B choice buttons + a 3-2-1 ring on the beat right after the drop, wrong pick played first, answer = the right choice on the second drop.
  Aimed at the leak every curve shows (people leave 2-5 s after the drop). Instagram ep35 at 3 h: skip 28.7 % but avg watch 11.9 s.
- WILDCARD counting: ep37 was the wildcard; the next one is ep41.
- Cine-kit gotchas (cost three still rounds): first-person cameras inside a car only read looking FORWARD over the wheel; looking sideways at a door from the driver's eye, from behind a front seat, or at a switch
  close up gives a brown blur. Use outside-at-the-waterline, front-through-the-windscreen and back-seat-centre (x ≈ +0.45, behind the passenger) angles instead. Hide only the head (`hd`) and the Hero's arms in POV
  and draw stand-in `Arm()`s, so the body is still there.
- Water needs a texture + an env map (equirect gradient) to read as water; a flat MeshStandard plane looks like sand. Opaque water hides what is under it properly; transparent water does not.
- A water spray that only fires once leaves the rest of the hook static: loop it (u = (T*k + phase) % 1) on two or three instanced sprays.
- Render speed: ~1.2 s/frame per process with two processes (64 s ≈ 20 min).
- Engine: beat_music.py drums 'clock', lead 'kalimba', fx 'river', 'crack'. ep37 kits listed in reviews.md (buildCar(), shatter(), crackTex(), Spray(), Arm(), cards(), water tracker).

## Updates 2026-12-31 (ep38, FIRST HYBRID: 3D story + blueprint cut-ins)
- HOW THE HYBRID IS BUILT (cheap): 3D shots only where there are people (hook, a calm beat, the ending): `lowpoly/scene.js` renders whole bars with `engine/lowpoly/render.js` (no captions; ~0.3-1.0 s/frame,
  two processes, 12 bars in ~4 min at scale 1.0); extract them to `f3d/%05d.jpg` at their global frame numbers; `render.py` (cairo) draws the blueprint cut-ins and paints captions, logo and question over
  the 3D frames (`R3D` time ranges). Blueprint cut-ins show the machine as a cutaway (no 2D stick people).
- PEOPLE: use ep38's `Rider` class (jaw, eyelids that blink, irises, lips, ears, collar, placket, cuffs, belt, hands with thumb + fingers, shoes with soles, 5 hair styles with sway; `ride()` / `stand()`
  drive every joint with layered smooth noise + springs, so nobody is ever frozen). Fold it into engine/beat when a second episode uses it.
- GOTCHAS: InstancedMesh needs `frustumCulled = false` (it culls on the base geometry at the origin); when normalising a lookup table, copy the offset first (`const ox = TP[i][0]`) or the subtraction
  stops half-way; vertical frames are only ~25° wide at fov 44: aim wide shots along the diagonal of the subject.
- Experiment to judge (ep38-ep40): the answer lands ON the drop shot, then one unbroken zoom with a counter on the beat. Aimed at the leak every curve shows (2-4 s after the drop).

## Updates 2026-12-31 (ep39, HYBRID #2: myths busted after the drop)
- Experiment to judge (ep39-ep41): right after the drop, put up what most people believe ("MYTH 01 / 02" card) and bust it on screen (red BUSTED stamp) before the real answer (~20 s). Aimed at the
  leak every curve shows (2-4 s after the drop). Judge against ep38's answer-on-the-drop; keep whichever holds viewers past 10 s better.
- Standing people: ep39 `act(rider, {t, walk, react, hop, phone, hold, look, pitch, fear, smile})` drives the ep38 Rider standing, walking, holding a phone/cup and jumping back; with ep38's seated `ride()`
  that is two episodes, so fold Rider + ride() + act() into engine/beat as a kit at the next chance (no time this run).
- 3D vertical-frame gotcha (cost a still round): a camera beside a parked car between it and the island has only ~1 m of lane; place cameras in the lane or behind the car, never on the far side.
- Anything readable in the 3D background behind the question (a pump display) breaks "the question alone": blur the background to a glow (render.py `bg3d()` downsample + blur) as well as dimming it.
- Captions this episode: highlighter style (no pill; key words on a colour block, no dark stroke on highlighted words). Compare with ep38's pill only together with the other changes.


## Updates 2026-12-31 (ep40, HYBRID #3: telestrator replay)
- Instagram evidence (eps 28-38): the curiosity question about the viewer's own object as the FIRST spoken line (ep32, ep33) reached ~1,000+; 'Imagine ...' openers stalled at 61-268 in 7 of 8. Default from ep40:
  open on the question ("Why won't your washing machine door open?"), then "Imagine it ..." as line two. Judge with ep40-ep42 before calling it proven. Public-building topics stalled 2 of 2: prefer owned objects.
- Experiment to judge (ep40-ep42): TELESTRATOR REPLAY. The drop lands on a REWIND of the hook, then the same moment replays in slow motion with blueprint ink drawn over the 3D (circles, arrows,
  numbers), before any diagram. Aimed at the leak every curve shows (2-4 s after the drop). Build: pose the whole hook as a function of hook-time (`hookAt(Th)` in ep40 scene.js) and map video time to
  hook-time (fast reverse, then ~0.1x); draw the ink in the 3D overlay with `proj()` so it tracks; use a fixed camera for the replay so the ink stays put.
- People kit: `engine/beat/rider.js` (Rider + act() + helpers). Import it instead of copying ep38/ep39 code. Faces only read when people are side-on or facing the camera: stage chats side-on and
  waits facing the lens (ep40 round 1 showed only backs).
- Captions this episode: condensed uppercase (Anton) word-by-word build, no pill. Keep rotating: ep38 dim-preview pill, ep39 highlighter, ep40 uppercase build.
- Engine: beat_music.py fx 'spin', 'slap', 'rewind'. Fonts: Anton is at /usr/share/fonts/truetype/google-fonts/ofl/anton/ (copy to ~/.fonts; page.html also needs JetBrainsMono-ExtraBold.ttf: copy Bold if missing).
- Render speed this run: ~0.5-0.67 s/frame per process with two processes (1,344 3D frames in ~7 min); render.py 63 s in ~1.5 min on two halves.

## Updates 2027-01-01 (ep41, WILDCARD: countdown of secrets)
- RETENTION, two NEW curves (ep31, ep32): both fall hardest right after a HOOK line that names the answer ('The second one saves you', 'What stops them? Twisted wire.'), through the drop. This is the owner's 31 Dec
  rule in the data: the hook shows the failure and the drama, never the reason, not even a hint. ep41's twist line only promises ('Real ones hide four secrets').
- Experiment to judge (ep41-ep43): a numbered COUNTDOWN (SECRET 4 -> 1) with a persistent SECRETS FOUND 0/4 tracker and title slams, one payoff every ~8-10 s; the hook's failures are paid off in order.
  Build: render.py tracker() + slam() (ep41). Works for any object with several hidden features.
- Hybrid gotcha: the low-poly engine draws its own captions from vo.json: put `L.caption = () => {};` at the top of setup() or they ghost under render.py's captions (ep41 cost a full 3D re-render).
- Macro gotcha: side-on macros of a plug at the wall read as grey slabs (bevelled extrusions fill the frame). A small object reads best lying on a worktop with the camera just above it, or as a blueprint section.
- Smoke: 2D radial wisps in the overlay (ep41 smoke2D) look far better than instanced transparent spheres (bubbles).
- Captions this episode: slide-up lines with a cyan ticker bar. Rotation so far: ep38 pill, ep39 highlighter, ep40 Anton build, ep41 slide-up.
- WILDCARD counting: ep41 was the wildcard; the next one is ep45.
- Engine: beat_music.py drums 'bap', lead 'rhodes', fx 'arc', 'fuse'. Fresh machine also needs `npm install` in engine/lowpoly (three.js) or page.html 404s and render.js times out.


## Updates 2027-01-01 (ep42, HYBRID: try-fail relay on the drop)
- Experiment to judge (ep42-ep44): the drop lands on a RELAY of attempts (rock / jeans / log / box, one per half bar) with a fail/pass scoreboard, so the seconds after the drop are events with a guess; the explanation starts inside the
  exciting picture (macro of the flame blooming into the blueprint). Aimed at the leak both new curves show (5-10 s). Judge against ep41's countdown and ep40's telestrator on their YouTube curves.
- GOTCHA (cost a still round): `o.updateMatrixWorld(true)` on a child does NOT update its parents, so world positions of hands/heads read after posing are stale. Use `o.updateWorldMatrix(true, false)` before reading world positions.
- Flames on things that tilt (a match in a hand, matches lying on a table) must be re-oriented to world-up every frame (ep42 `upright()`), or they burn sideways.
- Props placed for one shot (boulder, log pile) must be hidden in the others, or they block later cameras.
- Captions this episode: cream sticker tiles. Rotation so far: ep38 pill, ep39 highlighter, ep40 Anton build, ep41 slide-up, ep42 sticker.
- Engine: beat_music.py drums 'campfire', lead 'banjo', fx 'strike', 'flare', 'crackle'. ep42 kits listed in reviews.md (Flame, Match, matchbox, campsite at dusk, sepia replay, relay scoreboard).


## Updates 2027-01-01 (ep43, HYBRID: one night, one shot)
- Instagram evidence: ep41's persistent tracker (SECRETS FOUND 0/4) read 16.4 s avg / 28.9 % skip at ~3 h vs 7-13 s for ep38-40. Not proven (one read), but it is the first post-hook device with a lift: keep SOME running tracker the viewer can watch build, in a new shape each time.
- Experiment to judge (ep43-ep45): ONE UNBROKEN TIME-LAPSE after the drop (32 s, a cutaway 'dollhouse' house, 23:00 -> 03:00) with a clock + two bars racing to a dashed warning line; the explanation rides in a round blueprint inset so the shot never cuts away; the second drop is the bar crossing the line.
- Cutaway set tip: a narrow, tall house (4.6 m wide, 3 floors) fills a vertical frame at ~15 m and fov 40; the caption band (y 1330-1540) covers the ground floor in that wide shot, so put nothing important there.
- People: lying in bed = act() then root quaternion from the basis (x->-z, y->-x, z->y) (ep43 lie()), duvet top ~0.15 m above the body axis; sitting up in bed = ride() rotated PI/2 (sitBed()).
- cairo gotcha: show_text leaves a current point, so call new_path() before an arc or the arc starts with a stray line (ep43 question clock).
- Captions this episode: karaoke sweep. Rotation so far: ep38 pill, ep39 highlighter, ep40 Anton build, ep41 slide-up, ep42 sticker, ep43 karaoke.
- Engine: beat_music.py drums 'halftime', lead 'musicbox', fx 'chirp', 'beep'. ep43 kits listed in reviews.md.


## Updates 2027-01-02 (ep44, HYBRID: the kettle race, pick one)
- INSTAGRAM EVIDENCE (2 of 2): the two reels with a RUNNING SCOREBOARD the viewer watches fill recovered reach (ep41 countdown tracker 973 views / 18.7 s avg; ep42 relay scoreboard 596) vs 112-171 for ep38-40. Default from now on: every episode carries some live tracker/scoreboard after the drop, in a NEW shape each time
  (ep41 0/4 counter, ep42 relay board, ep43 clock + battery, ep44 three-lane race with a finishing order). Skip on ep41-44 is 29-31 % (ep38-40 36-50 %): the question-first line + a physical comic hit holds the first 3 s.
- RETENTION (ep33, ep34, small samples): the slogan + logo loses viewers wherever it sits (ep34 lost 0.11 right after its mid-video slogan). Keep the slogan to one short line over action, straight into the question; never a pause around it.
- Experiment to judge (ep44-ep46): the drop lands on a BET the viewer makes (three variants, pick one, A/B/C chips), the finishing order is the explanation, and the question pays off the bet ('Which one did you pick?').
- Accuracy: never say an appliance has 'no thermometer / no sensor' in general: temperature-control kettles have electronic sensors. Say what the classic design does instead.
- Framing: a three-lane tracker at full size covers heads in wide shots; keep trackers within y 118-364 (scale ~0.76) or aim the camera so faces sit below y 420. Small kettle-size props read best as a row seen along its axis (camera beside the row), not front-on.
- Hybrid tip: draw ink that must track a 3D object inside scene.js's overlay with proj() (ep44 b17 escaping-steam arrows), not at fixed positions in render.py.
- Captions this episode: label-maker tape. Rotation so far: ep38 pill, ep39 highlighter, ep40 Anton build, ep41 slide-up, ep42 sticker, ep43 karaoke, ep44 label tape.
- WILDCARD counting: ep45 (next run) is the wildcard.
- Engine: beat_music.py drums 'shuffle', lead 'whistle', fx 'boil', 'click'. ep44 kits listed in reviews.md (Kettle, Mug, kitchen island, race tracker, kettle_section blueprint).



## Updates 2027-01-02 (ep45, WILDCARD: CCTV + gas vision)
- Evidence so far (Instagram only; YouTube data still ends ~31 Dec): the question-first line + a physical hit holds the first 3 s (skip 29-31 % on ep41-44); a live number the viewer watches move is the only post-drop device with a reach lift (ep41 1,065, ep42 679); ep43's 32 s unbroken shot stalled (142 at 16 h). So: keep a tracker, keep cutting on the beat, and do not repeat the long unbroken shot until its YouTube curve says otherwise.
- Experiment to judge (ep45-ep47): the drop lands on FOUND FOOTAGE (fixed CCTV cameras, REC/CAM/clock HUD) in a false-colour 'X-vision' that makes the invisible danger visible, with a live meter and a danger line; the answer is a second line on the same meter; the story then REPLAYS the same scene with the design in place.
- Invisible things (gas, heat, pressure, radio waves): draw them in the overlay from 3D particle paths with proj(), additive ('lighter') radial blobs at alpha ~0.3; fade each particle in over 8 % of its life and out over 20 % (a sin() fade made the spreading phase invisible in round 1).
- False colour on the low-poly engine: in the overlay, fill grey with 'saturation', then a teal with 'multiply', then draw the glowing effect on top (cheap, no getImageData).
- Fixed high cameras need the walk paths to start at least ~2 m from the lens, and seated people at the centre of the sofa, or they fill or leave the frame (cost 8 re-rendered bars).
- Captions this episode: terminal log (monospace typed with a block cursor). Rotation so far: ep38 pill, ep39 highlighter, ep40 Anton build, ep41 slide-up, ep42 sticker, ep43 karaoke, ep44 label tape, ep45 terminal.
- WILDCARD counting: ep45 was the wildcard; the next one is ep49.
- Engine: beat_music.py drums 'spy', lead 'vibes', fx 'hiss', 'whoomph', 'sniff'. ep45 kits listed in reviews.md.
