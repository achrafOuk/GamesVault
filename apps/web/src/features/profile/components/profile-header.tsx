import type React from "react";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import type { GameTypeQuery } from "@/features/game/constants";
import { useGameProfile } from "../hooks/use-game-profile";
import { useUser } from "../hooks/use-user";
import { ProfileHeaderSkeleton } from "./profile-header-skeleton";
import { Button } from "@/components/atoms/button";
import { Camera, MessageSquare } from "lucide-react";
import { $api } from "@/utils/api";
import { useMe } from "../hooks/use-me";

export interface ProfileHeaderProps {
	userId: number;
	game: GameTypeQuery;
	setGame: (game: GameTypeQuery) => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
	userId,
	game,
	setGame,
}) => {
	// Implementation for fetching user and game profile data based on userId
	const {user: me} = useMe();
	const { user, userLoading, userError, updateImage, isPending } =
		useUser(userId);
	const { gameProfile, gameProfileLoading, gameProfileError } = useGameProfile({
		game,
		userId,
	});

	const startChatMutation = $api.useMutation("post", "/chat/contact/{userid}", {
			onSuccess: (data) => {
				// biome-ignore lint/style/noNonNullAssertion: <sure in success data will be there>
				location.href = `/chat/${data!.conversationId}`;
			},
		});
		const startChat = (friendId: number) => {
		startChatMutation.mutate({ params: { path: { userid: friendId } } });
	};

	if (userLoading || gameProfileLoading || !me) return <ProfileHeaderSkeleton />;
	if (userError || gameProfileError || !user || !gameProfile)
		return (
			<div>
				<p className="text-red-500">Unexpected Error</p>
			</div>
		);

	const levelProgress =
		(gameProfile.xp / (gameProfile.xp + gameProfile.xpToNextLevel)) * 100;

	return (
		<div className="relative w-full rounded-sm border">
			<div className="h-30 rounded-t-sm bg-blue-300 p-2" />
			<div className="relative grid grid-cols-2 justify-between gap-2 gap-y-4 bg-secondary p-5 pt-12 max-sm:grid-cols-1">
				<div className="-translate-y-1/2 absolute top-0 left-4 transform rounded-full border-4 border-secondary">
					<Button
						disabled={isPending}
						className="rounded-full absolute text-xs p-1 bottom-0 right-0"
						onClick={() => {
							document
								.querySelector<HTMLInputElement>("input[type='file']")
								?.click();
						}}
					>
						<Camera />
					</Button>
					<input
						type="file"
						accept="image/*"
						className="hidden"
						onChange={(e) => {
							if (e.target.files?.[0]) {
								updateImage(e.target.files[0]);
							}
						}}
					/>
					<ProfilePicture
						src={user.profilePic}
						height={64}
						width={64}
						alt="Profile Picture"
					/>
				</div>
				<div>
					<div className="flex items-center gap-4">
						<p className="flex items-center text-lg">
							{`${user.firstName} ${user.lastName}`}
							<span className="ml-2 text-amber-500 text-sm">
								{`[ ${user.nickname} ]`}
							</span>
						</p>

						<select
							className="w-25 cursor-pointer border-none bg-black bg-none text-xs outline-none"
							value={game}
							onChange={(e) => setGame(e.target.value as GameTypeQuery)}
						>
							<option value="football">Football</option>
							<option value="exploding-kittens">Exploding Kittens</option>
						</select>
					</div>
					<p className="text-muted-foreground text-sm">{user.email}</p>
					{userId !== me.id && (
						<Button type="button" variant="secondary" className="mt-4" onClick={() => startChat(user.id)}>
							<MessageSquare /> Send Message
						</Button>
					)}
				</div>
				<div className="flex flex-col gap-2">
					<div className="flex justify-between">
						<p className="text-muted-foreground text-sm">{`Level ${gameProfile.level}`}</p>
						<p className="font-medium text-amber-500 text-xs">{`${gameProfile.xp} / ${gameProfile.xp + gameProfile.xpToNextLevel} XP`}</p>
					</div>
					<div className="h-1.5 bg-white/60">
						<div
							className={"h-1.5 bg-primary"}
							style={{ width: `${levelProgress}%` }}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};
