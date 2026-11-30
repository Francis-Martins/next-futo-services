import Link from 'next/link';
import './search.css';

export const metadata = { title: 'Search — FUTO Services' };

export default function SearchLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="topnav">
          <Link href="/" className="logo">
            <span className="logo-futo">FUTO<span className="logo-dot">.</span></span>
            <span className="logo-svc">Services</span>
          </Link>
          <div className="nav-links">
            <Link href="/search">Browse Services</Link>
            <a href="#">How It Works</a>
          </div>
          <div className="nav-r">
            <Link href="/auth"><button className="btn-ghost">Log In</button></Link>
            <Link href="/auth?mode=register"><button className="btn-nav">Join Free</button></Link>
          </div>
        </nav>

        {children}

        <footer>© 2025 FUTO Services. Built for the FUTO community.</footer>
      </body>
    </html>
  );
}
