import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {MacWindowFrame, SceneWrapper, THEME, TimelineScene} from '../../../core';
import {DEMO_ASSET_BASE} from '../assets';

const STEPS = [
  {
    cue: 'step1',
    num: '01',
    title: '定形象',
    desc: '直接写“根据我上传的这张图片的形象”，锁死角色一致性',
    tag: '人物一致',
    color: THEME.coral,
    soft: THEME.coralSoft,
  },
  {
    cue: 'step2',
    num: '02',
    title: '写动作',
    desc: '详细描述连贯动作，如“听歌扭头蹦蹦跳跳、尾巴摇晃再循环”',
    tag: '动作轨迹',
    color: THEME.emerald,
    soft: THEME.emeraldSoft,
  },
  {
    cue: 'step3',
    num: '03',
    title: '配文字',
    desc: '明确画面梗字与样式，例如“上方配黄色描边大字「好听」”',
    tag: '爆梗文案',
    color: THEME.amber,
    soft: THEME.amberSoft,
  },
  {
    cue: 'step4',
    num: '04',
    title: '选风格',
    desc: 'Q版 · 3D · 简笔风 · 手绘风 等视觉画风自由切换',
    tag: '百变画风',
    color: THEME.indigo,
    soft: THEME.indigoSoft,
  },
  {
    cue: 'step5',
    num: '05',
    title: '定比例',
    desc: '指定 1:1 / 9:16 等构图比例，点击发送一键生成！',
    tag: '一键出图',
    color: THEME.cyan,
    soft: THEME.cyanSoft,
  },
];

