import { cn } from "@/lib/utils";
import Image from "next/image";
import type React from "react";

const PROFILE_IMG_PLACEHOLDER =
	"https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg";

interface ProfilePictureProps {
	src: string | undefined | null;
	alt?: string;
	width: number;
	height: number;
	className?: string;
}

export const ProfilePicture: React.FC<ProfilePictureProps> = ({
	src,
	alt = "Profile picture",
	width,
	height,
	className = "rounded-full object-cover",
}) => {
	const imageSrc = src ?? PROFILE_IMG_PLACEHOLDER;

	return (
		<Image
			src={imageSrc}
			alt={alt}
			width={width}
			height={height}
			className={cn(className, `min-w-[56px] min-h-[56px]`)}
		/>
	);
};
