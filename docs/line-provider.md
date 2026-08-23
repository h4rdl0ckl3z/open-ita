# 💬 LINE Provider — Better Auth Setup & Usage

> Adapted from the Better Auth "LINE" provider guide to this repo's setup.
> LINE social sign-in runs through Better Auth (`src/lib/auth.ts`) with a
> **single channel** whose callback is `<site>/api/auth/callback/line`.

## Step 1 — Get your LINE credentials

1. Create a channel in the [LINE Developers Console](https://developers.line.biz/console/).
2. Note your **Channel ID** (this is the OAuth `client_id`) and **Channel secret**
   (`client_secret`).
3. In the channel settings → **LINE Login**, add your Redirect URI:
   `http://localhost:3000/api/auth/callback/line` for local development
   (use your production origin, e.g. `https://example.com/api/auth/callback/line`, in prod).
4. Enable the required scopes — at least `openid`; add `profile`, `email` if
   you need name, avatar, or email. (`email` requires LINE's approval.)

Copy the credentials into your environment:

```dotenv
# .env (see .env.example — already documented)
LINE_CLIENT_ID=1234567890
LINE_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> See the [LINE Login v2.1 reference](https://developers.line.biz/en/reference/line-login/#issue-access-token)
> for details.

## Step 2 — Configure the provider

The provider lives in `src/lib/auth.ts`. Credentials are read into module
constants at the top of the file:

```ts
const lineClientId = process.env.LINE_CLIENT_ID;
const lineClientSecret = process.env.LINE_CLIENT_SECRET;
```

…and the provider is registered only when **both** are set, so
email/password-only demo and dev setups keep working:

```ts
socialProviders: {
  ...(lineClientId && lineClientSecret
    ? {
      line: {
        clientId: lineClientId,
        clientSecret: lineClientSecret,
      },
    }
    : {}),
},
```

Optional provider options (uncomment as needed):

```ts
line: {
  clientId: lineClientId,
  clientSecret: lineClientSecret,
  // redirectURI: "https://your.app/api/auth/callback/line", // custom redirect URI (must match the channel's registered URI)
  // scope: ["custom"],                                      // additional scopes
  // disableDefaultScope: true,                              // replace default scopes [`openid`, `profile`, `email`]
},
```

> **Important: `baseURL`.** Better Auth uses `baseURL` to build the OAuth
> callback URL sent to LINE. This repo already wires
> `baseURL: process.env.BETTER_AUTH_URL` (see `src/lib/auth.ts`), so set
> `BETTER_AUTH_URL` in your `.env`:
>
> ```dotenv
> BETTER_AUTH_URL=http://localhost:3000   # dev
> BETTER_AUTH_URL=https://your-domain.com # production
> ```

The auth views render the "Login with LINE" button automatically from
`useAuth().socialProviders` — no component changes needed.

## Sign In with LINE

The client is the shared `authClient` from `src/lib/auth-client.ts`:

```ts
import { authClient } from "@/lib/auth-client";

async function signInWithLINE() {
  const res = await authClient.signIn.social({ provider: "line" });
}
```

## Sign In with LINE Using an ID Token

If you obtain the LINE ID token on the client (e.g. from the LINE Login SDK),
you can sign in directly without redirection:

```ts
await authClient.signIn.social({
  provider: "line",
  idToken: {
    token: "<LINE_ID_TOKEN>",
    accessToken: "<LINE_ACCESS_TOKEN>",
  },
});
```

## Notes

* Default scopes are `openid profile email`. Adjust via the provider options
  above if your channel needs different scopes.
* The redirect URI must **exactly match** the value registered in the LINE
  Developers Console — LINE is strict about this.
* LINE ID-token verification uses the official endpoint and checks the
  audience (and optional nonce) per spec.

Designing a login button? Follow LINE's button
[guidelines](https://developers.line.biz/en/docs/line-login/login-button/).

## Multi-Channel Support (multiple countries)

LINE requires separate OAuth channels per country (Japan, Thailand, Taiwan,
etc.), each with its own `clientId`/`clientSecret`. The standard
`socialProviders.line` config only supports a single channel.

To support multiple countries, use the Better Auth
[Generic OAuth plugin](https://www.better-auth.com/docs/plugins/generic-oauth)
with the `line()` helper, giving each channel its own `providerId`:

```ts
import { betterAuth } from "better-auth";
import { genericOAuth, line } from "better-auth/plugins";

export const auth = betterAuth({
  plugins: [
    genericOAuth({
      config: [
        // Japan channel
        line({
          providerId: "line-jp",
          clientId: process.env.LINE_JP_CLIENT_ID,
          clientSecret: process.env.LINE_JP_CLIENT_SECRET,
        }),
        // Thailand channel
        line({
          providerId: "line-th",
          clientId: process.env.LINE_TH_CLIENT_ID,
          clientSecret: process.env.LINE_TH_CLIENT_SECRET,
        }),
        // Taiwan channel
        line({
          providerId: "line-tw",
          clientId: process.env.LINE_TW_CLIENT_ID,
          clientSecret: process.env.LINE_TW_CLIENT_SECRET,
        }),
      ],
    }),
  ],
});
```

Then sign in with the appropriate `providerId`:

```ts
// Sign in with Japan channel
await authClient.signIn.social({ provider: "line-jp" });

// Sign in with Thailand channel
await authClient.signIn.social({ provider: "line-th" });
```

> Not wired up in this repo yet — if you need multi-country LINE login, this
> is the pattern to add. For a Thailand-only deployment the single
> `socialProviders.line` channel above is sufficient.

## Related files

* `src/lib/auth.ts` — Better Auth server config (`socialProviders`)
* `src/lib/auth-client.ts` — shared client (`authClient`)
* `.env.example` — documented env vars and callback
