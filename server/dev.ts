import { serve } from '@hono/node-server';
import { createApp } from '../worker/app';

const app = createApp();
const port = Number(process.env.API_PORT || 8787);

console.log(`[Seetha Jayanthi 2027 API] Listening on http://localhost:${port}`);
console.log(
  `[Seetha Jayanthi 2027 API] Storage mode: ${
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? 'supabase' : 'local (in-memory dev store)'
  }`
);

serve({
  fetch: (req) => app.fetch(req, process.env as Record<string, string>),
  port,
});
