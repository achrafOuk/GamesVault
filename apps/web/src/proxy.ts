import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function proxy(request: NextRequest) {
	// Read access token from the cookies directly
	const token = request.cookies.get("access_token")?.value;
	const isAuthRoute =
		request.nextUrl.pathname === "/" ||
		request.nextUrl.pathname.startsWith("/login") ||
		request.nextUrl.pathname.startsWith("/signup");

	const isPublicStatic =
		request.nextUrl.pathname.startsWith("/privacy-policy") ||
		request.nextUrl.pathname.startsWith("/terms-of-use") ||
		request.nextUrl.pathname.startsWith("/auth/callback");

	// If there's no token at all, enforce public routes only
	if (!token) {
		if (!isAuthRoute && !isPublicStatic) {
			return NextResponse.redirect(new URL("/", request.url));
		}
		return NextResponse.next();
	}

	try {
		// INTERNAL_SERVER_URL allows server-side fetches inside Docker (http://server:3000)
		// Fallback to NEXT_PUBLIC_SERVER_URL or localhost for local dev outside Docker
		const backendUrl =
			process.env.INTERNAL_SERVER_URL ||
			process.env.NEXT_PUBLIC_SERVER_URL ||
			"http://localhost:3000";

		// Server-to-server call to verify the token identity before rendering the route
		const authResponse = await fetch(`${backendUrl}/auth/me`, {
			headers: {
				Cookie: `access_token=${token}`,
			},
		});

		if (authResponse.ok) {
			// User is fully authenticated on the backend
			if (isAuthRoute) {
				// Redirect from public login route to dashboard
				return NextResponse.redirect(new URL("/dashboard", request.url));
			}
			return NextResponse.next();
		}
		// Token exists but is invalid/expired
		if (!isAuthRoute && !isPublicStatic) {
			const response = NextResponse.redirect(new URL("/", request.url));
			response.cookies.delete("access_token");
			return response;
		}
		return NextResponse.next();
	} catch (error) {
		// If backend is unreachable or throws network fault, degrade gracefully:
		// We default to returning to login to maintain security
		console.error("Error validating proxy auth:", error);
		if (!isAuthRoute && !isPublicStatic) {
			return NextResponse.redirect(new URL("/", request.url));
		}
	}

	return NextResponse.next();
}

export const config = {
	// Apply middleware on all routes EXCEPT API paths, next static assets, and strictly static public folders
	matcher: [
		"/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|logo.svg|.*\\\\.png$|.*\\\\.svg$|.*\\\\.jpg$|.*\\\\.jpeg$|.*\\\\.gif$|.*\\\\.webp$|imgs/|sounds/|header/|login/|dashboard/game_1_imgs/).*)",
	],
};
