import { Save } from "lucide-react";
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { useUpdateProfile } from "../hooks/use-update-profile";

type PersonalInfosTabProps = {
	user: {
		id: number;
		nickname: string;
		email: string;
		firstName: string;
		lastName: string;
	};
};

export const PersonalInfosTab = ({ user }: PersonalInfosTabProps) => {
	const [nickname, setNickname] = useState(user.nickname ?? "");
	const [email, setEmail] = useState(user.email ?? "");
	const updateProfile = useUpdateProfile();

	const handleSubmit = async (e: FormEvent) => {
		e.preventDefault();

		const updates: { nickname?: string; email?: string } = {};
		if (nickname !== user.nickname) updates.nickname = nickname;
		if (email !== user.email) updates.email = email;

		if (Object.keys(updates).length === 0) {
			return;
		}

		await updateProfile.mutateAsync({
			params: { path: { id: user.id.toString() } },
			body: updates as any,
		} as any);
	};

	const isChanged = nickname !== user.nickname || email !== user.email;

	return (
		<section className="rounded-md border border-white/20 bg-white/5 p-6 md:p-8">
			<div className="flex flex-col gap-8 md:flex-row">
				<div className="flex flex-col gap-1 md:w-48">
					<h3 className="font-semibold text-foreground text-sm">Profile</h3>
					<p className="text-muted-foreground text-xs">
						Fill or change your personal infos
					</p>
				</div>
				<form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
					<div className="grid gap-5 md:grid-cols-2">
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="profile-nickname"
								className="font-medium text-foreground text-xs"
							>
								Nickname
							</label>
							<Input
								id="profile-nickname"
								value={nickname}
								onChange={(e) => setNickname(e.target.value)}
								className="w-full"
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="profile-email"
								className="font-medium text-foreground text-xs"
							>
								Email
							</label>
							<Input
								id="profile-email"
								type="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="w-full"
							/>
						</div>
					</div>
					<div className="flex items-center gap-4">
						<Button
							type="submit"
							variant="glow"
							disabled={updateProfile.isPending || !isChanged}
						>
							<Save />
							{updateProfile.isPending ? "Saving..." : "Save Changes"}
						</Button>
						{updateProfile.isSuccess && (
							<span className="text-green-400 text-xs">
								Profile updated successfully!
							</span>
						)}
						{updateProfile.isError && (
							<span className="text-red-400 text-xs">
								{(updateProfile.error as any) instanceof Error
									? (updateProfile.error as any).message
									: "Failed to update profile"}
							</span>
						)}
					</div>
				</form>
			</div>
		</section>
	);
};
