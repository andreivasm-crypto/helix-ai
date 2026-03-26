-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  full_name TEXT,
  avatar_url TEXT,
  age INTEGER CHECK (age >= 18 AND age <= 120),
  weight_kg NUMERIC(5,1) CHECK (weight_kg >= 30 AND weight_kg <= 300),
  goals TEXT,
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
  notification_email BOOLEAN NOT NULL DEFAULT TRUE,
  notification_push BOOLEAN NOT NULL DEFAULT FALSE
);

-- Peptide library
CREATE TABLE IF NOT EXISTS public.peptide_library (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  benefits TEXT[] NOT NULL DEFAULT '{}',
  dosing_range TEXT NOT NULL,
  half_life TEXT NOT NULL,
  injection_sites TEXT[] NOT NULL DEFAULT '{}',
  reconstitution_guide TEXT NOT NULL,
  stacking_notes TEXT,
  references JSONB NOT NULL DEFAULT '[]',
  image_url TEXT
);

-- Injection logs
CREATE TABLE IF NOT EXISTS public.injection_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  peptides JSONB NOT NULL DEFAULT '[]',
  injection_site TEXT NOT NULL,
  notes TEXT,
  photo_url TEXT
);

-- Chat sessions
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT,
  messages JSONB NOT NULL DEFAULT '[]'
);

-- Reminders
CREATE TABLE IF NOT EXISTS public.reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  peptide_name TEXT NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'eod', 'twice_weekly', 'weekly', 'custom')),
  custom_days INTEGER[],
  next_shot TIMESTAMPTZ NOT NULL,
  time_of_day TEXT NOT NULL DEFAULT '08:00',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT
);

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.injection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peptide_library ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Injection logs policies
CREATE POLICY "Users can CRUD own logs" ON public.injection_logs FOR ALL USING (auth.uid() = user_id);

-- Chat sessions policies
CREATE POLICY "Users can CRUD own sessions" ON public.chat_sessions FOR ALL USING (auth.uid() = user_id);

-- Reminders policies
CREATE POLICY "Users can CRUD own reminders" ON public.reminders FOR ALL USING (auth.uid() = user_id);

-- Peptide library is public read
CREATE POLICY "Peptide library is publicly readable" ON public.peptide_library FOR SELECT USING (TRUE);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_injection_logs_user_id ON public.injection_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_injection_logs_logged_at ON public.injection_logs(logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON public.chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON public.reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_next_shot ON public.reminders(next_shot);
