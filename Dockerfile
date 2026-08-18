# OpenITA — production image (Next.js default output; runs `next start`).
# Build + run the whole stack with:  docker compose up -d --build app
# (compose also starts the self-hosted MinIO CDN + Postgres — see docker-compose.yml).
#
# The image deliberately does NOT depend on `output: "standalone"` in
# next.config.ts: that line is currently commented out (Vercel deploy), so the
# standalone bundle no longer exists. The runner runs the standard Next server
# (`next start`), which works in any output mode.
#
# Build context is the repo root so both open-ita/ and open-ita-eservices/
# are available. Paths below are relative to root.

# ---- deps: install production + dev dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY open-ita/package.json open-ita/package-lock.json ./
RUN npm ci

# ---- builder: compile the standalone server + static assets ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY open-ita/ ./
# Vendor open-ita-client from the sibling eservices workspace.
COPY open-ita-eservices/clients/open-ita/ ./node_modules/open-ita-client/
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_VAPID_PUBLIC_KEY=${NEXT_PUBLIC_VAPID_PUBLIC_KEY:-}
# DEMO_MODE=true at build time so Next.js prerender uses mock data
# instead of querying a database that doesn't exist yet.
# The runtime compose override sets DEMO_MODE=false.
ENV DEMO_MODE=true
# Public env vars are inlined at build time — pass any others you need via
# `docker compose build --build-arg NEXT_PUBLIC_...=...`.
RUN npm run build

# ---- migrator: apply migrations + seed (full source + dev deps, no build) ----
# Used by the compose `migrate` one-shot service, which runs AFTER the DB is
# healthy and BEFORE the app starts (see docker-compose.yml).
FROM node:22-alpine AS migrator
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY open-ita/ ./
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENTRYPOINT ["sh", "-c", "npx drizzle-kit migrate && npx tsx src/db/seed/index.ts"]

# ---- runner: the standard Next.js server (output mode-agnostic) ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# `next start` needs the full runtime (unlike the old standalone bundle):
# node_modules, the compiled app, package.json, and the framework config.
# next.config.ts resolves `@/lib/config` via tsconfig paths, so the module it
# actually loads (src/lib/config.ts) and tsconfig.json ship too.
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/src/lib/config.ts ./src/lib/config.ts
# Public assets (fonts, images, icons, service worker).
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs
EXPOSE 3000

# NEXT_SERVER_ACTIONS_ENCRYPTION_KEY is a runtime secret (keeps Server Action
# references decryptable across restarts / instances) — inject it via docker
# compose / your runtime env, don't bake it into the image. See docker-compose.yml.

CMD ["node_modules/.bin/next", "start", "-p", "3000"]
