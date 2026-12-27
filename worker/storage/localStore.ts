import type {
  AdminListFilters,
  CampaignRecord,
  CreateGreetingInput,
  Env,
  GreetingRecord,
  ShareEventRecord,
  ShareMethod,
  VideoJobRecord,
} from '../types';
import type { AdminGreetingRow, AdminStats, AdminVideoRow, GreetingTheme } from '../../src/types/greeting';
import { generateShareToken } from '../utils/security';
import type { CreateVideoJobInput, GreetingStore, UpdateVideoJobInput } from './store';

interface LocalState {
  campaigns: CampaignRecord[];
  greetings: GreetingRecord[];
  shareEvents: ShareEventRecord[];
  photos: Map<string, { bytes: Uint8Array; mimeType: string }>;
  videoJobs: VideoJobRecord[];
  videos: Map<string, Uint8Array>;
}

const DEFAULT_CAMPAIGN_ID = '00000000-0000-4000-8000-000000002027';

// Global singleton so requests share state in dev/tests
const globalState: LocalState = {
  campaigns: [
    {
      id: DEFAULT_CAMPAIGN_ID,
      name: 'Seetha Jayanthi 2027',
      event_date: '2027-05-14',
      status: 'active',
      created_at: new Date().toISOString(),
    },
  ],
  greetings: [],
  shareEvents: [],
  photos: new Map(),
  videoJobs: [],
  videos: new Map(),
};

export function resetLocalStore(): void {
  globalState.greetings = [];
  globalState.shareEvents = [];
  globalState.photos.clear();
  globalState.videoJobs = [];
  globalState.videos.clear();
}

export class LocalGreetingStore implements GreetingStore {
  readonly mode = 'local' as const;

  async getActiveCampaign(): Promise<CampaignRecord> {
    const active = globalState.campaigns.find((c) => c.status === 'active');
    if (!active) {
      throw new Error('No active campaign configured');
    }
    return active;
  }