export const Scene3Formula: React.FC<{scene: TimelineScene}> = ({scene}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const leftSpring = spring({frame, fps, config: {damping: 16, stiffness: 155}});
  const step5Start = scene.cues.step5?.localStartFrame ?? 480;

  // Determine which step is currently active based on exact TTS cues
  let activeStepIdx = -1;
  STEPS.forEach((st, idx) => {
    const c = scene.cues[st.cue];
    if (c && frame >= c.localStartFrame - 4) {
      activeStepIdx = idx;
    }
  });

  const sendPulse =
    frame >= step5Start + 35
      ? 1 + 0.14 * Math.sin((frame - step5Start) * 0.35)
      : 1;

  // Continuous per-frame micro-motion so no span between two cues ever goes fully static.
  // 1) traveling light band across cards / pills, 2) slow idle float, 3) scan line in screenshot
  const bandOffset = (frame * 2.6) % 220;
  const scanY = (frame * 0.85) % 100;
  const idlePhase = frame * 0.062;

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
        {/* LEFT COLUMN: Real Screenshot of Upload + Prompt Composer */}
        <div
          style={{
            flex: 1.04,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            opacity: leftSpring,
            transform: `translateY(${(1 - leftSpring) * 28}px)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: THEME.indigo,
                  letterSpacing: '0.06em',
                }}
              >
                PROMPT FORMULA · 实战示范
              </div>
              <div style={{fontSize: 42, fontWeight: 900, color: THEME.ink, marginTop: 4}}>
                上传画像 + 填入公式
              </div>
            </div>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 12,
                background: THEME.amberSoft,
                border: `1.5px solid ${THEME.amber}55`,
                color: '#B45309',
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              💡 甚至可传好兄弟照片
            </div>
          </div>

          <MacWindowFrame title="ChatGPT · 创建图像 Prompt 实拍" dark height={480}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                background: '#0C0D10',
              }}
            >
              <Img
                src={staticFile(`${DEMO_ASSET_BASE}/img_2.jpg`)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              {/* Highlight ring over uploaded reference image */}
              <div
                style={{
                  position: 'absolute',
                  left: '8.5%',
                  top: '26.2%',
                  width: '16.8%',
                  height: '30.5%',
                  borderRadius: 16,
                  border: `3px solid ${activeStepIdx === 0 ? THEME.coral : 'rgba(255,255,255,0.22)'}`,
                  boxShadow:
                    activeStepIdx === 0
                      ? `0 0 ${18 + 8 * Math.sin(idlePhase * 1.4)}px ${THEME.coral}`
                      : 'none',
                  transform: `scale(${1 + 0.014 * Math.sin(idlePhase * 1.7)})`,
                }}
              />
              {/* Continuous scan line sweeping over the screenshot to keep the frame alive */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: `${scanY}%`,
                  width: '100%',
                  height: 2,
                  background:
                    'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.30) 35%, rgba(16,163,127,0.42) 50%, rgba(255,255,255,0.30) 65%, rgba(255,255,255,0) 100%)',
                  opacity: 0.48,
                }}
              />
              {/* Soft bottom-edge light bloom that breathes with the frame counter */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  bottom: 0,
                  width: '100%',
                  height: 64,
                  background: `linear-gradient(0deg, rgba(12,13,16,0.34) 0%, rgba(12,13,16,0) 100%)`,
                  opacity: 0.72 + 0.18 * Math.sin(idlePhase * 0.9),
                }}
              />
              {/* Highlight pulse over Send Arrow on Step 5 */}
              {frame >= step5Start + 25 && (
                <div
                  style={{
                    position: 'absolute',
                    right: '8.3%',
                    bottom: '13.5%',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    border: `4px solid ${THEME.cyan}`,
                    boxShadow: `0 0 24px ${THEME.cyan}`,
                    transform: `scale(${sendPulse})`,
                  }}
                />
              )}
            </div>
          </MacWindowFrame>

          {/* Formula live assembly pill strip */}
          <div
            style={{
              padding: '16px 22px',
              borderRadius: 18,
              background: '#FFFFFF',
              border: `1.5px solid ${THEME.border}`,
              boxShadow: THEME.shadowCard,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span style={{fontSize: 17, fontWeight: 800, color: THEME.inkMuted}}>
              已装配要素：
            </span>
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              {STEPS.map((st, idx) => {
                const unlocked = idx <= activeStepIdx;
                return (
                  <div
                    key={st.cue}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 99,
                      backgroundColor: unlocked ? st.color : 'rgba(20,23,32,0.06)',
                      backgroundImage: unlocked
                        ? 'linear-gradient(100deg, rgba(255,255,255,0) 18%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 82%)'
                        : 'none',
                      backgroundSize: '220% 100%',
                      backgroundPosition: `${(bandOffset + idx * 34) % 220}% 0`,
                      color: unlocked ? '#FFFFFF' : THEME.inkLight,
                      fontSize: 16,
                      fontWeight: 800,
                      transform: `scale(${(idx === activeStepIdx ? 1.08 : 1) + 0.016 * Math.sin(idlePhase + idx * 0.8)})`,
                    }}
                  >
                    {unlocked ? '✓ ' : ''}
                    {st.title}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 5-Step Interactive Prompt Template Stack */}
        <div
          style={{
            flex: 1.0,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 4,
            }}
          >
            <span style={{fontSize: 28, fontWeight: 900, color: THEME.ink}}>
              5 步万能提示词模板
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 99,
                background: THEME.ink,
                color: '#FFFFFF',
                fontSize: 15,
                fontWeight: 700,
              }}
            >
              建议截图收藏
            </span>
          </div>

          {STEPS.map((st, idx) => {
            const cueInfo = scene.cues[st.cue];
            const triggerFrame = cueInfo ? cueInfo.localStartFrame : 60 + idx * 80;
            const isReached = frame >= triggerFrame - 4;
            const isCurrent = idx === activeStepIdx;
            const pop = spring({
              frame: Math.max(0, frame - (triggerFrame - 4)),
              fps,
              config: {damping: 15, stiffness: 190},
            });

            const baseEnter = spring({
              frame: Math.max(0, frame - (10 + idx * 5)),
              fps,
              config: {damping: 18, stiffness: 160},
            });

            const activeScale = isCurrent ? 1 + 0.025 * pop : 1;
            const opacity = isReached
              ? 1
              : interpolate(baseEnter, [0, 1], [0, 0.52]);

            return (
              <div
                key={st.cue}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  padding: '18px 22px',
                  borderRadius: 20,
                  backgroundColor: isReached ? '#FFFFFF' : 'rgba(255,255,255,0.68)',
                  backgroundImage: isReached
                    ? `linear-gradient(108deg, rgba(255,255,255,0) 20%, ${st.color}1F 50%, rgba(255,255,255,0) 80%)`
                    : 'none',
                  backgroundSize: '220% 100%',
                  backgroundPosition: `${(bandOffset + idx * 44) % 220}% 0`,
                  border: isCurrent
                    ? `2.5px solid ${st.color}`
                    : isReached
                      ? `1.5px solid ${st.color}55`
                      : `1.5px solid ${THEME.border}`,
                  boxShadow: isCurrent
                    ? `0 18px 36px ${st.color}24`
                    : '0 6px 18px rgba(20,23,32,0.04)',
                  opacity,
                  transform: `translateX(${isCurrent ? -8 * pop : 0}px) translateY(${1.7 * Math.sin(idlePhase + idx * 1.15)}px) scale(${activeScale})`,
                }}
              >
                {/* Number badge */}
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: isReached ? st.color : 'rgba(20,23,32,0.08)',
                    color: isReached ? '#FFFFFF' : THEME.inkMuted,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 900,
                    fontFamily: THEME.fontMono,
                    flexShrink: 0,
                  }}
                >
                  {st.num}
                </div>

                {/* Text body */}
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                    <span
                      style={{
                        fontSize: 25,
                        fontWeight: 900,
                        color: THEME.ink,
                      }}
                    >
                      {st.title}
                    </span>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 8,
                        background: st.soft,
                        color: st.color,
                        fontSize: 14,
                        fontWeight: 800,
                      }}
                    >
                      {st.tag}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      color: THEME.inkMuted,
                      marginTop: 5,
                      lineHeight: 1.38,
                    }}
                  >
                    {st.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SceneWrapper>
  );
};
