-- Seetha Jayanthi 2027 Database Schema & Row Level Security
-- Run this migration in your Supabase SQL Editor or via `supabase db push`

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Campaigns table
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  event_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed initial campaign
INSERT INTO public.campaigns (name, event_date, status)
VALUES ('Seetha Jayanthi 2027', '2027-05-14', 'active')
ON CONFLICT (name) DO NOTHING;

-- 2. Greetings table
CREATE TABLE IF NOT EXISTS public.greetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_token TEXT NOT NULL UNIQUE CHECK (char_length(share_token) >= 16),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE RESTRICT,
  parent_greeting_id UUID NULL REFERENCES public.greetings(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL CHECK (char_length(trim(sender_name)) BETWEEN 1 AND 80),
  language TEXT NOT NULL CHECK (language IN ('en', 'kn')),
  photo_storage_path TEXT NOT NULL,
  theme TEXT NOT NULL CHECK (theme IN ('royal-temple', 'lotus-garden', 'golden-celebration')),
  greeting_message TEXT NOT NULL CHECK (char_length(trim(greeting_message)) BETWEEN 1 AND 500),
  photo_storage_consent BOOLEAN NOT NULL DEFAULT false CHECK (photo_storage_consent = true),
  future_campaign_consent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_greetings_share_token ON public.greetings(share_token);
CREATE INDEX IF NOT EXISTS idx_greetings_campaign_id ON public.greetings(campaign_id);
CREATE INDEX IF NOT EXISTS idx_greetings_parent_id ON public.greetings(parent_greeting_id);
CREATE INDEX IF NOT EXISTS idx_greetings_created_at ON public.greetings(created_at DESC);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_greetings_updated_at ON public.greetings;
CREATE TRIGGER trg_greetings_updated_at
  BEFORE UPDATE ON public.greetings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Share events table (user-initiated share clicks only, zero recipient PII)
CREATE TABLE IF NOT EXISTS public.share_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  greeting_id UUID NOT NULL REFERENCES public.greetings(id) ON DELETE CASCADE,
  share_method TEXT NOT NULL CHECK (share_method IN ('whatsapp', 'sms', 'copy_link', 'web_share')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_share_events_greeting_id ON public.share_events(greeting_id);
CREATE INDEX IF NOT EXISTS idx_share_events_created_at ON public.share_events(created_at DESC);

-- 4. Admin users table (links to Supabase Auth users authorized as admins)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Row Level Security (RLS)
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.greetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Public cannot read all greetings or admin tables directly.
-- All public & admin API operations go through the Cloudflare Worker using least-privilege server-side credentials,
-- or authenticated Supabase admins via RLS policies below.

-- Campaigns: readable for active campaigns
CREATE POLICY "Public can read active campaigns"
  ON public.campaigns FOR SELECT
  USING (status = 'active');

-- Admins (authenticated via Supabase Auth and listed in admin_users) can read/manage all tables
CREATE POLICY "Admins can manage greetings"
  ON public.greetings FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.is_active = true
        AND (au.auth_user_id = auth.uid() OR lower(au.email) = lower(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Admins can read share events"
  ON public.share_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users au
      WHERE au.is_active = true
        AND (au.auth_user_id = auth.uid() OR lower(au.email) = lower(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Admins can read own admin record"
  ON public.admin_users FOR SELECT
  USING (
    auth_user_id = auth.uid() OR lower(email) = lower(auth.jwt() ->> 'email')
  );

-- 6. Private Storage Bucket for uploaded photographs
-- Note: Run this in Supabase SQL Editor or create the bucket in Dashboard -> Storage
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'greeting-photos',
  'greeting-photos',
  false,
  5242880, -- 5 MB max
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- No public SELECT policy on storage.objects for 'greeting-photos' so bucket is never publicly browsable.
-- Photographs are served via time-limited signed URLs or validated Worker proxy endpoint.
