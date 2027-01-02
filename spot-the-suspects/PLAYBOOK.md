# Spot the Suspects: daily producer playbook

> **READ `/INNOVATION.md` (repo root) FIRST, owner's priority since 2026-12-29: every episode must visibly change, based on where viewers left and what better Shorts do. It overrides older format rules here, except the owner's LOCKED list in it.**

This is the playbook for the daily automated run. It makes **one** new episode of the YouTube Shorts channel **Spot the Suspects**, uploads it with Windsor.ai, and logs everything.

The folder `spot-the-suspects/` belongs only to this channel. Never touch Bramble Outdoors files (the repo root, `engine/`, `episodes/`, `log/`) or anything in `built-like-that/`.

## 1. Accounts and publishing

- **YouTube:** the Windsor.ai connector `youtube`, account **252044**. Its `account_name` is `spotthesuspect` (spotthesuspect@gmail.com).
  - Before uploading, check with `get_data` (fields `account_name`, `video_title`, `published_at`) that the account still exists and is named `spotthesuspect`.
  - If it isn't, upload nothing. Stop and tell the owner.
  - Never use account 251835, which is Bramble Outdoors.
- **Publish time:** 18:00 Europe/London (the owner's plan). Upload as `private` with `publish_at` set to 18:00 UK that day.
  - If 18:00 is less than 15 minutes away, upload as `public` instead.
  - If 18:00 has already passed, still use `private` and schedule for 18:00 the next day.
- **Hosting:** Windsor needs a public URL.
  1. Copy the final mp4 to `spot-the-suspects/videos/<name>.mp4`, then commit and push it.
  2. Upload from `https://raw.githubusercontent.com/outdoorsbramble-hub/bramble-videos/main/spot-the-suspects/videos/<url-encoded name>.mp4`.
  3. After the YouTube upload succeeds, **keep the mp4 in `videos/`** for the Instagram run (below), and write `log/pending_instagram.json`: `{"ep": "S1E7", "file": "videos/<name>.mp4", "caption": "<short caption + hashtags>", "youtube_publish_at": "<ISO>"}`. Commit and push.
- **Instagram:** the Windsor connector `instagram`, account **17841431480507971** (`spotthesuspect`). Instagram's API can't schedule, so a separate scheduled task, "Spot the Suspects Instagram", runs at about 17:58 UK. It:
  1. reads `log/pending_instagram.json`
  2. calls `instagram_create_video_post` with the raw GitHub URL, the same short caption, `share_to_feed` true and `is_ai_generated` true
  3. then deletes the mp4 and the pending file, logs the Reel in `log/episodes.json`, and pushes.

  Never use builtlikethat_ig or tickbybit.
- **The file must be under 95 MB.** Windsor's cap is 100 MB and GitHub refuses files over 100 MB. Episodes come out at about 105 to 110 MB with `crf 18`, so always run a final re-encode (below) and check the size.
- **Upload settings:** `made_for_kids` false (the call to action is "comment your score", and comments are off on made-for-kids videos); `category_id` "24" (Entertainment).
  - **Title** (100 characters or fewer): `Spot the Suspects – Ep N: <Location> <emoji> #spotthesuspects #puzzle #findthem`. From Series 2 on, use `S2 Ep N` (for example `Spot the Suspects – S2 Ep 1: The Zoo 🦁 #spotthesuspects #puzzle #findthem`).
  - **Description:** the short caption (below), then the hashtags.
  - **Tags:** spot the suspects, find the suspect, puzzle, wheres wally, hidden object, challenge.
- **Caption style** (the owner's approved short form):
  > Map piece 4 is buried on the beach! 🗺️ Can you find the Sly Family before time runs out? Comment your score out of 4! 🐶
  >
  > #spotthesuspects #puzzle #findthem #shorts
- **One upload per run.** Windsor's daily upload allowance is shared with Bramble Outdoors on the same login. If Windsor refuses the upload because of a limit or quota, don't retry in a loop and don't use another service. Log it, keep the video in `videos/`, and tell the owner exactly what the error said. The next run can upload the waiting video first instead of making a new one.

## 2. Old standing format (an OPTION since 2026-12-29, not a rule)

> The owner dropped the fixed format on 29 Dec: 80 s, the thumbnail-card opening, 15/12/10 s rounds, four suspects, the chase outro, the series story and "S2 Ep N" titles are no longer required (INNOVATION.md). What still holds from this section: people at `U = 1.01` shown at `ZOOM = 1.1`, a fixed camera while viewers search, jointed people, near-miss look-alikes, burned-in captions, 18:00 UK, and the upload settings. Titles are now plain and about the puzzle (no episode or series number).
>
> **One-target format (E13, 29 Dec):** `harbour.py` (scene with `CFG['skip'/'only']`), `ep19.py` (timeline, slim teal header with round portrait, fake-out ring, `cam_at()` zoom after the search, loop ending), `audio19.py` (ticking tension pulse + harbour ambience), `render19.py a|b` (two parallel halves), `preview19.py`, `ob19.py <name> <times>` (occlusion), `ht.py` (scene test). Render takes about 2.5 minutes for 27 s.
>
> **Crime-cam cold open (E14, 30 Dec):** `market2.py` (the S2E4 market with `CFG['crew']=False`: no pirates; the pie thief `THIEF`, `thief_state(st)`, `pie()`, the prize plate, six look-alikes), `ep20.py` (scene clock `scene_t(t)` that jumps under a white flash, close-up `HOOK` camera -> wide `CAM` -> reveal `ZCAM` -> back to `HOOK` for the loop; navy top band with big **Anton** words, `tracker()` green -> gold -> red, `crumbs()` trail reveal, `glow()` halo drawn OUTSIDE a radius so the person stays clear), `audio20.py` (pizzicato hook, riser, drop into a 108 bpm groove at the search start), `render20.py a|b`, `preview20.py`, `ob20.py thief <times>`, `m2t.py st:cx:cy:zoom,... out.jpg` (zoomed scene crops). 21.5 s renders in about 2.5 minutes on 2 cores. Note: `dur.json` keys `hook`, `find`, `real`, `end` now hold E14's lines.
>
> **Clue-ladder search (E15, 31 Dec):** `rink2.py` (the S2E2 rink with `CFG['crew']=False`, New Year's Eve: the star thief `THIEF`, `thief_state(st)` -> tree (back view, star up) then the ice, `STAR_SHOW` for the reveal, `big_star()`, `clean(f)` so no random extra matches all clues, nine look-alikes), `ep21.py` (three clues at `S0`, `C2`, `C3` with a wanted silhouette `portrait()` that fills in, `skate_icon()`, notched tracker, band flash per clue, ring reveal, no crumbs), `audio21.py` (celesta hook, groove that steps up a key and speeds up at each clue, skate swishes, fireworks), `render21.py`, `preview21.py`, `ob21.py thief <times>`, `spot.py x,y ...` (tries hiding spots and prints min/mean visibility over the search), `r2t.py` (zoomed rink crops). 24.3 s renders in about 4 minutes on 2 cores.
>
> **The wave, motion puzzle (E16, 1 Jan, WILDCARD):** `stands.py` (front-on home-end stand, ~400 fans in the same teal kit on `SEATS`, `WAVES` list in scene time, `rise()` with `late`/`miss`/`slow` for decoys, cached static background, `CFG['hook']` close-up mode, `CFG['stand_t']` + `ball_at()` for the ball bouncing down the steps), `ep22.py` (hard flash cut instead of a zoom-out, four wave pips, light sweep that rides each wave, ball drawn over the dim), `audio22.py` (stadium drums, brass stabs, a crowd roar that pans with each wave), `render22.py`, `preview22.py`, `ob22.py <times>`, `st_test.py`. `rig.py` gained act `hug` (arms round the belly, darting eyes). 22.5 s renders in under 2 minutes on 2 cores.
>
> **Tracking puzzle (E17, 2 Jan):** `square.py` (sunny piazza with a pale compass-rose stage, tour group `MEMBERS` (member 0 = `THIEF`), `member_state()` from `plan23.json`, the red tour `red_pos()`, guide keyframes `GK`, three yellow decoys, `CFG['reveal'/'photo']`), `plan23.py` (formations + random permutation search: the target never overlaps another member, 2-5 near passes per move, ends at a chosen number; run it first), `ep23.py` (continuous zoom-out with a lock-on ring and arrow, closer fixed camera ZOOM 1.45, plum band, 13-dot countdown, photo freeze, numbers over heads, route trail reveal, last frame a close-up of him), `audio23.py` (swing: walking pizzicato, snaps, muted trumpet; shutter + clock ticks), `render23.py`, `preview23.py`, `ob23.py thief 0:19.5:0.2` (visibility sweep). `rig.py` gained acts `wallet` (held up high) and `stash`; `overhead2.held` draws the wallet. 22.9 s renders in about 2 minutes on 2 cores.
>
> **Evidence (2 Jan):** E16's motion puzzle got Instagram 2,005 views, skip 33.9 % (best), average watch 17.3 s of 22.5 s (77 %), YouTube 1,037 in 19 h: KEEP. Action hook + one target + plain title is now 3 of 3 wins (E14-E16): treat it as the default shape and vary the challenge inside it. E14's YouTube curve: the steepest fall is in the first half of a static search (4-9 s) and again right after the answer, so every search needs beats and the ending stays under 4 s.
>
> **Evidence (1 Jan):** E15's clue drops got Instagram 1,340 views, skip 35.1 %, average watch 15.0 s of 24.3 s, YouTube 813 in 19 h: a new beat every ~5 s during the search is a KEEP (2 wins in a row for action hook + one target + plain title). E13's YouTube curve shows the steepest exit right after the answer: keep the time after the reveal short and give it a payoff.
>
> **Evidence (31 Dec):** E14's action frame 0 + big top words + one target + plain title got 1,067 YouTube views in 19 h (E13 181) and cut the Instagram skip rate to 45.5 % (E13 70.7 %), average watch 10.0 s. That opening is the default now (KEEP, not yet proven over 3).
>
> **Evidence so far (30 Dec):** E13's short one-target format got 183 YouTube views in 19 h against 7-15 for the 80 s episodes before it: keep short + one target + a plain title. Its static wide opening was skipped by 70.7 % on Instagram: do not open on a static wide crowd under a small header; frame 0 needs something happening, readable with the sound off.

### Look and camera

- Video is 1080×1920 at 30 fps, about 80 seconds long.
- A spoken hook in the first ~1.5 s (since S2E1, captioned at y 1420 under the thumbnail cards), because Instagram skip rates passed 55 %.
- The first frame is a thumbnail: "SPOT THE SUSPECTS", the episode number, the location, "CAN YOU FIND THE SLY FAMILY?" (or the new cast), all the suspect cards, and "BEAT THE CLOCK!". It is fully drawn at frame 0.
- "Where's Wally" difficulty:
  - Very crowded; everyone is doing something with properly jointed animation (arms, legs and feet). Use `rig.py`; no robotic sliding.
  - The look is clean and real-life, like looking down on London from a skyscraper.
  - Add near-miss look-alikes for every suspect.
- **The camera is fixed for the whole game.** No zooming in or out, and every suspect stays in frame the whole time. Reveals dim the scene and circle the suspect in place.
- **Zoom level:** people at `U = 1.01`, the same as S1E5 and S1E6. The owner said S1E4 (`U = 0.92`) was eye-straining and asked for about 10% closer, keeping the density. Keep `U = 1.01` with 250 to 350 people.
- **Camera zoom 1.1 (owner, 24 Dec 2026, after S2E1):** "zoom in a little bit, it's still a bit far out", for future episodes. Keep building the scene with people at `U = 1.01` (the playbook and task wording still hold), but show it through the fixed camera at `ZOOM = 1.1`. `ep14.py` does this with `CAM = (540, CAM_TOP + 840 / ZOOM, ZOOM)` and `CAM_TOP = 400`, so on screen people are about 10% bigger. The camera shows world x 49 to 1031 and world y 400 to 1845, so:
  - keep every suspect and bonus spot inside that area, at least 60 px from the side edges
  - keep anything important out of y < 400 (the top of the enclosures) and y > 1845
  - the camera never moves during the game.
  `cap_y()` moves captions to the bottom when a reveal ring is near the top, and reveal labels are clamped inside the frame.

### Rounds

- **Round lengths are 15 s, then 12 s, then 10 s.** The Bandit (or sidekick) bonus runs during round 3 as "SPOT BANDIT TOO?".
- **Shuffle the round order every episode.** Don't repeat the previous episode's order.
- **Rotate who gets the map piece or prize.** When a family member gets it, Bandit steals something else.

### Story and outro

- Story logic must make sense: the last clue leads to this location, the new piece's clue leads to the next one, and nobody knows anything they haven't learned on screen.
- **Cinematic outro, in this order:**
  1. Pip's "Stop! Police!" close-up.
  2. A side-on chase.
  3. Pip foiled by a gag that belongs to this location.
  4. A "THEY GOT AWAY..." escape.
  5. A dialogue scene in the getaway vehicle, with the new clue.
  6. The scoreboard and "MAP PIECES n/6".
  7. The end card: "How many did you get? Comment your score".
- Captions are burned in for every narrator and character line.

## 3. How to make an episode (the engine is in `engine/`)

The engine is the S1E6 build, plus the S1E7 finale files (`museum.py`, `ep13.py`, `cine13.py`, `audio13.py`) and the **Series 2 files from S2E1: start new Series 2 episodes from these**:
- `zoo.py`: the scene
- `ep14.py`: the episode script, with the spoken hook `VT['hook']` at 0.12 s, "SERIES 2 - EPISODE n" and the NEW SUSPECTS sticker on the thumbnail, the parrot mugshot, and DOUBLOONS / PIRATES on the scoreboard
- `cine14.py`: the outro, with `shot_gag`, `shot_escape` (jeep) and `shot_jeep` (dialogue)
- `audio14.py`, `render14.py`, `preview14.py`
- `pirate.py`: the pirate accessories, props, parrot, doubloon and animals, hooked into `rig.py` and `overhead2.py`
- `crew2.py`: REDBEARD, MARGE, BARNEY and PIP
- **S2E2 (the ice rink) added:** `rink.py`, `ep15.py`, `cine15.py` (rink chase, the ice-machine snowman gag, snowy night escape and ride, `snow()`, `resurf_side()`), `audio15.py` (skate swishes, sleigh bells, ice chips), `render15.py`, `preview15.py`, `zcrop3.py`. `rig.py` draws ice skates when a figure has `skates=True`; `pirate.py` has `doubloon(pic='fish')`, `hairclip()` and `parrot(has='clip')`. **S2E3 (the aquarium) added:** `aquarium.py`, `ep16.py`, `cine16.py` (tank-window chase, the dolphin splash-zone gag, sunset sub escape with a rim-lit crew in the hatch, the inside-the-sub dialogue), `audio16.py` (bubbles, dolphin clicks and whistles, splashes, sub horn and propeller; master now normalised to 0.85), `render16.py`, `preview16.py`, `zcrop4.py`; `pirate.py` gained `shell()`, `dolphin()`, `shark()`, `fish()`, `starfish()`, `crab()`, `jelly()`, `parrot(has='shell')` and `doubloon(pic='market')`. **S2E4 (the food market) added:** `market.py` (stalls with striped awnings, crates with a suspect sitting inside, lamp post, delivery trike, a cached static ground via `base_surface()` for speed), `ep17.py`, `cine17.py` (market panorama `market_pan`, the melon-pyramid gag whose cause is shown before it hits, the delivery-trike escape and on-the-trike dialogue), `audio17.py` (till bells, paper bags, pigeons, a quiet busker fiddle, cheese chomps, melon rumble, bike bell and chain), `render17.py`, `preview17.py`, `zcrop5.py`, `occl5.py` (checks all four suspects in one run), `mt.py` (scene test); `pirate.py` gained `teapot()`, `cheese()`, `melon()`, `parrot(has='teapot')` and `doubloon(pic='book')`. **S2E5 (the library) added:** `library.py` (cached bookcase surfaces via `cached()`, `spines()`, `ladder()`, `atlas()`, reading tables with lamps, story rug, `trolley_top()`), `ep18.py`, `cine18.py` (`library_pan`, `bookcase_side`, the shush domino gag, `trolley_side` with tilt, `library_front` with the ramp, `shot_trolley`), `audio18.py` (page turns, shushes, giggles, keyboard clicks, flaps, creak and domino crashes, castor rattle), `render18.py`, `preview18.py`, `zcrop6.py`, `occl6.py`, `ob.py` (one-suspect occlusion check: `python3 ob.py barney 36,40,43.7`), `lt.py` (scene test) and `lzc.py` (2x crops at world points: `python3 lzc.py t:x:y,... out.png`); `pirate.py` gained `owl()` and `doubloon(pic='anchor')`. **Start S2E6 from these files.**
- **Occlusion check:** `python3 occl.py` (edit the module, suspect names and times) renders each suspect's frame with and without the suspect and prints the share of its pixels that are visible. The scene module supports this through `CFG['skip']` and `CFG['only']`. Keep every suspect at least 50 % visible at the reveal.
- **Series 2 voices (used in S2E2):** Marge bf_emma 1.0; Redbeard bm_george 0.95; Barney af_sky 1.15 pitched up with `resample_poly(a, 100, 119)`; Squawk af_sky 1.3 pitched with `resample_poly(a, 100, 125)`; extras bf_isabella 1.05. Keep the hook under about 1.95 s (it starts at 0.12 s and round 1's line starts at 2.15 s).

Check the suspects up close with `zcrop2.py 16.9:0,31.3:1,43.7:2,46.9:3 out.png`, which crops around `ep.spot(i, t)`. `crop.py <t> x:y,x:y out.png` renders 2× zoomed 300 px crops of the scene to check suspects up close. Several file names are historical:

| File | What it is |
|---|---|
| `ep12.py` | Episode script: timings, thumbnail, header, rounds, reveals, captions, scoreboard, end card, voice timings (`VT`) |
| `station.py` | Scene module. Copy it for a new location: `scene_<loc>(ctx, t)`, the `*_state` / `*_pos` functions for each suspect, `HIDE` / `GRAB` for Bandit, and `CFG` |
| `cine6.py` | Outro shots: `park_corridor`, `chase_bg`, `shot_run`, `shot_wave` (the gag), `van_side` (the vehicle), `shot_escape`, `van_bg` / `van_shot`, `sandcastle_back` (the clue), `shot_van` (the dialogue) |
| `audio12.py` | Soundtrack. It has a location sound-effects block (`# the station:`), a gag block (after `from ep12 import O_RUN...`) and an escape block. It prints `overlap a b` when voice lines overlap, so fix those |
| `rig.py` | Jointed figures. Actions include: dig, detect, net, bags2, push, book, cream, carry, tray, mop, serve, type, photo, selfie, phone, coffee, cheer, throw, catch, sleep, shrug, point and more. Poses: sit, run, jump, `leg={'climb': k}` |

Steps:

1. Set up the tools and fonts:
   ```bash
   pip install --break-system-packages -q cairocffi opencv-python-headless kokoro-onnx soundfile scipy
   mkdir -p ~/.fonts && cp engine/fonts/* ~/.fonts/ && fc-cache -f
   ```
   Copy `engine/` to `/home/claude/work/` and work there. Copy the new files back into `engine/` (and `episodes/S<s>E<n>/`) when done, so the engine keeps improving.
2. **Plan the episode** with a list of 15 or more real activities for the location and a sneaky, location-specific activity for each suspect (at least two moving).
3. **Write the scene module.** Copy `station.py` to `<loc>.py` and keep the same helpers: `walker`, `routine`, `pop`, the Bandit drawing, and depth sorting by y. The visible world runs from y 330 to 1920 (the header covers y < 330). Captions sit at y 470.
   - Test frames with `python3 scene_test.py 5.0,40.6` (change the module name inside it) and look at the PNGs. Aim for about 0.3 s per frame.
4. **Write the episode script.** Copy `ep12.py` to `ep<n>.py` and edit:
   - the import, `CREW4` order, `R_FIND`, `spot()` (ring centres)
   - `EP_NUM`, `EP_LOC`
   - the reveal captions, the round-1 `CAPS` (time them from the pauses in `v_r1.wav`), and `VT` keys
   - `MAP PIECES`, the scoreboard and the `NEXT:` text
   - `THEFT` (Bandit's moment, `R_START[2] + 6.5`)

   Also make `render<n>.py` and `preview<n>.py` (copies with the import changed), and copy `cine6.py` to `cine<n>.py` and `audio12.py` to `audio<n>.py`.
5. **Record the voices** with `python3 make_voice.py lines.json <voice> <speed>`. It writes `v_<key>.wav` and `dur.json`.
   - Narrator: af_heart 1.1. Sid: bm_george 0.95. Lola: bf_emma 1.0. Pip: am_michael 1.05. Extras: bm_lewis 1.05 or bf_isabella 1.05.
   - Ziggy: af_sky 1.15, then pitch the wav up with `scipy.signal.resample_poly(a, 100, 119)` and update its `dur.json` entry.
   - Reused clips are in `engine/` (`v_pip1` "Stop! Police!", `v_pip3` "I'll catch them next time!", `v_escape4` "The Sly Family got away!").
   - Keep `fb2` under about 2.5 s, `tease` under about 2 s and `end` under about 3.4 s, or they overlap or run past the end.
6. **Preview** with `python3 preview<n>.py 0,8,17.8,24,32,37,44.4,48.5,50,51.5,54,55.3,57.5,62.5,64.6,67,68.3,70.5,73.5,77 sheet.png` and look at it. Check the thumbnail, every reveal (no ring under the header), the gag, the escape, the dialogue and the scoreboard. Fix problems before the full render.
7. **Render the audio and video:**
   1. Run `python3 audio<n>.py` (no overlaps allowed).
   2. Render the segments in two parallel queues: `g0 g2 c2 s8 g_line` and `g1 c3 g3 c1 s9` with `render<n>.py`. This takes about 6 minutes.
   3. Re-encode `c1`, `c2` and `c3` to `c?s.mp4` at crf 25.
   4. Join them with the concat demuxer in the order `g_line g0 g1 g2 g3 c1s c2s c3s s8 s9`.
   5. Mux with `-map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart`.
   6. **Final size pass:** `ffmpeg -i in.mp4 -c:v libx264 -crf 23 -preset veryfast -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4`. Check it is under 95 MB, and use crf 24 or 25 if not.
8. **Quality gate:** grab frames either side of every segment join and at the key moments, and look at them. The duration must equal `T_TOTAL`. Check volume with `volumedetect` (max close to -1 dB).

## 4. Analytics and self-review (every run)

- Pull per-video data for account 252044 with Windsor `get_data`: `video_title`, `published_at`, `video_view_count`, `video_like_count`, plus `views`, `average_view_percentage` and `subscribers_gained` by date. Record the numbers in `log/reviews.md`.
- Early pattern (2026-12-23):
  - Posts at about 10:00 to 12:00 UTC or 19:30 got 1,100 to 1,260 views (E1, E4, E5). E3 at 12:00 UTC got 474.
  - Late posts got very little: 21:13 got 6 (E2) and 20:15 got 55 (E6).
  - The owner's 18:00 slot fits this. If the data clearly says otherwise, tell the owner with the numbers, but don't change the time without his say.
- After each upload, write an honest self-review in `log/reviews.md`: difficulty, animation smoothness, scene detail, story clarity, outro jokes, sound. Note one concrete improvement and make it (in the engine, or in the next episode's plan) when practical.

## 5. Series plan

`SERIES.md` holds the story state. Read it every run and update it after each episode.
