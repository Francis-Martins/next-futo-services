import Link from 'next/link';
import type { Provider } from '@/lib/types';
import { getInitials } from '@/lib/utils';

const THUMB_BG = ['#EAF3FB', '#FEF3E2', '#EAE8E0', '#E8F5F0', '#F3EAF8'];
const AVATAR_BG = ['#5D8AA8', '#C8A87A', '#466D85', '#1D9E75', '#7A6AAB'];

export default function ProviderCard({ provider: p, index }: { provider: Provider; index: number }) {
  const rating = Number(p.avg_rating) || 0;
  const filled = Math.round(rating);
  const services = p.services ?? [];

  return (
    <Link href={`/providers/${p.id}`} className="pcard">
      <div className="pthumb" style={{ background: THUMB_BG[index % THUMB_BG.length] }}>
        <div className="pbadge">{p.category || 'Service'}</div>
        <div className="pav" style={{ background: AVATAR_BG[index % AVATAR_BG.length] }}>
          {getInitials(p.business_name)}
        </div>
      </div>
      <div className="pbody">
        <div className="pname">{p.business_name}</div>
        <div className="powner">{p.first_name} {p.last_name}</div>
        <div className="pstars">
          {[0, 1, 2, 3, 4].map((s) => (
            <div key={s} className={`star${s < filled ? ' f' : ''}`} />
          ))}
          <span className="prating">{rating.toFixed(1)} ({p.review_count || 0})</span>
        </div>
        <div className="ptags">
          {services.slice(0, 3).map((s) => (
            <span key={s.id} className="ptag">{s.name}</span>
          ))}
          {services.length > 3 && <span className="ptag">+{services.length - 3}</span>}
        </div>
        <div className="pfoot">
          <div className="ploc"><div className="locdot" />{p.area || 'FUTO'}</div>
          <span className="bview">View</span>
        </div>
      </div>
    </Link>
  );
}
