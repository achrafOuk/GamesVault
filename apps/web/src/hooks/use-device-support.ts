import { useEffect, useMemo, useState } from "react";

const MOBILE_BREAKPOINT = 900;
export const MIN_LANDSCAPE_WIDTH = 500;
export const MIN_LANDSCAPE_HEIGHT = 280;

interface DeviceSupport {
	ready: boolean;
	isMobile: boolean;
	isSupported: boolean;
}

/**
 * Tracks viewport and reports whether the device/orientation is supported for gameplay.
 * On mobile: landscape + minimum size required.
 * On desktop: always supported.
 */
export function useDeviceSupport(): DeviceSupport {
	const [viewport, setViewport] = useState<{
		width: number;
		height: number;
	} | null>(null);

	useEffect(() => {
		const update = () =>
			setViewport({ width: window.innerWidth, height: window.innerHeight });
		update();
		window.addEventListener("resize", update);
		window.addEventListener("orientationchange", update);
		return () => {
			window.removeEventListener("resize", update);
			window.removeEventListener("orientationchange", update);
		};
	}, []);

	return useMemo(() => {
		if (!viewport) return { ready: false, isMobile: false, isSupported: false };
		const isMobile = viewport.width < MOBILE_BREAKPOINT;
		const isLandscape = viewport.width > viewport.height;
		const isSupportedSize =
			viewport.width >= MIN_LANDSCAPE_WIDTH &&
			viewport.height >= MIN_LANDSCAPE_HEIGHT;
		const isSupported = !isMobile || (isLandscape && isSupportedSize);
		return { ready: true, isMobile, isSupported };
	}, [viewport]);
}
