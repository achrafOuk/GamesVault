# Architecture Patterns Guide

This document describes the clean architecture patterns implemented for socket communication and API interactions.

## Overview

The codebase now follows a **layered architecture** with clear separation of concerns:

1. **Socket Layer** - Low-level socket connection management
2. **Hook Layer** - Reusable React hooks that combine socket events with business logic
3. **Component Layer** - UI components that consume hooks

## Core Utilities

### 1. Socket Manager (`socket-manager.ts`)

Manages multiple socket.io namespace connections simultaneously.

```typescript
import { socketManager } from "@/features/game/utils/socket-manager";

// Connect to a namespace
socketManager.connect("presence");

// Listen to events
socketManager.on("presence", "connected", (userId: number) => {
  ////////console.log("User connected:", userId);
});

// Emit events
socketManager.emit("matchmaking", "join-queue", { teamId: 123 });

// Disconnect
socketManager.disconnect("presence");
```

**Features:**
- Multiple namespace support (presence, matchmaking, game, etc.)
- Automatic reconnection handling
- Connection state tracking
- Proper cleanup on disconnect

### 2. Query Cache Helpers (`query-cache-helpers.ts`)

Type-safe utilities for updating React Query cache.

```typescript
import { updateListItem } from "@/utils/query-cache-helpers";

// Update a user in the friends list
updateListItem<User>(
  queryClient,
  friendsQueryKey,
  userId,
  (user) => ({ ...user, isOnline: true })
);
```

**Available helpers:**
- `updateListItem` - Update single item in array
- `updateListItems` - Update multiple items in array
- `addListItem` - Add item to array
- `removeListItem` - Remove item from array
- `updateItem` - Update single cached item

## React Hooks

### 3. useSocketEvent (`use-socket-event.ts`)

Base hook for listening to socket events with proper cleanup.

```typescript
import { useSocketEvent } from "@/features/game/hooks/use-socket-event";

// Listen to an event
useSocketEvent<number>(
  "presence",
  "connected",
  (userId) => {
    ////////console.log("User connected:", userId);
  },
  { enabled: true } // optional
);
```

**Features:**
- TypeScript generics for event payload types
- Stable callback references (no re-subscription on every render)
- Conditional enabling/disabling
- Automatic cleanup on unmount

### 4. usePresenceSync (`use-presence-sync.ts`)

High-level hook that syncs friend presence status.

```typescript
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";

function MyComponent() {
  // Automatically syncs friend online/offline status
  usePresenceSync();
  
  // Your component code...
}
```

**What it does:**
- Connects to `presence` namespace
- Listens to `connected` and `disconnected` events
- Updates friends query cache with online status
- No manual cache updates needed

### 5. useMatchmaking (`use-matchmaking.ts`)

Complete matchmaking state management hook.

```typescript
import { useMatchmaking } from "@/features/game/hooks/use-matchmaking";

function GamePage() {
  const {
    team,              // Current team data
    isLoading,         // Loading state
    resumeGame,        // Resume dialog state
    setResumeGame,     // Toggle resume dialog
    leaveTeam,         // Leave team function
    continueWithTeam,  // Continue with team function
  } = useMatchmaking();
  
  // All matchmaking logic is handled internally
}
```

**What it does:**
- Fetches current team data
- Listens to matchmaking invites
- Syncs team state with Zustand store
- Provides team management functions
- Handles all socket events related to matchmaking

## Usage Examples

### Example 1: Adding a new socket feature

```typescript
// 1. Create a custom hook (e.g., use-chat-sync.ts)
import { useSocketEvent } from "@/features/game/hooks/use-socket-event";
import { useQueryClient } from "@tanstack/react-query";
import { addListItem } from "@/utils/query-cache-helpers";
import { $api } from "@/utils/api";

interface ChatMessage {
  id: number;
  userId: number;
  message: string;
  timestamp: string;
}

export function useChatSync(channelId: string) {
  const queryClient = useQueryClient();
  const messagesQuery = $api.queryOptions("get", "/chat/{channelId}/messages", {
    params: { path: { channelId } }
  });

  // Listen for new messages
  useSocketEvent<ChatMessage>(
    "chat",
    "message:new",
    (message) => {
      addListItem(queryClient, messagesQuery.queryKey, message);
    }
  );

  // Listen for message edits
  useSocketEvent<ChatMessage>(
    "chat",
    "message:edit",
    (message) => {
      updateListItem(
        queryClient,
        messagesQuery.queryKey,
        message.id,
        () => message
      );
    }
  );
}

// 2. Use in component
function ChatComponent({ channelId }: { channelId: string }) {
  useChatSync(channelId);
  
  // Your UI code...
}
```

