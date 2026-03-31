"use client";
import Loader from "@/components/loader";
import { SignupDialog } from "@/features/login/components/signup-dialog";
import { $api } from "@/utils/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Signup() {
	const router = useRouter();
	const { data: me, isLoading } = $api.useQuery("get", "/auth/me");

	useEffect(() => {
		if (me) {
			router.replace("/game");
		}
	}, [me, router]);

	if (isLoading) return <Loader />;
	if (!me) return <SignupDialog />;
	return <Loader />;
}
