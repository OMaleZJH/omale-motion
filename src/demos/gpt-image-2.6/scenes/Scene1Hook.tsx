import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedGifPlayer, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_GIF_FRAMES} from '../assets';

export const Scene1Hook: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const painStart = scene.cues.painpoint?.localStartFrame ?? 110;
  const freeStart = scene.cues.freedom?.localStartFrame ?? 200;

  const badgeSpring = spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const titleSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: {damping: 16, stiffness: 160},
  });
  const highlightSweep = interpolate(frame, [20, 44], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const stickerSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: {damping: 14, stiffness: 130},
  });
  const stickerFloat = Math.sin(frame * 0.08) * 7;

  const painSpring = spring({
    frame: Math.max(0, frame - painStart),
    fps,
    config: {damping: 16, stiffness: 170},
  });
  const freeSpring = spring({
    frame: Math.max(0, frame - freeStart),
    fps,
    config: {damping: 14, stiffness: 165},
  });
  const crossProgress = interpolate(frame, [freeStart, freeStart + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stampSpring = spring({
    frame: Math.max(0, frame - (freeStart + 12)),
    fps,
    config: {damping: 11, stiffness: 210},
  });

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 56,
        }}
      >
        {/* LEFT COLUMN: Editorial Headline + Before/After Deck */}
        <div style={{flex: 1.35, display: 'flex', flexDirection: 'column', gap: 28}}>
          {/* Eyebrow */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              alignSelf: 'flex-start',
              padding: '9px 20px',
              borderRadius: 999,
              background: THEME.emeraldSoft,
              border: `1.5px solid ${THEME.emerald}44`,
              color: THEME.emerald,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.04em',
              opacity: badgeSpring,
              transform: `translateY(${(1 - badgeSpring) * 16}px)`,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: THEME.emerald,
              }}
            />
            重磅更新 · OPENAI IMAGE GENERATION
          </div>

          {/* Big Display Title */}
          <div
            style={{
              opacity: titleSpring,
              transform: `translateY(${(1 - titleSpring) * 28}px)`,
            }}
          >
            <div
              style={{
                fontSize: 82,
                fontWeight: 900,
                lineHeight: 1.08,
                color: THEME.ink,
                letterSpacing: '-0.02em',
              }}
            >
              GPT Image 2.6
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 66,
                fontWeight: 900,
                lineHeight: 1.15,
                color: THEME.ink,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 14,
              }}
            >
              <span>直接生成</span>
              <span style={{position: 'relative', display: 'inline-block', padding: '0 14px'}}>
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    bottom: 6,
                    height: '44%',
                    width: `${highlightSweep}%`,
                    background: 'linear-gradient(90deg, #FFD166, #FF9F68)',
                    borderRadius: 8,
                    zIndex: 0,
                  }}
                />
                <span style={{position: 'relative', zIndex: 1, color: THEME.ink}}>
                  GIF 动图
                </span>
              </span>
            </div>
          </div>

          {/* Before -> After Comparison Cards */}
          <div
            style={{
              display: 'flex',
              alignItems: 'stretch',
              gap: 22,
              marginTop: 14,
            }}
          >
            {/* BEFORE: PS & AE */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                padding: '24px 26px',
                borderRadius: 22,
                background: '#FFFFFF',
                border: `2px solid ${crossProgress > 0.2 ? 'rgba(20,23,32,0.10)' : 'rgba(255,90,54,0.32)'}`,
                boxShadow: THEME.shadowCard,
                opacity: painSpring * (1 - crossProgress * 0.42),
                transform: `translateY(${(1 - painSpring) * 26}px) scale(${1 - crossProgress * 0.03})`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14}}>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 12,
                    background: '#001E36',
                    color: '#31A8FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    fontWeight: 900,
                  }}
                >
                  Ps
                </div>
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 12,
                    background: '#00005B',
                    color: '#9999FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 22,
                    fontWeight: 900,
                  }}
                >
                  Ae
                </div>
                <span
                  style={{
                    marginLeft: 'auto',
                    padding: '4px 12px',
                    borderRadius: 99,
                    background: THEME.coralSoft,
                    color: THEME.coral,
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  过去
                </span>
              </div>
              <div style={{fontSize: 27, fontWeight: 800, color: THEME.ink}}>
                手动抠图 · 逐帧手搓
              </div>
              <div style={{fontSize: 19, color: THEME.inkMuted, marginTop: 6}}>
                门槛高、调关键帧耗掉大半天
              </div>

              {/* Animated red strikethrough slash when freedom starts */}
              {crossProgress > 0 && (
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 400 180"
                  preserveAspectRatio="none"
                  style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
                >
                  <line
                    x1="24"
                    y1="154"
                    x2={24 + 352 * crossProgress}
                    y2={154 - 128 * crossProgress}
                    stroke={THEME.coral}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>

            {/* Arrow */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: freeSpring,
                transform: `scale(${0.6 + freeSpring * 0.4})`,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: THEME.ink,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                →
              </div>
            </div>

            {/* AFTER: GPT Image 2.6 */}
            <div
              style={{
                flex: 1.15,
                padding: '24px 26px',
                borderRadius: 22,
                background: 'linear-gradient(135deg, #10A37F 0%, #0D8A6B 100%)',
                color: '#FFFFFF',
                boxShadow: '0 22px 50px rgba(16, 163, 127, 0.28)',
                opacity: freeSpring,
                transform: `translateY(${(1 - freeSpring) * 30}px) scale(${0.92 + freeSpring * 0.08})`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14}}>
                <span
                  style={{
                    padding: '5px 14px',
                    borderRadius: 99,
                    background: 'rgba(255,255,255,0.22)',
                    fontSize: 17,
                    fontWeight: 800,
                  }}
                >
                  现在 · 零门槛
                </span>
                <span
                  style={{
                    padding: '5px 14px',
                    borderRadius: 99,
                    background: '#FFD166',
                    color: THEME.ink,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  甚至可接单赚外快
                </span>
              </div>
              <div style={{fontSize: 28, fontWeight: 900}}>
                一句话直出动态表情包
              </div>
              <div style={{fontSize: 19, color: 'rgba(255,255,255,0.90)', marginTop: 6}}>
                彻底抹平门槛 · 人人表情包自由
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Hero Live Animated GIF Showcase Card */}
        <div
          style={{
            flex: 0.78,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* Decorative orbiting SVG sparkles */}
          <svg
            width="520"
            height="680"
            viewBox="0 0 520 680"
            style={{position: 'absolute', pointerEvents: 'none'}}
          >
            <circle
              cx="260"
              cy="340"
              r="245"
              fill="none"
              stroke={THEME.emerald}
              strokeOpacity="0.18"
              strokeWidth="2.5"
              strokeDasharray="10 12"
              transform={`rotate(${frame * 0.35} 260 340)`}
            />
            <circle
              cx="260"
              cy="340"
              r="210"
              fill="none"
              stroke={THEME.coral}
              strokeOpacity="0.16"
              strokeWidth="2"
              strokeDasharray="6 14"
              transform={`rotate(${-frame * 0.5} 260 340)`}
            />
          </svg>

          <div
            style={{
              position: 'relative',
              background: '#FFFFFF',
              padding: 22,
              borderRadius: 34,
              border: `2.5px solid ${THEME.borderStrong}`,
              boxShadow: '0 32px 72px rgba(20, 23, 32, 0.14)',
              opacity: stickerSpring,
              transform: `translateY(${(1 - stickerSpring) * 40 + stickerFloat}px) rotate(${interpolate(stickerSpring, [0, 1], [6, -1.5])}deg)`,
            }}
          >
            {/* Top card header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: 8,
                    background: THEME.coral,
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: 900,
                    fontFamily: THEME.fontMono,
                  }}
                >
                  GIF
                </span>
                <span style={{fontSize: 16, fontWeight: 700, color: THEME.inkMuted}}>
                  AI 实测直出效果
                </span>
              </div>
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: THEME.emerald,
                  fontFamily: THEME.fontMono,
                }}
              >
                LIVE ●
              </span>
            </div>

            {/* Real looping animated GIF */}
            <div
              style={{
                borderRadius: 22,
                overflow: 'hidden',
                border: `1.5px solid ${THEME.border}`,
              }}
            >
              <AnimatedGifPlayer frames={DEMO_GIF_FRAMES} speed={1.0} width={300} height={540} />
            </div>

            {/* Stamp: 表情包自由! */}
            {stampSpring > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  right: -46,
                  bottom: 34,
                  padding: '12px 24px',
                  borderRadius: 16,
                  background: '#FFD166',
                  border: `3px solid ${THEME.ink}`,
                  color: THEME.ink,
                  fontSize: 26,
                  fontWeight: 900,
                  boxShadow: '6px 6px 0px #141720',
                  transform: `scale(${stampSpring}) rotate(-8deg)`,
                }}
              >
                表情包自由！
              </div>
            )}
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
