import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/lib/db/drizzle";
import * as schema from "@/lib/db/schema";
import { teams, teamMembers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { sendEmail } from "@/lib/email";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
  }),

  session: {
    expiresIn: 60 * 60 * 24, // 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 300, // 5 minutes
    },
  },

  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Recuperar contraseña",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Recuperar contraseña</h2>
            <p>Hola${user.name ? ` ${user.name}` : ""},</p>
            <p>Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace para crear una nueva:</p>
            <p><a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #f97316; color: white; text-decoration: none; border-radius: 9999px;">Restablecer contraseña</a></p>
            <p>Este enlace expirará en 1 hora.</p>
            <p>Si no solicitaste restablecer tu contraseña, puedes ignorar este correo.</p>
          </div>
        `,
      });
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      enabled: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    },
  },

  emailVerification: {
    sendOnSignUp: false,
    async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Verifica tu email",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Verifica tu email</h2>
            <p>Hola${user.name ? ` ${user.name}` : ""},</p>
            <p>Gracias por registrarte. Por favor verifica tu email haciendo clic en el siguiente enlace:</p>
            <p><a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: #f97316; color: white; text-decoration: none; border-radius: 9999px;">Verificar email</a></p>
          </div>
        `,
      });
    },
  },

  trustedOrigins: [
    process.env.BETTER_AUTH_URL || "http://localhost:3000",
    process.env.BASE_URL || "http://localhost:3000",
  ],

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          // Check if user already has a team
          const existingMember = await db
            .select()
            .from(teamMembers)
            .where(eq(teamMembers.userId, user.id))
            .limit(1);

          if (existingMember.length === 0) {
            // Create team for new user
            const [newTeam] = await db
              .insert(teams)
              .values({
                name: `${user.email}'s Team`,
              })
              .returning();

            // Add user as team owner
            await db.insert(teamMembers).values({
              userId: user.id,
              teamId: newTeam.id,
              role: "owner",
            });
          }
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
