"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { TwoFaSetup } from "@/features/dashboard/components/organisms/two-fa-setup";
import { $api } from "@/utils/api";

export default function Settings() {
	const router = useRouter();
	const { data: me, isLoading, isError, refetch } = $api.useQuery("get", "/auth/me");

	useEffect(() => {
		if (!isLoading && (isError || !me)) router.replace("/");
	}, [isLoading, isError, me, router]);

	const handleTwoFaChange = useCallback(() => {
		refetch();
	}, [refetch]);

	if (isLoading || isError || !me) return <Loader />;

	return (
		<GlobalLayout>
			<div className="mx-auto flex max-w-2xl flex-col gap-6 py-6">
				<h1 className="font-bold text-2xl uppercase tracking-wide">Settings</h1>
				<TwoFaSetup
					isTwoFaEnabled={me.isTwoFaEnabled}
					onStatusChange={handleTwoFaChange}
				/>
			</div>
		</GlobalLayout>
	);
}
