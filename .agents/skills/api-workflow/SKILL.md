---
name: api-workflow
description: "Type-safe API fetching workflow using openapi-react-query. Use when working with API calls, queries, mutations, server state, or data fetching. Covers: (1) useQuery patterns for GET requests, (2) useMutation patterns for POST/PATCH/DELETE, (3) Query options and cache management, (4) Optimistic updates and invalidation, (5) Custom hooks for complex data fetching, (6) Dependent queries and conditional fetching"
license: MIT
allowed-tools: Read, Write, Edit, Glob, Grep
triggers:
  - fetch
  - query
  - mutation
  - API call
  - useQuery
  - useMutation
  - get data
  - post request
  - update
  - delete
  - endpoint
  - $api
  - server data
  - data fetching
---

# API Workflow - Type-Safe Data Fetching

## Overview

This skill defines the type-safe API fetching workflow using **openapi-react-query**. All API interactions MUST use React Query through the `$api` client. Never use fetch, axios, or useState for server data.

## Setup Requirements

### Dependencies

- `openapi-fetch` - Type-safe fetch client
- `openapi-react-query` - React Query integration
- `openapi-typescript` - Type generation from OpenAPI spec
- `@tanstack/react-query` v5 - Data fetching library

### Configuration Files

- `apps/web/src/utils/api.ts` - API client setup with auth interceptor
- `apps/web/src/types/api.d.ts` - Generated types (DO NOT edit manually)
- `apps/web/src/providers/react-query.tsx` - QueryClient configuration
- `apps/web/src/utils/query-cache-helpers.ts` - Cache manipulation utilities

### Generate Types

```bash
pnpm run api:generate  # Fetches OpenAPI spec from http://localhost:3000/docs/json
```

Run this whenever the backend API schema changes.

## Core Rules

✅ **DO:**

- Use `$api.useQuery` for all GET requests
- Use `$api.useMutation` for all POST/PATCH/DELETE requests
- Use default values for array queries: `data = []`
- Extract complex query logic into custom hooks
- Use `enabled` option for dependent queries
- Always derive queryKeys from `$api.queryOptions()` - NEVER manually define them
- Handle both `isLoading` and `isError` states
- Use optimistic updates for user-facing actions

❌ **DON'T:**

- Don't use useState or useEffect for server data
- Don't use fetch, axios, or any other HTTP client
- Don't manually define queryKey arrays - always use `queryOptions()`
- Don't skip error handling in mutations
- Don't forget default values for array data

## TypeScript Note

All types are auto-generated from OpenAPI schema in `types/api.d.ts`. The `$api` client provides full type safety - method signatures, params, and response types are all inferred automatically.

---

## Queries ($api.useQuery)

### Pattern 1: Simple Query

```typescript
// Fetch data from an endpoint
const { data, isLoading, isError } = $api.useQuery("get", "/friends");
// - Returns typed data based on OpenAPI schema
// - Automatically caches and deduplicates requests
// - Use default values: data = []
```

### Pattern 2: Query with Path Parameters

```typescript
// Fetch data with dynamic path params
const { data: stats } = $api.useQuery(
  "get",
  "/game/stats/{userId}",
  { params: { path: { userId: user?.id || 0 } } },
  { enabled: !!user },
);
// - Path params go in params.path object
// - Always use `enabled` when params depend on other data
```

### Pattern 3: Query with Path and Query Parameters

```typescript
// Fetch with both path and query params
const { data: matches } = $api.useQuery("get", "/game/history/{userId}", {
  params: {
    path: { userId: userId },
    query: { limit: 10, offset: 0 },
  },
});
// - Path params: params.path
// - Query params: params.query
```

### Pattern 4: Query with Default Values

```typescript
// Provide defaults to avoid null checks
const { data: items = [], isLoading } = $api.useQuery("get", "/items");
// - Always default arrays to []
// - Prevents "Cannot read property 'map' of undefined"
```

---

## Dependent Queries

Dependent queries fetch data based on results from other queries. ALWAYS use the `enabled` option.

### Basic Dependency

```typescript
// Wait for primary query before fetching dependent data
const { data: user } = $api.useQuery("get", "/auth/me");
const { data: stats } = $api.useQuery(
  "get",
  "/game/stats/{userId}",
  { params: { path: { userId: user?.id || 0 } } },
  { enabled: !!user },
);
// Rule: enabled: !!dependency prevents fetching with invalid params
```

### Multiple Dependencies

