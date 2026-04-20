"use client";

import {
	MutationCache,
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query";
import type React from "react";

declare module "@tanstack/react-query" {
	interface Register {
		mutationMeta: {
			invalidatesQueries?:
				| Array<string[]>
				| Array<readonly string[]>
				| readonly string[]
				| string[];
			successMessage?: string;
			errorMessage?: string;
		};
	}
}

const queryClient = new QueryClient({
	mutationCache: new MutationCache({
		onSuccess: (_data, _variables, _context, mutation) => {
			if (mutation.meta?.successMessage) {
				// toast.success(mutation.meta.successMessage);
			}
		},
		onError: (_error, _variables, _context, mutation) => {
			if (mutation.meta?.errorMessage) {
				// toast.error(mutation.meta.errorMessage);
			}
		},
		onSettled: async (_data, _error, _variables, _context, mutation) => {
			const keysToInvalidate = mutation.meta?.invalidatesQueries;

			if (Array.isArray(keysToInvalidate)) {
				// If it's a 2D array (array of keys), loop and invalidate each
				keysToInvalidate.forEach((key) => {
					queryClient.invalidateQueries({ queryKey: key as readonly string[] });
				});
			}
		},
	}),
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			staleTime: 5 * 60 * 1000, // Example stale time
			retry: 1, // Example retry count
		},
	},
});

export default function ReactQueryProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
}
