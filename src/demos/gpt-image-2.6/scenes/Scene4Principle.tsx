import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedGifPlayer, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_GIF_FRAMES} from '../assets';

const FRAME_LABELS = [
  'F01 起势',
  'F02 闭眼',
  'F03 蓄力',
  'F04 跃起',
  'F05 晃头',
  'F06 甩尾',
  'F07 落地',
  'F08 衔接',
];

export const Scene4Principle: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const worryStart = scene.cues.worry?.localStartFrame ?? 135;
  const revealStart = scene.cues.reveal?.localStartFrame ?? 250;
  const speedStart = scene.cues.speed?.localStartFrame ?? 390;

  const isRevealed = frame >= revealStart;

  const headerSpring = spring({frame, fps, config: {damping: 16, stiffness: 160}});
  const revealSpring = spring({
    frame: Math.max(0, frame - revealStart),
    fps,
    config: {damping: 13, stiffness: 170},
  });
  const speedSpring = spring({
    frame: Math.max(0, frame - speedStart),
    fps,
    config: {damping: 14, stiffness: 165},
  });

  // Before reveal: slow stuttering frame scan (1.6 fps); after reveal: silky smooth native playback (5.3 fps)
  const activeFrameIdx = isRevealed
    ? Math.floor(((frame - revealStart) / fps) * 5.26) % DEMO_GIF_FRAMES.length
    : Math.floor((frame / fps) * 1.6) % DEMO_GIF_FRAMES.length;

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          gap: 24,
        }}
      >
        {/* TOP HEADER ROW */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: headerSpring,
            transform: `translateY(${(1 - headerSpring) * 16}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: isRevealed ? THEME.emerald : THEME.coral,
                letterSpacing: '0.06em',
              }}
            >
              HOW IT WORKS · 底层原理科普
            </div>
            <div style={{fontSize: 44, fontWeight: 900, color: THEME.ink, marginTop: 2}}>
              静态多帧序列 → 如何变成丝滑 GIF？
            </div>
          </div>

          {/* Dynamic Plot-Twist Pill */}
          <div
            style={{
              padding: '13px 26px',
              borderRadius: 16,
              background: isRevealed ? THEME.emerald : THEME.coralSoft,
              border: `2px solid ${isRevealed ? THEME.emerald : THEME.coral}`,
              color: isRevealed ? '#FFFFFF' : THEME.coral,
              fontSize: 22,
              fontWeight: 900,
              boxShadow: isRevealed
                ? '0 14px 32px rgba(16,163,127,0.28)'
                : '0 8px 20px rgba(255,90,54,0.12)',
              transform: `scale(${isRevealed ? 0.94 + revealSpring * 0.06 : 1})`,
            }}
          >
            {isRevealed
              ? '✅ 实测大反转：极其丝滑，肉眼难辨拼接！'
              : '🤔 预期质疑：多张静图拼接 = 卡顿 + 超慢？'}
          </div>
        </div>

        {/* MAIN EXPLAINER PIPELINE DIAGRAM */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 28,
          }}
        >
          {/* LEFT PANEL: Exploded Multi-Frame Sprite Grid (Real Extracted Frames!) */}
          <div
            style={{
              flex: 1.48,
              height: '100%',
              padding: '24px 26px',
              borderRadius: 28,
              background: '#FFFFFF',
              border: `2px solid ${isRevealed ? THEME.emerald + '55' : THEME.borderStrong}`,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <span
                  style={{
                    padding: '5px 12px',
                    borderRadius: 8,
                    background: THEME.ink,
                    color: '#FFFFFF',
                    fontSize: 15,
                    fontWeight: 800,
                    fontFamily: THEME.fontMono,
                  }}
                >
                  SPRITE GRID
                </span>
                <span style={{fontSize: 21, fontWeight: 800, color: THEME.ink}}>
                  AI 一次性生成连贯序列帧（逐帧拆解实拍）
                </span>
              </div>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 800,
                  color: isRevealed ? THEME.emerald : THEME.coral,
                  fontFamily: THEME.fontMono,
                }}
              >
                PLAYHEAD: FRAME 0{activeFrameIdx + 1} / 08
              </span>
            </div>

            {/* 4 x 2 Grid of Real GIF Frames */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 16,
                marginTop: 14,
                flex: 1,
                alignItems: 'center',
              }}
            >
              {DEMO_GIF_FRAMES.map((p, idx) => {
                const isActive = idx === activeFrameIdx;
                const cardIn = spring({
                  frame: Math.max(0, frame - (8 + idx * 4)),
                  fps,
                  config: {damping: 16, stiffness: 170},
                });
                return (
                  <div
                    key={p}
                    style={{
                      position: 'relative',
                      borderRadius: 16,
                      padding: 8,
                      background: isActive
                        ? isRevealed
                          ? THEME.emeraldSoft
                          : THEME.coralSoft
                        : '#F8F9FB',
                      border: isActive
                        ? `3px solid ${isRevealed ? THEME.emerald : THEME.coral}`
                        : `1.5px solid ${THEME.border}`,
                      boxShadow: isActive
                        ? `0 10px 24px ${isRevealed ? THEME.emerald : THEME.coral}30`
                        : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      opacity: cardIn,
                      transform: `scale(${(0.92 + cardIn * 0.08) * (isActive ? 1.04 : 1)})`,
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: 210,
                        borderRadius: 10,
                        overflow: 'hidden',
                        background: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Img
                        src={staticFile(p)}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                        }}
                      />
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        fontSize: 15,
                        fontWeight: 800,
                        color: isActive
                          ? isRevealed
                            ? THEME.emerald
                            : THEME.coral
                          : THEME.inkMuted,
                        fontFamily: THEME.fontMono,
                      }}
                    >
                      {FRAME_LABELS[idx]}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Skepticism overlay banner during worry cue */}
            {frame >= worryStart && !isRevealed && (
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '52%',
                  transform: `translate(-50%, -50%) rotate(-3deg) scale(${spring({
                    frame: frame - worryStart,
                    fps,
                    config: {damping: 12, stiffness: 190},
                  })})`,
                  padding: '18px 34px',
                  borderRadius: 20,
                  background: 'rgba(20, 23, 32, 0.92)',
                  border: `3px solid ${THEME.coral}`,
                  color: '#FFFFFF',
                  fontSize: 28,
                  fontWeight: 900,
                  boxShadow: '0 24px 50px rgba(0,0,0,0.34)',
                  whiteSpace: 'nowrap',
                }}
              >
                ⚠️ 担心：画面卡顿 + 等到天荒地老？
              </div>
            )}
          </div>

          {/* CENTER ANIMATED FLOW CONNECTOR */}
          <div
            style={{
              width: 96,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <svg width="88" height="88" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r="38"
                fill={isRevealed ? THEME.emerald : THEME.ink}
              />
              <path
                d="M28 44 H58 M48 33 L59 44 L48 55"
                stroke="#FFFFFF"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
            <div
              style={{
                fontSize: 16,
                fontWeight: 900,
                color: isRevealed ? THEME.emerald : THEME.inkMuted,
                textAlign: 'center',
                lineHeight: 1.35,
                whiteSpace: 'pre-line',
              }}
            >
              {isRevealed ? '高速无缝\n循环播放' : '逐帧拼接\n连续播放'}
            </div>
          </div>

          {/* RIGHT PANEL: Synchronized Live Assembled GIF + Speed/Smoothness Verdict Cards */}
          <div
            style={{
              flex: 0.92,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            {/* Synchronized GIF Preview */}
            <div
              style={{
                flex: 1,
                padding: 20,
                borderRadius: 28,
                background: THEME.bgDark,
                border: `2.5px solid ${isRevealed ? THEME.emerald : 'rgba(255,255,255,0.14)'}`,
                boxShadow: THEME.shadowDark,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
              }}
            >
              <div
                style={{
                  borderRadius: 18,
                  overflow: 'hidden',
                  background: '#FFFFFF',
                  padding: 6,
                  flexShrink: 0,
                }}
              >
                <AnimatedGifPlayer
                  frames={DEMO_GIF_FRAMES}
                  fixedFrameIndex={activeFrameIdx}
                  width={205}
                  height={375}
                />
              </div>

              <div style={{flex: 1, color: '#FFFFFF', display: 'flex', flexDirection: 'column', gap: 14}}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignSelf: 'flex-start',
                    padding: '5px 12px',
                    borderRadius: 8,
                    background: isRevealed ? THEME.emerald : THEME.coral,
                    fontSize: 14,
                    fontWeight: 900,
                    fontFamily: THEME.fontMono,
                  }}
                >
                  {isRevealed ? 'SILKY SMOOTH' : 'STEP PREVIEW'}
                </div>
                <div style={{fontSize: 28, fontWeight: 900, lineHeight: 1.22}}>
                  {isRevealed ? '帧间过渡极其自然' : '同步对应左侧单帧'}
                </div>
                <div style={{fontSize: 17, color: 'rgba(255,255,255,0.75)', lineHeight: 1.48}}>
                  {isRevealed
                    ? '头部摆动、耳机高光与尾巴摇晃高度一致，首尾无缝闭环。'
                    : '左侧当前高亮第 0' + (activeFrameIdx + 1) + ' 帧，右侧同步合成输出。'}
                </div>
                {/* Animated mini filmstrip indicator */}
                <div style={{display: 'flex', gap: 5, marginTop: 4}}>
                  {DEMO_GIF_FRAMES.map((_, i) => (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: 8,
                        borderRadius: 4,
                        background:
                          i === activeFrameIdx
                            ? isRevealed
                              ? THEME.emerald
                              : THEME.coral
                            : 'rgba(255,255,255,0.18)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom 2 Proof Metric Cards */}
            <div style={{display: 'flex', gap: 16}}>
              <div
                style={{
                  flex: 1,
                  padding: '18px 20px',
                  borderRadius: 20,
                  background: THEME.emeraldSoft,
                  border: `2px solid ${THEME.emerald}55`,
                  opacity: interpolate(revealSpring, [0, 1], [0.25, 1]),
                  transform: `translateY(${(1 - revealSpring) * 18}px)`,
                }}
              >
                <div style={{fontSize: 15, fontWeight: 800, color: THEME.emerald}}>
                  视觉连贯度
                </div>
                <div style={{fontSize: 27, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
                  肉眼难辨拼接
                </div>
              </div>

              <div
                style={{
                  flex: 1,
                  padding: '18px 20px',
                  borderRadius: 20,
                  background: THEME.coralSoft,
                  border: `2px solid ${THEME.coral}55`,
                  opacity: interpolate(speedSpring, [0, 1], [0.25, 1]),
                  transform: `translateY(${(1 - speedSpring) * 18}px)`,
                }}
              >
                <div style={{fontSize: 15, fontWeight: 800, color: THEME.coral}}>
                  实测生成耗时
                </div>
                <div style={{fontSize: 27, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
                  ≈ 1 张静图甚至更快
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
