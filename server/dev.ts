import { serve } from '@hono/node-server';
import { createApp, setLocalVideoRenderHandler } from '../worker/app';
import { renderGreetingVideoJob } from './videoRenderer';

setLocalVideoRenderHandler(renderGreetingVideoJob);

const app = createApp();
const port = Number(process.env.API_PORT || 8787);

console.log(`[Seetha Jayanthi 2027 API] Listening on http://localhost:${port}`);
console.log(
  `[Seetha Jayanthi 2027 API] Storage mode: ${
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? 'supabase' : 'local (in-memory dev store)'
  }`
);
console.log('[Seetha Jayanthi 2027 API] Remotion MP4 video renderer enabled');

serve({
  fetch: (req) => app.fetch(req, process.env as Record<string, string>),
  port,
});
