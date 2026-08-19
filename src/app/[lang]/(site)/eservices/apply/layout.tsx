import { redirect } from "next/navigation";
import { getLocale } from "@/i18n/request";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

/**
 * Login-required layout for the e-service application pages.
 * Citizens must sign in before submitting a form — this blocks
 * bots and unauthenticated visitors at the layout level.
 */
export default async function EServiceApplyLayout({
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
      redirect(
        `/${currentLang}/auth/sign-in?redirectTo=${encodeURIComponent(`/${currentLang}/eservices`)}`,
      );
    }
  } catch {
    redirect(
      `/${currentLang}/auth/sign-in?redirectTo=${encodeURIComponent(`/${currentLang}/eservices`)}`,
    );
  }

  return <>{children}</>;
}