```typescript
// Chain multiple dependent queries
const { data: user } = $api.useQuery("get", "/auth/me");
const { data: team } = $api.useQuery(
  "get",
  "/team/{id}",
  { params: { path: { id: user?.teamId || 0 } } },
  { enabled: !!user?.teamId },
);
const { data: room } = $api.useQuery(
  "get",
  "/room/{id}",
  { params: { path: { id: team?.roomId || "" } } },
  { enabled: !!team?.roomId },
);
// Check nested properties in enabled condition
```

### Conditional Fetching

```typescript
// User-controlled fetching
const [shouldFetch, setShouldFetch] = useState(false);
const { data } = $api.useQuery(
  "get",
  "/notifications",
  {},
  { enabled: shouldFetch },
);
// enabled can be any boolean expression
```

**Rule:** Always use `enabled` when query parameters depend on other data or user actions.

---

## Query Options ($api.queryOptions)

Use `queryOptions()` to extract queryKeys and reuse query configuration.

### Pattern 1: Extract Query Key

```typescript
// Get queryKey for cache operations
const meOptions = $api.queryOptions("get", "/auth/me");
const meQueryKey = meOptions.queryKey;

// Use in invalidation
queryClient.invalidateQueries({ queryKey: meQueryKey });

// Rule: NEVER manually define keys - always use queryOptions()
```

### Pattern 2: Reuse Query Configuration

```typescript
// Define once, use multiple times
const teamOptions = $api.queryOptions("get", "/team");

const teamQuery = useQuery(teamOptions);
const teamMutation = $api.useMutation("post", "/team/join", {
  meta: {
    invalidatesQueries: teamOptions.queryKey as readonly string[],
  },
});
```

### Pattern 3: With Transformations

```typescript
// Combine with useQuery for transformations
const options = $api.queryOptions("get", "/auth/me");
const { data } = useQuery({
  ...options,
  select: (data) => ({
    ...data,
    fullName: `${data.firstName} ${data.lastName}`,
  }),
});
```

---

## Mutations ($api.useMutation)

### Pattern 1: Simple Mutation

```typescript
// Basic POST/PATCH/DELETE
const { mutate, isPending } = $api.useMutation("post", "/friends/request");

mutate(
  { body: { friend_id: friendId } },
  {
    onSuccess: () => {
      // Handle success
    },
    onError: (error) => {
      // Handle error
    },
  },
);
// - body for request payload
// - onSuccess/onError for callbacks
```

### Pattern 2: Mutation with Path Parameters

```typescript
// Mutation with dynamic path
const { mutate } = $api.useMutation("delete", "/blocklist/{id}");

mutate({
  params: { path: { id: userId } },
});
```

### Pattern 3: Mutation with Async/Await

```typescript
// Use mutateAsync for promise-based flow
const mutation = $api.useMutation("patch", "/users/{id}");

const handleUpdate = async () => {
  try {
    await mutation.mutateAsync({
      params: { path: { id: userId } },
      body: { nickname: "newname" },
    });
    // Continue after success
  } catch (error) {
    // Handle error
  }
};
```

### Pattern 4: Mutation with Error Handling

```typescript
// Basic error handling pattern
const { mutate, isError, error } = $api.useMutation("post", "/endpoint");

mutate(
  { body: data },
  {
    onError: (error) => {
      console.error(error);
    },
  },
);
```

---

## Cache Management

Choose the right strategy based on your use case.

### Strategy 1: Invalidation Only (Simple, Reliable)

```typescript
// Refetch after mutation completes
const mutation = $api.useMutation("post", "/friends/accept", {
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: friendsKey });
  },
});

// When to use:
// - Simple mutations
// - No immediate feedback needed
// - Always correct, never shows stale data
```

### Strategy 2: Optimistic Update (Fast, Better UX)

```typescript
// Update UI immediately, rollback on error
const friendsOptions = $api.queryOptions("get", "/friends");
const friendsKey = friendsOptions.queryKey;

const mutation = $api.useMutation("post", "/friends/request", {
  onMutate: async (variables) => {
    // Cancel outgoing queries
    await queryClient.cancelQueries({ queryKey: friendsKey });

    // Update cache optimistically
    const friendId = variables.body.friend_id;
    addListItem(queryClient, friendsKey, { id: friendId, status: "pending" });

    // Return snapshot for rollback
    return { previousData: queryClient.getQueryData(friendsKey) };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previousData) {
      queryClient.setQueryData(friendsKey, context.previousData);
    }
  },
  onSettled: () => {
    // Refetch to sync with server
    queryClient.invalidateQueries({ queryKey: friendsKey });
  },
});

// When to use:
// - User-facing actions (like, follow, friend)
// - List operations
// - Instant feedback improves UX
```

### Strategy 3: Meta Invalidation (Declarative)

