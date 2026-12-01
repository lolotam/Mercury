# Mercury International Co. website: Next.js + Payload CMS + SQLite in one image.
#
#   docker build -t mercury-website .
#   docker run -p 3000:3000 -e PAYLOAD_SECRET=... -v mercury-data:/app/data -v mercury-media:/app/media mercury-website
#
# The SQLite database lives in /app/data and uploaded media in /app/media.
# Mount both as volumes, or the content is lost when the container is replaced.

FROM node:22.23.5-alpine AS base
# libc6-compat lets prebuilt native modules (sharp, libsql) load on Alpine.
RUN apk add --no-cache libc6-compat
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV NEXT_TELEMETRY_DISABLED=1
# The pnpm version comes from the "packageManager" field in package.json.
RUN corepack enable

# ---- Dependencies ----
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

# ---- Build ----
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Placeholder values so the config loads during the build; they exist for this one
# command only. Nothing is written to this database: every page is rendered per
# request, not at build time.
RUN PAYLOAD_SECRET=build-time-placeholder DATABASE_URL=file:/tmp/build.db pnpm build

# ---- Runtime ----
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL=file:/app/data/mercury.db
ENV MEDIA_DIR=/app/media
ENV SEED_ASSETS_DIR=/app/seed-assets

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs \
  && mkdir -p /app/data /app/media \
  && chown -R nextjs:nodejs /app/data /app/media

COPY --from=builder /app/public ./public
# The standalone output is a self-contained server with only the files it needs.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Partner logos used to fill an empty database on first start.
COPY --from=builder /app/seed-assets ./seed-assets

USER nextjs
EXPOSE 3000
VOLUME ["/app/data", "/app/media"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO /dev/null http://127.0.0.1:3000/en || exit 1

CMD ["node", "server.js"]
