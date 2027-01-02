# Too Much: playbook

> **READ `/INNOVATION.md` (repo root) FIRST, owner's priority since 2026-12-29: every episode must visibly change, based on where viewers left and what better Shorts do. It overrides older format rules here, except the owner's LOCKED list in it.**

> **START HERE: the 28 Dec 2026 NEW LAYOUT + MUSIC HOOK section overrides every older rule about scenes, counters, captions, pace and endings.**

## STORY STYLE BUILD (ep08, 30 Dec): how to make the look in /STORY_STYLE.md on this channel
Not proven yet: judge it on ep08's numbers and the owner's words. Worked example: `episodes/ep08-staying-in-bed/` (its README has the build order).
- `python3 $E/comp3.py .` replaces comp2.py: Anton capitals at the top building word by word (white, gold, red), day counter and body battery along the bottom, glow, dark corners, closing iris (`black`), `track_off` where the strip would cover his feet. It takes 8 min for 69 s: run it with nohup. Heads must stay below 30 % of the height, feet and props above 74 %.
- One caption block per shot, at most 2 rows when Benny is close. Red words need a blue or dark background, never red.
- `mkj.py` splits a spoken line into two captions by the pause voice.py measured; every block must end before the next line starts.
- Hook 6 beats (2.75 s) instead of 8: cut the first 2 beats off the track in mix.py. Quiet sections and hits must start on a beat number that leaves remainder 2 when divided by 4.
- `from sets8 import *`: `R=Room()` (wall-sized window; `R.sky(days)` races sun and moon, `R.dark(q)` near-black, `R.grow(g)` vine, web, dust), `BED(b)`, `LIE(b)` + `TOP(cam,h)` for shots from above, `bare(b)`, `Mane(b)` growing hair, `Noodle(b)` spaghetti legs, `guy(hair,top,tash)` other people in Benny's body, `cavern(col)` body cave with coloured glow, `Spine()`, `Tap()`, `Bone()`, `Jars()`, `skeleton()`, `Seesaw()`, `notes()`, `rim()` edge light.
- After voice.py, test stills, then a preview of every fourth frame with captions on (prev.py idea: render.py SHOT with a list of times at TM_SCALE=.3, 10 min for the whole episode). It caught eleven faults here.
- **Look at every body character as a stranger would:** an upright pale bone with round ends looked rude. Tilt it.
- Lights and suns show through gaps between floorboards from low cameras: hide what is behind.

## BUBBLE BUILD (ep09, 31 Dec): candy look, bubble wipes
Not proven yet either. Worked example: `episodes/ep09-chewing-gum/`.
- `comp4.py`: words as in comp3, plus `"bub":[t]` (a bubble swells over the screen and pops onto the next step), `"pop":[t]` (burst only), `"count":[[t,n,radius,heat]]` tracker bubble. Switch the tracker off (`track_off`) in amount shots and wherever something stands in the lower left. Red words sink into pink or red sets: use yellow.
- `from sets9 import *`: `candy(wall,stripe,floor)` studio, `Machine()` + `Tray()` (countable balls, 5 x 3), `week()` 7 x 7 board, `Gum()` (legs, shades, suitcase), `Lump()` monster of gumballs, `Porthole(b)` window in his tummy, `Bubble(b.head)`, `JawJoint()`, `Sweet()` crystals, `lift()`, `exitway()`, `interro()` one lamp in the dark, `coat(guy(...))` doctors, `heads()` 30 faces, `hammer()`.
- plan.py now works out the beats and writes the shot times into shots.py itself: change a line, run it again.
- 144 bpm (`frames_per_bar` 50) gives exactly 5 of our frames a beat.
- Camera look z about 3.7 for a standing Benny leaves room for two rows of words.
- Before keeping a new character ask "does this look like somebody else's cartoon?" No red crosses on hospitals (protected sign). Check where his hands are in every still.
- Don't stand Benny in the floor to make him shorter: put a counter in front of him.

