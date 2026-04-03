# Socket & API Patterns - Quick Reference

## Import Cheatsheet

```typescript
// Socket hooks
import { useSocketEvent, useSocketEmit } from "@/features/game/hooks/use-socket-event";

// Query cache helpers
import { updateListItem, addListItem, removeListItem } from "@/utils/query-cache-helpers";

// Feature hooks
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";
import { useMatchmaking } from "@/features/game/hooks/use-matchmaking";

// API client
import { $api } from "@/utils/api";
```

## Common Patterns

### Listen to Socket Event
```typescript
useSocketEvent<PayloadType>("namespace", "event", (data) => {
  ////////console.log(data);
});
```

### Listen with Condition
```typescript
useSocketEvent("namespace", "event", handler, { enabled: isActive });
```

### Emit Socket Event
```typescript
const { emit } = useSocketEmit("namespace");
emit("event", { data: "value" });
```

### Update Item in List
```typescript
updateListItem<User>(queryClient, queryKey, userId, (user) => ({
  ...user,
  isOnline: true
}));
```

### Add Item to List
```typescript
addListItem(queryClient, queryKey, newItem);
```

### Remove Item from List
```typescript
removeListItem(queryClient, queryKey, itemId);
```

### Fetch Data with React Query
```typescript
const { data, isLoading, error } = useQuery(
  $api.queryOptions("get", "/endpoint")
);
```

### Mutate Data
```typescript
const mutation = $api.useMutation("post", "/endpoint");

mutation.mutate({
  body: { data: "value" },
  params: { path: { id: 123 } }
});
```

## Creating Custom Hooks

### Template for Feature Hook
```typescript
import { useQueryClient } from "@tanstack/react-query";
import { useSocketEvent } from "@/features/game/hooks/use-socket-event";
import { updateListItem } from "@/utils/query-cache-helpers";
import { $api } from "@/utils/api";

export function useYourFeature() {
  const queryClient = useQueryClient();
  const queryKey = $api.queryOptions("get", "/your-endpoint").queryKey;

  // Listen to socket events
  useSocketEvent<EventType>("namespace", "event", (data) => {
    // Update cache
    updateListItem(queryClient, queryKey, data.id, (item) => ({
      ...item,
      ...data
    }));
  });

  // Return public interface
  return {
    // your public API
  };
}
```

### Template for CRUD Socket Hook
```typescript
export function useCrudSync<T extends { id: number }>(
  namespace: string,
  queryKey: readonly unknown[]
) {
  const queryClient = useQueryClient();

  // Create
  useSocketEvent<T>(namespace, "created", (item) => {
    addListItem(queryClient, queryKey, item);
  });

  // Update
  useSocketEvent<T>(namespace, "updated", (item) => {
    updateListItem(queryClient, queryKey, item.id, () => item);
  });

  // Delete
  useSocketEvent<{ id: number }>(namespace, "deleted", ({ id }) => {
    removeListItem(queryClient, queryKey, id);
  });
}
```

## Socket Namespaces

Organize by feature:

- **`presence`** - User online/offline status
- **`matchmaking`** - Queue, teams, invites
- **`game`** - In-game events, state updates
- **`chat`** - Messages, typing indicators
- **`notifications`** - Global notifications

## Debugging

### Check Socket Connection
```typescript
import { socketManager } from "@/features/game/utils/socket-manager";

////////console.log(socketManager.isConnected("namespace")); // true/false
```

### Monitor Socket Events
Socket manager automatically logs:
- ✅ Connections: `[Socket] Connected to namespace: xxx`
- ❌ Disconnections: `[Socket] Disconnected from namespace: xxx`
- ⚠️ Errors: `[Socket] Connection error in namespace: xxx`

### Check Query Cache
```typescript
import { useQueryClient } from "@tanstack/react-query";

const queryClient = useQueryClient();
const data = queryClient.getQueryData(queryKey);
////////console.log("Cache data:", data);
```

