// id = review id
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;
  const review_id = parseInt((await params).id);

  try {
    const review = await pool.query(
      'SELECT provider_id FROM reviews WHERE id = $1 AND client_id = $2',
      [review_id, auth.user.id]
    );
    if (review.rows.length === 0) {
      return NextResponse.json({ message: 'Review not found or not yours' }, { status: 404 });
    }
    const provider_id = review.rows[0].provider_id;

    await pool.query('DELETE FROM reviews WHERE id = $1', [review_id]);

    await pool.query(
      `UPDATE providers
       SET avg_rating   = COALESCE((SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE provider_id = $1), 0),
           review_count = (SELECT COUNT(*) FROM reviews WHERE provider_id = $1)
       WHERE id = $1`,
      [provider_id]
    );

    return NextResponse.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    return NextResponse.json({ message: 'Server error deleting review' }, { status: 500 });
  }
}
