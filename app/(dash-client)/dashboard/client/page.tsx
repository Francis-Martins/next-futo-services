'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Providers } from '@/lib/api';
import { clearAuth, updateStoredUser, useUser } from '@/lib/session';
import { useToast } from '@/components/useToast';
import { getInitials } from '@/lib/utils';
import type { Provider } from '@/lib/types';

type Tab = 'overview' | 'reviews' | 'saved' | 'settings';
const THUMB_COLORS = ['#5D8AA8', '#C8A87A', '#466D85', '#7A9E6A', '#A87A7A'];
const QUICK = ['cleaning', 'tutoring', 'food', 'design', 'electrical'];

export default function ClientDashboard() {
  const router = useRouter();
  const { user, ready } = useUser();
  const { showToast, toastEl } = useToast();

  const [tab, setTab] = useState<Tab>('overview');
  const [featured, setFeatured] = useState<Provider[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ first: '', last: '', email: '' });
  const [pw, setPw] = useState({ current: '', next: '' });

  // Auth guard
  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace('/auth');
    else if (user.role === 'provider') router.replace('/dashboard/provider');
  }, [ready, user, router]);

  // Fill the settings form once we know the user
  useEffect(() => {
    if (user) setForm({ first: user.first_name || '', last: user.last_name || '', email: user.email || '' });
  }, [user]);

  useEffect(() => {
    Providers.getAll().then((res) => {
      if (res.error) setLoadError(true);
      setFeatured((res.providers ?? []).slice(0, 3));
    });
  }, []);

  if (!ready || !user || user.role === 'provider') return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'My Account';

  const goSearch = (q: string) => {
    const t = q.trim();
    router.push(t ? `/search?q=${encodeURIComponent(t)}` : '/search');
  };
  const logout = () => { clearAuth(); router.push('/'); };

  function saveSettings() {
    if (!form.first.trim() || !form.email.trim()) return showToast('Please fill in your name and email', 'error');
    // There is no "update user" endpoint on the backend yet, so this only updates the local copy (same as before).
    updateStoredUser({ first_name: form.first.trim(), last_name: form.last.trim(), email: form.email.trim() });
    showToast('Profile updated!');
  }

  const link = (t: Tab, label: string, dot: string) => (
    <div className={`sidebar-link${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
      <div className={`nav-dot${dot}`} /> {label}
    </div>
  );

  const note = (text: string, span = true) => (
    <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', padding: '1rem 0', ...(span && { gridColumn: '1/-1' }) }}>
      {text}
    </p>
  );

  return (
    <>
      <nav className="topnav">
        <Link href="/" className="logo">
          <span className="logo-futo">FUTO<span className="logo-dot">.</span></span>
          <span className="logo-svc">Services</span>
        </Link>
        <Link href="/search" className="nav-browse">Browse Services</Link>
        <button className="btn-logout" onClick={logout}>Log out</button>
      </nav>

      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="profile-block">
            <div className="sidebar-avatar">{getInitials(fullName)}</div>
            <div>
              <div className="sidebar-name">{fullName}</div>
              <div className="sidebar-role">Client account</div>
            </div>
          </div>

          <div className="nav-section-label">My Account</div>
          {link('overview', 'Overview', ' nav-dot-blue')}
          {link('reviews', 'My Reviews', ' nav-dot-gold')}
          {link('saved', 'Saved Providers', '')}
          {link('settings', 'Settings', '')}

          <div style={{ marginTop: 20, marginBottom: 6 }}>
            <div className="nav-section-label">Explore</div>
          </div>
          <div className="sidebar-link" onClick={() => router.push('/search')}>
            <div className="nav-dot nav-dot-blue" /> Search Services
          </div>

          <div className="sidebar-spacer" />
          <div className="sidebar-logout" onClick={logout}><div className="nav-dot" /> Log out</div>
        </aside>

        <main className="dashboard-main">
          {tab === 'overview' && (
            <div>
              <div className="dashboard-header">
                <h1>{greeting}, {user.first_name || 'there'}</h1>
                <p>Find and manage your service providers</p>
              </div>

              {/* These counters have no backend data yet, so they show 0 rather than made-up numbers. */}
              <div className="stats-row">
                <div className="stat-card"><div className="stat-accent" /><div className="stat-value">0</div><div className="stat-label">Searches Made</div></div>
                <div className="stat-card"><div className="stat-accent" /><div className="stat-value">0</div><div className="stat-label">Providers Contacted</div></div>
                <div className="stat-card"><div className="stat-accent gold" /><div className="stat-value">0</div><div className="stat-label">Reviews Left</div></div>
                <div className="stat-card"><div className="stat-accent gold" /><div className="stat-value">0</div><div className="stat-label">Saved Providers</div></div>
              </div>

              <div className="dash-card">
                <div className="dash-card-header"><h3>Quick Search</h3></div>
                <form className="search-row" onSubmit={(e) => { e.preventDefault(); goSearch(search); }}>
                  <div className="search-input-wrap">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="e.g. logo design, plumbing, tutoring..."
                    />
                  </div>
                  <button className="btn-search" type="submit">Search</button>
                </form>
                <div className="pills">
                  {QUICK.map((q) => (
                    <button key={q} className="pill" onClick={() => goSearch(q)}>
                      {q[0].toUpperCase() + q.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="dash-card">
                <div className="dash-card-header">
                  <h3>Featured Providers</h3>
                  <Link href="/search">Browse all →</Link>
                </div>
                <div className="providers-grid">
                  {featured === null && note('Loading providers…')}
                  {featured && loadError && note('Could not load providers.')}
                  {featured && !loadError && featured.length === 0 && note('No providers yet.')}
                  {featured?.map((p, i) => {
                    const rating = Number(p.avg_rating) || 0;
                    const filled = Math.round(rating);
                    return (
                      <Link key={p.id} href={`/providers/${p.id}`} className="provider-card">
                        <div className="provider-thumb" style={{ background: '#EAE8E0' }}>
                          <div className="provider-badge">{p.category || 'Service'}</div>
                          <div className="thumb-initial" style={{ background: THUMB_COLORS[i % THUMB_COLORS.length] }}>
                            {getInitials(p.business_name)}
                          </div>
                        </div>
                        <div className="provider-body">
                          <div className="provider-name">{p.business_name}</div>
                          <div className="provider-stars">
                            {[0, 1, 2, 3, 4].map((s) => (
                              <div key={s} className={`star${s < filled ? ' filled' : ''}`} />
                            ))}
                            <span className="provider-rating">
                              {rating ? rating.toFixed(1) : 'New'} ({p.review_count || 0})
                            </span>
                          </div>
                          <div className="provider-footer">
                            <div className="provider-loc"><span className="loc-dot" />{p.area || 'FUTO'}</div>
                            <span className="btn-view">View</span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'reviews' && (
            <div>
              <div className="dashboard-header">
                <h1>My Reviews</h1>
                <p>Reviews you&apos;ve left for service providers</p>
              </div>
              <div style={{ maxWidth: 700 }}>
                <div className="dash-card">
                  <div className="reviews-list">
                    <div className="empty-state">
                      <div className="empty-state-icon">⭐</div>
                      <h4>No reviews yet</h4>
                      <p>When you review a provider, it will appear here.</p>
                      <Link href="/search" className="btn-primary" style={{ display: 'inline-flex', marginTop: '1rem', textDecoration: 'none' }}>
                        Find Providers
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'saved' && (
            <div>
              <div className="dashboard-header">
                <h1>Saved Providers</h1>
                <p>Your bookmarked service providers</p>
              </div>
              <div className="providers-grid">
                {note('No saved providers yet. Browse and save providers you like!')}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div>
              <div className="dashboard-header">
                <h1>Account Settings</h1>
                <p>Manage your profile</p>
              </div>
              <div style={{ maxWidth: 500 }}>
                <div className="dash-card" style={{ marginBottom: 16 }}>
                  <div className="dash-card-header"><h3>Personal Details</h3></div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input type="text" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} placeholder="First name" />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input type="text" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} placeholder="Last name" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" />
                  </div>
                  <button className="btn-primary" onClick={saveSettings}>Save Changes</button>
                </div>

                <div className="dash-card">
                  <div className="dash-card-header"><h3>Change Password</h3></div>
                  <div className="form-group">
                    <label>Current Password</label>
                    <input type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} placeholder="••••••••" />
                  </div>
                  <div className="form-group">
                    <label>New Password</label>
                    <input type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder="••••••••" />
                  </div>
                  <button className="btn-primary" onClick={() => showToast('Password update coming soon!')}>
                    Update Password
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