## Best Practices

✅ **DO**
- Use `useSocketEvent` for listening
- Use query cache helpers for updates
- Create feature-specific hooks
- Type socket event payloads
- Use conditional enabling when appropriate

❌ **DON'T**
- Don't manually manage socket connections
- Don't update cache with `setQueryData` directly
- Don't put socket logic in components
- Don't forget cleanup (hooks handle it)
- Don't create callback dependencies in render

## Performance Tips

1. **Stable Callbacks**: `useSocketEvent` uses refs internally
2. **Conditional Listening**: Use `enabled` option to prevent unnecessary connections
3. **Batch Updates**: Group multiple cache updates when possible
4. **Memoization**: Memoize complex callbacks with `useCallback`

## TypeScript Tips

### Define Event Payload Types
```typescript
interface UserConnectedEvent {
  userId: number;
  timestamp: string;
}

useSocketEvent<UserConnectedEvent>("presence", "connected", (event) => {
  // event is fully typed
});
```

### Extract Query Options
```typescript
const friendsQuery = $api.queryOptions("get", "/friends");
const queryKey = friendsQuery.queryKey;
const { data } = useQuery(friendsQuery);
```

### Type Cache Updates
```typescript
updateListItem<User>( // Explicit type
  queryClient,
  queryKey,
  userId,
  (user) => ({ ...user, isOnline: true }) // user is typed as User
);
```

## Common Issues & Solutions

### Issue: Socket not connecting
**Solution**: Check if namespace is correct and server is running
```typescript
socketManager.connect("namespace"); // Manual connect for debugging
```

### Issue: Cache not updating
**Solution**: Verify queryKey matches between query and update
```typescript
// Must be the same queryKey
const queryKey = $api.queryOptions("get", "/endpoint").queryKey;
updateListItem(queryClient, queryKey, ...); // Use same queryKey
```

### Issue: Re-subscriptions on every render
**Solution**: `useSocketEvent` handles this automatically, but avoid:
```typescript
// ❌ Bad: Inline callback changes every render
useSocketEvent("ns", "event", () => { doSomething(prop) });

// ✅ Good: Stable callback
const handleEvent = useCallback(() => { doSomething(prop) }, [prop]);
useSocketEvent("ns", "event", handleEvent);

// ✅ Better: useSocketEvent handles it with refs
useSocketEvent("ns", "event", () => { doSomething(prop) }); // Actually fine!
```

### Issue: Type errors with cache updates
**Solution**: Specify generic type explicitly
```typescript
updateListItem<YourType>(queryClient, queryKey, id, updater);
```

## Testing Patterns

### Mock Socket Events
```typescript
import { socketManager } from "@/features/game/utils/socket-manager";

jest.mock("@/features/game/utils/socket-manager");

test("handles socket event", () => {
  const mockCallback = jest.fn();
  socketManager.on("namespace", "event", mockCallback);
  
  // Simulate event
  mockCallback({ data: "test" });
  
  expect(mockCallback).toHaveBeenCalled();
});
```

### Test Cache Updates
```typescript
import { updateListItem } from "@/utils/query-cache-helpers";
import { QueryClient } from "@tanstack/react-query";

test("updates item in cache", () => {
  const queryClient = new QueryClient();
  const queryKey = ["test"];
  const items = [{ id: 1, name: "Test" }];
  
  queryClient.setQueryData(queryKey, items);
  
  updateListItem(queryClient, queryKey, 1, (item) => ({
    ...item,
    name: "Updated"
  }));
  
  const result = queryClient.getQueryData(queryKey);
  expect(result[0].name).toBe("Updated");
});
```

## See Also

- `ARCHITECTURE.md` - Comprehensive architecture guide
- `REFACTORING_SUMMARY.md` - Detailed refactoring explanation
- [React Query Docs](https://tanstack.com/query/latest)
- [Socket.IO Client Docs](https://socket.io/docs/v4/client-api/)
