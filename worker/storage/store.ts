import type {
  AdminListFilters,
  CampaignRecord,
  CreateGreetingInput,
  Env,
  GreetingRecord,
  ShareMethod,
} from '../types';
import type { AdminGreetingRow, AdminStats } from '../../src/types/greeting';

export interface GreetingStore {
  readonly mode: 'supabase' | 'local';
  getActiveCampaign(): Promise<CampaignRecord>;
  createGreeting(input: CreateGreetingInput): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord }>;
  getGreetingByToken(token: string): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord } | null>;
  getGreetingPhoto(token: string): Promise<{ bytes: Uint8Array; mimeType: string } | null>;
  recordShareEvent(token: string, shareMethod: ShareMethod): Promise<boolean>;
  getAdminStats(): Promise<AdminStats>;
  listAdminGreetings(filters: AdminListFilters): Promise<{ items: AdminGreetingRow[]; total: number }>;
  getAdminGreetingById(id: string): Promise<AdminGreetingRow | null>;
  deleteGreetingById(id: string): Promise<boolean>;
  verifySupabaseAdminToken(accessToken: string, env: Env): Promise<{ email: string } | null>;
}
