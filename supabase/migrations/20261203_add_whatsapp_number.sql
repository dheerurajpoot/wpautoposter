-- Add optional whatsapp_number column to public.profiles
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'whatsapp_number'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN whatsapp_number TEXT DEFAULT '';
    END IF;
END $$;
