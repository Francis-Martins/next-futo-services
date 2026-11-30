import Link from 'next/link';
import './home.css';

export const metadata = { title: 'FUTO Services — Find Trusted Service Providers' };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <Link href="/" className="logo">
            <span className="logo-futo">FUTO<span className="logo-dot">.</span></span>
            <span className="logo-svc">Services</span>
          </Link>
          <div className="nav-links">
            <Link href="/search">Browse Services</Link>
            <a href="#">How It Works</a>
            <a href="#">About</a>
          </div>
          <div className="nav-actions">
            <Link href="/auth?mode=register"><button className="btn-nav">Get Started</button></Link>
          </div>
        </nav>

        {children}

        <footer>
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo">
                <span className="logo-futo">FUTO<span className="logo-dot">.</span></span>
                <span className="logo-svc" style={{ color: '#475569' }}>Services</span>
              </div>
              <p>Connecting skilled service providers with clients across FUTO campus and Owerri. Fast, trusted and community-driven.</p>
            </div>
            <div className="footer-col">
              <h4>Services</h4>
              <Link href="/search?cat=Home Services">Home Services</Link>
              <Link href="/search?cat=Cleaning">Cleaning</Link>
              <Link href="/search?cat=Digital Services">Digital Services</Link>
              <Link href="/search?cat=Tutoring">Tutoring</Link>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <Link href="/auth">Log In</Link>
              <Link href="/auth?mode=register">Sign Up</Link>
              <Link href="/auth?mode=register&role=provider">Become a Provider</Link>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Use</a>
              <a href="#">Contact Us</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 FUTO Services. Built for the FUTO community.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
