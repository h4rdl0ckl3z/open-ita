import {
  adminClient,
  jwtClient,
  lastLoginMethodClient,
  usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Better Auth client (browser). Single instance — signIn/signUp/signOut and
 * useSession are destructured FROM this client so they share the same
 * plugins (username + admin) and configuration. baseURL is omitted so it
 * resolves to the current origin (same domain as the /api/auth handler).
 */
export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
  plugins: [usernameClient(), adminClient(), lastLoginMethodClient(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;