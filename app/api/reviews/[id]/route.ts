// id = provider id
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const provider_id = parseInt((await params).id);
  try {
    const result = await pool.query(
      `SELECT r.*, u.first_name, u.last_name
       FROM reviews r
       JOIN users u ON r.client_id = u.id
       WHERE r.provider_id = $1
       ORDER BY r.created_at DESC`,
      [provider_id]
    );
    return NextResponse.json({ count: result.rows.length, reviews: result.rows });
  } catch (error) {
    console.error('Get reviews error:', error);
    return NextResponse.json({ message: 'Server error fetching reviews' }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;
  const provider_id = parseInt((await params).id);
  const client_id = auth.user.id;

  try {
    const { rating, review_text } = await req.json();
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ message: 'Rating must be a whole number from 1 to 5' }, { status: 400 });
    }

    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [client_id]);
    if (userCheck.rows[0]?.role !== 'client') {
      return NextResponse.json({ message: 'Only clients can submit reviews' }, { status: 403 });
    }

    const providerCheck = await pool.query('SELECT id FROM providers WHERE id = $1', [provider_id]);
    if (providerCheck.rows.length === 0) {
      return NextResponse.json({ message: 'Provider not found' }, { status: 404 });
    }

    const existing = await pool.query(
      'SELECT id FROM reviews WHERE provider_id = $1 AND client_id = $2',
      [provider_id, client_id]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json({ message: 'You have already reviewed this provider' }, { status: 400 });
    }

    const { rows: [review] } = await pool.query(
      `INSERT INTO reviews (provider_id, client_id, rating, review_text)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [provider_id, client_id, rating, review_text]
    );

    await pool.query(
      `UPDATE providers
       SET avg_rating   = (SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE provider_id = $1),
           review_count = (SELECT COUNT(*) FROM reviews WHERE provider_id = $1)
       WHERE id = $1`,
      [provider_id]
    );

    return NextResponse.json({ message: 'Review submitted successfully', review }, { status: 201 });
  } catch (error) {
    console.error('Submit review error:', error);
    return NextResponse.json({ message: 'Server error submitting review' }, { status: 500 });
  }
}
