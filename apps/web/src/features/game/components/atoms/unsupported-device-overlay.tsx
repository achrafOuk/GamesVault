import {
	MIN_LANDSCAPE_HEIGHT,
	MIN_LANDSCAPE_WIDTH,
} from "@/hooks/use-device-support";

/** Blocking overlay shown on unsupported mobile orientations/sizes. */
export const UnsupportedDeviceOverlay = () => (
	<div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/75 text-center sm:gap-3">
		<p className="font-semibold text-sm sm:text-lg">Rotate your device</p>
		<p className="max-w-55 text-[10px] opacity-80 sm:max-w-xs sm:text-sm">
			Landscape mode required. Minimum size: {MIN_LANDSCAPE_WIDTH}&times;
			{MIN_LANDSCAPE_HEIGHT}px.
		</p>
	</div>
);
