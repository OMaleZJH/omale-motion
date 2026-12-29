import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedGifPlayer, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_GIF_FRAMES} from '../assets';

const RECAP_PILLS = [
  {icon: '🆓', title: '免费直出 GIF', sub: '官网对话即用', color: THEME.emerald},
  {icon: '📋', title: '5 步万能公式', sub: '形象·动作·文字·风格·比例', color: THEME.coral},
  {icon: '⚡', title: '丝滑且高效', sub: '多帧无缝连播', color: THEME.indigo},
  {icon: '🎬', title: '调速 + 单帧修', sub: '0.25×~2× · 局部精修', color: THEME.amber},
];

export const Scene8Outro: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const ctaStart = scene.cues.cta?.localStartFrame ?? 175;

  const titleSpring = spring({frame, fps, config: {damping: 15, stiffness: 155}});
  const centerSpring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: {damping: 14, stiffness: 145},
  });
  const ctaSpring = spring({
    frame: Math.max(0, frame - ctaStart),
    fps,
    config: {damping: 12, stiffness: 185},
  });
  const floatY = Math.sin(frame * 0.09) * 6;

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 8,
          paddingBottom: 6,
        }}
      >
        {/* TOP SUMMARY HEADLINE */}
        <div
          style={{
            textAlign: 'center',
            opacity: titleSpring,
            transform: `translateY(${(1 - titleSpring) * 24}px)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 20px',
              borderRadius: 999,
              background: THEME.ink,
              color: '#FFFFFF',
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: '0.06em',
            }}
          >
            SUMMARY · AI 创作零门槛时代
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 58,
              fontWeight: 900,
              color: THEME.ink,
              letterSpacing: '-0.01em',
            }}
          >
            告别高门槛修图软件 ·{' '}
            <span style={{color: THEME.emerald}}>和 AI 对话释放创意</span>
          </div>
        </div>

        {/* CENTER SHOWCASE: 2 Recap Cards | Live Bouncing GIF | 2 Recap Cards */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 36,
          }}
        >
          {/* Left 2 recap pills */}
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20}}>
            {RECAP_PILLS.slice(0, 2).map((item, i) => {
              const s = spring({
                frame: Math.max(0, frame - (16 + i * 10)),
                fps,
                config: {damping: 15, stiffness: 165},
              });
              return (
                <div
                  key={item.title}
                  style={{
                    padding: '24px 26px',
                    borderRadius: 24,
                    background: '#FFFFFF',
                    border: `2px solid ${item.color}44`,
                    boxShadow: THEME.shadowCard,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    opacity: s,
                    transform: `translateX(${(1 - s) * -32}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 16,
                      background: `${item.color}18`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 32,
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{fontSize: 27, fontWeight: 900, color: THEME.ink}}>
                      {item.title}
                    </div>
                    <div style={{fontSize: 18, color: THEME.inkMuted, marginTop: 4}}>
                      {item.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center Hero Live GIF */}
          <div
            style={{
              padding: 16,
              borderRadius: 30,
              background: '#FFFFFF',
              border: `3px solid ${THEME.ink}`,
              boxShadow: '10px 10px 0px #141720',
              opacity: centerSpring,
              transform: `scale(${0.86 + centerSpring * 0.14}) translateY(${floatY}px)`,
            }}
          >
            <div style={{borderRadius: 18, overflow: 'hidden'}}>
              <AnimatedGifPlayer frames={DEMO_GIF_FRAMES} speed={1.15} width={220} height={396} />
            </div>
          </div>

          {/* Right 2 recap pills */}
          <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20}}>
            {RECAP_PILLS.slice(2, 4).map((item, i) => {
              const s = spring({
                frame: Math.max(0, frame - (24 + i * 10)),
                fps,
                config: {damping: 15, stiffness: 165},
              });
              return (
                <div
                  key={item.title}
                  style={{
                    padding: '24px 26px',
                    borderRadius: 24,
                    background: '#FFFFFF',
                    border: `2px solid ${item.color}44`,
                    boxShadow: THEME.shadowCard,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    opacity: s,
                    transform: `translateX(${(1 - s) * 32}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 16,
                      background: `${item.color}18`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 32,
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{fontSize: 27, fontWeight: 900, color: THEME.ink}}>
                      {item.title}
                    </div>
                    <div style={{fontSize: 18, color: THEME.inkMuted, marginTop: 4}}>
                      {item.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM CTA BAR */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '16px 52px',
            borderRadius: 999,
            background: '#FFD166',
            border: `3px solid ${THEME.ink}`,
            color: THEME.ink,
            boxShadow: '6px 6px 0px #141720',
            marginBottom: 14,
            opacity: ctaSpring,
            transform: `translateY(${(1 - ctaSpring) * 26}px) scale(${0.92 + ctaSpring * 0.08})`,
          }}
        >
          <span style={{fontSize: 24, fontWeight: 900, color: THEME.ink}}>👍 点赞</span>
          <span style={{opacity: 0.4}}>·</span>
          <span style={{fontSize: 24, fontWeight: 900, color: THEME.ink}}>⭐ 收藏</span>
          <span style={{opacity: 0.4}}>·</span>
          <span style={{fontSize: 24, fontWeight: 900, color: THEME.ink}}>➕ 关注</span>
          <span style={{opacity: 0.4}}>|</span>
          <span style={{fontSize: 23, fontWeight: 900, color: THEME.coral}}>
            快去给好兄弟整活！我们下期再见
          </span>
        </div>
      </div>
    </SceneWrapper>
  );
};
