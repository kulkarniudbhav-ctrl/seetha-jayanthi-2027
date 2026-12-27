import { useEffect, useId, useRef, useState } from 'react';
import { Camera, Upload, RotateCcw, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../hooks/useLanguage';
import { validateImageFile } from '../../utils/imageProcessing';

export interface PhotoSelectionState {
  file: File | null;
  previewUrl: string;
  zoom: number;
  offsetY: number;
}

interface PhotoUploaderProps {
  value: PhotoSelectionState;
  onChange: (next: PhotoSelectionState) => void;
  photoConsent: boolean;
  onPhotoConsentChange: (checked: boolean) => void;
  futureConsent: boolean;
  onFutureConsentChange: (checked: boolean) => void;
  error: string | null;
  onError: (msg: string | null) => void;
}

export function PhotoUploader({
  value,
  onChange,
  photoConsent,
  onPhotoConsentChange,
  futureConsent,
  onFutureConsentChange,
  error,
  onError,
}: PhotoUploaderProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraSupported] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    return Boolean(navigator.mediaDevices?.getUserMedia) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  });

  const photoConsentId = useId();
  const futureConsentId = useId();
  const zoomId = useId();
  const posId = useId();

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    const validationErr = validateImageFile(file);
    if (validationErr === 'invalid_type') {
      onError(t.create.photoStep.invalidTypeError);
      return;
    }
    if (validationErr === 'too_large') {
      onError(t.create.photoStep.fileTooLargeError);
      return;
    }
    onError(null);
    if (value.previewUrl && value.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(value.previewUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    onChange({
      file,
      previewUrl,
      zoom: 1,
      offsetY: 50,
    });
  };

  const openCamera = async () => {
    onError(null);
    // On mobile devices without getUserMedia or when preferred, fall back to native capture input
    if (!navigator.mediaDevices?.getUserMedia) {
      if (mobileCameraInputRef.current) {
        mobileCameraInputRef.current.click();
      } else {
        onError(t.create.photoStep.cameraUnavailableError);
      }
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
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        onError(t.create.photoStep.cameraPermissionError);
      } else if (mobileCameraInputRef.current) {
        mobileCameraInputRef.current.click();
      } else {
        onError(t.create.photoStep.cameraUnavailableError);
      }
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    const size = Math.min(video.videoWidth || 720, video.videoHeight || 720);
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sx = ((video.videoWidth || size) - size) / 2;
    const sy = ((video.videoHeight || size) - size) / 2;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, size, size);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], 'camera-portrait.jpg', { type: 'image/jpeg' });
        handleFilePicked(capturedFile);
        closeCamera();
      },
      'image/jpeg',
      0.9
    );
  };

  const removePhoto = () => {
    if (value.previewUrl && value.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(value.previewUrl);
    }
    onChange({ file: null, previewUrl: '', zoom: 1, offsetY: 50 });
  };

  return (
    <div className="space-y-6">
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="visually-hidden"
        aria-label={t.create.photoStep.uploadButton}
        onChange={(e) => {
          handleFilePicked(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={mobileCameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="user"
        className="visually-hidden"
        aria-label={t.create.photoStep.cameraButton}
        onChange={(e) => {
          handleFilePicked(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Camera Live View */}
      {cameraOpen && (
        <div className="rounded-2xl bg-[#3A111C] p-4 text-center space-y-4 border border-[#C5A15B]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-64 h-64 mx-auto rounded-full object-cover border-4 border-[#C5A15B]"
          />
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={captureFromCamera}
              className="inline-flex items-center gap-2 rounded-full bg-[#D58A24] text-[#FFF4DF] px-6 py-3 font-semibold min-h-[48px]"
            >
              <Camera className="w-4 h-4" aria-hidden="true" />
              <span>{t.create.photoStep.capturePhoto}</span>
            </button>
            <button
              type="button"
              onClick={closeCamera}
              className="inline-flex items-center rounded-full border border-[#C5A15B]/60 text-[#FFF4DF] px-5 py-3 font-medium min-h-[48px]"
            >
              {t.create.photoStep.cancelCamera}
            </button>
          </div>
        </div>
      )}

      {/* Photo Preview & Framing Controls */}
      {!cameraOpen && value.previewUrl ? (
        <div className="rounded-2xl bg-[#FDF9F0] border border-[#C5A15B]/55 p-5 space-y-5">
          <div className="flex flex-col items-center gap-4">
            <div className="w-44 h-44 rounded-full p-1.5 bg-gradient-to-br from-[#E6C77E] via-[#C5A15B] to-[#D58A24] shadow-lg">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#493326]/10">
                <img
                  src={value.previewUrl}
                  alt="Selected portrait preview"
                  className="w-full h-full object-cover transition-transform duration-150"
                  style={{
                    objectPosition: `50% ${value.offsetY}%`,
                    transform: `scale(${value.zoom})`,
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[44px]"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{t.create.photoStep.replaceButton}</span>
              </button>
              {cameraSupported && (
                <button
                  type="button"
                  onClick={openCamera}
                  className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[44px]"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.photoStep.cameraButton}</span>
                </button>
              )}
              <button
                type="button"
                onClick={removePhoto}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 min-h-[44px]"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.create.photoStep.removeButton}</span>
              </button>
            </div>
          </div>

          {/* Crop / Reposition Controls */}
          <div className="space-y-3 pt-3 border-t border-[#C5A15B]/30">
            <p className="text-xs text-[#493326]/75">{t.create.photoStep.cropHint}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor={zoomId} className="block text-xs font-semibold text-[#541C2A] mb-1">
                  {t.create.photoStep.zoomLabel} ({value.zoom.toFixed(1)}x)
                </label>
                <input
                  id={zoomId}
                  type="range"
                  min="1"
                  max="2.2"
                  step="0.1"
                  value={value.zoom}
                  onChange={(e) => onChange({ ...value, zoom: Number(e.target.value) })}
                  className="w-full accent-[#541C2A] min-h-[40px]"
                />
              </div>
              <div>
                <label htmlFor={posId} className="block text-xs font-semibold text-[#541C2A] mb-1">
                  {t.create.photoStep.positionLabel} ({value.offsetY}%)
                </label>
                <input
                  id={posId}
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={value.offsetY}
                  onChange={(e) => onChange({ ...value, offsetY: Number(e.target.value) })}
                  className="w-full accent-[#541C2A] min-h-[40px]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...value, zoom: 1, offsetY: 50 })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#541C2A] hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.create.photoStep.resetCrop}</span>
            </button>
          </div>
        </div>
      ) : (
        !cameraOpen && (
          <div className="rounded-2xl border-2 border-dashed border-[#C5A15B]/70 bg-[#FDF9F0] p-6 sm:p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#541C2A]/10 text-[#541C2A] flex items-center justify-center mx-auto">
              <Upload className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-6 py-3.5 text-sm font-semibold min-h-[48px] transition-colors"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{t.create.photoStep.uploadButton}</span>
              </button>
              {cameraSupported && (
                <button
                  type="button"
                  onClick={openCamera}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#541C2A] text-[#541C2A] hover:bg-[#541C2A]/5 px-6 py-3.5 text-sm font-semibold min-h-[48px] transition-colors"
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.photoStep.cameraButton}</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[#493326]/70">JPEG, PNG, WebP • Max 5 MB</p>
          </div>
        )
      )}

      {/* Privacy Notice & Explicit Consents */}
      <div className="rounded-2xl bg-[#FFFDF8] border border-[#C5A15B]/55 p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-[#541C2A] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-[#541C2A]">{t.create.photoStep.privacyNoticeTitle}</h3>
            <p className="text-xs sm:text-sm text-[#493326]/85 leading-relaxed">
              {t.create.photoStep.privacyNoticeBody}
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-[#C5A15B]/25">
          {/* Required photo storage consent */}
          <div className="flex items-start gap-3">
            <input
              id={photoConsentId}
              type="checkbox"
              checked={photoConsent}
              onChange={(e) => {
                onPhotoConsentChange(e.target.checked);
                if (e.target.checked) onError(null);
              }}
              required
              className="mt-1 h-5 w-5 rounded border-[#541C2A]/50 accent-[#541C2A] shrink-0"
            />
            <label htmlFor={photoConsentId} className="text-xs sm:text-sm text-[#493326] font-medium cursor-pointer">
              {t.create.photoStep.photoConsentLabel} <span className="text-[#541C2A]" aria-hidden="true">*</span>
            </label>
          </div>

          {/* Separate Optional Future Campaign Consent (unchecked by default) */}
          <div className="flex items-start gap-3">
            <input
              id={futureConsentId}
              type="checkbox"
              checked={futureConsent}
              onChange={(e) => onFutureConsentChange(e.target.checked)}
              className="mt-1 h-5 w-5 rounded border-[#541C2A]/50 accent-[#541C2A] shrink-0"
            />
            <div>
              <label htmlFor={futureConsentId} className="text-xs sm:text-sm text-[#493326]/90 cursor-pointer block">
                {t.create.photoStep.futureConsentLabel}
              </label>
              <span className="text-[11px] text-[#493326]/65 block mt-0.5">
                {t.create.photoStep.futureConsentHint}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
