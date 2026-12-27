import { Composition, registerRoot, staticFile } from 'remotion';
import { SeethaJayanthiVideo } from './SeethaJayanthiVideo';
import { VIDEO_DURATION_FRAMES, VIDEO_FPS, type SeethaJayanthiVideoProps } from './types';

const DEFAULT_PROPS: SeethaJayanthiVideoProps = {
  senderName: 'Ananya Rao',
  photoSrc: staticFile('assets/sita-rama-devotional.jpg'),
  language: 'en',
  theme: 'royal-temple',
  greetingMessage:
    'May Goddess Sita and Lord Rama bless you and your family with peace, devotion, and righteousness on this auspicious Seetha Jayanthi 2027.',
  includeMusic: true,
  musicVolume: 0.85,
};

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="SeethaJayanthiPortrait"
        component={SeethaJayanthiVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={VIDEO_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1080}
        height={1920}
        defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      />
      <Composition
        id="SeethaJayanthiSquare"
        component={SeethaJayanthiVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={VIDEO_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1080}
        height={1080}
        defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      />
      <Composition
        id="SeethaJayanthiLandscape"
        component={SeethaJayanthiVideo as unknown as React.FC<Record<string, unknown>>}
        durationInFrames={VIDEO_DURATION_FRAMES}
        fps={VIDEO_FPS}
        width={1920}
        height={1080}
        defaultProps={DEFAULT_PROPS as unknown as Record<string, unknown>}
      />
    </>
  );
}

registerRoot(RemotionRoot);
