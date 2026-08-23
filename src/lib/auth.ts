import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { memoryAdapter } from "better-auth/adapters/memory";
import { admin, jwt, lastLoginMethod, username } from "better-auth/plugins";

import { getDb } from "@/db";
import { accounts, jwkss, sessions, users, verifications } from "@/db/schema/auth-schema";
import { authI18n } from "@/lib/auth-i18n";
import { ac, roles } from "@/lib/auth-permissions";
import { sendMail } from "@/lib/mail";
import { passwordResetEmail, verificationEmail } from "@/lib/mail-templates";


const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
const lineClientId = process.env.LINE_CLIENT_ID;
const lineClientSecret = process.env.LINE_CLIENT_SECRET;

/**
 * Better Auth server instance — the /api/auth/* catch-all handler and the
 * admin guard (src/lib/auth-guard.ts) both go through this.
 *
 * Storage: with `DATABASE_URL` the Postgres tables in src/db/schema/
 * (users/accounts/sessions/verifications, seeded by `npm run db:seed`);
 * without one — i.e. demo mode / the static build — it falls back to the
 * in-memory adapter, so login works without a database (state is lost on
 * restart; `ensureDemoAdmin` re-creates the demo admin on demand).
 */
export const auth = betterAuth({
  database: process.env.DATABASE_URL
    ? drizzleAdapter(getDb(), {
      provider: "pg",
      usePlural: true,
      // Drizzle 0.45's new `drizzle({ client })` API doesn't carry the
      // schema on the instance — pass the auth tables explicitly so the
      // adapter can resolve the "users"/"sessions"/"accounts"/"verifications"
      // models (plural keys match `usePlural: true`).
      schema: { users, sessions, accounts, verifications, jwkss },
    })
    : memoryAdapter({}),
  /** Signing secret — required in production; dev auto-generates per process. */
  secret: process.env.BETTER_AUTH_SECRET || "dev-fallback-secret-do-not-use-in-production",
  /** Canonical base URL (used for redirects/links); inferred from the request when unset. */
  baseURL: process.env.BETTER_AUTH_URL,
  advanced: {
    database: {
      generateId: "uuid",
    },
  },
  emailAndPassword: {
    enabled: true,
    // Password-reset emails through the Resend mailer (src/lib/mail.ts).
    // Without RESEND_API_KEY the mailer logs and skips, so dev stays usable.
    sendResetPassword: async ({ user, url }) => {
      await sendMail(passwordResetEmail({ to: user.email, url }));
    },
  },
  // Email verification through Resend. `requireEmailVerification` stays off
  // so demo sign-ins keep working out of the box; the verify-email card
  // (better-auth-ui) still sends verification emails on demand.
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await sendMail(verificationEmail({ to: user.email, url }));
    },
  },
  // Google social sign-in ("Continue with Google" on the auth views). The
  // provider is only registered when GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
  // are set, so email/password-only demo and dev setups keep working. The
  // callback registered in the Google Cloud Console must be
  // <site>/api/auth/callback/google.
  // Docs: https://www.better-auth.com/docs/authentication/social-providers/google
  //
  // LINE social sign-in ("Login with LINE" on the auth views). The provider
  // is only registered when LINE_CLIENT_ID / LINE_CLIENT_SECRET are set; the
  // callback registered in the LINE Developers Console must be
  // <site>/api/auth/callback/line.
  // Docs: https://www.better-auth.com/docs/authentication/social-providers/line
  socialProviders: {
    ...(googleClientId && googleClientSecret
      ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
        },
      }
      : {}),
    ...(lineClientId && lineClientSecret
      ? {
        line: {
          clientId: lineClientId,
          clientSecret: lineClientSecret,
        },
      }
      : {}),
  },
  plugins: [
    // Translates auth error messages: Thai for /th routes, English otherwise
    // (src/lib/auth-i18n.ts).
    authI18n,
    username(),
    // RBAC (plan §7): `ac`/`roles` gate the admin plugin's own endpoints;
    // only `superAdmin` counts as an admin role for user management, and
    // new sign-ups default to `user` (the org's line-level ITA role).
    admin({ ac, roles, adminRoles: ["superAdmin"], defaultRole: "user" }),
    // Tracks the last auth method (email / OAuth) so the sign-in view can
    // show a "last used" badge (LastUsedBadge) — cookie-backed, no DB table.
    lastLoginMethod(),
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
          crv: "Ed25519"
        }
      },
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
        })
      }
    }),
  ],
});