# STORY STYLE: the look and storytelling the owner wants (29 Dec 2026)
He sent a 61 s viral TikTok (a true ice-survival story) and said: "these are the videos that are the trend and are getting all the views at the moment. Analyse this and apply the video style to our videos." This is the default style from now on, inside each channel's own world. Working build: `built-like-that/episodes/sample-story/scene.js` (21.6 s, never post it) on the kit `built-like-that/engine/cine/` (cine.js, page.html, render.js). **His verdict on the sample, 29 Dec 22:52: "much better".** So the sample is the standard to match or beat for look, words, pace and storytelling. He was asked whether to keep the narrator and has not answered that, so the narrator stays. His newest words win.

## What the reference does (measured)
1. **One person, one danger, told as a story.** No "why is X shaped like Y". The first frame is the worst moment, already happening: she is stuck, and her friends can't pull her out. The whole situation reads with the sound off.
2. **Hook 0-3 s:** one shot, a cutaway that shows both sides of the danger at once, 13 plain words already on screen. Key words turn gold, then red.
3. **3-8 s: how she got there**, quiet music, who and where, a split screen with an arrow on the danger she can't see. The viewer knows before she does.
4. **The drop lands at ~8 s on the moment it goes wrong**, then a hard driving section (about 100 BPM) to ~46 s. Music and effects carry it. No narrator was detectable.
5. **39 cuts in 61 s, nearly all on the beat** (about 1.2 s or 2.4 s a shot). Every shot is a new angle: top-down, underwater, first person, close on the face, wide.
6. **Every sentence is 3-8 words and moves the story:** problem, hope, worse, hope, worst. "She could breathe!" then "Then her heart stopped."
7. **A live tracker** along the bottom fifth: a heartbeat going green, gold, red, flat, then green again. It is the reason to keep watching.
8. **Near-black and almost no music at ~47 s**, then the turn, then soft music for the ending.
9. **The payoff is human**, and the last frame cuts straight back to frame 0 so it loops.
10. **The look:** smooth toy-like people with real faces and bright, single-colour clothes; warm light against deep blue or purple; a glowing coloured edge on everything; soft bloom; dark corners; few props, all meaningful.
11. **Words at the TOP**, big condensed capitals, building up line by line and staying until the thought is finished. White, with the key line bigger in gold (hope, numbers) or red (danger). No caption box, no word-by-word pops at the bottom.

## Our version, every episode
- Script it as: worst moment -> who and how -> DROP as it goes wrong -> hope / worse, at least 3 turns -> black and quiet -> the turn -> payoff. Teach the fact THROUGH what saves or dooms them, never as a lecture in the middle. If a line could sit in a textbook, turn it into something that happens to the person.
- Keep our narrator (owner, 27 Dec: "still keep the narration"), but only the words on screen, short, with music filling the gaps. No labels, source chips, patents, diagrams or fact cards on screen; sources go in the description.
- One hero with a face and one bright outfit, large in frame. At least 6 close-ups showing what they feel. A new angle every cut; cuts on the beat, 1.2-2.4 s.
- One tracker that fits the story (floor counter, air left, temperature, daylight, heartbeat), green -> gold -> red.
- Hook text complete on frame 0. Words never cover the face: aim the camera above the head so there is room.
- Truth rules: only true or clearly invented stories. If it really happened, every line is sourced and nothing is added for drama. Where sources disagree, use the wording all of them support. Never name or show the photo of a private person ("a lift operator"). No visible injuries or bodies, no plane hitting a building, nothing advertisers avoid. If the hero is invented, never call it a true story.
- Take the storytelling, never the reference's story, characters, shots or footage.
- The style stays; stories, places, colours, trackers, angles, structure of the turns and music must keep changing (INNOVATION.md).

## The kit (three.js, 30 fps; the sample's 648 frames rendered in a few minutes on 2 cores)
`node engine/cine/render.js episodes/<slug> stills 0.02 3 7.3` or `video 0 30 v1.mp4` (run two halves at once, then concat; NODE_PATH=$(npm root -g)). `scene.js` exports DUR and a default function returning `frame(T)`.
`K.shot(scene,cam,y,h,bloom,shake,t)` (call twice for a split screen), `K.words([[text,'w|g|r',time,size]],t,y)`, `K.grade(t)`, `K.flash`, `K.tag`, `lights(scene,{...})`, `mat(colour,{rim,k})`, `Hero(parent,{skin,hair,top,leg,hat,puffer,long})` with `face(fear,shut,lookX,lookY)`, `arm`, `leg`, `float`. Music and voice: `engine/beat/`.
Known weak spots to improve: hair strands look like tubes when they fly up, hands are simple, only one body shape, and there are no trousers creases or cloth. Improve one per episode and push it to the kit.

## Per channel
- **Built Like That:** use the kit now. Each episode is a person caught when a thing fails, and the thing's clever design is what saves them (or what was missing). Locked parts stay: pre-drop hook, drop on the cut, question at the end held 2 s+, 62 s minimum. The question may sit over the loop back to the opening shot. The title can stay a question.
- **Bramble Outdoors:** the closest match. Bramble (and Biscuit) in real danger, told exactly this way, always presented as an animated story. Move Bramble and Biscuit into this look (smooth, edge light, glow, faces that show fear) by copying the kit into the root `engine/cine/`; keep their colours, beard, glasses and hat so they are recognisable. If the move can't be finished well in one run, ship the storytelling, words, tracker and lighting on the current engine and log what is left.
- **Too Much:** he likes ep07, so Benny, clay, this narrator, the pace and the five rising amounts stay. Add: Benny already in the worst state on frame 0, words at the top building line by line, one body tracker that gets worse with every amount, stronger edge light and glow, cuts on the beat, a near-black quiet moment before the last step, and a loop back to frame 0.
- **Spot the Suspects:** it stays a puzzle, so take only what helps: a 2-3 s cinematic crime as the hook (who took what, right now), the words, the glow on reveals, the drop as the search starts, the timer as tracker. Crowd scenes stay bright and clear.
