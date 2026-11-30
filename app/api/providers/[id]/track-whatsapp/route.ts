import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await pool.query('UPDATE providers SET whatsapp_contacts = whatsapp_contacts + 1 WHERE id = $1', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Track WhatsApp error:', error);
    return NextResponse.json({ message: 'Server error tracking WhatsApp contact' }, { status: 500 });
  }
}
