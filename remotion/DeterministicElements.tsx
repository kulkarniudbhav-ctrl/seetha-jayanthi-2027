import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { LOTUS_PETAL_PARTICLES } from '../src/animations/particles';

export function DeterministicPetals({
  count = 18,
  startFrame = 0,
}: {
  count?: number;
  startFrame?: number;
}) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  if (frame < startFrame) return null;
  const elapsed = (frame - startFrame) / fps;
  const particles = LOTUS_PETAL_PARTICLES.slice(0, count);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {particles.map((p) => {
        const localTime = (elapsed + p.delay) % p.duration;
        const progress = localTime / p.duration;
        const y = interpolate(progress, [0, 1], [-80, height + 80]);
        const sway = Math.sin(progress * Math.PI * 2.5) * p.swayX;
        const x = (p.leftPercent / 100) * width + progress * p.driftX + sway;
        const rotate = interpolate(progress, [0, 1], [p.rotateStart, p.rotateEnd]);
        const opacity = interpolate(
          progress,
          [0, 0.12, 0.82, 1],
          [0, p.opacity, p.opacity * 0.9, 0]
        );

        const size = p.size * 1.65;
        return (
          <svg
            key={p.id}
            width={size}
            height={size * 1.35}
            viewBox="0 0 24 32"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              opacity,
              transform: `translate3d(${x}px, ${y}px, 0) rotate(${rotate}deg) scale(${p.scale})`,
            }}
          >
            <path
              d="M12 2C18 6 22 14 20 22C18 28 15 30 12 30C9 30 6 28 4 22C2 14 6 6 12 2Z"
              fill={p.color}
            />
            <path d="M12 5V28" stroke={p.accentColor} strokeWidth="0.9" strokeOpacity="0.5" />
          </svg>
        );
      })}
    </div>
  );
}

export function DeterministicGoldenParticles({ color = '#F5C76A' }: { color?: string }) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const specks = Array.from({ length: 16 }).map((_, i) => {
    const baseX = ((i * 73 + 19) % 92) + 4;
    const baseY = ((i * 41 + 11) % 86) + 7;
    const phase = i * 0.6;
    const yOffset = Math.sin(frame * 0.04 + phase) * 18;
    const opacity = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.06 + phase));
    const r = 3 + (i % 4) * 1.5;
    return {
      id: i,
      x: (baseX / 100) * width,
      y: (baseY / 100) * height + yOffset,
      r,
      opacity,
    };
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {specks.map((s) => (
        <div
          key={s.id}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: '9999px',
            backgroundColor: color,
            opacity: s.opacity,
            boxShadow: `0 0 ${s.r * 3}px ${color}`,
          }}
        />
      ))}
    </div>
  );
}

