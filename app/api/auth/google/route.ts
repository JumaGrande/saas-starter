import { Google, generateState, generateCodeVerifier } from 'arctic';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

  if (!googleClientId || !googleClientSecret) {
    return NextResponse.json(
      { error: 'Google OAuth is not configured' },
      { status: 500 }
    );
  }

  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  console.log('Google OAuth redirect URI:', redirectUri);

  const google = new Google(
    googleClientId,
    googleClientSecret,
    redirectUri
  );

  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const url = google.createAuthorizationURL(state, codeVerifier, [
    'profile',
    'email',
  ]);

  const cookieStore = await cookies();

  // Store state and code verifier in cookies for validation
  cookieStore.set('google_oauth_state', state, {
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 10, // 10 minutes
    sameSite: 'lax',
  });

  cookieStore.set('google_code_verifier', codeVerifier, {
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 60 * 10,
    sameSite: 'lax',
  });

  // Store redirect URL if provided
  const redirect = request.nextUrl.searchParams.get('redirect');
  if (redirect) {
    cookieStore.set('oauth_redirect', redirect, {
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 60 * 10,
      sameSite: 'lax',
    });
  }

  return NextResponse.redirect(url);
}
