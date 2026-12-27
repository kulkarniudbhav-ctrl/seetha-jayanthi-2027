import type {
  AdminListFilters,
  CampaignRecord,
  CreateGreetingInput,
  Env,
  GreetingRecord,
  ShareMethod,
  VideoAspectRatio,
  VideoJobRecord,
  VideoJobStage,
  VideoJobStatus,
} from '../types';
import type { AdminGreetingRow, AdminStats, AdminVideoRow } from '../../src/types/greeting';

export interface CreateVideoJobInput {
  greetingId: string;
  aspectRatio: VideoAspectRatio;
  includeMusic: boolean;
  musicVolume: number;
}

export interface UpdateVideoJobInput {
  status?: VideoJobStatus;
  stage?: VideoJobStage;
  progress?: number;
  videoBytes?: Uint8Array;
  errorMessage?: string | null;
}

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
  createVideoJob(input: CreateVideoJobInput): Promise<VideoJobRecord>;
  getLatestVideoJobByToken(token: string): Promise<{ job: VideoJobRecord; greeting: GreetingRecord } | null>;
  getVideoJobById(jobId: string): Promise<VideoJobRecord | null>;
  updateVideoJob(jobId: string, update: UpdateVideoJobInput): Promise<VideoJobRecord | null>;
  getGreetingVideoFile(token: string): Promise<{ bytes: Uint8Array; mimeType: string } | null>;
  listAdminVideos(): Promise<AdminVideoRow[]>;
  deleteVideoById(videoId: string): Promise<boolean>;
}
