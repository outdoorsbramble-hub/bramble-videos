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

## Run log
- 2026-12-14: schedule created; ep01 already live (published 22:50 UK Mon).
- 2026-12-15 10:23 run: filled Tue 19:30 UK slot (slot A, first of the week-1 A/B alternation; no analytics yet to override the plan).
- 2026-12-16 10:23 run: filled Wed slot B (00:30 UK Thu = 7:30 pm ET Wed), second leg of the week-1 A/B alternation; Windsor still returns no rows, so no data to override the plan.
- 2026-12-16 ~11:30 UK: owner asked for ep03 to go live now (one upload a day, waiting until 00:30 puts the channel hours behind). Switched xegWrPVkOZc to public. Note for analysis: ep03 is a late-morning UK / early-morning US publish, not slot B.
- 2026-12-17: new plan — publish on upload (owner's steer, my call on the details); week-1 A/B test dropped. Asked owner to approve moving the run to ~21:07 UK.
