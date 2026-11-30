'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Providers } from '@/lib/api';
import type { Provider } from '@/lib/types';
import { getInitials } from '@/lib/utils';

const THUMB_COLORS = ['#5D8AA8', '#C8A87A', '#466D85', '#7A9E6A'];

export default function FeaturedProviders() {
  const [providers, setProviders] = useState<Provider[] | null>(null);

  useEffect(() => {
    Providers.getAll().then((res) => {
      const list = res.providers ?? [];
      setProviders([...list].sort((a, b) => Number(b.avg_rating) - Number(a.avg_rating)).slice(0, 4));
    });
  }, []);

  const note = (text: string) => (
    <p style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', gridColumn: '1/-1', padding: '2rem 0' }}>
      {text}
    </p>
  );

  return (
    <div className="providers-grid">
      {providers === null && note('Loading providers…')}
      {providers?.length === 0 && note('No providers yet.')}
      {providers?.map((p, i) => {
        const rating = Number(p.avg_rating) || 0;
        const filled = Math.round(rating);
        const services = p.services ?? [];
        const color = THUMB_COLORS[i % 4];
        return (
          <Link key={p.id} href={`/providers/${p.id}`} className="provider-card">
            <div className="card-image" style={{ background: '#EAE8E0' }}>
              <div className="card-category">{p.category || 'Service'}</div>
              <div
                style={{
                  width: 56, height: 56, borderRadius: '50%', background: color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20, fontWeight: 800, color: '#fff',
                }}
              >
                {getInitials(p.business_name)}
              </div>
            </div>
            <div className="card-body">
              <div className="card-provider">
                <div className="card-avatar" style={{ background: color }}>{getInitials(p.business_name)}</div>
                <div className="card-info">
                  <h3>{p.business_name}</h3>
                  <span>{p.first_name} {p.last_name}</span>
                </div>
              </div>
              <div className="card-rating">
                <div className="stars-row">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <div key={s} className={`star${s < filled ? ' filled' : ''}`} />
                  ))}
                </div>
                <span className="rating-count">{rating ? rating.toFixed(1) : 'New'} ({p.review_count || 0})</span>
              </div>
              <div className="card-tags">
                {services.slice(0, 2).map((s) => <span key={s.id} className="card-tag">{s.name}</span>)}
                {services.length > 2 && <span className="card-tag">+{services.length - 2}</span>}
              </div>
              <div className="card-footer">
                <div className="card-area"><span className="loc-dot" />{p.area || 'FUTO'}</div>
                <span className="btn-view">View</span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
