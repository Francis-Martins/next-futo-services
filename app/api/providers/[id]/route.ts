import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;

  try {
    await pool.query('UPDATE providers SET profile_views = profile_views + 1 WHERE id = $1', [id]);

    const result = await pool.query(
      `SELECT p.*, u.first_name, u.last_name,
        COALESCE(json_agg(DISTINCT s.*) FILTER (WHERE s.id IS NOT NULL), '[]') AS services,
        COALESCE(json_agg(DISTINCT g.*) FILTER (WHERE g.id IS NOT NULL), '[]') AS gallery,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object(
              'id', r.id,
              'rating', r.rating,
              'review_text', r.review_text,
              'created_at', r.created_at,
              'client_name', u2.first_name || ' ' || u2.last_name
            )
          ) FILTER (WHERE r.id IS NOT NULL), '[]'
        ) AS reviews
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN services s ON s.provider_id = p.id
       LEFT JOIN gallery g ON g.provider_id = p.id
       LEFT JOIN reviews r ON r.provider_id = p.id
       LEFT JOIN users u2 ON r.client_id = u2.id
       WHERE p.id = $1
       GROUP BY p.id, u.first_name, u.last_name`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'Provider not found' }, { status: 404 });
    }
    return NextResponse.json({ provider: result.rows[0] });
  } catch (error) {
    console.error('Get provider error:', error);
    return NextResponse.json({ message: 'Server error fetching provider' }, { status: 500 });
  }
}
