import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/noto-sans-kannada/400.css';
import '@fontsource/noto-sans-kannada/600.css';
import '@fontsource/noto-sans-kannada/700.css';

import {
  DeterministicBloomingLotus,
  DeterministicFloralVine,
  DeterministicGoldenParticles,
  DeterministicPetals,
} from './DeterministicElements';
import {
  VIDEO_DURATION_FRAMES,
  VIDEO_THEME_PALETTES,
  type SeethaJayanthiVideoProps,
} from './types';

function sceneOpacity(frame: number, start: number, end: number, fade = 15): number {
  return interpolate(
    frame,
    [start, start + fade, end - fade, end],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
}

export function SeethaJayanthiVideo({
  senderName,
  photoSrc,
  language,
  theme,
  greetingMessage,
  shareUrl,
  includeMusic = true,
  musicVolume = 0.85,
}: SeethaJayanthiVideoProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const palette = VIDEO_THEME_PALETTES[theme] ?? VIDEO_THEME_PALETTES['royal-temple'];
  const isKn = language === 'kn';
  const isLandscape = width > height;

  const headingFont = isKn
    ? '"Noto Sans Kannada", sans-serif'
    : '"Cormorant Garamond", Georgia, serif';
  const bodyFont = isKn
    ? '"Noto Sans Kannada", sans-serif'
    : '"Plus Jakarta Sans", sans-serif';

  // Slow continuous cinematic zoom on the Sita-Rama devotional artwork
  const slowZoom = interpolate(frame, [0, VIDEO_DURATION_FRAMES], [1.0, 1.12], {
    extrapolateRight: 'clamp',
  });

  // 5-Scene Storyboard (26s @ 30fps = 780 frames)
  // Scene 1 (0–5s): 0–150 | Divine opening
  // Scene 2 (5–10s): 150–300 | Lotus blooming
  // Scene 3 (10–15s): 300–450 | Falling petals
  // Scene 4 (15–22s): 450–660 | Personalised greeting
  // Scene 5 (22–26s): 660–780 | Closing
  const s1Opacity = sceneOpacity(frame, 0, 160, 16);
  const s2Opacity = sceneOpacity(frame, 145, 310, 16);
  const s3Opacity = sceneOpacity(frame, 295, 460, 16);
  const s4Opacity = sceneOpacity(frame, 445, 670, 16);
  const s5Opacity = interpolate(frame, [655, 675, VIDEO_DURATION_FRAMES], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const photoSpring = spring({
    frame: Math.max(0, frame - 455),
    fps,
    config: { damping: 15, stiffness: 95 },
  });
  const msgSpring = spring({
    frame: Math.max(0, frame - 485),
    fps,
    config: { damping: 16, stiffness: 90 },
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(170deg, ${palette.bgStart} 0%, ${palette.bgEnd} 100%)`,
        color: palette.textPrimary,
        fontFamily: bodyFont,
      }}
    >
      {/* Embedded Devotional Audio with smooth fade-in & fade-out */}
      {includeMusic && (
        <Audio
          src={staticFile('assets/devotional-theme.mp3')}
          volume={(f) => {
            const fade = interpolate(
              f,
              [0, 45, VIDEO_DURATION_FRAMES - 75, VIDEO_DURATION_FRAMES],
              [0, 1, 1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            );
            return fade * Math.max(0, Math.min(1, musicVolume));
          }}
        />
      )}

      {/* Subtle Persistent Sita-Rama Background Artwork with Slow Cinematic Zoom */}
      <AbsoluteFill style={{ opacity: frame < 155 ? 0.92 : 0.24 }}>
        <Img
          src={staticFile('assets/sita-rama-devotional.jpg')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
            transform: `scale(${slowZoom})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              frame < 155
                ? 'linear-gradient(180deg, rgba(58,17,28,0.45) 0%, rgba(58,17,28,0.22) 45%, rgba(58,17,28,0.82) 100%)'
                : `linear-gradient(180deg, ${palette.bgStart}CC 0%, ${palette.bgEnd}E6 100%)`,
          }}
        />
      </AbsoluteFill>

      {/* Golden Sanctum Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 38%, rgba(213, 138, 36, 0.28) 0%, transparent 66%)',
          pointerEvents: 'none',
        }}
      />

      {/* Ornamental Outer Temple Frame (Safe Margins) */}
      <div
        style={{
          position: 'absolute',
          inset: isLandscape ? '36px' : '48px 36px',
          borderRadius: '36px',
          border: `3px solid ${palette.border}`,
          boxShadow: `inset 0 0 0 8px rgba(197, 161, 91, 0.14)`,
          pointerEvents: 'none',
        }}
      />

      <DeterministicGoldenParticles color={palette.gold} />

      {/* SCENE 1: DIVINE OPENING (0–5s) */}
      <Sequence from={0} durationInFrames={162}>
        <AbsoluteFill
          style={{
            opacity: s1Opacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: isLandscape ? '60px 100px' : '120px 80px 190px',
            textAlign: 'center',
            gap: '24px',
          }}
        >
          <div
            style={{
              padding: '12px 32px',
              borderRadius: '9999px',
              border: `1.5px solid ${palette.gold}`,
              backgroundColor: 'rgba(58, 17, 28, 0.8)',
              fontSize: isLandscape ? '24px' : '28px',
              fontWeight: 600,
              letterSpacing: '0.08em',
              color: '#F5D799',
            }}
          >
            {isKn ? '೧೪ ಮೇ ೨೦೨೭' : '14 MAY 2027'}
          </div>
          <h1
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '62px' : '78px',
              fontWeight: 700,
              lineHeight: 1.18,
              margin: 0,
              color: '#FFF4DF',
              textShadow: '0 6px 24px rgba(0,0,0,0.65)',
            }}
          >
            {isKn ? 'ಶ್ರೀ ಸೀತಾ ಜಯಂತಿ 2027' : 'Sri Seetha Jayanthi 2027'}
          </h1>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 2: LOTUS BLOOMING (5–10s) */}
      <Sequence from={145} durationInFrames={168}>
        <AbsoluteFill
          style={{
            opacity: s2Opacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isLandscape ? '60px 100px' : '120px 80px 160px',
            textAlign: 'center',
            gap: '34px',
          }}
        >
          <DeterministicBloomingLotus startFrame={150} size={isLandscape ? 250 : 320} />
          <p
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '42px' : '52px',
              fontWeight: 600,
              color: palette.textPrimary,
              margin: 0,
              maxWidth: '820px',
              lineHeight: 1.35,
            }}
          >
            {isKn
              ? 'ಭಕ್ತಿ, ಶಾಂತಿ ಮತ್ತು ಸನ್ಮಂಗಳದ ಪವಿತ್ರ ಹಬ್ಬ'
              : 'A Sacred Celebration of Grace & Devotion'}
          </p>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 3: FALLING PETALS (10–15s) + Continues softly afterward */}
      <DeterministicPetals count={24} startFrame={290} />

      <Sequence from={295} durationInFrames={168}>
        <AbsoluteFill
          style={{
            opacity: s3Opacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isLandscape ? '60px 100px' : '120px 80px 160px',
            textAlign: 'center',
            gap: '32px',
          }}
        >
          <DeterministicFloralVine startFrame={305} width={isLandscape ? 520 : 620} />
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '48px' : '62px',
              fontWeight: 700,
              lineHeight: 1.28,
              color: palette.textPrimary,
              margin: 0,
              maxWidth: '860px',
            }}
          >
            {isKn
              ? 'ಮಾತಾ ಸೀತಾದೇವಿ ಮತ್ತು ಶ್ರೀರಾಮಚಂದ್ರರ ದಿವ್ಯ ಆಶೀರ್ವಾದ'
              : 'Divine Blessings of Goddess Sita & Lord Rama'}
          </h2>
          <DeterministicFloralVine startFrame={325} width={isLandscape ? 520 : 620} />
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 4: PERSONALISED GREETING WITH SENDER PHOTOGRAPH (15–22s) */}
      <Sequence from={445} durationInFrames={228}>
        <AbsoluteFill
          style={{
            opacity: s4Opacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isLandscape ? '56px 100px' : '110px 76px 160px',
            textAlign: 'center',
            gap: isLandscape ? '24px' : '32px',
          }}
        >
          <p
            style={{
              fontSize: isLandscape ? '24px' : '30px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: palette.gold,
              margin: 0,
            }}
          >
            {isKn ? 'ಪ್ರೀತಿಯ ಶುಭಾಶಯಗಳು' : 'WARM BLESSINGS FROM'}
          </p>

          {/* Sender's Actual Uploaded Photograph in Ornamental Gold Frame */}
          <div
            style={{
              transform: `scale(${interpolate(photoSpring, [0, 1], [0.76, 1])})`,
              width: isLandscape ? '300px' : '440px',
              height: isLandscape ? '300px' : '440px',
              borderRadius: '9999px',
              padding: '12px',
              background: 'linear-gradient(135deg, #E6C77E, #C5A15B, #D58A24)',
              boxShadow: '0 26px 64px rgba(0,0,0,0.42)',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '9999px',
                overflow: 'hidden',
                border: '4px solid rgba(255,244,223,0.8)',
                backgroundColor: '#3A111C',
              }}
            >
              <Img src={photoSrc} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>

          <h2
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '54px' : '72px',
              fontWeight: 700,
              margin: 0,
              color: palette.textPrimary,
            }}
          >
            {senderName}
          </h2>

          <div
            style={{
              transform: `translateY(${interpolate(msgSpring, [0, 1], [24, 0])}px)`,
              opacity: msgSpring,
              backgroundColor: palette.surface,
              border: `2px solid ${palette.border}`,
              borderRadius: '30px',
              padding: isLandscape ? '28px 44px' : '36px 40px',
              maxWidth: isLandscape ? '1040px' : '860px',
            }}
          >
            <p
              style={{
                fontFamily: bodyFont,
                fontSize: isLandscape ? '28px' : '36px',
                lineHeight: 1.5,
                fontWeight: 500,
                margin: 0,
                color: palette.textPrimary,
              }}
            >
              “{greetingMessage}”
            </p>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* SCENE 5: CLOSING (22–26s) */}
      <Sequence from={655} durationInFrames={VIDEO_DURATION_FRAMES - 655}>
        <AbsoluteFill
          style={{
            opacity: s5Opacity,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: isLandscape ? '60px 100px' : '130px 80px 180px',
            textAlign: 'center',
            gap: '28px',
          }}
        >
          <DeterministicBloomingLotus startFrame={660} size={isLandscape ? 190 : 250} />

          <h2
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '54px' : '68px',
              fontWeight: 700,
              lineHeight: 1.25,
              margin: 0,
              color: palette.textPrimary,
            }}
          >
            {isKn ? 'ಶ್ರೀ ಸೀತಾ ಜಯಂತಿ ಶುಭಾಶಯಗಳು' : 'Happy Seetha Jayanthi 2027'}
          </h2>

          <p
            style={{
              fontFamily: headingFont,
              fontSize: isLandscape ? '40px' : '50px',
              fontWeight: 700,
              color: palette.gold,
              margin: 0,
            }}
          >
            — {senderName}
          </p>

          <div
            style={{
              marginTop: '8px',
              padding: '14px 34px',
              borderRadius: '9999px',
              border: `2px solid ${palette.gold}`,
              backgroundColor: palette.surface,
              fontSize: isLandscape ? '22px' : '26px',
              fontWeight: 600,
              color: palette.textPrimary,
            }}
          >
            {isKn ? '೧೪ ಮೇ ೨೦೨೭ • ಸೀತಾ ಜಯಂತಿ ೨೦೨೭' : '14 May 2027 • Seetha Jayanthi 2027'}
          </div>

          {shareUrl && (
            <p
              style={{
                fontSize: isLandscape ? '18px' : '22px',
                color: palette.textSecondary,
                opacity: 0.85,
                margin: 0,
              }}
            >
              {shareUrl.replace(/^https?:\/\//, '')}
            </p>
          )}
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
}
