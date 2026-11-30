import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { pool } from '@/lib/db';
import { signToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 400 });
    }

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return NextResponse.json({ message: 'Invalid email or password' }, { status: 400 });
    }

    let provider = null;
    if (user.role === 'provider') {
      const r = await pool.query('SELECT * FROM providers WHERE user_id = $1', [user.id]);
      provider = r.rows[0] ?? null;
    }

    const token = signToken({ id: user.id, role: user.role });

    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role,
        ...(provider && {
          provider_id: provider.id,
          business_name: provider.business_name,
          category: provider.category,
          whatsapp: provider.whatsapp,
          phone: provider.phone,
          area: provider.area,
          description: provider.description,
          avg_rating: provider.avg_rating,
          review_count: provider.review_count,
        }),
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Server error during login' }, { status: 500 });
  }
}
