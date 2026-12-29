---
name: omale-motion
description: Audio-first AI science & tech explainer animation workflow using Remotion, Edge-TTS, and FFmpeg. Use when converting any article, URL, or script into a polished 1080p animated explainer video with synchronized Chinese/English narration, kinetic subtitles, procedural BGM/SFX, and visual QA.
---

# omale-motion — AI 科普动画全流程制作技能

This skill teaches AI coding agents (Claude Code, DeepSeek, Cursor, Codex, Antigravity) how to turn any article, WeChat post URL, or topic brief into a broadcast-grade **1080p science/tech explainer animation video** with zero AI-text hallucinations and frame-exact audio-visual synchronization.

## Core Philosophy: Audio-First, Visual-Verified

Never guess scene durations before generating speech. Always follow this 6-step deterministic pipeline:

```
Source Article / Brief
  └─► 1. Extract clean text & media (`scripts/parse-article.py`) + split GIFs into PNG frames
  └─► 2. Write structured `script.json` (6–8 scenes, 18–28 char short lines + cue names + highlights)
  └─► 3. Run `scripts/generate-audio.py` → `narration.mp3` + `bgm.mp3` + `sfx/*.wav` + `timeline.generated.json`
  └─► 4. Build bespoke React/Remotion scenes using `src/core` primitives & exact `scene.cues.<cue>.localStartFrame`
  └─► 5. Visual QA: `npx tsc --noEmit` + `node scripts/render.mjs --mode stills` → inspect every scene image
  └─► 6. Final render: `node scripts/render.mjs --mode render` → `python scripts/verify-video.py`
```

## Mandatory Visual Design Rules

1. **Editorial Aesthetic (No Generic Dark-Neon Slideshows)**:
   - Default canvas: warm ivory dot-grid (`#F6F4EE`), deep charcoal ink (`#141720`), 2–3 high-contrast semantic accents (`#10A37F` emerald, `#FF5A36` coral, `#5B5CE6` indigo, `#F59E0B` amber).
   - Wrap dark-mode software screenshots inside `MacWindowFrame` (`dark={true}`) so they pop sharply against the warm light canvas.
2. **Strict Safe Zones (1920×1080)**:
   - Top `86px`: reserved for `TopEditorialBar` (brand pill + chapter tag + segmented progress bar).
   - Bottom `128px`: reserved for `KineticSubtitleBar` (high-contrast dark pill + amber keyword highlights).
   - Always wrap every scene inside `<SceneWrapper durationInFrames={scene.durationInFrames}>` so content never overlaps header or subtitles.
3. **Deterministic GIF & Motion Handling**:
   - Never rely on raw `<img src="*.gif">` inside headless Chromium renders (frames drop and speed cannot be controlled).
   - Split GIFs with `ffmpeg -i input.gif -vsync 0 frame_%02d.png` and render with `<AnimatedGifPlayer frames={...} speed={...} />`.
4. **Bespoke Visual Storytelling Per Scene**:
   - Avoid repeating identical text-card templates across consecutive scenes.
   - Mix layouts dynamically: Before/After split deck, interactive cursor UI walkthrough, 5-step formula checklist synced to voice cues, sprite-grid ↔ live-output causal explainer, chat mockup, multi-speed side-by-side comparison, single-frame inpainting demo, and clean summary CTA.
5. **Audio Mixing Discipline**:
   - Master narration normalized to `-15 LUFS` (`volume={1.0}`).
   - Background music subtle (`volume={0.12}`–`0.14`).
   - Micro SFX (`whoosh`, `pop`, `click`, `chime`) anchored to exact scene cuts and `cue.localStartFrame` (`volume={0.22}`–`0.28`).

## Step-by-Step Commands

### 1. Extract an article (optional)
```bash
python scripts/parse-article.py \
  --url "<ARTICLE_URL>" \
  --out-dir "public/projects/<slug>"
```

### 2. Create `projects/<slug>/script.json`
Follow the schema in `projects/gpt-image-2.6/script.json`:
- Keep each spoken line crisp (~18–28 Chinese characters or ~10–16 English words) so captions stay on 1 line.
- Name every line with a semantic `cue` (e.g., `painpoint`, `step1`, `reveal`, `cta`) and list 1–3 `highlights`.

### 3. Generate synchronized audio & timeline JSON
```bash
python scripts/generate-audio.py \
  --script "projects/<slug>/script.json" \
  --audio-dir "public/projects/<slug>/audio" \
  --timeline "src/projects/<slug>/timeline.generated.json"
```

### 4. Register the new composition in `src/Root.tsx`
Build custom scenes under `src/projects/<slug>/scenes/` importing reusable primitives from `src/core`, wire them into `ExplainerVideo.tsx`, and add a `<Composition>` entry in `src/Root.tsx`.

### 5. Visual QA BEFORE full render
```bash
npm run typecheck
node scripts/render.mjs \
  --id "<CompositionId>" \
  --mode stills \
  --timeline "src/projects/<slug>/timeline.generated.json" \
  --stills-dir "out/stills"
```
Inspect every generated PNG in `out/stills/`. Fix any highlight-box misalignment, overflow, or caption proximity issue BEFORE rendering MP4.

### 6. Render 1080p MP4 & verify output
```bash
node scripts/render.mjs \
  --id "<CompositionId>" \
  --mode render \
  --output "out/<slug>.mp4"

python scripts/verify-video.py \
  --input "out/<slug>.mp4" \
  --frames-dir "out/verify_frames"
```
Confirm H.264 + AAC streams exist, `mean_volume` is around `-22 dB` to `-16 dB`, `max_volume` is below `-1.0 dB` (no clipping), and sampled video frames look crisp.