## SCORE BUILD (ep11, 2 Jan): one hand against the other
Not proven yet. Worked example: `episodes/ep11-knuckles/` (README has the build order and facts).
- `comp6.py`: words as in comp5, plus two score chips beside his legs: `"track":[[t,count,(roll seconds),(label)]]`, `"track_on":[[a,b],...]`, `"hi":[[a,b]]` pulses the blue one. Leave them off in close shots. A word on screen needs at least .35 s: after mkj.py compare each block's last word with its end time.
- `from sets11 import *`: `duo()` orange and blue split room, `Odo()` clay counter with five turning drums (`.update(value,shake,t)`), `BigHand(-1 or 1,cuff)` giant hand with a face (`puff`, `st` stretch, `curl`, `bend`), `mitten(b,1)`, `Star('CRACK!')`, `Shock()`, `Sparks()`, `plate(text,loc,w)`, `Joint()` two bones and the gap between them, `Bub()` gas bubble, `Strap()` tendon and the band that rips, `XHand()` glowing hand bones, `library()`, `stage11()`, `frame_()` picture frame, `tash(b)`, `bow(b)`.
- 102.9 bpm (`frames_per_bar` 70) gives exactly 7 of our frames a beat, about the tempo of the owner's reference.
- A head seen from behind in a dark room turns dark brown: light it, or keep the face to the camera.
- Amount under the words: caption in one row (size 112) and the counter at z 6.45, camera 13.4 away.

## FALL BUILD (ep10, 1 Jan): one body falling through the floors
Not proven yet. Worked example: `episodes/ep10-laughing/` (README has the build order and facts).
- `comp5.py`: words as in comp4, plus a live line: `"wave":[[t,amplitude,heat,lines,(y)]]`, `"cuts":[t]` white flash when a floor breaks. Move its height with the fifth number when a sign or face is in the way.
- `from sets10 import *`: `Fall('15 MINUTES',upper colour,lower colour,text size)` + `F.update(T,cam)`, `F.z(T)`, `F.flail(b,t,k,T)`, lands at `F.LAND` (.72 s): start the line .5 to .7 s into the shot. The slab stays in view at the top, so no caption is needed for the amount. `gag(b)` adds a wide laughing mouth and ^ ^ eyes, `lol(b,t,k,a)` the belly laugh, `Tears(b.head)`. `person(skin,hair colour,style,top,short)` makes anybody (crop, puffs, braids, bun, curls, bald), `specs(b)`, `skirt(b)`. `Pupils(95,7,...)` countable crowd with a wave. `Lungs() NerveDesk() Bladder() Endo() Vein() PotBrain()`, `diner() Spag() Telly() loo() seats() tiles() schoolyard() calendar()`.
- 120 bpm (`frames_per_bar` 60) gives 6 of our frames a beat, and 3 frames an eighth note: a laugh every 3 frames lands on the music.
- At the front of a room the picture is only 4.5 wide: signs must stay inside x = +-1.5.
- Run prev.py with the Blender python (`tm-venv/bin/python`), not python3. Don't wait for a render with a `ps | grep` loop that contains the same words: it finds itself and never ends. The container can restart in the middle: start render.py again, it carries on.
- Look at every shot over 3.5 s in the preview and ask what changes in its second half.

## NEW LAYOUT + MUSIC HOOK (owner, 28 Dec 2026), every new episode from 29 Dec
He sent a 61 s reference (a see-through skeleton at one table drinking 2, 4, 8, 12, 16 bottles) and said: "this is how I sort of want these videos to be set out... concise and informative", plus "the music thing that we did with Built Like That". Worked sample: `episodes/sample-new-layout/` (loud music again). **Check FEEDBACK.md for his verdict on it first; his words win.** Keep: Benny, clay, this narrator, real sources, danger in proportion. Never copy the reference's character, or its "lethal dose" ending.

**SCRIPT FORMULA (owner, 28 Dec, 22:00: "the speed of that video is perfect, the context is perfect, the flow is perfect. Why can't we just replicate that?"). This beats every other rule about words, length and pace.**
His reference, word for word:
> What happens when you drink too much water? / **Two bottles. This is peak hydration.** Your blood viscosity is perfect. Oxygen shoots to your muscles. You feel energized and your brain is sharp. / **Four bottles. Half a gallon in one hour.** Now you hit the saturation point. Your kidneys cannot filter this fast. The water backs up. Your stomach creates a sloshing sound, and pressure builds against your belt. / **Eight bottles. The gallon challenge.** This triggers hyponatremia. Your essential sodium washes away. To balance the physics, water rushes inside your cells. They puff up like overfilled balloons. You start vomiting in self-defense. / **Twelve bottles... System failure.** The swelling isn't just in your skin. It's in your skull. Your brain expands and crushes against the bone walls...

