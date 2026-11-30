'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Auth } from '@/lib/api';
import { saveAuth, useUser } from '@/lib/session';
import { PROVIDER_CATEGORIES } from '@/lib/constants';
import { useToast } from '@/components/useToast';
import type { User } from '@/lib/types';

type Mode = 'login' | 'register';
type Role = 'client' | 'provider';

const dashboardFor = (role: Role) => (role === 'provider' ? '/dashboard/provider' : '/dashboard/client');

export default function AuthClient({ initialMode, initialRole }: { initialMode: Mode; initialRole: Role }) {
  const router = useRouter();
  const { user, ready } = useUser();
  const { showToast, toastEl } = useToast();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [role, setRole] = useState<Role>(initialRole);
  const [busy, setBusy] = useState(false);

  // login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // client signup
  const [client, setClient] = useState({ first: '', last: '', email: '', password: '' });

  // provider signup
  const [prov, setProv] = useState({
    businessName: '', fullName: '', category: '', whatsapp: '', phone: '',
    email: '', area: '', description: '', password: '',
  });

  // Already logged in? Go straight to the dashboard.
  useEffect(() => {
    if (ready && user && !busy) router.replace(dashboardFor(user.role));
  }, [ready, user, busy, router]);

  const finish = (token: string, u: User, message: string) => {
    saveAuth(token, u);
    showToast(message);
    setTimeout(() => router.push(dashboardFor(u.role)), 1000);
  };

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const email = loginEmail.trim();
    const password = loginPassword.trim();
    if (!email || !password) return showToast('Please fill in all fields', 'error');

    setBusy(true);
    const result = await Auth.login({ email, password });
    if (result.token && result.user) {
      finish(result.token, result.user, 'Login successful!');
    } else {
      showToast(result.error || result.message || 'Login failed. Check your credentials.', 'error');
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    let payload: Record<string, unknown>;

    if (role === 'client') {
      const { first, last, email, password } = client;
      if (!first.trim() || !last.trim() || !email.trim() || !password.trim()) {
        return showToast('Please fill in all fields', 'error');
      }
      payload = {
        role, first_name: first.trim(), last_name: last.trim(),
        email: email.trim(), password: password.trim(),
      };
    } else {
      const p = prov;
      if (!p.businessName.trim() || !p.fullName.trim() || !p.email.trim() || !p.password.trim() || !p.category) {
        return showToast('Please fill in all required fields', 'error');
      }
      const parts = p.fullName.trim().split(' ');
      payload = {
        role,
        first_name: parts[0],
        last_name: parts.slice(1).join(' '),
        email: p.email.trim(),
        password: p.password.trim(),
        business_name: p.businessName.trim(),
        category: p.category,
        whatsapp: p.whatsapp.trim(),
        phone: p.phone.trim(),
        area: p.area.trim(),
        description: p.description.trim(),
      };
    }

    setBusy(true);
    const result = await Auth.register(payload);
    if (result.token && result.user) {
      finish(result.token, result.user, 'Account created! Welcome 🎉');
    } else {
      showToast(result.error || result.message || 'Registration failed. Try again.', 'error');
      setBusy(false);
    }
  }

  const setP = (k: keyof typeof prov) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setProv((s) => ({ ...s, [k]: e.target.value }));
  const setC = (k: keyof typeof client) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setClient((s) => ({ ...s, [k]: e.target.value }));

  return (
    <>
      <div className="auth-page">
        {/* LEFT PANEL */}
        <div className="auth-left">
          <div className="logo">
            <div className="logo-futo">FUTO<span className="logo-dot">.</span></div>
            <div className="logo-svc">Services</div>
          </div>

          <div className="left-body">
            <div className="left-tag"><div className="left-tag-dot" /> FUTO &amp; Owerri</div>
            <div className="left-h">Skills meet<br />opportunity,<br /><em>on campus.</em></div>
            <div className="left-sub">
              Connect with verified students and local professionals — fast, trusted, affordable.
            </div>

            <div className="features">
              <div className="feature">
                <div className="feature-icon"><div className="fi-dot" /></div>
                <div className="feature-text">Search hundreds of local service providers instantly</div>
              </div>
              <div className="feature">
                <div className="feature-icon"><div className="fi-dot fi-dot-gold" /></div>
                <div className="feature-text">Authentic reviews from real FUTO users</div>
              </div>
              <div className="feature">
                <div className="feature-icon"><div className="fi-dot" /></div>
                <div className="feature-text">Contact providers via WhatsApp or direct call</div>
              </div>
              <div className="feature">
                <div className="feature-icon"><div className="fi-dot fi-dot-gold" /></div>
                <div className="feature-text">Built for and by the FUTO community</div>
              </div>
            </div>
          </div>

          <div className="left-footer">© 2025 FUTO Services</div>
        </div>

        {/* RIGHT PANEL */}
        <div className="auth-right">
          <div className="mode-tabs">
            <button type="button" className={`mode-tab${mode === 'login' ? ' active' : ''}`} onClick={() => setMode('login')}>
              Log In
            </button>
            <button type="button" className={`mode-tab${mode === 'register' ? ' active' : ''}`} onClick={() => setMode('register')}>
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="form-head">
                <div className="form-title">Welcome back</div>
                <div className="form-sub">Log in to your FUTO Services account</div>
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="yourname@gmail.com" />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter your password" />
              </div>
              <div className="forgot"><a href="#">Forgot password?</a></div>

              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? 'Logging in...' : 'Log In →'}
              </button>

              <div className="divider">
                <div className="divider-line" />
                <div className="divider-text">or</div>
                <div className="divider-line" />
              </div>

              <div className="switch-row">
                Don&apos;t have an account? <a onClick={() => setMode('register')}>Create one free</a>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-head">
                <div className="form-title">Create your account</div>
                <div className="form-sub">Join FUTO Services — it&apos;s free!</div>
              </div>

              <div className="role-tabs">
                <button type="button" className={`role-tab${role === 'client' ? ' active' : ''}`} onClick={() => setRole('client')}>
                  👤 I&apos;m a Client
                </button>
                <button type="button" className={`role-tab${role === 'provider' ? ' active' : ''}`} onClick={() => setRole('provider')}>
                  🛠️ I&apos;m a Provider
                </button>
              </div>

              {role === 'client' ? (
                <div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input type="text" value={client.first} onChange={setC('first')} placeholder="Chidi" />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input type="text" value={client.last} onChange={setC('last')} placeholder="Okonkwo" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input type="email" value={client.email} onChange={setC('email')} placeholder="yourname@gmail.com" />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" value={client.password} onChange={setC('password')} placeholder="Create a secure password" />
                  </div>
                  <div className="provider-note">
                    As a client you can browse services, contact providers, and leave verified reviews.
                  </div>
                </div>
              ) : (
                <div>
                  <div className="form-group">
                    <label>Business / Provider Name</label>
                    <input type="text" value={prov.businessName} onChange={setP('businessName')} placeholder="e.g. Bright Sparks Electrical" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Your Full Name</label>
                      <input type="text" value={prov.fullName} onChange={setP('fullName')} placeholder="Emeka Obi" />
                    </div>
                    <div className="form-group">
                      <label>Service Category</label>
                      <select value={prov.category} onChange={setP('category')}>
                        <option value="">Select category...</option>
                        {PROVIDER_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>WhatsApp Number</label>
                      <input type="tel" value={prov.whatsapp} onChange={setP('whatsapp')} placeholder="+234 801 234 5678" />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input type="tel" value={prov.phone} onChange={setP('phone')} placeholder="+234 801 234 5678" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input type="email" value={prov.email} onChange={setP('email')} placeholder="business@gmail.com" />
                  </div>
                  <div className="form-group">
                    <label>Service Area</label>
                    <input type="text" value={prov.area} onChange={setP('area')} placeholder="e.g. FUTO Campus, Ihiagwa, Owerri" />
                  </div>
                  <div className="form-group">
                    <label>Short Business Description</label>
                    <textarea
                      value={prov.description}
                      onChange={setP('description')}
                      placeholder="Tell potential clients what you do and why they should choose you..."
                    />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" value={prov.password} onChange={setP('password')} placeholder="Create a secure password" />
                  </div>
                  <div className="provider-note">
                    As a provider you can create your full profile, list all your services, upload photos, and receive client enquiries.
                  </div>
                </div>
              )}

              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? 'Creating account...' : 'Create Account →'}
              </button>

              <div className="switch-row">
                Already have an account? <a onClick={() => setMode('login')}>Log in</a>
              </div>
              <div className="terms-row">
                By creating an account you agree to our <a href="#">Terms of Use</a> and <a href="#">Privacy Policy</a>.
              </div>
            </form>
          )}
        </div>
      </div>
      {toastEl}
    </>
  );
}
