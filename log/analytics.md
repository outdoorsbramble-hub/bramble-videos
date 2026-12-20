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
