import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {SubtitleLine, THEME, TimelineScene} from './theme';

export const EditorialBackground: React.FC<{
  accentA?: string;
  accentB?: string;
}> = ({accentA = THEME.emerald, accentB = THEME.coral}) => {
  const frame = useCurrentFrame();
  const dx1 = Math.sin(frame * 0.014) * 45;
  const dy1 = Math.cos(frame * 0.011) * 32;
  const dx2 = Math.cos(frame * 0.012) * 55;
  const dy2 = Math.sin(frame * 0.015) * 36;

  return (
    <AbsoluteFill style={{backgroundColor: THEME.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: -140 + dx1,
          top: -160 + dy1,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentA}18 0%, ${accentA}00 70%)`,
          filter: 'blur(20px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -120 + dx2,
          bottom: -180 + dy2,
          width: 840,
          height: 840,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentB}16 0%, ${accentB}00 70%)`,
          filter: 'blur(20px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(20, 23, 32, 0.085) 1.35px, transparent 1.35px)',
          backgroundSize: '36px 36px',
          opacity: 0.72,
        }}
      />
    </AbsoluteFill>
  );
};

export const TopEditorialBar: React.FC<{
  brandLabel?: string;
  scenes: TimelineScene[];
  globalFrame: number;
  totalFrames: number;
}> = ({brandLabel = 'OMALE MOTION · AI 科普动画', scenes, globalFrame, totalFrames}) => {
  const currentIdx = Math.max(
    0,
    scenes.findIndex((s) => globalFrame >= s.startFrame && globalFrame < s.endFrame)
  );
  const currentScene = scenes[currentIdx] || scenes[0];
  const overallProgress = interpolate(globalFrame, [0, totalFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 74,
        padding: '0 64px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 40,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 16px',
            borderRadius: 999,
            background: THEME.ink,
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: 800,
            letterSpacing: '0.04em',
            fontFamily: THEME.fontSans,
            boxShadow: '0 6px 18px rgba(20,23,32,0.14)',
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: THEME.emerald,
              display: 'inline-block',
            }}
          />
          {brandLabel}
        </div>
        <div
          style={{
            padding: '7px 16px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.88)',
            border: `1.5px solid ${THEME.border}`,
            color: THEME.ink,
            fontSize: 16,
            fontWeight: 700,
            fontFamily: THEME.fontSans,
          }}
        >
          {currentScene.chapter}
        </div>
      </div>

      <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
        {scenes.map((sc, idx) => {
          const isPast = idx < currentIdx;
          const isActive = idx === currentIdx;
          const segPct = isPast
            ? 100
            : isActive
              ? interpolate(globalFrame, [sc.startFrame, sc.endFrame], [0, 100], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 0;
          return (
            <div
              key={sc.id}
              style={{
                width: isActive ? 42 : 20,
                height: 7,
                borderRadius: 99,
                background: 'rgba(20,23,32,0.11)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${segPct}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: isActive ? THEME.coral : THEME.emerald,
                }}
              />
            </div>
          );
        })}
        <span
          style={{
            marginLeft: 6,
            fontSize: 15,
            fontWeight: 700,
            color: THEME.inkMuted,
            fontFamily: THEME.fontMono,
          }}
        >
          {Math.round(overallProgress)}%
        </span>
      </div>
    </div>
  );
};

/**
 * Deterministic frame-accurate GIF / sprite-sequence player.
 * Pass extracted PNG frame paths under `public/` to support smooth
 * multi-speed playback (0.25x..2x) and frame-locked grid syncing.
 */
export const AnimatedGifPlayer: React.FC<{
  frames: string[];
  nativeFps?: number;
  speed?: number;
  width?: number;
  height?: number;
  frameOffset?: number;
  fixedFrameIndex?: number;
  style?: React.CSSProperties;
}> = ({
  frames,
  nativeFps = 5.26,
  speed = 1.0,
  width = 240,
  height = 484,
  frameOffset = 0,
  fixedFrameIndex,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const idx =
    fixedFrameIndex !== undefined
      ? ((fixedFrameIndex % frames.length) + frames.length) % frames.length
      : Math.floor(((frame + frameOffset) / fps) * nativeFps * speed) % frames.length;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
        ...style,
      }}
    >
      <Img
        src={staticFile(frames[idx])}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};

