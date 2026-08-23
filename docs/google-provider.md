# 🔐 Google Provider — Better Auth Setup & Usage

> Adapted from the Better Auth "Google" provider guide to this repo's setup.
> Google social sign-in runs through Better Auth (`src/lib/auth.ts`) with a
> **single callback**: `<site>/api/auth/callback/google`.

## Step 1 — Get your Google credentials

Create a project in the [Google Cloud Console](https://console.cloud.google.com/apis/dashboard)
and create **Credentials → OAuth client ID → Web application**.

In **Authorized redirect URIs**, add the callback (for local development):

* `http://localhost:3000/api/auth/callback/google`

For production, replace the origin with your application domain, e.g.
`https://example.com/api/auth/callback/google`. If you change the base path
of the auth routes, update the redirect URI accordingly.

> **`redirect_uri_mismatch` is the most common failure.** Every URI listed
> here must exactly match a callback the app constructs. See Step 2 for how
> the app builds those URLs.

Copy the **Client ID** and **Client Secret** into your environment:

```dotenv
# .env (see .env.example — already documented)
GOOGLE_CLIENT_ID=xxxxxxxxxxxx-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx
```

## Step 2 — Configure the provider

The provider lives in `src/lib/auth.ts` (the Better Auth server instance).
Credentials are read into module constants at the top of the file:

```ts
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
```

…and the provider is registered only when **both** are set, so
email/password-only demo and dev setups keep working:

```ts
socialProviders: {
  ...(googleClientId && googleClientSecret
    ? {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
      },
    }
    : {}),
},
```

> **Important: `baseURL`.** Better Auth uses `baseURL` to build the OAuth
> callback URL sent to Google. This repo already wires
> `baseURL: process.env.BETTER_AUTH_URL` (see `src/lib/auth.ts`), so set
> `BETTER_AUTH_URL` in your `.env`:
>
> ```dotenv
> BETTER_AUTH_URL=http://localhost:3000   # dev
> BETTER_AUTH_URL=https://your-domain.com # production
> ```
>
> Without it the callback may default to `localhost`, causing
> `redirect_uri_mismatch` in production.

The auth views render the "Continue with Google" button automatically from
`useAuth().socialProviders` — no component changes needed.

## Sign In with Google

The client is the shared `authClient` from `src/lib/auth-client.ts`:

```ts
import { authClient } from "@/lib/auth-client";

const signIn = async () => {
  const data = await authClient.signIn.social({
    provider: "google",
  });
};
```

## Sign In with Google Using an ID Token

Useful when you already have the Google ID Token on the client (e.g. from the
Google Sign-In SDK) and want to authenticate against the server directly.

> If an ID token is provided, no redirection happens — the user is signed in
> directly.

```ts
const data = await authClient.signIn.social({
  provider: "google",
  idToken: {
    token: /* Google ID Token */,
    accessToken: /* Google Access Token */,
  },
});
```

> Google One Tap is available via the Better Auth [One Tap
> plugin](https://www.better-auth.com/docs/plugins/one-tap) if you want it.

## Cross-Platform Sign In (Web, iOS, Android)

Google issues a separate Client ID per platform in the same Google Cloud
project. Pass an array to `clientId` to accept ID tokens from any of them:

```ts
socialProviders: {
  google: {
    clientId: [
      process.env.GOOGLE_WEB_CLIENT_ID as string,
      process.env.GOOGLE_IOS_CLIENT_ID as string,
      process.env.GOOGLE_ANDROID_CLIENT_ID as string,
    ],
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  },
}
```

The mobile app signs in with the native Google SDK and forwards the ID token:

```ts
const { idToken, accessToken } = await GoogleSignin.signIn();

await authClient.signIn.social({
  provider: "google",
  idToken: { token: idToken, accessToken },
});
```

> The array only expands **ID-token audience verification**. The
> authorization-code flow still uses the first entry paired with the single
> `clientSecret` and `redirectURI`, so those cannot vary per platform within
> one provider block.

## Restrict Sign-In to a Google Workspace Domain

Set `hd` on the provider to require a verified Google Workspace hosted-domain
claim. Google also receives this as an account-selection hint, but Better Auth
enforces the returned ID token / profile claim:

```ts
socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    hd: "company.com",
  },
}
```

Set `hd: "*"` to allow any Google Workspace hosted domain. Tokens with no `hd`
claim are rejected whenever `hd` is configured.

> **Warning:** a custom `getUserInfo` callback replaces Google's built-in
> callback-path `hd` check — validate the claim from a trusted provider
> response and return `null` when it is missing or does not match. Direct
> ID-token sign-in follows the ID-token verification path, while Google One
> Tap enforces the configured `hd` separately.

## Always Ask to Select an Account

```ts
socialProviders: {
  google: {
    prompt: "select_account",
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  },
}
```

## Requesting Additional Google Scopes

Request extra scopes (Drive, Gmail, …) after sign-up via `linkSocial` with the
same provider:

```ts
import { authClient } from "@/lib/auth-client";

const requestGoogleDriveAccess = async () => {
  await authClient.linkSocial({
    provider: "google",
    scopes: ["https://www.googleapis.com/auth/drive.file"],
  });
};
```

This triggers a new OAuth flow for the additional scopes; after completion the
new scope is stored and the access token covers the requested Google APIs.

> Requires Better Auth ≥ 1.2.7 to avoid "Social account already linked" errors
> when requesting additional scopes from the same provider (this repo is on
> `better-auth ^1.6.27`).

## Disable Incremental Authorization

By default Better Auth sends `include_granted_scopes=true` so newly issued
access tokens cover prior grants too. Set `includeGrantedScopes: false` if
each OAuth flow should request only its own scopes:

```ts
socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    includeGrantedScopes: false,
  },
}
```

Call-time `additionalParams.include_granted_scopes` overrides this provider
default for a single flow (general OAuth parameter precedence).

See Google's [Incremental authorization](https://developers.google.com/identity/protocols/oauth2/web-server#incrementalAuth)
docs for the underlying parameter behavior.

## Always Get a Refresh Token

Google only issues a refresh token the first time a user consents. To always
get one, combine `accessType: "offline"` with
`prompt: "select_account consent"`:

```ts
socialProviders: {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    accessType: "offline",
    prompt: "select_account consent",
  },
}
```

> **Revoking access:** a user who already authorized the app must revoke your
> app's access in their Google account settings, then re-authorize, to get a
> new refresh token.

## Restricting a Single Request to a Workspace Domain

Forward `hd` per request (mirrors Google's `hd` authorization-URL parameter,
resolved per call):

```ts
await authClient.signIn.social({
  provider: "google",
  additionalParams: { hd: "example.com" },
});
```

You can also set `hd` at the provider-config level if the restriction is
static for your application (see above).

## Related files

* `src/lib/auth.ts` — Better Auth server config (`socialProviders`)
* `src/lib/auth-client.ts` — shared client (`authClient`)
* `.env.example` — documented env vars and callback
