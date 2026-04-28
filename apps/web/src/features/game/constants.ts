import type { TextStyle } from "@/features/game/interfaces/text-style";
import type { AssetDescriptor } from "@/features/game/render/assets-manger";
import type { components } from "@/types/api";

export const FIELD = { width: 3, height: 2 };
export const ASPECT_RATIO = FIELD.height / FIELD.width;
export const ASSETS: AssetDescriptor[] = [
	{
		name: "field",
		path: "/game_1_imgs/field.png",
	},
	{
		name: "black_field",
		path: "/game_1_imgs/field_black.png",
	},
	{
		name: "ball",
		path: "/game_1_imgs/ball.png",
	},
	{
		name: "powerup_POWER_SHOT",
		path: "/game_1_imgs/powerups/powershot.png",
	},
	{
		name: "powerup_SPEED",
		path: "/game_1_imgs/powerups/speed.png",
	},
]
	.concat(
		[...Array(6).keys()].map((i) => ({
			name: `blue_${i + 1}`,
			path: `/game_1_imgs/blue/${i + 1}.png`,
		})),
	)
	.concat(
		[...Array(6).keys()].map((i) => ({
			name: `red_${i + 1}`,
			path: `/game_1_imgs/red/${i + 1}.png`,
		})),
	);

export const DEFAULT_TEXT_STYLE: Required<TextStyle> = {
	color: "black",
	align: "center",
	baseline: "middle",
	font: "12px Tomorrow",
};

export const GAMES_METADATA = {
	"football": {
		title: "FIFA 13",
		img: "/imgs/foot-bg.jpg",
		text: "A fast-paced top-down arcade football game! Compete online or locally against players or AI. Use W, A, S, D to move, Left/Right arrows to rotate, and Space to kick or pass. Master positioning, and grab game-changing powerups like Speed boosts and Power Shots to dominate the field! ⚽",
	},
	"exploding-kittens": {
		title: "Exploading Kittens",
		img: "/imgs/exploading-kittens-bg.png",
		text: `Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.`,
	},
};

export type GameType = "foot" | "kittens";
export type GameTypeQuery = "football" | "exploding-kittens";

export const PROFILE_IMG_PLACEHOLDER =
	"https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg";
