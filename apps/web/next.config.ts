import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
	output: 'standalone',
	typedRoutes: false,
	reactCompiler: true,
	reactStrictMode: false,
	// Point Turbopack to the monorepo root so it can resolve pnpm symlinks.
	// __dirname is apps/web, so ../../ is the workspace root.
	turbopack: {
		root: path.resolve(__dirname, '../..'),
	},
	compiler: {
		removeConsole: process.env.NODE_ENV === 'production',
	},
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
