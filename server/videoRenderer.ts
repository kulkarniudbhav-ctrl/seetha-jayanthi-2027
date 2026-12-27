import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import type { GreetingStore } from '../worker/storage/store';
import type { GreetingRecord, VideoJobRecord } from '../worker/types';
import type { SeethaJayanthiVideoProps } from '../remotion/types';

let cachedServeUrl: string | null = null;

async function getBundleUrl(): Promise<string> {
  if (cachedServeUrl) return cachedServeUrl;
  const entryPoint = path.resolve(process.cwd(), 'remotion/Root.tsx');
  const publicDir = path.resolve(process.cwd(), 'public');
  cachedServeUrl = await bundle({
    entryPoint,
    publicDir,
  });
  return cachedServeUrl;
}

function compositionIdForRatio(ratio: VideoJobRecord['aspect_ratio']): string {
  if (ratio === '1:1') return 'SeethaJayanthiSquare';
  if (ratio === '16:9') return 'SeethaJayanthiLandscape';
  return 'SeethaJayanthiPortrait';
}

export async function renderGreetingVideoJob(params: {
  store: GreetingStore;
  job: VideoJobRecord;
  greeting: GreetingRecord;
  shareUrl: string;
}): Promise<void> {
  const { store, job, greeting, shareUrl } = params;
  const tmpOut = path.join(os.tmpdir(), `seetha-jayanthi-${job.id}.mp4`);

  try {
    await store.updateVideoJob(job.id, {
      status: 'processing',
      stage: 'preparing',
      progress: 12,
      errorMessage: null,
    });

    const photo = await store.getGreetingPhoto(greeting.share_token);
    if (!photo) {
      throw new Error('Sender photograph could not be loaded for video rendering.');
    }

    const base64Photo = Buffer.from(photo.bytes).toString('base64');
    const photoDataUri = `data:${photo.mimeType};base64,${base64Photo}`;

    const serveUrl = await getBundleUrl();

    await store.updateVideoJob(job.id, {
      status: 'processing',
      stage: 'rendering',
      progress: 28,
    });

    const inputProps: SeethaJayanthiVideoProps = {
      senderName: greeting.sender_name,
      photoSrc: photoDataUri,
      language: greeting.language,
      theme: greeting.theme,
      greetingMessage: greeting.greeting_message,
      shareUrl,
      includeMusic: job.include_music,
      musicVolume: job.music_volume,
    };

    const compositionId = compositionIdForRatio(job.aspect_ratio);
    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      inputProps: inputProps as unknown as Record<string, unknown>,
    });

    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      audioCodec: 'aac',
      outputLocation: tmpOut,
      inputProps: inputProps as unknown as Record<string, unknown>,
      onProgress: ({ progress }) => {
        const pct = Math.min(84, Math.max(30, Math.round(30 + progress * 54)));
        const stage = progress > 0.78 && job.include_music ? 'audio' : 'rendering';
        void store.updateVideoJob(job.id, {
          status: 'processing',
          stage,
          progress: pct,
        });
      },
    });

    await store.updateVideoJob(job.id, {
      status: 'processing',
      stage: 'finalizing',
      progress: 92,
    });

    const mp4Bytes = new Uint8Array(await fs.readFile(tmpOut));
    await store.updateVideoJob(job.id, {
      status: 'ready',
      stage: 'ready',
      progress: 100,
      videoBytes: mp4Bytes,
      errorMessage: null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Video rendering failed.';
    console.error('[VideoRenderer] Failed job:', job.id, err);
    await store.updateVideoJob(job.id, {
      status: 'failed',
      stage: 'failed',
      errorMessage: message,
    });
  } finally {
    await fs.unlink(tmpOut).catch(() => undefined);
  }
}
