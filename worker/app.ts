import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type {
  AdminListFilters,
  Env,
  GreetingRecord,
  GreetingTheme,
  Language,
  ShareMethod,
  VideoAspectRatio,
  VideoJobRecord,
} from './types';
import { LocalGreetingStore } from './storage/localStore';
import { SupabaseGreetingStore } from './storage/supabaseStore';
import type { GreetingStore } from './storage/store';
import {
  constantTimeEqual,
  escapeCsvCell,
  escapeHtml,
  isValidShareToken,
  signAdminToken,
  validateGreetingMessage,
  validateSenderName,
  verifyAdminToken,
} from './utils/security';

const ALLOWED_THEMES: GreetingTheme[] = ['royal-temple', 'lotus-garden', 'golden-celebration'];
const ALLOWED_LANGUAGES: Language[] = ['en', 'kn'];
const ALLOWED_SHARE_METHODS: ShareMethod[] = [
  'whatsapp',
  'sms',
  'copy_link',
  'web_share',
  'video_download',
  'video_share',
];
const ALLOWED_ASPECT_RATIOS: VideoAspectRatio[] = ['9:16', '1:1', '16:9'];
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

export type LocalVideoRenderHandler = (params: {
  store: GreetingStore;
  job: VideoJobRecord;
  greeting: GreetingRecord;
  shareUrl: string;
}) => Promise<void>;

let localVideoRenderHandler: LocalVideoRenderHandler | null = null;

export function setLocalVideoRenderHandler(handler: LocalVideoRenderHandler | null): void {
  localVideoRenderHandler = handler;
}

function serializeVideoJob(job: VideoJobRecord, shareToken: string) {
  return {
    id: job.id,
    greetingId: job.greeting_id,
    shareToken,
    status: job.status,
    stage: job.stage,
    progress: job.progress,
    aspectRatio: job.aspect_ratio,
    includeMusic: job.include_music,
    musicVolume: job.music_volume,
    videoUrl: job.status === 'ready' ? `/api/greetings/${shareToken}/video/file` : null,
    fileSizeBytes: job.file_size_bytes,
    errorMessage: job.error_message,
    expiresAt: job.expires_at,
    createdAt: job.created_at,
    updatedAt: job.updated_at,
  };
}

const ADMIN_COOKIE_NAME = 'sj2027_admin_session';

// Simple sliding-window rate limiter per IP
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

export function getRuntimeEnv(c: { env?: Env }): Env {
  const procEnv =
    typeof process !== 'undefined' && process.env ? (process.env as unknown as Env) : ({} as Env);
  return { ...procEnv, ...(c.env ?? {}) };
}

export function getStore(env: Env): GreetingStore {
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY && !env.SUPABASE_URL.includes('your-project-ref')) {
    return new SupabaseGreetingStore(env);
  }
  return new LocalGreetingStore();
}

function getAdminSecret(env: Env): string {
  return env.ADMIN_SESSION_SECRET || 'local-dev-session-secret-change-in-production-2027';
}

function getAdminPasscode(env: Env): string {
  return env.ADMIN_PASSCODE || 'seetha-jayanthi-2027-admin';
}

function getBaseUrl(req: Request, env: Env): string {
  if (env.APP_BASE_URL && !env.APP_BASE_URL.includes('example.com')) {
    return env.APP_BASE_URL.replace(/\/+$/, '');
  }
  const origin = req.headers.get('origin');
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/+$/, '');
  }
  const fwdHost = req.headers.get('x-forwarded-host');
  if (fwdHost) {
    const fwdProto = req.headers.get('x-forwarded-proto') || 'http';
    return `${fwdProto}://${fwdHost}`;
  }
  const url = new URL(req.url);
  return `${url.protocol}//${url.host}`;
}

