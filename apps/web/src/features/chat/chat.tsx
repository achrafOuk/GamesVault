"use client";

import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { dateDifference } from "@/utils/date-difference";
import { CircleEllipsis } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FriendsList } from "./components/FriendsList";
import { ChatBody } from "./components/ChatBody";
import { useEffect } from "react";

export function ChatComponent() {
	// useEffect(() => {
	// 	console.log("ChatComponent mounted");
	// }, []);

	return (
		<main className="flex flex-row h-full">
			<FriendsList />
			<ChatBody />
		</main>
	);
}
