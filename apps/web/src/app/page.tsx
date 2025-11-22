"use client";

import type { paths } from "@/types/api";
import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";

export default function Home() {
	const fetchClient = createFetchClient<paths>({
		baseUrl: process.env.NEXT_PUBLIC_SERVER_URL,
	  });
	  const $api = createClient(fetchClient);

	const { data} = useQuery($api.queryOptions("get", "/health-check"))
	return (
		<div className="container mx-auto max-w-3xl px-4 py-2">
			<pre className="overflow-x-auto font-mono text-sm">a</pre>
			<div className="grid gap-6">
				<section className="rounded-lg border p-4">
					<h2 className="mb-2 font-medium">API Status</h2>
				</section>
			</div>
			<div>
				{data!.name}
			</div>
		</div>
	);
}
