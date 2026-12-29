#!/usr/bin/env node
/**
 * omale-motion | Remotion Stills QA & 1080p MP4 Renderer
 *
 * Examples:
 *   # 1. Fast visual QA: render 1 preview still per scene
 *   node scripts/render.mjs --id GptImage26Explainer --mode stills \
 *     --timeline src/demos/gpt-image-2.6/timeline.generated.json --stills-dir out/stills
 *
 *   # 2. Final production render (H.264 CRF 18, yuv420p)
 *   node scripts/render.mjs --id GptImage26Explainer --mode render \
 *     --output out/gpt-image-2.6-explainer.mp4
 */
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};

const compositionId = getArg('--id', 'GptImage26Explainer');
const mode = getArg('--mode', 'render'); // 'stills' | 'render'
const entryPoint = path.resolve(getArg('--entry', 'src/index.ts'));
const publicDir = path.resolve(getArg('--public', 'public'));
const output = path.resolve(getArg('--output', `out/${compositionId}.mp4`));
const stillsDir = path.resolve(getArg('--stills-dir', 'out/stills'));
const timelinePath = path.resolve(
  getArg('--timeline', 'src/demos/gpt-image-2.6/timeline.generated.json')
);
const crf = Number(getArg('--crf', '18'));

console.log(`[omale-motion] Bundling ${entryPoint}...`);
const serveUrl = await bundle({
  entryPoint,
  publicDir,
  webpackOverride: (config) => config,
});

const composition = await selectComposition({
  serveUrl,
  id: compositionId,
});

console.log(
  `[omale-motion] Ready: ${composition.id} (${composition.width}x${composition.height}, ${composition.durationInFrames} frames @ ${composition.fps}fps)`
);

if (mode === 'stills') {
  const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
  fs.mkdirSync(stillsDir, {recursive: true});
  for (let i = 0; i < timeline.scenes.length; i++) {
    const sc = timeline.scenes[i];
    const sampleFrame = Math.min(
      sc.endFrame - 20,
      sc.startFrame + Math.floor(sc.durationInFrames * 0.68)
    );
    const outFile = path.join(stillsDir, `scene_${i + 1}_${sc.id}.png`);
    await renderStill({
      composition,
      serveUrl,
      frame: Math.max(0, sampleFrame),
      output: outFile,
    });
    console.log(`  Saved still: ${outFile} (frame ${sampleFrame})`);
  }
} else {
  fs.mkdirSync(path.dirname(output), {recursive: true});
  let lastPct = -1;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf,
    pixelFormat: 'yuv420p',
    outputLocation: output,
    onProgress: ({progress}) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastPct + 10) {
        lastPct = pct;
        console.log(`  Rendering progress: ${pct}%`);
      }
    },
  });
  console.log(`[omale-motion] Rendered successfully: ${output}`);
}