```typescript
// Automatically invalidate on success
const friendsOptions = $api.queryOptions("get", "/friends");

const mutation = $api.useMutation("post", "/friends/accept", {
  meta: {
    invalidatesQueries: friendsOptions.queryKey as readonly string[],
  },
});

// When to use:
// - Clear 1-to-1 mutation-query relationships
// - Multiple mutations affecting same queries
// - Handled globally by MutationCache in react-query.tsx
```

### Cache Helper Functions

Available in `utils/query-cache-helpers.ts`:

```typescript
// Add item to array cache
addListItem(queryClient, queryKey, item);
// Use: After sending request, accepting invite

// Remove item from array cache
removeListItem(queryClient, queryKey, itemId);
// Use: After deleting, blocking, removing

// Update specific item in array
updateListItem(queryClient, queryKey, itemId, (item) => ({
  ...item,
  updated: true,
}));
// Use: After updating single item properties

// Update entire cache
updateItem(queryClient, queryKey, (old) => ({ ...old, newField: value }));
// Use: After updating single resource
```

**When to use each strategy:**

- **Invalidation:** Default choice, always works, slight delay
- **Optimistic:** User-facing actions, instant feedback needed
- **Meta:** Clear relationships, multiple mutations to same data

---

## Custom Hooks

Extract complex query logic into custom hooks for reusability and separation of concerns.

### When to Extract to Custom Hook

- 2+ related queries
- Derived/computed state from queries
- Complex mutation logic with cache updates
- Reusable across multiple components

### Custom Hook Template

```typescript
// File: features/[feature]/hooks/use-[feature]-data.ts
import { $api } from "@/utils/api";
import { useMemo } from "react";

export function use[Feature]Data() {
  // 1. Primary query
  const { data: primary, isLoading, isError } = $api.useQuery("get", "/primary");

  // 2. Dependent queries
  const { data: secondary } = $api.useQuery(
    "get",
    "/secondary/{id}",
    { params: { path: { id: primary?.id || 0 } } },
    { enabled: !!primary }
  );

  // 3. Derived state (use useMemo for expensive computations)
  const computed = useMemo(() => {
    if (!primary) return null;
    return calculateSomething(primary);
  }, [primary]);

  // 4. Return everything components need
  return {
    primary,
    secondary,
    computed,
    isLoading,
    isError
  };
}
```

### Mutation Hook Template

```typescript
// File: features/[feature]/hooks/use-[action]-[resource].ts
import { useQueryClient } from "@tanstack/react-query";
import { $api } from "@/utils/api";
import { updateItem } from "@/utils/query-cache-helpers";

export function use[Action][Resource]() {
  const queryClient = useQueryClient();
  const resourceOptions = $api.queryOptions("get", "/resource");
  const resourceKey = resourceOptions.queryKey;

  const mutation = $api.useMutation("patch", "/resource/{id}", {
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: resourceKey });
      const previous = queryClient.getQueryData(resourceKey);

      // Optimistic update
      updateItem(queryClient, resourceKey, (old) => ({
        ...old,
        ...variables.body
      }));

      return { previous };
    },
    onError: (err, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(resourceKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: resourceKey });
    }
  });

  return mutation;
}
```

### Naming Conventions

- Queries: `use[Feature]Data` (e.g., `useProfileData`, `useDashboardData`)
- Mutations: `use[Action][Resource]` (e.g., `useUpdateProfile`, `useCreateTeam`)

---

## Common Workflows

### Workflow 1: Adding a New Query

1. **Determine dependencies** → Does this query need data from another query?
   - Yes → Use `enabled: !!dependency`
   - No → Standard query

2. **Check if transformation needed** → Do you need to transform the response?
   - Yes → Use `select` option with `queryOptions()`
   - No → Use `$api.useQuery` directly

3. **Check complexity** → Multiple queries or derived state?
   - Yes → Extract to custom hook in `features/[feature]/hooks/use-[feature]-data.ts`
   - No → Keep in component

4. **Always provide default values** → Especially for arrays
   - `data = []` for arrays
   - `data ?? defaultValue` for primitives

### Workflow 2: Adding a Mutation

1. **Choose cache strategy**
   - Simple mutation → Use invalidation only (`onSettled`)
   - User-facing action → Use optimistic update (`onMutate` + rollback)
   - Clear relationship → Use meta invalidation

2. **Extract queryKey**

   ```typescript
   const options = $api.queryOptions("get", "/related-data");
   const queryKey = options.queryKey;
   ```

3. **Implement mutation**
   - Add `onMutate` for optimistic updates
   - Add `onError` for rollback
   - Add `onSettled` for invalidation

