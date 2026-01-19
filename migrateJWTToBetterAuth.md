# Plan: Migración a Better Auth

## Resumen
Migrar del sistema de autenticación custom (JWT con `jose` + `bcryptjs`) a Better Auth, manteniendo todos los datos existentes y añadiendo OAuth (Google) + recuperación de contraseña.

---

## Fase 1: Instalación y Configuración Base

### 1.1 Instalar dependencia
```bash
npm install better-auth
```

### 1.2 Variables de entorno (`.env`)
```
BETTER_AUTH_SECRET=<secreto-32-caracteres-minimo>
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Email (Resend recomendado)
RESEND_API_KEY=
```

### 1.3 Configurar Google OAuth en Google Cloud Console

1. Ir a [Google Cloud Console](https://console.cloud.google.com/)
2. Crear o seleccionar un proyecto
3. Ir a "APIs & Services" > "Credentials"
4. Crear credenciales OAuth 2.0
5. En **"URIs de redireccionamiento autorizados"** añadir:
   - Desarrollo: `http://localhost:3000/api/auth/callback/google`
   - Producción: `https://tu-dominio.com/api/auth/callback/google`
6. Copiar `Client ID` y `Client Secret` a las variables de entorno

---

## Fase 2: Actualizar Schema de Base de Datos

### Archivo: `lib/db/schema.ts`

Añadir 3 tablas nuevas requeridas por Better Auth:

```typescript
// SESSIONS - Sesiones de Better Auth
export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// ACCOUNTS - Para OAuth providers
export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  idToken: text('id_token'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

// VERIFICATIONS - Para reset password y verificación email
export const verifications = pgTable('verifications', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
```

### Añadir campo a users (compatibilidad Better Auth):
```typescript
emailVerified: boolean('email_verified').default(false),
```

### Ejecutar migración:
```bash
npm run db:generate
npm run db:migrate
```

---

## Fase 3: Crear Configuración de Better Auth

### Archivo NUEVO: `lib/auth/index.ts`

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db/drizzle";
import * as schema from "@/lib/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      // Enviar email con Resend
      await sendEmail({
        to: user.email,
        subject: "Recuperar contraseña",
        html: `<a href="${url}">Haz clic aquí para recuperar tu contraseña</a>`,
      });
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.
      _CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24, // 24 horas
    cookieCache: { enabled: true, maxAge: 300 },
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({
        to: user.email,
        subject: "Verifica tu email",
        html: `<a href="${url}">Verificar email</a>`,
      });
    },
  },
});

export type Session = typeof auth.$Infer.Session;
```

### Archivo NUEVO: `lib/auth/client.ts`

```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
});

export const { signIn, signUp, signOut, useSession } = authClient;
```

---

## Fase 4: Crear API Route Handler

### Archivo NUEVO: `app/api/auth/[...all]/route.ts`

```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
```

---

## Fase 5: Actualizar Funciones de Sesión

### Archivo: `lib/auth/session.ts` (simplificar)

```typescript
import { auth } from "./index";
import { headers } from "next/headers";

export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

// Mantener para compatibilidad con contraseñas existentes
export { hashPassword, comparePasswords } from 'bcryptjs';
```

### Archivo: `lib/db/queries.ts` (actualizar getUser)

```typescript
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return null;

  // Verificar soft delete
  const [user] = await db
    .select()
    .from(users)
    .where(and(
      eq(users.id, parseInt(session.user.id)),
      isNull(users.deletedAt)
    ));

  return user || null;
}
```

---

## Fase 6: Actualizar Middleware

### Archivo: `middleware.ts`

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedRoutes = '/dashboard';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtectedRoute = pathname.startsWith(protectedRoutes);

  // Better Auth usa cookie "better-auth.session_token"
  const sessionToken = request.cookies.get('better-auth.session_token');

  if (isProtectedRoute && !sessionToken) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

## Fase 7: Actualizar Actions de Login

### Archivo: `app/(login)/actions.ts`

Refactorizar para usar Better Auth API:

- `signIn` → Llamar a `auth.api.signInEmail()`
- `signUp` → Llamar a `auth.api.signUpEmail()` + crear team
- `signOut` → Llamar a `auth.api.signOut()`
- `updatePassword` → Usar Better Auth o mantener lógica custom
- Mantener lógica de teams y activity logs

---

## Fase 8: Crear Páginas de Reset Password

### Archivo NUEVO: `app/(login)/forgot-password/page.tsx`
- Formulario para ingresar email
- Llama a `authClient.forgetPassword()`

### Archivo NUEVO: `app/(login)/reset-password/page.tsx`
- Recibe token de URL
- Formulario para nueva contraseña
- Llama a `authClient.resetPassword()`

---

## Fase 9: Actualizar UI de Login

### Archivo: `app/(login)/login.tsx`

Añadir:
- Botón "Continuar con Google"
- Link "¿Olvidaste tu contraseña?"

```typescript
<Button onClick={() => authClient.signIn.social({ provider: "google" })}>
  Continuar con Google
