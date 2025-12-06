"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { $api } from "@/utils/api";

export default function Home() {
	// const a = $api.queryOptions("get", "/health-check")
	// const { data, isPending } = useQuery(
	// 	$api.queryOptions("get", "/health-check"),
	// );
	//
	// const { mutate } = $api.useMutation("put", "/some-route/{id}", {
	// 	meta: {
	// 		invalidatesQueries: $api.queryOptions("get", "/health-check")
	// 			.queryKey as readonly string[],
	// 	},
	// });

	// if (isPending) return <Loader />;
	const soundRef = useRef<HTMLAudioElement | null>(null);
	const playSound = () => soundRef.current?.play();
	return (
		<GlobalLayout>
			{/** biome-ignore lint/a11y/useMediaCaption: <explanation> */}
			<audio
				ref={soundRef}
				src="/hover-button.mp3"
				autoPlay={false}
				preload="auto"
			/>
			<button
				type={"button"}
				onMouseOver={async () => {
					await playSound();
				}}
				onFocus={() => {}}
			>
				button
			</button>
		</GlobalLayout>
	);
}
