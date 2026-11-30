import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';
import { checkImage, uploadImage } from '@/lib/cloudinary';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;

  try {
    const file = (await req.formData()).get('image');
    if (!(file instanceof File)) {
      return NextResponse.json({ message: 'No image uploaded' }, { status: 400 });
    }
    const problem = checkImage(file);
    if (problem) return NextResponse.json({ message: problem }, { status: 400 });

    const provider = await pool.query('SELECT id FROM providers WHERE user_id = $1', [auth.user.id]);
    if (provider.rows.length === 0) {
      return NextResponse.json({ message: 'Provider profile not found' }, { status: 404 });
    }
    const provider_id = provider.rows[0].id;

    const count = await pool.query('SELECT COUNT(*) FROM gallery WHERE provider_id = $1', [provider_id]);
    if (parseInt(count.rows[0].count) >= 12) {
      return NextResponse.json({ message: 'Gallery limit reached (max 12 photos)' }, { status: 400 });
    }

    // Only upload once all checks have passed
    const uploaded = await uploadImage(file, 'gallery');

    const { rows: [image] } = await pool.query(
      'INSERT INTO gallery (provider_id, image_url) VALUES ($1, $2) RETURNING *',
      [provider_id, uploaded.secure_url]
    );
    return NextResponse.json({ message: 'Image uploaded successfully', image }, { status: 201 });
  } catch (error) {
    console.error('Upload image error:', error);
    return NextResponse.json({ message: 'Server error uploading image' }, { status: 500 });
  }
}
