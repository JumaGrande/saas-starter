import { Google } from 'arctic';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db/drizzle';
import { users, teams, teamMembers, activityLogs, ActivityType } from '@/lib/db/schema';
import { eq, and, or } from 'drizzle-orm';
import { setSession, hashPassword } from '@/lib/auth/session';

interface GoogleUser {
  sub: string;
  name: string;
  email: string;
  picture: string;
  email_verified: boolean;
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  const cookieStore = await cookies();
  const storedState = cookieStore.get('google_oauth_state')?.value;
  const codeVerifier = cookieStore.get('google_code_verifier')?.value;
  const redirectUrl = cookieStore.get('oauth_redirect')?.value;

  // Validate state
  if (!code || !state || !storedState || state !== storedState || !codeVerifier) {
    return NextResponse.redirect(
      new URL('/sign-in?error=invalid_state', request.url)
    );
  }

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

  if (!googleClientId || !googleClientSecret) {
    return NextResponse.redirect(
      new URL('/sign-in?error=config_error', request.url)
    );
  }

  try {
    const google = new Google(
      googleClientId,
      googleClientSecret,
      `${baseUrl}/api/auth/google/callback`
    );

    // Exchange code for tokens
    const tokens = await google.validateAuthorizationCode(code, codeVerifier);

    // Fetch user info from Google
    const response = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: {
          Authorization: `Bearer ${tokens.accessToken()}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch user info');
    }

    const googleUser: GoogleUser = await response.json();

    // Find existing user by external_id + external_auth OR by email
    const existingUser = await db
      .select()
      .from(users)
      .where(
        or(
          and(
            eq(users.externalId, googleUser.sub),
            eq(users.externalAuth, 'google')
          ),
          eq(users.email, googleUser.email)
        )
      )
      .limit(1);

    let user;

    if (existingUser.length > 0) {
      user = existingUser[0];

      // If user exists but doesn't have Google linked, link it
      if (!user.externalAuth) {
        await db
          .update(users)
          .set({
            externalId: googleUser.sub,
            externalAuth: 'google',
            avatar: user.avatar || googleUser.picture,
            passwordHash: await hashPassword(
              Math.random().toString(36).slice(-16)
            ),
          })
          .where(eq(users.id, user.id));

        // Refresh user data
        const [updatedUser] = await db
          .select()
          .from(users)
          .where(eq(users.id, user.id));
        user = updatedUser;
      } else if (user.externalAuth !== 'google') {
        return NextResponse.redirect(
          new URL(
            '/sign-in?error=This email is already registered with another login method',
            request.url
          )
        );
      }
    } else {
      // Create new user
      const [newUser] = await db
        .insert(users)
        .values({
          name: googleUser.name,
          email: googleUser.email,
          avatar: googleUser.picture,
          externalId: googleUser.sub,
          externalAuth: 'google',
          passwordHash: await hashPassword(
            Math.random().toString(36).slice(-16)
          ),
          role: 'owner',
        })
        .returning();

      user = newUser;

      // Create team for new user
      const [newTeam] = await db
        .insert(teams)
        .values({
          name: `${googleUser.email}'s Team`,
        })
        .returning();

      // Add user as team owner
      await db.insert(teamMembers).values({
        userId: user.id,
        teamId: newTeam.id,
        role: 'owner',
      });

      // Log activity
      await db.insert(activityLogs).values({
        teamId: newTeam.id,
        userId: user.id,
        action: ActivityType.SIGN_UP,
      });
    }

    // Set session
    await setSession(user);

    // Clean up OAuth cookies
    cookieStore.delete('google_oauth_state');
    cookieStore.delete('google_code_verifier');
    cookieStore.delete('oauth_redirect');

    // Redirect to dashboard or original URL
    const finalRedirect = redirectUrl || '/dashboard';
    return NextResponse.redirect(new URL(finalRedirect, request.url));
  } catch (error) {
    console.error('Google OAuth error:', error);
    return NextResponse.redirect(
      new URL('/sign-in?error=authentication_failed', request.url)
    );
  }
}