export const MacWindowFrame: React.FC<{
  title?: string;
  dark?: boolean;
  width?: number | string;
  height?: number | string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({title = 'app.preview', dark = true, width = '100%', height = 'auto', children, style}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        overflow: 'hidden',
        background: dark ? THEME.bgDark : '#FFFFFF',
        border: dark
          ? '1.5px solid rgba(255,255,255,0.12)'
          : `1.5px solid ${THEME.borderStrong}`,
        boxShadow: dark ? THEME.shadowDark : THEME.shadowCard,
        display: 'flex',
        flexDirection: 'column',
        ...style,
      }}
    >
      <div
        style={{
          height: 44,
          padding: '0 18px',
          background: dark ? '#1B1F2B' : '#F3F4F6',
          borderBottom: dark
            ? '1px solid rgba(255,255,255,0.08)'
            : `1px solid ${THEME.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <div style={{width: 12, height: 12, borderRadius: '50%', background: '#FF5F56'}} />
          <div style={{width: 12, height: 12, borderRadius: '50%', background: '#FFBD2E'}} />
          <div style={{width: 12, height: 12, borderRadius: '50%', background: '#27C93F'}} />
        </div>
        <div
          style={{
            padding: '4px 16px',
            borderRadius: 8,
            background: dark ? 'rgba(255,255,255,0.07)' : '#FFFFFF',
            color: dark ? 'rgba(255,255,255,0.72)' : THEME.inkMuted,
            fontSize: 13,
            fontWeight: 600,
            fontFamily: THEME.fontMono,
          }}
        >
          {title}
        </div>
        <div style={{width: 52}} />
      </div>
      <div style={{position: 'relative', flex: 1, overflow: 'hidden'}}>{children}</div>
    </div>
  );
};

export const AnimatedCursor: React.FC<{
  x: number;
  y: number;
  clicking?: boolean;
  clickProgress?: number;
  opacity?: number;
}> = ({x, y, clicking = false, clickProgress = 0, opacity = 1}) => {
  const scale = clicking ? 0.86 : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        transform: `translate(-4px, -4px) scale(${scale})`,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {clickProgress > 0 && clickProgress < 1 && (
        <div
          style={{
            position: 'absolute',
            left: -26,
            top: -26,
            width: 56,
            height: 56,
            borderRadius: '50%',
            border: `4px solid ${THEME.coral}`,
            transform: `scale(${0.35 + clickProgress * 1.15})`,
            opacity: 1 - clickProgress,
          }}
        />
      )}
      <svg width="38" height="38" viewBox="0 0 36 36" fill="none">
        <path
          d="M6 4L30 16L19.2 19.6L15.4 30.5L6 4Z"
          fill="#FFFFFF"
          stroke="#141720"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const KineticSubtitleBar: React.FC<{
  subtitles: SubtitleLine[];
  globalFrame: number;
}> = ({subtitles, globalFrame}) => {
  const {fps} = useVideoConfig();
  const active = subtitles.find(
    (s) => globalFrame >= s.startFrame - 2 && globalFrame <= s.endFrame + 4
  );
  if (!active) return null;

  const localF = Math.max(0, globalFrame - active.startFrame);
  const enter = spring({
    frame: localF,
    fps,
    config: {damping: 18, stiffness: 220, mass: 0.7},
  });
  const exitOpacity = interpolate(
    globalFrame,
    [active.endFrame - 4, active.endFrame + 4],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  const renderHighlighted = (text: string, highlights: string[]) => {
    if (!highlights || highlights.length === 0) return text;
    const escaped = highlights
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (escaped.length === 0) return text;
    const regex = new RegExp(`(${escaped.join('|')})`, 'g');
    return text.split(regex).map((part, idx) =>
      highlights.includes(part) ? (
        <span key={idx} style={{color: '#FFD166', fontWeight: 900}}>
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 30,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1520,
          padding: '15px 34px',
          borderRadius: 18,
          background: 'rgba(18, 21, 30, 0.90)',
          border: '1.5px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 16px 40px rgba(10, 14, 24, 0.28)',
          color: '#FFFFFF',
          fontSize: 31,
          fontWeight: 700,
          lineHeight: 1.38,
          letterSpacing: '0.02em',
          textAlign: 'center',
          fontFamily: THEME.fontSans,
          opacity: Math.min(enter, exitOpacity),
          transform: `translateY(${(1 - enter) * 16}px) scale(${0.97 + enter * 0.03})`,
        }}
      >
        {renderHighlighted(active.text, active.highlights)}
      </div>
    </div>
  );
};

export const SceneWrapper: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
}> = ({durationInFrames, children}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(
    frame,
    [Math.max(0, durationInFrames - 10), durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  const slideIn = interpolate(frame, [0, 12], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `translateY(${slideIn}px)`,
        paddingTop: 86,
        paddingBottom: 128,
        paddingLeft: 72,
        paddingRight: 72,
        boxSizing: 'border-box',
        fontFamily: THEME.fontSans,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