### Example 2: Emitting socket events

```typescript
import { useSocketEmit } from "@/features/game/hooks/use-socket-event";

function InviteButton({ friendId }: { friendId: number }) {
  const { emit, isConnected } = useSocketEmit("matchmaking");
  
  const handleInvite = () => {
    if (isConnected()) {
      emit("invite:send", { friendId });
    }
  };
  
  return <button onClick={handleInvite}>Invite</button>;
}
```

### Example 3: Conditional socket listening

```typescript
function GameLobby() {
  const [inLobby, setInLobby] = useState(false);
  
  // Only listen to lobby events when in lobby
  useSocketEvent(
    "game",
    "lobby:update",
    (data) => {
      ////////console.log("Lobby updated:", data);
    },
    { enabled: inLobby }
  );
  
  // Your component code...
}
```

## Migration Guide

### Before (Old Pattern)

```typescript
// ❌ Old way - mixed concerns
function Game() {
  const queryClient = useQueryClient();
  const friendsQuery = $api.queryOptions("get", "/friends");
  
  const updateUserOnlineStatus = (userId: number, isOnline: boolean) => {
    queryClient.setQueryData<User[]>(friendsQuery.queryKey, (old) => {
      if (!old) return old;
      return old.map((user) =>
        user.id === userId ? { ...user, isOnline } : user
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
  
  // More component code...
}
```

### After (New Pattern)

```typescript
// ✅ New way - clean and reusable
function Game() {
  usePresenceSync();
  
  // Component is now 80% cleaner!
}
```

## Best Practices

1. **One Hook Per Feature** - Create a dedicated hook for each socket feature (presence, matchmaking, chat, etc.)

2. **Type Safety** - Always use TypeScript generics for socket event payloads:
   ```typescript
   useSocketEvent<{ userId: number; status: string }>
   ```

3. **Query Cache Updates** - Use the helper functions instead of manual `setQueryData`:
   ```typescript
   // ✅ Good
   updateListItem(queryClient, queryKey, id, updater);
   
   // ❌ Avoid
   queryClient.setQueryData(queryKey, (old) => { /* manual logic */ });
   ```

4. **Conditional Listening** - Only connect when needed:
   ```typescript
   useSocketEvent("game", "event", handler, { enabled: isInGame });
   ```

5. **Namespace Organization** - Group related events by namespace:
   - `presence` - User online/offline status
   - `matchmaking` - Team and queue events
   - `game` - In-game events
   - `chat` - Chat messages and typing indicators

6. **Error Handling** - Socket manager logs errors automatically, but add user-facing error handling in hooks:
   ```typescript
   useSocketEvent("game", "error", (error) => {
     toast.error(error.message);
   });
   ```

## File Structure

```
src/
├── utils/
│   └── query-cache-helpers.ts       # Reusable cache update utilities
├── features/
│   └── game/
│       ├── hooks/
│       │   ├── use-socket-event.ts    # Base socket hook
│       │   ├── use-presence-sync.ts   # Presence feature hook
│       │   ├── use-matchmaking.ts     # Matchmaking feature hook
│       │   └── use-socket.ts          # Legacy compatibility
│       └── utils/
│           └── socket-manager.ts      # Socket connection manager
```

## Benefits

1. **Separation of Concerns** - Socket logic separated from UI components
2. **Reusability** - Hooks can be used in any component
3. **Type Safety** - Full TypeScript support with generics
4. **Testability** - Hooks can be tested independently
5. **Maintainability** - Changes to socket logic centralized in hooks
6. **Performance** - Stable callback references prevent unnecessary re-subscriptions
7. **Multiple Namespaces** - Connect to different socket namespaces simultaneously

## Future Improvements

1. **Socket Event Types** - Generate TypeScript types for all socket events (similar to OpenAPI types)
2. **Retry Logic** - Add exponential backoff for failed connections
3. **Offline Support** - Queue events when offline, send when reconnected
4. **DevTools** - Add socket event logging in development mode
5. **Testing Utilities** - Create mock socket manager for unit tests