What makes it work, measured: 137 words in 60 s, **the question takes 2.9 s and step one starts straight after**, five steps of about 12 s and 25-30 words each.
1. **The question, once, fast.** No twist line, no second sentence, nothing before step one. The beat drop lands on step one at 3-4 s (2 bars).
2. **Five steps, no more.** Each opens with the AMOUNT and a short LABEL that means something ("One jalapeño. This is the sweet spot."). Never "One speaker. That's fine."
3. **Then ONE chain of cause and effect, 2-4 linked sentences:** this happens in the body, so this happens, so you feel this. One step = one idea. The slow sample failed because it had 22 separate facts; the reference has five.
4. **Real words for real things** (capsaicin, endorphins, arteries), made clear by what they do. Name the organ. Say what you would feel.
5. **Real amounts of the real thing, that a person really could have.** No invented units and no sums ("ten billion speakers" made him ask if it was factual). If a topic can't be climbed in real amounts, don't use it.
6. Steps connect: the next one starts where the last one left the body. The last step is the worst real documented thing, told as a true story, with how rare it is in one short sentence. No lethal dose, no death.
7. Total 140-155 words, voice speed 0.88, about 0.4 s between sentences and 0.5 s at the end of a step: 60-68 s with the question held at the end. **Never two minutes, never squeezed.**
8. **Script first.** Read it next to the reference. Every line must either name an amount, explain a cause, or say what you feel. Cut anything else. Then voice, small preview, full render.
Pictures: **a new scene for nearly every sentence (3-5 a step, 20-25 in the video), and every step goes inside the body** (owner, 29 Dec). He starts each step at the table eating it; after that, move. Timed so it happens as she says it. Half-time drums (`"drums":"half"`).
Worked example: `episodes/ep07-spicy-food/`.

**The layout**
1. **One clean blue studio, one table, Benny in the middle, the same action at every step** (loud music: he turns the volume knob; sleep: he pulls the duvet up; carrots: he crunches). `studio()` + `SIT(b)` in sets6.py. Leave the studio only to go inside the body, or for one short real-world story.
2. **A green-to-red meter down the left side** with a pointer and the amount. It moves at every step (`"meter"` in episode.json).
3. **Every step has the same shape:** the amount and a two or three word verdict ("One speaker. Easy.") on Benny, then straight inside the body for one or two close-ups, one fact each. Five steps.
4. **Short, simple sentences**, one idea each. No filler, no jokes that need a sentence.
5. **One big word on screen at a time**, low in the frame, in time with the voice. Numbers and key words yellow (write them in CAPITALS in `"words"`; join a number to its noun with `_`: `40_HOURS`).
6. **A fast sideways whip-blur between steps** (`"whip"`), plain cuts inside a step, and a slow push-in on every shot (`push(cam,...)`).
7. The full question stays at the top from frame 0 while it is spoken (older rule, still on).
"Build one new location" now means one new inside-the-body set, organ or table prop, not a new place for Benny.

**The music hook (same rules as Built Like That)**
1. **Pre-drop, 0 to 3-4 s:** quiet melody, no drums, a riser, 0.1 s of silence. Frame 0 is the worst moment already happening; one or two fast shots, the question only.
2. **THE DROP lands exactly on the cut to step one.** No voice across it, about 0.5 s of nothing but music after it.
3. **Cuts sit on the beat.** 55 frames per bar at 30 fps = 1.8333 s = 22 of our 12 fps frames, one beat = 5.5 frames. Write shot lengths in beats.
4. **Quiet dip** about 60 % in, on the tensest step, then **a second drop** on the first "way too much" step.
5. **The question is last, alone, and stays up at least 2 s after she stops talking.** Nothing over it.
6. Voice always 6-9 dB over the music (mix.py prints it). A new tune, chords or drum pattern every episode; original only.
Let the music act out the story where it can (muffled, cut dead, snapped back).

