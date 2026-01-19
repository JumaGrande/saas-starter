import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { signToken, verifyToken } from '@/lib/auth/session';

const protectedRoutes = '/dashboard';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');
  const isProtectedRoute = pathname.startsWith(protectedRoutes);

  // Protect all /dashboard/* routes
  if (isProtectedRoute) {
    // No session cookie → redirect to login
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    // Verify session is valid
    try {
      const parsed = await verifyToken(sessionCookie.value);

      // Check if session is expired
      if (new Date(parsed.expires) < new Date()) {
        const response = NextResponse.redirect(new URL('/sign-in', request.url));
        response.cookies.delete('session');
        return response;
      }

      // Session is valid, refresh it on GET requests
      if (request.method === 'GET') {
        const expiresInOneDay = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const res = NextResponse.next();

        res.cookies.set({
          name: 'session',
          value: await signToken({
            ...parsed,
            expires: expiresInOneDay.toISOString()
          }),
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          expires: expiresInOneDay
        });

        return res;
      }
    } catch (error) {
      // Invalid token → redirect to login
      console.error('Invalid session token:', error);
      const response = NextResponse.redirect(new URL('/sign-in', request.url));
      response.cookies.delete('session');
      return response;
    }
  }

  // Public routes → just pass through
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
  runtime: 'nodejs'
};
