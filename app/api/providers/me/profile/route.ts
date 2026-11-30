import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const result = await pool.query(
      `SELECT p.*, u.first_name, u.last_name,
        COALESCE(json_agg(DISTINCT s.*) FILTER (WHERE s.id IS NOT NULL), '[]') AS services,
        COALESCE(json_agg(DISTINCT g.*) FILTER (WHERE g.id IS NOT NULL), '[]') AS gallery
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN services s ON s.provider_id = p.id
       LEFT JOIN gallery g ON g.provider_id = p.id
       WHERE p.user_id = $1
       GROUP BY p.id, u.first_name, u.last_name`,
      [auth.user.id]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'No provider profile found' }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Get my profile error:', error);
    return NextResponse.json({ message: 'Server error fetching your profile' }, { status: 500 });
  }
}