4. **Complex logic?** → Extract to custom hook
   - File: `features/[feature]/hooks/use-[action]-[resource].ts`

### Workflow 3: Handling Loading & Error States

```typescript
const { data, isLoading, isError } = $api.useQuery("get", "/endpoint");

// Always handle both states before rendering
if (isLoading) return <LoadingSpinner />;
if (isError || !data) return <ErrorMessage />;

return <YourComponent data={data} />;
```

**Rule:** Always handle `isLoading` and `isError` states before accessing data.

---

## File Organization

### Custom Hooks Location

```
apps/web/src/features/[feature]/hooks/
  use-[feature]-data.ts          # Query hooks
  use-[action]-[resource].ts     # Mutation hooks
```

Examples:

- `features/profile/hooks/use-profile-data.ts`
- `features/profile/hooks/use-update-profile.ts`
- `features/dashboard/hooks/use-dashboard-data.ts`

### When to Create Custom Hooks

- **YES:** Multiple related queries
- **YES:** Complex mutations with cache updates
- **YES:** Reusable query logic across components
- **YES:** Business logic derived from queries
- **NO:** Simple one-off queries
- **NO:** Component-specific mutations without cache logic

### Direct Component Usage

Use `$api.useQuery` or `$api.useMutation` directly in components for:

- Simple one-off queries
- Component-specific mutations
- No derived state needed
- Not reused elsewhere

---

## Examples by Use Case

### Use Case 1: User Profile Page

```typescript
// Custom hook: features/profile/hooks/use-profile-data.ts
export function useProfileData() {
  const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

  const { data: gameStats } = $api.useQuery(
    "get",
    "/game/stats/{userId}",
    { params: { path: { userId: me?.id || 0 } } },
    { enabled: !!me },
  );

  const level = useMemo(() => {
    const xp = gameStats ? gameStats.wins * 3 : 0;
    return Math.floor(xp / 10) + 1;
  }, [gameStats]);

  return { me, gameStats, level, isLoading, isError };
}
```

### Use Case 2: Friend List Management

```typescript
// Custom hook: features/friends/hooks/use-friends-data.ts
export function useFriendsData() {
  const queryClient = useQueryClient();
  const friendsOptions = $api.queryOptions("get", "/friends");
  const friendsKey = friendsOptions.queryKey;

  const { data: friends = [] } = useQuery(friendsOptions);

  const acceptMutation = $api.useMutation("post", "/friends/accept", {
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: friendsKey });
      // Optimistic update logic
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: friendsKey });
    },
  });

  return {
    friends,
    acceptRequest: acceptMutation.mutate,
  };
}
```

### Use Case 3: Real-time Data with Polling

```typescript
// Poll for updates every 15 seconds
const { data: notifications } = $api.useQuery(
  "get",
  "/notifications",
  {},
  {
    refetchInterval: 15000,
  },
);
```

---

## Quick Reference

### Import Statements

```typescript
import { $api } from "@/utils/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addListItem,
  removeListItem,
  updateListItem,
  updateItem,
} from "@/utils/query-cache-helpers";
```

### Common Patterns Checklist

- [ ] Query has default value if array: `data = []`
- [ ] Dependent query uses `enabled: !!dependency`
- [ ] QueryKey extracted via `queryOptions()`, not manually defined
- [ ] Mutation has cache invalidation strategy
- [ ] Loading and error states are handled
- [ ] Complex logic extracted to custom hook
- [ ] Optimistic updates include rollback on error

---

## Troubleshooting

### Query not fetching

- Check `enabled` option - is it false?
- Check if component is mounted
- Check network tab for failed requests

### Stale data showing

- Add `queryClient.invalidateQueries()` after mutation
- Check if queryKey matches between query and invalidation
- Use `onSettled` to ensure invalidation runs

### Type errors with mutations

- Verify endpoint exists in `types/api.d.ts`
- Run `pnpm run api:generate` to update types
- Check parameter structure matches OpenAPI spec

### Cache not updating

- Verify queryKey is correct (use `queryOptions()`)
- Check if `onMutate` is running (add console.log)
- Ensure `queryClient` is from `useQueryClient()` hook

---

## Summary

This API workflow ensures type-safe, performant data fetching across the application. Key principles:

1. **Always use React Query** - Never useState for server data
2. **Always use queryOptions()** - Never manually define queryKeys
3. **Handle dependencies** - Use `enabled` for dependent queries
4. **Choose cache strategy** - Invalidation, optimistic, or meta
5. **Extract complexity** - Custom hooks for reusable logic
6. **Handle states** - Always check isLoading and isError

Follow these patterns consistently for maintainable, predictable data fetching.
