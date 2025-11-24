"use client";

import Loader from "@/components/loader";
import type { paths } from "@/types/api";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import createFetchClient from "openapi-fetch";
import createClient, { type OpenapiQueryClient } from "openapi-react-query";

export default function Home() {
	const fetchClient = createFetchClient<paths>({
		baseUrl: process.env.NEXT_PUBLIC_SERVER_URL,
	  });
	  const $api = createClient(fetchClient);
	// const a = $api.queryOptions("get", "/health-check")
	const { data, isPending} = useQuery($api.queryOptions("get", "/health-check"))
	
	const {mutate} = $api.useMutation("put", "/some-route/{id}", {meta: {
		invalidatesQueries: $api.queryOptions("get", "/health-check").queryKey as any
	}})
	
	if (isPending)
		return <Loader/>
	return (
		<div className="mpx-auto container max-w-3xl px-4 py-2">
			<pre className="overflow-x-auto font-mono text-sm">{data?.name}</pre>
			<div className="grid gap-6">
				<section className="rounded-lg border p-4">
					<h2 className="mb-2 font-medium">API Status</h2>
				</section>
			</div>
			<div>
				{data?.name ? data.name : ""}
				<button type="button" onClick={()=>{
					mutate({
						params: {
							path: {
								id: "11"
							}
						},
						body: {}

					})
					console.log($api.queryOptions("get", "/health-check").queryKey)
				}}>invalidate</button>
			</div>
		</div>
	);
}
