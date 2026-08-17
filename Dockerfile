# OpenITA — production image (Next.js `output: "standalone"`).
# Build + run the whole stack with:  docker compose up -d --build app
# (compose also starts the self-hosted MinIO CDN + Postgres — see docker-compose.yml).

# ---- deps: install production + dev dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- builder: compile the standalone server + static assets ----
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_VAPID_PUBLIC_KEY=${NEXT_PUBLIC_VAPID_PUBLIC_KEY:-}
# Public env vars are inlined at build time — pass any others you need via
# `docker compose build --build-arg NEXT_PUBLIC_...=...`.
RUN npm run build

# ---- migrator: apply migrations + seed (full source + dev deps, no build) ----
# Used by the compose `migrate` one-shot service, which runs AFTER the DB is
# healthy and BEFORE the app starts (see docker-compose.yml).
FROM node:22-alpine AS migrator
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENTRYPOINT ["sh", "-c", "npx drizzle-kit migrate && npx tsx src/db/seed/index.ts"]

# ---- runner: minimal image with just the standalone server ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

# Public assets (fonts, images, icons, service worker).
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
# The self-contained server + traced node_modules.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Static chunks referenced by the server.
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# NEXT_SERVER_ACTIONS_ENCRYPTION_KEY is a runtime secret (keeps Server Action
# references decryptable across restarts / instances) — inject it via docker
# compose / your runtime env, don't bake it into the image. See docker-compose.yml.

CMD ["node", "server.js"]