  async createGreeting(input: CreateGreetingInput): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord }> {
    const campaign = await this.getActiveCampaign();
    let parentGreetingId: string | null = null;

    if (input.parentGreetingToken) {
      const parent = globalState.greetings.find((g) => g.share_token === input.parentGreetingToken);
      if (parent) {
        parentGreetingId = parent.id;
      }
    }

    const id = crypto.randomUUID();
    const shareToken = generateShareToken(18);
    const ext = input.photoMimeType === 'image/png' ? 'png' : input.photoMimeType === 'image/webp' ? 'webp' : 'jpg';
    const photoPath = `local/${id}.${ext}`;
    const now = new Date().toISOString();

    globalState.photos.set(photoPath, {
      bytes: input.photoBytes,
      mimeType: input.photoMimeType,
    });

    const greeting: GreetingRecord = {
      id,
      share_token: shareToken,
      campaign_id: campaign.id,
      parent_greeting_id: parentGreetingId,
      sender_name: input.senderName,
      language: input.language,
      photo_storage_path: photoPath,
      theme: input.theme,
      greeting_message: input.greetingMessage,
      photo_storage_consent: input.photoStorageConsent,
      future_campaign_consent: input.futureCampaignConsent,
      created_at: now,
      updated_at: now,
    };

    globalState.greetings.unshift(greeting);
    return { greeting, campaign };
  }

  async getGreetingByToken(token: string): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord } | null> {
    const greeting = globalState.greetings.find((g) => g.share_token === token);
    if (!greeting) return null;
    const campaign =
      globalState.campaigns.find((c) => c.id === greeting.campaign_id) ?? (await this.getActiveCampaign());
    return { greeting, campaign };
  }

  async getGreetingPhoto(token: string): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
    const greeting = globalState.greetings.find((g) => g.share_token === token);
    if (!greeting) return null;
    return globalState.photos.get(greeting.photo_storage_path) ?? null;
  }

  async recordShareEvent(token: string, shareMethod: ShareMethod): Promise<boolean> {
    const greeting = globalState.greetings.find((g) => g.share_token === token);
    if (!greeting) return false;
    globalState.shareEvents.push({
      id: crypto.randomUUID(),
      greeting_id: greeting.id,
      share_method: shareMethod,
      created_at: new Date().toISOString(),
    });
    return true;
  }

  async getAdminStats(): Promise<AdminStats> {
    const greetings = globalState.greetings;
    const shares = globalState.shareEvents;
    const uniqueCreators = new Set(greetings.map((g) => g.sender_name.trim().toLowerCase())).size;
    const originalGreetings = greetings.filter((g) => !g.parent_greeting_id).length;
    const referralGreetings = greetings.filter((g) => Boolean(g.parent_greeting_id)).length;

    const byLanguage = {
      en: greetings.filter((g) => g.language === 'en').length,
      kn: greetings.filter((g) => g.language === 'kn').length,
    };

    const byTheme: Record<GreetingTheme, number> = {
      'royal-temple': greetings.filter((g) => g.theme === 'royal-temple').length,
      'lotus-garden': greetings.filter((g) => g.theme === 'lotus-garden').length,
      'golden-celebration': greetings.filter((g) => g.theme === 'golden-celebration').length,
    };

    const byShareMethod: Record<ShareMethod, number> = {
      whatsapp: shares.filter((s) => s.share_method === 'whatsapp').length,
      sms: shares.filter((s) => s.share_method === 'sms').length,
      copy_link: shares.filter((s) => s.share_method === 'copy_link').length,
      web_share: shares.filter((s) => s.share_method === 'web_share').length,
      video_download: shares.filter((s) => s.share_method === 'video_download').length,
      video_share: shares.filter((s) => s.share_method === 'video_share').length,
    };

    const trendMap = new Map<string, { date: string; total: number; original: number; referral: number }>();
    for (const g of greetings) {
      const date = g.created_at.slice(0, 10);
      const entry = trendMap.get(date) ?? { date, total: 0, original: 0, referral: 0 };
      entry.total += 1;
      if (g.parent_greeting_id) entry.referral += 1;
      else entry.original += 1;
      trendMap.set(date, entry);
    }

    const dailyTrends = Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    const totalGenerated = globalState.videoJobs.filter((v) => v.status === 'ready').length;
    const totalFailed = globalState.videoJobs.filter((v) => v.status === 'failed').length;
    const totalProcessing = globalState.videoJobs.filter(
      (v) => v.status === 'queued' || v.status === 'processing'
    ).length;
    const totalStorageBytes = globalState.videoJobs.reduce(
      (acc, v) => acc + (v.status === 'ready' ? v.file_size_bytes ?? 0 : 0),
      0
    );

    return {
      totalGreetings: greetings.length,
      uniqueCreators,
      originalGreetings,
      referralGreetings,
      totalShares: shares.length,
      byLanguage,
      byTheme,
      byShareMethod,
      dailyTrends,
      videoStats: {
        totalGenerated,
        totalFailed,
        totalProcessing,
        totalStorageBytes,
      },
      storageMode: 'local',
    };
  }

  private toAdminRow(g: GreetingRecord): AdminGreetingRow {
    const campaign = globalState.campaigns.find((c) => c.id === g.campaign_id);
    const parent = g.parent_greeting_id
      ? globalState.greetings.find((p) => p.id === g.parent_greeting_id)
      : undefined;
    const shareCount = globalState.shareEvents.filter((s) => s.greeting_id === g.id).length;

    return {
      id: g.id,
      shareToken: g.share_token,
      campaignId: g.campaign_id,
      campaignName: campaign?.name ?? 'Seetha Jayanthi 2027',
      parentGreetingId: g.parent_greeting_id,
      parentSenderName: parent?.sender_name ?? null,
      senderName: g.sender_name,
      language: g.language,
      theme: g.theme,
      greetingMessage: g.greeting_message,
      photoStorageConsent: g.photo_storage_consent,
      futureCampaignConsent: g.future_campaign_consent,
      shareCount,
      createdAt: g.created_at,
      updatedAt: g.updated_at,
    };
  }

  async listAdminGreetings(filters: AdminListFilters): Promise<{ items: AdminGreetingRow[]; total: number }> {
    let rows = globalState.greetings.map((g) => this.toAdminRow(g));

    if (filters.search) {
      const q = filters.search.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.senderName.toLowerCase().includes(q) ||
          r.greetingMessage.toLowerCase().includes(q) ||
          r.shareToken.toLowerCase().includes(q)
      );
    }
    if (filters.language && filters.language !== 'all') {
      rows = rows.filter((r) => r.language === filters.language);
    }
    if (filters.theme && filters.theme !== 'all') {
      rows = rows.filter((r) => r.theme === filters.theme);
    }
    if (filters.campaign && filters.campaign !== 'all') {
      rows = rows.filter((r) => r.campaignName === filters.campaign);
    }
    if (filters.dateFrom) {
      rows = rows.filter((r) => r.createdAt.slice(0, 10) >= filters.dateFrom!);
    }
    if (filters.dateTo) {
      rows = rows.filter((r) => r.createdAt.slice(0, 10) <= filters.dateTo!);
    }

    const total = rows.length;
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(200, Math.max(1, filters.limit ?? 50));
    const start = (page - 1) * limit;
    return {
      items: rows.slice(start, start + limit),
      total,
    };
  }

  async getAdminGreetingById(id: string): Promise<AdminGreetingRow | null> {
    const g = globalState.greetings.find((item) => item.id === id);
    return g ? this.toAdminRow(g) : null;
  }

  async deleteGreetingById(id: string): Promise<boolean> {
    const idx = globalState.greetings.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    const [removed] = globalState.greetings.splice(idx, 1);
    globalState.photos.delete(removed.photo_storage_path);
    globalState.shareEvents = globalState.shareEvents.filter((s) => s.greeting_id !== id);
    const removedVideos = globalState.videoJobs.filter((v) => v.greeting_id === id);
    for (const v of removedVideos) {
      if (v.video_storage_path) globalState.videos.delete(v.video_storage_path);
    }
    globalState.videoJobs = globalState.videoJobs.filter((v) => v.greeting_id !== id);
    return true;
  }

  async verifySupabaseAdminToken(_accessToken: string, _env: Env): Promise<{ email: string } | null> {
    return null;
  }

  async createVideoJob(input: CreateVideoJobInput): Promise<VideoJobRecord> {
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const job: VideoJobRecord = {
      id: crypto.randomUUID(),
      greeting_id: input.greetingId,
      status: 'queued',
      stage: 'preparing',
      progress: 5,
      aspect_ratio: input.aspectRatio,
      include_music: input.includeMusic,
      music_volume: input.musicVolume,
      video_storage_path: null,
      file_size_bytes: null,
      error_message: null,
      expires_at: expiresAt,
      created_at: now,
      updated_at: now,
    };
    globalState.videoJobs.unshift(job);
    return job;
  }

  async getLatestVideoJobByToken(token: string): Promise<{ job: VideoJobRecord; greeting: GreetingRecord } | null> {
    const greeting = globalState.greetings.find((g) => g.share_token === token);
    if (!greeting) return null;
    const job = globalState.videoJobs.find((v) => v.greeting_id === greeting.id);
    if (!job) return null;
    return { job, greeting };
  }

  async getVideoJobById(jobId: string): Promise<VideoJobRecord | null> {
    return globalState.videoJobs.find((v) => v.id === jobId) ?? null;
  }

  async updateVideoJob(jobId: string, update: UpdateVideoJobInput): Promise<VideoJobRecord | null> {
    const job = globalState.videoJobs.find((v) => v.id === jobId);
    if (!job) return null;
    if (update.status !== undefined) job.status = update.status;
    if (update.stage !== undefined) job.stage = update.stage;
    if (update.progress !== undefined) job.progress = update.progress;
    if (update.errorMessage !== undefined) job.error_message = update.errorMessage;
    if (update.videoBytes) {
      const storagePath = `local/videos/${job.id}.mp4`;
      globalState.videos.set(storagePath, update.videoBytes);
      job.video_storage_path = storagePath;
      job.file_size_bytes = update.videoBytes.byteLength;
    }
    job.updated_at = new Date().toISOString();
    return job;
  }

  async getGreetingVideoFile(token: string): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
    const found = await this.getLatestVideoJobByToken(token);
    if (!found || found.job.status !== 'ready' || !found.job.video_storage_path) return null;
    const bytes = globalState.videos.get(found.job.video_storage_path);
    if (!bytes) return null;
    return { bytes, mimeType: 'video/mp4' };
  }

  async listAdminVideos(): Promise<AdminVideoRow[]> {
    return globalState.videoJobs.map((v) => {
      const g = globalState.greetings.find((item) => item.id === v.greeting_id);
      return {
        id: v.id,
        greetingId: v.greeting_id,
        shareToken: g?.share_token ?? '',
        senderName: g?.sender_name ?? 'Unknown',
        language: g?.language ?? 'en',
        status: v.status,
        aspectRatio: v.aspect_ratio,
        fileSizeBytes: v.file_size_bytes,
        errorMessage: v.error_message,
        createdAt: v.created_at,
      };
    });
  }

  async deleteVideoById(videoId: string): Promise<boolean> {
    const idx = globalState.videoJobs.findIndex((v) => v.id === videoId);
    if (idx === -1) return false;
    const [removed] = globalState.videoJobs.splice(idx, 1);
    if (removed.video_storage_path) {
      globalState.videos.delete(removed.video_storage_path);
    }
    return true;
  }
}
