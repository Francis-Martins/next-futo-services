import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const { name, description } = await req.json();

    const provider = await pool.query('SELECT id FROM providers WHERE user_id = $1', [auth.user.id]);
    if (provider.rows.length === 0) {
      return NextResponse.json({ message: 'Provider profile not found' }, { status: 404 });
    }

    const { rows: [service] } = await pool.query(
      `INSERT INTO services (provider_id, name, description) VALUES ($1, $2, $3) RETURNING *`,
      [provider.rows[0].id, name, description]
    );
    return NextResponse.json({ message: 'Service added successfully', service }, { status: 201 });
  } catch (error) {
    console.error('Add service error:', error);
    return NextResponse.json({ message: 'Server error adding service' }, { status: 500 });
  }
}