**Build it**
- `lines.json` -> voice.py (speed 0.86-0.88) -> `plan.py` lays out shots and voice -> `build.py` + `mkj.py` -> episode.json.
- `beat.json` -> `python3 $E/beat/beat_music.py beat.json` -> track.wav -> `mix.py` (copy the sample's) -> mixn.wav -> `voice.py . hear`.
- `shots.py` from the sample; `from sets6 import *`. Set `sets5.BT` and `beat` at the top so speakers and people pump on this grid.
- Whole episode small first (`TM_SCALE=.25`, separate folder, 15-17 min), `comp2.py` on it, look at it, then the full render.
- `python3 $E/comp2.py .` replaces comp.py (word captions, meter, whips, held question). It writes the upload-ready 7 Mbit file itself.
- Log every episode in `log/hooks.json`: opening picture, twist line, drop time, bpm, key, tune, steps, and later engaged views as a share of views and average view %. Change one main thing at a time, judge it on 3+ episodes.

YouTube Shorts channel. Each episode answers **"What happens if you [do/have/eat] TOO MUCH ___?"** with Benny, a clay kid, in real 3D (Blender) clay stop-motion. ~30 s.

## Accounts and posting
- Windsor `youtube` account **252156** (the channel was called Blox/Block Storyverse and the owner is renaming it Too Much). NEVER upload to any other account (251835 Bramble, 252044 Spot the Suspects, 252121 tickbybit).
- One episode a day. Uploaded **private with `publish_at` 19:00 Europe/London the same day**, so the owner can watch it in chat and object before it goes live. 19:00 is a starting guess (evening viewing), not data: review it once ~10 episodes have numbers.
- `made_for_kids` **false** (owner's decision: not a children's channel). So keep it honestly general-audience: humour that lands with teens and adults, no nursery tone, no "hey kids", no toys-as-ads. `category_id` "27".
- Title: the same natural question as on screen, e.g. `What Happens If You Eat Too Much Sugar? 🍬 #shorts` (<= 100 chars). Description: "What happens when you have too much of… anything?", 1-2 lines putting the danger in proportion, "Sources:" with real URLs opened this run, which numbers are our own calculation, 4-5 hashtags. 8-10 tags.
- Hosting: copy the mp4 to `too-much/videos/`, commit, push, pass the **commit-SHA** raw URL (`https://raw.githubusercontent.com/outdoorsbramble-hub/bramble-videos/<sha>/too-much/videos/<file>.mp4`) once it returns 200; under 95 MB. `git rm` it after the upload succeeds.

## Owner's rules (his words boiled down; never break)
- First thing on screen AND first words spoken, from frame 0: the "too much" question, **in correct, natural English that fits the topic** (26 Dec). Pick the verb: "What happens if you walk too much?", "...eat too much sugar?", "...sleep too much?", "...sit down too much?". Only say "have too much" when people really say it. Say it out loud; if a person wouldn't, change it. Put the lines in episode.json as `"title":["What happens if you","WALK","TOO MUCH?"]`. TOPICS.md lists the wording for each topic.
- **GET TO WAY TOO MUCH (26 Dec):** the reason people watch is the point where it is literally far too much. The small amounts are only the run-up: all of them together get at most a third of the video. **At least half the video is the extreme**, and it shows step by step what would really happen to the body: this first, then this, then this, each one caused by the one before. Cartoonish, never gore, never death as a gag, no amount to copy.
- **INTERESTING OR CUT IT (26 Dec):** every fact must pass "would you tell a friend this tonight?" Things everybody knows (blisters, sore legs, feeling tired) are not facts for this channel; they can be a one-second gag at most. Research at least 8 candidate facts, rank them by surprise, use the top 3-4 and explain HOW each one happens in one plain sentence. If a topic has no surprising extreme, pick another topic.
- **NO UNEXPLAINED JOKES (26 Dec):** a first-time viewer must understand every image the moment it appears. Nothing odd in the hook that is explained 40 seconds later. The opening shows the real worst thing that happens, not a mystery. If a gag needs a sentence to explain it, cut it.
- Only things a person really can have too much of (water, screen time, walking…). Not silly ones like bunnies.
- No character dialogue; narrator only. No Kokoro voice. Words must be pronounced properly.
- **THE CLIMB (24 Dec, every episode):** go up slowly through amounts, small to silly: "One glass? You're fine. Five glasses? Still okay..." About 5 steps, in order, never random jumps between amounts, same unit and same time span throughout.
- **SHOW THE AMOUNT:** a counter stays at the top for the whole step ("5 GLASSES / in one hour") AND exactly that many real things are on screen (5 glasses means 5 glasses you can count).
- **SLOW DOWN:** one idea per shot, 4-7 s a shot, one thing moving at a time, a pause after each amount before the next. If in doubt, take something out.
- **Lively storyteller narrator** that suits clay animation, not a flat explainer voice.
- Dramatic: Benny is really, visibly affected. Open with a glimpse of what actually happens.
- Different scenes, not one room. Benny doesn't have to be in every shot.
- Not nerdy: simple words, no lecture, 3-4 surprising facts explained properly (not a list of small ones). Must not look like everybody else's explainer.
- One consistent art style: chunky clay. No grain filter. Hands, legs and elbows bend the right way.
- Real facts, researched, with sources.

## Topic safety
Never: drugs, alcohol, medicines or overdoses, dieting/not eating/bingeing/weight, self-harm, sex, real people. Put danger in proportion (say how unlikely it is) and never give a "how to hurt yourself" recipe. Consequences are cartoonish (swelling, steaming, floating), never gore or death.

## Making an episode
1. `bash too-much/engine/setup.sh` (about 5 min). Work in `/home/claude/ep/` (outside the repo). `PY=/home/claude/tm-venv/bin/python`, `E=/home/claude/bramble-videos/too-much/engine`.
2. Research: two independent good sources per fact (health bodies, journals, universities), opened this run. No source, no fact.
3. Script: 9-11 short lines, about 45-55 s total, with real gaps between steps. Shape: question + the real worst thing that happens → **1** and **a few** (quick: fine, still okay, 10-12 s together) → **a lot** (the first surprising thing, look inside) → **way too much** (half the video: what happens first, next, and then, each step causing the next) → how rare it is → punchline. This replaces the older shape, which spent too long on small amounts. Before voicing, read the script cold as a stranger: is every line clear, and is every line interesting? Worked example, water, all in one hour: 1 glass, 5, 10, 20, 50.
   Never give the exact amount that kills or a target to try. Every step's claim needs sources. Work out the amounts that fit the topic (hours for screen time, miles for walking).
   Showing it: keep one display that fills up through the episode (a stepped stand, a shelf, a stack) so viewers see the pile grow; Benny behind or above it, belly and face clear. Straws keep his face visible when he drinks. Cut away to other places between steps so it isn't one room.
4. `lines.json` → `python3 $E/voice.py .` Every line must print OK (speech recognition heard it right). If CHECK, read what was heard: a number or spelling difference is fine, a wrong word means reword the line. Default speed is 0.86 (slow; 0.95 came out rushed in ep03). Per-line speed: `["text",0.9]`. Narrator: voice 1 (lively woman, option A sent to the owner 24 Dec) until he picks; another voice with `TM_SID=6` (B, deep deadpan man) or `TM_SID=0` (C, softer woman). If FEEDBACK.md names one, make it the default in voice.py. Never use voice 5 again.
5. `shots.py`: a line `SH={'s1':(0,2.9),...}` and one builder per shot returning `f(t,k)` (t = episode seconds). See `episodes/ep01-banana/shots.py` for full examples (kitchen, belly, 400-banana physics burial, heart character, bedroom, exploding house). It uses the names already imported by render.py.
6. **Test stills first**: `$PY $E/render.py . s3 6.1 7.4`, then `python3 $E/sheet.py s.jpg st/*.jpg` and LOOK. Check 2-3 stills of every shot before the full render: nothing covering Benny's face, title/captions clear, scene lit, hands right.
7. Full render: `nohup $PY $E/render.py . > r.log 2>&1 &` then poll with `sleep 580` in the foreground. 12-25 s a frame, 12 fps, so 1.3-2.5 h for 32 s of video and up to 4 h for 55 s; start early. It resumes if re-run and skips finished frames. If the first frames take over 25 s, set `TM_SCALE=0.85`. Never end the turn while it renders.
8. `mix.py` (copy the pattern below), `episode.json` (format in comp.py), `python3 $E/comp.py . 0 1 2.5 …` for stills, then `python3 $E/comp.py .`
9. `python3 $E/voice.py . hear`: every word must survive the mix.
10. Quality gate below, then upload, then log.

### Cheat sheet
- World: Benny ~4 units tall at the origin facing -y; camera sits at y ≈ -9…-15 looking at z ≈ 3. Vertical frame. Title covers the top ~8-30 %, captions sit at ~67-78 %: keep faces between them.
- `b=Benny(); b.pose(hip,lean,turn,sq(uash),head=(rx,ry,rz),look=(x,y),lid=(l,r) 1=shut,brow=(-1 worried..1 angry),browh,mouth=grin|o|scream|grit|wavy|small|full|smile,cheek 1-1.8,belly 1-2.4,lh,rh=hand xyz,lf,rf=foot xyz,hair 0-1.15 (stands on end),eye,pup,k=frame)`; whole body moves with `b.root`.
- Timing: `kf(t,(t0,v0),(t1,v1)…)` eased values or tuples, `pick(t,(t0,'a'),…)` switches, `back(x)` pop-in, `ease(x)`. Work in shot time: `t-=SH['s3'][0]`.
- Sets: `kitchen()`, `bedroom()`, `h,roof=house()` (night street). Build at least one NEW set each episode and add good ones to sets.py.
- Clay parts: `ball, rbox, Tube(...).update(points), num('400','#3b3fd1',1.5)` (3D clay numbers), `clay(name,hex)`, `gloss(name,hex,rough,emission)`, `area(loc,look,size,power,colour)`, `world(colour,strength)`, `camera(lens,fstop)`, `camset(cam,loc,look,focus)`. Items: `IT={m.name:m for m in make_items()}`; `inst(IT['mug'],loc,rot,scale)`: donut pizza burger ice note pad clock mug duck gift bunny lolly ball phone banana carrot coin.
- More sets (ep02): `park()`, `track()` (stadium crowd, bunting), `inside()` (body cavern), `signs,doors=loos()` (three portable toilets at sunset).
- `from critters import *` (ep02): `Face` (eyes, brows, mouths to stick on anything), `Kidney` (arms, hard hat, sunglasses, bucket), `Blob` (giant water-balloon body), `Sea`, `Jets(b.head)` (water out of his ears), `Drops`, `cup_meshes()`. Put clay numbers on a sign board (`rbox`) so they stay readable.
- `from sets2 import *` (ep03; brings in everything above): sets `lounge(night)`, `tvback()`, `desert()`, `busstop()`, `dreamland()`, `dawn()`, `seaside()`. `Clocks(n,row(n,y,z,dx),scale).update(T,t0,dt)` pops in one clay clock per hour (copy the pattern for any countable amount). `Eyeball()` (walking eyeball: lid, low, vein, look, hands), `Phone()` (hungry phone monster: open 0-1), `SquareEyes(b).update((l,r))`, `weight('27 KG')`, `shopsign(b.head)`, `popcorn()`, `kernel()`. `items()['duck']` gives any prop by name (never call make_items() twice: names get a .001).
- Framing with counter and captions: hair must stay below 32 % of the height. For Benny standing, lens 46, distance 13-14, look at z about 3.3.
- `from sets3 import *` (ep04; brings in everything above): sets `moor()` (night hills, returns ground height fn and the moon), `lane(gold)` (sheep, hedges; gold = sunset), `forest()`, `shoebox()` (inside a shoe), `mountain()`, `inleg()`, `finish()`, `stairs()`, `garden()` (washing line). `Flags(pos,s).update(T,t0,dt,k)` counts anything with little flags, every fifth yellow; **a 10x10 grid on a hillside makes 100 readable**. `walk(phase)` gives a walk cycle for `b.pose(**walk(ph))`; walk him towards the camera and move the camera back with him. Characters: `Duck()` (any size, with a face), `Toes()`, `Blister()`, `Muscle()`, `Foot(sx)` (bare sole), `Sheep()`, `bushes()` with eyes. Props: `stick`, `torch`, `signpost`, `sock`, `puff` (cloud).
- `from sets4 import *` (ep05; brings in everything above): sets `shop()` (sweet shop), `vessel()` (blood vessel, use `Flow(n).update(t)` for plain cells rushing past), `sea=gut()` then `sea.update(z,t,amp)`, `bathroom()`, `fl=study()` (1600s doctor's room, candles), `Toaster().update(down,heat)`, `B=party()` with `bob(B,t)`. `Cubes(positions,size).update(T,t0,dt)` counts anything with sugar cubes, `grid(nx,ny,dx,centre,flat=True,tilt=.4)` gives the positions: **100 on a tilted tray seen from above can really be counted**. Characters: `Cell()`, `Germ(colour,hat)`, `Doctor()` (Benny's body in other clothes, can stand in the same shot as Benny), `Ant()`. Props: `flask()`, `cake()`, `slice_()` bread, `cube_mesh()`, `Confetti(n)`. `tint(('brd','brc'),colour,q)` changes a clay colour over time.
- `from sets5 import *` (ep06; brings in everything above): sets `concert(crowd, rows, wl=True when a wall stands behind him)` with `jump(P,t)`, `earhall()`, `canal()` + `Drum().update(push,burst,t)`, `g=xray()` + `Lung(sx)`, `space()` + `Planet(R,n,sc).update(loc,rz,t,grow)`, `volcano()` + `smoke(P,t)` + `boat()` + `Sailor()`, `hill()` (quiet, festival far away). `Speakers(pos,size).update(T,t0,dt,drop)` drops clay speakers in with a thud and pumps them to the beat (a pattern for anything that should fall into place); `Woofer(R,loc,rot)`, `Rings(n)` sound rings, `beat(t)`. Characters: `HairCell()`, `Chicken()` (sunglasses, headbangs), `chickenhat(b)`, `muffs(b)`.
- `from sets7 import *` (ep07; brings in everything above): `chilli() lantern(col,size,tail) plateful()`, `Flames([(x,y,z,size)]).update(t,power)`, `Fire(b.head)`, `mouth()` + `Sensor()` + `Capsi()`, `Brain()` (arms, sunglasses, `squeeze=` arteries) in `brainroom(colour)`, `siren()`, `Heart()` on a `treadmill()`, `Guts().update(t,[bulge positions],..)`, `Tummy()`, `Pipe()` (food pipe, `rip`), `thermo()`, `contest('CHILLI CONTEST')`, `Man()` (the man in true stories: moustache, green; pose `m.b` like Benny), `Cloud()` thunder, `ward()` hospital with a day counter, `bucket()`. Never raise a negative number to a fraction in f(t): it makes a complex number and Blender crashes with a MemoryError.
- **Preview the whole episode small first:** copy shots.py and episode.json to another folder and run render.py there with `TM_SCALE=.25` (17 min for 58 s), then lay every fourth frame out on sheets. It shows timing and movement that stills cannot.
- **Check the last step looks bigger than the one before it.** Lay the amount shots side by side.
- mix.py in ep06 has its own dance tune on one beat grid (`lay(a,b,tune,bass,drums,filter)`), locked to `beat(t)` in the pictures.
- Sound rings must stay thin (r .02 to .055) and pass below or behind faces.
- Rings, `Face` 'open' mouth on a very round body: move `f.m['open']` forward or it sinks in.
- **Never change the colour of Benny's skin.** The first toast test turned his face dark brown and it read as something quite different and offensive. Browning, sunburn, turning orange: put the colour on a thing (the bread he wears), or for a real skin effect keep it clearly unnatural and check stills first.
- White things (sugar, teeth, paper) vanish on pale sets: put them in front of a strong colour.
- Test stills at `TM_SCALE=0.6` take 4-8 s each, so look at 3-4 per shot. Full size is 10-13 s a frame in normal sets and 20-27 s inside tunnels (gut, vessel).
- render.py finds engine/ before the episode folder: a new sets file must be copied to engine/ after every edit. Only ever run one full render at a time (check `ps aux | grep render.py`; `pgrep -f` matches itself and waits for ever).
- comp.py's file can come out near 90 MB: re-encode at `-b:v 7000k` (about 52 MB) before pushing.
- Editing shots.py during a render is safe for shots that have finished or not started. Delete the bad frames, and run render.py again at the end.
- `num()` text on signs is hard to read under size .5; use few, big words.
- Check stills with captions on (`comp.py . t`), especially at the loudest moment of the shot. YouTube also covers the bottom 20 %.
- One source line can have its own height: `[start,end,"Source: ...",1690]` in episode.json.
- 672 frames at full size took 3 h 45 min (15-28 s each; night sets are slowest).
- Physics: record every object's matrix after the simulation, remove the rigid body world, then place objects from the record (s11 in ep03). Moving anything live resets the simulation.
- If the session restarts mid-render, just run render.py again. Start it with `setsid nohup … < /dev/null &`.
- setup.sh: if a model download breaks ("Unexpected EOF"), delete that model's folder and run it again.
- Mouth `scream` needs `cheek` about 1.0 or below 1.1, or above 1.5; in between, the cheek pokes through the mouth.
- To redo part of a shot: delete those frames in fr/ and run render.py again; it matches because the random seed is fixed. Only edit a shot's code when no render of that shot is running.
- Two foreground sleeps sent in the same turn run at the same time, so send one per turn.
- Windsor's YouTube quota resets at 08:00 UK: before that, analytics and uploads are refused. The run starts about 05:40, so make the episode first and pull the numbers while it renders (worked at 08:12 on 27 Dec, refused at 08:05 and worked at 08:15 on 30 Dec).
- Counter: in episode.json, `"counter":[[3.3,9.0,"1 GLASS",""],[9.0,20.5,"5 GLASSES","in one hour"]]` and `"caption_y":390`; then keep faces between 30 % and 65 % of the height.
- Calm movement: wobble speeds of 2-5 (`math.sin(t*3)`), not the 9-24 used in ep01 and ep02.
- Physics: rigid bodies work (s4 in ep01).
- Sound: `from sound import *; S=Mix(END,VO,EP)`; `S.fx(t,plop(),.4)`; effects: click pop thud plop munch whoosh rewind heart flush rumble tick boing groan burp slide spray(d) fall(d) squeak gulp quack; music `S.m(0,sting([48,55,60]))`, `S.sec(a,b,'bounce'|'tip'|'panic',semitones)`; `S.write()`.

## Self-critique (the owner specifically asked for this)
**Before uploading**, pull frames from the finished file (every 0.5 s for the first 4 s, then every 1.5 s), look at them, and score 1-10 in `log/reviews.md`: hook in the first second; clear with the sound off; is Benny affected; funny; variety of scenes; pace (calm and easy to follow? is only one thing happening at a time? no dead shots either); the climb (is every amount in order, on the counter and countable on screen?); clean image (nothing hiding faces, no clipping, readable text); facts right; would I stop scrolling? Also score **interesting** (would you tell a friend?) and **detail** (does it really show what happens at way too much?), both must be ≥ 7. Hook must be ≥ 7 and facts 10, nothing else under 6. Mark as the owner would: he disliked ep04, which gave itself 9s. Otherwise fix the weakest shot and re-render just that one (max 2 rounds).
**Be a harsh critic, not a salesman.** Name the worst shot and why. Compare with the last episode: is it actually better?
**Every run improves something**: take one item off the "Fix next" list in `log/reviews.md`, do it, tick it off, add what you noticed.
**Analytics**: before choosing a topic, read Windsor `get_data` (youtube, 252156; get_fields first): views, average view %, likes, subscribers per video. YouTube lags 1-3 days. Don't draw conclusions from fewer than ~5 videos.
**Owner feedback** goes in `FEEDBACK.md`, newest first, and outranks everything else here.
