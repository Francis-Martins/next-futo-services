'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PILLS = ['Cleaning', 'Tutoring', 'Design', 'Food'];

export default function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState('');

  const go = (query: string) => {
    const t = query.trim();
    router.push(t ? `/search?q=${encodeURIComponent(t)}` : '/search');
  };

  return (
    <>
      <form className="search-wrap" onSubmit={(e) => { e.preventDefault(); go(q); }}>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. logo design, plumbing, tutoring..."
        />
        <button className="search-btn" type="submit">Search</button>
      </form>
      {/* <div className="hero-pills">
        {PILLS.map((p) => (
          <button key={p} className="hero-pill" onClick={() => go(p.toLowerCase())}>{p}</button>
        ))}
      </div> */}
    </>
  );
}
