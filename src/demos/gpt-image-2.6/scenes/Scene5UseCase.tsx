import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {AnimatedGifPlayer, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_GIF_FRAMES} from '../assets';

const SCENARIOS = [
  {
    icon: '🤝',
    title: '给好兄弟整活',
    desc: '传一张兄弟丑照，30 秒生成专属魔性动图发群里',
    color: THEME.coral,
    soft: THEME.coralSoft,
  },
  {
    icon: '🎭',
    title: '自制趣味小剧场',
    desc: '连续定制同一角色不同动作，轻松拍出迷你番剧',
    color: THEME.indigo,
    soft: THEME.indigoSoft,
  },
  {
    icon: '💰',
    title: '定制表情包接单',
    desc: '低成本高效率，副业接单做微信/小红书表情包',
    color: THEME.emerald,
    soft: THEME.emeraldSoft,
  },
];

export const Scene5UseCase: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const funStart = scene.cues.fun?.localStartFrame ?? 125;

  const phoneSpring = spring({frame, fps, config: {damping: 15, stiffness: 150}});
  const msg1Spring = spring({
    frame: Math.max(0, frame - 12),
    fps,
    config: {damping: 16, stiffness: 180},
  });
  const gifBubbleSpring = spring({
    frame: Math.max(0, frame - 28),
    fps,
    config: {damping: 13, stiffness: 170},
  });
  const replySpring = spring({
    frame: Math.max(0, frame - (funStart + 10)),
    fps,
    config: {damping: 14, stiffness: 180},
  });
  const stampSpring = spring({
    frame: Math.max(0, frame - (funStart + 42)),
    fps,
    config: {damping: 11, stiffness: 200},
  });

  return (
    <SceneWrapper durationInFrames={scene.durationInFrames}>
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          gap: 54,
        }}
      >
        {/* LEFT: Relatable WeChat-style Group Chat Demo */}
        <div
          style={{
            flex: 1.0,
            height: 700,
            borderRadius: 32,
            background: '#EDEDED',
            border: `2.5px solid ${THEME.borderStrong}`,
            boxShadow: THEME.shadowCard,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            opacity: phoneSpring,
            transform: `translateY(${(1 - phoneSpring) * 36}px)`,
          }}
        >
          {/* Chat Top Bar */}
          <div
            style={{
              height: 66,
              padding: '0 26px',
              background: '#F7F7F7',
              borderBottom: '1px solid rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{fontSize: 23, fontWeight: 900, color: THEME.ink}}>
              好兄弟整活群 (4)
            </span>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 99,
                background: THEME.emeraldSoft,
                color: THEME.emerald,
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              实测 GIF 发送效果
            </span>
          </div>

          {/* Chat Messages */}
          <div
            style={{
              flex: 1,
              padding: '28px 38px',
              display: 'flex',
              flexDirection: 'column',
              gap: 22,
            }}
          >
            {/* Msg 1: Friend */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                opacity: msg1Spring,
                transform: `translateY(${(1 - msg1Spring) * 18}px)`,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: '#3B82F6',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                哥
              </div>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: '4px 18px 18px 18px',
                  background: '#FFFFFF',
                  color: THEME.ink,
                  fontSize: 22,
                  fontWeight: 600,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }}
              >
                刚循环了一首神曲，太上头了！🎵
              </div>
            </div>

            {/* Msg 2: You send the LIVE AI GIF Sticker */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-end',
                gap: 14,
                opacity: gifBubbleSpring,
                transform: `scale(${0.86 + gifBubbleSpring * 0.14})`,
                transformOrigin: 'right center',
              }}
            >
              <div
                style={{
                  padding: 12,
                  borderRadius: 22,
                  background: '#FFFFFF',
                  border: `2.5px solid ${THEME.emerald}`,
                  boxShadow: '0 14px 34px rgba(16, 163, 127, 0.22)',
                  position: 'relative',
                }}
              >
                <AnimatedGifPlayer frames={DEMO_GIF_FRAMES} speed={1.0} width={180} height={328} />
                <div
                  style={{
                    position: 'absolute',
                    left: -14,
                    top: -14,
                    padding: '4px 12px',
                    borderRadius: 8,
                    background: THEME.coral,
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 900,
                    fontFamily: THEME.fontMono,
                  }}
                >
                  AI GIF
                </div>
              </div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: THEME.emerald,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                我
              </div>
            </div>

            {/* Msg 3: Friend amazed reaction */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 14,
                opacity: replySpring,
                transform: `translateY(${(1 - replySpring) * 20}px)`,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: '#F97316',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                铁
              </div>
              <div
                style={{
                  padding: '14px 20px',
                  borderRadius: '4px 18px 18px 18px',
                  background: '#FFFFFF',
                  color: THEME.ink,
                  fontSize: 22,
                  fontWeight: 700,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }}
              >
                哈哈哈这也太魔性丝滑了！快用我照片做一张 😂🔥
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Creative Scenarios & Meme Freedom Verdict */}
        <div style={{flex: 1.05, display: 'flex', flexDirection: 'column', gap: 22}}>
          <div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: THEME.coral,
                letterSpacing: '0.06em',
              }}
            >
              CREATIVE PLAYGROUND · 创意玩法
            </div>
            <div style={{fontSize: 48, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
              自然又魔性，玩法彻底打开
            </div>
          </div>

          <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
            {SCENARIOS.map((item, idx) => {
              const s = spring({
                frame: Math.max(0, frame - (funStart - 30 + idx * 16)),
                fps,
                config: {damping: 15, stiffness: 165},
              });
              return (
                <div
                  key={item.title}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: '22px 24px',
                    borderRadius: 22,
                    background: '#FFFFFF',
                    border: `2px solid ${item.color}38`,
                    boxShadow: THEME.shadowCard,
                    opacity: s,
                    transform: `translateX(${(1 - s) * 34}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: 18,
                      background: item.soft,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 34,
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{fontSize: 27, fontWeight: 900, color: THEME.ink}}>
                      {item.title}
                    </div>
                    <div style={{fontSize: 19, color: THEME.inkMuted, marginTop: 4}}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Punchline Banner */}
          <div
            style={{
              marginTop: 6,
              padding: '20px 28px',
              borderRadius: 20,
              background: '#FFD166',
              border: `3px solid ${THEME.ink}`,
              boxShadow: '7px 7px 0px #141720',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: stampSpring,
              transform: `scale(${0.88 + stampSpring * 0.12})`,
            }}
          >
            <span style={{fontSize: 30, fontWeight: 900, color: THEME.ink}}>
              🎉 真正实现：人人表情包自由！
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 10,
                background: THEME.ink,
                color: '#FFFFFF',
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              效果超出预期
            </span>
          </div>
        </div>
      </div>
    </SceneWrapper>
  );
};
