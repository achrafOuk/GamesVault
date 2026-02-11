"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pixelify_Sans } from "next/font/google";
import { useForm } from "react-hook-form";
import z from "zod";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { AddFriendDialog } from "@/features/game/components/molecules/add-friend-dialog";
import { FriendRequestsDialog } from "@/features/game/components/molecules/friend-requests-dialog";
import { InvitedDialog } from "@/features/game/components/molecules/invited-dialog";
import { ResumeDialog } from "@/features/game/components/molecules/resume-dialog";
import { GameDescription } from "@/features/game/components/organisms/game-description";
import { GameHeroSection } from "@/features/game/components/organisms/game-hero";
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
	// const { data: me } = $api.useQuery("get", "/auth/me");

	if (isLoading) {
		return <Loader />;
	}
	if (isError)
		return (
			<LoginDialog />
			// <GlobalLayout>
			// 	<div className="flex h-full w-full items-center justify-center">
			// 		<p className="font-medium text-red-500">
			// 			Failed to load matchmaking data. Please try again later.
			// 		</p>
			// 	</div>
			// </GlobalLayout>
		);
	return (
		<GlobalLayout>
			<InvitedDialog />
			<ResumeDialog />
			<FriendRequestsDialog />
			<AddFriendDialog />
			<div
				className={`flex ${pixelify.className} h-full w-full flex-col gap-2`}
			>
				<div>
					<p className={"font-medium text-xl"}>Available Games</p>
				</div>
				<GameHeroSection />
				<GameDescription />
			</div>
		</GlobalLayout>
	);
}
