import type { GreetingTheme, Language, VideoAspectRatio, VideoJobStage } from '../types/greeting';
import { LOTUS_PETAL_PARTICLES } from '../animations/particles';

export interface ClientRenderOptions {
  senderName: string;
  photoUrl: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  aspectRatio: VideoAspectRatio;
  includeMusic: boolean;
  musicVolume: number;
  onProgress: (stage: VideoJobStage, percent: number) => void;
}

export interface ClientRenderResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
}

function pickSupportedMimeType(): { mimeType: string; extension: 'mp4' | 'webm' } {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported on this browser.');
  }
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(/\s+/);
  let line = '';
  const lines: string[] = [];
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, x, startY + idx * lineHeight);
  });
}

function drawBloomingLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  bloomProgress: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const outerAngles = [-56, -30, 30, 56];
  const midAngles = [-36, -15, 15, 36];
  const innerAngles = [-14, 0, 14];

  const drawPetal = (angleDeg: number, pScale: number, color: string, alpha: number) => {
    ctx.save();
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.scale(pScale, pScale);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-22, -32, -22, -74, 0, -104);
    ctx.bezierCurveTo(22, -74, 22, -32, 0, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 244, 223, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  };

  const outerP = clamp01(bloomProgress * 1.6);
  outerAngles.forEach((a) => drawPetal(a * (0.2 + 0.8 * outerP), 0.55 + 0.45 * outerP, '#DF7A94', 0.92));

  const midP = clamp01((bloomProgress - 0.2) * 1.6);
  if (midP > 0) {
    midAngles.forEach((a) => drawPetal(a * (0.2 + 0.8 * midP), 0.5 + 0.5 * midP, '#F4A9BC', 0.95));
  }

  const innerP = clamp01((bloomProgress - 0.4) * 1.8);
  if (innerP > 0) {
    innerAngles.forEach((a) =>
      drawPetal(a * innerP, 0.45 + 0.55 * innerP, a === 0 ? '#FFF4DF' : '#FCE0E7', 0.98)
    );
  }

  const centerP = clamp01((bloomProgress - 0.6) * 2.5);
  if (centerP > 0) {
    ctx.beginPath();
    ctx.arc(0, -34, 11 * centerP, 0, Math.PI * 2);
    ctx.fillStyle = '#D58A24';
    ctx.fill();
  }

  ctx.restore();
}

