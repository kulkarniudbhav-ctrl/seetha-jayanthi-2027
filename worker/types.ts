export type Language = 'en' | 'kn';
export type GreetingTheme = 'royal-temple' | 'lotus-garden' | 'golden-celebration';
export type ShareMethod = 'whatsapp' | 'sms' | 'copy_link' | 'web_share';

export interface Env {
  ASSETS?: {
    fetch: (request: Request | string) => Promise<Response>;
  };
  APP_BASE_URL?: string;
  CAMPAIGN_NAME?: string;
  CAMPAIGN_DATE?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  SUPABASE_STORAGE_BUCKET?: string;
  ADMIN_EMAILS?: string;
  ADMIN_PASSCODE?: string;
  ADMIN_SESSION_SECRET?: string;
  RATE_LIMIT_MAX_GREETINGS_PER_HOUR?: string;
}

export interface CampaignRecord {
  id: string;
  name: string;
  event_date: string;
  status: 'draft' | 'active' | 'archived';
  created_at: string;
}

export interface GreetingRecord {
  id: string;
  share_token: string;
  campaign_id: string;
  parent_greeting_id: string | null;
  sender_name: string;
  language: Language;
  photo_storage_path: string;
  theme: GreetingTheme;
  greeting_message: string;
  photo_storage_consent: boolean;
  future_campaign_consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface ShareEventRecord {
  id: string;
  greeting_id: string;
  share_method: ShareMethod;
  created_at: string;
}

export interface CreateGreetingInput {
  senderName: string;
  language: Language;
  theme: GreetingTheme;
  greetingMessage: string;
  photoStorageConsent: boolean;
  futureCampaignConsent: boolean;
  parentGreetingToken?: string;
  photoBytes: Uint8Array;
  photoMimeType: 'image/jpeg' | 'image/png' | 'image/webp';
}

export interface AdminListFilters {
  search?: string;
  language?: Language | 'all';
  theme?: GreetingTheme | 'all';
  campaign?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}
