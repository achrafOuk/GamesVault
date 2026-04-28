# ft_transcendence


*This project has been created as part of the 42 curriculum by aoukouho, aerrfig.*

A full-stack multiplayer gaming platform featuring multiplayer gaming with real-time chat, friends, matchmaking, achievements, and notifications. The codebase is a **pnpm** + **Turborepo** monorepo: **Next.js** frontend, **NestJS** API on **PostgreSQL**, and **Docker Compose** with **Nginx** (HTTPS, `/api` and Socket.IO proxying).

## Table of Contents

- [Overview](#overview)
- [Team Information](#team-information)
- [Features](#features)
- [Technical Stack](#tech-stack)
- [Database Schema](#database-schema)
- [Architecture](#architecture)
- [Modules](#modules)
- [Prerequisites](#prerequisites)
- [Instructions](#instructions)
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

### aerrfig — Product Owner / Product Manager (PO/PM)

**Responsibilities:**
  - Defined product vision and priorities
  - Managed product backlog and feature requirements
  - Implemented core Football game mechanics with real-time synchronization and spectacle mode
  - Developed matchmaking system front-end
  - implemented a dashboard page showing overall statistics and quick access actions (front-end)
  - implemented user profile
  - Ensured features aligned with user needs and project goals ensuring accessible experience
  - Authentication module allowing user to sign up and login to his account added other auth features like OAuth and 2FA ensuring secure access to plateform

### aoukouho — Tech lead / Developer

**Responsibilities:**
  - Developed matchmaking system backend
  - Design the infrastrucutre and database schema
  - Implemented core Exploading Kittens game logic and experience
  - Implemented Dashboard backend ressources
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

## Technical Stack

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
- Reverse proxy / TLS**: Nginx (HTTPS over port **1443** in the default Compose file)
- **Quality**: Biome (lint/format)
- **Automation**: Makefile (`build`, `down`, `clean`, `re`)

## Database Schema

### Tables and relationships (high level)
![image](https://media.discordapp.net/attachments/1225970241507426414/1498651208209137696/transcendence.png?ex=69f1ef33&is=69f09db3&hm=e86af9f66fc7e20cd93cee921949089be0ec4d21956c7b081cbdfd925a511afa&=&format=webp&quality=lossless&width=1302&height=1278)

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
| **AppModule** | Root module that bootstraps the application and registers global providers |
| **AuthModule** | Register, login, logout, JWT cookie/session flow, Google OAuth callback, 2FA endpoints |
| **UsersModule** | Profiles and account fields |
| **FriendsModule** | Friend relationships; HTTP + gateway |
| **ChatModule** | Conversations, messages, chat gateway |
| **MatchMakingModule** | Queue, teams, matchmaking gateway |
| **GameModule** | Core match entities (`matches`, `player_match_stats`) and game gateway |
| **GamesModule** | Rooms, football stats, user game profiles |
| **ExplodingKittensModule** | Exploding Kittens core logic, gateway, rooms, and services |
| **NotificationsModule** | User notifications |
| **AchievementsModule** | Achievements and unlocks |

**Cross-cutting**: global **JwtAuthGuard**, **ThrottlerModule**, **ConfigModule**.

**Monorepo packages**: `apps/web` (frontend), `apps/server` (API), `packages/shared` (shared types/utilities).

## Project Requirements (Major & Minor Modules)

The project adheres to the specific point-based system of ft_transcendence.

### Point Calculation

**Total Points Evaluation** (Major = 2pts, Minor = 1pt)

| Module | Type | Points | Team Member |
|--------|------|--------|-------------|
| Use a framework as backend | Major | 2 | aoukouho, aerrfig |
| Use a front-end framework or toolkit | Minor | 1 | aerrfig, aoukouho |
| Use a database for the backend | Minor | 1 | aoukouho |
| Two-Factor Authentication (2FA) / OAuth | Major | 2 | aerrfig |
| Use Matchmaking | Major | 2 | aoukouho, aerrfig |
| Live chat | Major | 2 | aoukouho |
| Secondary game (Exploding Kittens) | Major | 2 | aoukouho |
| Dashboard / Advanced Profile / Gamification | Major | 2 | aerrfig, aoukouho |

*(Note: Adjust the above selection based on your final evaluation requirements).*

### Justification and Implementation details

#### 1. Backend Framework (Major - 2pts)
- **Justification:** Strict requirement. We selected NestJS for its robust architectural patterns, native TypeScript support, and out-of-the-box WebSockets compatibility.
- **Implementation:** Built upon logical feature modules (Users, Auth, Game, Chat, etc.), utilizing dependency injection, standard Guards for auth, and TypeORM for queries.
- **Worked on by:** aoukouho, aerrfig

#### 2. Frontend Framework (Minor - 1pt)
- **Justification:** Required for better interactive UX and structured routing. Next.js 16 leverages App Router and seamless TS syntax.
- **Implementation:** React with Zustand for state, TailwindCSS for styling, and Socket.IO-client for real-time reactivity. Uses Server Components where applicable.
- **Worked on by:** aerrfig, aoukouho

#### 3. Database (Minor - 1pt)
- **Justification:** Essential for saving game state, match history, entities and users.
- **Implementation:** PostgreSQL configured in `docker-compose.yml` and accessed via TypeORM entities mapping table relations.
- **Worked on by:** aoukouho

#### 4. Authentication: 2FA & OAuth (Major - 2pts)
- **Justification:** Highly increases platform security and simplifies the onboarding process.
- **Implementation:** Local password hashing (bcrypt) alongside Google OAuth (`google` passport strategy). TOTP-based 2FA (`otplib`) blocks full route access via customized JWT states until verified.
- **Worked on by:** aerrfig

#### 5. Matchmaking (Major - 2pts)
- **Justification:** Enhances the competitive game experience by automatically coupling awaiting players.
- **Implementation:** In-memory queue system via Socket.IO events (`MatchMakingModule`). Groups players and sets up fresh game instances dynamically.
- **Worked on by:** aoukouho, aerrfig

#### 6. Live Chat (Major - 2pts)
- **Justification:** Key community feature allowing interactions directly inside the project dashboard.
- **Implementation:** Persistent channels to send messages. Fully handled by `ChatModule` passing DTO-validated payloads through socket pipes.
- **Worked on by:** aoukouho 

#### 7. Secondary Game: Exploding Kittens (Major - 2pts)
- **Justification:** A custom complex game. Implementing an entirely different genre (card game) showcases backend flexibility in handling turn-based discrete logic versus a typical physics tick game.
- **Implementation:** `ExplodingKittensModule` handles strictly server-validated turn logic, card draws, and specialized game events.
- **Worked on by:** aoukouho

#### 8. Advanced Profile, Dashboard & Achievements (Major - 2pts)
- **Justification:** Brings the whole project together by adding gamification metrics and overview interfaces.
- **Implementation:** Dedicated routes aggregating matches, wins/losses, friends list, and dynamic achievement unlocking hooks evaluated periodically.
- **Worked on by:** aerrfig, aoukouho

## Prerequisites

- **Node.js** (LTS **≥ 20** recommended for Next.js 16)
- **pnpm** (prefer the version in root `package.json` → `packageManager`)
- **Docker** and **Docker Compose** (for the full stack with Postgres + Nginx)
- **Git**

## Instructions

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
   - App: **https://localhost:1443** (accept the dev certificate if needed)
   - REST (via proxy): **https://localhost:1443/api** (paths map to Nest without the `/api` prefix on the server)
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
| `CORS_ORIGIN` | Yes | `https://localhost:1443` or `http://localhost:3001` | Allowed browser origin |
| `NEXT_PUBLIC_SERVER_URL` | Yes for web image builds | `https://localhost:1443/api` | Public REST base URL in the client |
| `NEXT_PUBLIC_SOCKET_SERVER` | Yes for web image builds | `https://localhost:1443` | Socket.IO origin for the browser |
| `FRONTEND_URL` | Yes for OAuth redirects | `https://localhost:1443` | Post-login redirect base |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Google login | from Google Cloud | OAuth credentials |
| `GOOGLE_CALLBACK_URL` | For Google login | `https://localhost:1443/api/auth/google/callback` | Must match Google Cloud and Nginx |

Compose also sets **`INTERNAL_SERVER_URL=http://server:3000`** on the **web** service for server-side fetches ([`docker-compose.yml`](docker-compose.yml)).

### Nginx

Edit [`nginx/default.conf`](nginx/default.conf) for proxy paths, timeouts, and TLS file paths (see [`nginx/Dockerfile`](nginx/Dockerfile)).

## Usage

### Creating an account

1. Open **https://localhost:1443** (Docker) or your dev URL.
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
│   ├── config/              # Shared tooling configs (tsconfig)
│   └── shared/              # Shared types and logic
├── nginx/
│   ├── default.conf
│   └── Dockerfile
├── docker-compose.yml
├── Makefile
├── pnpm-workspace.yaml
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

Events are defined on gateways under `apps/server/src` (e.g. `chat`, `game`, `match-making`, `friends`, `explodingkittens`, `presence`). Examples:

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
pnpm --filter web api:generate   # (create typesafe clients' fetcher based on the swagger docs)
pnpm --filter web create:feature <name> # Scaffolds a new Next.js feature folder structure
```

### Database

- Entities live under `apps/server/src/**/*.entity.ts`.
- TypeORM CLI: `pnpm typeorm` from **`apps/server`** (see `src/db/data-source.ts`).
- Do not rely on **`synchronize: true`** beyond development; plan migrations for real deployments.

### Common issues

- **`make build` deleted `node_modules`** — `build` depends on `clean`. Run `pnpm install` afterward, or start Compose without going through `make build`.
- **CORS or Socket failures** — `CORS_ORIGIN` and `NEXT_PUBLIC_*` must match the exact origin you open in the browser (scheme + host + port).
- **Google redirect_uri mismatch** — `GOOGLE_CALLBACK_URL` must match the console registration (e.g. `https://localhost:1443/api/auth/google/callback`).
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
- `make build-nocache` — Builds the docker images from scratch without using cache
- `make nuke` — DANGEROUS! Removes all containers, images, volumes, and networks globally on the Docker host, not just for this project. Use with extreme caution.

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