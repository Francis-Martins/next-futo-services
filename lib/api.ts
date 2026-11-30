// Client only. Replaces js/api.js (same method names)
import { getToken } from './session';
import type { GalleryImage, Provider, ReviewRow, Service, User } from './types';

const API_URL = '/api'; // same origin now: no localhost/Render switch, no CORS

export type ApiResult<T> = Partial<T> & { error?: string; message?: string; status?: number };
export type ProviderInput = Partial<
  Pick<Provider, 'business_name' | 'category' | 'description' | 'whatsapp' | 'phone' | 'email' | 'area'>
>;

async function authFetch<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  const token = getToken();
  const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(!isForm && { 'Content-Type': 'application/json' }), // browser sets the multipart boundary itself
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(options.headers as Record<string, string>),
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();
    if (!response.ok) {
      return { error: data.message || data.error || 'Server error', status: response.status, ...data };
    }
    return data;
  } catch (err) {
    console.error(`[authFetch] ${endpoint}:`, err);
    return { error: 'Network error — could not reach server. Please try again.' } as ApiResult<T>;
  }
}

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export const Auth = {
  register: (data: Record<string, unknown>) =>
    authFetch<{ token: string; user: User }>('/auth/register', json('POST', data)),
  login: (data: { email: string; password: string }) =>
    authFetch<{ token: string; user: User }>('/auth/login', json('POST', data)),
};

export const Providers = {
  getAll: () => authFetch<{ providers: Provider[] }>('/providers'),
  getById: (id: number | string) => authFetch<{ provider: Provider }>(`/providers/${id}`),
  getMyProfile: () => authFetch<Provider>('/providers/me/profile'),
  create: (data: ProviderInput) => authFetch<{ provider: Provider }>('/providers', json('POST', data)),
  update: (data: ProviderInput) => authFetch<{ provider: Provider }>('/providers', json('PUT', data)),
  trackWhatsApp: (id: number | string) =>
    authFetch<{ success: boolean }>(`/providers/${id}/track-whatsapp`, { method: 'POST' }),
};

export const Search = {
  query: (q = '', category = 'All') => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category !== 'All') params.set('category', category);
    return authFetch<{ count: number; providers: Provider[] }>(`/search?${params}`);
  },
};

export const Services = {
  getByProvider: (providerId: number | string) =>
    authFetch<{ count: number; services: Service[] }>(`/services/${providerId}`),
  add: (data: { name: string; description?: string }) =>
    authFetch<{ service: Service }>('/services', json('POST', data)),
  update: (id: number, data: { name: string; description?: string }) =>
    authFetch<{ service: Service }>(`/services/${id}`, json('PUT', data)),
  delete: (id: number) => authFetch<{ message: string }>(`/services/${id}`, { method: 'DELETE' }),
};

export const Reviews = {
  getByProvider: (providerId: number | string) =>
    authFetch<{ count: number; reviews: ReviewRow[] }>(`/reviews/${providerId}`),
  submit: (providerId: number | string, data: { rating: number; review_text: string }) =>
    authFetch<{ review: { id: number } }>(`/reviews/${providerId}`, json('POST', data)),
  delete: (reviewId: number) =>
    authFetch<{ message: string }>(`/reviews/${reviewId}/delete`, { method: 'DELETE' }),
};

export const Gallery = {
  getByProvider: (providerId: number | string) =>
    authFetch<{ count: number; gallery: GalleryImage[] }>(`/gallery/${providerId}`),
  upload: (formData: FormData) =>
    authFetch<{ image: GalleryImage }>('/gallery/upload', { method: 'POST', body: formData }),
  uploadProfilePhoto: (formData: FormData) =>
    authFetch<{ provider: Provider }>('/gallery/profile-photo', { method: 'POST', body: formData }),
  delete: (imageId: number) =>
    authFetch<{ message: string }>(`/gallery/delete/${imageId}`, { method: 'DELETE' }),
};
