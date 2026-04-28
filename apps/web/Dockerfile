# Must match root package.json "packageManager" so Corepack does not re-fetch at pnpm run time.
ARG PNPM_VERSION=10.26.0

# ── Stage 1: Pruner ────────────────────────────────────────────────────────────
FROM node:24-alpine AS builder

ARG PNPM_VERSION=10.26.0
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate

WORKDIR /app

# Copy the full repo so turbo can analyse the workspace graph
COPY . .

# Prune monorepo to include only the web app + its dependencies
RUN pnpm dlx turbo prune web --docker

# ── Stage 2: Installer ────────────────────────────────────────────────────────
FROM node:24-alpine AS installer

ARG PNPM_VERSION=10.26.0
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate
WORKDIR /app

# Copy pruned dependency manifests
COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /app/turbo.json ./turbo.json

# Install only needed dependencies
# --no-frozen-lockfile: turbo prune produces a pruned lockfile that can be
# missing transitive dependency entries; let pnpm resolve them at build time.
RUN pnpm install --no-frozen-lockfile

# ── Stage 3: Builder Stage / Compile ──────────────────────────────────────────
FROM node:24-alpine AS build-stage

WORKDIR /app
ARG PNPM_VERSION=10.26.0
RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate

# Build args baked into the Next.js production bundle.
# Values are injected by docker-compose from the root .env file.
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_SOCKET_SERVER
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SOCKET_SERVER=$NEXT_PUBLIC_SOCKET_SERVER

# Copy installed dependencies + pruned source code
COPY --from=installer /app/ .
COPY --from=builder /app/out/full/ .

# Build only web app + its dependencies
RUN pnpm turbo run build --filter=web...

# ── Stage 4: Runner / Production ─────────────────────────────────────────────
FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001

# Next.js standalone output is self-contained
COPY --from=build-stage /app/apps/web/.next/standalone ./
COPY --from=build-stage /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build-stage /app/apps/web/public ./apps/web/public

# The standalone server.js mirrors the monorepo path
CMD ["node", "apps/web/server.js"]
