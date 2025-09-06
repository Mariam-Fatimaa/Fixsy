-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum for job categories
CREATE TYPE job_category AS ENUM (
  'cleaning', 
  'plumbing', 
  'electrical', 
  'handyman', 
  'hvac', 
  'painting', 
  'assembly', 
  'yard_work', 
  'moving', 
  'other'
);

-- Create enum for job status
CREATE TYPE job_status AS ENUM (
  'open', 
  'in_progress', 
  'completed', 
  'cancelled'
);

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  is_professional BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  PRIMARY KEY (id)
);

-- Create jobs table
CREATE TABLE public.jobs (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category job_category NOT NULL,
  proposed_price DECIMAL(10,2),
  location_address TEXT,
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  status job_status DEFAULT 'open',
  images TEXT[], -- Array of image URLs
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" 
ON public.profiles FOR SELECT 
USING (true);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- Jobs policies
CREATE POLICY "Anyone can view jobs" 
ON public.jobs FOR SELECT 
USING (true);

CREATE POLICY "Clients can create jobs" 
ON public.jobs FOR INSERT 
WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Clients can update their jobs" 
ON public.jobs FOR UPDATE 
USING (auth.uid() = client_id);

CREATE POLICY "Clients can delete their jobs" 
ON public.jobs FOR DELETE 
USING (auth.uid() = client_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at
  BEFORE UPDATE ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new user profile
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create storage bucket for job images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('job-images', 'job-images', true);

-- Storage policies for job images
CREATE POLICY "Job images are publicly accessible" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'job-images');

CREATE POLICY "Authenticated users can upload job images" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'job-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their job images" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'job-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their job images" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'job-images' AND auth.uid()::text = (storage.foldername(name))[1]);