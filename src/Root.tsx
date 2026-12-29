import {Composition} from 'remotion';
import {
  DEMO_TIMELINE,
  DemoExplainerVideo,
} from './demos/gpt-image-2.6/ExplainerVideo';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="GptImage26Explainer"
        component={DemoExplainerVideo}
        durationInFrames={DEMO_TIMELINE.durationInFrames}
        fps={DEMO_TIMELINE.fps}
        width={DEMO_TIMELINE.width}
        height={DEMO_TIMELINE.height}
      />
    </>
  );
};
