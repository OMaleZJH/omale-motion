import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timelineData from './timeline.generated.json';
import {
  EditorialBackground,
  ExplainerTimeline,
  KineticSubtitleBar,
  THEME,
  TimelineScene,
  TopEditorialBar,
} from '../../core';
import {DEMO_ASSET_BASE} from './assets';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Entry} from './scenes/Scene2Entry';
import {Scene3Formula} from './scenes/Scene3Formula';
import {Scene4Principle} from './scenes/Scene4Principle';
import {Scene5UseCase} from './scenes/Scene5UseCase';
import {Scene6SpeedControl} from './scenes/Scene6SpeedControl';
import {Scene7FrameEdit} from './scenes/Scene7FrameEdit';
import {Scene8Outro} from './scenes/Scene8Outro';

export const DEMO_TIMELINE = timelineData as unknown as ExplainerTimeline;

const SCENE_ACCENTS: Record<string, [string, string]> = {
  hook: [THEME.emerald, THEME.coral],
  entry: [THEME.emerald, THEME.cyan],
  formula: [THEME.indigo, THEME.amber],
  principle: [THEME.coral, THEME.emerald],
  usecase: [THEME.coral, THEME.indigo],
  speed_control: [THEME.cyan, THEME.coral],
  frame_edit: [THEME.indigo, THEME.emerald],
  outro: [THEME.emerald, THEME.amber],
};

const renderSceneComponent = (scene: TimelineScene) => {
  switch (scene.id) {
    case 'hook':
      return <Scene1Hook scene={scene} />;
    case 'entry':
      return <Scene2Entry scene={scene} />;
    case 'formula':
      return <Scene3Formula scene={scene} />;
    case 'principle':
      return <Scene4Principle scene={scene} />;
    case 'usecase':
      return <Scene5UseCase scene={scene} />;
    case 'speed_control':
      return <Scene6SpeedControl scene={scene} />;
    case 'frame_edit':
      return <Scene7FrameEdit scene={scene} />;
    case 'outro':
      return <Scene8Outro scene={scene} />;
    default:
      return null;
  }
};

export const DemoExplainerVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const {scenes, subtitles, durationInFrames} = DEMO_TIMELINE;

  const activeScene =
    scenes.find((s) => globalFrame >= s.startFrame && globalFrame < s.endFrame) ||
    scenes[0];
  const [accentA, accentB] = SCENE_ACCENTS[activeScene.id] || [
    THEME.emerald,
    THEME.coral,
  ];

  const sfxBase = `${DEMO_ASSET_BASE}/audio/sfx`;
  const sfxEvents: {from: number; src: string; volume: number}[] = [];

  scenes.forEach((sc, idx) => {
    if (idx > 0) {
      sfxEvents.push({
        from: Math.max(0, sc.startFrame - 3),
        src: `${sfxBase}/whoosh.wav`,
        volume: 0.22,
      });
    }
    if (sc.id === 'hook' && sc.cues.freedom) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.freedom.localStartFrame,
        src: `${sfxBase}/chime.wav`,
        volume: 0.24,
      });
    }
    if (sc.id === 'entry') {
      sfxEvents.push({
        from: sc.startFrame + 74,
        src: `${sfxBase}/click.wav`,
        volume: 0.28,
      });
      if (sc.cues.free) {
        sfxEvents.push({
          from: sc.startFrame + sc.cues.free.localStartFrame,
          src: `${sfxBase}/chime.wav`,
          volume: 0.22,
        });
      }
    }
    if (sc.id === 'formula') {
      ['step1', 'step2', 'step3', 'step4', 'step5'].forEach((k) => {
        if (sc.cues[k]) {
          sfxEvents.push({
            from: sc.startFrame + sc.cues[k].localStartFrame,
            src: `${sfxBase}/pop.wav`,
            volume: 0.24,
          });
        }
      });
    }
    if (sc.id === 'principle' && sc.cues.reveal) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.reveal.localStartFrame,
        src: `${sfxBase}/chime.wav`,
        volume: 0.26,
      });
    }
    if (sc.id === 'usecase' && sc.cues.fun) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.fun.localStartFrame,
        src: `${sfxBase}/pop.wav`,
        volume: 0.24,
      });
    }
    if (sc.id === 'speed_control' && sc.cues.rate) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.rate.localStartFrame,
        src: `${sfxBase}/click.wav`,
        volume: 0.26,
      });
    }
    if (sc.id === 'frame_edit' && sc.cues.modify) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.modify.localStartFrame + 50,
        src: `${sfxBase}/chime.wav`,
        volume: 0.22,
      });
    }
    if (sc.id === 'outro' && sc.cues.cta) {
      sfxEvents.push({
        from: sc.startFrame + sc.cues.cta.localStartFrame,
        src: `${sfxBase}/chime.wav`,
        volume: 0.25,
      });
    }
  });

  return (
    <AbsoluteFill style={{backgroundColor: THEME.bg, overflow: 'hidden'}}>
      <EditorialBackground accentA={accentA} accentB={accentB} />

      <TopEditorialBar
        brandLabel="GPT IMAGE 2.6 · AI 科普动画"
        scenes={scenes}
        globalFrame={globalFrame}
        totalFrames={durationInFrames}
      />

      {scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
          name={scene.chapter}
        >
          {renderSceneComponent(scene)}
        </Sequence>
      ))}

      <KineticSubtitleBar subtitles={subtitles} globalFrame={globalFrame} />

      <Audio src={staticFile(`${DEMO_ASSET_BASE}/audio/narration.mp3`)} volume={1.0} />
      <Audio src={staticFile(`${DEMO_ASSET_BASE}/audio/bgm.mp3`)} volume={0.13} />

      {sfxEvents.map((ev, idx) => (
        <Sequence key={`sfx-${idx}`} from={ev.from} durationInFrames={30}>
          <Audio src={staticFile(ev.src)} volume={ev.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
