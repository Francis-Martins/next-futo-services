import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { requireAuth } from '@/lib/jwt';
import { cloudinary, publicIdFromUrl } from '@/lib/cloudinary';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ image_id: string }> }) {
  const auth = requireAuth(req);
  if (auth.error) return auth.error;
  const { image_id } = await params;

  try {
    const check = await pool.query(
      `SELECT g.* FROM gallery g
       JOIN providers p ON g.provider_id = p.id
       WHERE g.id = $1 AND p.user_id = $2`,
      [image_id, auth.user.id]
    );
    if (check.rows.length === 0) {
      return NextResponse.json({ message: 'Image not found or not yours' }, { status: 404 });
    }

    const publicId = publicIdFromUrl(check.rows[0].image_url);
    if (publicId) await cloudinary.uploader.destroy(publicId);

    await pool.query('DELETE FROM gallery WHERE id = $1', [image_id]);
    return NextResponse.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete image error:', error);
    return NextResponse.json({ message: 'Server error deleting image' }, { status: 500 });
  }
}
