"use client";

import { useState } from "react";
import { LogIn, LogOut, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";

import { signIn, signOut, useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { siteUrl } from "@/lib/nav-url";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/request";

/**
 * Admin sign-in form (Better Auth). Submits email+password through the shared
 * `authClient` (single instance — see src/lib/auth-client.ts), then pushes
 * the browser to /admin. Also shows the current session with a sign-out
 * button once authenticated (e.g. after a failed role check).
 */
export function LoginForm({
  dict,
  lang,
}: {
  dict: Dictionary;
  lang: Locale;
}) {
  const router = useRouter();
  const t = dict.admin.login;
  const { data: session } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await signIn.email({ email, password });
      if (result.error) {
        setError(result.error?.message ?? t.errorLabel);
        setSubmitting(false);
        return;
      }
      // Session cookie is set — the admin layout guard will redirect here
      // again if the account lacks the admin role.
      router.push(siteUrl("/admin", lang));
      router.refresh();
    } catch {
      setError(t.errorLabel);
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.refresh();
  }

  return (
    <Card>
      <CardContent className="pt-6">
        {session?.user ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t.signedInAs.replace("{email}", session.user.email ?? "")}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleSignOut()}
              className="h-11 rounded-full"
            >
              <LogOut data-icon="inline-start" aria-hidden />
              {t.signOutLabel}
            </Button>
          </div>
        ) : (
          <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                {t.emailLabel}
              </span>
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-10"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-muted-foreground">
                {t.passwordLabel}
              </span>
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-10"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
              >
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="h-11 w-full rounded-full bg-gold px-6 text-navy shadow-lg shadow-gold/20 hover:bg-gold/90"
            >
              <LogIn data-icon="inline-start" aria-hidden />
              {submitting ? t.submittingLabel : t.submitLabel}
            </Button>
          </form>
        )}

        <p className="mt-4 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-xs leading-relaxed text-gold-foreground dark:text-gold">
          {t.demoHint}
        </p>
      </CardContent>
    </Card>
  );
}
