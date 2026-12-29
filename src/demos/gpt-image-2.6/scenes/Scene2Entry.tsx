import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedCursor, MacWindowFrame, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_ASSET_BASE} from '../assets';

export const Scene2Entry: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const freeStart = scene.cues.free?.localStartFrame ?? 140;

  const winSpring = spring({frame, fps, config: {damping: 16, stiffness: 150}});
  const card1Spring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: {damping: 16, stiffness: 165},
  });
  const card2Spring = spring({
    frame: Math.max(0, frame - freeStart),
    fps,
    config: {damping: 14, stiffness: 160},
  });
  const badgePop = spring({
    frame: Math.max(0, frame - (freeStart + 14)),
    fps,
    config: {damping: 11, stiffness: 210},
  });

  // Animated cursor glides onto "创建图像" button inside the screenshot
  const cursorMove = interpolate(frame, [28, 72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
  const cm = easeOutCubic(cursorMove);
  const cursorX = interpolate(cm, [0, 1], [760, 328]);
  const cursorY = interpolate(cm, [0, 1], [150, 384]);
  const clickProgress = interpolate(frame, [74, 96], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isClicking = frame >= 74 && frame <= 82;

  // Gentle zoom onto the ChatGPT menu after cursor clicks
  const zoomScale = interpolate(frame, [76, 120], [1, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const pulseGlow = 0.55 + 0.45 * Math.sin(frame * 0.16);

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          gap: 52,
        }}
      >
        {/* LEFT: Real ChatGPT Screenshot in sleek MacWindowFrame */}
        <div
          style={{
            flex: 1.45,
            opacity: winSpring,
            transform: `translateX(${(1 - winSpring) * -40}px) scale(${0.95 + winSpring * 0.05})`,
          }}
        >
          <MacWindowFrame title="https://chatgpt.com" dark height={680}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                background: '#0A0B0E',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  transform: `scale(${zoomScale})`,
                  transformOrigin: '36% 60%',
                }}
              >
                <Img
                  src={staticFile(`${DEMO_ASSET_BASE}/img_1.jpg`)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
                {/* Glowing Emerald Focus Box around 「创建图像」 */}
                {frame >= 65 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '8.6%',
                      top: '57.6%',
                      width: '31.5%',
                      height: '8.6%',
                      borderRadius: 12,
                      border: `3.5px solid ${THEME.emerald}`,
                      boxShadow: `0 0 ${24 * pulseGlow}px ${THEME.emerald}, inset 0 0 18px ${THEME.emerald}33`,
                      opacity: interpolate(frame, [65, 78], [0, 1], {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                      }),
                    }}
                  />
                )}
              </div>

              <AnimatedCursor
                x={cursorX}
                y={cursorY}
                clicking={isClicking}
                clickProgress={clickProgress}
                opacity={interpolate(frame, [22, 30], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })}
              />

              {/* Bottom caption tag inside window */}
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  bottom: 22,
                  padding: '8px 16px',
                  borderRadius: 10,
                  background: 'rgba(16, 163, 127, 0.92)',
                  color: '#FFFFFF',
                  fontSize: 16,
                  fontWeight: 800,
                }}
              >
                实拍入口界面 · 点击「创建图像」
              </div>
            </div>
          </MacWindowFrame>
        </div>

        {/* RIGHT: Editorial Quick-Start Callout Cards */}
        <div style={{flex: 0.9, display: 'flex', flexDirection: 'column', gap: 26}}>
          <div>
            <div
              style={{
                fontSize: 19,
                fontWeight: 800,
                color: THEME.emerald,
                letterSpacing: '0.06em',
                marginBottom: 8,
              }}
            >
              QUICK START · 上手方式
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.15,
                color: THEME.ink,
              }}
            >
              零插件安装
              <br />
              网页直接就能用
            </div>
          </div>

          {/* Step 1 Card */}
          <div
            style={{
              padding: '26px 28px',
              borderRadius: 24,
              background: '#FFFFFF',
              border: `2px solid ${THEME.border}`,
              boxShadow: THEME.shadowCard,
              opacity: card1Spring,
              transform: `translateY(${(1 - card1Spring) * 28}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: THEME.ink,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 900,
                  fontFamily: THEME.fontMono,
                }}
              >
                01
              </div>
              <div style={{fontSize: 28, fontWeight: 900, color: THEME.ink}}>
                打开 ChatGPT 官网
              </div>
            </div>
            <div style={{fontSize: 21, color: THEME.inkMuted, lineHeight: 1.5}}>
              在聊天对话框下方点击 <strong style={{color: THEME.ink}}>「+」</strong> 菜单，直接选择{' '}
              <strong style={{color: THEME.emerald}}>「创建图像」</strong> 即可进入。
            </div>
          </div>

          {/* Step 2 Card: Free Tier Highlight */}
          <div
            style={{
              position: 'relative',
              padding: '28px 28px',
              borderRadius: 24,
              background: 'linear-gradient(135deg, #10A37F 0%, #0A7E62 100%)',
              color: '#FFFFFF',
              boxShadow: '0 24px 54px rgba(16, 163, 127, 0.28)',
              opacity: card2Spring,
              transform: `translateY(${(1 - card2Spring) * 32}px) scale(${0.94 + card2Spring * 0.06})`,
            }}
          >
            {/* Floating FREE Badge */}
            <div
              style={{
                position: 'absolute',
                top: -18,
                right: 22,
                padding: '7px 18px',
                borderRadius: 99,
                background: '#FFD166',
                color: THEME.ink,
                border: `2.5px solid ${THEME.ink}`,
                fontSize: 18,
                fontWeight: 900,
                boxShadow: '4px 4px 0px #141720',
                transform: `scale(${badgePop}) rotate(4deg)`,
              }}
            >
              FREE · 免费可用！
            </div>

            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.22)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 900,
                  fontFamily: THEME.fontMono,
                }}
              >
                02
              </div>
              <div style={{fontSize: 28, fontWeight: 900}}>
                免费用户直接畅玩
              </div>
            </div>
            <div style={{fontSize: 20, color: 'rgba(255,255,255,0.92)', lineHeight: 1.5}}>
              不需要强行开会员就能体验 GIF 动图生成！
            </div>

            {/* Token heads-up pill */}
            <div
              style={{
                marginTop: 16,
                padding: '10px 16px',
                borderRadius: 12,
                background: 'rgba(20, 23, 32, 0.24)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 17,
                fontWeight: 700,
                color: '#FEF3C7',
              }}
            >
              <span>⚡</span>
              <span>友情提示：动图生成相对比较消耗 Token 额度</span>
            </div>
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
