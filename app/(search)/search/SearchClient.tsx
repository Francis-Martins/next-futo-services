'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search } from '@/lib/api';
import { CATEGORIES, CATEGORY_DOT } from '@/lib/constants';
import type { Provider } from '@/lib/types';
import ProviderCard from './ProviderCard';

type Sort = 'rating' | 'newest' | 'reviews';

export default function SearchClient({
  initialQuery,
  initialCategory,
}: {
  initialQuery: string;
  initialCategory: string;
}) {
  const [input, setInput] = useState(initialQuery); // what's in the box
  const [query, setQuery] = useState(initialQuery); // what we actually search for
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<Sort>('rating');
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Typing updates `query` 300 ms after the last keystroke (the old page hit the API on every key)
  useEffect(() => {
    const t = setTimeout(() => setQuery(input.trim()), 300);
    return () => clearTimeout(t);
  }, [input]);

  // Fetch whenever the query or category changes; `ignore` drops out-of-order responses
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    Search.query(query, category).then((res) => {
      if (ignore) return;
      setProviders(res.providers ?? []);
      setError(res.error ?? null);
      setLoading(false);
    });
    return () => { ignore = true; };
  }, [query, category]);

  const sorted = useMemo(() => {
    const list = [...providers];
    if (sort === 'rating') list.sort((a, b) => Number(b.avg_rating) - Number(a.avg_rating));
    if (sort === 'reviews') list.sort((a, b) => b.review_count - a.review_count);
    if (sort === 'newest') list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    return list;
  }, [providers, sort]);

  const n = sorted.length;
  const reset = (q = '', cat = 'All') => { setInput(q); setQuery(q); setCategory(cat); };

  return (
    <div className="page">
      <form
        className="search-row"
        onSubmit={(e) => { e.preventDefault(); setQuery(input.trim()); }}
      >
        <div className="search-box">
          <div className="search-box-icon" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search services, providers, or keywords..."
          />
        </div>
        <button className="search-btn" type="submit">Search</button>
      </form>

      <div className="filters">
        <span className="filter-label">Filter:</span>
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <button
              key={c.name}
              className={`pill${c.name === category ? ' active' : ''}`}
              onClick={() => setCategory(c.name)}
            >
              <div className={CATEGORY_DOT[c.name] ?? 'pdot pdot-blue'} />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="results-meta">
        <div className="results-count">
          {!loading && n > 0 && (
            <>
              Showing <strong>{n}</strong> provider{n !== 1 && 's'}
              {query && <> for &ldquo;<strong>{query}</strong>&rdquo;</>}
              {category !== 'All' && <> in <strong>{category}</strong></>}
            </>
          )}
        </div>
        <div className="sort-row">
          Sort by:
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="rating">Top rated</option>
            <option value="newest">Newest</option>
            <option value="reviews">Most reviewed</option>
          </select>
        </div>
      </div>

      <div className="cards-grid">
        {loading && (
          <p style={{ fontSize: 12, color: 'var(--muted)', padding: '12px 0', gridColumn: '1 / -1' }}>
            Searching…
          </p>
        )}
        {!loading && error && (
          <p style={{ fontSize: 13, color: '#e74c3c', gridColumn: '1 / -1' }}>{error}</p>
        )}
        {!loading && !error && sorted.map((p, i) => <ProviderCard key={p.id} provider={p} index={i} />)}
      </div>

      {!loading && !error && n === 0 && (
        <div className="empty-box">
          <div className="empty-ring"><div className="empty-ring-dot" /></div>
          <div className="empty-h">No providers found</div>
          <div className="empty-s">Try different keywords or browse all categories below.</div>
          <div className="empty-suggestions">
            <button className="esugg" onClick={() => reset('cleaning')}>Cleaning</button>
            <button className="esugg" onClick={() => reset('tutoring')}>Tutoring</button>
            <button className="esugg" onClick={() => reset('food')}>Food &amp; catering</button>
            <button className="esugg" onClick={() => reset()}>Browse all →</button>
          </div>
        </div>
      )}
    </div>
  );
}
