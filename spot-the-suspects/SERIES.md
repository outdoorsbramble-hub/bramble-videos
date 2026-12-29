# Series state

## Series 1: the Sly Family and the Blue Moon Diamond (7 episodes)

The Blue Moon Diamond is coming to the City Museum. Its vault map was split into 6 pieces, and the clue on the back of each piece points to the next location. The family steal every piece, and Officer Pip (keen, kind, clumsy) is always one step behind.

**Cast:**
- **Big Sid:** striped top, beanie, swag sack. An overconfident "mastermind".
- **Lola:** black bob, purple coat and shades. The real brains; glamorous; always posing.
- **Little Ziggy:** red-and-black stripes, backwards cap. Cheeky and hyper.
- **Bandit:** grey dog with a black mask. The bonus find; steals things.
- **Officer Pip:** police officer who chases them and fails until the finale.

The engine's `overhead2` holds `SID`, `LOLA` and `ZIGGY` (the in-scene outfits), and `ep12.py` holds `N_SID`, `N_LOLA` and `N_ZIG` (the close-up outfits).

| Ep | Location | Round order | Who got the piece | Bandit took | Pip's gag | Escape | Clue on the back |
|---|---|---|---|---|---|---|---|
| 1 | Airport | Sid, Lola, Ziggy | Bandit (courier's wallet) | the wallet | slips on the wet floor | plane | rollercoaster |
| 2 | Theme park | Sid, Lola, Ziggy | Bandit (claw-machine prize) | the prize | theme-park gag | — | football |
| 3 | Football stadium | Ziggy, Sid, Lola | Lola | — | swept away by a Mexican wave | team bus | sandcastle |
| 4 | Beach | Lola, Sid, Ziggy | Ziggy (dug it up in his sandcastle) | boat-hire keys | a wave soaks him (seaweed hair, crab on nose) | speedboat | shopping bag |
| 5 | Shopping centre | Sid, Ziggy, Lola | Sid (fished it out of the fountain) | a lady's handbag | runs up the DOWN escalator, ends with a SALE bag on his head | black cab | train ticket |
| 6 | Train station | Ziggy, Lola, Sid | Bandit (found it in lost property) | the last piece | ticket barrier slams shut, BONK: "I didn't buy a ticket!" | night train | all 6 pieces form the map: the Blue Moon Diamond is in the museum |
| 7 | Museum (finale) | Sid, Lola, Ziggy | Lola (lifted the Blue Moon Diamond from its case in round 3) | a dinosaur bone | none: the family slip on the cleaner's WET FLOOR sign (E1 callback), Pip catches the diamond and cuffs them | caught! police van ("THEY GOT AWAY... NOT THIS TIME!") | jail-cell bickering; diamond back in its case. Series over |

Final scoreboard after E7: SLY FAMILY 6 - 1 OFFICER PIP, "CASE CLOSED". MAP PIECES 6/6. The E7 end card says "NEW SUSPECTS NEXT TIME!". **Series 1 is finished** (S1E7 published 2026-12-23).

> **PAUSED 2026-12-29 (owner):** the series story is on hold. Episodes are now stand-alone puzzles; reuse the cast only when they serve the puzzle. E13 (29 Dec, one-target format) used Redbeard and Squawk at a harbour, with no story.

## Series 2: Captain Redbeard's Crew and the Lost Treasure (7 episodes, paused after S2E5). Was next: S2E6 The Harbour

**The goal:** the legendary chest of Captain Goldtooth is buried somewhere on the coast. Its location is stamped across **6 golden doubloons**, scattered around the city long ago. Each doubloon shows a picture of where the next one is hidden. Pirate captain Redbeard and his crew are hunting them down, one per episode. Officer Pip (back after his first win, now with a magnifying glass) chases them. In E7 the crew reach the treasure at the lighthouse, and Pip catches them.

**Cast (in-scene outfits to add to the engine's `overhead2` / `rig`, plus close-up versions in the episode script):**
- **Captain Redbeard:** big, bushy red beard, black tricorn hat (new `hat='tricorn'` in `rig._head`), long red coat (`coat=True`, red), gold buttons. Pompous; thinks he's a legend.
- **First Mate Marge:** eye patch (new `patch=True`), red-and-white spotted bandana, teal-and-white striped top, gold hoop earring. The brains; bossy and quick.
- **Little Barney:** the kid cabin boy: oversized black captain's hat that slips over his eyes, yellow neckerchief, blue-and-white stripes, wooden toy telescope. Clumsy and excited.
- **Squawk (bonus):** a green-and-red parrot (new sprite, about the size of Bandit's peek sprite). Steals shiny things and flaps off.
- **Look-alikes every episode:** people in red coats or beards (no tricorn), eye patches with plain bandanas, kids in blue stripes with normal caps, other birds (pigeons, ducks, a toucan at the zoo).

**Rotation for who gets the doubloon:** E1 Squawk, E2 Marge, E3 Barney, E4 Redbeard, E5 Squawk, E6 Marge, E7 Barney grabs the chest's key, and Squawk steals something shiny when it isn't him. Shuffle the round order each episode (never the same as the episode before).

| Ep | Location | Hiding ideas | Who gets the doubloon / Squawk steals | Pip's gag | Escape | Picture on the doubloon (leads to) |
|---|---|---|---|---|---|---|
| 1 | The Zoo **(DONE 2026-12-24, round order Barney, Marge, Redbeard)** | Barney in the penguin-show queue among striped kids; Marge feeding the giraffes from the platform; Redbeard sidling along the gorilla glass eating a banana | Squawk plucks it from the penguin pool in round 3 | a monkey drops on a vine and steals Pip's hat (and wears it on the zoo gate) | zebra-striped safari jeep at sunset | a snowflake (the ice rink) |
| 2 | The Ice Rink **(DONE 2026-12-25, round order Redbeard, Barney, Marge)** | Redbeard wobbling on skates holding the barrier; Marge doing spins; Barney pushing a penguin skate-aid | Marge (frozen in the ice by the hockey goal; she chips it out in round 3) / Squawk takes a skater's glittery hairclip | Redbeard drives the ice-resurfacing machine through Pip, who ends up a snowman ("Brrr! I am a snowman!") | the ice-resurfacing machine, out into the snowy Christmas night | a fish (the aquarium) |
| 3 | The Aquarium **(DONE 2026-12-26, round order Marge, Redbeard, Barney)** | Marge drifting through the walk-through tunnel crowd; Redbeard lurking at the shark-tank glass; Barney at the touch pool | Barney (fished it from the touch pool in round 3) / Squawk steals a shiny shell from the gift shop | Pip skids into the dolphin show's splash zone and gets soaked (fish on his hat): "Not the splash zone!" | the orange tour submarine at sunset | a pumpkin and apples (the food market) |
| 4 | The Food Market **(DONE 2026-12-27, round order Barney, Marge, Redbeard)** | Redbeard at the cheese stall "sampling" everything; Marge haggling at the fish stall; Barney hiding in a fruit crate | Redbeard (in a wheel of cheese) / Squawk grabs a shiny teapot | Pip slips through a pile of rolling melons | a delivery tricycle | an open book (the library) |
| 5 | The Library **(DONE 2026-12-28, round order Redbeard, Marge, Barney)** | Redbeard behind a giant atlas; Marge on a rolling ladder; Barney in story-time with the kids | Squawk (plucks it off the top of a bookcase in round 3) | the librarian's "SHHHHHH!" topples a row of bookcases like dominoes onto Pip | the book-return trolley down the library ramp at dusk | an anchor (the harbour) |
| 6 | The Harbour | Redbeard on a fishing boat deck; Marge mending nets; Barney up a mast in the crow's nest | Marge (in a lobster pot) / Squawk steals a captain's brass bell | Pip steps onto a rowing boat that drifts off | their pirate ship (dialogue on deck) | all 6 doubloons make a picture of the lighthouse at Skull Rock |
| 7 | The Lighthouse (finale) | Redbeard digging with the treasure hunters on the beach; Marge among sightseers on the lighthouse gallery; Barney in the rock pools with buckets | Barney unlocks the chest during round 3 (it glows) | none: the crew trip over their own treasure chest lid/rope, Pip catches them | caught: Pip's police boat tows their ship in ("THEY GOT AWAY... NOT THIS TIME!") | jail-cell scene; scoreboard to "PIRATES 6 - 1 PIP" with "CASE CLOSED"; end card "NEW SUSPECTS NEXT TIME!" |

**Done so far:**
- S2E1 The Zoo (published 2026-12-24 18:00 UK, YouTube hciKQ61hql0). In the jeep Squawk said "Shiny! Shiny!", Redbeard spotted the picture, Barney read it: "A snowflake... the next one is at the ice rink!"
- S2E2 The Ice Rink (scheduled 2026-12-25 18:00 UK). Redbeard on the top barrier with the learners, Barney pushing a penguin skate-helper, Marge spinning with the figure skaters then chipping the doubloon out of the ice by the right-hand goal in round 3; Squawk on top of the Christmas tree swipes a skater's hairclip. On the ice machine: Marge "Chipped it right out of the ice! Easy!", Squawk "Sparkly! Sparkly!" (wearing the hairclip), Redbeard "Arr! There be a picture on the back!", the coin flips to a fish, Barney: "A fish... the next one is at the aquarium!"

- S2E3 The Aquarium (scheduled 2026-12-26 18:00 UK). Marge drifts through the ocean tunnel with spotted-bandana decoys, Redbeard lurks at the shark-tank glass among red-coat and red-beard decoys (turning round to check for police), Barney leans over the touch pool next to striped-kid and captain's-hat decoys and fishes the doubloon out from among the starfish in round 3; Squawk swoops from the anchor statue to grab a shiny shell from the gift shop. In the sub: Barney "Got it from the touch pool! Easy peasy!", Squawk "Shiny! Shiny!" (with the shell), Redbeard "Arr! There be a picture on the back!", the coin flips to a pumpkin and two apples, Marge: "Pumpkins and apples... the next one is at the food market!"

Scoreboard after E3: **PIRATES 3 - 0 PIP**, **DOUBLOONS 3 / 6**. Pip still wears his "S1 CHAMP" rosette.

- S2E4 The Food Market (scheduled 2026-12-27 18:00 UK, YouTube 4lEkrmOe7ds). Barney hides in an apple crate in the delivery yard (popping up with his telescope every 6 s, next to a captain's-hat decoy kid in another crate and blue-striped kids on the crates), Marge haggles up and down the fish stall among spotted-bandana and teal-stripe decoys, Redbeard samples his way along the cheese stall among red-coat / red-beard decoys (the cheesemonger has a red beard too) and in round 3 bites the doubloon out of the big wheel that glinted from frame 0; Squawk swoops from the MARKET lamp post to steal a shiny silver teapot from the antiques stall ("Hey! That parrot took my teapot!"). Gag: Barney bumps the melon pyramid as he runs past, the melons roll at Pip, he log-rolls on them and lands with a melon on his head ("Who left these melons here?!"). Escape on the FRESH VEG delivery trike at dusk. On the trike: Redbeard "Arr! It was in the cheese all along! Delicious!", Squawk "Shiny! Shiny!" (with the teapot), Marge "Look! There is a picture on the back!", the coin flips to an open book, Barney: "A book... the next one is at the library!"

Scoreboard after E4: **PIRATES 4 - 0 PIP**, **DOUBLOONS 4 / 6**.

- S2E5 The Library (scheduled 2026-12-28 18:00 UK, YouTube Pg6cSkb48-0). Redbeard sits at a reading-room table behind a giant ATLAS (tricorn always peeking over it; he lowers it every 7 s for a shifty look), next to a decoy man with his own atlas and red-coat / red-beard readers. Marge rolls and climbs the library ladder along the back wall (a teal-striped librarian on the other ladder is the decoy). Barney sits at story time on the rainbow rug among ~35 kids (captain's-hat, blue-striped and neckerchief decoys), 69 to 71 % visible. The doubloon glints on top of the right-hand bookcase from frame 0; in round 3 Squawk swoops from the left bookcase and plucks it off ("Hey! No parrots in the library!"). Gag: the librarian's "SHHHHHH!" topples the first bookcase, which dominoes down the row onto Pip ("THUD!", "Oops... sorry!", an open book on his head). Escape: the BOOK RETURNS trolley rolls down the library ramp at dusk. On the trolley: Redbeard "Arr! Squawk plucked it off the top shelf! Good bird!", Squawk "Shiny! Shiny!" (with the doubloon), Marge "Look! There is a picture on the back!", the coin flips to an anchor, Barney: "An anchor... the next one is at the harbour!"

Scoreboard after E5: **PIRATES 5 - 0 PIP**, **DOUBLOONS 5 / 6**.

**Next (S2E6 The Harbour):** Marge gets the doubloon (it's in a lobster pot; she hauls it up in round 3) and Squawk steals a captain's shiny brass bell. Round order must differ from E5's Redbeard / Marge / Barney, with Marge in round 3: Barney, Redbeard, Marge. Round 1 intro: "The anchor led them to the harbour!" Ideas: Barney up a mast in a crow's nest (peeking with his telescope; keep him at least 60 px inside the frame and below y 400), Redbeard on a fishing-boat deck among red-coat / bearded fishermen, Marge mending nets on the quay next to the lobster pots (spotted-bandana and teal-stripe decoys). Pip's gag: he steps onto a rowing boat that drifts off from the jetty (show the rope slipping first). Escape: their own pirate ship (dialogue on deck). The doubloon flips to show the 6 doubloons making a picture of the lighthouse at Skull Rock. Scoreboard PIRATES 6 - 0 PIP, DOUBLOONS 6 / 6, end card NEXT: THE LIGHTHOUSE (FINALE!). Start from `harbour.py` = copy of `library.py`, `ep19.py` = copy of `ep18.py`, `cine19.py` = copy of `cine18.py`, `audio19.py` = copy of `audio18.py`. Needs `doubloon(pic='lighthouse')`, a brass bell prop and `parrot(has='bell')`. Keep ZOOM 1.1; check each suspect with `ob.py <name> <times>` (target 60 to 80 % visible in rounds 1 and 2, 55 to 75 % in round 3).

**Story logic:** E1 opens with Redbeard unrolling an old note: "Goldtooth's six doubloons... the first is at the zoo!" (the narrator says it in round 1's intro, kept under about 6 s). Nobody knows a location until a doubloon shows it on screen. Pip appears in every scene (on duty with a coffee or a magnifier), then gives chase in the outro.

**Engine work for S2E1 (done):** `pirate.py` (tricorn, captain's hat with `slip`, bandana, eye patch, bushy beard, hoop, neckerchief, coat buttons, belt, telescope/banana/lettuce/balloons props, parrot, doubloon, zoo animals, monkey) and `crew2.py` (REDBEARD, MARGE, BARNEY, PIP). Originally planned: add `hat='tricorn'`, `patch=True` (eye patch), `bandana` and the parrot sprite; rename the scoreboard text to "DOUBLOONS n / 6" and "PIRATES n - 0 PIP" (Pip carries his S1 win as a sticker: "S1 CHAMP"); update `N_*` close-up outfits and the thumbnail line "CAN YOU FIND THE PIRATES?".
