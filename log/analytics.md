# Analytics & decisions log
Newest entries at the bottom. Each run: results table, takeaways, the 1–2 changes being tested next.

## 2026-12-14 — launch
- Channel launched with ep01 (snow cave), 66 s, public. No data yet.
- Owner feedback on ep01: loved the facts and the "facts → something goes wrong → how to fix it" drama;
  wants Biscuit (the dog) named and involved more; the moose was unnecessary — retired.
- Plan for ep02: same formula without any moose; Biscuit gets a real role and is named twice+;
  keep length ~60 s. Experiment: Biscuit is the one who spots the mistake.

## 2026-12-15 — ep02 run (10:23 UK)
| video | views | engaged | avg view % | notes |
|---|---|---|---|---|
| ep01 snow cave (26pJnFRGImY) | — | — | — | Windsor returned 0 rows for 12-14→12-15 (per-video, country, comments) |
- No data yet: ep01 went public ~22:50 UK yesterday and YouTube Analytics lags 1–3 days, so nothing can be concluded.
  No comments either. Country split unknown, so the week-1 slot test stays on the US/UK evening hypothesis.
- Changes tested in ep02 (max two):
  1. **Hook**: 2-line question title over a moving cold open (cracks spreading in the first second) and the story
     told as a flash-forward ("…and he was right" → REWIND). ep01 opened on a static 3-line title + 2 chips.
  2. **Biscuit spots the mistake** (planned in the launch entry): the dog is the hero of the drama beat.
  Kept the same format family (facts → goes wrong → fix), ~60 s length, same voices, so the comparison is clean.
- What to look for on 12-17/18 when data lands: ep02 first-48h engaged views and avg view % vs ep01, and whether
  the retention curve still drops at 0–3 s (hook) — that tells us if the flash-forward hook helped.

## 2026-12-16 — ep03 run (10:23 UK)
| video | views | engaged | avg view % | notes |
|---|---|---|---|---|
| ep01 snow cave (26pJnFRGImY) | — | — | — | Windsor returned 0 rows for 12-14→12-16 (per-video, country, comments, last-7-days comments) |
| ep02 thin ice (I5p16W3qyp4) | — | — | — | published 19:30 UK yesterday; nothing reported yet |
- Still no rows at all, even for ep01 (live ~36 h). YouTube Analytics lags 1–3 days and a brand-new channel's first
  views are often a handful, so nothing can be concluded. No comments. Country split still unknown → week-1 slot
  test continues on the US/UK evening hypothesis (today = slot B, 00:30 UK Thu = 7:30 pm ET Wed).
- If Windsor still returns zero rows on 12-17 for a video that is 3 days old, check the account mapping
  (`get_connectors`) before concluding the channel simply has no views.
- Changes tested in ep03 (max two):
  1. **Format: myth vs fact** (first time). Clear verdict stamps (MYTH! / FACT / THE FIX) instead of the
     "facts → goes wrong → fix" drama. Compare avg view % and 0–3 s hold vs ep01/ep02 once data lands.
  2. **Shorter: 54 s** (ep01 66 s, ep02 60 s), to see whether completion rate rises.
  Kept: question title over motion in the first second (Bramble scooping snow), Biscuit named on screen at 0.6 s,
  same voices. New location (forest camp with tent) so the episode is clearly different, not a variable we test.

## 2026-12-17 — ep04 run (10:23 UK)
First real data (Windsor, 12-14 → 12-17; YouTube lags 1–3 days, so ep02/ep03 have no rows yet).
| video | views | engaged | avg view % | avg dur | likes | subs | notes |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (26pJnFRGImY, 66 s) | 96 | 47 | 44.5 % | 35.7 s | 3 | 0 | all 96 views dated 12-14 (publish day, 22:50 UK = 5:50 pm ET) |
| ep02 thin ice (I5p16W3qyp4) | — | — | — | — | — | — | no rows yet |
| ep03 eating snow (xegWrPVkOZc) | — | — | — | — | — | — | no rows yet |
- **Audience**: United States = 59 of the 96 views (61 %); every other country is below YouTube's reporting
  threshold. So US time zones matter most → this confirms the US-evening hypothesis in the schedule.
