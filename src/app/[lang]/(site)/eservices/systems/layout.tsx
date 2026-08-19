import { redirect } from "next/navigation";
import { getLocale } from "@/i18n/request";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Login-required layout for the e-service systems catalog and detail pages.
 * All e-service actions require authentication — this blocks bots and
 * unauthenticated visitors at the layout level before any page renders.
 *
 * The sign-in page supports Google and LINE OAuth for easy login.
 */
export default async function EServiceSystemsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const currentLang = await getLocale();

  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      redirect(`/${currentLang}/auth/sign-in?redirectTo=${encodeURIComponent(`/${currentLang}/eservices/systems`)}`);
    }
  } catch {
    // Session check failed (missing cookie, DB down, etc.) — redirect to sign-in
    redirect(`/${currentLang}/auth/sign-in?redirectTo=${encodeURIComponent(`/${currentLang}/eservices/systems`)}`);
  }

  return <>{children}</>;
}
