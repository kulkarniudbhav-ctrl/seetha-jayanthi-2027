-- Seetha Jayanthi 2027 — Greeting Videos Schema & Private Bucket
-- Run after 0001_initial_schema.sql

CREATE TABLE IF NOT EXISTS public.greeting_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greeting_id UUID NOT NULL REFERENCES public.greetings(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'ready', 'failed')),
  stage TEXT NOT NULL DEFAULT 'preparing' CHECK (stage IN ('preparing', 'rendering', 'audio', 'finalizing', 'ready', 'failed')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  aspect_ratio TEXT NOT NULL DEFAULT '9:16' CHECK (aspect_ratio IN ('9:16', '1:1', '16:9')),
  include_music BOOLEAN NOT NULL DEFAULT true,
  music_volume NUMERIC(3,2) NOT NULL DEFAULT 0.85,
  video_storage_path TEXT NULL,
  file_size_bytes BIGINT NULL,
  error_message TEXT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_greeting_videos_greeting_id ON public.greeting_videos(greeting_id);
CREATE INDEX IF NOT EXISTS idx_greeting_videos_status ON public.greeting_videos(status);
CREATE INDEX IF NOT EXISTS idx_greeting_videos_created_at ON public.greeting_videos(created_at DESC);

DROP TRIGGER IF EXISTS trg_greeting_videos_updated_at ON public.greeting_videos;
CREATE TRIGGER trg_greeting_videos_updated_at
  BEFORE UPDATE ON public.greeting_videos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.greeting_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage greeting videos"
  ON public.greeting_videos FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.is_active = true
        AND (au.auth_user_id = auth.uid() OR lower(au.email) = lower(auth.jwt() ->> 'email'))
    )
  );

-- Private Storage Bucket for generated MP4 videos (50 MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'greeting-videos',
  'greeting-videos',
  false,
  52428800,
  ARRAY['video/mp4']
)
ON CONFLICT (id) DO NOTHING;
