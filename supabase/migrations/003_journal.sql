-- Progress Journal
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT,
  content TEXT,
  mood INTEGER CHECK (mood >= 1 AND mood <= 5),
  energy INTEGER CHECK (energy >= 1 AND energy <= 5),
  sleep_hours NUMERIC(3,1),
  weight_kg NUMERIC(5,1),
  photo_urls TEXT[] NOT NULL DEFAULT '{}',
  tags TEXT[] NOT NULL DEFAULT '{}'
);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own journal entries" ON public.journal_entries FOR ALL USING (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_date ON public.journal_entries(user_id, entry_date DESC);

-- Storage bucket for journal photos
INSERT INTO storage.buckets (id, name, public) VALUES ('journal-photos', 'journal-photos', true) ON CONFLICT DO NOTHING;
CREATE POLICY "Users can upload own journal photos" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'journal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Journal photos are public" ON storage.objects FOR SELECT USING (bucket_id = 'journal-photos');
CREATE POLICY "Users can delete own journal photos" ON storage.objects FOR DELETE USING (bucket_id = 'journal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