</Button>
<Link href="/forgot-password">¿Olvidaste tu contraseña?</Link>
```

---

## Fase 10: Configurar Servicio de Email

### Archivo NUEVO: `lib/email.ts`

```typescript
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail({ to, subject, html }: {
  to: string;
  subject: string;
  html: string;
}) {
  await resend.emails.send({
    from: 'noreply@tudominio.com',
    to,
    subject,
    html,
  });
}
```

---

## Archivos a Modificar

| Archivo | Acción |
|---------|--------|
| `lib/auth/index.ts` | NUEVO - Config Better Auth |
| `lib/auth/client.ts` | NUEVO - Cliente React |
| `lib/auth/session.ts` | MODIFICAR - Simplificar |
| `lib/db/schema.ts` | MODIFICAR - Añadir 3 tablas |
| `lib/db/queries.ts` | MODIFICAR - Actualizar getUser |
| `middleware.ts` | MODIFICAR - Usar cookie Better Auth |
| `app/api/auth/[...all]/route.ts` | NUEVO - Handler |
| `app/(login)/actions.ts` | MODIFICAR - Usar Better Auth API |
| `app/(login)/login.tsx` | MODIFICAR - Añadir OAuth + forgot |
| `app/(login)/forgot-password/page.tsx` | NUEVO |
| `app/(login)/reset-password/page.tsx` | NUEVO |
| `lib/email.ts` | NUEVO - Servicio email |
| `.env` | MODIFICAR - Nuevas variables |

---

## Compatibilidad de Datos

- **User IDs**: Cambiar de `serial` (integer) a `text` (Better Auth genera IDs string)
- **Password hashes**: Better Auth usa bcrypt compatible con bcryptjs existente
- **Sesiones**: Los usuarios tendrán que re-loguearse una vez (cookie diferente)
- **Teams/Activity**: Sin cambios, sigue funcionando igual

---

## Fase 11: Migración de User ID de Integer a Text

Better Auth genera IDs de tipo string, por lo que hay que migrar `users.id` de `serial` (integer) a `text`.

**IMPORTANTE**: Esta migración NO se ejecuta con `npm run db:migrate` porque es un archivo SQL custom que no está en el journal de Drizzle. Hay que ejecutarla manualmente.

### 11.1 Ejecutar migración manualmente

**Opción A: Con psql (si está instalado)**
```bash
psql $POSTGRES_URL -f lib/db/migrations/0006_user_id_to_text.sql
```

**Opción B: Con script Node.js**

Crear archivo `run-migration.mjs` en la raíz del proyecto:

```javascript
import postgres from 'postgres';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const sql = postgres(process.env.POSTGRES_URL);

async function run() {
  const migration = fs.readFileSync('./lib/db/migrations/0006_user_id_to_text.sql', 'utf8');

  const statements = migration
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    console.log('Executing:', stmt.substring(0, 70) + '...');
    try {
      await sql.unsafe(stmt);
      console.log('✓ Success');
    } catch (e) {
      console.log('Error:', e.message);
    }
  }

  await sql.end();
  console.log('Done!');
}

run();
```

Ejecutar:
```bash
node run-migration.mjs
rm run-migration.mjs  # Eliminar después
```

### 11.2 Contenido del archivo SQL

Archivo `lib/db/migrations/0006_user_id_to_text.sql`:

```sql
-- Step 1: Drop foreign key constraints
ALTER TABLE "sessions" DROP CONSTRAINT IF EXISTS "sessions_user_id_users_id_fk";
ALTER TABLE "accounts" DROP CONSTRAINT IF EXISTS "accounts_user_id_users_id_fk";
ALTER TABLE "team_members" DROP CONSTRAINT IF EXISTS "team_members_user_id_users_id_fk";
ALTER TABLE "activity_logs" DROP CONSTRAINT IF EXISTS "activity_logs_user_id_users_id_fk";
ALTER TABLE "invitations" DROP CONSTRAINT IF EXISTS "invitations_invited_by_users_id_fk";

