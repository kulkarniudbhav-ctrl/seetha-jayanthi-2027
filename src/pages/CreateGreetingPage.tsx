import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Palette,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useMotionPreference } from '../hooks/useMotionPreference';
import type { CreateGreetingResponse, GreetingTheme } from '../types/greeting';
import { GREETING_THEMES } from '../utils/themes';
import { processAndCompressPhoto } from '../utils/imageProcessing';
import { PhotoUploader, type PhotoSelectionState } from '../components/forms/PhotoUploader';
import { GreetingCardView } from '../components/greeting/GreetingCardView';
import { SharePanel } from '../components/greeting/SharePanel';
import { VideoGeneratorPanel } from '../components/greeting/VideoGeneratorPanel';
import { BrassDiya } from '../components/decorations/FestivalOrnaments';
import { BloomingLotus } from '../components/animations/BloomingLotus';
import { stepTransitionVariants } from '../animations/variants';
import { SPRING_INTERACTIVE } from '../animations/transitions';

type StudioStep = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export function CreateGreetingPage() {
  const { language, t } = useLanguage();
  const { prefersReducedMotion } = useMotionPreference();
  const [searchParams] = useSearchParams();

  const parentToken = searchParams.get('ref') || '';
  const parentName = searchParams.get('from') || '';

  const [step, setStep] = useState<StudioStep>(1);
  const [senderName, setSenderName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameTouched, setNameTouched] = useState(false);

  const [photo, setPhoto] = useState<PhotoSelectionState>({
    file: null,
    previewUrl: '',
    zoom: 1,
    offsetY: 50,
  });
  const [photoConsent, setPhotoConsent] = useState(false);
  const [futureConsent, setFutureConsent] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [theme, setTheme] = useState<GreetingTheme>('royal-temple');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('traditional');
  const [greetingMessage, setGreetingMessage] = useState<string>(t.create.messageStep.presets[0].text);
  const [isCustomMessage, setIsCustomMessage] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdGreeting, setCreatedGreeting] = useState<CreateGreetingResponse | null>(null);
  const [successTab, setSuccessTab] = useState<'webpage' | 'video'>('webpage');

  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const nameInputId = useId();
  const nameHelpId = useId();
  const nameErrId = useId();
  const msgInputId = useId();
  const msgErrId = useId();

  // Keep preset message synced when user switches language unless they wrote a custom message
  useEffect(() => {
    if (!isCustomMessage) {
      const match = t.create.messageStep.presets.find((p) => p.id === selectedPresetId) ?? t.create.messageStep.presets[0];
      setGreetingMessage(match.text);
    }
  }, [language, isCustomMessage, selectedPresetId, t.create.messageStep.presets]);

  // Focus step heading on step change for accessibility
  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [step]);

  const validateNameValue = (val: string): string | null => {
    const trimmed = val.trim().replace(/\s+/g, ' ');
    if (!trimmed) return t.create.nameStep.requiredError;
    if (trimmed.length < 2 || trimmed.length > 80) return t.create.nameStep.lengthError;
    if (/^[\p{P}\p{S}\d\s]+$/u.test(trimmed)) return t.create.nameStep.invalidError;
    return null;
  };

  const validateMessageValue = (val: string): string | null => {
    const trimmed = val.trim();
    if (!trimmed) return t.create.messageStep.requiredError;
    if (trimmed.length < 4 || trimmed.length > 500) return t.create.messageStep.lengthError;
    return null;
  };

  const goNext = () => {
    if (step === 2) {
      const err = validateNameValue(senderName);
      setNameTouched(true);
      setNameError(err);
      if (err) {
        nameInputRef.current?.focus();
        return;
      }
      setSenderName(senderName.trim().replace(/\s+/g, ' '));
    }

    if (step === 3) {
      if (!photo.file) {
        setPhotoError(t.create.photoStep.photoRequiredError);
        return;
      }
      if (!photoConsent) {
        setPhotoError(t.create.photoStep.consentRequiredError);
        return;
      }
      setPhotoError(null);
    }

    if (step === 5) {
      const err = validateMessageValue(greetingMessage);
      setMessageError(err);
      if (err) return;
      setGreetingMessage(greetingMessage.trim());
    }

    setStep((prev) => Math.min(7, prev + 1) as StudioStep);
  };

  const goBack = () => {
    setStep((prev) => Math.max(1, prev - 1) as StudioStep);
  };

  const handlePublish = async () => {
    if (submitting) return;
    const nameErr = validateNameValue(senderName);
    if (nameErr || !photo.file || !photoConsent) {
      setSubmitError(t.common.genericError);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setUploadProgress(20);

    try {
      const processedPhoto = await processAndCompressPhoto(photo.file, {
        zoom: photo.zoom,
        offsetY: photo.offsetY,
      });
      setUploadProgress(55);

      const formData = new FormData();
      formData.append('senderName', senderName.trim().replace(/\s+/g, ' '));
      formData.append('language', language);
      formData.append('theme', theme);
      formData.append('greetingMessage', greetingMessage.trim());
      formData.append('photoStorageConsent', 'true');
      formData.append('futureCampaignConsent', futureConsent ? 'true' : 'false');
      if (parentToken) {
        formData.append('parentGreetingToken', parentToken);
      }
      formData.append('photo', processedPhoto);

      const res = await fetch('/api/greetings', {
        method: 'POST',
        body: formData,
      });
      setUploadProgress(90);

      const data = (await res.json()) as CreateGreetingResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || t.common.genericError);
      }

      setUploadProgress(100);
      setCreatedGreeting(data);
      setStep(7);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.common.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = [
    t.create.steps.welcome,
    t.create.steps.name,
    t.create.steps.photo,
    t.create.steps.theme,
    t.create.steps.message,
    t.create.steps.preview,
    t.create.steps.share,
  ];

  return (
    <main className="py-5 sm:py-12 px-3 sm:px-6 max-w-5xl mx-auto w-full">
      {/* Referral Banner if arriving from an existing greeting */}
      {parentToken && (
        <div className="mb-4 sm:mb-6 rounded-2xl bg-[#541C2A] text-[#FFF4DF] px-4 sm:px-5 py-3 border border-[#C5A15B]/60 flex items-center gap-3 text-xs sm:text-sm">
          <Sparkles className="w-4 h-4 text-[#D58A24] shrink-0" aria-hidden="true" />
          <span>
            {t.create.referralBanner.replace('{name}', parentName || 'a loved one')}
          </span>
        </div>
      )}

      {/* Progress Indicator */}
      <nav aria-label="Progress" className="mb-5 sm:mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-[#541C2A] mb-2">
          <span>{t.create.pageTitle}</span>
          <span>
            {t.create.stepOf.replace('{current}', String(step)).replace('{total}', '7')}
          </span>
        </div>
        <div className="h-2 rounded-full bg-[#C5A15B]/25 overflow-hidden">
          <motion.div
            className="h-full bg-[#D58A24] rounded-full"
            initial={false}
            animate={{ width: `${(step / 7) * 100}%` }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3 }}
          />
        </div>
        <ol className="hidden sm:grid grid-cols-7 gap-2 mt-3 text-[11px] text-center">
          {stepLabels.map((label, idx) => {
            const num = idx + 1;
            const active = num === step;
            const done = num < step;
            return (
              <li
                key={label}
                aria-current={active ? 'step' : undefined}
                className={`font-medium truncate ${
                  active ? 'text-[#541C2A] font-bold' : done ? 'text-[#D58A24]' : 'text-[#493326]/55'
                }`}
              >
                {label}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step Content Container */}
      <div className="rounded-3xl bg-[#FFFDF8] border border-[#C5A15B]/55 shadow-xl p-5 sm:p-8 lg:p-10">
        <AnimatePresence mode="wait">
          {/* STEP 1: WELCOME */}
          {step === 1 && (
            <motion.section
              key="step-1"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="text-center max-w-2xl mx-auto space-y-6 py-4"
            >
              <div className="flex justify-center gap-3 items-center">
                <BrassDiya className="w-10 h-10" />
                <BloomingLotus immediate size={84} delay={0.1} />
                <BrassDiya className="w-10 h-10" />
              </div>
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A] outline-none"
              >
                {t.create.welcome.heading}
              </h1>
              <p className="text-base sm:text-lg text-[#493326]/90 leading-relaxed">
                {t.create.welcome.body}
              </p>
              <ul className="text-left max-w-md mx-auto space-y-2.5 bg-[#FDF9F0] rounded-2xl p-5 border border-[#C5A15B]/40">
                {t.create.welcome.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#493326]">
                    <Check className="w-4 h-4 text-[#D58A24] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <motion.button
                  type="button"
                  onClick={() => setStep(2)}
                  whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={SPRING_INTERACTIVE}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-8 py-4 text-base font-bold shadow-md transition-colors min-h-[52px]"
                >
                  <span>{t.create.welcome.startButton}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              </div>
            </motion.section>
          )}

          {/* STEP 2: ENTER YOUR NAME */}
          {step === 2 && (
            <motion.section
              key="step-2"
              variants={prefersReducedMotion ? undefined : stepTransitionVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              className="max-w-xl mx-auto space-y-6"
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-festival text-3xl font-bold text-[#541C2A] outline-none"
              >
                {t.create.nameStep.heading}
              </h1>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  goNext();
                }}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label htmlFor={nameInputId} className="block text-sm font-semibold text-[#541C2A] mb-1.5">
                    {t.create.nameStep.label} <span aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id={nameInputId}
                    name="senderName"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    enterKeyHint="next"
                    value={senderName}
                    aria-describedby={`${nameHelpId}${nameError ? ` ${nameErrId}` : ''}`}
                    aria-invalid={Boolean(nameError)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSenderName(val);
                      if (nameError) {
                        setNameError(validateNameValue(val));
                      }
                    }}
                    onBlur={() => {
                      setNameTouched(true);
                      setNameError(validateNameValue(senderName));
                    }}
                    placeholder={t.create.nameStep.placeholder}
                    className="w-full rounded-xl border border-[#C5A15B]/70 bg-white px-4 py-3 text-base text-[#493326] min-h-[48px]"
                  />
                  <p id={nameHelpId} className="text-xs text-[#493326]/75 mt-1.5">
                    {t.create.nameStep.helper}
                  </p>
                  {nameTouched && nameError && (
                    <p id={nameErrId} role="alert" className="text-sm text-red-700 font-medium mt-1.5">
                      {nameError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 px-5 py-3 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>{t.create.navButtons.back}</span>
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-7 py-3 text-sm font-bold min-h-[48px]"
                  >
                    <span>{t.create.navButtons.next}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </motion.section>
          )}

          {/* STEP 3: UPLOAD PHOTOGRAPH */}
          {step === 3 && (
            <motion.section
              key="step-3"
              variants={prefersReducedMotion ? undefined : stepTransitionVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              className="max-w-2xl mx-auto space-y-6"
            >
              <div className="space-y-1.5">
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-festival text-3xl font-bold text-[#541C2A] outline-none"
                >
                  {t.create.photoStep.heading}
                </h1>
                <p className="text-sm sm:text-base text-[#493326]/85">{t.create.photoStep.subtitle}</p>
              </div>

              <PhotoUploader
                value={photo}
                onChange={setPhoto}
                photoConsent={photoConsent}
                onPhotoConsentChange={setPhotoConsent}
                futureConsent={futureConsent}
                onFutureConsentChange={setFutureConsent}
                error={photoError}
                onError={setPhotoError}
              />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 px-5 py-3 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.navButtons.back}</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-7 py-3 text-sm font-bold min-h-[48px]"
                >
                  <span>{t.create.navButtons.next}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 4: SELECT THEME + LIVE PREVIEW */}
          {step === 4 && (
            <motion.section
              key="step-4"
              variants={prefersReducedMotion ? undefined : stepTransitionVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              className="space-y-6"
            >
              <div className="space-y-1.5">
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-festival text-3xl font-bold text-[#541C2A] outline-none"
                >
                  {t.create.themeStep.heading}
                </h1>
                <p className="text-sm sm:text-base text-[#493326]/85">{t.create.themeStep.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Theme Selector */}
                <fieldset className="lg:col-span-5 space-y-3">
                  <legend className="visually-hidden">{t.create.themeStep.heading}</legend>
                  {(Object.keys(GREETING_THEMES) as GreetingTheme[]).map((themeKey) => {
                    const info = t.create.themeStep.themes[themeKey];
                    const cfg = GREETING_THEMES[themeKey];
                    const selected = theme === themeKey;
                    return (
                      <label
                        key={themeKey}
                        className={`flex items-start gap-3.5 rounded-2xl p-4 border-2 cursor-pointer transition-all ${
                          selected
                            ? 'border-[#541C2A] bg-[#541C2A]/5 shadow-sm'
                            : 'border-[#C5A15B]/45 bg-white hover:border-[#C5A15B]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="greetingTheme"
                          value={themeKey}
                          checked={selected}
                          onChange={() => setTheme(themeKey)}
                          className="mt-1 h-4 w-4 accent-[#541C2A]"
                        />
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-festival text-lg font-bold text-[#541C2A] flex items-center gap-1.5">
                              <Palette className="w-4 h-4 text-[#D58A24]" aria-hidden="true" />
                              {info.name}
                            </span>
                            <div className="flex items-center gap-1" aria-hidden="true">
                              {cfg.swatchColors.map((hex) => (
                                <span
                                  key={hex}
                                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-[#493326]/80">{info.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </fieldset>

                {/* Live Preview */}
                <div className="lg:col-span-7">
                  <GreetingCardView
                    senderName={senderName}
                    photoUrl={photo.previewUrl}
                    photoPositionY={photo.offsetY}
                    theme={theme}
                    greetingMessage={greetingMessage}
                    language={language}
                    compact
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 px-5 py-3 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.navButtons.back}</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-7 py-3 text-sm font-bold min-h-[48px]"
                >
                  <span>{t.create.navButtons.next}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 5: MESSAGE SELECTION + LIVE PREVIEW */}
          {step === 5 && (
            <motion.section
              key="step-5"
              variants={prefersReducedMotion ? undefined : stepTransitionVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              className="space-y-6"
            >
              <div className="space-y-1.5">
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-festival text-3xl font-bold text-[#541C2A] outline-none"
                >
                  {t.create.messageStep.heading}
                </h1>
                <p className="text-sm sm:text-base text-[#493326]/85">{t.create.messageStep.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-5">
                  <div className="space-y-2.5">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#D58A24]">
                      {t.create.messageStep.presetsLabel}
                    </span>
                    {t.create.messageStep.presets.map((preset) => {
                      const active = !isCustomMessage && selectedPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setSelectedPresetId(preset.id);
                            setIsCustomMessage(false);
                            setGreetingMessage(preset.text);
                            setMessageError(null);
                          }}
                          className={`w-full text-left rounded-xl p-3.5 border transition-colors ${
                            active
                              ? 'border-[#541C2A] bg-[#541C2A]/5'
                              : 'border-[#C5A15B]/45 bg-white hover:border-[#C5A15B]'
                          }`}
                        >
                          <span className="block text-xs font-bold text-[#541C2A] mb-1">
                            {preset.category}
                          </span>
                          <span className="block text-xs sm:text-sm text-[#493326]/85 line-clamp-2">
                            {preset.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label htmlFor={msgInputId} className="block text-sm font-semibold text-[#541C2A] mb-1.5">
                      {t.create.messageStep.customLabel}
                    </label>
                    <textarea
                      id={msgInputId}
                      rows={4}
                      maxLength={500}
                      value={greetingMessage}
                      aria-describedby={messageError ? msgErrId : undefined}
                      aria-invalid={Boolean(messageError)}
                      onChange={(e) => {
                        setIsCustomMessage(true);
                        setGreetingMessage(e.target.value);
                        if (messageError) {
                          setMessageError(validateMessageValue(e.target.value));
                        }
                      }}
                      placeholder={t.create.messageStep.customPlaceholder}
                      className="w-full rounded-xl border border-[#C5A15B]/70 bg-white px-4 py-3 text-base text-[#493326]"
                    />
                    <div className="flex justify-between text-xs text-[#493326]/70 mt-1">
                      <span>
                        {t.create.messageStep.charCount.replace('{count}', String(greetingMessage.length))}
                      </span>
                    </div>
                    {messageError && (
                      <p id={msgErrId} role="alert" className="text-sm text-red-700 font-medium mt-1">
                        {messageError}
                      </p>
                    )}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="lg:col-span-7">
                  <GreetingCardView
                    senderName={senderName}
                    photoUrl={photo.previewUrl}
                    photoPositionY={photo.offsetY}
                    theme={theme}
                    greetingMessage={greetingMessage}
                    language={language}
                    compact
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-full border border-[#541C2A]/30 px-5 py-3 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.navButtons.back}</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-7 py-3 text-sm font-bold min-h-[48px]"
                >
                  <span>{t.create.navButtons.next}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 6: FULL LIVE PREVIEW & PUBLISH */}
          {step === 6 && (
            <motion.section
              key="step-6"
              variants={prefersReducedMotion ? undefined : stepTransitionVariants}
              initial={prefersReducedMotion ? false : 'initial'}
              animate="animate"
              exit={prefersReducedMotion ? undefined : 'exit'}
              className="space-y-6"
            >
              <div className="text-center space-y-1.5">
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-festival text-3xl font-bold text-[#541C2A] outline-none"
                >
                  {t.create.previewStep.heading}
                </h1>
                <p className="text-sm sm:text-base text-[#493326]/85">{t.create.previewStep.subtitle}</p>
              </div>

              <GreetingCardView
                senderName={senderName}
                photoUrl={photo.previewUrl}
                photoPositionY={photo.offsetY}
                theme={theme}
                greetingMessage={greetingMessage}
                language={language}
              />

              {submitError && (
                <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 text-center">
                  {submitError}
                </div>
              )}

              {submitting && (
                <div className="space-y-2 max-w-md mx-auto text-center" role="status" aria-live="polite">
                  <p className="text-sm font-medium text-[#541C2A]">
                    {t.create.previewStep.uploadingProgress.replace('{percent}', String(uploadProgress))}
                  </p>
                  <div className="h-2 rounded-full bg-[#C5A15B]/30 overflow-hidden">
                    <div
                      className="h-full bg-[#D58A24] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#541C2A]/30 px-6 py-3.5 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px] disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.previewStep.editDetails}</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePublish}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#D58A24] hover:bg-[#C0781B] text-[#FFF4DF] px-8 py-4 text-base font-bold shadow-lg min-h-[52px] disabled:opacity-60"
                >
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>{submitting ? t.create.previewStep.publishing : t.create.previewStep.publishButton}</span>
                </button>
              </div>
            </motion.section>
          )}

          {/* STEP 7: SUCCESS & SHARE */}
          {step === 7 && createdGreeting && (
            <motion.section
              key="step-7"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl mx-auto space-y-6 text-center py-2"
            >
              <div className="flex justify-center">
                <BloomingLotus immediate size={92} delay={0.05} />
              </div>
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="w-16 h-16 rounded-full bg-[#1E6B43]/15 text-[#1E6B43] flex items-center justify-center mx-auto"
              >
                <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
              </motion.div>

              <div className="space-y-2">
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="font-festival text-3xl sm:text-4xl font-bold text-[#541C2A] outline-none"
                >
                  {t.create.successStep.heading}
                </h1>
                <p className="text-sm sm:text-base text-[#493326]/85">{t.create.successStep.subtitle}</p>
              </div>

              {/* Two Prominent Options: View & Share Webpage vs Create & Share Greeting Video */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="tablist" aria-label="Sharing format">
                <button
                  type="button"
                  role="tab"
                  aria-selected={successTab === 'webpage'}
                  onClick={() => setSuccessTab('webpage')}
                  className={`rounded-2xl px-4 py-3.5 text-sm font-bold border-2 transition-colors min-h-[50px] ${
                    successTab === 'webpage'
                      ? 'bg-[#541C2A] text-[#FFF4DF] border-[#541C2A]'
                      : 'bg-white text-[#541C2A] border-[#C5A15B]/60 hover:border-[#541C2A]'
                  }`}
                >
                  {t.video.tabWebpage}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={successTab === 'video'}
                  onClick={() => setSuccessTab('video')}
                  className={`rounded-2xl px-4 py-3.5 text-sm font-bold border-2 transition-colors min-h-[50px] ${
                    successTab === 'video'
                      ? 'bg-[#541C2A] text-[#FFF4DF] border-[#541C2A]'
                      : 'bg-white text-[#541C2A] border-[#C5A15B]/60 hover:border-[#541C2A]'
                  }`}
                >
                  {t.video.tabVideo}
                </button>
              </div>

              {successTab === 'webpage' ? (
                <div className="text-left">
                  <SharePanel
                    shareToken={createdGreeting.shareToken}
                    senderName={createdGreeting.senderName}
                    shareUrl={createdGreeting.shareUrl}
                  />
                </div>
              ) : (
                <VideoGeneratorPanel
                  shareToken={createdGreeting.shareToken}
                  senderName={createdGreeting.senderName}
                />
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-[#C5A15B]/30">
                <a
                  href={`/g/${createdGreeting.shareToken}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#541C2A] hover:bg-[#3A111C] text-[#FFF4DF] px-6 py-3.5 text-sm font-semibold min-h-[48px]"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>{t.create.successStep.viewGreetingButton}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedGreeting(null);
                    setSenderName('');
                    setPhoto({ file: null, previewUrl: '', zoom: 1, offsetY: 50 });
                    setPhotoConsent(false);
                    setFutureConsent(false);
                    setStep(1);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-[#541C2A]/35 px-6 py-3.5 text-sm font-semibold text-[#541C2A] hover:bg-[#541C2A]/5 min-h-[48px]"
                >
                  <span>{t.create.successStep.createAnotherButton}</span>
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
