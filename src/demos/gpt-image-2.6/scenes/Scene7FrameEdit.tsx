import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MacWindowFrame, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_ASSET_BASE, DEMO_GIF_FRAMES} from '../assets';

export const Scene7FrameEdit: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const modifyStart = scene.cues.modify?.localStartFrame ?? 150;

  const leftSpring = spring({frame, fps, config: {damping: 16, stiffness: 150}});
  const step1Spring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: {damping: 16, stiffness: 170},
  });
  const step2Spring = spring({
    frame: Math.max(0, frame - 64),
    fps,
    config: {damping: 16, stiffness: 170},
  });
  const step3Spring = spring({
    frame: Math.max(0, frame - modifyStart),
    fps,
    config: {damping: 14, stiffness: 175},
  });

  // Live typing "字小一点" + shrinking preview animation
  const promptText = '字小一点';
  const typedCount =
    frame >= modifyStart + 4
      ? Math.min(promptText.length, Math.floor((frame - (modifyStart + 4)) / 5))
      : 0;
  const shrinkProgress = interpolate(
    frame,
    [modifyStart + 28, modifyStart + 50],
    [0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  const donePop = spring({
    frame: Math.max(0, frame - (modifyStart + 50)),
    fps,
    config: {damping: 12, stiffness: 200},
  });

  const pinPulse = 0.55 + 0.45 * Math.sin(frame * 0.22);

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          gap: 46,
        }}
      >
        {/* LEFT: Real Screenshot img_5 showing Pin 1 "字小一点" + Frame Filmstrip */}
        <div
          style={{
            flex: 1.08,
            opacity: leftSpring,
            transform: `translateX(${(1 - leftSpring) * -36}px)`,
          }}
        >
          <MacWindowFrame title="ChatGPT · 单帧精准局部编辑实拍" dark height={660}>
            <div style={{position: 'relative', width: '100%', height: '100%', background: '#090A0D'}}>
              <Img
                src={staticFile(`${DEMO_ASSET_BASE}/img_5.jpg`)}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
              {/* Highlight bottom filmstrip selected frame */}
              {frame >= 52 && (
                <div
                  style={{
                    position: 'absolute',
                    left: '31.9%',
                    bottom: '4.6%',
                    width: '5.9%',
                    height: '8.4%',
                    borderRadius: 9,
                    border: `3.5px solid ${THEME.emerald}`,
                    boxShadow: `0 0 ${20 * pinPulse}px ${THEME.emerald}`,
                  }}
                />
              )}
              {/* Highlight Pin 1 + "字小一点" bubble */}
              {frame >= modifyStart && (
                <div
                  style={{
                    position: 'absolute',
                    left: '44.4%',
                    top: '6.8%',
                    width: '40.0%',
                    height: '10.6%',
                    borderRadius: 18,
                    border: `3.5px solid ${THEME.indigo}`,
                    boxShadow: `0 0 ${24 * pinPulse}px ${THEME.indigo}`,
                  }}
                />
              )}
            </div>
          </MacWindowFrame>
        </div>

        {/* RIGHT: 3-Step Single-Frame Editing Breakdown + Interactive Shrink Preview */}
        <div style={{flex: 0.96, display: 'flex', flexDirection: 'column', gap: 18}}>
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: THEME.indigo,
                letterSpacing: '0.06em',
              }}
            >
              ADVANCED FEATURE 02 · 单帧精修
            </div>
            <div style={{fontSize: 44, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
              哪帧不满意，就改哪一帧
            </div>
          </div>

          {/* Step 1 */}
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 20,
              background: '#FFFFFF',
              border: `2px solid ${THEME.border}`,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              opacity: step1Spring,
              transform: `translateY(${(1 - step1Spring) * 22}px)`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: THEME.ink,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 22,
                fontWeight: 900,
                fontFamily: THEME.fontMono,
                flexShrink: 0,
              }}
            >
              01
            </div>
            <div>
              <div style={{fontSize: 25, fontWeight: 900, color: THEME.ink}}>
                点击右下角「编辑」按钮
              </div>
              <div style={{fontSize: 18, color: THEME.inkMuted, marginTop: 3}}>
                无需重新生成整张动图，直接进入逐帧修图模式
              </div>
            </div>
          </div>

          {/* Step 2: Interactive Mini Filmstrip */}
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 20,
              background: '#FFFFFF',
              border: `2px solid ${THEME.emerald}55`,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: step2Spring,
              transform: `translateY(${(1 - step2Spring) * 22}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: THEME.emerald,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: THEME.fontMono,
                  flexShrink: 0,
                }}
              >
                02
              </div>
              <div>
                <div style={{fontSize: 25, fontWeight: 900, color: THEME.ink}}>
                  在底部胶片条选中目标帧
                </div>
                <div style={{fontSize: 18, color: THEME.inkMuted, marginTop: 3}}>
                  所有生成帧一字排开，精准点选要修改的那一帧
                </div>
              </div>
            </div>

            {/* Mini filmstrip */}
            <div
              style={{
                display: 'flex',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 14,
                background: THEME.bgDark,
                alignItems: 'center',
              }}
            >
              {DEMO_GIF_FRAMES.map((p, idx) => {
                const selected = idx === 1;
                return (
                  <div
                    key={p}
                    style={{
                      flex: 1,
                      height: 62,
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: '#FFFFFF',
                      border: selected
                        ? `3px solid ${THEME.emerald}`
                        : '1.5px solid rgba(255,255,255,0.18)',
                      opacity: selected ? 1 : 0.45,
                      transform: selected ? 'scale(1.12)' : 'scale(1)',
                    }}
                  >
                    <Img
                      src={staticFile(p)}
                      style={{width: '100%', height: '100%', objectFit: 'cover'}}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Live Pin + Prompt Edit Micro-Simulation */}
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 20,
              background: 'linear-gradient(135deg, #5B5CE6 0%, #4344C7 100%)',
              color: '#FFFFFF',
              boxShadow: '0 22px 46px rgba(91, 92, 230, 0.28)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              opacity: step3Spring,
              transform: `translateY(${(1 - step3Spring) * 24}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  fontFamily: THEME.fontMono,
                  flexShrink: 0,
                }}
              >
                03
              </div>
              <div>
                <div style={{fontSize: 25, fontWeight: 900}}>
                  点选画面位置 · 输入修改指令
                </div>
                <div style={{fontSize: 17, color: 'rgba(255,255,255,0.86)', marginTop: 2}}>
                  哪里不对点哪里，AI 精准局部重绘该帧
                </div>
              </div>
            </div>

            {/* Simulated Pin Input + Live Result */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 14,
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(15, 18, 30, 0.45)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: '#3B82F6',
                    color: '#FFFFFF',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 15,
                    fontWeight: 900,
                  }}
                >
                  1
                </span>
                <span style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF', minWidth: 110}}>
                  {promptText.slice(0, typedCount)}
                  <span style={{opacity: frame % 16 < 8 ? 1 : 0}}>|</span>
                </span>
              </div>

              <span style={{fontSize: 20, opacity: 0.7}}>→</span>

              {/* Visual "好听" shrinking live */}
              <div
                style={{
                  padding: '6px 18px',
                  borderRadius: 10,
                  background: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  minWidth: 185,
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    fontSize: interpolate(shrinkProgress, [0, 1], [34, 21]),
                    fontWeight: 900,
                    color: '#F59E0B',
                    WebkitTextStroke: '1.2px #92400E',
                    lineHeight: 1.1,
                  }}
                >
                  好听
                </span>
                {donePop > 0.05 && (
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 6,
                      background: THEME.emerald,
                      color: '#FFFFFF',
                      fontSize: 13,
                      fontWeight: 900,
                      transform: `scale(${donePop})`,
                    }}
                  >
                    ✓ 已微调
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
