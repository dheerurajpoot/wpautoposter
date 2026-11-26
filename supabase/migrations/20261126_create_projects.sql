-- ============================================================================
-- Migration: Multi-Project & Multi-Site Tenant Isolation
-- Allows users to create multiple projects with isolated WordPress connections,
-- automation settings, keywords queues, and customized AI prompts.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    wp_base_url TEXT DEFAULT '',
    wp_api_user TEXT DEFAULT '',
    wp_app_password_encrypted TEXT DEFAULT '',
    ai_provider TEXT NOT NULL DEFAULT 'gemini',
    ai_api_key_encrypted TEXT DEFAULT '',
    publish_posture TEXT NOT NULL DEFAULT 'always_draft',
    daily_quota INTEGER NOT NULL DEFAULT 1,
    cron_schedule TEXT NOT NULL DEFAULT '0 6 * * *',
    cron_timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    is_automation_enabled BOOLEAN NOT NULL DEFAULT false,
    last_run_at TIMESTAMPTZ,
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_automation ON public.projects(is_automation_enabled, user_id);

-- Add project_id column to keywords
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'keywords' AND column_name = 'project_id'
    ) THEN
        ALTER TABLE public.keywords ADD COLUMN project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE;
        CREATE INDEX idx_keywords_project_id ON public.keywords(project_id);
    END IF;
END $$;

-- Add project_id column to user_prompts
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'user_prompts' AND column_name = 'project_id'
    ) THEN
        ALTER TABLE public.user_prompts ADD COLUMN project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE;
        CREATE INDEX idx_user_prompts_project_id ON public.user_prompts(project_id);
    END IF;
END $$;

-- Add project_id column to pipeline_runs
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = 'pipeline_runs' AND column_name = 'project_id'
    ) THEN
        ALTER TABLE public.pipeline_runs ADD COLUMN project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL;
        CREATE INDEX idx_pipeline_runs_project_id ON public.pipeline_runs(project_id);
    END IF;
END $$;

-- RLS Policies for projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can view own projects'
    ) THEN
        CREATE POLICY "Users can view own projects" ON public.projects
            FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can insert own projects'
    ) THEN
        CREATE POLICY "Users can insert own projects" ON public.projects
            FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can update own projects'
    ) THEN
        CREATE POLICY "Users can update own projects" ON public.projects
            FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'projects' AND policyname = 'Users can delete own projects'
    ) THEN
        CREATE POLICY "Users can delete own projects" ON public.projects
            FOR DELETE USING (auth.uid() = user_id OR public.is_admin());
    END IF;
END $$;

-- Automatic Backfill: Create a default project for any user that does not have one
INSERT INTO public.projects (id, user_id, name, wp_base_url, wp_api_user, wp_app_password_encrypted, ai_provider, ai_api_key_encrypted, publish_posture, daily_quota, cron_schedule, cron_timezone, is_automation_enabled, last_run_at, is_default)
SELECT 
    gen_random_uuid(),
    s.user_id,
    COALESCE(NULLIF(regexp_replace(s.wp_base_url, '^https?://([^/]+).*$', '\1'), ''), 'Primary Site'),
    s.wp_base_url,
    s.wp_api_user,
    s.wp_app_password_encrypted,
    s.ai_provider,
    s.ai_api_key_encrypted,
    s.publish_posture,
    s.daily_quota,
    s.cron_schedule,
    s.cron_timezone,
    s.is_automation_enabled,
    s.last_run_at,
    true
FROM public.user_settings s
WHERE NOT EXISTS (
    SELECT 1 FROM public.projects p WHERE p.user_id = s.user_id
);

-- Backfill project_id for existing keywords
UPDATE public.keywords k
SET project_id = (
    SELECT p.id FROM public.projects p WHERE p.user_id = k.user_id AND p.is_default = true LIMIT 1
)
WHERE k.project_id IS NULL;

-- Backfill project_id for existing user_prompts
UPDATE public.user_prompts up
SET project_id = (
    SELECT p.id FROM public.projects p WHERE p.user_id = up.user_id AND p.is_default = true LIMIT 1
)
WHERE up.project_id IS NULL;
