import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedGifPlayer, MacWindowFrame, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_ASSET_BASE, DEMO_GIF_FRAMES} from '../assets';

const SPEED_DEMOS = [
  {label: '0.5×', tag: '慢放细品', speed: 0.5, color: THEME.cyan, soft: THEME.cyanSoft},
  {label: '1.0×', tag: '原速自然', speed: 1.0, color: THEME.emerald, soft: THEME.emeraldSoft},
  {label: '2.0×', tag: '魔性加速', speed: 2.0, color: THEME.coral, soft: THEME.coralSoft},
];

export const Scene6SpeedControl: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const rateStart = scene.cues.rate?.localStartFrame ?? 145;

  const leftSpring = spring({frame, fps, config: {damping: 16, stiffness: 150}});
  const rightHeaderSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: {damping: 16, stiffness: 165},
  });

  // Cycle highlight across 0.5x -> 1.0x -> 2.0x once narrator mentions speed adjustment
  const activeDemoIdx =
    frame < rateStart
      ? 1
      : Math.min(2, Math.floor((frame - rateStart) / 68));

  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.2);

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          gap: 44,
        }}
      >
        {/* LEFT: Real Screenshot img_4 showing 0.25x..2x speed dropdown */}
        <div
          style={{
            flex: 1.05,
            opacity: leftSpring,
            transform: `translateX(${(1 - leftSpring) * -36}px)`,
          }}
        >
          <MacWindowFrame title="ChatGPT · 动图速度调节菜单 (0.25× ~ 2×)" dark height={660}>
            <div style={{position: 'relative', width: '100%', height: '100%', background: '#090A0D'}}>
              <Img
                src={staticFile(`${DEMO_ASSET_BASE}/img_4.jpg`)}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
              {/* Animated highlight box around speed dropdown menu */}
              {frame >= rateStart - 15 && (
                <div
                  style={{
                    position: 'absolute',
                    left: '67.5%',
                    top: '27.5%',
                    width: '13%',
                    height: '62%',
                    borderRadius: 16,
                    border: `3.5px solid ${THEME.coral}`,
                    boxShadow: `0 0 ${26 * pulse}px ${THEME.coral}`,
                    opacity: interpolate(frame, [rateStart - 15, rateStart], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                  }}
                />
              )}
              <div
                style={{
                  position: 'absolute',
                  left: 20,
                  bottom: 20,
                  padding: '8px 16px',
                  borderRadius: 10,
                  background: 'rgba(20,23,32,0.85)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                保留完整图片编辑生态 · 8 档速度一键切换
              </div>
            </div>
          </MacWindowFrame>
        </div>

        {/* RIGHT: LIVE 3-Speed Side-by-Side Comparison */}
        <div style={{flex: 1.05, display: 'flex', flexDirection: 'column', gap: 22}}>
          <div
            style={{
              opacity: rightHeaderSpring,
              transform: `translateY(${(1 - rightHeaderSpring) * 18}px)`,
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: THEME.emerald,
                letterSpacing: '0.06em',
              }}
            >
              ADVANCED FEATURE 01 · 一键调速
            </div>
            <div style={{fontSize: 46, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
              0.25× 到 2× 现场倍速对比
            </div>
            <div style={{fontSize: 20, color: THEME.inkMuted, marginTop: 6}}>
              无需导出剪辑软件，直接在底部播放条切换节奏感
            </div>
          </div>

          {/* 3 Live GIF Players at 0.5x, 1.0x, 2.0x */}
          <div style={{display: 'flex', gap: 18, alignItems: 'stretch'}}>
            {SPEED_DEMOS.map((demo, idx) => {
              const cardIn = spring({
                frame: Math.max(0, frame - (20 + idx * 10)),
                fps,
                config: {damping: 15, stiffness: 165},
              });
              const isFocus = frame >= rateStart && idx === activeDemoIdx;
              return (
                <div
                  key={demo.label}
                  style={{
                    flex: 1,
                    padding: '16px 14px 18px',
                    borderRadius: 24,
                    background: '#FFFFFF',
                    border: isFocus
                      ? `3px solid ${demo.color}`
                      : `2px solid ${THEME.border}`,
                    boxShadow: isFocus
                      ? `0 22px 44px ${demo.color}2E`
                      : THEME.shadowCard,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    opacity: cardIn,
                    transform: `translateY(${(1 - cardIn) * 28 + (isFocus ? -8 : 0)}px) scale(${isFocus ? 1.03 : 1})`,
                  }}
                >
                  {/* Top speed badge */}
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 10,
                        background: demo.color,
                        color: '#FFFFFF',
                        fontSize: 20,
                        fontWeight: 900,
                        fontFamily: THEME.fontMono,
                      }}
                    >
                      {demo.label}
                    </span>
                    <span
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: demo.color,
                      }}
                    >
                      {demo.tag}
                    </span>
                  </div>

                  {/* Actual GIF playing at that exact speed! */}
                  <div
                    style={{
                      borderRadius: 16,
                      overflow: 'hidden',
                      border: `1.5px solid ${THEME.border}`,
                      background: '#FFFFFF',
                    }}
                  >
                    <AnimatedGifPlayer frames={DEMO_GIF_FRAMES} speed={demo.speed} width={196} height={350} />
                  </div>

                  {/* Live animated rhythm bar reflecting speed */}
                  <div
                    style={{
                      width: '100%',
                      height: 8,
                      borderRadius: 99,
                      background: demo.soft,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${(((frame * demo.speed * 2.2) % 100) + 100) % 100}%`,
                        height: '100%',
                        borderRadius: 99,
                        background: demo.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* All 8 supported speed ticks */}
          <div
            style={{
              padding: '14px 22px',
              borderRadius: 16,
              background: THEME.bgDark,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{fontSize: 16, fontWeight: 700, color: 'rgba(255,255,255,0.72)'}}>
              内置可选倍速：
            </span>
            <div style={{display: 'flex', gap: 10}}>
              {['0.25×', '0.5×', '0.75×', '1×', '1.25×', '1.5×', '1.75×', '2×'].map((s) => (
                <span
                  key={s}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 8,
                    background:
                      s === '0.75×' || s === '2×'
                        ? THEME.coral
                        : 'rgba(255,255,255,0.10)',
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: 800,
                    fontFamily: THEME.fontMono,
                  }}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
