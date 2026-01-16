import type {NextConfig} from "next";

const nextConfig: NextConfig = {
	typedRoutes: false,
	reactCompiler: true,
	experimental: {
		viewTransition: true,
	},
};

export default nextConfig;