export async function renderClientGreetingVideo(
  opts: ClientRenderOptions
): Promise<ClientRenderResult> {
  const { mimeType, extension } = pickSupportedMimeType();
  opts.onProgress('preparing', 8);

  const width = opts.aspectRatio === '16:9' ? 1280 : 720;
  const height = opts.aspectRatio === '9:16' ? 1280 : 720;
  const durationSec = 22;
  const fps = 30;

  const [devotionalImg, senderImg] = await Promise.all([
    loadImage('/assets/sita-rama-devotional.jpg'),
    loadImage(opts.photoUrl),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas for video rendering.');
  }

  const stream = canvas.captureStream(fps);

  // Mix devotional background music into the recorded stream
  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  if (opts.includeMusic) {
    try {
      const audioRes = await fetch('/assets/devotional-theme.mp3');
      if (audioRes.ok) {
        const arrBuf = await audioRes.arrayBuffer();
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtx = new AudioCtx();
        const decoded = await audioCtx.decodeAudioData(arrBuf);
        const dest = audioCtx.createMediaStreamDestination();
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(opts.musicVolume, audioCtx.currentTime + 1.5);
        gain.gain.setValueAtTime(opts.musicVolume, audioCtx.currentTime + durationSec - 2.5);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + durationSec);

        audioSource = audioCtx.createBufferSource();
        audioSource.buffer = decoded;
        audioSource.connect(gain);
        gain.connect(dest);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      }
    } catch {
      // Proceed with silent video if audio decode fails
    }
  }

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 });
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const isKn = opts.language === 'kn';
  const fontHeading = isKn ? '"Noto Sans Kannada", sans-serif' : '"Cormorant Garamond", Georgia, serif';
  const fontBody = isKn ? '"Noto Sans Kannada", sans-serif' : '"Plus Jakarta Sans", sans-serif';

  const drawFrame = (t: number) => {
    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#541C2A');
    bgGrad.addColorStop(1, '#2D0D16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Slow zoom Sita-Rama devotional artwork
    const zoom = 1 + (t / durationSec) * 0.1;
    ctx.save();
    ctx.globalAlpha = t < 5 ? 0.92 : 0.25;
    const imgRatio = devotionalImg.width / devotionalImg.height;
    const boxRatio = width / height;
    const drawW = imgRatio > boxRatio ? height * imgRatio * zoom : width * zoom;
    const drawH = imgRatio > boxRatio ? height * zoom : (width / imgRatio) * zoom;
    ctx.drawImage(devotionalImg, (width - drawW) / 2, (height - drawH) * 0.2, drawW, drawH);
    ctx.restore();

    // Darkening overlay for text legibility
    const ov = ctx.createLinearGradient(0, 0, 0, height);
    ov.addColorStop(0, t < 5 ? 'rgba(58,17,28,0.35)' : 'rgba(58,17,28,0.72)');
    ov.addColorStop(1, 'rgba(45,13,22,0.88)');
    ctx.fillStyle = ov;
    ctx.fillRect(0, 0, width, height);

    // Ornamental Gold Border
    ctx.strokeStyle = 'rgba(197, 161, 91, 0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 28, width - 48, height - 56);

    // Falling petals (from t = 6s onwards)
    if (t >= 6) {
      const elapsed = t - 6;
      LOTUS_PETAL_PARTICLES.slice(0, 16).forEach((p) => {
        const prog = ((elapsed + p.delay) % p.duration) / p.duration;
        const py = -30 + prog * (height + 60);
        const px = (p.leftPercent / 100) * width + Math.sin(prog * Math.PI * 2) * p.swayX;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((p.rotateStart + prog * 180) * (Math.PI / 180));
        ctx.globalAlpha = p.opacity * (prog < 0.1 ? prog * 10 : prog > 0.85 ? (1 - prog) * 6 : 1);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.45, p.size * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // SCENE 1 (0–4.5s): Divine Opening
    if (t < 4.5) {
      const alpha = clamp01(t < 0.6 ? t / 0.6 : t > 3.9 ? (4.5 - t) / 0.6 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#F5D799';
      ctx.font = `600 22px ${fontBody}`;
      ctx.fillText(isKn ? '೧೪ ಮೇ ೨೦೨೭' : '14 MAY 2027', width / 2, height * 0.76);

      ctx.fillStyle = '#FFF4DF';
      ctx.font = `700 ${width > 800 ? 52 : 44}px ${fontHeading}`;
      ctx.fillText(isKn ? 'ಶ್ರೀ ಸೀತಾ ಜಯಂತಿ 2027' : 'Sri Seetha Jayanthi 2027', width / 2, height * 0.83);
      ctx.restore();
    }
    // SCENE 2 (4.5–9s): Lotus Blooming
    else if (t < 9) {
      const local = t - 4.5;
      const alpha = clamp01(local < 0.5 ? local / 0.5 : local > 4 ? (4.5 - local) / 0.5 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      drawBloomingLotus(ctx, width / 2, height * 0.54, width > 800 ? 1.5 : 1.35, clamp01(local / 2.8));
      ctx.fillStyle = '#FFF4DF';
      ctx.font = `600 30px ${fontHeading}`;
      wrapText(
        ctx,
        isKn ? 'ಭಕ್ತಿ, ಶಾಂತಿ ಮತ್ತು ಸನ್ಮಂಗಳದ ಪವಿತ್ರ ಹಬ್ಬ' : 'A Sacred Celebration of Grace & Devotion',
        width / 2,
        height * 0.66,
        width - 120,
        42
      );
      ctx.restore();
    }
    // SCENE 3 (9–13.5s): Falling Petals & Divine Blessings
    else if (t < 13.5) {
      const local = t - 9;
      const alpha = clamp01(local < 0.5 ? local / 0.5 : local > 4 ? (4.5 - local) / 0.5 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#F5D799';
      ctx.font = `700 38px ${fontHeading}`;
      wrapText(
        ctx,
        isKn ? 'ಮಾತಾ ಸೀತಾದೇವಿ ಮತ್ತು ಶ್ರೀರಾಮಚಂದ್ರರ ಆಶೀರ್ವಾದ' : 'Divine Blessings of Goddess Sita & Lord Rama',
        width / 2,
        height * 0.5,
        width - 120,
        52
      );
      ctx.restore();
    }
    // SCENE 4 (13.5–19s): Sender's Actual Photo + Name + Message
    else if (t < 19) {
      const local = t - 13.5;
      const alpha = clamp01(local < 0.5 ? local / 0.5 : local > 5 ? (5.5 - local) / 0.5 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#C5A15B';
      ctx.font = `600 22px ${fontBody}`;
      ctx.fillText(isKn ? 'ಪ್ರೀತಿಯ ಶುಭಾಶಯಗಳು' : 'WARM BLESSINGS FROM', width / 2, height * 0.19);

      // Sender's Actual Photograph inside Gold Ring
      const r = width > 800 ? 120 : 145;
      const py = height * 0.37;
      ctx.beginPath();
      ctx.arc(width / 2, py, r + 8, 0, Math.PI * 2);
      ctx.fillStyle = '#D58A24';
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(width / 2, py, r, 0, Math.PI * 2);
      ctx.clip();
      const sRatio = senderImg.width / senderImg.height;
      const sw = sRatio > 1 ? r * 2 * sRatio : r * 2;
      const sh = sRatio > 1 ? r * 2 : (r * 2) / sRatio;
      ctx.drawImage(senderImg, width / 2 - sw / 2, py - sh / 2, sw, sh);
      ctx.restore();

      ctx.fillStyle = '#FFF4DF';
      ctx.font = `700 44px ${fontHeading}`;
      ctx.fillText(opts.senderName, width / 2, height * 0.56);

      ctx.fillStyle = '#F5E4C8';
      ctx.font = `500 24px ${fontBody}`;
      wrapText(ctx, `“${opts.greetingMessage}”`, width / 2, height * 0.72, width - 130, 36);
      ctx.restore();
    }
    // SCENE 5 (19–22s): Festival Closing
    else {
      const local = t - 19;
      const alpha = clamp01(local < 0.5 ? local / 0.5 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      drawBloomingLotus(ctx, width / 2, height * 0.42, 1.4, 1);

      ctx.fillStyle = '#FFF4DF';
      ctx.font = `700 42px ${fontHeading}`;
      wrapText(
        ctx,
        isKn ? 'ಶ್ರೀ ಸೀತಾ ಜಯಂತಿ ಶುಭಾಶಯಗಳು' : 'Happy Seetha Jayanthi 2027',
        width / 2,
        height * 0.54,
        width - 110,
        54
      );

      ctx.fillStyle = '#D58A24';
      ctx.font = `700 34px ${fontHeading}`;
      ctx.fillText(`— ${opts.senderName}`, width / 2, height * 0.65);

      ctx.fillStyle = '#F5D799';
      ctx.font = `600 20px ${fontBody}`;
      ctx.fillText(isKn ? '೧೪ ಮೇ ೨೦೨೭ • ಸೀತಾ ಜಯಂತಿ ೨೦೨೭' : '14 May 2027 • Seetha Jayanthi 2027', width / 2, height * 0.75);
      ctx.restore();
    }
  };

  return await new Promise<ClientRenderResult>((resolve, reject) => {
    recorder.onstop = () => {
      audioSource?.stop();
      void audioCtx?.close();
      stream.getTracks().forEach((tr) => tr.stop());
      opts.onProgress('ready', 100);
      resolve({
        blob: new Blob(chunks, { type: mimeType }),
        mimeType,
        extension,
      });
    };
    recorder.onerror = () => {
      audioSource?.stop();
      void audioCtx?.close();
      stream.getTracks().forEach((tr) => tr.stop());
      reject(new Error('Video recording failed on this device.'));
    };

    recorder.start(500);
    audioSource?.start(0);

    const startTime = performance.now();
    const tick = () => {
      const elapsedSec = (performance.now() - startTime) / 1000;
      if (elapsedSec >= durationSec) {
        drawFrame(durationSec);
        opts.onProgress('finalizing', 96);
        recorder.stop();
        return;
      }

      drawFrame(elapsedSec);
      const pct = Math.min(92, Math.max(15, Math.round(15 + (elapsedSec / durationSec) * 77)));
      const stage: VideoJobStage = elapsedSec > durationSec * 0.75 && opts.includeMusic ? 'audio' : 'rendering';
      opts.onProgress(stage, pct);

      window.setTimeout(tick, 1000 / fps);
    };

    tick();
  });
}
