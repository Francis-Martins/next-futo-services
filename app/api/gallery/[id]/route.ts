// id = provider id
import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const result = await pool.query(
      'SELECT * FROM gallery WHERE provider_id = $1 ORDER BY created_at DESC',
      [id]
    );
    return NextResponse.json({ count: result.rows.length, gallery: result.rows });
  } catch (error) {
    console.error('Get gallery error:', error);
    return NextResponse.json({ message: 'Server error fetching gallery' }, { status: 500 });
  }
}
