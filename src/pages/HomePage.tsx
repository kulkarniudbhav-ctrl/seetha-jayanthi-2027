import { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Camera, CheckCircle2, Film, Sparkles, Upload, AlertCircle } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAnimationContext } from '../components/animations/AnimationProvider';
import { DevotionalArtwork } from '../components/decorations/DevotionalArtwork';
import { BloomingLotus } from '../components/animations/BloomingLotus';
import { BrassDiya } from '../components/decorations/FestivalOrnaments';
import { VideoGeneratorPanel } from '../components/greeting/VideoGeneratorPanel';
import { SharePanel } from '../components/greeting/SharePanel';
import { processAndCompressPhoto, validateImageFile } from '../utils/imageProcessing';
import type { CreateGreetingResponse } from '../types/greeting';
import { SPRING_INTERACTIVE } from '../animations/transitions';

export function HomePage() {
  const { language, setLanguage, t } = useLanguage();
  const { prefersReducedMotion } = useAnimationContext();

  const [senderName, setSenderName] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState('');
  const [photoConsent, setPhotoConsent] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdGreeting, setCreatedGreeting] = useState<CreateGreetingResponse | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputId = useId();
  const cameraInputId = useId();
  const nameInputId = useId();
  const consentId = useId();

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const openCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      // Fallback to native file/camera picker if permission denied or unavailable
      cameraInputRef.current?.click();
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const vw = video.videoWidth || 720;
    const vh = video.videoHeight || 720;
    const size = Math.min(vw, vh);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror horizontally for natural selfie preview
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, (vw - size) / 2, (vh - size) / 2, size, size, 0, 0, size, size);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const captured = new File([blob], 'selfie-portrait.jpg', { type: 'image/jpeg' });
        handleFile(captured);
        stopCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateImageFile(file);
    if (validationErr === 'invalid_type') {
      setError(t.create.photoStep.invalidTypeError);
      return;
    }
    if (validationErr === 'too_large') {
      setError(t.create.photoStep.fileTooLargeError);
      return;
    }
    setError(null);
    if (photoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanName = senderName.trim().replace(/\s+/g, ' ');
    if (!cleanName || cleanName.length < 2) {
      setError(t.create.nameStep.requiredError);
      return;
    }
    if (!photoFile) {
      setError(t.create.photoStep.photoRequiredError);
      return;
    }
    if (!photoConsent) {
      setError(t.create.photoStep.consentRequiredError);
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const processedPhoto = await processAndCompressPhoto(photoFile, { zoom: 1, offsetY: 50 });
      const defaultMessage = t.create.messageStep.presets[0].text;

      const formData = new FormData();
      formData.append('senderName', cleanName);
      formData.append('language', language);
      formData.append('theme', 'royal-temple');
      formData.append('greetingMessage', defaultMessage);
      formData.append('photoStorageConsent', 'true');
      formData.append('futureCampaignConsent', 'false');
      formData.append('photo', processedPhoto);

      const res = await fetch('/api/greetings', {
        method: 'POST',
        body: formData,
      });
      const data = (await res.json()) as CreateGreetingResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || t.common.genericError);
      }

      setCreatedGreeting(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCreatedGreeting(null);
    setSenderName('');
    if (photoPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl('');
    setPhotoConsent(false);
    setError(null);
  };

  return (
    <main className="py-6 sm:py-10 px-4 sm:px-6 max-w-4xl mx-auto w-full space-y-8">
      {/* Compact, Warm Festival Header */}
      <section className="rounded-3xl bg-[#541C2A] text-[#FFF4DF] p-6 sm:p-8 border-2 border-[#C5A15B] shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 text-center md:text-left space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C5A15B]/20 border border-[#C5A15B]/60 px-3.5 py-1 text-xs sm:text-sm font-semibold text-[#F5D799]">
              <BrassDiya className="w-5 h-5" />
              <span>{t.hero.badge}</span>
            </div>
            <h1 className="font-festival text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              {t.hero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#FFF4DF]/90 leading-relaxed">
              {t.hero.subtitle}
            </p>
            <div className="flex justify-center md:justify-start pt-1">
              <BloomingLotus immediate size={76} delay={0.15} />
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="w-44 sm:w-52">
              <DevotionalArtwork priority />
            </div>
          </div>
        </div>
      </section>

      {/* ULTRA-SIMPLE 1-SCREEN CREATOR OR RESULT */}
      {!createdGreeting ? (
        <section className="rounded-3xl bg-[#FFFDF8] border-2 border-[#C5A15B]/70 shadow-xl p-5 sm:p-8 space-y-7">
          <form onSubmit={handleCreateVideo} noValidate className="space-y-7">
            {/* 1. SELECT LANGUAGE */}
            <div className="space-y-3">
              <span className="block text-base sm:text-lg font-bold text-[#541C2A]">
                1. {language === 'kn' ? 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ' : 'Select Language'}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  aria-pressed={language === 'en'}
                  className={`rounded-2xl py-4 px-4 text-base sm:text-lg font-bold border-2 transition-colors min-h-[56px] ${
                    language === 'en'
                      ? 'bg-[#541C2A] text-[#FFF4DF] border-[#541C2A] shadow-md'
                      : 'bg-white text-[#493326] border-[#C5A15B]/60 hover:border-[#541C2A]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('kn')}
                  aria-pressed={language === 'kn'}
                  className={`rounded-2xl py-4 px-4 text-base sm:text-lg font-bold border-2 transition-colors min-h-[56px] ${
                    language === 'kn'
                      ? 'bg-[#541C2A] text-[#FFF4DF] border-[#541C2A] shadow-md'
                      : 'bg-white text-[#493326] border-[#C5A15B]/60 hover:border-[#541C2A]'
                  }`}
                >
                  ಕನ್ನಡ (Kannada)
                </button>
              </div>
            </div>

            {/* 2. ENTER YOUR NAME */}
            <div className="space-y-2">
              <label htmlFor={nameInputId} className="block text-base sm:text-lg font-bold text-[#541C2A]">
                2. {t.create.nameStep.heading}
              </label>
              <input
                id={nameInputId}
                type="text"
                required
                maxLength={80}
                autoComplete="name"
                value={senderName}
                onChange={(e) => {
                  setSenderName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.create.nameStep.placeholder}
                className="w-full rounded-2xl border-2 border-[#C5A15B]/70 bg-white px-4 py-3.5 text-lg text-[#493326] min-h-[56px]"
              />
            </div>

            {/* 3. ADD YOUR PHOTO */}
            <div className="space-y-3">
              <span className="block text-base sm:text-lg font-bold text-[#541C2A]">
                3. {t.create.photoStep.heading}
              </span>

              <input
                id={fileInputId}
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label={t.create.photoStep.uploadButton}
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <input
                id={cameraInputId}
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="user"
                className="sr-only"
                aria-label={t.create.photoStep.cameraButton}
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              {cameraOpen && (
                <div className="rounded-2xl bg-[#3A111C] p-5 text-center space-y-4 border-2 border-[#C5A15B]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-60 h-60 mx-auto rounded-full object-cover border-4 border-[#C5A15B] -scale-x-100"
                  />
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="inline-flex items-center gap-2 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-7 py-3.5 text-base font-bold min-h-[52px]"
                    >
                      <Camera className="w-5 h-5" aria-hidden="true" />
                      <span>{t.create.photoStep.capturePhoto}</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="inline-flex items-center rounded-full border border-[#C5A15B]/70 text-[#FFF4DF] px-6 py-3.5 text-base font-semibold min-h-[52px]"
                    >
                      {t.create.photoStep.cancelCamera}
                    </button>
                  </div>
                </div>
              )}

              {!cameraOpen && photoPreviewUrl && (
                <div className="flex justify-center py-2">
                  <div className="w-36 h-36 rounded-full p-1.5 bg-gradient-to-br from-[#E6C77E] via-[#C5A15B] to-[#D58A24] shadow-md">
                    <img
                      src={photoPreviewUrl}
                      alt="Your selected portrait"
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  htmlFor={fileInputId}
                  className="cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#541C2A] bg-white hover:bg-[#541C2A]/5 text-[#541C2A] px-5 py-4 text-base font-bold min-h-[56px]"
                >
                  <Upload className="w-5 h-5" aria-hidden="true" />
                  <span>{photoPreviewUrl ? t.create.photoStep.replaceButton : t.create.photoStep.uploadButton}</span>
                </label>
                <button
                  type="button"
                  onClick={openCamera}
                  className="cursor-pointer inline-flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#C5A15B] bg-[#FDF9F0] hover:bg-[#C5A15B]/15 text-[#541C2A] px-5 py-4 text-base font-bold min-h-[56px]"
                >
                  <Camera className="w-5 h-5" aria-hidden="true" />
                  <span>{t.create.photoStep.cameraButton}</span>
                </button>
              </div>

              {/* Simple Consent Checkbox */}
              <div className="flex items-start gap-3 rounded-2xl bg-[#FDF9F0] border border-[#C5A15B]/50 p-4">
                <input
                  id={consentId}
                  type="checkbox"
                  checked={photoConsent}
                  onChange={(e) => {
                    setPhotoConsent(e.target.checked);
                    if (e.target.checked) setError(null);
                  }}
                  className="mt-1 h-5 w-5 accent-[#541C2A] shrink-0"
                />
                <label htmlFor={consentId} className="text-sm text-[#493326] font-medium cursor-pointer leading-relaxed">
                  {t.create.photoStep.photoConsentLabel}
                </label>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-2xl bg-red-50 border border-red-200 p-4 text-sm font-medium text-red-800">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {/* BIG SUBMIT BUTTON */}
            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02, y: -1 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={SPRING_INTERACTIVE}
              className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-8 py-4.5 text-lg font-bold shadow-lg min-h-[60px] disabled:opacity-60"
            >
              <Film className="w-6 h-6" aria-hidden="true" />
              <span>
                {submitting
                  ? t.create.previewStep.publishing
                  : language === 'kn'
                  ? 'ನನ್ನ ಶುಭಾಶಯ ವೀಡಿಯೊ ರಚಿಸಿ'
                  : 'Create My Greeting Video'}
              </span>
            </motion.button>
          </form>
        </section>
      ) : (
        <section className="rounded-3xl bg-[#FFFDF8] border-2 border-[#C5A15B]/70 shadow-xl p-5 sm:p-8 space-y-7">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#1E6B43]/15 text-[#1E6B43] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>
            <h2 className="font-festival text-3xl font-bold text-[#541C2A]">
              {t.create.successStep.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#493326]/85">{createdGreeting.senderName}</p>
          </div>

          {/* Primary Video Generator (Auto-generates or 1-tap generate) */}
          <VideoGeneratorPanel
            shareToken={createdGreeting.shareToken}
            senderName={createdGreeting.senderName}
            photoUrl={photoPreviewUrl || createdGreeting.photoUrl}
            language={createdGreeting.language}
            theme={createdGreeting.theme}
            greetingMessage={createdGreeting.greetingMessage}
            autoStart
          />

          {/* Share Webpage Link */}
          <div className="pt-4 border-t border-[#C5A15B]/35 space-y-4">
            <h3 className="font-festival text-xl font-bold text-[#541C2A] text-center">
              {t.video.tabWebpage}
            </h3>
            <SharePanel
              shareToken={createdGreeting.shareToken}
              senderName={createdGreeting.senderName}
              shareUrl={createdGreeting.shareUrl}
            />
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#541C2A]/35 px-6 py-3 text-sm font-bold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t.create.successStep.createAnotherButton}</span>
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
