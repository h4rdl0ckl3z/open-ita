"use client"

import type { BasePaths } from "@better-auth-ui/core"
import { QueryClientProvider } from "@tanstack/react-query"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { ReactNode } from "react"
import { deleteUserPlugin } from "@/lib/auth/delete-user-plugin"
import { authClient } from "@/lib/auth-client"
import { getQueryClient } from "@/lib/query-client"
import { AuthProvider } from "./auth/auth-provider"
import { Toaster } from "./ui/sonner"
import { adminPlugin } from "@/lib/auth/admin-plugin";
import { usernamePlugin } from "@better-auth-ui/core/plugins";

/**
 * Client provider tree for the auth pages (`/[lang]/auth/*`). Mounted by the
 * `[lang]/auth/layout.tsx` server layout, which passes the locale-scoped
 * `basePaths` so the Better Auth UI views link to the right locale (e.g.
 * `/th/auth/sign-up`). `socialProviders` is intentionally empty — the auth
 * server is email/password only (no OAuth providers configured).
 */
export function Providers({
  children,
  basePaths,
}: {
  children: ReactNode
  basePaths?: Partial<BasePaths>
}) {
  const router = useRouter()
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider
        authClient={authClient}
        // Demo dashboard — the real account landing (settings pages) is a
        // follow-up; `?redirectTo=` on the sign-in URL overrides this.
        redirectTo="/dashboard"
        navigate={({ to, replace }) =>
          replace ? router.replace(to) : router.push(to)
        }
        plugins={[usernamePlugin(), deleteUserPlugin(), adminPlugin()]}
        Link={Link}
        basePaths={basePaths}
      >
        {children}

        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  )
}