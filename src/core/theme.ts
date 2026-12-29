export const THEME = {
  bg: '#F6F4EE',
  bgCard: '#FFFFFF',
  bgDark: '#13161F',
  bgDarkElevated: '#1C202D',
  ink: '#141720',
  inkMuted: '#535B6E',
  inkLight: '#8E96A8',
  border: 'rgba(20, 23, 32, 0.10)',
  borderStrong: 'rgba(20, 23, 32, 0.18)',

  emerald: '#10A37F',
  emeraldSoft: '#E6F7F2',
  coral: '#FF5A36',
  coralSoft: '#FFF0EC',
  indigo: '#5B5CE6',
  indigoSoft: '#EFEFFE',
  amber: '#F59E0B',
  amberSoft: '#FEF6E4',
  cyan: '#0EA5E9',
  cyanSoft: '#E8F6FE',

  fontSans: "'Noto Sans SC', 'Microsoft YaHei', 'PingFang SC', 'Helvetica Neue', sans-serif",
  fontSerif: "'Noto Serif SC', 'Source Han Serif SC', Georgia, serif",
  fontMono: "'JetBrains Mono', 'Consolas', 'Courier New', monospace",

  shadowCard: '0 24px 60px rgba(20, 23, 32, 0.08), 0 4px 14px rgba(20, 23, 32, 0.04)',
  shadowDark: '0 32px 80px rgba(10, 14, 24, 0.28), 0 8px 24px rgba(10, 14, 24, 0.16)',
};

export interface CueTiming {
  startSec: number;
  endSec: number;
  localStartFrame: number;
  localEndFrame: number;
}

export interface TimelineScene {
  id: string;
  chapter: string;
  title: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  cues: Record<string, CueTiming>;
}

export interface SubtitleLine {
  sceneId: string;
  cue: string;
  text: string;
  highlights: string[];
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  localStartFrame: number;
  localEndFrame: number;
}

export interface ExplainerTimeline {
  fps: number;
  width: number;
  height: number;
  totalDurationSec: number;
  durationInFrames: number;
  voice: string;
  scenes: TimelineScene[];
  subtitles: SubtitleLine[];
}
