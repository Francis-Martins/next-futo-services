import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { pool } from '@/lib/db';
import { signToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const {
      first_name, last_name, email, password, role,
      business_name, category, whatsapp, phone, area, description,
    } = await req.json();

    if (!first_name || !email || !password || !['client', 'provider'].includes(role)) {
      return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
    }
    // Validate BEFORE inserting so a failed provider signup doesn't leave an orphan user
    if (role === 'provider' && (!business_name || !category)) {
      return NextResponse.json(
        { message: 'Business name and category are required for providers' },
        { status: 400 }
      );
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ message: 'Email already registered' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const { rows: [user] } = await pool.query(
      `INSERT INTO users (first_name, last_name, email, password, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, first_name, last_name, email, role`,
      [first_name, last_name ?? '', email, hashed, role]
    );

    let provider = null;
    if (role === 'provider') {
      const result = await pool.query(
        `INSERT INTO providers (user_id, business_name, category, whatsapp, phone, email, area, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [user.id, business_name, category, whatsapp || null, phone || null, email, area || null, description || null]
      );
      provider = result.rows[0];
    }

    const token = signToken({ id: user.id, role: user.role });

    return NextResponse.json(
      {
        message: 'Account created successfully',
        token,
        user: {
          ...user,
          ...(provider && {
            provider_id: provider.id,
            business_name: provider.business_name,
            category: provider.category,
            whatsapp: provider.whatsapp,
            phone: provider.phone,
            area: provider.area,
            description: provider.description,
          }),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ message: 'Server error during registration' }, { status: 500 });
  }
}