-- Step 2: Convert users.id from serial to text
ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "id" TYPE text USING id::text;

-- Step 3: Convert all userId columns from integer to text
ALTER TABLE "sessions" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "accounts" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "team_members" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "activity_logs" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "invitations" ALTER COLUMN "invited_by" TYPE text USING invited_by::text;
ALTER TABLE "proyectos" ALTER COLUMN "id_usuario_proyecto" TYPE text USING id_usuario_proyecto::text;
ALTER TABLE "conversations" ALTER COLUMN "user_creator_id" TYPE text USING user_creator_id::text;
ALTER TABLE "conversations" ALTER COLUMN "user_one_id" TYPE text USING user_one_id::text;
ALTER TABLE "conversations" ALTER COLUMN "user_two_id" TYPE text USING user_two_id::text;
ALTER TABLE "messages" ALTER COLUMN "sender_id" TYPE text USING sender_id::text;
ALTER TABLE "feedbacks" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "assets" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_connections" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_widget_configs" ALTER COLUMN "user_id" TYPE text USING user_id::text;
ALTER TABLE "droaw_embeddable_scripts" ALTER COLUMN "user_id" TYPE text USING user_id::text;

-- Step 4: Recreate foreign key constraints
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;
ALTER TABLE "team_members" ADD CONSTRAINT "team_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id");
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id");
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_invited_by_users_id_fk" FOREIGN KEY ("invited_by") REFERENCES "users"("id");

-- Drop serial sequence
DROP SEQUENCE IF EXISTS "users_id_seq";
```

### 11.3 Cambios en Schema (`lib/db/schema.ts`)

```typescript
// ANTES
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  // ...
});

// DESPUÉS
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  // ...
});
```

Cambiar TODOS los `userId: integer(...)` a `userId: text(...)` en todas las tablas.

### 11.4 Cambios en Código TypeScript

**Archivo: `lib/db/queries.ts`**
```typescript
// ANTES
export async function getUserWithTeam(userId: number) {

// DESPUÉS
export async function getUserWithTeam(userId: string) {
```

**Archivo: `app/(login)/actions.ts`**

1. Cambiar firma de `logActivity`:
```typescript
// ANTES
async function logActivity(
  teamId: number | null | undefined,
  userId: number,
  // ...

// DESPUÉS
async function logActivity(
  teamId: number | null | undefined,
  userId: string,
  // ...
```

2. Cambiar conversión de userId (buscar y reemplazar):
```typescript
// ANTES
const userId = typeof response.user.id === 'string'
  ? parseInt(response.user.id, 10)
  : response.user.id;

// DESPUÉS
const userId = String(response.user.id);
```

### 11.5 Usuarios Existentes

Los usuarios existentes con IDs integer se convierten automáticamente a string:
- `1` → `"1"`
- `2` → `"2"`
- etc.

---

## Verificación

1. Probar sign up con email/password
2. Probar sign in con usuario existente
3. Probar sign in con Google
4. Probar "Olvidé mi contraseña" (verificar email llega)
5. Probar reset password
6. Verificar que teams se crean correctamente
7. Verificar activity logs
8. Verificar rutas protegidas redirigen a login
9. Verificar integración Stripe sigue funcionando

---

## Sistema Actual (Referencia)

### Archivos del sistema JWT actual:
- `lib/auth/session.ts` - signToken, verifyToken, getSession, setSession, hashPassword, comparePasswords
- `lib/auth/middleware.ts` - validatedAction, validatedActionWithUser, withTeam
- `middleware.ts` - Protección de rutas con JWT
- `lib/db/queries.ts` - getUser(), getTeamForUser()
- `app/(login)/actions.ts` - signIn, signUp, signOut, updatePassword, deleteAccount

### Dependencias actuales:
- `jose` - JWT signing/verification
- `bcryptjs` - Password hashing

### Cookie actual:
- Nombre: `session`
- Contenido: JWT con { user: { id }, expires }
- Flags: httpOnly, secure, sameSite=lax, expires=24h
