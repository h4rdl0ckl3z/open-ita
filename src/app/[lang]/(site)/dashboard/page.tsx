import { ensureSession } from "@better-auth-ui/react/server"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { headers } from "next/headers"
import Link from "next/link"
import { lang } from "next/root-params"
import { notFound, redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { isLocale } from "@/i18n/config"
import { authUrl, siteUrl } from "@/lib/nav-url"
import { getQueryClient } from "@/lib/query-client"

export default async function Dashboard() {
  const currentLang = await lang()
  if (!isLocale(currentLang)) notFound()

  const queryClient = getQueryClient()

  const session = await ensureSession(queryClient, auth, {
    headers: await headers()
  })

  if (!session) {
    redirect(
      `${authUrl(currentLang, "sign-in")}?redirectTo=${encodeURIComponent(
        siteUrl("/auth/sign-in", currentLang)
      )}`
    )
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex flex-col items-center my-auto">
        <h1 className="text-2xl">Hello, {session.user.email}</h1>

        <Link href={authUrl(currentLang, "sign-out")}>Sign Out</Link>
      </div>
    </HydrationBoundary>
  )
}