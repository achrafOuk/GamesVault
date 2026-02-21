import type { TextStyle } from "@/features/game/interfaces/text-style";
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
	{
		name: "powerup_POWER_SHOT",
		path: "/game_1_imgs/powerups/powershot.png",
	},
	{
		name: "powerup_SPEED",
		path: "/game_1_imgs/powerups/powershot.png",
	},
	{
		name: "powerup_SHIELD",
		path: "/game_1_imgs/powerups/powershot.png",
	},
	{
		name: "powershot",
		path: "/game_1_imgs/powerups/powershot.png",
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
	foot: {
		title: "Inazuma 6",
		img: "/imgs/foot-bg.jpg",
		text: "This is a fast-paced top-down football game focused on smooth movement, precise control, and quick decision-making, where you control a single player on the field and compete locally or online against other players or AI. Move your player using W, A, S, D, rotate using the left and right arrow keys, and kick or pass the ball with Space in the direction you’re facing. The gameplay rewards good positioning and clean aiming, making passes feel natural and responsive without complicated mechanics. Easy to learn but challenging to master, the game emphasizes fluid play, smart teamwork, and arcade-style football action. ⚽",
	},
	kittens: {
		title: "Exploading Kittens",
		img: "/imgs/exploading-kittens-bg.png",
		text: `Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.`,
	},
};

export type GameType = "foot" | "kittens";

export const PROFILE_IMG_PLACEHOLDER =
	"https://static.vecteezy.com/system/resources/thumbnails/003/337/584/small/default-avatar-photo-placeholder-profile-icon-vector.jpg";
