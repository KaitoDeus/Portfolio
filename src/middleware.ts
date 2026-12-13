import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const VISITOR_COOKIE_NAME = 'kaito_visitor_id';

export function middleware(req: NextRequest) {
  const res = NextResponse.next();

  if (!req.cookies.get(VISITOR_COOKIE_NAME)) {
    res.cookies.set(VISITOR_COOKIE_NAME, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return res;
}

export const config = {
  matcher: ['/', '/about', '/skills', '/projects', '/contact'],
};
