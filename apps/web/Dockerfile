# ── Stage 1: dependencies ─────────────────────────────────────────────────────
FROM node:20-alpine AS deps

RUN corepack enable && corepack prepare pnpm@10.26.0 --activate

WORKDIR /app

# Workspace manifests for cache-efficient install
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/ ./packages/
COPY apps/web/package.json ./apps/web/

RUN pnpm install --frozen-lockfile


# ── Stage 2: build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@10.26.0 --activate

WORKDIR /app

# Reinstall from scratch using lock file (needed for Turbopack symlink resolution)
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/ ./packages/
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile

# Copy web source
COPY apps/web/ ./apps/web/

# Build args baked into the Next.js production bundle
ARG NEXT_PUBLIC_SERVER_URL=http://localhost:3000
ARG NEXT_PUBLIC_SOCKET_SERVER=http://localhost:3000
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
ENV NEXT_PUBLIC_SOCKET_SERVER=$NEXT_PUBLIC_SOCKET_SERVER

# Build shared package first so its dist/ exists for the web build
RUN pnpm --filter @ft_transcendence/shared build

# Run next build from the monorepo root so Turbopack can
# resolve pnpm symlinks (which live under /app/node_modules/.pnpm)
RUN pnpm --filter web build


# ── Stage 3: production ───────────────────────────────────────────────────────
FROM node:20-alpine AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Next.js standalone output is self-contained
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/apps/web/public ./apps/web/public

EXPOSE 3001

# The standalone server.js mirrors the monorepo path
CMD ["node", "apps/web/server.js"]
