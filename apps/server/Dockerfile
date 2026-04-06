# # ── Stage 1: build ───────────────────────────────────────────────────────────
# FROM node:24-alpine AS builder

# # RUN corepack enable && corepack prepare pnpm@10.26.0 --activate
# RUN npm install -g pnpm

# WORKDIR /app

# # Copy workspace manifests first for better layer caching
# COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
# COPY packages/ ./packages/
# COPY apps/server/package.* ./apps/server/
# COPY apps/server/tsconfig.* ./apps/server/

# # Install all deps (needed for workspace resolution)
# RUN pnpm install --frozen-lockfile 


# # Copy server source
# COPY apps/server/ ./app/server/

# # Build shared package first so its dist/ exists for the server build
# RUN pnpm --filter @ft_transcendence/shared build


# # Build the NestJS app
# RUN pnpm --filter server build


# # ── Stage 2: production ───────────────────────────────────────────────────────
# FROM node:24-alpine AS production

# # RUN corepack enable && corepack prepare pnpm@10.26.0 --activate
# RUN npm install -g pnpm

# WORKDIR /app

# # Copy workspace manifests
# COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
# COPY packages/ ./packages/
# COPY apps/server/package.* ./apps/server/

# # Install production deps only
# RUN pnpm install --frozen-lockfile --prod

# # Copy compiled output from builder
# COPY --from=builder /app/apps/server/dist ./apps/server/dist
# # Copy shared package dist so the workspace symlink resolves at runtime
# COPY --from=builder /app/packages/shared/dist ./packages/shared/dist

# EXPOSE 3000

# ENV NODE_ENV=production

# CMD ["node", "apps/server/dist/main"]

# ── Stage 1: Pruner ────────────────────────────────────────────────────────────
FROM node:24-alpine AS builder

# Install Corepack to manage pnpm version
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Copy the full repo so turbo can analyse the workspace graph
COPY . .

# Prune monorepo to include only the server app + its dependencies
# (turbo prune does not require deps to be installed first)
RUN pnpm dlx turbo prune server --docker

# ── Stage 2: Installer ────────────────────────────────────────────────────────
FROM node:24-alpine AS installer

RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app

# Copy pruned dependency manifests
COPY --from=builder /app/out/json/ . 
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=builder /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY --from=builder /app/turbo.json ./turbo.json

# Install only needed dependencies
RUN pnpm install --frozen-lockfile

# ── Stage 3: Builder Stage / Compile ──────────────────────────────────────────
FROM node:24-alpine AS build-stage

WORKDIR /app
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copy installed dependencies + pruned source code
COPY --from=installer /app/ .
COPY --from=builder /app/out/full/ .

# Build only API app + its dependencies
RUN pnpm turbo run build --filter=server...

# ── Stage 4: Runner / Production ─────────────────────────────────────────────
FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
EXPOSE 3000

# Copy built API + dependencies
COPY --from=build-stage /app/ .

# Start the NestJS API
CMD ["node", "apps/server/dist/main.js"]