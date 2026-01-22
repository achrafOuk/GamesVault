import type {Metadata} from "next";
import {Archivo} from "next/font/google";
import ReactQueryProvider from "@/providers/react-query";
import "./globals.css";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools";
import type {ReactNode} from "react";
import {ViewTransition} from "react";

const archivoSans = Archivo({
	variable: "--font-archivo",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "ft_transcendence",
	description: "ft_transcendence",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	return (
		<html lang="en" className={"h-full"} suppressHydrationWarning>
			<head>
				{/*<script*/}
				{/*	src="https://cdn.jsdelivr.net/npm/react-scan"*/}
				{/*	crossOrigin={"anonymous"}*/}
				{/*/>*/}
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<title>FT_TRANSCENDENCE</title>
			</head>
			<body
				className={`${archivoSans.variable} ${archivoSans.className} h-full antialiased`}
			>
				<ReactQueryProvider>
					<ReactQueryDevtools />
					<ViewTransition>{children}</ViewTransition>
				</ReactQueryProvider>
			</body>
		</html>
	);
}
