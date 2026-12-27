import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Download,
  Film,
  Music,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { useAnimationContext } from '../animations/AnimationProvider';
import { SPRING_INTERACTIVE } from '../../animations/transitions';
import type { GreetingTheme, Language, VideoAspectRatio, VideoJobResponse } from '../../types/greeting';
import { renderClientGreetingVideo } from '../../utils/clientVideoRenderer';

interface VideoGeneratorPanelProps {
  shareToken: string;
  senderName: string;
  photoUrl?: string;
  language?: Language;
  theme?: GreetingTheme;
  greetingMessage?: string;
  autoStart?: boolean;
}

export function VideoGeneratorPanel({
  shareToken,
  senderName,
  photoUrl,
  language,
  theme = 'royal-temple',
  greetingMessage,
  autoStart = false,
}: VideoGeneratorPanelProps) {
  const { language: ctxLanguage, t } = useLanguage();
  const { prefersReducedMotion } = useAnimationContext();
  const effectiveLanguage = language ?? ctxLanguage;
  const effectivePhotoUrl = photoUrl || `/api/greetings/${encodeURIComponent(shareToken)}/photo`;
  const effectiveMessage = greetingMessage || t.create.messageStep.presets[0].text;

  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('9:16');
  const [includeMusic, setIncludeMusic] = useState(true);
  const [musicVolume, setMusicVolume] = useState(0.85);
  const [musicPreviewPlaying, setMusicPreviewPlaying] = useState(false);

  const [job, setJob] = useState<VideoJobResponse | null>(null);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [sharingFile, setSharingFile] = useState(false);
  const [clientFileExt, setClientFileExt] = useState<'mp4' | 'webm'>('mp4');
  const [clientMimeType, setClientMimeType] = useState<string>('video/mp4');

  const audioPreviewRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const musicToggleId = useId();
  const volumeId = useId();

  // Check if a video was already generated for this greeting (or auto-start if requested)
  const autoStartedRef = useRef(false);
  useEffect(() => {
    let active = true;
    fetch(`/api/greetings/${encodeURIComponent(shareToken)}/video`)
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as VideoJobResponse;
          if (active) setJob(data);
        } else if (autoStart && !autoStartedRef.current) {
          autoStartedRef.current = true;
          void handleGenerate();
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [shareToken, autoStart]);

  // Poll while queued or processing
  useEffect(() => {
    if (!job || (job.status !== 'queued' && job.status !== 'processing')) return;
    const timer = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/greetings/${encodeURIComponent(shareToken)}/video`);
        if (res.ok) {
          const updated = (await res.json()) as VideoJobResponse;
          setJob(updated);
        }
      } catch {
        // Keep polling on transient error
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [job, shareToken]);

  // Sync preview audio volume & cleanup on unmount
  useEffect(() => {
    if (audioPreviewRef.current) {
      audioPreviewRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  useEffect(() => {
    return () => {
      audioPreviewRef.current?.pause();
    };
  }, []);

  const toggleMusicPreview = () => {
    const audio = audioPreviewRef.current;
    if (!audio) return;
    if (musicPreviewPlaying) {
      audio.pause();
      audio.currentTime = 0;
      setMusicPreviewPlaying(false);
    } else {
      audio.volume = musicVolume;
      void audio.play().then(() => setMusicPreviewPlaying(true)).catch(() => undefined);
    }
  };

  const handleGenerate = async () => {
    if (requesting) return;
    setRequesting(true);
    setError(null);
    try {
      const res = await fetch(`/api/greetings/${encodeURIComponent(shareToken)}/video`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          aspectRatio,
          includeMusic,
          musicVolume,
        }),
      });
      const data = (await res.json()) as VideoJobResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || t.common.genericError);
      }

      // If serverless host has no Remotion webhook configured, render directly in browser
      if (
        data.status === 'failed' &&
        data.errorMessage?.includes('VIDEO_RENDER_WEBHOOK_URL') &&
        typeof MediaRecorder !== 'undefined'
      ) {
        setJob({ ...data, status: 'processing', stage: 'preparing', progress: 8, errorMessage: null });
        const result = await renderClientGreetingVideo({
          senderName,
          photoUrl: effectivePhotoUrl,
          language: effectiveLanguage,
          theme,
          greetingMessage: effectiveMessage,
          aspectRatio,
          includeMusic,
          musicVolume,
          onProgress: (stage, progress) => {
            setJob((prev) =>
              prev ? { ...prev, status: stage === 'ready' ? 'ready' : 'processing', stage, progress } : prev
            );
          },
        });
        const localUrl = URL.createObjectURL(result.blob);
        setClientFileExt(result.extension);
        setClientMimeType(result.mimeType);
        setJob({
          ...data,
          status: 'ready',
          stage: 'ready',
          progress: 100,
          videoUrl: localUrl,
          fileSizeBytes: result.blob.size,
          errorMessage: null,
        });
        return;
      }

      setJob(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.genericError);
    } finally {
      setRequesting(false);
    }
  };

  const recordVideoShare = (method: 'video_download' | 'video_share') => {
    fetch(`/api/greetings/${encodeURIComponent(shareToken)}/share`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shareMethod: method }),
    }).catch(() => undefined);
  };

  const handleDownload = () => {
    if (!job?.videoUrl) return;
    recordVideoShare('video_download');
    const a = document.createElement('a');
    a.href = job.videoUrl;
    a.download = `seetha-jayanthi-2027-${senderName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${clientFileExt}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShareVideo = async () => {
    if (!job?.videoUrl) return;
    setSharingFile(true);
    try {
      const res = await fetch(job.videoUrl);
      const blob = await res.blob();
      const file = new File([blob], `seetha-jayanthi-2027-greeting.${clientFileExt}`, {
        type: clientMimeType,
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: t.brand.name,
          text: `${t.brand.name} — ${senderName}`,
          files: [file],
        });
        recordVideoShare('video_share');
      } else {
        handleDownload();
      }
    } catch {
      // User cancelled or file share unsupported -> fallback to download
    } finally {
      setSharingFile(false);
    }
  };

  const toggleVideoPlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setVideoPlaying(true);
    } else {
      v.pause();
      setVideoPlaying(false);
    }
  };

  const toggleVideoMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setVideoMuted(v.muted);
  };

  const replayVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play();
    setVideoPlaying(true);
  };

  const isRendering = job?.status === 'queued' || job?.status === 'processing';
  const stageLabel = job ? t.video.stages[job.stage] : '';

  return (
    <div className="rounded-3xl bg-[#FDF9F0] border border-[#C5A15B]/60 p-5 sm:p-7 space-y-6 text-left">
      <audio
        ref={audioPreviewRef}
        src="/assets/devotional-theme.mp3"
        onEnded={() => setMusicPreviewPlaying(false)}
      />

      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-[#541C2A]">
          <Film className="w-5 h-5 text-[#D58A24]" aria-hidden="true" />
          <h3 className="font-festival text-2xl font-bold">{t.video.sectionTitle}</h3>
        </div>
        <p className="text-xs sm:text-sm text-[#493326]/85 leading-relaxed">{t.video.sectionSubtitle}</p>
      </div>

      {/* Format & Music Configuration */}
      {(!job || job.status === 'failed' || job.status === 'ready') && (
        <div className="space-y-4 rounded-2xl bg-white border border-[#C5A15B]/40 p-4 sm:p-5">
          {/* Aspect Ratio */}
          <div className="space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#541C2A]">
              {t.video.formatLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['9:16', '1:1', '16:9'] as VideoAspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  aria-pressed={aspectRatio === ratio}
                  className={`rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold border transition-colors min-h-[42px] ${
                    aspectRatio === ratio
                      ? 'bg-[#541C2A] text-[#FFF4DF] border-[#541C2A]'
                      : 'bg-[#FDF9F0] text-[#493326] border-[#C5A15B]/50 hover:border-[#541C2A]/50'
                  }`}
                >
                  {ratio === '9:16' ? '9:16 Story' : ratio === '1:1' ? '1:1 Square' : '16:9 Wide'}
                </button>
              ))}
            </div>
          </div>

          {/* Devotional Background Music */}
          <div className="pt-3 border-t border-[#C5A15B]/25 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[#541C2A] flex items-center gap-1.5">
                  <Music className="w-4 h-4 text-[#D58A24]" aria-hidden="true" />
                  <span>{t.video.musicTitle}</span>
                </p>
                <p className="text-xs text-[#493326]/75">{t.video.musicDesc}</p>
              </div>
              <button
                type="button"
                onClick={toggleMusicPreview}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#541C2A]/30 px-3 py-1.5 text-xs font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 shrink-0 min-h-[36px]"
              >
                {musicPreviewPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{musicPreviewPlaying ? t.video.musicPreviewStop : t.video.musicPreviewPlay}</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <input
                id={musicToggleId}
                type="checkbox"
                checked={includeMusic}
                onChange={(e) => setIncludeMusic(e.target.checked)}
                className="h-4 w-4 accent-[#541C2A]"
              />
              <label htmlFor={musicToggleId} className="text-xs sm:text-sm text-[#493326] font-medium cursor-pointer">
                {t.video.musicToggle}
              </label>
            </div>

            {includeMusic && (
              <div className="flex items-center gap-3">
                <label htmlFor={volumeId} className="text-xs font-semibold text-[#541C2A] shrink-0">
                  {t.video.volumeLabel} ({Math.round(musicVolume * 100)}%)
                </label>
                <input
                  id={volumeId}
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={musicVolume}
                  onChange={(e) => setMusicVolume(Number(e.target.value))}
                  className="flex-1 accent-[#541C2A]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Generate / Progress / Error States */}
      {isRendering && job && (
        <div className="rounded-2xl bg-white border border-[#C5A15B]/50 p-5 space-y-3" role="status" aria-live="polite">
          <div className="flex items-center justify-between text-sm font-semibold text-[#541C2A]">
            <span>{stageLabel}</span>
            <span>{job.progress}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-[#C5A15B]/25 overflow-hidden">
            <motion.div
              className="h-full bg-[#D58A24] rounded-full"
              initial={false}
              animate={{ width: `${job.progress}%` }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
            />
          </div>
        </div>
      )}

      {(error || job?.status === 'failed') && (
        <div role="alert" className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-3 text-sm text-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error || job?.errorMessage || t.video.stages.failed}</span>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={requesting}
            className="inline-flex items-center gap-2 rounded-full bg-red-700 hover:bg-red-800 text-white px-5 py-2 text-xs font-semibold min-h-[40px]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.video.retryButton}</span>
          </button>
        </div>
      )}

      {/* Ready Video Preview + Download & Share */}
      {job?.status === 'ready' && job.videoUrl && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#3A111C] p-3 sm:p-4 flex flex-col items-center space-y-3">
            <video
              ref={videoRef}
              src={job.videoUrl}
              playsInline
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              onEnded={() => setVideoPlaying(false)}
              className={`rounded-xl shadow-xl bg-black max-h-[440px] w-auto ${
                job.aspectRatio === '9:16'
                  ? 'aspect-[9/16]'
                  : job.aspectRatio === '1:1'
                  ? 'aspect-square'
                  : 'aspect-video'
              }`}
            />

            {/* Custom Playback Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={toggleVideoPlay}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D58A24] text-[#FFF4DF] px-4 py-2 text-xs font-semibold min-h-[40px]"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{videoPlaying ? t.video.previewControls.pause : t.video.previewControls.play}</span>
              </button>
              <button
                type="button"
                onClick={toggleVideoMute}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A15B]/60 text-[#FFF4DF] px-4 py-2 text-xs font-semibold min-h-[40px]"
              >
                {videoMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{videoMuted ? t.video.previewControls.unmute : t.video.previewControls.mute}</span>
              </button>
              <button
                type="button"
                onClick={replayVideo}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A15B]/60 text-[#FFF4DF] px-4 py-2 text-xs font-semibold min-h-[40px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.video.previewControls.replay}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <motion.button
              type="button"
              onClick={handleDownload}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={SPRING_INTERACTIVE}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-6 py-3.5 text-sm font-bold min-h-[48px]"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.video.previewControls.downloadMp4}</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleShareVideo}
              disabled={sharingFile}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={SPRING_INTERACTIVE}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1E6B43] hover:bg-[#175535] text-white px-6 py-3.5 text-sm font-bold min-h-[48px] disabled:opacity-60"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.video.previewControls.shareVideo}</span>
            </motion.button>
          </div>

          <div className="rounded-2xl bg-white border border-[#C5A15B]/45 p-4 space-y-1">
            <p className="text-xs font-bold text-[#541C2A]">{t.video.statusGuideTitle}</p>
            <p className="text-xs text-[#493326]/80 leading-relaxed">{t.video.statusGuideBody}</p>
          </div>
        </div>
      )}

      {/* Primary Generate / Regenerate Button */}
      {!isRendering && (
        <motion.button
          type="button"
          onClick={handleGenerate}
          disabled={requesting}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.02, y: -1 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          transition={SPRING_INTERACTIVE}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-6 py-4 text-sm sm:text-base font-bold shadow-md min-h-[52px] disabled:opacity-60"
        >
          <Film className="w-5 h-5" aria-hidden="true" />
          <span>{job?.status === 'ready' ? t.video.regenerateButton : t.video.generateButton}</span>
        </motion.button>
      )}
    </div>
  );
}
