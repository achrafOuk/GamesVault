"use client";
import Loader from "@/components/loader";
import { LoginDialog } from "@/features/login/components/login-dialog";
import { $api } from "@/utils/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
	const router = useRouter();
	const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

	useEffect(() => {
		if (me) {
			router.replace("/dashboard");
		}
	}, [me, router]);

	if (isLoading) return <Loader />;
	if (isError || !me) return <LoginDialog />;
	return <Loader />;
}