- **ep01 retention curve** (ratio × 66 s mapped onto ep01's scenes):
  - 0–4.6 s: ≥ 1.0 (rewatches) — the hook works.
  - **4.6–9.2 s: 1.02 → 0.57. Biggest drop: ~45 % of viewers leave right after the hook ends (5.4 s)**, as the
    video switches into the first fact lecture ("fresh snow is up to 95 % air…", trek scene).
  - 22–27 s (dig → science explainer): 0.51 → 0.40, a second smaller leak during back-to-back facts.
  - 39 s → 62 s: flat at 0.34 → 0.32. Once "But Bramble forgot one rule…" sets up the drama, nobody leaves.
  - Lesson: viewers stay for open questions/tension and leave during plain fact delivery. Every fact needs a
    question in front of it, and the first one must arrive before ~5 s.
- No comments yet. Engaged views ≈ 49 % of views.
- Can't conclude yet: hook style comparisons (ep02 flash-forward, ep03 myth stamp) or slot timing — no rows.
- **Changes tested in ep04 (max two):**
  1. **Format: "Would you survive?" quick-fire quiz** (first time): 3 A/B choices, each with a 1-second "PICK ONE"
     countdown, then the reveal + the why. Every fact sits behind a question (direct answer to the 5–9 s leak).
  2. **Open loop from second 1**: "3 choices" promised in the hook + 3 progress pips on screen the whole time,
     first question on screen at 8.4 s (b-line at 5.7 s keeps the drama going between hook and question).
  Length came out at 59 s (format-driven, not a variable I'm testing). New setting: dusk-to-night forest.

## 2026-12-20 — ep05 run (10:23 UK)
No runs are recorded for 12-18 and 12-19 (no commits, no Windsor uploads), so the Fri and Sat slots were missed.
Windsor data 12-14 → 12-17 (YouTube still lags ~3 days; nothing after 12-17 yet):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | day-1 views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s, facts→wrong→fix) | Mon 22:50 | 169 | 73 | 40.8 % | 31.2 s | 4 | 96 |
| ep02 thin ice (60 s, facts→wrong→fix) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | 416 |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1013 | 499 | **54.2 %** | 32.7 s | 8 | 847 |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 25* | 9 | 90 %* | — | 0 | *only ~9 h of data |
- **Best so far: ep03, the myth-vs-fact format**: most views, highest average view % and like rate. Its retention curve
  (54 s) stays ≥ 1.0 for the first ~5.5 s (hook holds, rewatches), then slides smoothly 0.98 → 0.40 by 38 s (70 %) and
  stays flat to the end; no single cliff like ep01's 5–9 s drop. The leak is gradual through the explainer middle.
- Views per episode rose every day (96 → 416 → 847 on day 1), so channel growth and format/topic are mixed up with
  publish time; ep03's late-morning publish doing best does not prove mornings are better. ep04 (first 23:00 UK publish)
  has too little data. Can't conclude anything on timing yet.
- **Audience (all videos): US 756 views (66 %), Germany 229 (20 %), UK 112 (10 %)**, Poland/Romania 21 each. Europe is
  now ~a third of views, which matters for slot choice (23:00 UK = midnight in Germany).
- No comments yet.
- **Changes tested in ep05 (max two):**
  1. **Repeat the winning format (myth vs fact) on a new topic** (moss-on-the-north-side navigation myth), to see if
     ep03's 54 % holds or was topic luck.
  2. **Shorter: 40 s** (ep03 54 s). ep03's curve loses viewers steadily through the middle, so a tighter middle
     (one fact per beat, a visual for each) should lift average view % and completion.
  Kept: question title + verdict stamp, Biscuit named on screen in the first second, Biscuit given a job (sniffs every
  side of the tree). New setting: overcast daytime pine forest → golden light at the fix (no dusk, no snowfall).

## 2026-12-21 — ep06 run (10:23 UK)
Windsor data 12-14 → 12-18 (YouTube lag ~3 days; nothing for ep05 yet, published 12-20):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-2-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s, facts→wrong→fix) | Mon 22:50 | 169 | 73 | 40.8 % | 31.2 s | 4 | 139 |
| ep02 thin ice (60 s, facts→wrong→fix) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | 440 |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | **1,206** | 595 | **55.0 %** | 33.1 s | 10 | 1,013 |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 45 | 17 | 82.9 % | 52.9 s | 0 | 45 |
- **ep04's reach collapsed**: 45 views in its first two days vs 440–1,013 for ep02/ep03. The few who got it watched almost
  all of it (curve flat at 0.82 from 30 % to 80 %; 17 engaged views, so a tiny sample), so the problem is that YouTube
  showed it to very few people, not that people left. relative_retention_performance sits around 0.4–0.5 (middling vs
  similar Shorts). Candidates: (a) the forest/navigation topic and quiz title pulled a weaker swipe-through in the first test
  batch, (b) the first 23:00 UK publish, (c) day-to-day noise on a 4-day-old channel. Can't separate them with one data point.
