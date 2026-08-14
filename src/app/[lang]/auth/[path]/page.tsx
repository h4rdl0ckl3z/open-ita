import { viewPaths } from "@better-auth-ui/core";
import { notFound } from "next/navigation";

import { Auth } from "@/components/auth/auth";
import { getDictionary } from "@/i18n/request";

/**
 * Views that have a dictionary block (eyebrow/title/subtitle) rendered above
 * the auth card. Views without an entry (forgot-password, verify-email, …)
 * keep just the shared eyebrow from the layout.
 */
const DICT_VIEWS = {
  "sign-in": "signIn",
  "sign-up": "signUp",
  "sign-out": "signOut",
} as const;

export default async function AuthPage({
  params,
}: {
  params: Promise<{
    path: string;
  }>;
}) {
  const { path } = await params;

  if (!Object.values(viewPaths.auth).includes(path)) {
    notFound();
  }

  const dict = await getDictionary();
  const viewKey = DICT_VIEWS[path as keyof typeof DICT_VIEWS];

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {dict.auth.eyebrow}
        </p>
        {viewKey && (
          <>
            <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight text-foreground">
              {dict.auth[viewKey].title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {dict.auth[viewKey].subtitle}
            </p>
          </>
        )}
      </div>

      <Auth path={path} />
    </div>
  );
}
