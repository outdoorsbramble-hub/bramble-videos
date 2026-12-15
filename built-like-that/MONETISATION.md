# Monetisation rules (researched 2026-12-15) — the whole point of the channel is income

## YouTube Partner Program (main income)
- Full ads tier: 1,000 subscribers + 10M qualified Shorts views in 90 days (or 4,000 long-form watch hours in
  12 months). From 1 Feb 2027 NEW applicants need 20M Shorts views / 90 days or 8,000 watch hours.
  Early tier (fan funding): 500 subs, 3 public uploads in 90 days, 3M Shorts views / 90 days.
  Sources: support.google.com/youtube/answer/72851, tubefilter.com 2026-08-10, vidiq.com YPP 2027 changes.
- Only PUBLIC, ENGAGED Shorts views count (viewer stays past the first seconds; loops don't count). Private,
  unlisted, deleted Shorts don't count → never delete published Shorts; a strong hook directly earns
  qualified views. Shorts watch hours do NOT count toward the 4,000 long-form hours.
- Inauthentic content policy (July 2025 rename, enforced harder in 2026; a demonetisation wave hit AI/faceless
  channels 16–23 Nov 2026): demonetised = one template reused across near-identical videos, robot TTS over
  unrelated footage, scraped/auto-rewritten scripts, "same setup, same outcome" every video. Approved = clear
  human choices: original researched script, visuals matched to each line, a consistent style/persona,
  fewer more distinct videos. AI voice alone does not demonetise. Keep scripts/notes for appeals (this repo).
  Sources: aituber.app/blog/faceless-youtube-channels-demonetized-2026, sloptvnews.com (Nov 2026 wave),
  support.google.com/youtube/answer/14328491.
- AI disclosure: required only for REALISTIC synthetic content. Our hand-coded animation is clearly
  unrealistic and the narrator imitates no real person → no "altered or synthetic" disclosure needed; set
  isAiGenerated false on YouTube. If we ever use realistic AI imagery/video or a cloned real voice, disclose.

## TikTok Creator Rewards (UK is eligible)
- Account: 18+, 10,000 followers, 100,000 views in last 30 days, PERSONAL account (not Business) in good
  standing. Videos must be original, public and OVER ONE MINUTE (keep every video ≥ 62 s, without filler),
  no watermarks, no Duet/Stitch-only content. Payout ≈ $0.40–1 per 1,000 qualified views.
- AI label: TikTok requires labelling realistic AI images/audio/video and encourages labelling content that
  is completely generated or significantly edited by AI. Some sources say fully AI-generated videos are
  excluded from Rewards; ours are code-animated with researched scripts, but the TTS voice is the risk
  factor → set tiktok.isAiGenerated true (honest; disclosure itself doesn't block payouts per most sources)
  and keep the human-made elements obvious (original research, own art style, on-screen sources).
  Sources: newsroom.tiktok.com (Creator Rewards), support.tiktok.com AI-generated content, metricool.com,
  storrito.com, lilachbullock.com.

## Instagram (UK)
- No Reels ad-revenue share for UK creators; Reels bonuses are invite-only. Money = gifts (~500 followers),
  subscriptions (~10k), brand deals and affiliate links. Treat Instagram as audience growth + future brand
  deals; never repost a video carrying another platform's watermark (we upload the clean master file).
  Sources: lilachbullock.com (does Instagram monetise UK creators), creatorflow.so.

## What this means for every episode (checked in the quality gate)
1. Distinct episode, not a template: vary the cold-open device, scene layouts, camera moves and the order of
   beats between episodes; never two episodes with the same "same setup, same outcome" shape back to back.
2. Original researched script with on-screen evidence (dates, names of structures, diagrams) and sources in
   the description; visuals drawn for each line, no stock footage.
3. Length 62–85 s (TikTok Rewards needs > 60 s; no padding — retention matters more).
4. Hook earns engaged views: drama in the first 1.5 s; never delete a public Short.
5. Consistent recognisable persona: the Built Like That look, slogan and narrator.
6. Flags: YouTube isAiGenerated false (unrealistic animation); TikTok isAiGenerated true; Instagram leave unset
   unless realistic AI is used.
7. Clean community-guidelines record: respectful treatment of real disasters, no shock/gore, no copyrighted
   music, logos or characters. Accuracy 10/10.

## Growth levers to consider later (log decisions in schedule.md)
- Long-form: Buffer can post YouTube regularVideo up to 15 min. Long-form watch hours count toward YPP and pay
  far more per view. After ~10 episodes, consider a weekly 8–10 min "Built Like That: the week's failures"
  compilation with NEW linking narration and extra depth (not a plain re-upload, to stay clear of reused-content
  rules).
- Biggest remaining risk is the synthetic narrator. If analytics or a YPP review suggests it, the strongest fix
  is the owner recording the voiceover himself (a few minutes a day); suggest it to him in a summary.
