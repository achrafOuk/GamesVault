"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { $api } from "@/utils/api";

export default function UserProfilePage({
    params,
}: {
    params: Promise<{ userId: string }>;
}) {
    const { userId } = use(params);
    const router = useRouter();
    const { data: me } = $api.useQuery("get", "/auth/me");

    const { data: user, isLoading: userLoading } = $api.useQuery(
        "get",
        "/users/{id}",
        { params: { path: { id: Number(userId) } } },
        { staleTime: 0 },
    );

    const { data: gameStats, isLoading: statsLoading } = $api.useQuery(
        "get",
        "/game/stats/{userId}",
        { params: { path: { userId: Number(userId) } } },
        { enabled: !!user, staleTime: 0 },
    );

    // Redirect to own profile page
    if (me && me.id === Number(userId)) {
        router.replace("/profile");
        return <Loader />;
    }

    if (userLoading || statsLoading) return (
        <GlobalLayout>
            <Loader />
        </GlobalLayout>
    );

    if (!user) return (
        <GlobalLayout>
            <div className="flex h-[60vh] items-center justify-center">
                <p className="text-sm text-muted-foreground">User not found.</p>
            </div>
        </GlobalLayout>
    );

    const totalXp = gameStats
        ? (gameStats as { wins: number; totalGoals: number; totalAssists: number }).wins * 3
          + (gameStats as { wins: number; totalGoals: number; totalAssists: number }).totalGoals
          + (gameStats as { wins: number; totalGoals: number; totalAssists: number }).totalAssists
        : 0;
    const level = Math.floor(totalXp / 10) + 1;
    const xpCurrent = totalXp % 10;

    const initials = (user as { nickname: string }).nickname
        ?.split(/[\s_-]/)
        .map((p: string) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) ?? "?";

    const u = user as {
        id: number;
        nickname: string;
        firstName: string;
        lastName: string;
        profilePic?: string;
        quote?: string;
        isOnline: boolean;
    };

    const stats = gameStats as {
        wins: number;
        totalGoals: number;
        totalAssists: number;
        totalMatches: number;
        mvpCount: number;
    } | undefined;

    return (
        <GlobalLayout>
            <div className="mx-auto w-full max-w-4xl py-6">
                {/* Banner */}
                <section className="relative overflow-hidden rounded-xl border border-border bg-background/40">
                    <div
                        className="h-32 w-full md:h-40"
                        style={{
                            background:
                                "linear-gradient(135deg, #1a1040 0%, #0d1b3e 30%, #162040 50%, #1a1040 70%, #0d0d2b 100%)",
                        }}
                    />
                    <div className="relative flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end md:gap-8">
                        <div className="-mt-12 relative z-10 md:-mt-14">
                            {u.profilePic ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={u.profilePic}
                                    alt={u.nickname}
                                    className="h-20 w-20 rounded-full border-4 border-background object-cover md:h-24 md:w-24"
                                />
                            ) : (
                                <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-background bg-gradient-to-br from-cyan-400 to-blue-600 md:h-24 md:w-24">
                                    <span className="text-xl font-bold text-white md:text-2xl">
                                        {initials}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-1 flex-col gap-0.5 md:pb-1">
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-bold text-foreground md:text-xl">
                                    {u.nickname}
                                </h2>
                                <span
                                    className={`h-2.5 w-2.5 rounded-full ${u.isOnline ? "bg-green-500" : "bg-gray-500"}`}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {u.firstName} {u.lastName}
                            </p>
                            {u.quote && (
                                <p className="mt-1 text-xs text-muted-foreground italic">
                                    &ldquo;{u.quote}&rdquo;
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-1.5 md:w-80 md:pb-1">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-primary">
                                    Level {level}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                    {xpCurrent}/10 XP
                                </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-primary transition-all"
                                    style={{ width: `${(xpCurrent / 10) * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats */}
                {stats && (
                    <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                            { label: "Matches", value: stats.totalMatches },
                            { label: "Wins", value: stats.wins },
                            { label: "Goals", value: stats.totalGoals },
                            { label: "MVP", value: stats.mvpCount },
                        ].map(({ label, value }) => (
                            <div
                                key={label}
                                className="flex flex-col items-center gap-1 rounded-xl border border-border bg-background/40 py-5"
                            >
                                <span className="text-2xl font-bold text-foreground">{value}</span>
                                <span className="text-xs text-muted-foreground">{label}</span>
                            </div>
                        ))}
                    </section>
                )}
            </div>
        </GlobalLayout>
    );
}
