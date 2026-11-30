// GET: id = provider id · PUT / DELETE: id = service id
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';

type Ctx = { params: Promise<{ id: string }> };

const OWNED = `SELECT s.id FROM services s
               JOIN providers p ON s.provider_id = p.id
               WHERE s.id = $1 AND p.user_id = $2`;

export async function GET(_req: NextRequest, { params }: Ctx) {
  const { id } = await params;
  try {
    const result = await pool.query(
      'SELECT * FROM services WHERE provider_id = $1 ORDER BY created_at ASC',
      [id]
    );
    return NextResponse.json({ count: result.rows.length, services: result.rows });
  } catch (error) {
    console.error('Get services error:', error);
    return NextResponse.json({ message: 'Server error fetching services' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;
  const { id } = await params;

  try {
    const { name, description } = await req.json();

    const check = await pool.query(OWNED, [id, auth.user.id]);
    if (check.rows.length === 0) {
      return NextResponse.json({ message: 'Service not found or not yours' }, { status: 404 });
    }

    const { rows: [service] } = await pool.query(
      'UPDATE services SET name = $1, description = $2 WHERE id = $3 RETURNING *',
      [name, description, id]
    );
    return NextResponse.json({ message: 'Service updated successfully', service });
  } catch (error) {
    console.error('Update service error:', error);
    return NextResponse.json({ message: 'Server error updating service' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;
  const { id } = await params;

  try {
    const check = await pool.query(OWNED, [id, auth.user.id]);
    if (check.rows.length === 0) {
      return NextResponse.json({ message: 'Service not found or not yours' }, { status: 404 });
    }
    await pool.query('DELETE FROM services WHERE id = $1', [id]);
    return NextResponse.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    return NextResponse.json({ message: 'Server error deleting service' }, { status: 500 });
  }
}