- ep03 (snow/water myth) is still earning ~170–190 views a day two days later: snowy winter-camp survival is what works so far.
- Comments: one comment on ep05 (a viewer saying "first"); no topic requests or confusion. Not replied to (playbook).
- Audience split unchanged from 12-20 (US 66 %, Germany 20 %, UK 10 %); slot plan stands.
- **Changes tested in ep06 (max two):**
  1. **Back to the snowy winter-camp family** (where ep02/ep03 did best) with fire on snow, a new topic. If ep06's reach
     recovers to ep02/ep03 levels while ep05 (forest/moss) stays low, topic family matters more than format.
  2. **Cold open on the failure itself**: the fire is already sinking in frame 1 under the title "HIS FIRE IS SINKING?!"
     with the question "What did he do wrong?" (ep03's hook was a question as well, but the action was calm). The first
     answer arrives at 4.5 s, inside the ~5 s window where ep01 lost 45 % of viewers.
  Format: facts → goes wrong → fix, two mistakes (fire on snow, then a snowy branch that Biscuit spots). Length 36.8 s.
  Slot: Mon 21:00 UK (slot A of the 12-21 plan).

## 2026-12-22 — ep07 run (10:23 UK)
Windsor data 12-14 → 12-19 (YouTube lag ~3 days; still nothing for ep05 (12-20) or ep06 (12-21)):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | daily views 12-17 / 18 / 19 |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 169 | 73 | 40.8 % | 31.2 s | 4 | — |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | 7 / 0 / 0 |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | **1,224** | 603 | **54.6 %** | 32.8 s | 11 | 166 / 193 / 18 |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 59 | 21 | 73.8 % | 48.6 s | 0 | 25 / 20 / 14 |
- ep03's long tail stopped on 12-19 (193 → 18 views): the algorithm's test push for it is over. ep04 never got a push
  (25/20/14 a day). Nothing new on retention (ep04's curve was pulled 12-21: flat ~0.8, tiny sample), so no retention pull
  this run to save credits; the next useful pull is ep05/ep06 once their rows land (~12-23/24).
- Comments: still only the one "first" comment on ep05. No requests.
- Can't conclude anything new about slots: the A (21:00) vs B (23:00) test needs ep06 (A, Mon) vs ep07 (B, Tue) 48-hour rows.
- **Changes tested in ep07 (max two), following the owner's 12-21 direction:**
  1. **Story-first structure with an open loop on screen the whole time**: a moon → sun "night bar" with a clock that only
     reaches the sun in the last scene ("Can he last till dawn?" set in the first second, paid off with MADE IT! at 37.5 s),
     plus a slapstick beat (Biscuit steals the foam pad). If average view % beats ep03's 54.6 % at 43.6 s, story > pure lesson.
  2. **New location + more dynamic camera**: a moonlit mountain ridge above a sea of cloud (first night-sky episode, stars,
     rock outcrops), 14 camera set-ups in 43.6 s (wides, overheads, low side shots, an arc), dawn wide at the end.
  Topic stays in the snowy winter-camp family (sleeping warm on snow: ground conduction, squashed bag fill, pad R-values).
  Slot: Tue 23:00 UK (slot B of the 12-21 plan).

## 2026-12-23 — ep08 run (10:23 UK)
Windsor data 12-14 → 12-20 (lag ~3 days; ep05's first day is in, nothing yet for ep06 12-21 or ep07 12-22):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 170 | 74 | 40.3 % | 30.8 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,225 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 59 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| **ep05 moss myth (40 s, myth vs fact)** | Sun 20:00 | **870** | 368 | **83.0 %** | 42.6 s | 8 | **870** |
- **ep05 is the channel's best start: 870 views on day 1 and 83 % average view percentage** (viewers watched 42.6 s of a 40.3 s Short,
  so many looped it). Its curve starts at 1.39 (rewatches), falls to ~1.0 by 25 % (≈10 s, the end of the MYTH! stamp + first fact),
  then declines gently to 0.52 at 92 %, and drops to 0.40 in the last 7 % (≈37.5–40 s = the "comment below" end card).
  relative_retention_performance ≈ 0.50–0.52 (about average for Shorts of that length).
- What this says: (1) **myth vs fact is 2 for 2** (ep03 54.6 %, ep05 83 %) and the format with the most views; (2) the forest/navigation
  topic did fine, so ep04's collapse was more likely the quiz format/title or day-to-day noise than the forest topic; (3) shorter (40 s)
  lifted average view % a lot. The end card is where the last viewers leave, as before.
- Comments: one new on ep05 (a viewer saying "first" plus a reference to another channel). No requests, no confusion. Not replied to.
- Slot test: still waiting for ep06 (slot A, Mon 21:00) and ep07 (slot B, Tue 23:00) rows; ep05's Sunday 20:00 publish worked well,
  which supports keeping weekend 20:00.
- **Changes tested in ep08 (max two):**
  1. **Myth vs fact (the winning format) inside the owner's story-with-stakes structure**: stakes in the first second (PHONE DEAD. CAMP IS NORTH,
     phone dies on screen), the myth is Bramble's plan, Biscuit refuses the wrong way (gag: the leash yanks Bramble back), payoff BACK AT CAMP.
  2. **A second navigation myth right after ep05**, to see if navigation topics keep beating the snow-camp family (night sky, North Star).
  Kept from ep05: ~40 s target (43.2 s), Biscuit named on screen in the first second. End card shortened to the last 3 s with the payoff
  (camp, Biscuit by the fire) still on screen under it, to soften the last-7 % drop. New location: frozen marsh with birches under a real
  December evening sky (Sirius SE, Big Dipper NNE, Polaris). Slot: Wed 21:00 UK (slot A).

## 2026-12-24 — ep09 run (10:23 UK)
Windsor account changed to **251835** (owner's new login, 12-23); `account_name` check returned "Bramble Outdoors". Data 12-14 → 12-21
(lag ~3 days; ep06's first day is in, nothing yet for ep07 12-22 or ep08 12-23):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 171 | 75 | 39.9 % | 30.4 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 60 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| ep05 moss myth (40 s, myth vs fact) | Sun 20:00 | 881 | 374 | 82.6 % | 42.2 s | 8 | 870 |
| **ep06 fire on snow (37 s, goes wrong → fix)** | Mon 21:00 (slot A) | **1,035** | 510 | 68.6 % | 29.2 s | 6 | **1,035** |
- **ep06 has the best first day yet (1,035 views, 510 engaged)**, all on publish day (12-21), like ep05. Snowy winter-camp topic + cold open on
  the failure worked. Second day not in yet.
- ep06 retention (36.8 s): starts 1.25 (rewatches), 1.18 at 10 % (3.7 s), **0.91 at 20 % (7.4 s)** while the melt is explained, 0.76 at 30 %
  (11 s, the cut to "try two"), then a slow slide to 0.49 at 90 % and **0.30 at 100 %**: the 8 s end card (28.8–36.8 s) again loses the last viewers.
  relative_retention_performance rises from 0.42 early to 0.72 at the end: the back half holds better than similar Shorts, the first 10 s is where we lose people.
- Slot test so far: slot A (Mon 21:00) 1,035 first-day views vs the only earlier slot-B weekday (ep04 Thu 23:00) 25. ep04 was also the weak quiz format,
  so this is not a fair comparison; ep07 (Tue 23:00, slot B) lands in the next pull and is the real test.
- Comments: a viewer on ep07 shared a cold night in a cheap bag and added "be sure you have plenty of layers ... easier to shed a layer than want
  to put on something you don't have". First topic request-ish comment → today's episode is about layering. (ep05: one "first" comment.) Not replied to.
- **Changes tested in ep09 (max two):**
  1. **Topic from a viewer comment** (layers / cotton), kept in the snowy family that gave ep03/ep06 their reach. If it beats ep08 (navigation), that supports
     "snow-camp skills > navigation" and "answer comments".
  2. **No separate end card**: the comment question rides on the payoff shot at the summit (action keeps going, no fade to black, audio fade cut to
     0.25 s), and the last shot mirrors the first (same summit framing) so the loop is seamless. Aimed at the 0.49 → 0.30 drop in the last 10 %.
  Kept: myth vs fact inside a story with stakes (2 of 2 myth episodes did well), cold open on the problem (soaked + shivering in frame 1), ~44 s.
  Slot: Thu 23:00 UK (slot B of the 12-21 plan; Christmas Eve, 6 pm ET).

## 2026-12-25 — ep10 run (10:23 UK)
`account_name` for Windsor 251835 = "Bramble Outdoors" (checked before upload). Data 12-14 → 12-22 (lag ~3 days; ep07's first day is in, ep08/ep09 not yet):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 171 | 75 | 39.9 % | 30.4 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 60 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| ep05 moss myth (40 s, myth vs fact) | Sun 20:00 | 889 | 381 | 82.0 % | 41.7 s | 8 | 870 |
| **ep06 fire on snow (37 s, goes wrong → fix)** | Mon 21:00 (A) | **1,217** | **617** | **91.7 %** | 37.2 s | 7 | 1,035 |
| ep07 cold ground (44 s, story + night clock) | Tue 23:00 (B) | 242 | 113 | 59.4 % | 28.7 s | 2 | 242 |
- **ep06 is now the channel's best video** (1,217 views, 617 engaged, 91.7 % average view percentage; +182 views on day 2).
- **ep07 (slot B, Tue 23:00) took 242 first-day views vs ep06's 1,035 (slot A, Mon 21:00).** Both were snowy winter-camp topics, similar length.
  Second weekday B-slot data point to go low (ep04: 25). 2 of 2 now favour 21:00 over 23:00, but ep07 also had a weaker first 10 s (below), so slot
  and hook are confounded. Verdict after ep08 (A) vs ep09 (B) arrive; leaning to 21:00 UK for weekdays in the next plan.
- ep07 retention (43.6 s): 1.06 at 10 % (4.4 s), then **falls to 0.65 by 23 % (10 s)**, flat ~0.53 from 45 % to 75 %, 0.46 at 90 %, 0.31 at the end.
  relative_retention_performance 0.21–0.25 in the first 30 % (well below similar Shorts), 0.55–0.58 in the back half. Same pattern as ep06: **the first
  10 s is where we lose people**; the back half is fine. ep07 opened on a slow night-clock set-up before anything happened.
- Countries since launch: US 1,721 (60 %), Germany 644 (22 %), UK 321 (11 %), then Philippines, Poland, Romania, Indonesia, Canada, Australia (< 2 % each).
- Comments: no new ones since the 12-24 run (ep05 "first", ep07 layering tip). Not replied to.
- **Changes tested in ep10 (max two):**
  1. **New topic family: animal tracking** (fox vs dog prints), with the owner's "Biscuit goes missing" stakes. First non-survival-skill nature topic; if it
     holds up against the snow-camp episodes, tracking/nature-ID becomes a second lane.
  2. **Viewer-participation hook aimed at the 0–10 s drop**: frame 1 = "BISCUIT IS GONE!", then by 2.3 s a wide of two trails labelled A and B with
     "WHICH TRAIL IS BISCUIT'S?", answered at the end ("Did you pick the right trail? A or B"). The question is set before the 4-s mark and the first
     action (Bramble choosing a trail) starts at 6.6 s, so viewers have a reason to stay through the first 10 s.
  Kept: myth vs fact inside a story (MYTH! stamp on the fox reveal), one slapstick beat (fox pops up nose to nose, Bramble falls on his bum), ~40 s (39.6 s),
  no separate end card (question rides on the reunion hug). New location: snowy woodland clearing at sunrise with a frozen creek. Slot: Fri 22:00 UK.

## 2026-12-26 — ep11 run (10:23 UK)
`account_name` for Windsor 251835 = "Bramble Outdoors". Data 12-14 → 12-23 (lag ~3 days; ep08's publish day only partly in, nothing yet for ep09/ep10):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 171 | 75 | 39.9 % | 30.4 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 59 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| ep05 moss myth (40 s, myth vs fact) | Sun 20:00 | 885 | 381 | 82.0 % | 41.7 s | 8 | 870 |
| **ep06 fire on snow (37 s, goes wrong → fix)** | Mon 21:00 (A) | **1,213** | **616** | **91.8 %** | 37.3 s | 6 | 1,035 |
| ep07 cold ground (44 s, story + night clock) | Tue 23:00 (B) | 421 | 204 | 60.0 % | 28.5 s | 5 | 242 |
| ep08 north star (43 s, myth in story) | Wed 21:00 (A) | 6 | 2 | 65.3 % | 30.0 s | 0 | 6 (partial) |
- ep07 kept going on day 2 (+179 views, 421 total), a gentler second day than ep06's (+182 on 1,035). Its average view % held at 60 %.
- **ep08 shows 6 views on 12-23.** Its publish was 21:00 UK = 13:00 PT, so YouTube's 12-23 (Pacific) day should hold most of its first 11 hours; 6 views is
  either an incomplete row or a real flop for the night-sky topic. Can't tell yet. If the full day stays tiny, it's the first slot-A weekday to go low,
  which would point at topic (navigation/night sky) rather than slot: ep05 (navigation) did fine, but at 40 s and in daylight.
- Snow-camp topics still lead: ep03 1,223 and ep06 1,213, both "a skill you'd use in the snow", both titled as a question.
- Comments: none new since 12-24 (ep05 "first", ep07 layering tip). Not replied to.
- Slot: today's slot is Sat 20:00 UK per the 12-21 → 12-27 plan (weekend 12–6 pm ET window, 21:00 CET); ep05's Sunday 20:00 publish (870 on day 1) supports it.
- **Changes tested in ep11 (max two):**
  1. **New topic family: sun and eyes on snow (snow blindness)**, kept in the snow-skills lane that wins, shot in the channel's first bright midday look
     (sunny glacier, deep blue sky) after four dusk/night/sunrise episodes. If it does well, "snow hazards in daylight" is a lane.
  2. **A persistent on-screen UV meter** (from 5 s to the end: climbs with the myth, red at the danger, falls to SAFE with the fix) as a running stakes gauge,
     aimed at the first-10-s drop and the mid-video sag seen in ep06/ep07.
  Kept: myth vs fact inside a story (MYTH! stamp at 7.4 s), stakes set by 3.5 s (shades off, 3 km to the hut), Biscuit named on screen at 0.7 s, one slapstick
  beat (bonk into a marker wand), question on the payoff shot, no separate end card. 42.8 s.

## 2026-12-27 — ep12 run (10:23 UK)
`account_name` for Windsor 251835 = "Bramble Outdoors". Data 12-14 → 12-24 (lag ~3 days; ep09's first day is in, nothing yet for ep10/ep11):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 171 | 75 | 39.9 % | 30.4 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 59 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| ep05 moss myth (40 s, myth vs fact) | Sun 20:00 | 887 | 381 | 82.0 % | 41.7 s | 8 | 870 |
| **ep06 fire on snow (37 s, goes wrong → fix)** | Mon 21:00 | **1,218** | **619** | **91.5 %** | 37.1 s | 6 | 1,035 |
| ep07 cold ground (44 s, story + night clock) | Tue 23:00 | 536 | 268 | 60.3 % | 28.4 s | 6 | 242 |
| ep08 north star (43 s, myth in story) | Wed 21:00 | 6 | 2 | 65.3 % | 30.0 s | 0 | 6 (0 on day 2) |
| ep09 cotton hoodie (44 s, flashback story) | Thu 23:00 | 101 | 36 | 34.9 % | 18.3 s | 2 | 101 |
- **ep08 is a real flop, not a partial row**: 6 views on day 1 and 0 on day 2. YouTube barely showed it. Night-sky shots with no character in ~11 s and a
  navigation topic after a navigation episode (ep05) are the likely causes; the slot (21:00, same as ep06's 1,035) is not.
- **ep09 retention**: holds 1.08 for the first 10 % (4.4 s), then **falls to 0.36 by 22 % (~10 s)** and stays at 0.22 to the end; average view 34.9 %
  (worst since ep01). 4.4 s is exactly where the cold open cut to the flashback ("that morning..."). A flashback resets the story just as viewers decide
  whether to stay; ep06 (no flashback, failure in frame 1, forward only) kept 91.5 %. **Rule from now on: no flashbacks; the story only moves forward.**
- ep07 keeps a long tail (+179, +115 on days 2–3; 536 total), the best day-2/3 of any video: sleeping-cold content gets search/browse traffic. A viewer
  comment on ep07 shares their own cold-night experience and adds "bring plenty of layers" (not replied to).
- Topic pattern: the three 1,000+ videos are all "a hands-on snow-camp skill that goes wrong" (water from snow, fire on snow) or a myth in daylight (moss).
  The two lowest recent ones are night-sky (ep08) and a flashback clothing story (ep09).
- Slot picture (first-day views): weekday 21:00 → 1,035 and 6; weekday 23:00 → 25, 242, 101; Sun 20:00 → 870. With ep08 explained by content, 21:00 still
  looks no worse than 23:00 and reaches the 22 % German audience at 22:00 CET. → Next week's plan moves Mon–Thu to 21:00 (see log/schedule.md).
- **Changes tested in ep12 (max two):**
  1. **Back to the winning recipe, done strictly forward**: fire skill + goes wrong → fix (ep06 style), failure in frame 1 (match dying on wet sticks),
     no flashback, ~40 s (39.6 s). Aimed squarely at ep09's 4–10 s cliff.
  2. **A hard-limit stakes counter**: three matches in a bar at the top from frame 1 ("2 LEFT" → "1 LEFT!" at 5.5 s → last match at the end). Tests whether a
     countdown with a real limit holds the 4–10 s window better than ep11's UV meter (ep11 retention not in yet; compare both when they land).
  Kept: Biscuit named on screen at 0.7 s, one slapstick beat (Biscuit's giant branch swings round and knocks Bramble on his bum), question on the payoff shot,
  no end card. New location: snowy birch wood at sunset → blue hour, light snowfall.

## 2026-12-28 — ep13 run (10:23 UK)
`account_name` for Windsor 251835 = "Bramble Outdoors". Data 12-14 → 12-25 (lag ~3 days; ep10's publish day is in, nothing yet for ep11/ep12):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep01 snow cave (66 s) | Mon 22:50 | 172 | 75 | 39.9 % | 30.4 s | 4 | 96 |
| ep02 thin ice (60 s) | Tue 19:30 | 447 | 273 | 49.6 % | 34.5 s | 5 | — |
| ep03 eating snow (54 s, myth vs fact) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep04 lost at dusk (59 s, quiz) | Thu 23:00 | 59 | 21 | 73.8 % | 48.6 s | 0 | 25 |
| ep05 moss myth (40 s, myth vs fact) | Sun 20:00 | 887 | 381 | 82.0 % | 41.7 s | 8 | 870 |
| **ep06 fire on snow (37 s, goes wrong → fix)** | Mon 21:00 | **1,220** | **620** | **91.4 %** | 37.1 s | 6 | 1,035 |
| ep07 cold ground (44 s, story + night clock) | Tue 23:00 | 541 | 270 | 60.4 % | 28.4 s | 6 | 242 |
| ep08 north star (43 s, myth in story) | Wed 21:00 | 6 | 2 | 65.3 % | 30.0 s | 0 | 6 |
| ep09 cotton hoodie (44 s, flashback story) | Thu 23:00 | 101 | 36 | 34.9 % | 18.3 s | 2 | 101 (0 on day 2) |
| ep10 fox tracks (48 s, two-trails mystery) | Fri 22:00 (Christmas Day) | 73 | 29 | 56.5 % | 26.9 s | 1 | 73 |
- **ep10 retention** (29 engaged viewers, so a rough curve): holds 1.07 to 11 % (~5 s), then a steady slide with no single cliff: 0.69 at 22 %, 0.55 at 40 %,
  0.41 at 70 %, 0.38 at 81–92 %, then the last 8 % falls to 0.07 (the reunion/question shot). No flashback = no cliff, unlike ep09's 4.4 s drop; the problem
  is reach (73 views), not holding viewers. Relative retention 0.25–0.44 = below similar Shorts all the way.
- **Distribution has dropped for three publishes in a row** (ep08 6, ep09 101, ep10 73 vs ep05–ep07 at 242–1,035). Two of the three were Christmas Eve/Day
  (unusual days, noted in the plan), and none of the three was a "hands-on snow skill that goes wrong". The three 1,000-view videos all were. ep11 (glacier sun)
  and ep12 (fire with matches) are the first test of going back to that lane; their rows land in the next 1–2 runs.
- Tails: ep07 +5 on 12-25 (its long tail is ending, 541 total); ep06 +2. Nothing old is still growing much, so each new Short has to earn its own reach.
- Comments: nothing new since the ep07 cold-night comment ("bring plenty of layers"). Not replied to.
- Slot: today is Mon 21:00 UK per the 12-28 → 01-03 plan (4 pm ET + 22:00 CET; ep06's Monday 21:00 took 1,035 on day 1). No new slot data changes it.
- **Changes tested in ep13 (max two):**
  1. **New topic family: camp gear routine (frozen boots)**, kept squarely in the winning lane: a physical failure you can see and hear in frame 1
     (a boot clonking on a log like a rock, ice chips flying), a hands-on fix, ~39 s.
  2. **A forward time-jump structure**: morning fail → fix now (knock the ice off, dry socks) → "That night" do it right → "Next morning" payoff. It
     answers whether ep09's cliff was flashbacks specifically or any time jump; this one only ever moves forward.
  Kept: Biscuit named on screen at 0.7 s and in the VO (he brings the dry socks), one slapstick beat (hopping stomp → topples onto his bum → Biscuit pounces to
  lick his face), running stakes gauge (a "TOES" bar from numb to toasty, after ep11's UV meter and ep12's match counter), question on the payoff shot, no end card.
  New location: frozen lakeshore camp at sunrise (granite boulders, dome tent) → starry night with the tent glowing → bright morning.

## 2026-12-29 — ep14 run (10:23 UK)
`account_name` for Windsor 251835 = "Bramble Outdoors". Data 12-14 → 12-26 (lag ~3 days; ep11's publish day is in, nothing yet for ep12/ep13):
| video | publish (UK) | views | engaged | avg view % | avg dur | likes | first-day views |
|---|---|---|---|---|---|---|---|
| ep03 eating snow (54 s) | Wed ~11:30 | 1,223 | 603 | 54.6 % | 32.8 s | 11 | — |
| ep05 moss myth (40 s) | Sun 20:00 | 887 | 381 | 82.0 % | 41.7 s | 8 | 870 |
| **ep06 fire on snow (37 s)** | Mon 21:00 | **1,220** | **620** | **91.4 %** | 37.1 s | 6 | 1,035 |
| ep07 cold ground (44 s) | Tue 23:00 | 545 | 271 | 60.4 % | 28.6 s | 6 | 242 |
| ep08 north star (43 s) | Wed 21:00 | 6 | 2 | 65.3 % | 30.0 s | 0 | 6 |
| ep09 cotton hoodie (44 s) | Thu 23:00 | 101 | 36 | 34.9 % | 18.3 s | 2 | 101 |
| ep10 fox tracks (40 s) | Fri 22:00 (Christmas Day) | 74 | 30 | 57.7 % | 26.0 s | 1 | 73 |
| ep11 snow blind (43 s, UV meter) | Sat 20:00 | 105 | 43 | 42.7 % | 23.7 s | 2 | 105 |
(ep01 172, ep02 447, ep04 60: unchanged.)
- **ep11 retention** (43 engaged viewers): holds 1.12 to 10 % (~4.3 s), then **falls to 0.49 by 20 % (~8.6 s)** and to 0.35 by 35 %, then flat at ~0.33–0.26 to the
  end (relative retention rises from 0.33 to 0.79 later on: those who stay, stay). In ep11 the 7.1 s hook line was still running at 4.3 s ("It's winter. What harm
  can the sun do?") and the drop runs through the switch to the explanation at 7.4 s. ep10 shows the same shape (holds to ~5 s, then slides). ep06 (91 %) had a
  4.4 s hook: one short question, then straight into the visible cause.
- **Reach is the problem, not the slot**: ep09/ep10/ep11 took 101/73/105 first-day views across three different slots (Thu 23:00, Fri 22:00, Sat 20:00), against
  242–1,035 for ep05–ep07. Holidays explain part of it; the other part is that the 4–9 s window keeps losing half the audience, which tells the feed to stop pushing.
- Comments: nothing new (the ep07 cold-night comment only). Not replied to.
- **Changes tested in ep14 (max two):**
  1. **Short hook**: one 4.2 s question line ("Bramble's snow hut just caved in, and it's nearly dark. What went wrong?"), failure already on screen in frame 1
     (roof caved in, his legs sticking out of the door), cause stated at 4.7 s. No running stakes gauge this time (ep11 UV meter / ep12 matches / ep13 toes bar
     did not stop the 4–9 s slide in the data we have).
  2. **New topic family: snow-shelter building (quinzhee)**, a hands-on snow skill with a big visible failure — the lane of the three 1,000-view videos.
  Kept: Biscuit named on screen at 0.7 s and twice in the VO, one slapstick beat (Biscuit steals a depth stick, Bramble belly-flops after him), question on the
  payoff shot, ~35 s (ep06 length). New location: river valley with a frozen river and a frozen waterfall on the headwall, sunset → blue hour → night.

## 2026-12-30 — ep15 run (10:23 UK)
`account_name` for 251835 = "Bramble Outdoors". Totals since launch (rows to ~12-27): ep12 142 views / **24 engaged (17 %)** / 58 % avg view; ep11 110 / 47; ep10 76 / 31; ep09 101 / 36. ep13/ep14 not in yet.
Channel median views ≈ 157 (12 videos); ep09-ep12 sit at 76-142: weak but not three in a row under half the median (78), so no forced wildcard yet.
**Where they leave (ep12 retention, 39.6 s):** ratio 1.29 → 1.0 by 14 % (5.5 s), steepest 0.71 → 0.42 between 34 % and 44 % (13.5-17.4 s) = the Biscuit giant-stick gag (12.3-16.6) handing over to the "driest wood is dead twigs" lecture; flat at 0.375 from 50 % to the end (those who pass 20 s finish). Only 24 engaged viewers: noisy. The bigger leak is before the curve: 83 % of ep12's viewers never became engaged views → frame 0 isn't stopping the scroll (benchmark study: good Shorts keep 70-90 % "viewed").
**Change for ep15 (log/experiments.json):** first episode in the owner's story style: an impossible sentence said and written on frame 0 over a cutaway that shows the danger he can't see; facts happen to him as turns of the story; no gag-then-lecture block. Prediction: engaged/views ≥ 35 %, watch ratio ≥ 0.6 at 50 %.

## 2026-12-31 — ep16 run (10:23 UK)
`account_name` for 251835 = "Bramble Outdoors". Totals since launch (rows to ~12-29): ep12 **396 views / 59 engaged (15 %)** / 52.6 % avg view; ep13 33 / 12 / 48 %; ep11 109 / 47; ep10 76 / 31. ep14/ep15 not in yet.
Channel median views ≈ 173 (13 videos). ep13 (33) is under half the median; ep11 and ep12 are not, so not three weak in a row: no forced wildcard.
**Where they leave (ep12 retention, 39.6 s, 59 engaged viewers):** holds 1.24 → 1.17 to 10 % (4 s), then the **steepest fall 1.12 → 0.76 between 12 % and 19 % (4.8-7.5 s)**: the hook question "What's he doing wrong?" ends and the "why" set-up shot starts at 6.4 s. Then a steady slide to 0.37 at 50 %, flat from 65 % (those past 26 s finish). The bigger leak is still before the curve: 85 % of viewers never become engaged views.
**Change for ep16 (log/experiments.json):** no set-up at all: frame 0 is Bramble already in the water; a draining ARM STRENGTH meter + water clock runs the whole video and every line is a move under that clock. 29.4 s (−37 % vs ep15). Prediction: engaged/views ≥ 30 %, watch ratio ≥ 0.65 at 50 %, avg view ≥ 70 %.

## 2027-01-01 — ep17 run (10:23 UK)
`account_name` for 251835 = "Bramble Outdoors". Rows end 2026-12-29. Totals (12-20 → now): ep06 1,221 / 620 engaged; ep05 887 / 381; ep07 552 / 273; ep12 488 / 70 (14 %); ep13 149 / 29 (19 %) / 43 % avg view; ep11 111 / 48; ep09 101 / 36; ep10 76 / 31; ep14 50 / 8 (1 day); ep15/ep16 no rows yet.
Channel median ≈ 130 views (ep05–ep14); ep14's 50 is one day only, so not three weak in a row: no forced wildcard (ep18 is the scheduled wildcard: 4th episode since INNOVATION.md).
**Where they leave (ep13 retention, 39.4 s, 29 engaged):** flat ~1.0-1.1 to 11 % (4.3 s), then the steepest fall **0.97 → 0.59 between 12 % and 15 % (4.7-5.9 s)**, on "He can't even get his foot in" just before the 'why' lecture at 6.4 s. Third video in a row with the fall at the hand-over from hook to explanation (ep07, ep12, ep13). 81 % of views never engage.
**Benchmarks:** log/benchmarks.md is 2 days old: not refreshed (owner watches usage).
**Change for ep17 (log/experiments.json):** parallel-universe split screen: the viewer chooses between two camps on frame 0 and watches both nights at once; the fact (cold air pools in hollows) is shown as visible blue air, never explained in a scene. Prediction: engaged/views ≥ 30 %, watch ratio ≥ 0.8 at 15 %, average view ≥ 60 %.


## 2027-01-02 — ep18 run (10:23 UK)
`account_name` for 251835 = "Bramble Outdoors". Rows end 2026-12-30. Totals (12-20 → now): ep06 1,222 / 620 engaged; ep05 887 / 381; ep07 553 / 273; ep12 486 / 70 (14 %); ep13 257 / 40 (16 %) / 38 % avg view; **ep14 155 / 26 (17 %) / 84.9 % avg view**; ep11 111 / 48; ep09 101 / 36; ep10 76 / 31; **ep15 18 / 4 / 22.9 % avg view (publish day only)**; ep16/ep17 no rows.
Channel median ≈ 130 views. ep15's 18 is one partial day, so the "three weak in a row" rule can't be applied yet. ep18 is the scheduled wildcard (4th episode since INNOVATION.md).
**Where they leave (ep14 retention, 34.8 s, 26 engaged = noisy):** held 1.42 to 12 % (4.2 s), then the steepest stretch **1.19 → 0.92 between 20 % and 29 % (7.0-10.1 s)**, the 'why' scene: "Shoveled snow needs an hour or more to freeze back into one solid mass." Past 10 s they stay (avg view 85 %, the best since ep06). Fourth video in a row where the fall starts when the narrator begins explaining (ep07, ep12, ep13, ep14). ep15 (first story-style, 46 s) has an early 23 % average view on 18 views: too few to judge, but not encouraging.
**Benchmarks:** refreshed (3 days old): biggest Shorts of 2026 are participation games and twist endings; dog-POV clips go viral on the point of view itself.
**Change for ep18 (log/experiments.json):** WILDCARD, the whole story through Biscuit's eyes in his own words; no narrator explanation at all; the facts are moves he makes (wrong end busted, dig by the head) and what he sees in X-ray cutaways. Prediction: engaged/views ≥ 25 %, watch ratio ≥ 1.0 at 30 %, average view ≥ 75 %.
