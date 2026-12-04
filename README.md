# ft_transcendence

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

## Table of Contents

- [Description](#description)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Development](#development)
- [Database](#database)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Docker and Deployment](#docker-and-deployment)
- [Scripts](#scripts)
- [Troubleshooting](#troubleshooting)
- [Resources](#resources)

## Description

**ft_transcendence** is a full-stack real-time multiplayer gaming platform. It provides user authentication, social features, matchmaking, live chat, achievements, notifications, profiles, and two playable games:

- Football with real-time movement, rooms, team matchmaking, power-ups, and spectating
- Exploding Kittens with turn-based card actions and room synchronization

The browser application communicates with a NestJS API through REST and Socket.IO. Nginx exposes the platform through HTTPS and routes browser traffic to the frontend, backend, and WebSocket endpoints.

## Features

- Register and sign in with email and password
- Optional Google OAuth authentication
- JWT-protected API routes and HTTP-only session cookies
- Two-factor authentication with TOTP
- Real-time friends, invitations, chat, and notifications
- Live matchmaking and private or public game rooms
- Football and Exploding Kittens gameplay
- Match spectating and game history
- Player profiles, statistics, leaderboard, and achievements
- Level progression and dashboard summaries
- Privacy policy and terms of use pages
- Dockerized PostgreSQL, Next.js, NestJS, and Nginx services

## Architecture

The repository uses a pnpm and Turborepo monorepo:

```text
Browser
   |
   | HTTPS
   v
Nginx
   |-- / ----------> Next.js web application
   |-- /api/ ------> NestJS REST API
   `-- /socket.io -> Socket.IO gateways
                       |
                       v
                  PostgreSQL
```

- The frontend runs from `apps/web`
- The REST and WebSocket backend runs from `apps/server`
- Shared code is maintained in `packages/shared`
- Shared configuration is maintained in `packages/config`
- PostgreSQL stores users, friendships, conversations, matches, rooms, statistics, notifications, and achievements

## Tech Stack

### Frontend

- **Next.js 16** - React framework that provides the App Router, server rendering, routing, and production build tooling.
- **React 19** - Component-based library used to build the dashboard, profiles, games, chat, and settings interfaces.
- **TypeScript** - Adds static typing across frontend components, API responses, shared types, and application logic.
- **Tailwind CSS 4** - Utility-first CSS framework used for responsive layout, spacing, typography, and visual styling.
- **TanStack Query** - Manages server state, caching, request updates, loading states, and API data synchronization.
- **React Hook Form** - Handles form state and validation for authentication and account-management interfaces.
- **Zustand** - Provides lightweight global state management for shared frontend application state.
- **Socket.IO Client** - Maintains real-time connections for chat, matchmaking, gameplay, friends, and notifications.
- **Zod** - Defines runtime data schemas and validates structured application input.
- **Framer Motion** - Adds animated transitions and motion effects to interface elements.

### Backend

- **NestJS 11** - Modular server framework used to organize controllers, services, guards, gateways, and dependency injection.
- **TypeScript** - Provides type-safe backend models, DTOs, services, and WebSocket event handling.
- **TypeORM** - Maps TypeScript entities to PostgreSQL tables and manages database access and synchronization.
- **PostgreSQL 16** - Relational database that stores users, social connections, conversations, matches, and progression data.
- **Passport** - Authentication middleware framework that supports local, JWT, and Google OAuth strategies.
- **JWT** - Issues and verifies secure tokens used to authorize protected REST and WebSocket routes.
- **Google OAuth** - Enables optional account authentication through Google's identity provider.
- **bcrypt** - Hashes and verifies passwords before they are stored or compared.
- **otplib** - Generates and verifies TOTP codes for two-factor authentication.
- **Socket.IO** - Provides real-time bidirectional event communication for games and social features.
- **Swagger/OpenAPI** - Documents REST endpoints and exposes a JSON specification and interactive UI in development.
- **class-validator and class-transformer** - Validate incoming request data and transform it into typed DTO instances.

### Infrastructure and Tools

- **pnpm workspaces** - Manages monorepo dependencies and links the frontend, backend, and shared packages efficiently.
- **Turborepo** - Runs and caches development and build tasks across the monorepo.
- **Docker and Docker Compose** - Packages the application services and orchestrates PostgreSQL, NestJS, Next.js, and Nginx.
- **Nginx** - Terminates HTTPS and proxies browser traffic to the frontend, REST API, and Socket.IO server.
- **HTTPS certificates** - Encrypt local development traffic and provide a single secure browser-facing origin.
- **Biome** - Checks formatting and lint rules across the TypeScript monorepo.
- **Jest** - Runs unit and end-to-end tests for backend modules and services.
- **Git** - Tracks source changes and supports collaboration and version control.

## Prerequisites

- Node.js 20 or newer
- pnpm 10
- Docker Engine
- Docker Compose
- Git
- OpenSSL, if you need to generate local TLS certificates

## Installation

### Docker setup

1. Clone the repository:

   ```bash
   git clone <your-repository-url> ft_transcendence
   cd ft_transcendence
   ```

2. Create the environment file:

   ```bash
   cp .env.example .env
   ```

3. Install dependencies:

   ```bash
   pnpm install
   ```

4. Start the complete stack:

   ```bash
   docker compose up --build
   ```

5. Open the application:

   - Web application: `https://localhost:1443`
   - API through Nginx: `https://localhost:1443/api`

The Docker Compose setup publishes Nginx on host port `1443` and forwards HTTPS traffic to the web and API containers.

### Local development

Start PostgreSQL first, configure `.env` for local database access, and start the applications:

```bash
pnpm dev
```

Start one application at a time:

```bash
pnpm dev:web
pnpm dev:server
```

The local frontend starts on port `3001`, while the NestJS API starts on port `3000`.

## Configuration

Copy `.env.example` to `.env`, then update the values for your environment.

| Variable | Purpose |
| -------- | ------- |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_USER` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `DB_NAME` | PostgreSQL database name |
| `DB_SSL` | Enables PostgreSQL TLS when set appropriately |
| `JWT_SECRET` | Signing secret for JWT tokens |
| `CORS_ORIGIN` | Allowed frontend origin |
| `NEXT_PUBLIC_SERVER_URL` | Browser-facing REST API URL |
| `NEXT_PUBLIC_SOCKET_SERVER` | Browser-facing Socket.IO origin |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL |
| `FRONTEND_URL` | Frontend URL used after authentication |

### Database configuration example

```dotenv
DB_USER=ft_user
DB_PASSWORD=ft_password
DB_NAME=ft_transcendence_db
DB_SSL=false
DB_HOST=db
DB_PORT=5432
```

## Development

### Generate typed API clients

The backend generates Swagger/OpenAPI documentation from its NestJS routes and DTOs. The frontend uses that documentation to generate strongly typed TypeScript definitions, ensuring that API requests and responses follow the backend contract.

Start the API in development mode, then run the generation command:

```bash
pnpm dev:server
pnpm --filter web api:generate
```

The command reads `http://localhost:3000/docs/json` and writes the generated definitions to `apps/web/src/types/api.d.ts`. This process is powered by `openapi-typescript`.

Why generated types are used:

- **Type safety:** Catch endpoint names, paths, parameters, and response fields that do not match the backend.
- **Contract synchronization:** Frontend code reflects the current Swagger documentation after API changes.
- **Autocompletion:** TypeScript editors can suggest available routes and request properties.
- **Fewer manual definitions:** DTO changes can be reflected in the frontend without maintaining a separate hand-written API model.
- **Safer refactoring:** Adding, removing, or renaming API fields produces type errors in affected frontend code.

Swagger must be available and the NestJS server must be running before the command is executed. It is available at `/docs/json` only when `NODE_ENV=development`.

### Run tests

```bash
pnpm --filter server test
pnpm --filter server test:e2e
```

### Check code quality

```bash
pnpm check
pnpm check-types
```


## Database

### Schema overview

The TypeORM entities are grouped around users, social relationships, chat, games, matchmaking, achievements, and notifications.

| Area | Main entities |
| ---- | ------------- |
| Users | `User` |
| Social | `Friend`, `Chat`, `Message` |
| Games | `Match`, `PlayerMatchStats`, `GameRoom`, `UsersGameProfile` |
| Football | `FootballStats`, `FootballPlayersMatchStats` |
| Exploding Kittens | `ExplodingKittensResults` |
| Progression | `Achievement`, `UserAchievement` |
| Notifications | `Notification` |

TypeORM entity files are located in `apps/server/src/**/*.entity.ts` and related directories.

### Synchronization warning

The database configuration uses `synchronize: true`. This can be useful during development, but it should be disabled before a production deployment. Use explicit TypeORM migrations before deploying schema changes:

```bash
cd apps/server
pnpm typeorm migration:generate src/db/migrations/<MigrationName>
pnpm typeorm migration:run
```

## API Documentation

Swagger UI is available only while `NODE_ENV=development`:

- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs/json`

Representative API areas include:

- `/auth` - Registration, login, logout, OAuth, JWT sessions, and 2FA
- `/users` - Profiles and account management
- `/friends` - Friend requests and relationships
- `/chat` - Conversations and messages
- `/game` - Football match records and live game resources
- `/games` - Game history, leaderboards, statistics, and profiles
- `/match-making` - Matchmaking and team configuration
- `/notifications` - Notification feeds and read state
- `/achievements` - Achievement definitions and user unlocks

The API also exposes Socket.IO gateways for chat, friends, matchmaking, football, and Exploding Kittens.

## Project Structure

```text
ft_transcendence/
├── apps/
│   ├── web/                 # Next.js frontend
│   │   ├── public/
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── features/
│   │       └── providers/
│   └── server/              # NestJS backend
│       └── src/
│           ├── auth/
│           ├── users/
│           ├── friends/
│           ├── chat/
│           ├── game/
│           ├── games/
│           ├── match-making/
│           ├── notifications/
│           ├── achievements/
│           ├── explodingkittens/
│           └── db/
├── packages/
│   ├── shared/
│   └── config/
├── nginx/
├── docker-compose.yml
├── Makefile
├── package.json
└── pnpm-workspace.yaml
```

## Docker and Deployment

The Compose stack includes PostgreSQL, the NestJS API, the Next.js web application, and Nginx.

```bash
# Start the stack
docker compose up --build

# Start without rebuilding
docker compose up

# View container status
docker compose ps

# View logs
docker compose logs -f

# Stop and remove containers and data volumes
docker compose down -v --remove-orphans
```

Nginx provides a single HTTPS origin on port `1443`. API and Socket.IO traffic is forwarded to the NestJS container with WebSocket upgrade headers enabled.

## Scripts

```bash
# Monorepo development
pnpm dev
pnpm dev:web
pnpm dev:server

# Production builds
pnpm build
pnpm start

# Quality checks
pnpm check
pnpm check-types

# Typed API generation
pnpm --filter web api:generate

# Makefile shortcuts
make build
make build-nocache
make down
make clean
make nuke
```

## Troubleshooting

- **Google OAuth redirect mismatch:** Update `GOOGLE_CALLBACK_URL` and the callback URL registered in Google Cloud.
- **CORS or Socket.IO errors:** Make `CORS_ORIGIN`, `NEXT_PUBLIC_SERVER_URL`, and `NEXT_PUBLIC_SOCKET_SERVER` match the URL opened in the browser.
- **Certificate warning:** The repository's local TLS certificate is intended for development; accept or replace it according to your browser and environment.
- **OpenAPI generation fails:** Start the NestJS server in development mode and retry `pnpm --filter web api:generate`.
- **Containers cannot reach PostgreSQL:** Confirm `DB_HOST=db` for Docker Compose and `DB_HOST=localhost` for PostgreSQL running outside the Compose network.
- **Clean build removed dependencies:** Run `pnpm install` again after `make clean` or `make build`.

## Resources

### Project technologies

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Socket.IO Documentation](https://socket.io/docs/v4/)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [pnpm Documentation](https://pnpm.io/)
- [Docker Documentation](https://docs.docker.com/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Swagger/OpenAPI Documentation](https://swagger.io/specification/)

### Authentication and UI

- [Passport.js](https://www.passportjs.org/)
- [TanStack Query](https://tanstack.com/query/latest)
- [React Hook Form](https://react-hook-form.com/)
- [Zod](https://zod.dev/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Zustand](https://zustand.docs.pmnd.rs/)
