// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp, setLocalVideoRenderHandler } from '../worker/app';
import { resetLocalStore } from '../worker/storage/localStore';
import type { Env } from '../worker/types';

const TEST_ENV: Env = {
  APP_BASE_URL: 'https://seetha-jayanthi-2027.example.com',
  CAMPAIGN_NAME: 'Seetha Jayanthi 2027',
  CAMPAIGN_DATE: '2027-05-14',
  ADMIN_PASSCODE: 'test-admin-passcode-2027',
  ADMIN_SESSION_SECRET: 'test-session-secret-key-for-vitest-2027',
};

function makePhotoFile(name = 'portrait.jpg', type = 'image/jpeg', size = 256): File {
  const bytes = new Uint8Array(size);
  bytes[0] = 0xff;
  bytes[1] = 0xd8;
  return new File([bytes], name, { type });
}

describe('Seetha Jayanthi 2027 Worker API', () => {
  const app = createApp();

  beforeEach(() => {
    resetLocalStore();
  });

  it('creates a greeting with a unique unguessable token, saves details, and serves the real photo', async () => {
    const fd = new FormData();
    fd.append('senderName', '  Ananya   Rao  ');
    fd.append('language', 'kn');
    fd.append('theme', 'lotus-garden');
    fd.append('greetingMessage', 'ಸೀತಾ ಜಯಂತಿ 2027 ಶುಭಾಶಯಗಳು');
    fd.append('photoStorageConsent', 'true');
    fd.append('futureCampaignConsent', 'false');
    fd.append('photo', makePhotoFile());

    const createRes = await app.request('/api/greetings', { method: 'POST', body: fd }, TEST_ENV);
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as {
      id: string;
      shareToken: string;
      senderName: string;
      language: string;
      theme: string;
      photoUrl: string;
    };

    expect(created.senderName).toBe('Ananya Rao');
    expect(created.language).toBe('kn');
    expect(created.theme).toBe('lotus-garden');
    expect(created.shareToken.length).toBeGreaterThanOrEqual(16);
    expect(created.shareToken).not.toBe(created.id);

    // Receiver fetches public greeting
    const getRes = await app.request(`/api/greetings/${created.shareToken}`, {}, TEST_ENV);
    expect(getRes.status).toBe(200);
    const publicData = (await getRes.json()) as { senderName: string; photoUrl: string };
    expect(publicData.senderName).toBe('Ananya Rao');

    // Receiver fetches sender's actual uploaded photograph
    const photoRes = await app.request(publicData.photoUrl, {}, TEST_ENV);
    expect(photoRes.status).toBe(200);
    expect(photoRes.headers.get('Content-Type')).toBe('image/jpeg');
  });

  it('stores referral relationships (parent_greeting_id) across greeting chains', async () => {
    // Person A creates greeting
    const fdA = new FormData();
    fdA.append('senderName', 'Person A');
    fdA.append('language', 'en');
    fdA.append('theme', 'royal-temple');
    fdA.append('greetingMessage', 'Blessings from Person A');
    fdA.append('photoStorageConsent', 'true');
    fdA.append('photo', makePhotoFile());
    const resA = await app.request('/api/greetings', { method: 'POST', body: fdA }, TEST_ENV);
    const dataA = (await resA.json()) as { id: string; shareToken: string };

    // Person B creates greeting from Person A's link
    const fdB = new FormData();
    fdB.append('senderName', 'Person B');
    fdB.append('language', 'en');
    fdB.append('theme', 'golden-celebration');
    fdB.append('greetingMessage', 'Blessings from Person B');
    fdB.append('photoStorageConsent', 'true');
    fdB.append('parentGreetingToken', dataA.shareToken);
    fdB.append('photo', makePhotoFile());
    const resB = await app.request('/api/greetings', { method: 'POST', body: fdB }, TEST_ENV);
    expect(resB.status).toBe(201);

    // Authenticate as admin and verify referral relationship
    const loginRes = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: TEST_ENV.ADMIN_PASSCODE }),
      },
      TEST_ENV
    );
    const { token: adminToken } = (await loginRes.json()) as { token: string };

    const listRes = await app.request(
      '/api/admin/greetings',
      { headers: { Authorization: `Bearer ${adminToken}` } },
      TEST_ENV
    );
    const { items } = (await listRes.json()) as {
      items: Array<{ senderName: string; parentGreetingId: string | null; parentSenderName: string | null }>;
    };

    const rowB = items.find((r) => r.senderName === 'Person B');
    expect(rowB?.parentGreetingId).toBe(dataA.id);
    expect(rowB?.parentSenderName).toBe('Person A');
  });

  it('blocks public users from admin stats, greetings list, and CSV export', async () => {
    const statsRes = await app.request('/api/admin/stats', {}, TEST_ENV);
    expect(statsRes.status).toBe(401);

    const listRes = await app.request('/api/admin/greetings', {}, TEST_ENV);
    expect(listRes.status).toBe(401);

    const exportRes = await app.request('/api/admin/export', {}, TEST_ENV);
    expect(exportRes.status).toBe(401);
  });

  it('allows authorised admin to export CSV with consent flags and without phone/email', async () => {
    const fd = new FormData();
    fd.append('senderName', 'Kavya Murthy');
    fd.append('language', 'en');
    fd.append('theme', 'royal-temple');
    fd.append('greetingMessage', 'Happy Seetha Jayanthi 2027!');
    fd.append('photoStorageConsent', 'true');
    fd.append('futureCampaignConsent', 'false');
    fd.append('photo', makePhotoFile());
    await app.request('/api/greetings', { method: 'POST', body: fd }, TEST_ENV);

    const loginRes = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: TEST_ENV.ADMIN_PASSCODE }),
      },
      TEST_ENV
    );
    const { token: adminToken } = (await loginRes.json()) as { token: string };

    const csvRes = await app.request(
      '/api/admin/export',
      { headers: { Authorization: `Bearer ${adminToken}` } },
      TEST_ENV
    );
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers.get('Content-Type')).toContain('text/csv');
    const csv = await csvRes.text();
    expect(csv).toContain('sender_name');
    expect(csv).toContain('Kavya Murthy');
    expect(csv).toContain('photo_storage_consent');
    expect(csv).toContain('future_campaign_consent');
    expect(csv).not.toContain('phone');
    expect(csv).not.toContain('email');
  });

  it('injects escaped Open Graph metadata on /g/:token', async () => {
    const fd = new FormData();
    fd.append('senderName', 'Raghav <Test>');
    fd.append('language', 'en');
    fd.append('theme', 'royal-temple');
    fd.append('greetingMessage', 'Warm wishes for Seetha Jayanthi 2027');
    fd.append('photoStorageConsent', 'true');
    fd.append('photo', makePhotoFile());
    const res = await app.request('/api/greetings', { method: 'POST', body: fd }, TEST_ENV);
    const { shareToken } = (await res.json()) as { shareToken: string };

    const ogRes = await app.request(`/g/${shareToken}`, {}, TEST_ENV);
    expect(ogRes.status).toBe(200);
    const html = await ogRes.text();
    expect(html).toContain('Raghav &lt;Test&gt;');
    expect(html).not.toContain('Raghav <Test>');
  });

  it('creates an async video job, streams rendered MP4, and allows admin deletion', async () => {
    setLocalVideoRenderHandler(async ({ store, job }) => {
      await store.updateVideoJob(job.id, {
        status: 'ready',
        stage: 'ready',
        progress: 100,
        videoBytes: new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]),
      });
    });

    const fd = new FormData();
    fd.append('senderName', 'Lakshmi Devi');
    fd.append('language', 'kn');
    fd.append('theme', 'golden-celebration');
    fd.append('greetingMessage', 'ಸೀತಾ ಜಯಂತಿ ೨೦೨೭ ಶುಭಾಶಯಗಳು');
    fd.append('photoStorageConsent', 'true');
    fd.append('photo', makePhotoFile());
    const createRes = await app.request('/api/greetings', { method: 'POST', body: fd }, TEST_ENV);
    const { shareToken } = (await createRes.json()) as { shareToken: string };

    const videoCreateRes = await app.request(
      `/api/greetings/${shareToken}/video`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aspectRatio: '9:16', includeMusic: true, musicVolume: 0.8 }),
      },
      TEST_ENV
    );
    expect(videoCreateRes.status).toBe(202);

    const statusRes = await app.request(`/api/greetings/${shareToken}/video`, {}, TEST_ENV);
    expect(statusRes.status).toBe(200);
    const statusJson = (await statusRes.json()) as { id: string; status: string; videoUrl: string };
    expect(statusJson.status).toBe('ready');
    expect(statusJson.videoUrl).toBe(`/api/greetings/${shareToken}/video/file`);

    const fileRes = await app.request(statusJson.videoUrl, {}, TEST_ENV);
    expect(fileRes.status).toBe(200);
    expect(fileRes.headers.get('Content-Type')).toBe('video/mp4');

    // Admin can inspect and delete the generated video
    const loginRes = await app.request(
      '/api/admin/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: TEST_ENV.ADMIN_PASSCODE }),
      },
      TEST_ENV
    );
    const { token: adminToken } = (await loginRes.json()) as { token: string };

    const videosRes = await app.request(
      '/api/admin/videos',
      { headers: { Authorization: `Bearer ${adminToken}` } },
      TEST_ENV
    );
    expect(videosRes.status).toBe(200);
    const videosJson = (await videosRes.json()) as { items: Array<{ id: string }> };
    expect(videosJson.items.length).toBe(1);

    const delRes = await app.request(
      `/api/admin/videos/${statusJson.id}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${adminToken}` } },
      TEST_ENV
    );
    expect(delRes.status).toBe(200);
    setLocalVideoRenderHandler(null);
  });
});
