# ── Stage 1: build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@10.26.0 --activate

WORKDIR /app

# Copy workspace manifests first for better layer caching
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/ ./packages/
COPY apps/server/package.json ./apps/server/

# Install all deps (needed for workspace resolution)
RUN pnpm install --frozen-lockfile

# Copy server source
COPY apps/server/ ./apps/server/

# Build shared package first so its dist/ exists for the server build
RUN pnpm --filter @ft_transcendence/shared build

# Build the NestJS app
RUN pnpm --filter server build


# ── Stage 2: production ───────────────────────────────────────────────────────
FROM node:20-alpine AS production

RUN corepack enable && corepack prepare pnpm@10.26.0 --activate

WORKDIR /app

# Copy workspace manifests
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/ ./packages/
COPY apps/server/package.json ./apps/server/

# Install production deps only
RUN pnpm install --frozen-lockfile --prod

# Copy compiled output from builder
COPY --from=builder /app/apps/server/dist ./apps/server/dist
# Copy shared package dist so the workspace symlink resolves at runtime
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

EXPOSE 3000

ENV NODE_ENV=production

CMD ["node", "apps/server/dist/main"]
