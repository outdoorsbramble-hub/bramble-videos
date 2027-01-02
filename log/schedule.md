# Posting schedule
Each run fills the earliest open slot ≥ 2 h away. Times in UK (UTC in brackets). ✅ = filled (link).

## Research basis for week 1 (2026-12-15 → 12-21)
- Audience assumption until our own country data arrives: mostly US/UK English-speaking outdoors fans
  (outdoor survival content is US-heavy). Studies put Shorts peaks on weekday evenings 6–9 pm US Eastern
  (23:00–02:00 UK), weekend afternoons 12–6 pm Eastern (17:00–23:00 UK), Friday 4–7 pm Eastern strongest.
- Frequency: start at 2/day on a brand-new channel. More Shorts per day raise total daily views but not
  per-video views (OverseerOS, 16.8k Shorts), so scale only if per-video results hold. vidIQ (10.2M channels):
  more frequent uploading tracks with faster growth (correlation).
- Owner's steer: favour evenings, when research says Shorts viewers are most active. One post per day (Windsor plan limit).
- Week-1 test design (both evening slots): slot A = UK evening 19:30 (also US lunchtime);
  slot B = US evening prime time 00:30 UK (7:30 pm ET). Weekend: both slots inside the US weekend afternoon window.
  Compare first-48-hour engaged views and average view % per slot at the end of the week.

## Plan (from 2026-12-17): publish on upload
Owner, 2026-12-16: the Windsor plan allows one upload a day (resets 08:00 UK), and holding a finished episode
until a late slot "makes us hours behind". He then left the call to me. Decision:
- **Every episode goes public the moment it is uploaded.** The slot for each day is "on upload" (always under
  15 minutes away), so runs upload with `privacy_status` public and no `publish_at`.
- Why this is acceptable: the timing studies say slot choice is only a few-percent nudge and content matters far
  more; a new channel gains more from getting each Short in front of the algorithm sooner than from waiting 13 h.
- Cost: with the run at 10:23 UK, episodes land around 11:00–11:45 UK = 6–6:45 am US Eastern, outside the evening
  peak. Proposed fix (needs the owner's OK, because changing the scheduled task's time was blocked from inside a
  run): move the daily run to ~21:07 UK so "publish on upload" lands ~22:00–22:45 UK = 5–5:45 pm ET, both
  immediate and in the evening window. Until then, keep the 10:23 run and publish on upload.
- The week-1 A/B slot test is dropped: ep02 = 19:30 UK Tue, ep03 = ~11:30 UK Wed, ep04 onward = on upload. Compare
  first-48-hour engaged views by publish hour once Windsor returns data.

