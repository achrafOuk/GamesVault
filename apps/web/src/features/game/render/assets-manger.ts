import { loadImage } from "@/features/game/utils/canvas-helpers";

export type AssetDescriptor = {
	name: string;
	path: string;
};

export class AssetsManager {
	private assets = new Map<string, HTMLImageElement>();
	private loaded = false;

	async load(images: AssetDescriptor[]): Promise<void> {
		if (this.loaded) return;

		const entries = await Promise.all(
			images.map(async ({ name, path }) => {
				const img = await loadImage(path);
				return [name, img] as const;
			}),
		);

		for (const [name, img] of entries) {
			this.assets.set(name, img);
		}

		this.loaded = true;
	}

	get(name: string): HTMLImageElement {
		const asset = this.assets.get(name);
		if (!asset) {
			throw new Error(`Asset "${name}" not found`);
		}
		return asset;
	}

	has(name: string): boolean {
		return this.assets.has(name);
	}

	isReady(): boolean {
		return this.loaded;
	}
}
