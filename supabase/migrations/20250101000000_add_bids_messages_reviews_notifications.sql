-- Create enum for bid status
CREATE TYPE bid_status AS ENUM (
  'pending',
  'accepted',
  'rejected'
);

-- Create bids table
CREATE TABLE public.bids (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bid_amount DECIMAL(10,2) NOT NULL,
  estimated_time TEXT,
  message TEXT,
  status bid_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create messages table for chat
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text', -- 'text', 'image', 'voice', 'file'
  attachment_url TEXT,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create reviews table
CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'bid_received', 'bid_accepted', 'bid_rejected', 'job_status_changed', 'message_received', 'review_received'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  related_job_id UUID REFERENCES public.jobs(id) ON DELETE CASCADE,
  related_bid_id UUID REFERENCES public.bids(id) ON DELETE CASCADE,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add indexes for better query performance
CREATE INDEX idx_bids_job_id ON public.bids(job_id);
CREATE INDEX idx_bids_worker_id ON public.bids(worker_id);
CREATE INDEX idx_bids_status ON public.bids(status);
CREATE INDEX idx_messages_job_id ON public.messages(job_id);
CREATE INDEX idx_messages_sender_receiver ON public.messages(sender_id, receiver_id);
CREATE INDEX idx_reviews_reviewee_id ON public.reviews(reviewee_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(user_id, read);

-- Enable Row Level Security
ALTER TABLE public.bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Bids policies
CREATE POLICY "Anyone can view bids for jobs"
ON public.bids FOR SELECT
USING (true);

CREATE POLICY "Workers can create bids"
ON public.bids FOR INSERT
WITH CHECK (auth.uid() = worker_id);

CREATE POLICY "Job owners can update bid status"
ON public.bids FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.jobs
    WHERE jobs.id = bids.job_id
    AND jobs.client_id = auth.uid()
  )
);

-- Messages policies
CREATE POLICY "Users can view messages they're part of"
ON public.messages FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
ON public.messages FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their own messages"
ON public.messages FOR UPDATE
USING (auth.uid() = sender_id);

-- Reviews policies
CREATE POLICY "Anyone can view reviews"
ON public.reviews FOR SELECT
USING (true);

CREATE POLICY "Users can create reviews for completed jobs"
ON public.reviews FOR INSERT
WITH CHECK (
  auth.uid() = reviewer_id
  AND EXISTS (
    SELECT 1 FROM public.jobs
    WHERE jobs.id = reviews.job_id
    AND jobs.status = 'completed'
  )
);

-- Notifications policies
CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
ON public.notifications FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id);

-- Create triggers for updated_at
CREATE TRIGGER update_bids_updated_at
  BEFORE UPDATE ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add average_rating and total_reviews to profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS average_rating DECIMAL(3,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_reviews INTEGER DEFAULT 0;

-- Function to update profile ratings when a review is added
CREATE OR REPLACE FUNCTION public.update_profile_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET 
    total_reviews = (
      SELECT COUNT(*) 
      FROM public.reviews 
      WHERE reviewee_id = NEW.reviewee_id
    ),
    average_rating = (
      SELECT COALESCE(AVG(rating), 0)
      FROM public.reviews
      WHERE reviewee_id = NEW.reviewee_id
    )
  WHERE id = NEW.reviewee_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update profile rating on review insert
CREATE TRIGGER on_review_inserted
  AFTER INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_profile_rating();

-- Function to create notification when bid is created
CREATE OR REPLACE FUNCTION public.notify_bid_created()
RETURNS TRIGGER AS $$
DECLARE
  job_owner_id UUID;
  job_title TEXT;
BEGIN
  SELECT client_id, title INTO job_owner_id, job_title
  FROM public.jobs
  WHERE id = NEW.job_id;
  
  INSERT INTO public.notifications (user_id, type, title, message, related_job_id, related_bid_id)
  VALUES (
    job_owner_id,
    'bid_received',
    'New Bid Received',
    'You received a new bid for: ' || job_title,
    NEW.job_id,
    NEW.id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for bid creation notification
CREATE TRIGGER on_bid_created
  AFTER INSERT ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_bid_created();

-- Function to create notification when bid status changes
CREATE OR REPLACE FUNCTION public.notify_bid_status_changed()
RETURNS TRIGGER AS $$
DECLARE
  job_title TEXT;
BEGIN
  IF OLD.status != NEW.status THEN
    SELECT title INTO job_title
    FROM public.jobs
    WHERE id = NEW.job_id;
    
    IF NEW.status = 'accepted' THEN
      INSERT INTO public.notifications (user_id, type, title, message, related_job_id, related_bid_id)
      VALUES (
        NEW.worker_id,
        'bid_accepted',
        'Bid Accepted',
        'Your bid for "' || job_title || '" has been accepted!',
        NEW.job_id,
        NEW.id
      );
      
      -- Update job status to in_progress
      UPDATE public.jobs
      SET status = 'in_progress'
      WHERE id = NEW.job_id;
      
    ELSIF NEW.status = 'rejected' THEN
      INSERT INTO public.notifications (user_id, type, title, message, related_job_id, related_bid_id)
      VALUES (
        NEW.worker_id,
        'bid_rejected',
        'Bid Rejected',
        'Your bid for "' || job_title || '" was not accepted.',
        NEW.job_id,
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for bid status change notification
CREATE TRIGGER on_bid_status_changed
  AFTER UPDATE ON public.bids
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_bid_status_changed();

-- Function to create notification when message is sent
CREATE OR REPLACE FUNCTION public.notify_message_sent()
RETURNS TRIGGER AS $$
DECLARE
  job_title TEXT;
BEGIN
  SELECT title INTO job_title
  FROM public.jobs
  WHERE id = NEW.job_id;
  
  INSERT INTO public.notifications (user_id, type, title, message, related_job_id)
  VALUES (
    NEW.receiver_id,
    'message_received',
    'New Message',
    'You have a new message regarding: ' || job_title,
    NEW.job_id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for message notification
CREATE TRIGGER on_message_sent
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_message_sent();

