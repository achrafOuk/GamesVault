"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import Loader from "@/components/loader";
import { tokenStorage } from "@/lib/token";

function AuthCallbackComponent() {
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

export default function AuthCallbackPage() {
	return (
		<Suspense fallback={<Loader />}>
			<AuthCallbackComponent />
		</Suspense>
	);
}
