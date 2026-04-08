"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tokenStorage } from "@/lib/token";

export default function AuthCallbackPage() {
	const router = useRouter();
	const params = useSearchParams();

	useEffect(() => {
		const token = params.get("token");
		if (token) {
			tokenStorage.set(token);
			router.replace("/dashboard");
		} else {
			router.replace("/");
		}
	}, [params, router]);

	return null;
}
