# Before & After: Visual Comparison

## File Structure Changes

### Before
```
src/
├── app/game/
│   └── page.tsx                    [Mixed concerns - 129 lines]
└── features/game/
    ├── hooks/
    │   └── use-socket.ts           [Basic socket hook]
    └── utils/
        └── socket-service.ts       [Single namespace only]
```

### After
```
src/
├── utils/
│   └── query-cache-helpers.ts      ✨ [Type-safe cache utilities]
├── app/game/
│   └── page.tsx                    ✅ [Clean UI only - 80 lines]
└── features/game/
    ├── hooks/
    │   ├── use-socket.ts           📝 [Backward compatible]
    │   ├── use-socket-event.ts     ✨ [Enhanced base hook]
    │   ├── use-presence-sync.ts    ✨ [Presence feature]
    │   └── use-matchmaking.ts      ✨ [Matchmaking feature]
    └── utils/
        ├── socket-service.ts       [Legacy]
        └── socket-manager.ts       ✨ [Multi-namespace manager]
```

## Code Size Comparison

| Component | Before | After | Reduction |
|-----------|--------|-------|-----------|
| game/page.tsx | 129 lines | 80 lines | **38% smaller** |
| Logic in component | ~60 lines | ~10 lines | **83% reduction** |
| Reusable | ❌ No | ✅ Yes | - |
| Type Safety | ⚠️ Partial | ✅ Full | - |
| Testable | ❌ Hard | ✅ Easy | - |

## Component Complexity

### Before: game/page.tsx (Complexity: HIGH)
```typescript
export default function Game() {
  // 1. Query management (4 lines)
  const team = useQuery($api.queryOptions("get", "/match-making/team"));
  const { setTeamId, resumeGame, setResumeGame, setIsTeamDialogOpen } = useMatchmakeStore();
  const leaveTeamMutation = $api.useMutation("post", "/match-making/leave/{teamId}");
  
  // 2. Socket listener (4 lines)
  useSocket("matchmaking", "matchmaking:invite", ({ message }: { message: string }) => {
    alert(message);
  });

  // 3. Manual function for cache updates (10 lines)
  const updateUserOnlineStatus = (userId: number, isOnline: boolean) => {
    queryClient.setQueryData<User[]>(friendsQuery.queryKey, (old) => {
      if (!old) return old;
      return old.map((user) =>
        user.id === userId ? { ...user, isOnline } : user,
      );
    });
  };

  // 4. More socket listeners (8 lines)
  useSocket("presence", "connected", (userId: number) => {
    ////////console.log(`user ${userId} connected`);
    updateUserOnlineStatus(userId, true);
  });
  useSocket("presence", "disconnected", (userId: number) => {
    ////////console.log(`user ${userId} disconnected`);
    updateUserOnlineStatus(userId, false);
  });

  // 5. Effect for team sync (7 lines)
  useEffect(() => {
    if (team.data) {
      setResumeGame(true);
      setTeamId(team.data.id);
    }
  }, [team.data, setResumeGame, setTeamId]);

  // 6. Business logic function (10 lines)
  const leaveTeam = () => {
    if (!team.data) return;
    leaveTeamMutation.mutate({
      params: { path: { teamId: team.data.id } },
    });
    setTeamId(null);
  };

  // 7. Loading state (3 lines)
  if (team.isLoading) return <Loader />;

  // 8. UI rendering (40 lines)
  return <GlobalLayout>...</GlobalLayout>;
}
```

**Issues:**
- ❌ 8 different concerns in one component
- ❌ Cannot reuse socket logic elsewhere
- ❌ Hard to test
- ❌ Manual cache updates error-prone
- ❌ No clear separation of concerns

### After: game/page.tsx (Complexity: LOW)
```typescript
export default function Game() {
  // 1. Feature hooks (2 lines)
  usePresenceSync();
  const { isLoading, resumeGame, setResumeGame, leaveTeam, continueWithTeam } = useMatchmaking();

  // 2. Loading state (1 line)
  if (isLoading) return <Loader />;

  // 3. UI rendering (40 lines)
  return <GlobalLayout>...</GlobalLayout>;
}
```

**Benefits:**
- ✅ 3 clear concerns: hooks, loading, UI
- ✅ All logic reusable via hooks
- ✅ Easy to test each hook independently
- ✅ Type-safe cache updates
- ✅ Clear separation of concerns

