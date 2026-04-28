# ft_transcendence


*This project has been created as part of the 42 curriculum by aoukouho, aerrfig.*

Browser-based multiplayer gaming with real-time chat, friends, matchmaking, achievements, and notifications. The codebase is a **pnpm** + **Turborepo** monorepo: **Next.js** frontend, **NestJS** API on **PostgreSQL**, and **Docker Compose** with **Nginx** (HTTPS, `/api` and Socket.IO proxying).

## Table of Contents

- [Overview](#overview)
- [Team Information](#team-information)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Database Schema](#database-schema)
- [Architecture](#architecture)
- [Modules](#modules)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [Development](#development)
- [Cleanup](#cleanup)
- [Resources](#resources)

## Overview

**Users** can register and sign in (including **Google OAuth** when configured), manage **friends**, use **real-time chat**, join **matchmaking** and **game rooms**, play **football** and **Exploding Kittens** (with **spectating** where supported), unlock **achievements**, and receive **notifications**. A **dashboard**, **profile**, **settings**, and **legal** pages round out the product.

The client is a **Next.js** app using **REST** and **Socket.IO** against a **NestJS** backend. Typed clients can be generated from the **OpenAPI** spec in development. In Docker, **Nginx** exposes a single **HTTPS** origin that serves the app and forwards `/api/` and `/socket.io/` to the API.

## Team Information
Use subsections for each member (role, responsibilities). Example shape:

### aerrfig — Product Owner (PO)

**Responsibilities:**
  - Defined product vision and priorities
  - Managed product backlog and feature requirements
  - Implemented core Football game mechanics with real-time synchronization and spectacle mode
  - Developed matchmaking system front-end
  - implemented a dashboard page showing overall statistics and quick access actions (front-end)
  - implemented user profile
  - Ensured features aligned with user needs and project goals ensuring accessible experience
  - Authentication module allowing user to sign up and login to his account added other auth features like OAuth and 2FA ensuring secure access to plateform

### aoukouho — Tech lead

**Responsibilities:**
  - Developed matchmaking system backend
  - Design the infrastrucutre and database schema
  - Implemented core Exploading Kittens game logic and experience
  - implemented Gamification system (Achievements system, level, Leaderboard, games statistics)
  - Implemented chat feature enabling smooth communication between users using websockets
  - Created Notifications system works along with achievements system and level up


## Features

### Gaming

- **Football mode** — Real-time play with room-based matchmaking; server tracks match and player statistics.
- **Exploding Kittens** — Card-game flow over Socket.IO with dedicated gateway events.
- **Matchmaking and rooms** — Queue, join or create rooms, ready states, and cleanup flows.
- **Spectating** — Watch ongoing matches where the UI supports it.

### Social features

- **Real-time chat** — Conversations and messages with Socket.IO gateways.
- **Friends** — Friend requests and social graph via REST and real-time gateways.
- **User profiles** — Own profile and other users’ profiles; match history and stats surfaces in the app.

### Authentication & security

- **Email / password** — Registration and login with secure password storage (**bcrypt**).
- **JWT sessions** — API protection with a global JWT guard; HTTP-only cookie flow where implemented.
- **Google OAuth** — Optional social login via Passport (`google` strategy).
- **Two-factor (2FA)** — Server routes for TOTP generation, enable/disable, and login verification (**otplib**, QR tooling).
- **Hardening** — Rate limiting (**Throttler**), CORS driven by configuration.

### Product & compliance

- **Dashboard** — Signed-in home / overview area.
- **Legal** — Terms of use and privacy policy routes in the web app.

## Tech Stack

### Frontend

- **Framework**: Next.js 16 (React 19, App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Data & API**: TanStack Query, openapi-fetch, openapi-react-query (types from OpenAPI)
- **Forms**: React Hook Form, TanStack React Form (where used)
- **Real-time**: Socket.IO Client
- **Globl state manager**: Zustand
- **UI**: Lucide icons, class-variance-authority, framer-motion / motion (as used in features)
- **Validation**: React-hook-form, Zod
### Backend

- **Framework**: NestJS 11
- **Language**: TypeScript
- **Database**: PostgreSQL (via TypeORM)
- **Authentication**: Passport (local, JWT, Google OAuth 20), bcrypt, Nest JWT
- **Validation**: class-validator, class-transformer
- **Real-time**: Socket.IO (Nest WebSocket gateway)
- **Documentation**: Swagger / OpenAPI (`/docs` in development only)

### Infrastructure

- **Monorepo**: Turborepo, pnpm workspaces
- **Containerization**: Docker & Docker Compose (Postgres, Nest, Next, Nginx)
- **Reverse proxy / TLS**: Nginx (HTTPS on **443** in the default Compose file)
- **Quality**: Biome (lint/format)
- **Automation**: Makefile (`build`, `down`, `clean`, `re`)

## Database Schema

### Tables and relationships (high level)

```text
                    ┌─────────────┐
                    │    users    │
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           │               │               │
           ▼               ▼               ▼
    ┌─────────────┐  ┌─────────────┐  ┌───────────────────┐
    │   friends   │  │    chats    │  │    notifications    │
    └─────────────┘  └──────┬──────┘  └────────────────────┘
                            │
                            ▼
                     ┌─────────────┐
                     │  messages   │
                     └─────────────┘

    users ── matches / game_room / mode-specific stats
         ── achievements ⇄ user_achievements
```

### Representative entities

| Area    | Examples (tables / entities) |
| ------- | ------------------------------ |
| Users   | `users` |
| Social  | `friends`, `chats`, `messages` |
| Games   | `matches`, `player_match_stats`, `game_room`, football (`football_matches`, `football_stats`, …), `exploding_kittens_results`, `users_game_profile` |
| Meta    | `notifications`, `achievements`, `user_achievements` |

### Table descriptions

- **users** — Identity, auth-related fields, and profile data consumed by the web app.
- **friends** — Friend relationships and request state.
- **chats** / **messages** — Conversations and message history; chat gateway aligns with these tables.
- **matches** / **game_room** / mode-specific stats — Core and extended gameplay records (football, Exploding Kittens).
- **notifications** — User notification feed.
- **achievements** / **user_achievements** — Achievement definitions and unlocks.

### Key relationships

- **Users ↔ Friends**: social graph (friend links / requests per your entity design).
- **Users ↔ Chats/Messages**: participants and senders tied to conversations and rows in `messages`.
- **Users ↔ Games**: participation in matches, rooms, and per-mode statistics.
- **Users ↔ Achievements**: many-to-many style linkage through `user_achievements`.

### Synchronize warning

TypeORM is configured with **`synchronize: true`** in [`apps/server/src/db/db.ts`](apps/server/src/db/db.ts). That **auto-updates** the database schema from entities—handy for **development**, but **unsafe for production** (risk of data loss or destructive migrations). For production, disable synchronization and use **migrations** (`pnpm typeorm` from `apps/server`).

## Architecture

The application follows a **single-origin HTTPS** layout: the browser talks only to Nginx; Nginx routes to Next.js and Nest.

```text
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │ HTTPS (443)
       ▼
┌─────────────┐
│    Nginx    │
│   (Proxy)   │
└──────┬──────┘
       │
       ├────────────────┐
       ▼                ▼
┌─────────────┐  ┌─────────────┐
│  Frontend   │  │   Backend   │
│   Next.js   │  │   NestJS    │
│   (3001)    │  │   (3000)    │
└─────────────┘  └──────┬──────┘
                        │
                        ▼
                 ┌─────────────┐
                 │ PostgreSQL  │
                 └─────────────┘
```

**Why Nginx** — Terminates **TLS** on one port, serves the Next.js app on `/`, strips the `/api/` prefix when proxying to Nest so controllers stay route-simple, and forwards **`/socket.io/`** with proper **Upgrade** headers for Socket.IO.

**Mermaid (equivalent view)**

```mermaid
flowchart LR
  Browser --> Nginx
  Nginx --> Web[Next.js web]
  Nginx --> Api[NestJS API]
  Api --> Db[(PostgreSQL)]
  Browser <-->|Socket.IO| Nginx
  Nginx <-->|Upgrade| Api
```

## Modules

Backend responsibility is split into **NestJS modules** under [`apps/server/src`](apps/server/src):

| Module | Role |
| ------ | ---- |
| **AuthModule** | Register, login, logout, JWT cookie/session flow, Google OAuth callback, 2FA endpoints |
| **UsersModule** | Profiles and account fields |
| **FriendsModule** | Friend relationships; HTTP + gateway |
| **ChatModule** | Conversations, messages, chat gateway |
| **MatchMakingModule** | Queue, teams, matchmaking gateway |
| **GameModule** | Core match entities (`matches`, `player_match_stats`) and game gateway |
| **GamesModule** | Rooms, football stats, Exploding Kittens, user game profiles |
| **NotificationsModule** | User notifications |
| **AchievementsModule** | Achievements and unlocks |

**Cross-cutting**: global **JwtAuthGuard**, **ThrottlerModule**, **ConfigModule**.

**Monorepo packages**: `apps/web` (frontend), `apps/server` (API), `packages/shared` (shared types/utilities).

## Prerequisites

- **Node.js** (LTS **≥ 20** recommended for Next.js 16)
- **pnpm** (prefer the version in root `package.json` → `packageManager`)
- **Docker** and **Docker Compose** (for the full stack with Postgres + Nginx)
- **Git**

## Installation

### Using Docker (recommended)

1. **Clone the repository**
   ```bash
   git clone <your-repository-url> ft_transcendence
   cd ft_transcendence
   ```
2. **Install dependencies** (the Makefile `build` target runs `clean` first—see [Cleanup](#cleanup))
   ```bash
   pnpm install
   ```
3. **Environment**
   ```bash
   cp .env.example .env
   ```
   Edit values to match Docker HTTPS defaults or your hostnames (see [Configuration](#configuration)).
4. **Build and start**
   ```bash
   make build
   ```
   Or: `docker compose up` (without `make clean`) if you want to keep local `node_modules`.
5. **Access**
   - App: **https://localhost** (accept the dev certificate if needed)
   - REST (via proxy): **https://localhost/api** (paths map to Nest without the `/api` prefix on the server)
   - OpenAPI UI (development API only): **http://localhost:3000/docs** when `NODE_ENV=development`

### Local development without Docker

1. Run **PostgreSQL** and point `DB_*` in `.env` at it (`DB_HOST=localhost`, etc.).
2. Align `CORS_ORIGIN` and `NEXT_PUBLIC_*` with **http://localhost:3001** (web) and **http://localhost:3000** (API).
3. Start both apps:
   ```bash
   pnpm dev
   ```
   Or individually: `pnpm dev:web`, `pnpm dev:server`.

## Configuration

### Environment variables

Replace placeholders from [`.env.example`](.env.example):

| Variable | Required | Example | Purpose |
| -------- | -------- | ------- | ------- |
| `DB_HOST` | Yes | `db` (Compose) / `localhost` | Postgres host |
| `DB_PORT` | Yes | `5432` | Postgres port |
| `DB_USER` | Yes | `ft_user` | Database user |
| `DB_PASSWORD` | Yes | strong secret | Database password |
| `DB_NAME` | Yes | `ft_transcendence_db` | Database name |
| `DB_SSL` | Yes | `false` locally | `true` if Postgres requires TLS |
| `JWT_SECRET` | Yes | long random string | JWT signing |
| `CORS_ORIGIN` | Yes | `https://localhost` or `http://localhost:3001` | Allowed browser origin |
| `NEXT_PUBLIC_SERVER_URL` | Yes for web image builds | `https://localhost/api` | Public REST base URL in the client |
| `NEXT_PUBLIC_SOCKET_SERVER` | Yes for web image builds | `https://localhost` | Socket.IO origin for the browser |
| `FRONTEND_URL` | Yes for OAuth redirects | `https://localhost` | Post-login redirect base |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Google login | from Google Cloud | OAuth credentials |
| `GOOGLE_CALLBACK_URL` | For Google login | `https://localhost/api/auth/google/callback` | Must match Google Cloud and Nginx |

Compose also sets **`INTERNAL_SERVER_URL=http://server:3000`** on the **web** service for server-side fetches ([`docker-compose.yml`](docker-compose.yml)).

### Nginx

Edit [`nginx/default.conf`](nginx/default.conf) for proxy paths, timeouts, and TLS file paths (see [`nginx/Dockerfile`](nginx/Dockerfile)).

## Usage

### Creating an account

1. Open **https://localhost** (Docker) or your dev URL.
2. Use **Sign up** or **Google** (if OAuth env vars are set).
3. Complete any **2FA** steps if enabled for your account.

### Playing games

1. From the **Game** or matchmaking flows, join or create a **room**.
2. Choose **football** or **Exploding Kittens** according to the UI.
3. Use **spectate** when available for an existing room.

### Chat

1. Open **Chat**, pick a conversation, and send messages (real-time over Socket.IO).

### Profile and settings

1. Open **Profile** (yours or another user’s id route) for stats and history surfaces.
2. Use **Settings** and the **dashboard** for preferences and overview.

## Project Structure

```text
ft_transcendence/
├── apps/
│   ├── server/              # NestJS API
│   │   ├── src/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── friends/
│   │   │   ├── chat/
│   │   │   ├── game/
│   │   │   ├── games/
│   │   │   ├── match-making/
│   │   │   ├── notifications/
│   │   │   ├── achievements/
│   │   │   ├── explodingkittens/
│   │   │   └── db/
│   │   ├── Dockerfile
│   │   └── package.json
│   └── web/                 # Next.js frontend
│       ├── src/
│       │   ├── app/         # App Router routes
│       │   └── features/
│       ├── Dockerfile
│       └── package.json
├── packages/
│   └── shared/              # Shared package
├── nginx/
│   ├── default.conf
│   └── Dockerfile
├── docker-compose.yml
├── Makefile
├── turbo.json
├── package.json
└── .env.example
```

## API Documentation

### OpenAPI / Swagger

With **`NODE_ENV=development`**, Swagger UI is served at **`/docs`** and JSON at **`/docs/json`** ([`apps/server/src/main.ts`](apps/server/src/main.ts)). Production Docker uses **`NODE_ENV=production`**, so Swagger is off unless you change that.

### Typed client (web)

```bash
pnpm --filter web api:generate
```

Writes [`apps/web/src/types/api.d.ts`](apps/web/src/types/api.d.ts). Prefer this over the root **`api:generate`** script unless you fix its output path.

### Representative REST paths

Behind Nginx, routes are under **`/api/`** (prefix stripped before Nest). Examples (see Swagger for the full list):

**Auth**

```text
POST   /auth/register
POST   /auth/login
POST   /auth/logout
POST   /auth/2fa/verify-login
POST   /auth/2fa/generate
POST   /auth/2fa/enable
POST   /auth/2fa/disable
GET    /auth/me
GET    /auth/google
GET    /auth/google/callback
```

**Other controllers** (prefix on the API): `users`, `friends`, `chat`, `game`, `games`, `match-making`, `notifications`, `achievements`.

### Socket.IO events (illustrative)

Events are defined on gateways under `apps/server/src` (e.g. `chat`, `game`, `match-making`, `friends`, `explodingkittens`). Examples:

**Chat**

```text
chat:join-room
chat:leave_room
chat:send_message
chat:subscribe-notification
chat:unsubscribe-notification
```

**Matchmaking / rooms**

```text
matchmaking:join-team
matchmaking:handle-matchmaking
matchmaking:cancel-matchmaking
matchmaking:ready
matchmaking:unready
joinRoom
match_teams_cleanup
```

**Game (football)**

```text
joinRoom
leaveRoom
input
get-snapshot
```

**Friends**

```text
send_friend_request
accept_friend_request
reject_friend_request
```

**Exploding Kittens**

```text
game:select_player
game:name_card
game:refuse_play_nope
game:play_nope
game:play
```


## Development

### Scripts (root [`package.json`](package.json))

```text
pnpm dev              # Turborepo dev (all apps)
pnpm dev:web          # Next.js on port 3001
pnpm dev:server       # Nest on port 3000
pnpm build            # Production builds
pnpm start            # Run built apps
pnpm check            # Biome
pnpm check-types      # TypeScript
pnpm --filter web api:generate   # (create typesafe clients' fetcher based on the swagger docs in the backend)
```

### Database

- Entities live under `apps/server/src/**/*.entity.ts`.
- TypeORM CLI: `pnpm typeorm` from **`apps/server`** (see `src/db/data-source.ts`).
- Do not rely on **`synchronize: true`** beyond development; plan migrations for real deployments.

### Common issues

- **`make build` deleted `node_modules`** — `build` depends on `clean`. Run `pnpm install` afterward, or start Compose without going through `make build`.
- **CORS or Socket failures** — `CORS_ORIGIN` and `NEXT_PUBLIC_*` must match the exact origin you open in the browser (scheme + host + port).
- **Google redirect_uri mismatch** — `GOOGLE_CALLBACK_URL` must match the console registration (e.g. `https://localhost/api/auth/google/callback`).
- **pnpm --filter web api:generate does not works (dev mode only)** the server need to be running so this command can work

## Cleanup

### Stop and remove containers (Makefile)

```bash
make down
```

This also runs **`clean`** and **Docker prune** (destructive)—see [`Makefile`](Makefile).

### Clean artifacts only

```bash
make clean
```

Removes `node_modules`, `.next`, `dist`, `.turbo`, etc.

### Other targets

- `make re` — `down` then `build`

## Resources

### Official documentation

**Frameworks & libraries**

- [Next.js](https://nextjs.org/docs)
- [NestJS](https://docs.nestjs.com/)
- [TanStack Query](https://tanstack.com/query/latest)
- [TypeORM](https://typeorm.io/)
- [Socket.IO](https://socket.io/docs/v4/)
- [Turborepo](https://turbo.build/repo/docs)
- [pnpm](https://pnpm.io/)
- [Tailwind CSS](https://tailwindcss.com/docs/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Biome](https://biomejs.dev/)

**Authentication & validation**

- [Passport](http://www.passportjs.org/)
- [JWT introduction](https://jwt.io/introduction)
- [class-validator](https://github.com/typestack/class-validator)

**Reverse proxy & TLS**

- [Nginx docs](https://nginx.org/en/docs/)

### Tools

- [Git](https://git-scm.com/)
- [Docker](https://docs.docker.com/)
- [Postman](https://www.postman.com/) or Swagger UI (`/docs` in dev)
