export interface TranslationDictionary {
  brand: {
    name: string;
    subtitle: string;
    eventDate: string;
    eventDayLabel: string;
  };
  nav: {
    home: string;
    create: string;
    about: string;
    admin: string;
    languageLabel: string;
    pauseMotion: string;
    playMotion: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    badge: string;
    title: string;
    kannadaSub: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    datePill: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    p1: string;
    p2: string;
    values: Array<{ title: string; desc: string }>;
  };
  blessingsSection: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    cards: Array<{ title: string; text: string }>;
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    steps: Array<{ step: string; title: string; desc: string }>;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButton: string;
  };
  create: {
    pageTitle: string;
    stepOf: string;
    referralBanner: string;
    steps: {
      welcome: string;
      name: string;
      photo: string;
      theme: string;
      message: string;
      preview: string;
      share: string;
    };
    welcome: {
      heading: string;
      body: string;
      highlights: string[];
      startButton: string;
    };
    nameStep: {
      heading: string;
      label: string;
      placeholder: string;
      helper: string;
      requiredError: string;
      lengthError: string;
      invalidError: string;
    };
    photoStep: {
      heading: string;
      subtitle: string;
      uploadButton: string;
      cameraButton: string;
      replaceButton: string;
      removeButton: string;
      cropHint: string;
      zoomLabel: string;
      positionLabel: string;
      resetCrop: string;
      privacyNoticeTitle: string;
      privacyNoticeBody: string;
      photoConsentLabel: string;
      futureConsentLabel: string;
      futureConsentHint: string;
      photoRequiredError: string;
      consentRequiredError: string;
      invalidTypeError: string;
      fileTooLargeError: string;
      cameraUnavailableError: string;
      cameraPermissionError: string;
      capturePhoto: string;
      cancelCamera: string;
      compressing: string;
    };
    themeStep: {
      heading: string;
      subtitle: string;
      themes: {
        'royal-temple': { name: string; desc: string };
        'lotus-garden': { name: string; desc: string };
        'golden-celebration': { name: string; desc: string };
      };
    };
    messageStep: {
      heading: string;
      subtitle: string;
      presetsLabel: string;
      customLabel: string;
      customPlaceholder: string;
      charCount: string;
      requiredError: string;
      lengthError: string;
      presets: Array<{ id: string; category: string; text: string }>;
    };
    previewStep: {
      heading: string;
      subtitle: string;
      editDetails: string;
      publishButton: string;
      publishing: string;
      uploadingProgress: string;
    };
    successStep: {
      heading: string;
      subtitle: string;
      linkLabel: string;
      copyButton: string;
      copied: string;
      whatsappButton: string;
      smsButton: string;
      webShareButton: string;
      viewGreetingButton: string;
      createAnotherButton: string;
      shareNote: string;
      shareMessageTemplate: string;
    };
    navButtons: {
      back: string;
      next: string;
    };
  };
  greetingPage: {
    loading: string;
    festivalLabel: string;
    sentBy: string;
    blessingsFrom: string;
    createOwnCta: string;
    createOwnSub: string;
    shareThisTitle: string;
    notFoundTitle: string;
    notFoundBody: string;
    notFoundCta: string;
    backHome: string;
  };
  admin: {
    title: string;
    subtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    passcodeLabel: string;
    passcodePlaceholder: string;
    loginButton: string;
    loggingIn: string;
    loginError: string;
    logout: string;
    storageModeLabel: string;
    stats: {
      totalGreetings: string;
      uniqueCreators: string;
      originalGreetings: string;
      referralGreetings: string;
      totalShares: string;
      languageSplit: string;
      trendsTitle: string;
      shareBreakdownTitle: string;
      noData: string;
    };
    table: {
      title: string;
      searchPlaceholder: string;
      allLanguages: string;
      allThemes: string;
      exportCsv: string;
      sender: string;
      language: string;
      theme: string;
      created: string;
      referral: string;
      consent: string;
      shares: string;
      actions: string;
      original: string;
      referredBy: string;
      photoConsentShort: string;
      futureConsentShort: string;
      inspect: string;
      delete: string;
      confirmDelete: string;
      empty: string;
    };
    modal: {
      title: string;
      close: string;
      token: string;
      message: string;
      campaign: string;
      photoConsent: string;
      futureConsent: string;
      yes: string;
      no: string;
    };
    videos: {
      totalGenerated: string;
      totalFailed: string;
      storageUsage: string;
      registryTitle: string;
      status: string;
      aspectRatio: string;
      size: string;
      empty: string;
      confirmDelete: string;
    };
  };
  video: {
    sectionTitle: string;
    sectionSubtitle: string;
    tabWebpage: string;
    tabVideo: string;
    formatLabel: string;
    musicTitle: string;
    musicDesc: string;
    musicToggle: string;
    musicPreviewPlay: string;
    musicPreviewStop: string;
    volumeLabel: string;
    generateButton: string;
    regenerateButton: string;
    retryButton: string;
    stages: {
      preparing: string;
      rendering: string;
      audio: string;
      finalizing: string;
      ready: string;
      failed: string;
    };
    previewControls: {
      play: string;
      pause: string;
      mute: string;
      unmute: string;
      replay: string;
      downloadMp4: string;
      shareVideo: string;
    };
    statusGuideTitle: string;
    statusGuideBody: string;
  };
  footer: {
    tagline: string;
    privacyNote: string;
    copyright: string;
  };
  common: {
    genericError: string;
    retry: string;
  };
}

