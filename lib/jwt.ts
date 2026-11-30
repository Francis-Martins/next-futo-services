// Server only. Replaces backend/middleware/auth.js
import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

export type AuthUser = { id: number; role: 'client' | 'provider' };

export function signToken(user: AuthUser) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  });
}

// Usage in a handler:
//   const auth = requireAuth(req);
//   if (auth.error) return auth.error;
//   auth.user.id ...
export function requireAuth(
  req: NextRequest
): { user: AuthUser; error?: never } | { user?: never; error: NextResponse } {
  const header = req.headers.get('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    return { error: NextResponse.json({ message: 'Not authorized, no token' }, { status: 401 }) };
  }
  try {
    const user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET!) as AuthUser;
    return { user };
  } catch {
    return { error: NextResponse.json({ message: 'Token is invalid or expired' }, { status: 401 }) };
  }
}
