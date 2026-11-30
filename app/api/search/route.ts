import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q');
  const category = req.nextUrl.searchParams.get('category');

  try {
    let query = `
      SELECT p.*, u.first_name, u.last_name,
        COALESCE(json_agg(DISTINCT s.*) FILTER (WHERE s.id IS NOT NULL), '[]') AS services
      FROM providers p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN services s ON s.provider_id = p.id
    `;

    const conditions: string[] = [];
    const values: string[] = [];

    if (q && q.trim() !== '') {
      values.push(`%${q}%`);
      const n = values.length;
      conditions.push(`(
        p.business_name ILIKE $${n} OR
        p.description   ILIKE $${n} OR
        p.category      ILIKE $${n} OR
        p.area          ILIKE $${n} OR
        EXISTS (SELECT 1 FROM services s2 WHERE s2.provider_id = p.id AND s2.name ILIKE $${n})
      )`);
    }

    if (category && category !== 'All') {
      values.push(category);
      conditions.push(`p.category = $${values.length}`);
    }

    if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');

    query += `
      GROUP BY p.id, u.first_name, u.last_name
      ORDER BY p.avg_rating DESC, p.review_count DESC
    `;

    const result = await pool.query(query, values);
    return NextResponse.json({ count: result.rows.length, providers: result.rows });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ message: 'Server error during search' }, { status: 500 });
  }
}
