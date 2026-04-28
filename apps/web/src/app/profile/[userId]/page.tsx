"use client";
import { useParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { ProfileTemplate } from "@/features/profile/components/profile-template";

function ProfileComponent() {
	const params = useParams();
	useEffect(() => {
		console.log("useEffect params", params);
	}, [params]);

	return (
		<GlobalLayout>
			<ProfileTemplate userId={Number(params.userId)} />
		</GlobalLayout>
	);
}

export default function ProfilePage() {
	return (
		<Suspense fallback={<Loader />}>
			<ProfileComponent />
		</Suspense>
	);
}
