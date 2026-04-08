import { Camera, Trophy } from "lucide-react";
import Image from "next/image";
import { ProfilePicture } from "@/components/atoms/profile-picture";
import { Capitialize } from "@/utils/string-helpers";

type ProfileBannerProps = {
	user: {
		nickname: string;
		firstName: string;
		lastName: string;
		profilePic?: string;
	};
	level: number;
	xpCurrent: number;
};

export const ProfileBanner = ({
	user,
	level,
	xpCurrent,
}: ProfileBannerProps) => {
	return (
		<section className="relative overflow-hidden rounded-xl border border-border bg-secondary">
			<div className="relative h-32 w-full overflow-hidden md:h-40">
				<div
					className="absolute inset-0"
					style={{
						background:
							"linear-gradient(135deg, #1a1040 0%, #0d1b3e 30%, #162040 50%, #1a1040 70%, #0d0d2b 100%)",
					}}
				/>
				<svg
					className="absolute inset-0 h-full w-full opacity-20"
					viewBox="0 0 800 200"
					preserveAspectRatio="xMidYMid slice"
				>
					<defs>
						<linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
							<stop offset="0%" stopColor="#c9a84c" />
							<stop offset="50%" stopColor="#8b6914" />
							<stop offset="100%" stopColor="#c9a84c" />
						</linearGradient>
					</defs>
					<path
						d="M0,100 Q100,20 200,100 T400,100 T600,100 T800,100"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="3"
					/>
					<path
						d="M0,60 Q150,130 300,60 T600,60 T900,60"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="2"
					/>
					<path
						d="M0,140 Q120,70 240,140 T480,140 T720,140"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="2"
					/>
					<circle
						cx="200"
						cy="80"
						r="30"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="1.5"
					/>
					<circle
						cx="500"
						cy="60"
						r="40"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="1"
					/>
					<circle
						cx="650"
						cy="120"
						r="25"
						fill="none"
						stroke="url(#gold)"
						strokeWidth="1.5"
					/>
				</svg>
			</div>

			<div className="relative flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end md:gap-8">
				<div className="-mt-12 md:-mt-14 relative z-10">
					<div className="relative">
						<ProfilePicture src={user.profilePic} width={72} height={72} />
						<button
							type="button"
							className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-110"
						>
							<Camera className="h-3.5 w-3.5" />
						</button>
					</div>
				</div>

				<div className="flex flex-1 flex-col gap-0.5 md:pb-1">
					<h2 className="font-bold text-foreground text-lg md:text-xl">
						{Capitialize(user.firstName)} {Capitialize(user.lastName)}
					</h2>
					<p className="text-muted-foreground text-xs">{user.nickname}</p>
				</div>

				<div className="flex flex-col gap-1.5 md:w-80 md:pb-1">
					<div className="flex items-center justify-between">
						<span className="font-semibold text-primary text-xs">
							Level {level}
						</span>
						<span className="text-[10px] text-muted-foreground">
							{xpCurrent}/10 XP
						</span>
					</div>
					<div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
						<div
							className="h-full rounded-full bg-primary transition-all duration-500"
							style={{ width: `${xpCurrent * 10}%` }}
						/>
					</div>
				</div>
			</div>
			<div className="flex flex-col gap-2 p-5">
				<div className="flex gap-1">
					<Trophy className="h-4 w-4 text-yellow-400" />
					<p>Owned Badges</p>
				</div>
				<div className="flex items-center gap-4">
					<div className="flex flex-col items-center">
						<Image
							src={"/badges/goal-1.png"}
							height={72}
							width={72}
							alt="badge 1"
						/>
						<p className="text-xs">1st Goal</p>
					</div>
				</div>
			</div>
		</section>
	);
};