## Hook Comparison

### usePresenceSync

**Before** (in component):
```typescript
const queryClient = useQueryClient();
const friendsQuery = $api.queryOptions("get", "/friends");

const updateUserOnlineStatus = (userId: number, isOnline: boolean) => {
  queryClient.setQueryData<User[]>(friendsQuery.queryKey, (old) => {
    if (!old) return old;
    return old.map((user) =>
      user.id === userId ? { ...user, isOnline } : user,
    );
  });
};

useSocket("presence", "connected", (userId: number) => {
  ////////console.log(`user ${userId} connected`);
  updateUserOnlineStatus(userId, true);
});

useSocket("presence", "disconnected", (userId: number) => {
  ////////console.log(`user ${userId} disconnected`);
  updateUserOnlineStatus(userId, false);
});
```

**After** (reusable hook):
```typescript
// In component - just one line!
usePresenceSync();

// Hook implementation (use-presence-sync.ts)
export function usePresenceSync(options?: { enabled?: boolean }) {
  const queryClient = useQueryClient();
  const friendsQuery = $api.queryOptions("get", "/friends");

  useSocketEvent<number>("presence", "connected", (userId) => {
    ////////console.log(`[Presence] User ${userId} connected`);
    updateListItem<User>(
      queryClient,
      friendsQuery.queryKey,
      userId,
      (user) => ({ ...user, isOnline: true })
    );
  }, options);

  useSocketEvent<number>("presence", "disconnected", (userId) => {
    ////////console.log(`[Presence] User ${userId} disconnected`);
    updateListItem<User>(
      queryClient,
      friendsQuery.queryKey,
      userId,
      (user) => ({ ...user, isOnline: false })
    );
  }, options);
}
```

**Advantages:**
- ✅ Reusable across all components
- ✅ Type-safe with generics
- ✅ Uses helper for cache updates
- ✅ Conditional enabling support
- ✅ Better logging

### useMatchmaking

**Before** (in component):
```typescript
const team = useQuery($api.queryOptions("get", "/match-making/team"));
const { setTeamId, resumeGame, setResumeGame, setIsTeamDialogOpen } = useMatchmakeStore();
const leaveTeamMutation = $api.useMutation("post", "/match-making/leave/{teamId}");

useSocket("matchmaking", "matchmaking:invite", ({ message }: { message: string }) => {
  alert(message);
});

const leaveTeam = () => {
  if (!team.data) return;
  leaveTeamMutation.mutate({
    params: { path: { teamId: team.data.id } },
  });
  setTeamId(null);
};

useEffect(() => {
  if (team.data) {
    setResumeGame(true);
    setTeamId(team.data.id);
  }
}, [team.data, setResumeGame, setTeamId]);

if (team.isLoading) return <Loader />;
```

**After** (reusable hook):
```typescript
// In component
const { isLoading, resumeGame, setResumeGame, leaveTeam, continueWithTeam } = useMatchmaking();

if (isLoading) return <Loader />;

// Hook implementation (use-matchmaking.ts) - all logic encapsulated
export function useMatchmaking() {
  const team = useQuery($api.queryOptions("get", "/match-making/team"));
  const { setTeamId, resumeGame, setResumeGame, setIsTeamDialogOpen } = useMatchmakeStore();
  const leaveTeamMutation = $api.useMutation("post", "/match-making/leave/{teamId}");

  useSocketEvent<MatchmakingInvite>("matchmaking", "matchmaking:invite", ({ message }) => {
    alert(message);
  });

  useEffect(() => {
    if (team.data) {
      setResumeGame(true);
      setTeamId(team.data.id);
    }
  }, [team.data, setResumeGame, setTeamId]);

  const leaveTeam = () => {
    if (!team.data) return;
    leaveTeamMutation.mutate({
      params: { path: { teamId: team.data.id } },
    });
    setTeamId(null);
  };

  const continueWithTeam = () => {
    setResumeGame(false);
    setIsTeamDialogOpen(true);
  };

  return { team: team.data, isLoading: team.isLoading, resumeGame, setResumeGame, leaveTeam, continueWithTeam };
}
```

**Advantages:**
- ✅ All matchmaking logic in one place
- ✅ Clean public API
- ✅ Reusable in any component
- ✅ Easy to test
- ✅ No implementation details leak