export function DeterministicBloomingLotus({
  startFrame = 0,
  size = 210,
}: {
  startFrame?: number;
  size?: number;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - startFrame);

  const outerProg = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 90 } });
  const midProg = spring({
    frame: Math.max(0, localFrame - 10),
    fps,
    config: { damping: 14, stiffness: 100 },
  });
  const innerProg = spring({
    frame: Math.max(0, localFrame - 20),
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const centerProg = spring({
    frame: Math.max(0, localFrame - 28),
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const floatY = Math.sin(localFrame * 0.06) * 5;

  const outer = [-56, -30, 30, 56];
  const mid = [-36, -15, 15, 36];
  const inner = [-14, 0, 14];

  return (
    <div style={{ transform: `translateY(${floatY}px)`, display: 'inline-block' }}>
      <svg width={size} height={size * 0.78} viewBox="0 0 180 140" fill="none">
        <ellipse cx="90" cy="122" rx="64" ry="10" fill="#2F5D3A" fillOpacity="0.35" />
        <path d="M58 116 Q90 108 122 116 Q90 124 58 116 Z" fill="#C5A15B" fillOpacity="0.7" />

        {outer.map((angle, idx) => {
          const rot = interpolate(outerProg, [0, 1], [angle * 0.12, angle]);
          const sc = interpolate(outerProg, [0, 1], [0.45, 1]);
          return (
            <path
              key={`vo-${idx}`}
              d="M90 112 C74 88 74 54 90 30 C106 54 106 88 90 112 Z"
              fill={idx === 0 || idx === 3 ? '#D9728C' : '#E3849C'}
              stroke="#FFF4DF"
              strokeOpacity="0.45"
              strokeWidth="1"
              style={{
                transformOrigin: '90px 112px',
                transform: `rotate(${rot}deg) scale(${sc})`,
                opacity: interpolate(outerProg, [0, 1], [0.65, 0.95]),
              }}
            />
          );
        })}

        {mid.map((angle, idx) => {
          const rot = interpolate(midProg, [0, 1], [angle * 0.1, angle]);
          const sc = interpolate(midProg, [0, 1], [0.4, 1]);
          return (
            <path
              key={`vm-${idx}`}
              d="M90 112 C77 86 78 52 90 26 C102 52 103 86 90 112 Z"
              fill={idx === 0 || idx === 3 ? '#F2A3B7' : '#F7B7C7'}
              stroke="#FFF4DF"
              strokeOpacity="0.55"
              strokeWidth="1"
              style={{
                transformOrigin: '90px 112px',
                transform: `rotate(${rot}deg) scale(${sc})`,
                opacity: midProg,
              }}
            />
          );
        })}

        {inner.map((angle, idx) => {
          const rot = interpolate(innerProg, [0, 1], [0, angle]);
          const sc = interpolate(innerProg, [0, 1], [0.35, 1]);
          return (
            <path
              key={`vi-${idx}`}
              d="M90 112 C80 84 82 50 90 24 C98 50 100 84 90 112 Z"
              fill={angle === 0 ? '#FFF4DF' : '#FCE0E7'}
              stroke="#C5A15B"
              strokeOpacity="0.35"
              strokeWidth="1"
              style={{
                transformOrigin: '90px 112px',
                transform: `rotate(${rot}deg) scale(${sc})`,
                opacity: innerProg,
              }}
            />
          );
        })}

        <g
          style={{
            transformOrigin: '90px 84px',
            transform: `scale(${interpolate(centerProg, [0, 1], [0.2, 1])})`,
            opacity: centerProg,
          }}
        >
          <circle cx="90" cy="84" r="10" fill="#D58A24" />
          <circle cx="90" cy="84" r="5" fill="#FFF4DF" />
        </g>
      </svg>
    </div>
  );
}

export function DeterministicFloralVine({
  startFrame = 0,
  width = 580,
}: {
  startFrame?: number;
  width?: number;
}) {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);
  const pathProg = interpolate(localFrame, [0, 42], [0, 1], { extrapolateRight: 'clamp' });
  const dashLength = 460;
  const dashOffset = dashLength * (1 - pathProg);

  const leafScale = interpolate(localFrame, [15, 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const blossomScale = interpolate(localFrame, [28, 50], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg width={width} height={width * 0.145} viewBox="0 0 400 58" fill="none">
      <path
        d="M12 30 C52 12, 92 46, 134 28 C176 10, 214 48, 256 28 C298 10, 338 44, 388 28"
        stroke="#C5A15B"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray={dashLength}
        strokeDashoffset={dashOffset}
      />
      <g style={{ opacity: leafScale }}>
        <path d="M72 34 C66 20 76 14 84 24 C86 30 78 36 72 34 Z" fill="#6B7F47" fillOpacity="0.8" />
        <path d="M192 26 C188 12 198 8 206 18 C206 24 198 28 192 26 Z" fill="#6B7F47" fillOpacity="0.8" />
        <path d="M324 28 C318 14 330 10 338 20 C338 26 330 30 324 28 Z" fill="#6B7F47" fillOpacity="0.8" />
      </g>
      {[
        { cx: 158, cy: 28 },
        { cx: 288, cy: 26 },
      ].map((b, i) => (
        <g
          key={i}
          style={{
            transformOrigin: `${b.cx}px ${b.cy}px`,
            transform: `scale(${blossomScale})`,
            opacity: blossomScale,
          }}
        >
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={b.cx + Math.cos(rad) * 6.5}
                cy={b.cy + Math.sin(rad) * 6.5}
                r="4"
                fill="#F6B8C6"
              />
            );
          })}
          <circle cx={b.cx} cy={b.cy} r="3.4" fill="#D58A24" />
        </g>
      ))}
    </svg>
  );
}
