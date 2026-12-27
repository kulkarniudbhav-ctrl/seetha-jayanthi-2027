import type {
  AdminListFilters,
  CampaignRecord,
  CreateGreetingInput,
  Env,
  GreetingRecord,
  ShareEventRecord,
  ShareMethod,
} from '../types';
import type { AdminGreetingRow, AdminStats, GreetingTheme } from '../../src/types/greeting';
import { generateShareToken } from '../utils/security';
import type { GreetingStore } from './store';

/**
 * Production Supabase PostgreSQL + Storage adapter using REST APIs (Cloudflare Workers compatible).
 * Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server/Worker side — never exposed to the browser.
 */
export class SupabaseGreetingStore implements GreetingStore {
  readonly mode = 'supabase' as const;
  private readonly baseUrl: string;
  private readonly serviceKey: string;
  private readonly bucket: string;
  private readonly campaignName: string;

  constructor(env: Env) {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase credentials are not configured');
    }
    this.baseUrl = env.SUPABASE_URL.replace(/\/+$/, '');
    this.serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
    this.bucket = env.SUPABASE_STORAGE_BUCKET || 'greeting-photos';
    this.campaignName = env.CAMPAIGN_NAME || 'Seetha Jayanthi 2027';
  }

  private headers(extra?: Record<string, string>): Record<string, string> {
    return {
      apikey: this.serviceKey,
      Authorization: `Bearer ${this.serviceKey}`,
      ...extra,
    };
  }

  private async rest<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        ...this.headers({ 'Content-Type': 'application/json' }),
        ...(init?.headers as Record<string, string> | undefined),
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Supabase REST error (${res.status}): ${text}`);
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  async getActiveCampaign(): Promise<CampaignRecord> {
    const rows = await this.rest<CampaignRecord[]>(
      `campaigns?status=eq.active&name=eq.${encodeURIComponent(this.campaignName)}&limit=1`
    );
    if (rows.length > 0) return rows[0];

    const fallback = await this.rest<CampaignRecord[]>(`campaigns?status=eq.active&limit=1`);
    if (fallback.length === 0) {
      throw new Error('No active campaign found in Supabase');
    }
    return fallback[0];
  }

  async createGreeting(input: CreateGreetingInput): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord }> {
    const campaign = await this.getActiveCampaign();
    let parentGreetingId: string | null = null;

    if (input.parentGreetingToken) {
      const parents = await this.rest<Array<{ id: string }>>(
        `greetings?share_token=eq.${encodeURIComponent(input.parentGreetingToken)}&select=id&limit=1`
      );
      if (parents.length > 0) {
        parentGreetingId = parents[0].id;
      }
    }

    const shareToken = generateShareToken(18);
    const id = crypto.randomUUID();
    const ext = input.photoMimeType === 'image/png' ? 'png' : input.photoMimeType === 'image/webp' ? 'webp' : 'jpg';
    const storagePath = `campaigns/${campaign.id}/${id}.${ext}`;

    // Upload photograph to private Supabase Storage bucket
    const uploadRes = await fetch(`${this.baseUrl}/storage/v1/object/${this.bucket}/${storagePath}`, {
      method: 'POST',
      headers: this.headers({
        'Content-Type': input.photoMimeType,
        'x-upsert': 'false',
      }),
      body: new Uint8Array(input.photoBytes),
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      throw new Error(`Failed to upload photograph to storage: ${errText}`);
    }

    try {
      const inserted = await this.rest<GreetingRecord[]>('greetings', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          id,
          share_token: shareToken,
          campaign_id: campaign.id,
          parent_greeting_id: parentGreetingId,
          sender_name: input.senderName,
          language: input.language,
          photo_storage_path: storagePath,
          theme: input.theme,
          greeting_message: input.greetingMessage,
          photo_storage_consent: input.photoStorageConsent,
          future_campaign_consent: input.futureCampaignConsent,
        }),
      });
      return { greeting: inserted[0], campaign };
    } catch (err) {
      // Clean up orphaned photo if DB insert fails
      await fetch(`${this.baseUrl}/storage/v1/object/${this.bucket}/${storagePath}`, {
        method: 'DELETE',
        headers: this.headers(),
      }).catch(() => undefined);
      throw err;
    }
  }

  async getGreetingByToken(token: string): Promise<{ greeting: GreetingRecord; campaign: CampaignRecord } | null> {
    const rows = await this.rest<GreetingRecord[]>(
      `greetings?share_token=eq.${encodeURIComponent(token)}&limit=1`
    );
    if (rows.length === 0) return null;
    const greeting = rows[0];
    const campaigns = await this.rest<CampaignRecord[]>(
      `campaigns?id=eq.${encodeURIComponent(greeting.campaign_id)}&limit=1`
    );
    const campaign = campaigns[0] ?? (await this.getActiveCampaign());
    return { greeting, campaign };
  }

  async getGreetingPhoto(token: string): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
    const found = await this.getGreetingByToken(token);
    if (!found) return null;

    const res = await fetch(
      `${this.baseUrl}/storage/v1/object/${this.bucket}/${found.greeting.photo_storage_path}`,
      { headers: this.headers() }
    );
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    const mimeType = res.headers.get('Content-Type') || 'image/jpeg';
    return { bytes, mimeType };
  }

  async recordShareEvent(token: string, shareMethod: ShareMethod): Promise<boolean> {
    const found = await this.getGreetingByToken(token);
    if (!found) return false;
    await this.rest('share_events', {
      method: 'POST',
      body: JSON.stringify({
        greeting_id: found.greeting.id,
        share_method: shareMethod,
      }),
    });
    return true;
  }

  async getAdminStats(): Promise<AdminStats> {
    const [greetings, shares] = await Promise.all([
      this.rest<GreetingRecord[]>(
        'greetings?select=id,sender_name,language,theme,parent_greeting_id,created_at&order=created_at.desc'
      ),
      this.rest<ShareEventRecord[]>('share_events?select=id,greeting_id,share_method,created_at'),
    ]);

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

    return {
      totalGreetings: greetings.length,
      uniqueCreators,
      originalGreetings,
      referralGreetings,
      totalShares: shares.length,
      byLanguage,
      byTheme,
      byShareMethod,
      dailyTrends: Array.from(trendMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      storageMode: 'supabase',
    };
  }

  async listAdminGreetings(filters: AdminListFilters): Promise<{ items: AdminGreetingRow[]; total: number }> {
    const [greetings, campaigns, shares] = await Promise.all([
      this.rest<GreetingRecord[]>('greetings?order=created_at.desc'),
      this.rest<CampaignRecord[]>('campaigns'),
      this.rest<ShareEventRecord[]>('share_events?select=id,greeting_id'),
    ]);

    const campaignById = new Map(campaigns.map((c) => [c.id, c]));
    const senderById = new Map(greetings.map((g) => [g.id, g.sender_name]));
    const shareCountByGreeting = new Map<string, number>();
    for (const s of shares) {
      shareCountByGreeting.set(s.greeting_id, (shareCountByGreeting.get(s.greeting_id) ?? 0) + 1);
    }

    let rows: AdminGreetingRow[] = greetings.map((g) => ({
      id: g.id,
      shareToken: g.share_token,
      campaignId: g.campaign_id,
      campaignName: campaignById.get(g.campaign_id)?.name ?? this.campaignName,
      parentGreetingId: g.parent_greeting_id,
      parentSenderName: g.parent_greeting_id ? senderById.get(g.parent_greeting_id) ?? null : null,
      senderName: g.sender_name,
      language: g.language,
      theme: g.theme,
      greetingMessage: g.greeting_message,
      photoStorageConsent: g.photo_storage_consent,
      futureCampaignConsent: g.future_campaign_consent,
      shareCount: shareCountByGreeting.get(g.id) ?? 0,
      createdAt: g.created_at,
      updatedAt: g.updated_at,
    }));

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
    return { items: rows.slice(start, start + limit), total };
  }

  async getAdminGreetingById(id: string): Promise<AdminGreetingRow | null> {
    const list = await this.listAdminGreetings({ limit: 200 });
    return list.items.find((item) => item.id === id) ?? null;
  }

  async deleteGreetingById(id: string): Promise<boolean> {
    const rows = await this.rest<GreetingRecord[]>(
      `greetings?id=eq.${encodeURIComponent(id)}&select=id,photo_storage_path&limit=1`
    );
    if (rows.length === 0) return false;
    const photoPath = rows[0].photo_storage_path;

    await this.rest(`greetings?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
    await fetch(`${this.baseUrl}/storage/v1/object/${this.bucket}/${photoPath}`, {
      method: 'DELETE',
      headers: this.headers(),
    }).catch(() => undefined);
    return true;
  }

  async verifySupabaseAdminToken(accessToken: string, env: Env): Promise<{ email: string } | null> {
    const res = await fetch(`${this.baseUrl}/auth/v1/user`, {
      headers: {
        apikey: env.SUPABASE_ANON_KEY || this.serviceKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string; email?: string };
    if (!user.email) return null;

    const allowedEmails = (env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    if (allowedEmails.includes(user.email.toLowerCase())) {
      return { email: user.email };
    }

    const admins = await this.rest<Array<{ email: string; is_active: boolean }>>(
      `admin_users?email=eq.${encodeURIComponent(user.email.toLowerCase())}&is_active=eq.true&limit=1`
    );
    if (admins.length > 0) {
      return { email: user.email };
    }
    return null;
  }
}
