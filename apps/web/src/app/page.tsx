"use client";
import GlobalLayout from "@/components/layouts/global-layout";
import { $api } from "@/utils/api";

export default function Home() {
	const {mutate} = $api.useMutation("post", "/auth/login");

	return (
		<GlobalLayout>
			<div>a</div>
		</GlobalLayout>
	);
}
