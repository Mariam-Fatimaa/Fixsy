export interface JobProfile {
  full_name: string | null;
  avatar_url?: string | null;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  proposed_price: number | null;
  location_address: string | null;
  created_at: string;
  images: string[] | null;
  client_id: string;
  profiles?: JobProfile | null;
}