export const en: TranslationDictionary = {
  brand: {
    name: 'Seetha Jayanthi 2027',
    subtitle: 'Sacred Celebration of Goddess Sita',
    eventDate: '14 May 2027',
    eventDayLabel: 'Friday, 14 May 2027',
  },
  nav: {
    home: 'Home',
    create: 'Create Greeting',
    about: 'About',
    admin: 'Admin',
    languageLabel: 'Language',
    pauseMotion: 'Pause petals',
    playMotion: 'Play petals',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },
  hero: {
    badge: '14 May 2027 • Vaishaakha Shukla Navami',
    title: 'Celebrate Seetha Jayanthi 2027',
    kannadaSub: 'ಸೀತಾ ಜಯಂತಿ ೨೦೨೭ — ಶುಭಾಶಯಗಳು',
    subtitle:
      'Share the grace, devotion, and timeless blessings of Goddess Sita and Lord Rama through a personalised greeting featuring your own photograph.',
    primaryCta: 'Create Your Greeting',
    secondaryCta: 'About Seetha Jayanthi',
    datePill: '14 May 2027',
  },
  about: {
    eyebrow: 'Sacred Tradition',
    heading: 'The Spirit of Seetha Jayanthi',
    p1: 'Observed on the auspicious Navami of the Shukla Paksha in the month of Vaisakha, Seetha Jayanthi commemorates the divine appearance of Goddess Sita — embodiment of purity, courage, compassion, and unwavering dharma.',
    p2: 'Across homes and temples, families light brass diyas, offer lotus blossoms, and recite sacred verses of the Ramayana. This digital celebration lets you send a warm, personal blessing with your own portrait to loved ones near and far.',
    values: [
      {
        title: 'Devotion & Grace',
        desc: 'Honouring Maa Sita’s enduring strength, serenity, and sacred bond with Sri Rama.',
      },
      {
        title: 'Personal Connection',
        desc: 'Every greeting carries your real photograph and heartfelt words in English or Kannada.',
      },
      {
        title: 'Chain of Blessings',
        desc: 'Recipients can craft and pass forward their own greeting, uniting family and friends.',
      },
    ],
  },
  blessingsSection: {
    eyebrow: 'Festival Blessings',
    heading: 'Auspicious Wishes to Share',
    subtitle: 'Choose from traditional blessings or compose your own heartfelt message.',
    cards: [
      {
        title: 'Traditional Blessing',
        text: 'May Goddess Sita and Lord Rama shower your home with peace, righteousness, and enduring grace on this sacred Seetha Jayanthi.',
      },
      {
        title: 'Happiness & Prosperity',
        text: 'Wishing you and your family abundant joy, good health, and auspicious beginnings on Seetha Jayanthi 2027.',
      },
      {
        title: 'Peace & Family Wellbeing',
        text: 'May the gentle light of Maa Sita’s blessings fill every corner of your life with harmony, warmth, and devotion.',
      },
    ],
  },
  howItWorks: {
    eyebrow: 'Simple & Personal',
    heading: 'Create & Share in Minutes',
    steps: [
      {
        step: '01',
        title: 'Add Your Name & Photo',
        desc: 'Upload a portrait or take a photo right from your camera, then frame it with care.',
      },
      {
        step: '02',
        title: 'Choose Theme & Blessing',
        desc: 'Pick Royal Temple, Lotus Garden, or Golden Celebration and select your message.',
      },
      {
        step: '03',
        title: 'Share Your Unique Link',
        desc: 'Send your interactive greeting page via WhatsApp or SMS so loved ones can open and pass it on.',
      },
    ],
    ctaTitle: 'Ready to Send Your Blessing?',
    ctaSubtitle: 'Create a personalised Seetha Jayanthi 2027 greeting in Kannada or English.',
    ctaButton: 'Create Your Greeting',
  },
  create: {
    pageTitle: 'Greeting Creation Studio',
    stepOf: 'Step {current} of {total}',
    referralBanner: 'You were inspired by {name}’s greeting — create yours to continue the chain of blessings.',
    steps: {
      welcome: 'Welcome',
      name: 'Your Name',
      photo: 'Photograph',
      theme: 'Theme',
      message: 'Message',
      preview: 'Preview',
      share: 'Share',
    },
    welcome: {
      heading: 'Create Your Personalised Greeting',
      body: 'Create your own Seetha Jayanthi greeting and share the blessings with your loved ones.',
      highlights: [
        'Feature your own photograph in a traditional ornamental frame',
        'Available in both English and ಕನ್ನಡ (Kannada)',
        'Share a unique interactive webpage via WhatsApp or SMS',
      ],
      startButton: 'Begin Creating',
    },
    nameStep: {
      heading: 'What is your name?',
      label: 'Your full name (displayed on the greeting)',
      placeholder: 'e.g., Ananya Rao',
      helper: '2 to 80 characters. We never ask for your phone number or email.',
      requiredError: 'Please enter your name to continue.',
      lengthError: 'Name must be between 2 and 80 characters.',
      invalidError: 'Please enter a valid name.',
    },
    photoStep: {
      heading: 'Add Your Photograph',
      subtitle: 'Your real photograph will appear inside an ornamental frame on your greeting webpage.',
      uploadButton: 'Upload Photo',
      cameraButton: 'Take Photo',
      replaceButton: 'Replace Photo',
      removeButton: 'Remove',
      cropHint: 'Adjust zoom and vertical position to frame your portrait.',
      zoomLabel: 'Zoom',
      positionLabel: 'Vertical position',
      resetCrop: 'Reset framing',
      privacyNoticeTitle: 'Photograph Privacy & Consent',
      privacyNoticeBody:
        'Your photograph will be stored securely and displayed on your unique greeting webpage. Anyone who has your unique link will be able to view your greeting and photograph.',
      photoConsentLabel: 'I understand and consent to storing and displaying my photograph for this Seetha Jayanthi 2027 greeting.',
      futureConsentLabel: 'Optional: Allow my greeting details and photograph to be considered for future festival campaigns.',
      futureConsentHint: 'Leave unchecked if you only want this used for Seetha Jayanthi 2027.',
      photoRequiredError: 'Please upload or capture a photograph to continue.',
      consentRequiredError: 'Please confirm your consent to store and display your photograph.',
      invalidTypeError: 'Please select a JPEG, PNG, or WebP image.',
      fileTooLargeError: 'Image is too large. Please choose a photo under 5 MB.',
      cameraUnavailableError: 'Camera is not available on this device or browser. You can upload a photo instead.',
      cameraPermissionError: 'Camera access was denied. Please allow camera permission or upload a photo.',
      capturePhoto: 'Capture',
      cancelCamera: 'Cancel',
      compressing: 'Optimising photograph…',
    },
    themeStep: {
      heading: 'Choose a Greeting Design',
      subtitle: 'Select a traditional aesthetic. Your live preview updates immediately.',
      themes: {
        'royal-temple': {
          name: 'Royal Temple',
          desc: 'Deep maroon sanctuary with antique gold borders and temple arches.',
        },
        'lotus-garden': {
          name: 'Lotus Garden',
          desc: 'Warm ivory canvas adorned with saffron and lotus blossoms.',
        },
        'golden-celebration': {
          name: 'Golden Celebration',
          desc: 'Festive saffron and gold radiance with glowing brass diyas.',
        },
      },
    },
    messageStep: {
      heading: 'Select or Write a Greeting Message',
      subtitle: 'Choose a traditional blessing or write your own personal note.',
      presetsLabel: 'Traditional Blessings',
      customLabel: 'Your greeting message',
      customPlaceholder: 'Write your Seetha Jayanthi blessing…',
      charCount: '{count} / 500 characters',
      requiredError: 'Please select or enter a greeting message.',
      lengthError: 'Message must be between 4 and 500 characters.',
      presets: [
        {
          id: 'traditional',
          category: 'Traditional Blessing',
          text: 'May Goddess Sita and Lord Rama bless you and your family with peace, devotion, and righteousness on this auspicious Seetha Jayanthi 2027.',
        },
        {
          id: 'prosperity',
          category: 'Happiness & Prosperity',
          text: 'Wishing you abundant happiness, good health, and prosperity as we celebrate the divine grace of Maa Sita on Seetha Jayanthi 2027.',
        },
        {
          id: 'family',
          category: 'Peace & Family Wellbeing',
          text: 'May the warm light of Seetha Jayanthi bring harmony, strength, and endless joy to your home and loved ones.',
        },
      ],
    },
    previewStep: {
      heading: 'Preview Your Greeting Webpage',
      subtitle: 'This is exactly how your recipient will experience your greeting.',
      editDetails: 'Edit Details',
      publishButton: 'Create & Get Share Link',
      publishing: 'Creating your greeting…',
      uploadingProgress: 'Uploading photograph ({percent}%)…',
    },
    successStep: {
      heading: 'Your Seetha Jayanthi Greeting is Ready!',
      subtitle: 'Share your unique link with family and friends via WhatsApp, SMS, or copy link.',
      linkLabel: 'Your unique greeting link',
      copyButton: 'Copy Link',
      copied: 'Link copied!',
      whatsappButton: 'Share on WhatsApp',
      smsButton: 'Share via SMS',
      webShareButton: 'More Share Options',
      viewGreetingButton: 'Open Greeting Page',
      createAnotherButton: 'Create Another Greeting',
      shareNote: 'You choose whom to send to in WhatsApp or SMS — we never collect recipient phone numbers.',
      shareMessageTemplate:
        '✨ Seetha Jayanthi 2027 Wishes from {name}!\n\nOpen your personalised greeting: {url}',
    },
    navButtons: {
      back: 'Back',
      next: 'Continue',
    },
  },
  greetingPage: {
    loading: 'Preparing your sacred greeting…',
    festivalLabel: 'Seetha Jayanthi 2027 • 14 May 2027',
    sentBy: 'Warm Blessings From',
    blessingsFrom: 'With devotion & love,',
    createOwnCta: 'Create Your Own Greeting',
    createOwnSub: 'Personalise a Seetha Jayanthi 2027 greeting with your photo and pass the blessing forward.',
    shareThisTitle: 'Share This Greeting',
    notFoundTitle: 'Greeting Not Found',
    notFoundBody:
      'This Seetha Jayanthi greeting link may have expired, been removed, or is incorrect. You can still create your own personalised greeting!',
    notFoundCta: 'Create Your Greeting',
    backHome: 'Return to Home',
  },
  admin: {
    title: 'Campaign Admin Dashboard',
    subtitle: 'Seetha Jayanthi 2027 • Private Analytics & Record Management',
    loginTitle: 'Administrator Sign In',
    loginSubtitle: 'Authorized access only. Enter your administrator passcode to view campaign analytics.',
    passcodeLabel: 'Administrator Passcode',
    passcodePlaceholder: 'Enter passcode',
    loginButton: 'Sign In',
    loggingIn: 'Verifying…',
    loginError: 'Invalid passcode. Please try again.',
    logout: 'Sign Out',
    storageModeLabel: 'Backend Mode',
    stats: {
      totalGreetings: 'Total Greetings',
      uniqueCreators: 'Unique Creators',
      originalGreetings: 'Original Greetings',
      referralGreetings: 'Referral Greetings',
      totalShares: 'User-Initiated Shares',
      languageSplit: 'Language Usage',
      trendsTitle: 'Daily Creation Trends',
      shareBreakdownTitle: 'Share Actions by Channel',
      noData: 'No greetings recorded yet.',
    },
    table: {
      title: 'Greetings Registry',
      searchPlaceholder: 'Search by sender name or token…',
      allLanguages: 'All Languages',
      allThemes: 'All Themes',
      exportCsv: 'Export CSV',
      sender: 'Sender',
      language: 'Language',
      theme: 'Theme',
      created: 'Created',
      referral: 'Source',
      consent: 'Consents',
      shares: 'Shares',
      actions: 'Actions',
      original: 'Original',
      referredBy: 'Referred by {name}',
      photoConsentShort: 'Photo',
      futureConsentShort: 'Future',
      inspect: 'Inspect',
      delete: 'Delete',
      confirmDelete: 'Delete this greeting and permanently remove its photograph?',
      empty: 'No greetings match the current filters.',
    },
    modal: {
      title: 'Greeting Record Details',
      close: 'Close',
      token: 'Share Token',
      message: 'Greeting Message',
      campaign: 'Campaign',
      photoConsent: 'Photo Storage Consent',
      futureConsent: 'Future Campaign Consent',
      yes: 'Granted',
      no: 'Not Granted',
    },
    videos: {
      totalGenerated: 'Videos Generated',
      totalFailed: 'Video Failures',
      storageUsage: 'Video Storage',
      registryTitle: 'Generated Videos',
      status: 'Status',
      aspectRatio: 'Format',
      size: 'Size',
      empty: 'No greeting videos generated yet.',
      confirmDelete: 'Permanently delete this generated MP4 video?',
    },
  },
  video: {
    sectionTitle: 'Create & Share Greeting Video',
    sectionSubtitle:
      'Generate a 22-second vertical (9:16) animated MP4 with your photograph, lotus animations, and devotional instrumental music for WhatsApp Status & Instagram Stories.',
    tabWebpage: 'View & Share Greeting Webpage',
    tabVideo: 'Create & Share Greeting Video',
    formatLabel: 'Video Format',
    musicTitle: 'Devotional Background Music',
    musicDesc: 'Original Bansuri flute, veena/tanpura drone & temple bell chimes',
    musicToggle: 'Include devotional background music',
    musicPreviewPlay: 'Preview Music',
    musicPreviewStop: 'Stop Preview',
    volumeLabel: 'Music Volume',
    generateButton: 'Generate Animated MP4 Video',
    regenerateButton: 'Regenerate Video',
    retryButton: 'Retry Video Generation',
    stages: {
      preparing: 'Preparing video…',
      rendering: 'Rendering animation…',
      audio: 'Adding background music…',
      finalizing: 'Finalising video…',
      ready: 'Ready to share!',
      failed: 'Video generation failed',
    },
    previewControls: {
      play: 'Play',
      pause: 'Pause',
      mute: 'Mute',
      unmute: 'Unmute',
      replay: 'Replay',
      downloadMp4: 'Download MP4',
      shareVideo: 'Share Video',
    },
    statusGuideTitle: 'How to share to WhatsApp Status or Instagram Stories',
    statusGuideBody:
      'Download the MP4 video above, then open WhatsApp → Status (or Instagram → Your Story) and select the saved video from your gallery. You can also share your interactive greeting webpage link separately.',
  },
  footer: {
    tagline: 'Seetha Jayanthi 2027 • 14 May 2027',
    privacyNote: 'No phone numbers or emails collected. Photographs are stored only with explicit consent.',
    copyright: '© 2027 Seetha Jayanthi Digital Celebration',
  },
  common: {
    genericError: 'Something went wrong. Please try again.',
    retry: 'Try Again',
  },
};
