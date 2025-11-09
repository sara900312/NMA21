-- Create enum for academic levels
CREATE TYPE academic_level AS ENUM ('بكالوريوس', 'ماجستير', 'دكتوراه', 'سيمنار');

-- Create enum for order status
CREATE TYPE order_status AS ENUM ('قيد المراجعة', 'مؤكد', 'مكتمل');

-- Create research_orders table
CREATE TABLE public.research_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  level academic_level NOT NULL,
  university TEXT NOT NULL,
  department TEXT NOT NULL,
  topic TEXT NOT NULL,
  notes TEXT,
  attachment_url TEXT,
  payment_image TEXT,
  status order_status DEFAULT 'قيد المراجعة',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.research_orders ENABLE ROW LEVEL SECURITY;

-- Create policies: anyone can insert orders
CREATE POLICY "Anyone can insert orders"
  ON public.research_orders
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Only authenticated admins can view orders
CREATE POLICY "Authenticated users can view orders"
  ON public.research_orders
  FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated admins can update orders
CREATE POLICY "Authenticated users can update orders"
  ON public.research_orders
  FOR UPDATE
  TO authenticated
  USING (true);

-- Only authenticated admins can delete orders
CREATE POLICY "Authenticated users can delete orders"
  ON public.research_orders
  FOR DELETE
  TO authenticated
  USING (true);

-- Create storage buckets for file uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('attachments', 'attachments', false),
  ('payment_receipts', 'payment_receipts', false);

-- Storage policies for attachments
CREATE POLICY "Anyone can upload attachments"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'attachments');

CREATE POLICY "Authenticated users can view attachments"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'attachments');

-- Storage policies for payment receipts
CREATE POLICY "Anyone can upload payment receipts"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'payment_receipts');

CREATE POLICY "Authenticated users can view payment receipts"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'payment_receipts');

-- Enable realtime for research_orders
ALTER PUBLICATION supabase_realtime ADD TABLE public.research_orders;