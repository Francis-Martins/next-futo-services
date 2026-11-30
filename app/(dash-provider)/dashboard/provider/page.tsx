'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gallery, Providers, Reviews, Services } from '@/lib/api';
import { clearAuth, updateStoredUser, useUser } from '@/lib/session';
import { useToast } from '@/components/useToast';
import { PROVIDER_CATEGORIES } from '@/lib/constants';
import { getInitials, timeAgo } from '@/lib/utils';
import type { GalleryImage, Provider, ReviewRow, Service } from '@/lib/types';

type Tab = 'overview' | 'profile' | 'services' | 'gallery' | 'reviews' | 'settings';

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);
const Dots = ({ rating }: { rating: number }) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} className={`rstar${i < rating ? ' f' : ''}`} />
    ))}
  </>
);

export default function ProviderDashboard() {
  const router = useRouter();
  const { user, ready } = useUser();
  const { showToast, toastEl } = useToast();

  const [tab, setTab] = useState<Tab>('overview');
  const [profile, setProfile] = useState<Provider | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [form, setForm] = useState({
    business_name: '', category: PROVIDER_CATEGORIES[0], description: '',
    whatsapp: '', phone: '', email: '', area: '',
  });
  const [showAdd, setShowAdd] = useState(false);
  const [newService, setNewService] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const photoInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  // Auth guard
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/auth');
    else if (user.role !== 'provider') router.replace('/dashboard/client');
  }, [ready, user, router]);

  const loadAll = useCallback(async () => {
    const res = await Providers.getMyProfile();
    if (res.error || !res.id) {
      setLoaded(true);
      return;
    }
    const p = res as Provider;
    setProfile(p);
    setServices(p.services ?? []);
    setGallery(p.gallery ?? []);
    setForm({
      business_name: p.business_name || '',
      category: p.category || PROVIDER_CATEGORIES[0],
      description: p.description || '',
      whatsapp: p.whatsapp || '',
      phone: p.phone || '',
      email: p.email || '',
      area: p.area || '',
    });
    const r = await Reviews.getByProvider(p.id);
    setReviews(r.reviews ?? []);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (ready && user?.role === 'provider') loadAll();
  }, [ready, user, loadAll]);

  if (!ready || !user || user.role !== 'provider') return null;

  const businessName = profile?.business_name || user.business_name || 'My Business';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const logout = () => { clearAuth(); router.push('/'); };

  // Stats come from the live reviews list when we have one, otherwise from the profile row
  const reviewCount = reviews.length || profile?.review_count || 0;
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : Number(profile?.avg_rating) || 0;

  // Profile completeness is now calculated instead of hard-coded at 75%
  const checklist = [
    { label: 'Business name & description', done: !!(profile?.business_name && profile?.description) },
    { label: 'WhatsApp & phone number', done: !!(profile?.whatsapp && profile?.phone) },
    { label: 'Services listed', done: services.length > 0 },
    { label: 'Profile photo uploaded', done: !!profile?.profile_photo },
    { label: 'Gallery photos added', done: gallery.length > 0 },
  ];
  const pct = Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100);

  async function saveProfile() {
    setSaving(true);
    const res = await Providers.update(form);
    setSaving(false);
    if (res.provider) {
      showToast('Profile saved successfully!');
      setProfile((p) => (p ? { ...p, ...res.provider! } : p));
      updateStoredUser({
        business_name: form.business_name, category: form.category, description: form.description,
        whatsapp: form.whatsapp, phone: form.phone, area: form.area,
      });
    } else {
      showToast(res.error || 'Could not save profile. Try again.', 'error');
    }
  }

  async function addService() {
    const name = newService.name.trim();
    if (!name) return showToast('Please enter a service name', 'error');
    const res = await Services.add({ name, description: newService.description.trim() });
    if (res.service) {
      showToast('Service added!');
      setServices((s) => [...s, res.service!]);
      setNewService({ name: '', description: '' });
      setShowAdd(false);
    } else {
      showToast(res.error || 'Could not add service.', 'error');
    }
  }

  async function deleteService(id: number) {
    const res = await Services.delete(id);
    if (res.error) return showToast(res.error, 'error');
    setServices((s) => s.filter((x) => x.id !== id));
    showToast('Service removed');
  }

  async function uploadGalleryPhoto(file?: File) {
    if (!file) return;
    showToast('Uploading…');
    const fd = new FormData();
    fd.append('image', file);
    const res = await Gallery.upload(fd);
    if (res.image) {
      setGallery((g) => [res.image!, ...g]);
      showToast('Photo uploaded!');
    } else {
      showToast(res.error || 'Upload failed.', 'error');
    }
    if (galleryInput.current) galleryInput.current.value = '';
  }

  async function deleteGalleryPhoto(id: number) {
    const res = await Gallery.delete(id);
    if (res.error) return showToast('Could not delete photo.', 'error');
    setGallery((g) => g.filter((x) => x.id !== id));
    showToast('Photo deleted');
  }

  async function uploadProfilePhoto(file?: File) {
    if (!file) return;
    showToast('Uploading…');
    const fd = new FormData();
    fd.append('image', file);
    const res = await Gallery.uploadProfilePhoto(fd);
    if (res.provider) {
      setProfile((p) => (p ? { ...p, profile_photo: res.provider!.profile_photo } : p));
      showToast('Profile photo updated!');
    } else {
      showToast(res.error || 'Upload failed.', 'error');
    }
    if (photoInput.current) photoInput.current.value = '';
  }

  const link = (t: Tab, label: string, dot: string) => (
    <div className={`sidebar-link${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
      <div className={`ndot${dot}`} /> {label}
    </div>
  );
  const muted = (text: string, extra: React.CSSProperties = {}) => (
    <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', padding: '12px 0', ...extra }}>{text}</p>
  );
  const reviewItem = (r: ReviewRow, withDate: boolean) => {
    const name = `${r.first_name} ${r.last_name}`.trim() || 'Anonymous';
    return (
      <div key={r.id} className="review-item">
        <div className="review-header">
          <div className="review-avatar">{getInitials(name)}</div>
          <div>
            <div className="review-name">{name}</div>
            {withDate ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div className="review-stars"><Dots rating={r.rating} /></div>
                <span className="review-date">{timeAgo(r.created_at)}</span>
              </div>
            ) : (
              <div className="review-stars"><Dots rating={r.rating} /></div>
            )}
          </div>
        </div>
        <p className="review-text">{r.review_text}</p>
      </div>
    );
  };

  const f = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((s) => ({ ...s, [k]: e.target.value }));

  const avatarStyle = profile?.profile_photo
    ? { backgroundImage: `url(${profile.profile_photo})`, backgroundSize: 'cover' }
    : undefined;
  const profileHref = profile ? `/providers/${profile.id}` : user.provider_id ? `/providers/${user.provider_id}` : '/search';

  return (
    <>
      <nav className="topnav">
        <Link href="/" className="logo">
          <span className="logo-futo">FUTO<span className="logo-dot">.</span></span>
          <span className="logo-svc">Services</span>
        </Link>
        <Link href="/search" className="nav-browse">Browse</Link>
        <div className="nav-r">
          <Link href={profileHref}><button className="btn-ghost">View My Profile</button></Link>
          <button className="btn-dark" onClick={logout}>Log Out</button>
        </div>
      </nav>

      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="profile-block">
            <div className="sidebar-avatar">{getInitials(businessName)}</div>
            <div>
              <div className="sidebar-name">{businessName}</div>
              {/* <div className="sidebar-role">Provider account</div> */}
            </div>
          </div>

          <div className="nsec">Dashboard</div>
          {link('overview', 'Overview', ' ndot-b')}
          {link('profile', 'My Profile', ' ndot-g')}
          {link('services', 'My Services', ' ndot-b')}
          {link('gallery', 'Gallery', ' ndot-b')}
          {link('reviews', 'Reviews', ' ndot-g')}

          <div style={{ marginTop: 12 }}><div className="nsec">Account</div></div>
          {link('settings', 'Settings', '')}

          <div className="sidebar-spacer" />
          <div className="sidebar-logout" onClick={logout}><div className="ndot" /> Log out</div>
        </aside>

        <main className="dashboard-main">
          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div>
              <div className="dashboard-header">
                <h1>{greeting}, {user.first_name || 'there'}</h1>
                <p>Here&apos;s how your profile is performing</p>
              </div>

              <div className="stats-row">
                <div className="stat-card"><div className="stat-accent" /><div className="stat-value">{profile?.profile_views ?? '—'}</div><div className="stat-label">Profile Views</div></div>
                <div className="stat-card"><div className="stat-accent" /><div className="stat-value">{profile?.whatsapp_contacts ?? '—'}</div><div className="stat-label">WhatsApp Contacts</div></div>
                <div className="stat-card"><div className="stat-accent gold" /><div className={`stat-value${avg ? '' : ' empty'}`}>{avg ? avg.toFixed(1) : '—'}</div><div className="stat-label">Average Rating</div></div>
                <div className="stat-card"><div className="stat-accent gold" /><div className="stat-value">{loaded ? reviewCount : '—'}</div><div className="stat-label">Total Reviews</div></div>
              </div>

              <div className="dash-grid">
                <div className="left-col">
                  <div className="card">
                    <div className="card-title">
                      <span>Profile Completeness</span>
                      <span className="card-title-pct">{pct}%</span>
                    </div>
                    <div className="prog-wrap"><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
                    <div className="checklist">
                      {checklist.map((c) => (
                        <div key={c.label} className={`check-item ${c.done ? 'check-done' : 'check-todo'}`}>
                          <div className={`check-box ${c.done ? 'cb-done' : 'cb-todo'}`}>
                            {c.done && <div className="cb-tick" />}
                          </div>
                          {c.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card-title">
                      <span>Recent Reviews</span>
                      <span className="card-title-link" onClick={() => setTab('reviews')}>View all</span>
                    </div>
                    {reviews.length === 0 ? (
                      <div className="recent-empty">No reviews yet — complete your profile to attract more clients</div>
                    ) : (
                      reviews.slice(0, 2).map((r) => reviewItem(r, false))
                    )}
                  </div>
                </div>

                <div className="right-col">
                  <div className="card">
                    <div className="card-title"><span>Quick Actions</span></div>
                    <button className="qa-btn qa-primary" onClick={() => { setTab('services'); setShowAdd(true); }}>
                      <div className="qa-dot qa-dot-w" />+ Add New Service
                    </button>
                    <button className="qa-btn qa-secondary" onClick={() => setTab('gallery')}>
                      <div className="qa-dot qa-dot-b" />Upload Photos
                    </button>
                    <Link href={profileHref}>
                      <button className="qa-btn qa-ghost" style={{ width: '100%' }}>
                        <div className="qa-dot qa-dot-b" />Preview Profile
                      </button>
                    </Link>
                  </div>

                  <div className="card">
                    <div className="card-title"><span>Growth Tips</span></div>
                    <div className="tip-item"><div className="tip-dot" />Providers with gallery photos get <strong style={{ color: 'var(--text)' }}>3x more views</strong></div>
                    <div className="tip-item"><div className="tip-dot" />Responding quickly leads to better ratings</div>
                    <div className="tip-item"><div className="tip-dot" />Complete your profile for higher search ranking</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE */}
          {tab === 'profile' && (
            <div>
              <div className="dashboard-header">
                <h1>Edit My Profile</h1>
                <p>Update your business information</p>
              </div>
              <div style={{ maxWidth: 700 }}>
                <div className="card">
                  <div className="photo-block">
                    <div className="photo-avatar" style={avatarStyle}>
                      {!profile?.profile_photo && getInitials(businessName)}
                    </div>
                    <div>
                      <button className="btn-outline" onClick={() => photoInput.current?.click()}>Upload Photo</button>
                      <input
                        ref={photoInput}
                        type="file"
                        accept="image/png,image/jpeg"
                        style={{ display: 'none' }}
                        onChange={(e) => uploadProfilePhoto(e.target.files?.[0])}
                      />
                      <p className="form-hint" style={{ marginTop: 6 }}>Square JPG or PNG, at least 200×200px, under 4MB</p>
                    </div>
                  </div>

                  <div className="form-group"><label>Business Name</label><input type="text" value={form.business_name} onChange={f('business_name')} placeholder="Your business name" /></div>
                  <div className="form-group">
                    <label>Your Full Name</label>
                    <input type="text" value={`${user.first_name} ${user.last_name}`.trim()} disabled />
                    <p className="form-hint">Name changes aren&apos;t supported yet.</p>
                  </div>
                  <div className="form-group">
                    <label>Service Category</label>
                    <select value={form.category} onChange={f('category')}>
                      {PROVIDER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Business Description</label><textarea rows={3} value={form.description} onChange={f('description')} placeholder="Describe your services…" /></div>
                  <div className="form-row">
                    <div className="form-group"><label>WhatsApp Number</label><input type="tel" value={form.whatsapp} onChange={f('whatsapp')} placeholder="+234 800 000 0000" /></div>
                    <div className="form-group"><label>Phone Number</label><input type="tel" value={form.phone} onChange={f('phone')} placeholder="+234 800 000 0000" /></div>
                  </div>
                  <div className="form-group"><label>Email Address</label><input type="email" value={form.email} onChange={f('email')} placeholder="your@email.com" /></div>
                  <div className="form-group"><label>Service Area</label><input type="text" value={form.area} onChange={f('area')} placeholder="e.g. FUTO Campus & Owerri" /></div>
                  <button className="btn-primary btn-lg" onClick={saveProfile} disabled={saving}>
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SERVICES */}
          {tab === 'services' && (
            <div>
              <div className="dashboard-header">
                <h1>My Services</h1>
                <p>Manage the services you offer to clients</p>
              </div>
              <div style={{ maxWidth: 700 }}>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title">
                    <span>Active Services</span>
                    <button className="btn-outline" style={{ padding: '4px 12px', fontSize: 11 }} onClick={() => setShowAdd((v) => !v)}>
                      + Add Service
                    </button>
                  </div>
                  {!loaded && muted('Loading services…')}
                  {loaded && services.length === 0 && muted('No services yet. Add your first one!')}
                  {services.map((s) => (
                    <div key={s.id} className="service-manage-item">
                      <div className="service-manage-left">
                        <div className="service-dot" />
                        <div>
                          <div className="service-manage-name">{s.name}</div>
                          <div className="service-manage-desc">{s.description || 'No description'}</div>
                        </div>
                      </div>
                      <button className="btn-icon" onClick={() => deleteService(s.id)}>✕</button>
                    </div>
                  ))}
                </div>

                {showAdd && (
                  <div className="card">
                    <div className="card-title"><span>Add New Service</span></div>
                    <div className="form-group">
                      <label>Service Name</label>
                      <input type="text" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} placeholder="e.g. Generator Repair" />
                    </div>
                    <div className="form-group">
                      <label>Short Description</label>
                      <input type="text" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} placeholder="Brief description of this service" />
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn-primary" onClick={addService}>Add Service</button>
                      <button className="btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* GALLERY */}
          {tab === 'gallery' && (
            <div>
              <div className="dashboard-header">
                <h1>Service Gallery</h1>
                <p>Upload photos of your work to attract more clients</p>
              </div>
              <div style={{ maxWidth: 700 }}>
                <div className="card">
                  <div className="card-title">
                    <span>Photos</span>
                    <span style={{ fontSize: 10, color: 'var(--muted)', fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
                      Max 12 photos
                    </span>
                  </div>
                  <div className="gallery-grid">
                    {!loaded && muted('Loading gallery…', { gridColumn: '1/-1' })}
                    {loaded && gallery.length === 0 && muted('No photos yet. Upload some to attract more clients!', { gridColumn: '1/-1' })}
                    {gallery.map((g) => (
                      <div key={g.id} className="gallery-item">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={g.image_url} alt="Gallery" />
                        <button
                          onClick={() => deleteGalleryPhoto(g.id)}
                          style={{
                            position: 'absolute', top: 5, right: 5, background: 'rgba(0,0,0,0.6)', color: 'white',
                            border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', fontSize: 10,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="upload-zone" onClick={() => galleryInput.current?.click()}>
                    <input
                      ref={galleryInput}
                      type="file"
                      accept="image/png,image/jpeg"
                      style={{ display: 'none' }}
                      onChange={(e) => uploadGalleryPhoto(e.target.files?.[0])}
                    />
                    <div className="upload-zone-dot"><div className="upload-zone-dot-inner" /></div>
                    <p><strong>Click to upload photos</strong><br />JPG, PNG up to 4MB each</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS */}
          {tab === 'reviews' && (
            <div>
              <div className="dashboard-header">
                <h1>Client Reviews</h1>
                <p>See what clients are saying about your services</p>
              </div>
              <div style={{ maxWidth: 700 }}>
                <div className="card">
                  <div className="rating-summary">
                    <div className="rating-big">{avg ? avg.toFixed(1) : '—'}</div>
                    <div>
                      <div className="rating-stars-big">{stars(Math.round(avg))}</div>
                      <div className="rating-total">{loaded ? `${reviewCount} reviews total` : 'Loading…'}</div>
                    </div>
                  </div>
                  {loaded && reviews.length === 0 && muted('No reviews yet.')}
                  {reviews.map((r) => reviewItem(r, true))}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <div>
              <div className="dashboard-header">
                <h1>Account Settings</h1>
                <p>Manage your account preferences</p>
              </div>
              <div style={{ maxWidth: 500 }}>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title"><span>Change Password</span></div>
                  <div className="form-group"><label>Current Password</label><input type="password" placeholder="••••••••" /></div>
                  <div className="form-group"><label>New Password</label><input type="password" placeholder="••••••••" /></div>
                  <div className="form-group"><label>Confirm New Password</label><input type="password" placeholder="••••••••" /></div>
                  <button className="btn-primary" onClick={() => showToast('Password update coming soon!')}>Update Password</button>
                </div>
                <div className="card danger-card">
                  <div className="danger-title">Danger Zone</div>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14, lineHeight: 1.5 }}>
                    Deleting your account will remove your profile and all reviews permanently.
                  </p>
                  <button className="btn-danger" onClick={() => showToast('Account deletion requires backend confirmation.')}>
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      {toastEl}
    </>
  );
}
