import Link from "next/link";
import { FileQuestion, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getDictionary, getLocale } from "@/i18n/request";
import { navUrl } from "@/lib/nav-url";

export default async function NotFound() {
  const [dict, lang] = await Promise.all([getDictionary(), getLocale()]);

  return (
    <div className="flex h-full min-h-[70vh] flex-col items-center justify-center bg-background px-4 py-24">
        <span className="inline-flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <FileQuestion className="size-8" aria-hidden />
        </span>
        <p className="mt-6 font-heading text-6xl font-bold text-primary">
          404
        </p>
        <h1 className="mt-3 font-heading text-2xl font-bold text-foreground">
          {dict.common.notFoundTitle}
        </h1>
        <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-muted-foreground">
          {dict.common.notFoundDesc}
        </p>
        <Button asChild className="mt-8">
          <Link href={navUrl("home", lang)}>
            <Home data-icon="inline-start" aria-hidden />
            {dict.nav.home}
          </Link>
        </Button>
    </div>
  );
}