async function authenticateAdmin(c: { req: { raw: Request; header: (name: string) => string | undefined }; env: Env }): Promise<{ email: string } | null> {
  const env = getRuntimeEnv(c);
  const secret = getAdminSecret(env);

  // Check Authorization Bearer header first
  const authHeader = c.req.header('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = await verifyAdminToken(token, secret);
    if (verified) return { email: verified.sub };

    // Also allow Supabase Auth JWT if Supabase is configured
    const store = getStore(env);
    if (store.mode === 'supabase') {
      const sbAdmin = await store.verifySupabaseAdminToken(token, env);
      if (sbAdmin) return sbAdmin;
    }
  }

  // Check HttpOnly session cookie
  const cookieToken = getCookie(c as never, ADMIN_COOKIE_NAME);
  if (cookieToken) {
    const verified = await verifyAdminToken(cookieToken, secret);
    if (verified) return { email: verified.sub };
  }

  return null;
}

export function createApp() {
  const app = new Hono<{ Bindings: Env }>();

  app.get('/api/health', (c) => {
    const store = getStore(getRuntimeEnv(c));
    return c.json({
      ok: true,
      campaign: c.env?.CAMPAIGN_NAME || 'Seetha Jayanthi 2027',
      eventDate: c.env?.CAMPAIGN_DATE || '2027-05-14',
      storageMode: store.mode,
    });
  });

  // Create personalised greeting
  app.post('/api/greetings', async (c) => {
    const env = getRuntimeEnv(c);
    const clientIp = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'local';
    const maxPerHour = Number(env.RATE_LIMIT_MAX_GREETINGS_PER_HOUR || '20');
    if (!checkRateLimit(`create:${clientIp}`, maxPerHour, 60 * 60 * 1000)) {
      return c.json({ error: 'Too many greetings created recently. Please try again later.' }, 429);
    }

    let formData: FormData;
    try {
      formData = await c.req.formData();
    } catch {
      return c.json({ error: 'Invalid form submission.' }, 400);
    }

    const rawName = String(formData.get('senderName') ?? '');
    const rawLanguage = String(formData.get('language') ?? 'en') as Language;
    const rawTheme = String(formData.get('theme') ?? 'royal-temple') as GreetingTheme;
    const rawMessage = String(formData.get('greetingMessage') ?? '');
    const photoStorageConsent = formData.get('photoStorageConsent') === 'true';
    const futureCampaignConsent = formData.get('futureCampaignConsent') === 'true';
    const parentGreetingToken = String(formData.get('parentGreetingToken') ?? '').trim();
    const photoFile = formData.get('photo');

    const nameCheck = validateSenderName(rawName);
    if (!nameCheck.valid) {
      return c.json({ error: nameCheck.error }, 400);
    }

    if (!ALLOWED_LANGUAGES.includes(rawLanguage)) {
      return c.json({ error: 'Unsupported language selection.' }, 400);
    }

    if (!ALLOWED_THEMES.includes(rawTheme)) {
      return c.json({ error: 'Unsupported greeting theme.' }, 400);
    }

    const msgCheck = validateGreetingMessage(rawMessage);
    if (!msgCheck.valid) {
      return c.json({ error: msgCheck.error }, 400);
    }

    if (!photoStorageConsent) {
      return c.json(
        { error: 'Consent to store and display your photograph for this greeting is required.' },
        400
      );
    }

    if (!(photoFile instanceof File) || photoFile.size === 0) {
      return c.json({ error: 'Please upload a photograph to include in your greeting.' }, 400);
    }

    if (!ALLOWED_IMAGE_TYPES.includes(photoFile.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
      return c.json({ error: 'Unsupported image format. Please use JPEG, PNG, or WebP.' }, 400);
    }

    if (photoFile.size > MAX_PHOTO_BYTES) {
      return c.json({ error: 'Photograph exceeds the 5 MB size limit.' }, 400);
    }

    if (parentGreetingToken && !isValidShareToken(parentGreetingToken)) {
      return c.json({ error: 'Invalid referral greeting token.' }, 400);
    }

    const photoBytes = new Uint8Array(await photoFile.arrayBuffer());
    const store = getStore(env);

    try {
      const { greeting } = await store.createGreeting({
        senderName: nameCheck.value,
        language: rawLanguage,
        theme: rawTheme,
        greetingMessage: msgCheck.value,
        photoStorageConsent: true,
        futureCampaignConsent,
        parentGreetingToken: parentGreetingToken || undefined,
        photoBytes,
        photoMimeType: photoFile.type as (typeof ALLOWED_IMAGE_TYPES)[number],
      });

      const baseUrl = getBaseUrl(c.req.raw, env);
      const shareUrl = `${baseUrl}/g/${greeting.share_token}`;

      return c.json(
        {
          id: greeting.id,
          shareToken: greeting.share_token,
          shareUrl,
          senderName: greeting.sender_name,
          language: greeting.language,
          theme: greeting.theme,
          greetingMessage: greeting.greeting_message,
          photoUrl: `/api/greetings/${greeting.share_token}/photo`,
          createdAt: greeting.created_at,
        },
        201
      );
    } catch (err) {
      console.error('Create greeting error:', err);
      return c.json({ error: 'Unable to create greeting right now. Please try again.' }, 500);
    }
  });

  // Public greeting lookup by share token (returns ONLY safe public fields)
  app.get('/api/greetings/:token', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    const store = getStore(getRuntimeEnv(c));
    const found = await store.getGreetingByToken(token);
    if (!found) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    const { greeting, campaign } = found;
    return c.json({
      id: greeting.id,
      shareToken: greeting.share_token,
      senderName: greeting.sender_name,
      language: greeting.language,
      theme: greeting.theme,
      greetingMessage: greeting.greeting_message,
      photoUrl: `/api/greetings/${greeting.share_token}/photo`,
      campaignName: campaign.name,
      eventDate: campaign.event_date,
      createdAt: greeting.created_at,
    });
  });

  // Validated private photo streaming endpoint
  app.get('/api/greetings/:token/photo', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Photo not found.' }, 404);
    }

    const store = getStore(getRuntimeEnv(c));
    const photo = await store.getGreetingPhoto(token);
    if (!photo) {
      return c.json({ error: 'Photo not found.' }, 404);
    }

    return new Response(new Uint8Array(photo.bytes), {
      status: 200,
      headers: {
        'Content-Type': photo.mimeType,
        'Cache-Control': 'private, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  });

  // Record user-initiated share event
  app.post('/api/greetings/:token/share', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    let body: { shareMethod?: string };
    try {
      body = (await c.req.json()) as { shareMethod?: string };
    } catch {
      return c.json({ error: 'Invalid request body.' }, 400);
    }

    if (!body.shareMethod || !ALLOWED_SHARE_METHODS.includes(body.shareMethod as ShareMethod)) {
      return c.json({ error: 'Invalid share method.' }, 400);
    }

    const store = getStore(getRuntimeEnv(c));
    const ok = await store.recordShareEvent(token, body.shareMethod as ShareMethod);
    if (!ok) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    return c.json({ recorded: true });
  });

  // Request asynchronous personalised MP4 video generation
  app.post('/api/greetings/:token/video', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    const env = getRuntimeEnv(c);
    const store = getStore(env);
    const found = await store.getGreetingByToken(token);
    if (!found) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }

    let body: { aspectRatio?: VideoAspectRatio; includeMusic?: boolean; musicVolume?: number } = {};
    try {
      body = (await c.req.json()) as typeof body;
    } catch {
      // Optional JSON body
    }

    const aspectRatio: VideoAspectRatio =
      body.aspectRatio && ALLOWED_ASPECT_RATIOS.includes(body.aspectRatio) ? body.aspectRatio : '9:16';
    const includeMusic = body.includeMusic !== false;
    const musicVolume =
      typeof body.musicVolume === 'number' ? Math.max(0, Math.min(1, body.musicVolume)) : 0.85;

    const job = await store.createVideoJob({
      greetingId: found.greeting.id,
      aspectRatio,
      includeMusic,
      musicVolume,
    });

    const baseUrl = getBaseUrl(c.req.raw, env);
    const shareUrl = `${baseUrl}/g/${found.greeting.share_token}`;

    if (localVideoRenderHandler) {
      void localVideoRenderHandler({
        store,
        job,
        greeting: found.greeting,
        shareUrl,
      });
    } else if (env.VIDEO_RENDER_WEBHOOK_URL) {
      const dispatch = fetch(env.VIDEO_RENDER_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.VIDEO_RENDER_WEBHOOK_SECRET
            ? { Authorization: `Bearer ${env.VIDEO_RENDER_WEBHOOK_SECRET}` }
            : {}),
        },
        body: JSON.stringify({
          jobId: job.id,
          shareToken: found.greeting.share_token,
          shareUrl,
          aspectRatio,
          includeMusic,
          musicVolume,
        }),
      }).catch(async (err) => {
        await store.updateVideoJob(job.id, {
          status: 'failed',
          stage: 'failed',
          errorMessage: err instanceof Error ? err.message : 'Render service unreachable',
        });
      });
      if (c.executionCtx?.waitUntil) {
        c.executionCtx.waitUntil(dispatch);
      }
    } else {
      await store.updateVideoJob(job.id, {
        status: 'failed',
        stage: 'failed',
        errorMessage:
          'Video rendering worker is not configured in this serverless environment. Configure VIDEO_RENDER_WEBHOOK_URL or run the Node.js render server locally (`npm run dev`).',
      });
      const updated = await store.getVideoJobById(job.id);
      return c.json(serializeVideoJob(updated ?? job, token), 202);
    }

    return c.json(serializeVideoJob(job, token), 202);
  });

  // Poll video generation job status
  app.get('/api/greetings/:token/video', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }
    const store = getStore(getRuntimeEnv(c));
    const found = await store.getLatestVideoJobByToken(token);
    if (!found) {
      return c.json({ error: 'No video generated yet.' }, 404);
    }
    return c.json(serializeVideoJob(found.job, token));
  });

  // Stream rendered MP4 video securely
  app.get('/api/greetings/:token/video/file', async (c) => {
    const token = c.req.param('token');
    if (!isValidShareToken(token)) {
      return c.json({ error: 'Video not found.' }, 404);
    }
    const store = getStore(getRuntimeEnv(c));
    const video = await store.getGreetingVideoFile(token);
    if (!video) {
      return c.json({ error: 'Video not found or still rendering.' }, 404);
    }
    const filename = `seetha-jayanthi-2027-${token.slice(0, 8)}.mp4`;
    return new Response(new Uint8Array(video.bytes), {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(video.bytes.byteLength),
        'Content-Disposition': `inline; filename="${filename}"`,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'private, max-age=300',
      },
    });
  });

  // Admin login
  app.post('/api/admin/login', async (c) => {
    const env = getRuntimeEnv(c);
    const clientIp = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'local';
    if (!checkRateLimit(`admin-login:${clientIp}`, 15, 15 * 60 * 1000)) {
      return c.json({ error: 'Too many login attempts. Please wait before trying again.' }, 429);
    }

    let body: { passcode?: string; supabaseAccessToken?: string };
    try {
      body = (await c.req.json()) as { passcode?: string; supabaseAccessToken?: string };
    } catch {
      return c.json({ error: 'Invalid request body.' }, 400);
    }

    const store = getStore(env);
    let adminEmail: string | null = null;

    if (body.supabaseAccessToken && store.mode === 'supabase') {
      const verified = await store.verifySupabaseAdminToken(body.supabaseAccessToken, env);
      if (verified) adminEmail = verified.email;
    } else if (body.passcode) {
      const expected = getAdminPasscode(env);
      if (constantTimeEqual(body.passcode, expected)) {
        adminEmail = 'admin@seetha-jayanthi-2027.local';
      }
    }

    if (!adminEmail) {
      return c.json({ error: 'Invalid administrator credentials.' }, 401);
    }

    const token = await signAdminToken(
      { sub: adminEmail, exp: Date.now() + 8 * 60 * 60 * 1000 },
      getAdminSecret(env)
    );

    setCookie(c, ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    return c.json({ authenticated: true, email: adminEmail, token });
  });

  app.post('/api/admin/logout', (c) => {
    deleteCookie(c, ADMIN_COOKIE_NAME, { path: '/' });
    return c.json({ authenticated: false });
  });

  app.get('/api/admin/me', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ authenticated: false }, 401);
    }
    return c.json({ authenticated: true, email: admin.email });
  });

  app.get('/api/admin/stats', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const store = getStore(getRuntimeEnv(c));
    const stats = await store.getAdminStats();
    return c.json(stats);
  });

  app.get('/api/admin/greetings', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const q = c.req.query();
    const filters: AdminListFilters = {
      search: q.search,
      language: (q.language as Language | 'all') || 'all',
      theme: (q.theme as GreetingTheme | 'all') || 'all',
      campaign: q.campaign || 'all',
      dateFrom: q.dateFrom,
      dateTo: q.dateTo,
      page: q.page ? Number(q.page) : 1,
      limit: q.limit ? Number(q.limit) : 50,
    };
    const store = getStore(getRuntimeEnv(c));
    const result = await store.listAdminGreetings(filters);
    return c.json(result);
  });

  app.get('/api/admin/greetings/:id', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const store = getStore(getRuntimeEnv(c));
    const row = await store.getAdminGreetingById(c.req.param('id'));
    if (!row) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }
    return c.json(row);
  });

  app.get('/api/admin/export', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const q = c.req.query();
    const store = getStore(getRuntimeEnv(c));
    const { items } = await store.listAdminGreetings({
      search: q.search,
      language: (q.language as Language | 'all') || 'all',
      theme: (q.theme as GreetingTheme | 'all') || 'all',
      campaign: q.campaign || 'all',
      dateFrom: q.dateFrom,
      dateTo: q.dateTo,
      limit: 200,
    });

    const header = [
      'id',
      'sender_name',
      'language',
      'theme',
      'created_at',
      'parent_greeting_id',
      'photo_storage_consent',
      'future_campaign_consent',
      'share_count',
    ].join(',');

    const lines = items.map((row) =>
      [
        escapeCsvCell(row.id),
        escapeCsvCell(row.senderName),
        escapeCsvCell(row.language),
        escapeCsvCell(row.theme),
        escapeCsvCell(row.createdAt),
        escapeCsvCell(row.parentGreetingId),
        escapeCsvCell(row.photoStorageConsent),
        escapeCsvCell(row.futureCampaignConsent),
        escapeCsvCell(String(row.shareCount)),
      ].join(',')
    );

    const csv = [header, ...lines].join('\r\n');
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="seetha-jayanthi-2027-greetings.csv"',
        'Cache-Control': 'no-store',
      },
    });
  });

  app.delete('/api/admin/greetings/:id', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const store = getStore(getRuntimeEnv(c));
    const deleted = await store.deleteGreetingById(c.req.param('id'));
    if (!deleted) {
      return c.json({ error: 'Greeting not found.' }, 404);
    }
    return c.json({ deleted: true });
  });

  app.get('/api/admin/videos', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const store = getStore(getRuntimeEnv(c));
    const items = await store.listAdminVideos();
    return c.json({ items });
  });

  app.delete('/api/admin/videos/:id', async (c) => {
    const admin = await authenticateAdmin(c);
    if (!admin) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    const store = getStore(getRuntimeEnv(c));
    const deleted = await store.deleteVideoById(c.req.param('id'));
    if (!deleted) {
      return c.json({ error: 'Video not found.' }, 404);
    }
    return c.json({ deleted: true });
  });

  // Dynamic festival-themed SVG social preview thumbnail (safe escaped metadata)
  app.get('/og-image/:name', async (c) => {
    const rawName = c.req.param('name').replace(/\.svg$/, '');
    let senderLabel = 'Seetha Jayanthi 2027';
    let subtitle = '14 May 2027 • Personalised Festival Greeting';

    if (rawName !== 'default' && isValidShareToken(rawName)) {
      const store = getStore(getRuntimeEnv(c));
      const found = await store.getGreetingByToken(rawName);
      if (found) {
        senderLabel =
          found.greeting.language === 'kn'
            ? `${found.greeting.sender_name} ಅವರಿಂದ ಸೀತಾ ಜಯಂತಿ ಶುಭಾಶಯಗಳು`
            : `Warm Seetha Jayanthi Wishes from ${found.greeting.sender_name}`;
        subtitle = '14 May 2027 • Open your personalised greeting';
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#541C2A"/>
      <stop offset="100%" stop-color="#35101A"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="45%">
      <stop offset="0%" stop-color="#D58A24" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#541C2A" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="28" y="28" width="1144" height="574" rx="24" fill="none" stroke="#C5A15B" stroke-width="3"/>
  <rect x="44" y="44" width="1112" height="542" rx="18" fill="none" stroke="#C5A15B" stroke-opacity="0.4" stroke-width="1.5"/>
  <circle cx="600" cy="175" r="56" fill="#D58A24" fill-opacity="0.2" stroke="#C5A15B" stroke-width="2"/>
  <path d="M600 132 C614 156 632 168 632 190 C632 208 618 222 600 222 C582 222 568 208 568 190 C568 168 586 156 600 132 Z" fill="#D58A24"/>
  <path d="M600 150 C608 166 618 174 618 188 C618 199 610 208 600 208 C590 208 582 199 582 188 C582 174 592 166 600 150 Z" fill="#FFF4DF"/>
  <text x="600" y="295" text-anchor="middle" fill="#C5A15B" font-family="Georgia, serif" font-size="28" letter-spacing="4">SEETHA JAYANTHI 2027</text>
  <text x="600" y="370" text-anchor="middle" fill="#FFF4DF" font-family="Georgia, serif" font-size="44" font-weight="bold">${escapeHtml(senderLabel)}</text>
  <text x="600" y="435" text-anchor="middle" fill="#FFF4DF" fill-opacity="0.85" font-family="sans-serif" font-size="24">${escapeHtml(subtitle)}</text>
  <text x="600" y="530" text-anchor="middle" fill="#D58A24" font-family="sans-serif" font-size="22">Tap to view your interactive blessing &amp; create your own</text>
</svg>`;

    return new Response(svg, {
      status: 200,
      headers: {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
      },
    });
  });

  // Dynamic Open Graph metadata injection for /g/:token
  app.get('/g/:token', async (c) => {
    const token = c.req.param('token');
    const env = getRuntimeEnv(c);
    const store = getStore(env);
    const baseUrl = getBaseUrl(c.req.raw, env);

    let ogTitle = 'Seetha Jayanthi 2027 — Personalised Greeting';
    let ogDesc = 'Celebrate Seetha Jayanthi 2027 (14 May 2027) with a personalised festival greeting.';
    let ogImage = `${baseUrl}/og-image/default.svg`;

    if (isValidShareToken(token)) {
      const found = await store.getGreetingByToken(token);
      if (found) {
        const { greeting } = found;
        const safeName = escapeHtml(greeting.sender_name);
        const safeMsg = escapeHtml(greeting.greeting_message.slice(0, 140));
        ogTitle =
          greeting.language === 'kn'
            ? `${safeName} ಅವರಿಂದ ಸೀತಾ ಜಯಂತಿ 2027 ಶುಭಾಶಯಗಳು`
            : `Seetha Jayanthi 2027 Wishes from ${safeName}`;
        ogDesc = safeMsg;
        ogImage = `${baseUrl}/og-image/${encodeURIComponent(greeting.share_token)}.svg`;
      }
    }

    if (env.ASSETS) {
      const assetReq = new Request(`${baseUrl}/index.html`, { method: 'GET' });
      const assetRes = await env.ASSETS.fetch(assetReq);
      let html = await assetRes.text();

      html = html
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${ogTitle}</title>`)
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:title" content="${ogTitle}" />`
        )
        .replace(
          /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:description" content="${ogDesc}" />`
        )
        .replace(
          /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
          `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
        )
        .replace(
          /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
          `<meta name="description" content="${ogDesc}" />`
        );

      return new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }

    // Fallback when ASSETS binding is not present (e.g. direct API test)
    return c.html(`<!doctype html><html><head><title>${ogTitle}</title><meta property="og:title" content="${ogTitle}" /><meta property="og:description" content="${ogDesc}" /><meta property="og:image" content="${escapeHtml(ogImage)}" /><meta name="twitter:card" content="summary_large_image" /></head><body><div id="root"></div></body></html>`);
  });

  // Serve remaining static assets in Cloudflare Worker
  app.all('*', async (c) => {
    if (c.env?.ASSETS) {
      return c.env.ASSETS.fetch(c.req.raw);
    }
    return c.notFound();
  });

  return app;
}
