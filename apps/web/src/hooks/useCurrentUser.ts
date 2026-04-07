"use client";

import { useMemo } from "react";

interface CurrentUser {
	id: number | null;
	username: string | null;
	isAuthenticated: boolean;
}

/**
 * Hook to get current user information from JWT token
 * Extracts user data from localStorage access_token
 */
export function useCurrentUser(): CurrentUser {
	return useMemo(() => {
		if (typeof window === "undefined") {
			return { id: null, username: null, isAuthenticated: false };
		}

		try {
			const token = localStorage.getItem("access_token");
			if (!token) {
				return { id: null, username: null, isAuthenticated: false };
			}

			const payload = JSON.parse(atob(token.split(".")[1]));
			
			return {
				id: payload.id ?? null,
				username: payload.username ?? null,
				isAuthenticated: true,
			};
		} catch (error) {
			console.error("Failed to parse JWT token:", error);
			return { id: null, username: null, isAuthenticated: false };
		}
	}, []); // Empty deps - token changes require page reload in current setup
}
