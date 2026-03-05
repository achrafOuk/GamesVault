"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { CirclePercent, Trophy } from "lucide-react";
import { Pixelify_Sans } from "next/font/google";
import Image from "next/image";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { tomorrowSans } from "@/components/organism/header";
import { ChevronPx } from "@/features/game/components/atoms/chevron-px";
import { InvitedDialog } from "@/features/game/components/molecules/invited-dialog";
import { ResumeDialog } from "@/features/game/components/molecules/resume-dialog";
import { GameDescription } from "@/features/game/components/organisms/game-description";
import { GameHeroSection } from "@/features/game/components/organisms/game-hero";
import { PROFILE_IMG_PLACEHOLDER } from "@/features/game/constants";
import { useMatchmaking } from "@/features/game/hooks/use-matchmaking";
import { usePresenceSync } from "@/features/game/hooks/use-presence-sync";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";

export const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

const loginSchema = z.object({
	email: z.email("Invalid email address"),
	password: z.string().min(1, "Password is required"),
});

export const LoginDialog = () => {
	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm({
		resolver: zodResolver(loginSchema),
		mode: "onChange",
	});
	const { mutate } = $api.useMutation("post", "/auth/login");

	const login = (data: z.infer<typeof loginSchema>) => {
		mutate(
			{ body: data },
			{
				onSuccess: (data: any) => {
					// Store the token in localStorage
					if (data && typeof data === "object" && "token" in data) {
						tokenStorage.set(data.token as string);
					}
					window.location.reload();
				},
				onError: (error) => {
					window.location.reload();
					// console.error("Login failed:", error);
				},
			},
		);
	};
	return (
		<GlobalLayout>
			<div className="flex h-full w-full items-center justify-center">
				<form className="flex flex-col gap-3" onSubmit={handleSubmit(login)}>
					<p className="font-medium text-lg">Please log in to play the game.</p>
					<div className="flex flex-col gap-2">
						<div className="flex flex-col gap-1">
							<label htmlFor="email">email or username</label>
							<Input id="email" {...register("email")} />
						</div>
						<div className="flex flex-col gap-1">
							<label htmlFor="password">password</label>
							<Input id="password" type="password" {...register("password")} />
						</div>
					</div>
					<Button disabled={!isValid} type="submit">
						Login
					</Button>
				</form>
			</div>
		</GlobalLayout>
	);
};

export default function Game() {
	// Sync friend presence status via socket
	usePresenceSync();
	// Manage matchmaking state and team data
	const { isLoading, isError } = useMatchmaking();
	const { data: me } = $api.useQuery("get", "/auth/me");
	const gameStats = $api.useQuery(
		"get",
		"/game/stats/{userId}",
		{
			params: {
				path: {
					userId: me?.id || 0,
				},
			},
		},
		{
			enabled: !!me,
		},
	);
	const history = $api.useQuery("get", "/game/history/{userId}", {
		params: {
			path: {
				userId: me?.id || 0,
				limit: 10,
			},
		},
	});

	if (isLoading) {
		return <Loader />;
	}
	if (isError || !me) return <LoginDialog />;
	return (
		<GlobalLayout>
			<InvitedDialog />
			<ResumeDialog />
			<div
				className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
			>
				<div>
					<p className={"font-medium text-xl"}>Available Games</p>
				</div>
				<div className="flex h-full w-full gap-2">
					<div className="flex grow flex-col gap-2">
						<GameHeroSection />
						<GameDescription />
					</div>
					<div className="flex h-full w-1/3 flex-col gap-2 border-2 border-primary p-2 max-lg:hidden">
						<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
							<p className="text-xl">Game Profile</p>
						</div>
						<div className="flex gap-2 border border-amber-400 p-2">
							<Image
								src={me?.profilePic || PROFILE_IMG_PLACEHOLDER}
								width={80}
								height={80}
								alt="my profile image"
							/>
							<div className="flex flex-col justify-between">
								<p className="text-xl">{me?.firstName}</p>
								<p className="text-amber-400 text-sm">{me?.lastName}</p>
								<p className={`${tomorrowSans.className} text-primary text-xs`}>
									lvl 54
								</p>
							</div>
							<div className="ml-auto flex h-full">
								<ChevronPx side="right" />
							</div>
						</div>
						<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
							<p className="text-xl">Analytics</p>
						</div>
						<div className={`flex gap-2 ${tomorrowSans.className}`}>
							<div className="flex items-center gap-1 bg-amber-500/80 p-2">
								<Trophy />
								<p>{`${gameStats.data?.mvpCount || 0} MVP`}</p>
							</div>
							<div className="flex items-center gap-1 bg-green-500/80 p-2">
								{/* <Tenis /> */}
								<p>{`${gameStats.data?.totalGoals || 0} GOALS`}</p>
							</div>
							<div className="flex items-center gap-1 bg-purple-500/80 p-2">
								<CirclePercent />
								<p>{`${gameStats.data?.totalMatches ? Math.round((gameStats.data.totalGoals / gameStats.data.totalMatches) * 100) : 0}%`}</p>
							</div>
						</div>
						<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
							<p className="text-xl">Closest Friends</p>
						</div>
						<div className={`flex gap-1 ${tomorrowSans.className}`}>
							<div className="flex flex-col gap-1">
								<div className="h-28 w-28 bg-emerald-400" />
								<p className="text-sm">Jojo Sans</p>
								<div className="flex justify-center bg-primary p-2 text-sm">
									5 Matchs
								</div>
							</div>
						</div>
						<div className="flex justify-center gap-2 bg-amber-400 p-2 font-semibold text-black uppercase">
							<p className="text-xl">Latest Results</p>
						</div>
						<div className="flex flex-col">
							<div className="flex items-center justify-center gap-2 border border-primary p-2">
								<p>jojo</p>
								<div className="h-10 w-10 bg-red-300" />
								<p>3</p>
								<p>:</p>
								<p>3</p>
								<div className="h-10 w-10 bg-green-300" />
								<p>jojo</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</GlobalLayout>
	);
}
