Yes. I searched the **English Markdown documentation** for Better Auth UI's Next.js integration.

The current official English docs are:

* [Better Auth UI — Next.js Integration](https://better-auth-ui.com/docs/shadcn/integrations/nextjs?utm_source=chatgpt.com) 
* [Better Auth UI — shadcn/ui Quick Start](https://better-auth-ui.com/docs/shadcn?utm_source=chatgpt.com) 
* [Better Auth UI — Introduction](https://better-auth-ui.com/docs?utm_source=chatgpt.com) 

For your questions, I'll use the **current English docs**, especially the Next.js App Router documentation. The current integration covers:

1. `QueryClient` with the Next.js SSR pattern
2. `AuthProvider`
3. `QueryClientProvider`
4. `app/layout.tsx`
5. `app/auth/[path]/page.tsx`
6. `app/settings/[path]/page.tsx`
7. Server-side authentication with `ensureSession`
8. `HydrationBoundary`
9. `useAuthenticate` for reactive/client-side protection
10. shadcn/ui components such as `Auth`, `Settings`, and `UserButton` ([Better Auth UI][1])

One important current detail: the docs use **Next.js App Router's async `params`**:

```ts
export default async function AuthPage({
  params,
}: {
  params: Promise<{
    path: string;
  }>;
}) {
  const { path } = await params;
}
```

and validate the route against `viewPaths.auth` before rendering `<Auth path={path} />`. ([Better Auth UI][1])

So you can ask me questions based specifically on the **English `.md` documentation**, and I’ll keep the answer aligned with the current docs rather than older Better Auth UI examples.

[1]: https://better-auth-ui.com/docs/shadcn/integrations/nextjs?utm_source=chatgpt.com "Better Auth UI"
