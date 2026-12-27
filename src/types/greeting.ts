export type Language = 'en' | 'kn';

export type GreetingTheme = 'royal-temple' | 'lotus-garden' | 'golden-celebration';

export type ShareMethod = 'whatsapp' | 'sms' | 'copy_link' | 'web_share' | 'video_download' | 'video_share';

export type VideoAspectRatio = '9:16' | '1:1' | '16:9';
export type VideoJobStatus = 'queued' | 'processing' | 'ready' | 'failed';
export type VideoJobStage = 'preparing' | 'rendering' | 'audio' | 'finalizing' | 'ready' | 'failed';

export interface VideoJobResponse {
  id: string;
  greetingId: string;
  shareToken: string;
  status: VideoJobStatus;
  stage: VideoJobStage;
  progress: number;
  aspectRatio: VideoAspectRatio;
  includeMusic: boolean;
  musicVolume: number;
  videoUrl: string | null;
  fileSizeBytes: number | null;
  errorMessage: string | null;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminVideoRow {
  id: string;
  greetingId: string;
  shareToken: string;
  senderName: string;
  language: Language;
  status: VideoJobStatus;
  aspectRatio: VideoAspectRatio;
  fileSizeBytes: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface PublicGreeting {
  id: string;
  shareToken: string;
  senderName: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  photoUrl: string;
  campaignName: string;
  eventDate: string;
  createdAt: string;
}

export interface CreateGreetingResponse {
  id: string;
  shareToken: string;
  shareUrl: string;
  senderName: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  photoUrl: string;
  createdAt: string;
}

export interface AdminGreetingRow {
  id: string;
  shareToken: string;
  campaignId: string;
  campaignName: string;
  parentGreetingId: string | null;
  parentSenderName: string | null;
  senderName: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  photoStorageConsent: boolean;
  futureCampaignConsent: boolean;
  shareCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminStats {
  totalGreetings: number;
  uniqueCreators: number;
  originalGreetings: number;
  referralGreetings: number;
  totalShares: number;
  byLanguage: {
    en: number;
    kn: number;
  };
  byTheme: Record<GreetingTheme, number>;
  byShareMethod: Record<ShareMethod, number>;
  dailyTrends: Array<{
    date: string;
    total: number;
    original: number;
    referral: number;
  }>;
  videoStats: {
    totalGenerated: number;
    totalFailed: number;
    totalProcessing: number;
    totalStorageBytes: number;
  };
  storageMode: 'supabase' | 'local';
}