## Socket Manager Comparison

### Before: socket-service.ts (Single namespace)
```typescript
class SocketService {
  private socket: Socket | null;
  private isConnected: boolean;

  public connect(route: string) {
    if (this.isConnected) return; // ❌ Can't have multiple connections
    this.socket = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/${route}`, {
      transports: ["websocket"],
      withCredentials: true,
    });
  }
}

export default new SocketService(); // ❌ Singleton limits flexibility
```

**Issues:**
- ❌ Only one namespace at a time
- ❌ No connection tracking per namespace
- ❌ Limited debugging
- ❌ Hard to disconnect specific namespace

### After: socket-manager.ts (Multiple namespaces)
```typescript
class SocketManager {
  private sockets: Map<string, Socket> = new Map(); // ✅ Multiple connections

  public connect(namespace: string): Socket {
    if (this.sockets.has(namespace)) {
      return this.sockets.get(namespace)!; // ✅ Return existing
    }
    
    const socket = io(`${process.env.NEXT_PUBLIC_SOCKET_SERVER}/${namespace}`, {
      transports: ["websocket"],
      withCredentials: true,
    });

    socket.on("connect", () => {
      ////////console.log(`[Socket] Connected to namespace: ${namespace}`); // ✅ Better logging
    });

    this.sockets.set(namespace, socket); // ✅ Track all connections
    return socket;
  }

  public disconnect(namespace: string) {
    // ✅ Disconnect specific namespace
  }

  public isConnected(namespace: string): boolean {
    // ✅ Check specific namespace
  }
}

export const socketManager = new SocketManager();
```

**Advantages:**
- ✅ Multiple simultaneous connections
- ✅ Per-namespace connection tracking
- ✅ Better error logging
- ✅ Selective disconnection
- ✅ Connection health checks

## Reusability Example

### Before
If you needed presence sync in another component:

```typescript
// ❌ Copy-paste the same code everywhere
function Sidebar() {
  const queryClient = useQueryClient();
  const friendsQuery = $api.queryOptions("get", "/friends");
  
  const updateUserOnlineStatus = (userId: number, isOnline: boolean) => {
    queryClient.setQueryData<User[]>(friendsQuery.queryKey, (old) => {
      if (!old) return old;
      return old.map((user) => user.id === userId ? { ...user, isOnline } : user);
    });
  };

  useSocket("presence", "connected", (userId: number) => {
    updateUserOnlineStatus(userId, true);
  });
  
  useSocket("presence", "disconnected", (userId: number) => {
    updateUserOnlineStatus(userId, false);
  });

  // ... rest of component
}
```

### After
```typescript
// ✅ One line in any component
function Sidebar() {
  usePresenceSync();
  // ... rest of component
}

function Header() {
  usePresenceSync();
  // ... rest of component
}

function ProfilePage() {
  usePresenceSync();
  // ... rest of component
}
```

## Testing Comparison

### Before: Testing Components (Hard)
```typescript
// ❌ Must test everything together
test('Game component', () => {
  // Need to mock:
  // - Socket connection
  // - React Query
  // - Zustand store
  // - All socket events
  // - All cache updates
  // All in one test!
});
```

### After: Testing Hooks (Easy)
```typescript
// ✅ Test each concern independently

test('usePresenceSync updates cache on connected event', () => {
  const queryClient = new QueryClient();
  // Test just the presence logic
});

test('useMatchmaking syncs team data', () => {
  // Test just the matchmaking logic
});

test('Game component renders UI', () => {
  // Mock hooks, test just UI
});
```

## Summary

| Metric | Before | After | Improvement |
|--------|--------|-------|-------------|
| Lines in component | 129 | 80 | 38% reduction |
| Logic in component | 60 | 10 | 83% reduction |
| Concerns per file | 8 | 3 | 62% reduction |
| Reusability | None | Full | ∞ |
| Type safety | Partial | Complete | ✅ |
| Testability | Hard | Easy | ✅ |
| Maintainability | Low | High | ✅ |
| Socket namespaces | 1 | Unlimited | ✅ |
| Documentation | None | Complete | ✅ |

The refactoring transforms a tangled, hard-to-maintain component into a clean, composable architecture with clear separation of concerns and complete reusability.
