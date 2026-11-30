export type Service = { id: number; provider_id: number; name: string; description: string | null; created_at: string };
export type GalleryImage = { id: number; provider_id: number; image_url: string; created_at: string };
export type Review = { id: number; rating: number; review_text: string; created_at: string; client_name: string };
// Row returned by GET /api/reviews/:provider_id
export type ReviewRow = {
  id: number;
  provider_id: number;
  client_id: number;
  rating: number;
  review_text: string;
  created_at: string;
  first_name: string;
  last_name: string;
};

export type Provider = {
  id: number;
  user_id: number;
  business_name: string;
  category: string;
  description: string | null;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  area: string | null;
  profile_photo: string | null;
  avg_rating: string; // Postgres NUMERIC arrives as a string
  review_count: number;
  profile_views: number;
  whatsapp_contacts: number;
  created_at: string;
  first_name: string;
  last_name: string;
  services?: Service[];
  gallery?: GalleryImage[];
  reviews?: Review[];
};

export type User = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: 'client' | 'provider';
  provider_id?: number;
  business_name?: string;
  category?: string;
  whatsapp?: string;
  phone?: string;
  area?: string;
  description?: string;
  avg_rating?: string;
  review_count?: number;
};
