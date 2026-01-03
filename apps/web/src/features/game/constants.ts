import type { AssetDescriptor } from "@/features/game/render/assets-manger";

export const FIELD = { width: 3, height: 2 };
export const ASPECT_RATIO = FIELD.height / FIELD.width;
export const ASSETS: AssetDescriptor[] = [
	{
		name: "field",
		path: "/game_1_imgs/field.png",
	},
	{
		name: "ball",
		path: "/game_1_imgs/ball.png",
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
