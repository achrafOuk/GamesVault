# Frontend Guide — Practices & Conventions

> Reference this before writing any new code. Follow these patterns consistently.

---

## 1. Folder Structure

```
src/
├── app/                  # Next.js App Router pages only (thin, no logic)
├── components/           # Shared/global UI components (Atomic Design)
│   ├── atoms/            # Primitives: Button, Input, Dialog, Popover
│   ├── molecules/        # Composed atoms: ImportantActionButton
│   ├── organism/         # Full sections: Header, Sidebar, GameSidebar
│   └── layouts/          # Page layout wrappers: GlobalLayout
├── features/             # Self-contained feature modules
│   └── game/
│       ├── components/   # Feature-local Atomic Design (atoms/molecules/organisms)
│       ├── hooks/        # Feature-local hooks
│       ├── stores/       # Zustand stores (use-*.ts naming)
│       ├── types/        # Feature types (re-exports from api schema)
│       ├── constants.ts  # Game-wide constants
│       ├── game-options.constants.ts  # Grouped domain constants + helpers
│       └── index.ts      # Barrel (export {})
├── hooks/                # Global reusable hooks
├── lib/                  # Pure utilities (token, cn)
├── providers/            # Context providers + React Query setup
├── types/                # Generated API types (api.d.ts — do NOT edit manually)
└── utils/                # App-level utilities (api, socket-manager, query-cache-helpers)
```

**Rules:**
- Pages in `app/` are thin — delegate all logic to hooks and features.
- Feature components stay inside `features/<name>/components/` and are NOT shared globally.
- Shared components go in `components/` only if used by 2+ features.
- Every feature folder has an `index.ts` barrel (even if empty for now).

---

## 2. Naming Conventions

| Thing | Convention | Example |
|---|---|---|
| Files | `kebab-case` | `use-matchmaking.ts`, `player-card.tsx` |
| Components | `PascalCase` | `PlayerCard`, `GameOptionsSection` |
| Hooks | `camelCase`, prefix `use` | `useMatchmaking`, `usePresenceSync` |
| Stores | `camelCase`, prefix `use`, suffix `Store` | `useMatchmakeStore` |
| Constants | `UPPER_SNAKE_CASE` | `TEAM_SIZE_LIMITS`, `PLAYER_AVATAR` |
| Types | `PascalCase` | `GameOptions`, `MatchResults` |
| Context providers | `PascalCase`, suffix `Provider` | `DialogProvider`, `SidebarProvider` |

---

## 3. API Calls — `$api`

API types are **auto-generated** from the backend OpenAPI spec into `src/types/api.d.ts`. Never write them by hand.

All API calls go through the typed `$api` client:

```ts
// src/utils/api.ts
import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import { tokenStorage } from "@/lib/token";
import type { paths } from "@/types/api";

const fetchClient = createFetchClient<paths>({ baseUrl: process.env.NEXT_PUBLIC_SERVER_URL, credentials: "include" });

fetchClient.use({
  onRequest({ request }) {
    const token = tokenStorage.get();
    if (token) request.headers.set("Authorization", `Bearer ${token}`);
    return request;
  },
});

export const $api = createClient(fetchClient);
```

### Queries

```ts
// Simple query
const { data: me } = $api.useQuery("get", "/auth/me");

// With path params
const gameStats = $api.useQuery("get", "/game/stats/{userId}", {
  params: { path: { userId: me?.id || 0 } },
}, { enabled: !!me });

// queryOptions() for sharing/reusing query keys
const teamOptions = $api.queryOptions("get", "/match-making/team");
const team = useQuery(teamOptions);
```

### Mutations

```ts
// With automatic cache invalidation via meta
const leaveTeamMutation = $api.useMutation("post", "/match-making/leave/{teamId}", {
  meta: {
    invalidatesQueries: teamOptions.queryKey as readonly string[],
  },
  onSettled: () => setTeamId(null),
});

// Usage
leaveTeamMutation.mutate({ params: { path: { teamId: team.id } } });
```

**Rules:**
- Always use `$api.queryOptions()` when a query key is needed elsewhere (mutations, cache helpers).
- Use `meta.invalidatesQueries` for automatic invalidation — avoids manual `queryClient.invalidateQueries`.
- Never use `fetch` or `axios` directly.

---

## 4. Sockets — `socketManager`

One singleton manages all namespaces. Never create raw `io()` calls in components.

```ts
// src/utils/socket-manager.ts — singleton class
socketManager.connect("presence");
socketManager.emit("matchmaking", "matchmaking:ready");
socketManager.disconnect("presence");
```

### Hooks (use these in components)

```ts
// Listen to events
useSocketEvent<number>("presence", "connected", (userId) => {
  updateListItem<User>(queryClient, friendsQuery.queryKey, userId, (u) => ({ ...u, isOnline: true }));
});

// Emit events
const { emit } = useSocketEmit("matchmaking");
emit("matchmaking:ready");

// Manage connection lifecycle
useSocketConnection("presence", { enabled: !!me });

// Join / leave rooms
joinRoomNamespace("matchmaking", `team-${teamId}`);
leaveRoomNamespace("matchmaking", `team-${teamId}`);
```

