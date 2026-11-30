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

    const uploaded = await uploadImage(file, 'profile');

    const result = await pool.query(
      'UPDATE providers SET profile_photo = $1 WHERE user_id = $2 RETURNING *',
      [uploaded.secure_url, auth.user.id]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ message: 'Provider profile not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Profile photo updated successfully', provider: result.rows[0] });
  } catch (error) {
    console.error('Upload profile photo error:', error);
    return NextResponse.json({ message: 'Server error uploading profile photo' }, { status: 500 });
  }
}
