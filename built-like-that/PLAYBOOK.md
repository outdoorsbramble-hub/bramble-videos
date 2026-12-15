# Built Like That — producer playbook

Everything for the channel **Built Like That** lives in `built-like-that/`. Never touch Bramble Outdoors files
outside this folder, and never use Bramble's YouTube account.

- YouTube channel: **Built Like That**, Windsor.ai YouTube account id **203257** (connector `youtube`).
  Bramble Outdoors is 203015 — NEVER upload, read or comment as 203015 from this playbook.
- Hosting for Windsor: push the mp4 to `built-like-that/videos/<slug>.mp4`, pass
  `https://raw.githubusercontent.com/outdoorsbramble-hub/bramble-videos/main/built-like-that/videos/<slug>.mp4`,
  check it returns 200 first, and delete the file in a follow-up commit after YouTube accepts the upload.
- Pace: **1 episode per day.** Owner wants no questions; decide and log the reason.

## What the channel is
Blueprint-style animated Shorts on the engineering behind everyday things: why it is *built like that*.
Each episode answers one "why is X shaped/built like that?" question with real history, real physics.
Audience goal: monetisation via YouTube Partner Program, so every episode must be original, educational,
clearly different from the last, with a real narrative (YouTube's inauthentic-content rules).

## Episode format (owner-approved, keep it)
Length **65–85 s** (owner wants over a minute). 1080x1920, 30 fps. Scenes, in order:
1. **Title card (2–3 s)** — first frame IS the thumbnail: big question ("Why are plane windows round?", key word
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
8. **Viewer question** — ask something people can answer in the comments ("Can you think of something else
   with rounded corners for the same reason? Tell me in the comments."), big "?" + COMMENT BELOW, then
   "NEXT: <next episode's question>" (must match the next topic in TOPICS.md).

## Style (fixed brand)
Navy #0E2747 blueprint grid (48 px minor, 240 px major), frame border, header "BUILT LIKE THAT" / "DWG No. NNN".
Ink #EAF2FF, dim #9CC4FF, orange #FF8A3D (danger/stress/emphasis), cyan #6FD3FF (correct/flow).
Fonts: Space Grotesk (titles, captions), JetBrains Mono (labels). Line drawings revealed by stroke, glows on
hot spots, dashed animated flow lines. Captions: 70 px Space Grotesk bold on dark pill at y≈1430, key words
orange. Keep important content between y 150 and 1500 and x 60–1000 (Shorts UI covers the rest).

## Voice
Kokoro local voice `am_michael`, speed 1.08 (`engine/make_voice.py lines.json am_michael 1.08`).
**Write every year and number as words in the voice text** ("nineteen fifty-four"); captions/screen keep digits.
Keep a `spoken` override when they differ (episode 1: lines.json holds caption text, the year was voiced from
a respelled copy).

## Each run
0. Setup (fresh machine): `pip install --break-system-packages kokoro-onnx soundfile cairocffi`; fonts into
   ~/.fonts from GitHub (Space Grotesk 2.0.0 release zip from floriankarsten/space-grotesk, JetBrains Mono v2.304
   release zip), delete any __MACOSX folder, `fc-cache -f`. make_voice.py downloads the model on first use.
1. Read this file, `TOPICS.md`, `log/episodes.json`, `log/reviews.md`.
2. Analytics (Windsor `get_data`, connector youtube, accounts ["203257"] only; `get_fields` first): views,
   average view percentage, likes, comments, subscribers gained per video. Note what worked in reviews.md.
3. Pick the next topic (the one promised by the last episode's NEXT teaser). Research with web search; every fact
   from ≥2 sources found this run; list them in `episodes/<slug>/sources.md` and in the description.
4. Copy `engine/render_template.py` + `mix.py` into `episodes/epNN-<slug>/`, rewrite the scenes for the topic,
   write `voice/lines.json` (captions) and spoken text, generate voice.
5. Draw key frames at full size (busiest moments), view a contact sheet, fix layout faults BEFORE the full render.
6. Render, mix, assemble (`render.py video`, `mix.py`, concat, mux). Check 3–4 frames of the final file.
7. Upload: account 203257, title "<Question>? #shorts" (≤100 chars), description = 2–3 sentence summary +
   "Sources:" list + "#engineering #howthingswork #shorts", tags, category_id "27" (Education),
   made_for_kids false. Publish slot: private + `publish_at` at the slot (default 19:00 Europe/London unless the
   data says otherwise; log why). Public immediately only if the slot is <15 min away.
8. Remove the mp4 from `videos/`, append to `log/episodes.json`, mark the topic done in TOPICS.md, write an
   honest review in `log/reviews.md` (hook, pacing, facts, animation, captions, sound) and make at least one
   concrete engine/template improvement when practical. Commit and push.
9. Send the owner a short summary (SendUserMessage): title, link, go-live time, honest review, analytics takeaway.

## Hard rules
One episode per run, one per day. Account 203257 only. Accurate, sourced facts; when unsure, leave it out.
Never depict or name real private people; historic accidents shown schematically and respectfully.
No copyrighted characters, logos or other channels' content. Every episode clearly different.