**Rules:**
- Sockets connect to named namespaces — always pass the correct namespace string.
- Use `useSocketEvent` — it handles cleanup and stable callback refs automatically.
- Token is passed via `auth: { token }` on handshake, not as a query param.

---

## 5. Auth & Token

Token is stored in `localStorage` via `tokenStorage`:

```ts
tokenStorage.set(data.token);   // on login
tokenStorage.get();             // read (used by api interceptor + socket auth)
tokenStorage.remove();          // on logout
```

Logout via the dedicated hook:

```ts
const { logout } = useLogout();
// Calls POST /auth/logout → clears cookie → removes localStorage token → reload
```

---

## 6. State Management

### Server state → React Query (`$api`)
Everything that comes from the server uses `$api` queries/mutations. Do not duplicate server data in Zustand.

### Client/UI state → Zustand stores

```ts
// stores/use-matchmake.ts
export const useMatchmakeStore = create<matchmakeStore>((set) => ({
  teamId: null,
  setTeamId: (id) => set({ teamId: id }),
  isTeamDialogOpen: false,
  setIsTeamDialogOpen: (isOpen) => set({ isTeamDialogOpen: isOpen }),
  // ...
}));
```

**Rules:**
- Store files live in `features/<name>/stores/` and are named `use-<name>.ts`.
- Store only truly client-side UI state (open/close, selections, navigation).
- No API data in stores.

---

## 7. Types

Types are derived from the auto-generated API schema. Re-export them from the feature `types/index.ts`:

```ts
// features/game/types/index.ts
import type { components } from "@/types/api";

export type User = components["schemas"]["UserDto"];
export type Team = components["schemas"]["TeamDto"];
export type GameOptions = components["schemas"]["TeamDto"]["config"];
// custom types
export type ControlDirection = Set<"left" | "right" | "up" | "down">;
```

**Rules:**
- Prefer `type` imports over `interface` where possible (matches biome rules).
- Use `as const` for constant objects.
- Never duplicate types that already exist in the API schema.

---

## 8. Components — Atomic Design

| Level | Rule | Example |
|---|---|---|
| `atoms/` | No business logic, fully generic | `Button`, `Input`, `Dialog` |
| `molecules/` | Combines atoms, minimal logic | `ImportantActionButton` |
| `organisms/` | Business-aware sections, uses hooks | `GameOptionsSection` |
| `layouts/` | Page layout wrappers only | `GlobalLayout` |

**Component pattern:**

```tsx
interface PlayerCardProps {
  player: Player;
  isLeader: boolean;
}

/** Card displaying a player's avatar, status badge, and username */
export const PlayerCard: React.FC<PlayerCardProps> = ({ player, isLeader }) => {
  const imageUrl = getPlayerImageUrl(player);
  return (
    <div className="flex flex-col gap-1">
      <Image src={imageUrl} alt={player.username} width={56} height={56} />
      <PlayerStatusBadge isLeader={isLeader} status={player.status} />
    </div>
  );
};
```

**Rules:**
- Always type props with an explicit `interface`.
- Add a JSDoc comment on organisms and complex molecules.
- Use `cn()` for conditional classNames — never string concatenation.

---

## 9. Context Providers

Providers follow a consistent pattern — context + hook with guard:

```ts
// providers/sidebar.ts
const SidebarContext = createContext<SidebarContextData | undefined>(undefined);

export const SidebarProvider = SidebarContext.Provider;

export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebarContext must be used within SidebarProvider");
  return context;
};
```

**Rules:**
- Provider and hook always live in the same file under `providers/`.
- Hook always throws if used outside provider — no silent failures.

---

## 10. Query Cache Helpers

Use the helpers in `utils/query-cache-helpers.ts` for optimistic/socket-driven updates instead of full refetches:

```ts
import { updateListItem, addListItem, removeListItem } from "@/utils/query-cache-helpers";

// Update one item in a list by id
updateListItem<User>(queryClient, friendsQuery.queryKey, userId, (u) => ({ ...u, isOnline: true }));

// Add item
addListItem<User>(queryClient, friendsQuery.queryKey, newUser);

// Remove item
removeListItem<User>(queryClient, friendsQuery.queryKey, userId);
```

---

## 11. Biome (Linter / Formatter)

Config is in `apps/web/biome.json`. Key rules enforced:

| Rule | Effect |
|---|---|
| `indentStyle: "tab"` | Tabs only, no spaces |
| `quoteStyle: "double"` | Double quotes in JS/TS |
| `organizeImports: "on"` | Imports auto-sorted |
| `useSortedClasses` | Tailwind classes auto-sorted (`cn`, `clsx`, `cva`) |
| `noInferrableTypes` | No redundant type annotations |
| `useSelfClosingElements` | `<Comp />` not `<Comp></Comp>` |
| `noUselessElse` | No `else` after `return` |
| `useExhaustiveDependencies` | Warn on missing useEffect deps |

Run before committing:
```sh
pnpm biome check --write src/
```

---

## 12. Environment Variables

```
NEXT_PUBLIC_SERVER_URL=   # Base URL for HTTP API (used in api.ts)
NEXT_PUBLIC_SOCKET_SERVER= # Base URL for WebSocket (used in socket-manager.ts)
```

Both are public (`NEXT_PUBLIC_`) so they're available client-side.
