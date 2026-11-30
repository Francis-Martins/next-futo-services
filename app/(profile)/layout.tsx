import Link from 'next/link';
import './profile.css';

export const metadata = { title: 'Provider Profile — FUTO Services' };

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="navbar">
          <Link href="/" className="nav-logo">FUTO <span>Services</span></Link>
          <div className="nav-links">
            <Link href="/search">← Back to Search</Link>
          </div>
          <div className="nav-cta">
            <Link href="/auth" className="btn btn-outline">Log In</Link>
            {/* <Link href="/auth?mode=register" className="btn btn-primary">Join Free</Link> */}
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
