import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import ReactQueryProvider from "@/providers/react-query";
import "./globals.css";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { NuqsAdapter } from "nuqs/adapters/next";

const archivoSans = Archivo({
	variable: "--font-archivo",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Ping Bang",
	description: "Ping Bang",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	console.log(`sock:${process.env.NEXT_PUBLIC_SOCKET_SERVER}`);
	return (
		<html lang="en" className={"h-full"} suppressHydrationWarning>
			<head>
				{/* <script
					src="https://cdn.jsdelivr.net/npm/react-scan"
					crossOrigin={"anonymous"}
				/> */}
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<title>PING BANG</title>
			</head>
			<body
				className={`${archivoSans.variable} ${archivoSans.className} h-full antialiased`}
			>
				{process.env.NEXT_PUBLIC_SOCKET_SERVER ?? "no value"}

				<ReactQueryProvider>
					<NuqsAdapter>
						<ReactQueryDevtools />
						<ViewTransition>{children}</ViewTransition>
					</NuqsAdapter>
				</ReactQueryProvider>
			</body>
		</html>
	);
}
