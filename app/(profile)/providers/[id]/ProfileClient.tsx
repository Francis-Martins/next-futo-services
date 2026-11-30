'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Providers, Reviews } from '@/lib/api';
import { useUser } from '@/lib/session';
import { useToast } from '@/components/useToast';
import type { Provider } from '@/lib/types';

export default function ProfileClient({ id }: { id: string }) {
  const router = useRouter();
  const { user } = useUser();
  const { showToast, toastEl } = useToast();

  const [p, setP] = useState<Provider | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const result = await Providers.getById(id);
    if (!result.provider) {
      router.replace('/search');
      return;
    }
    setP(result.provider);
    document.title = `${result.provider.business_name} — FUTO Services`;
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  if (!p) {
    return (
      <p style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--mid-brown)' }}>Loading profile…</p>
    );
  }

  const services = p.services ?? [];
  const gallery = p.gallery ?? [];
  const reviews = p.reviews ?? [];
  const avg = Number(p.avg_rating) || 0;

  function contactWhatsApp() {
    Providers.trackWhatsApp(p!.id);
    const msg = encodeURIComponent("Hi, I found you on FUTO Services and I'd like to enquire about your services.");
    window.open(`https://wa.me/${(p!.whatsapp ?? '').replace(/\D/g, '')}?text=${msg}`, '_blank');
  }

  async function submitReview() {
    if (!rating) return showToast('Please select a star rating', 'error');
    if (!reviewText.trim()) return showToast('Please write a review', 'error');
    if (!user) {
      showToast('Please log in to submit a review', 'error');
      setTimeout(() => router.push('/auth'), 1500);
      return;
    }

    setSubmitting(true);
    const result = await Reviews.submit(id, { rating, review_text: reviewText.trim() });
    setSubmitting(false);

    if (result.review) {
      showToast('Review submitted successfully!');
      setModalOpen(false);
      setRating(0);
      setReviewText('');
      load(); // reload to show the new review
    } else {
      showToast(result.message || result.error || 'Failed to submit review', 'error');
    }
  }

  return (
    <>
      <div className="profile-hero">
        <div className="profile-top">
          <div className="profile-avatar-lg">
            {p.profile_photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.profile_photo}
                alt={p.business_name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
              />
            ) : (
              p.business_name.charAt(0)
            )}
          </div>
          <div className="profile-meta">
            <h1>{p.business_name}</h1>
            <p className="tagline">{p.description || ''}</p>
            <div className="profile-badges">
              <span className="badge badge-light">📍 {p.area || 'FUTO'}</span>
              <span className="badge badge-clay">⭐ {avg} Rating</span>
              <span className="badge badge-sage">{p.review_count || 0} Reviews</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-body" style={{ paddingBottom: '3rem' }}>
        <div className="profile-grid">
          <div className="profile-main">
            <div className="profile-card">
              <h3>About</h3>
              <p style={{ color: 'var(--earth-light)', fontSize: '0.9rem', lineHeight: 1.7 }}>{p.description || ''}</p>
            </div>

            <div className="profile-card">
              <h3>Services Offered</h3>
              <div className="services-list">
                {services.length > 0 ? (
                  services.map((s) => (
                    <div key={s.id} className="service-item">
                      <div className="service-icon">🛠️</div>
                      <div className="service-item-info">
                        <h4>{s.name}</h4>
                        <p>{s.description || 'Contact provider for pricing'}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--mid-brown)', fontSize: '0.9rem' }}>No services listed yet.</p>
                )}
              </div>
            </div>

            <div className="profile-card">
              <h3>Service Gallery</h3>
              <div className="gallery-grid">
                {gallery.length > 0 ? (
                  gallery.map((g) => (
                    <div key={g.id} className="gallery-item">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={g.image_url} alt="Gallery image" />
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--mid-brown)', fontSize: '0.85rem' }}>No photos uploaded yet.</p>
                )}
              </div>
            </div>

            <div className="profile-card">
              <div
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)',
                }}
              >
                <h3 style={{ margin: 0, border: 'none', padding: 0 }}>Client Reviews</h3>
                <button
                  className="btn btn-primary"
                  style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}
                  onClick={() => setModalOpen(true)}
                >
                  + Write Review
                </button>
              </div>
              <div className="rating-summary">
                <div className="rating-big">{avg}</div>
                <div>
                  <div className="rating-stars-big">
                    {'★'.repeat(Math.round(avg))}{'☆'.repeat(5 - Math.round(avg))}
                  </div>
                  <div className="rating-total">{p.review_count || 0} reviews</div>
                </div>
              </div>
              <div className="reviews-list">
                {reviews.length > 0 ? (
                  reviews.map((r) => (
                    <div key={r.id} className="review-item">
                      <div className="review-header">
                        <div className="review-avatar">{r.client_name.charAt(0)}</div>
                        <div>
                          <div className="review-name">{r.client_name}</div>
                          <span style={{ color: '#E8A838', fontSize: '0.8rem' }}>{'★'.repeat(r.rating)}</span>
                        </div>
                      </div>
                      <p className="review-text">{r.review_text}</p>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--mid-brown)', fontSize: '0.875rem' }}>No reviews yet. Be the first!</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="contact-card">
              <h3>Contact {p.first_name}</h3>
              <div className="contact-buttons">
                {p.whatsapp && (
                  <button className="contact-btn contact-btn-whatsapp" onClick={contactWhatsApp}>
                    💬 Chat on WhatsApp
                  </button>
                )}
                {p.phone && (
                  <a className="contact-btn contact-btn-phone" href={`tel:${p.phone}`}>📞 {p.phone}</a>
                )}
                {p.email && (
                  <a
                    className="contact-btn contact-btn-email"
                    href={`mailto:${p.email}?subject=${encodeURIComponent('Service Enquiry from FUTO Services')}`}
                  >
                    ✉️ Send Email
                  </a>
                )}
              </div>
              <hr className="contact-divider" />
              <div className="contact-info-item">
                <span>📍</span>
                <div><strong>Service Area</strong>{p.area}</div>
              </div>
              <div className="contact-info-item">
                <span>📧</span>
                <div><strong>Email</strong>{p.email}</div>
              </div>
              <hr className="contact-divider" />
              <p style={{ fontSize: '0.75rem', color: 'var(--mid-brown)', textAlign: 'center', lineHeight: 1.6 }}>
                💡 Mention you found them on <strong>FUTO Services</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Review modal */}
      <div
        className={`modal-overlay${modalOpen ? ' open' : ''}`}
        onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
      >
        <div className="modal">
          <div className="modal-header">
            <h3>Leave a Review</h3>
            <button className="modal-close" onClick={() => setModalOpen(false)}>✕</button>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--mid-brown)', marginBottom: '1.25rem' }}>
            Share your experience to help others in the community.
          </p>
          <div className="form-group">
            <label>Your Rating</label>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  onClick={() => setRating(n)}
                  style={{ fontSize: '1.8rem', cursor: 'pointer', color: n <= rating ? '#E8A838' : 'var(--border)' }}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label>Your Review</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="How was the service? What did you like?"
            />
          </div>
          <button
            className="btn btn-primary w-full"
            onClick={submitReview}
            disabled={submitting}
            style={{ justifyContent: 'center' }}
          >
            {submitting ? 'Submitting…' : 'Submit Review'}
          </button>
          {!user && (
            <p style={{ fontSize: '0.75rem', color: 'var(--mid-brown)', textAlign: 'center', marginTop: '0.75rem' }}>
              You must be logged in to submit a review.{' '}
              <a href="/auth" style={{ color: 'var(--clay)' }}>Log in here</a>
            </p>
          )}
        </div>
      </div>
      {toastEl}
    </>
  );
}
