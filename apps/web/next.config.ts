import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	typedRoutes: false,
	reactCompiler: true,
	experimental: {
		viewTransition: true,
	},
	images: {
		remotePatterns: [
		{
			protocol: "https",
			hostname: "**"
		}
		]
	}
};

export default nextConfig;
