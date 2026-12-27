export type Language = 'en' | 'kn';

export type GreetingTheme = 'royal-temple' | 'lotus-garden' | 'golden-celebration';

export type ShareMethod = 'whatsapp' | 'sms' | 'copy_link' | 'web_share';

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
  storageMode: 'supabase' | 'local';
}
