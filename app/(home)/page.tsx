import Link from 'next/link';
import { CATEGORIES } from '@/lib/constants';
import HeroSearch from './HeroSearch';
import FeaturedProviders from './FeaturedProviders';

export default function HomePage() {
  return (
    <>
      <section className="hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-img" src="/backgroundImage.png" alt="FUTO Services" />
        <div className="hero-overlay" />
        <div className="hero-content">
          {/* <div className="hero-tag">
            <div className="hero-tag-dot" />
            FUTO &amp; Owerri
          </div> */}
          <h1 className="hero-h1">Find skilled help,<br /><em>fast.</em></h1>
          <p className="hero-sub">
            Meet rated students &amp; collegues with cleaning, tutoring, design, food, electrical and more services to render.
          </p>
          <HeroSearch />
        </div>
      </section>

      {/* <div className="stats-strip">
        <div className="stat-item">
          <div className="stat-num">200<span>+</span></div>
          <div className="stat-label">Service Providers</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">1,500<span>+</span></div>
          <div className="stat-label">Happy Clients</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">20<span>+</span></div>
          <div className="stat-label">Categories</div>
        </div>
      </div> */}

      <section className="section">
        <div className="container">
          <div className="section-header">
            {/* <div className="section-label">Browse by Category</div> */}
            <h2>What service do you need?</h2>
            {/* <p>From home repairs to digital services — find it all here</p> */}
          </div>
          <div className="categories-grid" style={{ overflowY: 'hidden' }}>
            {CATEGORIES.map((c) => (
              <Link
                key={c.name}
                className="cat-chip"
                href={c.name === 'All' ? '/search' : `/search?cat=${encodeURIComponent(c.name)}`}
              >
                <span className="icon">{c.icon}</span>
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* <section className="section section-alt">
        <div className="container">
          <div
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
              flexWrap: 'wrap', gap: '1rem', marginBottom: 32,
            }}
          >
            <div>
              <div className="section-label">Top Rated</div>
              <h2 style={{ fontSize: 'clamp(22px,3vw,32px)', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>
                Featured Providers
              </h2>
            </div>
            <Link href="/search" style={{ fontSize: 13, color: 'var(--blue-accent)', fontWeight: 600 }}>
              View All →
            </Link>
          </div>
          <FeaturedProviders />
        </div>
      </section> */}

      <section className="section">
        <div className="container">
          <div className="section-header">
            {/* <div className="section-label">Simple Steps</div> */}
            <h2>How FUTO Services Works</h2>
          </div>
          <div className="steps-grid">
            <div className="step">
              <div className="step-icon"><div className="step-dot gold" /></div>
              <h3>Search</h3>
              <p>Type what you need — our smart search finds the right provider instantly.</p>
            </div>
            <div className="step">
              <div className="step-icon"><div className="step-dot gold" /></div>
              <h3>Browse Profiles</h3>
              <p>View portfolios, ratings, and reviews from real clients before deciding.</p>
            </div>
            <div className="step">
              <div className="step-icon"><div className="step-dot gold" /></div>
              <h3>Contact Directly</h3>
              <p>Reach providers via WhatsApp, phone or email — no middleman.</p>
            </div>
            <div className="step">
              <div className="step-icon"><div className="step-dot gold" /></div>
              <h3>Leave a Review</h3>
              <p>After your service, share your experience to help the community.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="cta-banner">
        <h2>Are you a service provider?</h2>
        <p>Create your free profile and start getting clients today. No listing fee.</p>
        <Link href="/auth?mode=register&role=provider" className="btn-cta">Create Provider Profile →</Link>
      </div>
    </>
  );
}
