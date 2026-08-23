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
import {
  lastLoginMethodPlugin,
  usernamePlugin,
} from "@better-auth-ui/core/plugins";
import { getAuthLocalization } from "@/lib/auth-localization";
import type { Locale } from "@/i18n/config";

/**
 * Client provider tree for the auth pages (`/[lang]/auth/*`). Mounted by the
 * `[lang]/auth/layout.tsx` server layout, which passes the locale-scoped
 * `basePaths` so the Better Auth UI views link to the right locale (e.g.
 * `/th/auth/sign-up`). Social providers are optional: the auth server
 * registers Google / LINE only when their env credentials are set
 * (src/lib/auth.ts), and the vendored views render the matching buttons
 * automatically from `useAuth().socialProviders`.
 */
export function Providers({
  children,
  basePaths,
  lang,
}: {
  children: ReactNode
  basePaths?: Partial<BasePaths>
  lang?: Locale
}) {
  const router = useRouter()
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider
        authClient={authClient}
        // Localize the vendored auth views (sign-in, sign-up, settings…) —
        // Thai overrides are deep-merged over the English defaults.
        localization={lang ? getAuthLocalization(lang) : undefined}
        // Demo dashboard — the real account landing (settings pages) is a
        // follow-up; `?redirectTo=` on the sign-in URL overrides this.
        redirectTo={`${lang}/dashboard`}
        navigate={({ to, replace }) =>
          replace ? router.replace(to) : router.push(to)
        }
        plugins={[
          usernamePlugin(
            lang === "th"
              ? {
                  localization: {
                    username: "ชื่อผู้ใช้",
                    usernamePlaceholder: "ชื่อผู้ใช้",
                    usernameOrEmailPlaceholder: "ชื่อผู้ใช้หรืออีเมล",
                    usernameAvailable: "ชื่อผู้ใช้ใช้งานได้",
                    usernameTaken: "ชื่อผู้ใช้ถูกใช้แล้ว กรุณาใช้ชื่ออื่น",
                    displayUsername: "ชื่อที่แสดง",
                    displayUsernamePlaceholder: "ชื่อที่แสดง",
                  },
                }
              : undefined,
          ),
          deleteUserPlugin(),
          adminPlugin(),
          // Powers the "last used" badge on the sign-in view — pairs with
          // `lastLoginMethod()` (server) and `lastLoginMethodClient()` (client).
          lastLoginMethodPlugin({
            localization:
              lang === "th"
                ? { lastUsed: "ใช้ล่าสุด", lastUsedShort: "ล่าสุด" }
                : { lastUsed: "Last used", lastUsedShort: "Last" },
          }),
        ]}
        Link={Link}
        basePaths={basePaths}
      >
        {children}

        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  )
}