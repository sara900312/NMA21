-- Create the hero_backgrounds table
CREATE TABLE IF NOT EXISTS public.hero_backgrounds (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  page_name VARCHAR(255) NOT NULL UNIQUE,
  image_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.hero_backgrounds ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access
CREATE POLICY "Allow public read access" ON public.hero_backgrounds
  FOR SELECT USING (TRUE);

-- Create policy for authenticated users to update
CREATE POLICY "Allow authenticated users to update" ON public.hero_backgrounds
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Create an index on page_name for faster queries
CREATE INDEX IF NOT EXISTS idx_hero_backgrounds_page_name ON public.hero_backgrounds(page_name);

-- Insert default records for common pages
INSERT INTO public.hero_backgrounds (page_name, image_url, is_active)
VALUES 
  ('home', '', TRUE),
  ('pricing', '', TRUE),
  ('contact', '', TRUE)
ON CONFLICT (page_name) DO NOTHING;
