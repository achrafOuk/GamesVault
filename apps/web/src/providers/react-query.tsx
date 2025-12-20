"use client";

// import { MutationCache } from "@tanstack/query-core";
import {MutationCache, QueryClient, QueryClientProvider} from "@tanstack/react-query";
import type { FetchOptions } from "openapi-fetch";
import type React from "react";

declare module "@tanstack/react-query" {
	interface Register {
		mutationMeta: {
			invalidatesQueries?: readonly string[] | string[];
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
		onSettled: (_data, _error, _variables, _context, mutation) => {
			if (mutation.meta?.invalidatesQueries) {
				queryClient.invalidateQueries({
					queryKey: mutation.meta.invalidatesQueries,
				});
			}
		},
	}),
	defaultOptions: {
		queries: {
			staleTime: 5 * 60 * 1000, // Example stale time
			retry: false,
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