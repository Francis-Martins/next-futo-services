import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

export async function GET() {
  try {
    const result = await pool.query(
      `SELECT p.*, u.first_name, u.last_name,
        COALESCE(json_agg(DISTINCT s.*) FILTER (WHERE s.id IS NOT NULL), '[]') AS services,
        COALESCE(json_agg(DISTINCT g.*) FILTER (WHERE g.id IS NOT NULL), '[]') AS gallery
       FROM providers p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN services s ON s.provider_id = p.id
       LEFT JOIN gallery g ON g.provider_id = p.id
       GROUP BY p.id, u.first_name, u.last_name
       ORDER BY p.created_at DESC`
    );
    return NextResponse.json({ providers: result.rows });
  } catch (error) {
    console.error('Get all providers error:', error);
    return NextResponse.json({ message: 'Server error fetching providers' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { business_name, category, description, whatsapp, phone, email, area } = await req.json();

    const existing = await pool.query('SELECT id FROM providers WHERE user_id = $1', [auth.user.id]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ message: 'Provider profile already exists' }, { status: 400 });
    }

    const result = await pool.query(
      `INSERT INTO providers (user_id, business_name, category, description, whatsapp, phone, email, area)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [auth.user.id, business_name, category, description, whatsapp, phone, email, area]
    );
    return NextResponse.json(
      { message: 'Provider profile created successfully', provider: result.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create provider error:', error);
    return NextResponse.json({ message: 'Server error creating provider profile' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { business_name, category, description, whatsapp, phone, email, area } = await req.json();

    const result = await pool.query(
      `UPDATE providers
       SET business_name = $1, category = $2, description = $3,
           whatsapp = $4, phone = $5, email = $6, area = $7
       WHERE user_id = $8 RETURNING *`,
      [business_name, category, description, whatsapp, phone, email, area, auth.user.id]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'Provider profile not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Profile updated successfully', provider: result.rows[0] });
  } catch (error) {
    console.error('Update provider error:', error);
    return NextResponse.json({ message: 'Server error updating provider profile' }, { status: 500 });
  }
}
