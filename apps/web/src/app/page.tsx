"use client";

import { EXPORT } from "@ft_transcendence/config/exported";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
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
	// useEffect(() => {
	// 	console.log(EXPORT);
	// }, []);
	// if (isPending) return <Loader />;

	return (
		<GlobalLayout>
			{/*// your code goes here */}
			<div>Hello World</div>
		</GlobalLayout>
	);
}