## Plan revision (2026-12-17): scheduled US-evening slot, one per day
New data overrides the 12-17 "publish on upload" plan:
- **61 % of all views are from the United States** (59/96, ep01; no other country above YouTube's threshold).
- ep01, published 22:50 UK = 5:50 pm ET (US evening), took all 96 of its views on publish day.
- Studies (sources above): Shorts peak weekday evenings 6–9 pm US Eastern (23:00–02:00 UK).
- An 11:30 UK publish = 6:30 am ET, when most of our audience is asleep.
- The daily run (and so the one upload per day on Windsor) still happens at 10:23 UK. Scheduling the publish for
  the evening does not cost an upload slot, and the channel still gets exactly one new Short per day. The
  owner's worry ("hours behind") is about a fixed offset, not fewer posts, so the run keeps making one per day.
- **Daily slot from 12-17: 23:00 UK (18:00 ET / 15:00 PT), Mon–Thu**; Fri 22:00 UK (5 pm ET, inside Friday's
  4–7 pm ET window); Sat/Sun 20:00 UK (3 pm ET, inside the weekend 12–6 pm ET window). Upload private with
  `publish_at` at the slot.
- Test: compare first-48-hour engaged views of these evening publishes with ep03 (late-morning UK publish).
  If an earlier evening slot looks no worse, move earlier (closer to the owner's "don't wait" preference).

| date | slot UK | slot UTC | why | episode |
|---|---|---|---|---|
| Thu 2026-12-17 | 23:00 | 23:00Z | US weekday evening (6 pm ET), 61 % US audience | ✅ ep04 https://youtu.be/bl18yfuJskM |
| Fri 2026-12-18 | 22:00 | 22:00Z | Friday 4–7 pm ET window (5 pm ET) | ✗ missed (no run recorded) |
| Sat 2026-12-19 | 20:00 | 20:00Z | weekend 12–6 pm ET window (3 pm ET) | ✗ missed (no run recorded) |
| Sun 2026-12-20 | 20:00 | 20:00Z | weekend 12–6 pm ET window (3 pm ET) | ✅ ep05 https://youtu.be/1U0F3U8StI0 |

## Plan 2026-12-21 → 12-27 (written 2026-12-20): weekday A/B on the evening time, weekends unchanged
New data (log/analytics.md 12-20): US 66 %, **Germany 20 %, UK 10 %** of views. A 23:00 UK slot is midnight in Germany,
so a third of the audience is asleep at publish. Studies still put the Shorts peak in the evening (6–9 pm ET weekdays,
12–6 pm ET weekends; sources above). Test, one Short per day as before, uploaded private with `publish_at`:
- **Slot A = 21:00 UK** (4 pm ET / 1 pm PT / 22:00 CET): end of the US afternoon, still evening in Europe.
- **Slot B = 23:00 UK** (6 pm ET / midnight CET): US prime time, the 12-17 rule.
- Weekends stay 20:00 UK (3 pm ET, inside the weekend 12–6 pm ET window; 21:00 CET). Friday 22:00 UK (5 pm ET).
- Compare first-48-hour views / engaged views of A vs B days at the end of the week (only 2 + 2 data points and the
  channel is still growing day to day, so treat it as a hint; keep the better one and re-test later).
- Christmas Eve/Day: same rule; note them as unusual days in the comparison.

| date | slot UK | slot UTC | why | episode |
|---|---|---|---|---|
| Mon 2026-12-21 | 21:00 | 21:00Z | slot A: 4 pm ET + 22:00 CET (US 66 % + Germany 20 %) | ✅ ep06 https://youtu.be/S2yiKYkUc5E |
| Tue 2026-12-22 | 23:00 | 23:00Z | slot B: 6 pm ET US prime time | ✅ ep07 https://youtu.be/UWNKqapRhrU |
| Wed 2026-12-23 | 21:00 | 21:00Z | slot A | ✅ ep08 https://youtu.be/GBaHuqrrmOs |
| Thu 2026-12-24 | 23:00 | 23:00Z | slot B (Christmas Eve, unusual day) | ✅ ep09 https://youtu.be/S60Xvacgymw |
| Fri 2026-12-25 | 22:00 | 22:00Z | Friday 4–7 pm ET window (Christmas Day, unusual day) | ✅ ep10 https://youtu.be/PeIZEjdCaEg |
| Sat 2026-12-26 | 20:00 | 20:00Z | weekend 12–6 pm ET window (3 pm ET), 21:00 CET | ✅ ep11 https://youtu.be/4Fwh1lPLuGo |
| Sun 2026-12-27 | 20:00 | 20:00Z | weekend 12–6 pm ET window (3 pm ET), 21:00 CET | ✅ ep12 https://youtu.be/xr1u_N9SuGc |

## Plan 2026-12-28 → 2027-01-03 (written 2026-12-27): weekdays move to 21:00 UK, weekends unchanged
Data (log/analytics.md 12-27): first-day views by slot — weekday 21:00 UK: ep06 1,035, ep08 6; weekday 23:00 UK: ep04 25, ep07 242, ep09 101;
Sun 20:00 UK: ep05 870. ep08's 6 views is explained by content (no distribution at all, 0 on day 2; night-sky shots without characters), not by the slot,
which ep06 proved can do 1,035. Audience: US ~60 %, Germany ~22 %, UK ~11 %. Studies (sources above) put the weekday Shorts peak at 6–9 pm ET
(23:00–02:00 UK) and weekends 12–6 pm ET; our own small sample does not show 23:00 beating 21:00, and 21:00 UK is still evening in Germany (22:00 CET)
and the late US afternoon (4 pm ET), so the evening reaches all three countries. One Short per day, uploaded private with `publish_at`:
- **Mon–Thu 21:00 UK** (21:00Z = 4 pm ET / 22:00 CET). Friday 22:00 UK (5 pm ET, inside the Friday 4–7 pm ET window). Sat/Sun 20:00 UK (3 pm ET, 21:00 CET).
- New Year's Eve / Day: same rule, note as unusual days. Re-test 23:00 on one weekday the week after if 21:00 days stay flat.

| date | slot UK | slot UTC | why | episode |
|---|---|---|---|---|
| Mon 2026-12-28 | 21:00 | 21:00Z | weekday evening: 4 pm ET + 22:00 CET; 21:00 ≥ 23:00 in our data | ✅ ep13 https://youtu.be/QWZZ26Mn0yM |
| Tue 2026-12-29 | 21:00 | 21:00Z | same | ✅ ep14 https://youtu.be/ebs_uHuxOUs |
| Wed 2026-12-30 | 21:00 | 21:00Z | same | ✅ ep15 https://youtu.be/58TvzYDID2w |
| Thu 2026-12-31 | 21:00 | 21:00Z | same (New Year's Eve, unusual day) | ✅ ep16 https://youtu.be/80AkENfnW4c |
| Fri 2027-01-01 | 22:00 | 22:00Z | Friday 4–7 pm ET window (New Year's Day, unusual day) | ✅ ep17 https://youtu.be/nMj1DVtiNJg |
| Sat 2027-01-02 | 20:00 | 20:00Z | weekend 12–6 pm ET window (3 pm ET), 21:00 CET; ep05 Sun 20:00 = 870 | ✅ ep18 https://youtu.be/co9lFvLkxj4 |
| Sun 2027-01-03 | 20:00 | 20:00Z | same | |

## Run log
- 2026-12-14: schedule created; ep01 already live (published 22:50 UK Mon).
- 2026-12-15 10:23 run: filled Tue 19:30 UK slot (slot A, first of the week-1 A/B alternation; no analytics yet to override the plan).
- 2026-12-16 10:23 run: filled Wed slot B (00:30 UK Thu = 7:30 pm ET Wed), second leg of the week-1 A/B alternation; Windsor still returns no rows, so no data to override the plan.
- 2026-12-16 ~11:30 UK: owner asked for ep03 to go live now (one upload a day, waiting until 00:30 puts the channel hours behind). Switched xegWrPVkOZc to public. Note for analysis: ep03 is a late-morning UK / early-morning US publish, not slot B.
- 2026-12-17: new plan — publish on upload (owner's steer, my call on the details); week-1 A/B test dropped. Asked owner to approve moving the run to ~21:07 UK.
- 2026-12-17 10:23 run: revised plan (61 % US audience → US-evening `publish_at` slots); ep04 uploaded ~11:40 UK as private, scheduled 23:00 UK (bl18yfuJskM). Custom thumbnail refused (channel not verified).
- 2026-12-20 run (fired 10:23, upload at 19:41 UK): kept the Sun 20:00 UK slot (weekend 3 pm ET + 21:00 CET; 20 % of views now from Germany); ep05 uploaded private with publish_at 20:00Z (1U0F3U8StI0), 19 min ahead. Custom thumbnail refused (channel not verified). Wrote the 12-21 → 12-27 plan (weekday A/B: 21:00 vs 23:00 UK).
- 2026-12-21 10:23 run: filled Mon slot A (21:00 UK = 4 pm ET / 22:00 CET) per the 12-21 → 12-27 plan; ep06 uploaded ~11:00 UK as private with publish_at 21:00Z (S2yiKYkUc5E). Custom thumbnail refused (channel not verified). ep04's first-2-day reach (45 views) was far below ep02/ep03, but one 23:00 data point can't separate slot from topic; the A/B test continues as planned.
- 2026-12-22 10:23 run: filled Tue slot B (23:00 UK = 6 pm ET US prime time) per the 12-21 → 12-27 plan; ep07 uploaded ~10:40 UK as private with publish_at 23:00Z (UWNKqapRhrU). Custom thumbnail refused (channel not verified). Windsor rows still end 12-19, so ep06 (slot A) vs ep07 (slot B) can be compared ~12-25.
- 2026-12-23 10:23 run: filled Wed slot A (21:00 UK = 4 pm ET / 22:00 CET) per the 12-21 → 12-27 plan; ep08 uploaded ~10:47 UK as private with publish_at 21:00Z (GBaHuqrrmOs). Custom thumbnail refused (channel not verified). Windsor rows still end 12-20, so the A/B comparison (ep06 vs ep07) waits for ~12-24/25; ep05's Sunday 20:00 publish took 870 views on day 1, which supports keeping weekend 20:00.
- 2026-12-24 10:23 run: Windsor account is now 251835 (owner's new login; `account_name` = Bramble Outdoors checked before upload). Filled Thu slot B (23:00 UK = 6 pm ET) per the 12-21 → 12-27 plan; ep09 uploaded ~11:25 UK as private with publish_at 23:00Z (S60Xvacgymw). Custom thumbnail refused (channel not verified). ep06 (slot A, Mon 21:00) took 1,035 first-day views, the best yet; ep07 (slot B) rows not in yet, so the A/B verdict waits for the 12-25/26 runs.
- 2026-12-25 10:23 run: `account_name` for 251835 = Bramble Outdoors. Filled Fri 22:00 UK (5 pm ET, inside the Friday 4–7 pm ET window; 23:00 CET for the 22 % German audience) per the 12-21 → 12-27 plan; ep10 uploaded ~12:50 UK as private with publish_at 22:00Z (PeIZEjdCaEg). Custom thumbnail refused (channel not verified). Slot data so far: weekday 21:00 (ep06) 1,035 first-day views vs 23:00 (ep04 25, ep07 242); if ep08 (21:00) beats ep09 (23:00) too, the 12-28 plan moves all weekdays to 21:00 UK.
- 2026-12-26 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked again right before upload). Filled Sat 20:00 UK (3 pm ET, inside the weekend 12–6 pm ET window; 21:00 CET for the 22 % German audience) per the 12-21 → 12-27 plan, backed by ep05's Sunday 20:00 publish (870 first-day views); ep11 uploaded ~11:35 UK as private with publish_at 20:00Z (4Fwh1lPLuGo). Custom thumbnail refused (channel not verified). Slot A/B: ep08 (Wed 21:00) shows only 6 views in rows ending 12-23, almost certainly a partial day; verdict still waits for full ep08/ep09 days. Next plan (12-28 →) is due in tomorrow's run.
- 2026-12-27 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked right before upload). Filled Sun 20:00 UK (3 pm ET, inside the weekend 12–6 pm ET window; 21:00 CET) per the 12-21 → 12-27 plan, backed by ep05's Sunday 20:00 publish (870 first-day views); ep12 uploaded ~10:52 UK as private with publish_at 20:00Z (xr1u_N9SuGc). Custom thumbnail refused (channel not verified). Wrote the 12-28 → 01-03 plan: Mon–Thu 21:00 UK (ep08's flop is content, not slot; 21:00 ≥ 23:00 in our data), Fri 22:00, weekends 20:00.
- 2026-12-28 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked right before upload). Filled Mon 21:00 UK (4 pm ET / 22:00 CET) per the 12-28 → 01-03 plan, backed by ep06's Monday 21:00 publish (1,035 first-day views); ep13 uploaded ~11:25 UK as private with publish_at 21:00Z (QWZZ26Mn0yM). Custom thumbnail refused (channel not verified). New data (rows to 12-25): ep10 (Fri 22:00, Christmas Day) took 73 on day 1; the recent dip (ep08–ep10) is explained better by topic + holidays than by slot, so the plan stands.
- 2026-12-29 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked right before upload). Filled Tue 21:00 UK (4 pm ET / 22:00 CET) per the 12-28 → 01-03 plan; ep14 uploaded ~10:45 UK as private with publish_at 21:00Z (ebs_uHuxOUs). Custom thumbnail refused (channel not verified). New slot data: ep11 (Sat 20:00 UK) took 105 views on day 1, in line with ep09/ep10 (101, 73) — reach is low across all three slot types since 12-23, so the slot is not the lever; plan unchanged.

- 2026-12-30 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked right before upload). Filled Wed 21:00 UK (4 pm ET / 22:00 CET) per the 12-28 → 01-03 plan; ep15 uploaded ~11:00 UK as private with publish_at 21:00Z (58TvzYDID2w). Thumbnail call skipped (refused on every upload so far: channel not verified; the cutaway frame 0 is the cover). No new slot data (Windsor rows still end ~12-27; ep12 Sun 20:00 = 142 views): plan unchanged.
- 2026-12-31 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked right before upload). Filled Thu 21:00 UK (4 pm ET / 22:00 CET) per the 12-28 → 01-03 plan; ep16 uploaded ~11:25 UK as private with publish_at 21:00Z (80AkENfnW4c). New Year's Eve: many viewers are out in the evening, but 21:00 UK is still mid-afternoon in the US (60 % of views), so the slot stands. No new slot data (ep13 Mon 21:00 = 33 views, ep12 Sun 20:00 grew to 396 by day 3): plan unchanged.
- 2027-01-01 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked at the start and again right before upload). Filled Fri 22:00 UK (5 pm ET, inside the Friday 4–7 pm ET window the studies name as strongest; 23:00 CET for the German viewers) per the 12-28 → 01-03 plan; ep17 uploaded ~11:05 UK as private with publish_at 22:00Z (nMj1DVtiNJg). New Year's Day is an unusual viewing day; note it when comparing. Windsor rows still end 12-29: ep13 (Mon 21:00) has 149 views after 2 days, ep14 (Tue 21:00) 50 after 1 day; no new evidence against the plan. Thumbnail not tried (refused on every upload: channel unverified).
- 2027-01-02 10:23 run: `account_name` for 251835 = Bramble Outdoors (checked at the start and again right before upload). Filled Sat 20:00 UK (3 pm ET, inside the weekend 12–6 pm ET window; 21:00 CET) per the 12-28 → 01-03 plan; ep18 uploaded ~10:55 UK as private with publish_at 20:00Z (co9lFvLkxj4). New slot data (rows to 12-30): ep14 (Tue 21:00) 50 views day 1, 105 day 2; ep15 (Wed 21:00) 18 on day 1. Reach on weekday 21:00 is low but so is it in every slot since 12-23 (content, not slot); plan unchanged. The next plan (from 01-04) is due in tomorrow's run.
