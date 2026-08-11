Here is the updated **`AUTH.md`** file, aligned with the **Next.js 16+ `proxy.ts` architecture**, **Better Auth**, and internationalization (`[lang]`) routing patterns:

---

### `AUTH.md`

```markdown
# 🔐 AUTH.md — Authentication Architecture (Better Auth)

This document establishes the authentication and session management architecture for this project using **Better Auth** paired with Next.js 16+ network routing conventions (`proxy.ts`).

---

## 1. Core Stack & Features

* **Framework:** [Better Auth](https://www.better-auth.com/)
* **Routing Guard Layer:** Next.js 16+ `src/proxy.ts` network proxy.
* **Database Driver:** Drizzle ORM / Prisma (via Better Auth database adapters).
* **Session Strategy:** Secure HTTP-only cookie-based sessions with Server Component support via `nextCookies()` plugin.

---

## 2. Directory Structure

```text
src/
├── lib/
│   ├── auth.ts            # Server-side Better Auth instance & DB config
│   └── auth-client.ts     # Client-side React hooks (useSession, signIn, signOut)
├── i18n/                  # Localized configuration
├── app/
│   ├── api/
│   │   └── auth/
│   │       └── [...all]/
│   │           └── route.ts  # Better Auth API HTTP catch-all endpoint
│   └── [lang]/
│       ├── (auth)/
│       │   ├── sign-in/
│       │   │   └── page.tsx  # Sign-in form page
│       │   └── sign-up/
│       │       └── page.tsx  # Sign-up form page
│       └── dashboard/        # Protected application route
└── proxy.ts               # Next.js 16+ Edge network proxy (Auth & i18n Guard)

```

---

## 3. Server & Client Configurations

### 3.1 Server Auth Instance (`src/lib/auth.ts`)

```typescript
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  database: {
    provider: "sqlite", // Options: "postgres", "mysql", "sqlite"
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [nextCookies()], // Crucial for session propagation across Server Components
});

```

### 3.2 Client Auth Helpers (`src/lib/auth-client.ts`)

```typescript
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

export const { useSession, signIn, signUp, signOut } = authClient;

```

### 3.3 Catch-All Route Handler (`src/app/api/auth/[...all]/route.ts`)

```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth.handler);

```

---

## 4. Next.js 16+ Network Routing Guard (`src/proxy.ts`)

Next.js 16+ replaces root `middleware.ts` with `src/proxy.ts`. This layer intercepts incoming requests to enforce **Session Protection** and **i18n Locale Resolution** simultaneously:

```typescript
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { i18nConfig, isValidLocale } from "@/i18n/config";

const protectedPaths = ["/dashboard", "/admin", "/profile"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Skip static assets and internal APIs
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. Validate & Resolve Locale Prefix (/th, /en)
  const pathnameSegments = pathname.split("/");
  const maybeLocale = pathnameSegments[1];
  const hasValidLocale = isValidLocale(maybeLocale);

  if (!hasValidLocale) {
    const locale = i18nConfig.defaultLocale;
    request.nextUrl.pathname = `/${locale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  // 3. Enforce Auth Guards on Protected Routes
  const currentLocale = maybeLocale;
  const pathWithoutLocale = "/" + pathnameSegments.slice(2).join("/");
  const isProtected = protectedPaths.some((path) =>
    pathWithoutLocale.startsWith(path)
  );

  if (isProtected) {
    const sessionCookie = getSessionCookie(request);

    if (!sessionCookie) {
      const signInUrl = new URL(`/${currentLocale}/sign-in`, request.url);
      signInUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(signInUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

```

---

## 5. Fetching Sessions in Server Components

To check authentication inside Server Components or Page Layouts without triggering client-side waterfalls, use `auth.api.getSession()`:

```tsx
// src/app/[lang]/dashboard/page.tsx
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold">Welcome, {session.user.name}</h1>
      <p>Email: {session.user.email}</p>
    </div>
  );
}

```

---

## 6. AI & Developer Guidelines

1. **Proxy Standard:** Always use `src/proxy.ts` with named export `export function proxy(...)` instead of legacy `middleware.ts`.
2. **Server First:** Check session state on the server using `auth.api.getSession({ headers: await headers() })`.
3. **Environment Secrets:** Ensure `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` are configured in `.env.local`.
4. **Localized Auth Pages:** Place all sign-in and sign-up pages under localized route folders (`src/app/[lang]/(auth)/...`).
