"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { ProfileLayout } from "@/features/profile/profile-layout";
import { $api } from "@/utils/api";

export default function ProfilePage() {
    const router = useRouter();
    const { data: me, isLoading, isError } = $api.useQuery("get", "/auth/me");

    useEffect(() => {
        if (!isLoading && (isError || !me)) router.replace("/");
    }, [isLoading, isError, me, router]);

    if (isLoading || isError || !me) return <Loader />;

    return (
        <GlobalLayout>
            <div className="mx-auto w-full max-w-4xl py-6">
                <ProfileLayout />
            </div>
        </GlobalLayout>
    );
}
