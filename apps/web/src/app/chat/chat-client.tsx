"use client";

import dynamic from "next/dynamic";

export const ChatLayoutClient = dynamic(
	() => import("@/features/chat").then((m) => ({ default: m.ChatLayout })),
	{ ssr: false },
);
